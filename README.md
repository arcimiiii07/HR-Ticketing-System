# MiCare Grievance System

React + Vite + Tailwind frontend, Supabase (Auth, Postgres, RLS) backend, deployed on Vercel.

## 1. Supabase
1. Create a project at supabase.com.
2. **SQL Editor > New query**, paste all of `supabase/schema.sql`, click **Run**.
   This creates the tables, security rules, functions and the preset admin account.
3. **Authentication > Providers > Email**: turn **off** "Confirm email" if you want employees to sign in right after registering (otherwise they must confirm via email first).
4. **Project Settings > API**: copy the Project URL and the `anon` public key.

Preset admin: `arcimiiii07@gmail.com` / `Arcimi0607*` (change the password after first login).

## 2. Run locally
```bash
npm install
cp .env.example .env      # fill in the two Supabase values
npm run dev
```

## 3. GitHub
```bash
git init && git add . && git commit -m "MiCare grievance system"
git branch -M main
git remote add origin https://github.com/YOUR-USER/micare-grievance.git
git push -u origin main
```

## 4. Vercel
Import the GitHub repo. Framework preset: **Vite**. Add environment variables
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, then deploy. `vercel.json` already handles page refreshes.

## How anonymity works
- `tickets` stores the concern but has **no user column**.
- `ticket_owners` privately links a ticket to its submitter. Only the submitter can read their own row, and no admin policy exists on it.
- Admins load tickets through `admin_list_tickets()`, which returns name, email and department as `NULL` when `is_anonymous` is true.
- Replies store only a role (`employee` or `admin`), never a user id.
- Only the database owner (Supabase dashboard / service key holder) can ever see the ticket-to-user link.
