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
          <h1 className="text-2xl font-bold">My tickets</h1>
          <p className="text-sm text-mist">Every concern you have submitted and where it stands.</p>
        </div>
        <div className="flex gap-3">
          <select className="input w-40" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <Link to="/tickets/new" className="btn-primary whitespace-nowrap">New ticket</Link>
        </div>
      </div>

      {tickets === null ? (
        <p className="text-sm text-mist">Loading…</p>
      ) : shown.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="font-semibold">{tickets.length ? 'No tickets match this status.' : 'You have not submitted any tickets yet.'}</p>
          {!tickets.length && <Link to="/tickets/new" className="btn-primary mt-4">Submit your first ticket</Link>}
        </div>
      ) : (
        <div className="panel divide-y divide-line">
          {shown.map((t) => (
            <Link key={t.id} to={`/tickets/${t.id}`} className="flex flex-wrap items-center gap-x-6 gap-y-1 p-4 hover:bg-maroon-50">
              <span className="w-20 text-sm text-mist">{ticketCode(t.ticket_no)}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{t.subject}</p>
                <p className="text-sm text-mist">{t.category}</p>
              </div>
              {t.is_anonymous && <AnonymousTag />}
              <span className="w-24 text-sm text-mist">{fmtDate(t.created_at)}</span>
              <StatusBadge status={t.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
