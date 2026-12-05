import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { PRIORITIES, STATUSES, fmtDate, ticketCode } from '../../lib/constants'
import { AnonymousTag } from '../../components/Badges'
import TicketThread from '../../components/TicketThread'

export default function AdminTicketDetail() {
  const { id } = useParams()
  const [ticket, setTicket] = useState(undefined)
  const [saved, setSaved] = useState('')
  const [error, setError] = useState('')

  const load = () =>
    supabase.rpc('admin_list_tickets', { p_id: id }).then(({ data, error }) => {
      if (error) setError(error.message)
      setTicket(data?.[0] ?? null)
    })
  useEffect(() => { load() }, [id])

  const update = async (patch) => {
    const next = { ...ticket, ...patch }
    setSaved(''); setError('')
    const { error } = await supabase.rpc('admin_update_ticket', {
      p_id: ticket.id, p_status: next.status, p_priority: next.priority,
    })
    if (error) return setError(error.message)
    setTicket(next)
    setSaved('Saved')
  }

  if (ticket === undefined) return <p className="text-sm text-mist">Loading…</p>
  if (ticket === null) return (
    <div className="panel p-10 text-center">
      <p className="font-semibold">Ticket not found.</p>
      <Link to="/admin/tickets" className="btn-primary mt-4">Back to all tickets</Link>
    </div>
  )

  return (
    <div>
      <Link to="/admin/tickets" className="text-sm text-mist hover:text-accent">Back to all tickets</Link>
      <div className="mb-6 mt-2">
        <h1 className="break-words text-xl font-bold sm:text-2xl">{ticket.subject}</h1>
        <p className="mt-1 text-sm text-mist">{ticketCode(ticket.ticket_no)} · {ticket.category} · Submitted {fmtDate(ticket.created_at)}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TicketThread ticket={ticket} viewer="admin" locked={false} onChanged={load} />
        </div>

        <aside className="space-y-4 lg:self-start">
          <div className="panel space-y-4 p-4 sm:p-5">
            <h2 className="font-semibold">Review</h2>
            <div>
              <label className="label" htmlFor="status">Status</label>
              <select id="status" className="input" value={ticket.status} onChange={(e) => update({ status: e.target.value })}>
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="priority">Priority</label>
              <select id="priority" className="input" value={ticket.priority} onChange={(e) => update({ priority: e.target.value })}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>
            {saved && <p className="text-sm text-mist">{saved}</p>}
            {error && <p className="text-sm text-accent">{error}</p>}
          </div>

          <div className="panel p-4 sm:p-5">
            <h2 className="mb-3 font-semibold">Submitted by</h2>
            {ticket.is_anonymous ? (
              <div className="space-y-2 text-sm">
                <AnonymousTag />
                <p className="text-mist">This employee chose to stay anonymous. Their identity is not available to admins. Replies reach them through this ticket.</p>
              </div>
            ) : (
              <dl className="space-y-2 text-sm">
                <div><dt className="text-mist">Name</dt><dd className="font-medium">{ticket.submitter_name || '—'}</dd></div>
                <div><dt className="text-mist">Email</dt><dd className="break-all font-medium">{ticket.submitter_email || '—'}</dd></div>
                <div><dt className="text-mist">Department</dt><dd className="font-medium">{ticket.submitter_department || '—'}</dd></div>
              </dl>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
