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
    `whitespace-nowrap border-b-2 py-2.5 text-sm font-medium sm:py-5 ${isActive ? 'border-maroon-600 text-accent' : 'border-transparent text-mist hover:text-ink'}`

  return (
    <div className="min-h-[100dvh] bg-maroon-50/40">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5 sm:gap-8 sm:py-0">
          <img src="/logo.png" alt="MiCare" className="h-9 w-auto shrink-0 rounded-md dark:bg-white dark:px-2 sm:h-12" />
          <nav className="hidden flex-1 gap-6 sm:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>{l.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 text-sm sm:gap-4">
            <span className="hidden max-w-[200px] truncate text-mist md:block">
              {profile?.full_name || profile?.email}{isAdmin && ' (Admin)'}
            </span>
            <ThemeToggle className="px-2.5 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm" />
            <button
              className="btn-ghost whitespace-nowrap px-2.5 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm"
              onClick={async () => { await signOut(); navigate('/login') }}
            >
              Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-6 border-t border-line px-4 sm:hidden">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>{l.label}</NavLink>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-5 sm:py-8">{children}</main>
    </div>
  )
}
