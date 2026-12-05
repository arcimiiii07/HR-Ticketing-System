import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { fmtDateTime } from '../lib/constants'

// Shows the original concern plus replies, and a reply box.
// viewer = 'employee' | 'admin'
export default function TicketThread({ ticket, viewer, locked, onChanged }) {
  const [replies, setReplies] = useState([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { data } = await supabase
      .from('ticket_replies').select('*').eq('ticket_id', ticket.id).order('created_at')
    setReplies(data || [])
  }, [ticket.id])

  useEffect(() => { load() }, [load])

  const send = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setBusy(true); setError('')
    const { error } = await supabase.rpc('add_reply', { p_ticket_id: ticket.id, p_message: text })
    setBusy(false)
    if (error) return setError(error.message)
    setText('')
    await load()
    onChanged?.()
  }

  const who = (role) => (role === viewer ? 'You' : role === 'admin' ? 'HR team' : 'Employee')

  return (
    <div className="space-y-4">
      <div className="panel p-4 sm:p-5">
        <p className="mb-2 text-xs text-mist">Original concern · {fmtDateTime(ticket.created_at)}</p>
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{ticket.description}</p>
      </div>

      {replies.map((r) => (
        <div
          key={r.id}
          className={`panel p-4 sm:p-5 ${r.sender_role === 'admin' ? 'border-l-4 border-l-maroon-600' : ''}`}
        >
          <p className="mb-2 text-xs text-mist">
            <span className="font-semibold text-ink">{who(r.sender_role)}</span> · {fmtDateTime(r.created_at)}
          </p>
          <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{r.message}</p>
        </div>
      ))}

      {locked ? (
        <p className="text-sm text-mist">This ticket is closed and can no longer receive replies.</p>
      ) : (
        <form onSubmit={send} className="panel p-4 sm:p-5">
          <label htmlFor="reply" className="label">
            {viewer === 'admin' ? 'Reply to employee' : 'Add a message'}
          </label>
          <textarea id="reply" rows={4} className="input" value={text}
            onChange={(e) => setText(e.target.value)} placeholder="Write your message…" />
          {error && <p className="mt-2 text-sm text-accent">{error}</p>}
          <div className="mt-3 flex justify-end">
            <button className="btn-primary w-full sm:w-auto" disabled={busy || !text.trim()}>
              {busy ? 'Sending…' : 'Send reply'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
