import { Link } from 'react-router-dom'
import { api } from '../../api/index.js'
import ErrorState from '../../components/ErrorState.jsx'
import Spinner from '../../components/Spinner.jsx'
import { useApi, useTitle } from '../../hooks/useApi.js'
import { accentFor } from '../../lib/accent.js'

export default function Home() {
  useTitle('Pilih profil')
  const { data, loading, error, reload } = useApi(api.profiles.list, [])

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-baseline gap-x-4 bg-ink px-6 py-3 text-white">
        <h1 className="font-display text-lg font-bold">Personal Page</h1>
        <p className="text-sm text-white/85">Pilih satu profil untuk dilihat.</p>
      </header>

      <main id="main" tabIndex={-1} className="grid flex-1 md:grid-cols-2">
        {loading && <div className="col-span-full flex items-center justify-center p-10"><Spinner label="Memuat profil…" /></div>}
        {error && <div className="col-span-full p-6"><ErrorState error={error} onRetry={reload} /></div>}
        {data?.map((p) => (
          <Link
            key={p.slug}
            to={`/u/${p.slug}`}
            style={{ '--accent': accentFor(p.slug) }}
            className="group flex min-h-[46dvh] flex-col justify-between gap-10 bg-[var(--accent)] p-8 text-white transition-[padding] duration-200 hover:md:pl-16 md:p-14"
          >
            {p.image_url ? (
              <img src={p.image_url} alt="" className="size-28 rounded-3xl object-cover ring-4 ring-white/30 md:size-40" />
            ) : (
              <span aria-hidden="true" className="flex size-28 items-center justify-center rounded-3xl bg-white/20 font-display text-6xl font-bold md:size-40">{p.display_name[0]}</span>
            )}
            <div>
              <h2 className="font-display text-6xl font-extrabold leading-[0.95] tracking-tight md:text-8xl">{p.display_name}</h2>
              <p className="mt-4 max-w-md text-lg">{p.headline}</p>
              <p className="mt-6 inline-block border-b-2 border-white pb-0.5 font-semibold">Buka halaman profil</p>
            </div>
          </Link>
        ))}
      </main>

      <footer className="flex flex-wrap justify-between gap-2 bg-ink px-6 py-3 text-sm text-white">
        <p>Dua profil, satu aplikasi.</p>
        <Link to="/admin/login" className="underline underline-offset-4">Masuk sebagai pemilik</Link>
      </footer>
    </div>
  )
}
