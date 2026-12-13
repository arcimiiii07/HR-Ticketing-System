import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { session, profile, loading, signUp } = useAuth()
  const [f, setF] = useState({ name: '', department: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [createdEmail, setCreatedEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  if (!loading && session && profile) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setError('')
    const name = f.name.trim()
    const email = f.email.trim().toLowerCase()
    if (!name) return setError('Please enter your full name.')
    if (f.password.length < 8) return setError('Password must be at least 8 characters.')
    if (f.password !== f.confirm) return setError('Passwords do not match.')

    setBusy(true)
    const { data, error } = await signUp(email, f.password, name, f.department.trim())
    setBusy(false)

    if (error) {
      if (/already\s*(registered|exists)/i.test(error.message)) {
        return setError('An account with this email already exists. Please sign in instead.')
      }
      return setError(error.message)
    }

    if (!data?.user || (Array.isArray(data.user.identities) && data.user.identities.length === 0)) {
      return setError('An account with this email already exists. Please sign in instead.')
    }

    if (!data.session) {
      return setError('Email confirmation is still enabled in Supabase Auth settings. Disable "Confirm email" to complete signup without email confirmation.')
    }

    setCreatedEmail(email)
  }

  if (createdEmail) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center px-4 py-6">
        <div className="w-full max-w-sm">
          <img src="/logo.png" alt="MiCare" className="mx-auto mb-4 h-20 w-auto rounded-lg dark:bg-white dark:p-2 sm:h-24" />
          <div className="panel space-y-4 p-5 text-center sm:p-6">
            <h1 className="text-lg font-bold">Account created successfully</h1>
            <p className="text-sm text-mist">
              Your employee account for <span className="font-medium text-ink">{createdEmail}</span> is ready. Please sign in to continue.
            </p>
            <Link to="/login" state={{ email: createdEmail }} className="btn-primary w-full">
              Go to Sign in
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4 py-6">
      <div className="w-full max-w-sm">
        <img src="/logo.png" alt="MiCare" className="mx-auto mb-4 h-20 w-auto rounded-lg dark:bg-white dark:p-2 sm:h-24" />
        <form onSubmit={submit} className="panel space-y-4 p-5 sm:p-6">
          <h1 className="text-lg font-bold">Create your account</h1>
          <div>
            <label className="label" htmlFor="name">Full name</label>
            <input id="name" required className="input" value={f.name} onChange={set('name')} />
          </div>
          <div>
            <label className="label" htmlFor="dept">Department (optional)</label>
            <input id="dept" className="input" value={f.department} onChange={set('department')} />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" value={f.email} onChange={set('email')} autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="pw">Password</label>
            <input id="pw" type="password" required className="input" value={f.password} onChange={set('password')} autoComplete="new-password" />
          </div>
          <div>
            <label className="label" htmlFor="pw2">Confirm password</label>
            <input id="pw2" type="password" required className="input" value={f.confirm} onChange={set('confirm')} autoComplete="new-password" />
          </div>
          {error && <p className="text-sm text-accent">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
          <p className="text-center text-sm text-mist">
            Already registered? <Link to="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
