import { Link } from 'react-router-dom'
import { useTitle } from '../hooks/useApi.js'

export default function NotFound() {
  useTitle('Halaman tidak ditemukan')
  return (
    <main id="main" tabIndex={-1} className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="font-display text-4xl font-bold">Halaman tidak ditemukan</h1>
      <p className="text-muted">Alamat yang Anda buka tidak ada di aplikasi ini.</p>
      <Link to="/" className="btn btn-primary">Ke daftar profil</Link>
    </main>
  )
}
