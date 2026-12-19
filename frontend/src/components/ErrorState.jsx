import { Link } from 'react-router-dom'

export default function ErrorState({ error, onRetry, backTo }) {
  const notFound = error?.status === 404
  return (
    <div role="alert" className="card mx-auto max-w-xl p-8 text-center">
      <h1 className="font-display text-2xl font-bold">{notFound ? 'Halaman tidak ditemukan' : 'Data belum bisa dimuat'}</h1>
      <p className="mt-2 text-muted">{error?.message ?? 'Terjadi kesalahan.'}</p>
      <div className="mt-5 flex justify-center gap-2">
        {!notFound && onRetry && <button type="button" className="btn btn-primary" onClick={onRetry}>Coba lagi</button>}
        {backTo && <Link to={backTo.to} className="btn btn-secondary">{backTo.label}</Link>}
      </div>
    </div>
  )
}
