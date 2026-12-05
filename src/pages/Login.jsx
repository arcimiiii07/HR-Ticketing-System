import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from '../components/ThemeToggle'

export default function Login() {
  const { session, profile, profileError, loading, signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && session && profile) return <Navigate to="/" replace />

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true); setError('')
    const { error } = await signIn(email.trim(), password)
    setBusy(false)
    if (error) return setError('Incorrect email or password.')
    navigate('/')
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-maroon-50/40 px-4 py-6">
      <div className="w-full max-w-sm">
        <div className="mb-2 flex justify-end"><ThemeToggle /></div>
        <img src="/logo.png" alt="MiCare" className="mx-auto mb-4 h-20 w-auto rounded-lg dark:bg-white dark:p-2 sm:h-24" />
        <form onSubmit={submit} className="panel space-y-4 p-5 sm:p-6">
          <div>
            <h1 className="text-lg font-bold">Sign in</h1>
            <p className="text-sm text-mist">Submit and track your workplace concerns.</p>
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" value={email}
              onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required className="input" value={password}
              onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
          </div>
          {(error || (!loading && session && !profile && profileError)) && (
            <p className="text-sm text-accent">{error || profileError}</p>
          )}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
          <p className="text-center text-sm text-mist">
            New employee? <Link to="/register" className="font-semibold text-accent hover:underline">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  )
}
