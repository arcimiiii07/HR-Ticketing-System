import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { STATUSES, fmtDate, ticketCode } from '../../lib/constants'
import { AnonymousTag, StatusBadge } from '../../components/Badges'

export default function MyTickets() {
  const [tickets, setTickets] = useState(null)
  const [status, setStatus] = useState('')

  useEffect(() => {
    supabase.from('tickets').select('*').order('created_at', { ascending: false })
      .then(({ data }) => setTickets(data || []))
  }, [])

  const shown = (tickets || []).filter((t) => !status || t.status === status)

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold sm:text-2xl">My tickets</h1>
          <p className="text-sm text-mist">Every concern you have submitted and where it stands.</p>
        </div>
        <div className="flex w-full gap-3 sm:w-auto">
          <select className="input flex-1 sm:w-40" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <Link to="/tickets/new" className="btn-primary whitespace-nowrap">New ticket</Link>
        </div>
      </div>

      {tickets === null ? (
        <p className="text-sm text-mist">Loading…</p>
      ) : shown.length === 0 ? (
        <div className="panel p-8 text-center sm:p-10">
          <p className="font-semibold">{tickets.length ? 'No tickets match this status.' : 'You have not submitted any tickets yet.'}</p>
          {!tickets.length && <Link to="/tickets/new" className="btn-primary mt-4">Submit your first ticket</Link>}
        </div>
      ) : (
        <div className="panel divide-y divide-line">
          {shown.map((t) => (
            <Link key={t.id} to={`/tickets/${t.id}`} className="flex flex-col gap-2 p-4 hover:bg-maroon-50 sm:flex-row sm:items-center sm:gap-6">
              <span className="shrink-0 text-xs font-medium text-mist sm:w-20 sm:text-sm sm:font-normal">{ticketCode(t.ticket_no)}</span>
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold sm:truncate">{t.subject}</p>
                <p className="text-sm text-mist sm:truncate">{t.category}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2 sm:shrink-0 sm:gap-6">
                {t.is_anonymous && <AnonymousTag />}
                <span className="text-sm text-mist sm:w-24">{fmtDate(t.created_at)}</span>
                <span className="ml-auto sm:ml-0"><StatusBadge status={t.status} /></span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
