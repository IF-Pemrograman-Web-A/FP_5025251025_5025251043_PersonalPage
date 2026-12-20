import { Link } from 'react-router-dom'

/** Tombol Simpan draft, Publish, dan Batal untuk form konten. */
export default function SaveBar({ saving, onSave, cancelTo, wasPublished }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn btn-secondary" disabled={!!saving} onClick={() => onSave('draft')} aria-busy={saving === 'draft'}>
          {saving === 'draft' ? 'Menyimpan…' : 'Simpan draft'}
        </button>
        <button type="button" className="btn btn-accent" disabled={!!saving} onClick={() => onSave('published')} aria-busy={saving === 'published'}>
          {saving === 'published' ? 'Mempublikasikan…' : 'Publish'}
        </button>
        <Link to={cancelTo} className="btn btn-ghost">Batal</Link>
      </div>
      {wasPublished && (
        <p className="text-sm text-muted">Status sekarang: Published. Menekan Simpan draft akan menyembunyikan konten ini dari pengunjung.</p>
      )}
    </div>
  )
}
