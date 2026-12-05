import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/ThemeToggle'

export default function Register() {
  const { session, profile, loading, signUp } = useAuth()
  const navigate = useNavigate()
  const [f, setF] = useState({ name: '', department: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  if (!loading && session && profile) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (f.password.length < 8) return setError('Password must be at least 8 characters.')
    if (f.password !== f.confirm) return setError('Passwords do not match.')
    setBusy(true)
    const { data, error } = await signUp(f.email.trim(), f.password, f.name.trim(), f.department.trim())
    setBusy(false)
    if (error) return setError(error.message)
    if (data.session) navigate('/')
    else setNotice('Account created. Check your email to confirm it, then sign in.')
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-maroon-50/40 px-4 py-6">
      <div className="w-full max-w-sm">
        <div className="mb-2 flex justify-end"><ThemeToggle /></div>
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
            <input id="email" type="email" required className="input" value={f.email} onChange={set('email')} />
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
          {notice && <p className="text-sm font-medium text-ink">{notice}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Creating…' : 'Create account'}</button>
          <p className="text-center text-sm text-mist">
            Already registered? <Link to="/login" className="font-semibold text-accent hover:underline">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
