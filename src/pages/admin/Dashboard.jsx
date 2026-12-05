import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { CATEGORIES, STATUSES, fmtDate, ticketCode } from '../../lib/constants'
import { AnonymousTag, PriorityText, StatusBadge } from '../../components/Badges'

function Stat({ label, value, to, className = '' }) {
  return (
    <Link to={to} className={`panel block p-4 hover:bg-maroon-50 ${className}`}>
      <p className="text-2xl font-bold text-accent sm:text-3xl">{value}</p>
      <p className="text-sm text-mist">{label}</p>
    </Link>
  )
}

export default function Dashboard() {
  const [tickets, setTickets] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.rpc('admin_list_tickets').then(({ data, error }) => {
      if (error) setError(error.message)
      else setTickets(data)
    })
  }, [])

  if (error) return <p className="text-sm text-accent">{error}</p>
  if (!tickets) return <p className="text-sm text-mist">Loading…</p>

  const count = (fn) => tickets.filter(fn).length
  const byCategory = CATEGORIES.map((c) => ({ c, n: count((t) => t.category === c) }))
  const maxCat = Math.max(1, ...byCategory.map((x) => x.n))
  const active = (t) => t.status === 'Open' || t.status === 'In Review'
  const urgent = ['Urgent', 'High']
  const attention = tickets
    .filter((t) => t.status === 'Open')
    .sort((a, b) => (urgent.includes(b.priority) - urgent.includes(a.priority)) || new Date(a.created_at) - new Date(b.created_at))
    .slice(0, 6)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-xl font-bold sm:text-2xl">Dashboard</h1>
        <p className="text-sm text-mist">Overview of employee concerns.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-5">
        <Stat label="Total tickets" value={tickets.length} to="/admin/tickets" className="col-span-2 md:col-span-1" />
        {STATUSES.slice(0, 3).map((s) => (
          <Stat key={s} label={s} value={count((t) => t.status === s)} to={`/admin/tickets?status=${encodeURIComponent(s)}`} />
        ))}
        <Stat label="Anonymous" value={count((t) => t.is_anonymous)} to="/admin/tickets?anon=anonymous" />
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="panel p-4 sm:p-5 lg:col-span-3">
          <h2 className="mb-4 font-semibold">Needs attention</h2>
          {attention.length === 0 ? (
            <p className="text-sm text-mist">No open tickets waiting. Nice work.</p>
          ) : (
            <div className="divide-y divide-line">
              {attention.map((t) => (
                <Link key={t.id} to={`/admin/tickets/${t.id}`} className="flex flex-col gap-2 py-3 hover:bg-maroon-50 sm:flex-row sm:items-center sm:gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold sm:truncate">{t.subject}</p>
                    <p className="text-xs text-mist">{ticketCode(t.ticket_no)} · {t.category} · {fmtDate(t.created_at)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:gap-3">
                    {t.is_anonymous && <AnonymousTag />}
                    <PriorityText priority={t.priority} />
                    <span className="ml-auto sm:ml-0"><StatusBadge status={t.status} /></span>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <p className="mt-4 text-xs text-mist">{count(active)} tickets are still active.</p>
        </section>

        <section className="panel p-4 sm:p-5 lg:col-span-2">
          <h2 className="mb-4 font-semibold">Tickets by category</h2>
          <div className="space-y-3">
            {byCategory.map(({ c, n }) => (
              <Link key={c} to={`/admin/tickets?category=${encodeURIComponent(c)}`} className="block">
                <div className="mb-1 flex justify-between text-xs">
                  <span className="truncate pr-2">{c}</span><span className="font-semibold">{n}</span>
                </div>
                <div className="h-1.5 rounded-full bg-maroon-100">
                  <div className="h-1.5 rounded-full bg-maroon-600" style={{ width: `${(n / maxCat) * 100}%` }} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
