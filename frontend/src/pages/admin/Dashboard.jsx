import { Link } from 'react-router-dom'
import { api } from '../../api/index.js'
import ErrorState from '../../components/ErrorState.jsx'
import Spinner from '../../components/Spinner.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useSync } from '../../context/SyncContext.jsx'
import { useApi, useTitle } from '../../hooks/useApi.js'

export default function Dashboard() {
  useTitle('Dasbor')
  const { user } = useAuth()
  const { pending } = useSync()
  const { data, loading, error, reload } = useApi(api.dashboard.get, [])

  const stats = data && [
    { to: '/admin/sections', value: data.sections, label: 'Section', note: `${data.sections_published} dipublikasikan` },
    { to: '/admin/projects', value: data.projects, label: 'Proyek', note: `${data.projects_published} dipublikasikan` },
    { to: '/admin/media', value: data.media, label: 'Gambar', note: 'di pustaka media' },
    { to: '/admin/messages', value: data.messages_unread, label: 'Pesan baru', note: 'belum dibaca' },
  ]

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Halo, {user.display_name}</h1>
      <p className="mt-1 text-muted">Kelola isi halaman profil Anda dari sini.</p>

      {loading && <div className="mt-8"><Spinner /></div>}
      {error && <div className="mt-8"><ErrorState error={error} onRetry={reload} /></div>}
      {stats && (
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <li key={s.label}>
              <Link to={s.to} className="card block h-full p-5 hover:border-ink">
                <span className="block font-display text-5xl font-extrabold text-[var(--accent)]">{s.value}</span>
                <span className="mt-1 block font-semibold">{s.label}</span>
                <span className="block text-sm text-muted">{s.note}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/admin/sections/new" className="btn btn-accent">Tambah section</Link>
        <Link to="/admin/projects/new" className="btn btn-secondary">Tambah proyek</Link>
        <Link to={`/u/${user.slug}?preview=1`} className="btn btn-secondary">Pratinjau halaman saya</Link>
      </div>

      {pending > 0 && (
        <p className="mt-8 rounded-xl bg-[#fef0c7] p-4 text-sm font-medium text-[#5c3306]">
          {pending} data yang dibuat saat offline menunggu dikirim ke server.
        </p>
      )}
    </div>
  )
}
