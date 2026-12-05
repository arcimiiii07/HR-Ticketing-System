import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { fmtDate, ticketCode } from '../../lib/constants'
import { AnonymousTag, StatusBadge } from '../../components/Badges'
import TicketThread from '../../components/TicketThread'

export default function TicketDetail() {
  const { id } = useParams()
  const [ticket, setTicket] = useState(undefined)

  const load = () =>
    supabase.from('tickets').select('*').eq('id', id).maybeSingle().then(({ data }) => setTicket(data))
  useEffect(() => { load() }, [id])

  if (ticket === undefined) return <p className="text-sm text-mist">Loading…</p>
  if (ticket === null) return (
    <div className="panel p-10 text-center">
      <p className="font-semibold">Ticket not found.</p>
      <Link to="/tickets" className="btn-primary mt-4">Back to my tickets</Link>
    </div>
  )

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/tickets" className="text-sm text-mist hover:text-accent">Back to my tickets</Link>
      <div className="mb-6 mt-2">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <h1 className="break-words text-xl font-bold sm:text-2xl">{ticket.subject}</h1>
          <StatusBadge status={ticket.status} />
          {ticket.is_anonymous && <AnonymousTag />}
        </div>
        <p className="mt-1 text-sm text-mist">
          {ticketCode(ticket.ticket_no)} · {ticket.category} · Submitted {fmtDate(ticket.created_at)}
        </p>
      </div>
      <TicketThread ticket={ticket} viewer="employee" locked={ticket.status === 'Closed'} onChanged={load} />
    </div>
  )
}
