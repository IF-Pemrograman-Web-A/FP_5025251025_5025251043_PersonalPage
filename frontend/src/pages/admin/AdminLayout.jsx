import { useEffect } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { api } from '../../api/index.js'
import Spinner from '../../components/Spinner.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useApi } from '../../hooks/useApi.js'
import { accentFor } from '../../lib/accent.js'

export default function AdminLayout() {
  const { user, loading, logout } = useAuth()
  const loc = useLocation()
  const nav = useNavigate()
  const toast = useToast()
  const stats = useApi(() => (user ? api.dashboard.get() : Promise.resolve(null)), [user?.id, loc.pathname])

  if (loading) return <div className="flex min-h-dvh items-center justify-center"><Spinner /></div>
  if (!user) return <Navigate to="/admin/login" state={{ from: loc }} replace />

  const unread = stats.data?.messages_unread ?? 0
  const link = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? 'bg-white text-ink' : 'text-white hover:bg-white/15'}`

  async function onLogout() {
    try {
      await logout()
      toast('Anda sudah keluar.', 'info')
    } finally {
      nav('/admin/login')
    }
  }

  return (
    <div style={{ '--accent': accentFor(user.slug) }} className="flex min-h-dvh flex-col">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <p className="font-display text-lg font-bold">Admin {user.display_name}</p>
          <nav aria-label="Menu admin" className="flex flex-wrap gap-1">
            <NavLink to="/admin" end className={link}>Dasbor</NavLink>
            <NavLink to="/admin/sections" className={link}>Section</NavLink>
            <NavLink to="/admin/projects" className={link}>Proyek</NavLink>
            <NavLink to="/admin/media" className={link}>Media</NavLink>
            <NavLink to="/admin/messages" className={link}>
              Pesan{unread > 0 && <span className="ml-1.5 rounded-full bg-white px-2 py-0.5 text-xs font-bold text-ink">{unread}<span className="sr-only"> belum dibaca</span></span>}
            </NavLink>
          </nav>
          <div className="ml-auto flex gap-2">
            <Link to={`/u/${user.slug}?preview=1`} className="btn btn-secondary min-h-9 py-1">Lihat situs</Link>
            <button type="button" onClick={onLogout} className="btn min-h-9 border border-white py-1 text-white hover:bg-white/15">Keluar</button>
          </div>
        </div>
        <div className="h-1.5 bg-[var(--accent)]" />
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
