import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { CATEGORIES, PRIORITIES, STATUSES, fmtDate, ticketCode } from '../../lib/constants'
import { AnonymousTag, PriorityText, StatusBadge } from '../../components/Badges'

export default function AdminTickets() {
  const [params, setParams] = useSearchParams()
  const [tickets, setTickets] = useState(null)
  const [error, setError] = useState('')

  const q = params.get('q') || ''
  const status = params.get('status') || ''
  const category = params.get('category') || ''
  const priority = params.get('priority') || ''
  const anon = params.get('anon') || ''
  const sort = params.get('sort') || 'newest'

  const setParam = (k, v) => {
    const next = new URLSearchParams(params)
    v ? next.set(k, v) : next.delete(k)
    setParams(next, { replace: true })
  }

  useEffect(() => {
    supabase.rpc('admin_list_tickets').then(({ data, error }) => {
      if (error) setError(error.message)
      else setTickets(data)
    })
  }, [])

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (tickets || [])
      .filter((t) => !status || t.status === status)
      .filter((t) => !category || t.category === category)
      .filter((t) => !priority || t.priority === priority)
      .filter((t) => !anon || (anon === 'anonymous') === t.is_anonymous)
      .filter((t) => !s || [t.subject, t.description, ticketCode(t.ticket_no), t.submitter_name].some((v) => v?.toLowerCase().includes(s)))
      .sort((a, b) => (sort === 'oldest' ? 1 : -1) * (new Date(b.created_at) - new Date(a.created_at)) * -1)
  }, [tickets, q, status, category, priority, anon, sort])

  const hasFilters = q || status || category || priority || anon

  return (
    <div>
      <h1 className="mb-1 text-xl font-bold sm:text-2xl">All tickets</h1>
      <p className="mb-5 text-sm text-mist">{tickets ? `${shown.length} of ${tickets.length} tickets` : 'Loading…'}</p>

      <div className="panel mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <input className="input sm:col-span-2 lg:col-span-2" placeholder="Search subject, details, ticket no." value={q}
          onChange={(e) => setParam('q', e.target.value)} aria-label="Search" />
        <select className="input" value={status} onChange={(e) => setParam('status', e.target.value)} aria-label="Status">
          <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select className="input" value={category} onChange={(e) => setParam('category', e.target.value)} aria-label="Category">
          <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select className="input" value={priority} onChange={(e) => setParam('priority', e.target.value)} aria-label="Priority">
          <option value="">All priorities</option>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        <select className="input" value={anon} onChange={(e) => setParam('anon', e.target.value)} aria-label="Submitter">
          <option value="">Named and anonymous</option>
          <option value="anonymous">Anonymous only</option>
          <option value="named">Named only</option>
        </select>
        <select className="input" value={sort} onChange={(e) => setParam('sort', e.target.value)} aria-label="Sort">
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
        </select>
        {hasFilters && (
          <button className="btn-ghost" onClick={() => setParams({}, { replace: true })}>Clear filters</button>
        )}
      </div>

      {error && <p className="text-sm text-accent">{error}</p>}
      {tickets && shown.length === 0 && (
        <div className="panel p-10 text-center text-sm text-mist">No tickets match these filters.</div>
      )}
      {shown.length > 0 && (
        <div className="panel">
          <div className="divide-y divide-line md:hidden">
            {shown.map((t) => (
              <Link key={t.id} to={`/admin/tickets/${t.id}`} className="flex flex-col gap-2 p-4 hover:bg-maroon-50">
                <div className="flex items-center justify-between gap-2 text-xs text-mist">
                  <span className="font-medium">{ticketCode(t.ticket_no)}</span>
                  <span>{fmtDate(t.created_at)}</span>
                </div>
                <div className="min-w-0">
                  <p className="break-words font-semibold">{t.subject}</p>
                  <p className="text-sm text-mist">{t.category}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {t.is_anonymous ? (
                    <AnonymousTag />
                  ) : (
                    <span className="truncate text-xs text-mist">{t.submitter_name || t.submitter_email}</span>
                  )}
                  <PriorityText priority={t.priority} />
                  <span className="ml-auto"><StatusBadge status={t.status} /></span>
                </div>
              </Link>
            ))}
          </div>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-maroon-50 text-mist">
                <tr>
                  {['Ticket', 'Subject', 'Submitted by', 'Priority', 'Status', 'Date'].map((h) => (
                    <th key={h} className="px-4 py-3 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((t) => (
                  <tr key={t.id} className="hover:bg-maroon-50">
                    <td className="whitespace-nowrap px-4 py-3 text-mist">{ticketCode(t.ticket_no)}</td>
                    <td className="max-w-xs px-4 py-3">
                      <Link to={`/admin/tickets/${t.id}`} className="block truncate font-semibold hover:text-accent">{t.subject}</Link>
                      <span className="block truncate text-xs text-mist">{t.category}</span>
                    </td>
                    <td className="px-4 py-3">{t.is_anonymous ? <AnonymousTag /> : t.submitter_name || t.submitter_email}</td>
                    <td className="px-4 py-3"><PriorityText priority={t.priority} /></td>
                    <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                    <td className="whitespace-nowrap px-4 py-3 text-mist">{fmtDate(t.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
