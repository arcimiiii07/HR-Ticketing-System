import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function Layout({ children }) {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const isAdmin = profile?.role === 'admin'

  const links = isAdmin
    ? [{ to: '/admin', label: 'Dashboard', end: true }, { to: '/admin/tickets', label: 'All tickets' }]
    : [{ to: '/tickets', label: 'My tickets', end: true }, { to: '/tickets/new', label: 'New ticket' }]

  const linkCls = ({ isActive }) =>
    `border-b-2 py-5 text-sm font-medium ${isActive ? 'border-maroon-600 text-accent' : 'border-transparent text-mist hover:text-ink'}`

  return (
    <div className="min-h-screen bg-maroon-50/40">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-8 px-4">
          <img src="/logo.png" alt="MiCare" className="h-12 w-auto rounded-md dark:bg-white dark:px-2" />
          <nav className="flex flex-1 gap-6">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>{l.label}</NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-4 text-sm">
            <span className="hidden text-mist sm:block">
              {profile?.full_name || profile?.email}{isAdmin && ' (Admin)'}
            </span>
            <ThemeToggle />
            <button className="btn-ghost" onClick={async () => { await signOut(); navigate('/login') }}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  )
}
