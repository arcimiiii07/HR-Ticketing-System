import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { CATEGORIES } from '../../lib/constants'

export default function NewTicket() {
  const navigate = useNavigate()
  const [f, setF] = useState({ category: '', subject: '', description: '', anonymous: false })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (f.description.trim().length < 10) return setError('Please describe your concern in at least 10 characters.')
    setBusy(true)
    const { data, error } = await supabase.rpc('submit_ticket', {
      p_category: f.category, p_subject: f.subject, p_description: f.description, p_anonymous: f.anonymous,
    })
    setBusy(false)
    if (error) return setError(error.message)
    navigate(`/tickets/${data}`)
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-xl font-bold sm:text-2xl">New ticket</h1>
      <p className="mb-6 text-sm text-mist">Tell HR what is on your mind. Choose the category that fits best.</p>

      <form onSubmit={submit} className="panel space-y-5 p-4 sm:p-6">
        <div>
          <label className="label" htmlFor="cat">Category</label>
          <select id="cat" required className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
            <option value="" disabled>Select a category</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="subj">Subject</label>
          <input id="subj" required minLength={3} maxLength={150} className="input" value={f.subject}
            onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="A short summary" />
        </div>
        <div>
          <label className="label" htmlFor="desc">Details</label>
          <textarea id="desc" required rows={8} maxLength={5000} className="input" value={f.description}
            onChange={(e) => setF({ ...f, description: e.target.value })}
            placeholder="What happened, when, and who was involved?" />
        </div>

        <label className="flex cursor-pointer gap-3 rounded-md border border-line bg-maroon-50 p-4">
          <input type="checkbox" className="mt-1 h-4 w-4 accent-maroon-600" checked={f.anonymous}
            onChange={(e) => setF({ ...f, anonymous: e.target.checked })} />
          <span>
            <span className="block text-sm font-semibold">Submit anonymously</span>
            <span className="block text-sm text-mist">
              HR admins will not see your name, email or department. You can still view this ticket,
              track its status and reply to HR from your own account.
            </span>
          </span>
        </label>

        {error && <p className="text-sm text-accent">{error}</p>}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-3">
          <button type="button" className="btn-ghost" onClick={() => navigate('/tickets')}>Cancel</button>
          <button className="btn-primary" disabled={busy || !f.category}>{busy ? 'Submitting…' : 'Submit ticket'}</button>
        </div>
      </form>
    </div>
  )
}
