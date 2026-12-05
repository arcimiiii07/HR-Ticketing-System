-- =====================================================================
-- MiCare Grievance System - Supabase schema
-- Paste this whole file into Supabase > SQL Editor > New query > Run.
-- Safe to re-run: it drops and recreates the grievance objects
-- (re-running DELETES existing tickets).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- clean slate (grievance objects only) ----------
drop trigger  if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user() cascade;
drop function if exists public.submit_ticket(text, text, text, boolean) cascade;
drop function if exists public.admin_list_tickets(uuid) cascade;
drop function if exists public.admin_update_ticket(uuid, text, text) cascade;
drop function if exists public.add_reply(uuid, text) cascade;
drop table if exists public.ticket_replies cascade;
drop table if exists public.ticket_owners  cascade;
drop table if exists public.tickets        cascade;
drop table if exists public.profiles       cascade;

-- ---------- tables ----------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '',
  email       text not null,
  department  text,
  role        text not null default 'employee' check (role in ('employee', 'admin')),
  created_at  timestamptz not null default now()
);

-- Ticket content only. It deliberately has NO user column, so an admin
-- reading this table can never learn who wrote an anonymous ticket.
create table public.tickets (
  id           uuid primary key default gen_random_uuid(),
  ticket_no    bigint generated always as identity,
  category     text not null check (category in (
                 'Workplace Environment and Facilities',
                 'Salary and Compensation',
                 'Attendance and Scheduling',
                 'Management and Supervisor Concerns',
                 'Interpersonal Conflicts',
                 'Discrimination and Harassment',
                 'Leave, Benefits and Employee Welfare',
                 'Others')),
  subject      text not null check (char_length(subject) between 3 and 150),
  description  text not null check (char_length(description) between 10 and 5000),
  is_anonymous boolean not null default false,
  status       text not null default 'Open' check (status in ('Open', 'In Review', 'Resolved', 'Closed')),
  priority     text not null default 'Normal' check (priority in ('Low', 'Normal', 'High', 'Urgent')),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Private backend link: ticket -> submitter. Only the owner can read their
-- own row. Admins have NO policy here, so they cannot read it either.
create table public.ticket_owners (
  ticket_id uuid primary key references public.tickets(id) on delete cascade,
  user_id   uuid not null references auth.users(id) on delete cascade
);
create index on public.ticket_owners (user_id);

-- Replies carry only a role, never a user id (keeps anonymity intact).
create table public.ticket_replies (
  id          uuid primary key default gen_random_uuid(),
  ticket_id   uuid not null references public.tickets(id) on delete cascade,
  sender_role text not null check (sender_role in ('employee', 'admin')),
  message     text not null check (char_length(message) between 1 and 5000),
  created_at  timestamptz not null default now()
);
create index on public.ticket_replies (ticket_id, created_at);
create index on public.tickets (status, created_at desc);

-- ---------- helper: is the current user an admin? ----------
create or replace function public.is_admin()
returns boolean
language sql stable security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- ---------- auto-create a profile for every new auth user ----------
-- Role is ALWAYS 'employee' here. Nobody can self-register as admin.
create function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, department)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    nullif(new.raw_user_meta_data ->> 'department', '')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- RPC: submit a ticket (the only way to create one) ----------
create function public.submit_ticket(
  p_category text, p_subject text, p_description text, p_anonymous boolean
) returns uuid
language plpgsql security definer
set search_path = public
as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;

  insert into public.tickets (category, subject, description, is_anonymous)
  values (p_category, trim(p_subject), trim(p_description), coalesce(p_anonymous, false))
  returning id into v_id;

  insert into public.ticket_owners (ticket_id, user_id) values (v_id, auth.uid());
  return v_id;
end;
$$;

-- ---------- RPC: admin ticket list (submitter hidden when anonymous) ----------
create function public.admin_list_tickets(p_id uuid default null)
returns table (
  id uuid, ticket_no bigint, category text, subject text, description text,
  is_anonymous boolean, status text, priority text,
  created_at timestamptz, updated_at timestamptz,
  submitter_name text, submitter_email text, submitter_department text,
  reply_count bigint
)
language plpgsql stable security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;

  return query
  select t.id, t.ticket_no, t.category, t.subject, t.description,
         t.is_anonymous, t.status, t.priority, t.created_at, t.updated_at,
         case when t.is_anonymous then null else p.full_name  end,
         case when t.is_anonymous then null else p.email      end,
         case when t.is_anonymous then null else p.department end,
         (select count(*) from public.ticket_replies r where r.ticket_id = t.id)
  from public.tickets t
  left join public.ticket_owners o on o.ticket_id = t.id
  left join public.profiles p on p.id = o.user_id
  where (p_id is null or t.id = p_id)
  order by t.created_at desc;
