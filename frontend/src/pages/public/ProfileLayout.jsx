import { Link, NavLink, Outlet, useParams, useSearchParams } from 'react-router-dom'
import { api } from '../../api/index.js'
import ErrorState from '../../components/ErrorState.jsx'
import Spinner from '../../components/Spinner.jsx'
import { useApi, useTitle } from '../../hooks/useApi.js'
import { accentFor } from '../../lib/accent.js'

export default function ProfileLayout() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const preview = params.get('preview') === '1'
  const { data, loading, error, reload } = useApi(() => api.profiles.show(slug, { preview }), [slug, preview])
  useTitle(data?.profile.display_name)

  const search = preview ? '?preview=1' : ''
  const tab = ({ isActive }) =>
    `rounded-t-lg px-4 py-2.5 text-sm font-semibold ${isActive ? 'bg-paper text-ink' : 'text-white hover:bg-white/15'}`

  if (loading && !data) {
    return <main id="main" tabIndex={-1} className="flex min-h-dvh items-center justify-center"><Spinner label="Memuat profil…" /></main>
  }
  if (error) {
    return (
      <main id="main" tabIndex={-1} className="flex min-h-dvh items-center justify-center p-6">
        <ErrorState error={error} onRetry={reload} backTo={{ to: '/', label: 'Pilih profil' }} />
      </main>
    )
  }
  const { profile } = data

  return (
    <div style={{ '--accent': accentFor(slug) }} className="flex min-h-dvh flex-col">
      {data.preview && (
        <div role="status" className="bg-[#fef0c7] px-4 py-2 text-sm font-medium text-[#5c3306]">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-x-4 gap-y-1">
            <p>Mode pratinjau: konten draft ikut tampil. Pengunjung tidak bisa melihatnya.</p>
            <button type="button" className="underline underline-offset-4" onClick={() => setParams({})}>Keluar dari pratinjau</button>
            <Link to="/admin" className="underline underline-offset-4">Kembali ke admin</Link>
          </div>
        </div>
      )}

      <header className="bg-[var(--accent)] text-white">
        <div className="mx-auto max-w-4xl px-4 pt-4">
          <Link to="/" className="inline-block py-1 text-sm underline underline-offset-4">Pilih profil lain</Link>
          <div className="pb-8 pt-8 md:pt-12">
            <h1 className="font-display text-5xl font-extrabold leading-none tracking-tight md:text-7xl">{profile.display_name}</h1>
            {profile.headline && <p className="mt-3 max-w-xl text-lg">{profile.headline}</p>}
          </div>
          <nav aria-label="Navigasi profil" className="flex gap-1">
            <NavLink to={`/u/${slug}${search}`} end className={tab}>Beranda</NavLink>
            <NavLink to={`/u/${slug}/projects${search}`} className={tab}>Proyek</NavLink>
            <NavLink to={`/u/${slug}/contact${search}`} className={tab}>Kontak</NavLink>
          </nav>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-4xl flex-1 px-4 py-10">
        <Outlet context={{ data, slug }} />
      </main>

      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">
        <p>Halaman profil {profile.display_name}</p>
      </footer>
    </div>
  )
}
