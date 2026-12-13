import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import ThemeToggle from './components/ThemeToggle'
import Login from './pages/Login'
import Register from './pages/Register'
import MyTickets from './pages/employee/MyTickets'
import NewTicket from './pages/employee/NewTicket'
import TicketDetail from './pages/employee/TicketDetail'
import Dashboard from './pages/admin/Dashboard'
import AdminTickets from './pages/admin/AdminTickets'
import AdminTicketDetail from './pages/admin/AdminTicketDetail'

function Protected({ role, children }) {
  const { session, profile, loading } = useAuth()
  if (loading) return <p className="p-10 text-center text-sm text-mist">Loading…</p>
  if (!session || !profile) return <Navigate to="/login" replace />
  if (profile.role !== role) return <Navigate to="/" replace />
  return <Layout>{children}</Layout>
}

function Home() {
  const { session, profile, loading } = useAuth()
  if (loading) return <p className="p-10 text-center text-sm text-mist">Loading…</p>
  if (!session || !profile) return <Navigate to="/login" replace />
  return <Navigate to={profile.role === 'admin' ? '/admin' : '/tickets'} replace />
}

export default function App() {
  return (
    <div className="min-h-[100dvh] bg-maroon-50/40">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/tickets" element={<Protected role="employee"><MyTickets /></Protected>} />
        <Route path="/tickets/new" element={<Protected role="employee"><NewTicket /></Protected>} />
        <Route path="/tickets/:id" element={<Protected role="employee"><TicketDetail /></Protected>} />

        <Route path="/admin" element={<Protected role="admin"><Dashboard /></Protected>} />
        <Route path="/admin/tickets" element={<Protected role="admin"><AdminTickets /></Protected>} />
        <Route path="/admin/tickets/:id" element={<Protected role="admin"><AdminTicketDetail /></Protected>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ThemeToggle className="fixed bottom-4 right-4 z-50 h-10 w-10 rounded-full bg-surface p-0 shadow-md sm:bottom-6 sm:right-6" />
    </div>
  )
}