end;
$$;

-- ---------- RPC: admin changes status / priority ----------
create function public.admin_update_ticket(p_id uuid, p_status text, p_priority text)
returns void
language plpgsql security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  update public.tickets
     set status = p_status, priority = p_priority, updated_at = now()
   where id = p_id;
end;
$$;

-- ---------- RPC: reply (admin or the ticket's owner) ----------
create function public.add_reply(p_ticket_id uuid, p_message text)
returns void
language plpgsql security definer
set search_path = public
as $$
declare v_status text;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select status into v_status from public.tickets where id = p_ticket_id;
  if v_status is null then raise exception 'Ticket not found'; end if;

  if public.is_admin() then
    insert into public.ticket_replies (ticket_id, sender_role, message)
    values (p_ticket_id, 'admin', trim(p_message));
    if v_status = 'Open' then
      update public.tickets set status = 'In Review', updated_at = now() where id = p_ticket_id;
    else
      update public.tickets set updated_at = now() where id = p_ticket_id;
    end if;
  else
    if not exists (select 1 from public.ticket_owners
                   where ticket_id = p_ticket_id and user_id = auth.uid()) then
      raise exception 'Not your ticket';
    end if;
    if v_status = 'Closed' then raise exception 'This ticket is closed'; end if;
    insert into public.ticket_replies (ticket_id, sender_role, message)
    values (p_ticket_id, 'employee', trim(p_message));
    update public.tickets
       set status = case when status = 'Resolved' then 'Open' else status end,
           updated_at = now()
     where id = p_ticket_id;
  end if;
end;
$$;

-- ---------- Row Level Security ----------
alter table public.profiles       enable row level security;
alter table public.tickets        enable row level security;
alter table public.ticket_owners  enable row level security;
alter table public.ticket_replies enable row level security;

create policy "profiles: read own or admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());

create policy "profiles: update own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "tickets: owner or admin can read" on public.tickets
  for select to authenticated
  using (public.is_admin()
         or exists (select 1 from public.ticket_owners o
                    where o.ticket_id = tickets.id and o.user_id = auth.uid()));

create policy "owners: read only your own link" on public.ticket_owners
  for select to authenticated using (user_id = auth.uid());

create policy "replies: owner or admin can read" on public.ticket_replies
  for select to authenticated
  using (public.is_admin()
         or exists (select 1 from public.ticket_owners o
                    where o.ticket_id = ticket_replies.ticket_id and o.user_id = auth.uid()));

-- ---------- privileges ----------
revoke all on public.profiles, public.tickets, public.ticket_owners, public.ticket_replies from anon, authenticated;
grant select on public.profiles, public.tickets, public.ticket_owners, public.ticket_replies to authenticated;
-- users may edit only these profile columns (role can never be changed from the client)
grant update (full_name, department) on public.profiles to authenticated;

revoke execute on function public.is_admin(), public.submit_ticket(text, text, text, boolean),
  public.admin_list_tickets(uuid), public.admin_update_ticket(uuid, text, text),
  public.add_reply(uuid, text) from public, anon;
grant execute on function public.is_admin()                                  to authenticated;
grant execute on function public.submit_ticket(text, text, text, boolean)    to authenticated;
grant execute on function public.admin_list_tickets(uuid)                    to authenticated;
grant execute on function public.admin_update_ticket(uuid, text, text)       to authenticated;
grant execute on function public.add_reply(uuid, text)                       to authenticated;

-- ---------- preset admin account ----------
-- email: arcimiiii07@gmail.com   password: Arcimi0607*
do $$
declare v_id uuid;
begin
  select id into v_id from auth.users where email = 'arcimiiii07@gmail.com';

  if v_id is null then
    v_id := gen_random_uuid();

    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated',
      'arcimiiii07@gmail.com', crypt('Arcimi0607*', gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{"full_name":"HR Admin"}',
      now(), now(), '', '', '', ''
    );

    insert into auth.identities (
      id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
    ) values (
      gen_random_uuid(), v_id, v_id::text,
      jsonb_build_object('sub', v_id::text, 'email', 'arcimiiii07@gmail.com', 'email_verified', true),
      'email', now(), now(), now()
    );
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (v_id, 'arcimiiii07@gmail.com', 'HR Admin', 'admin')
  on conflict (id) do update set role = 'admin';
end $$;
