import { Link } from 'react-router-dom'
import EmptyNote from '../../components/EmptyNote.jsx'
import ErrorState from '../../components/ErrorState.jsx'
import Spinner from '../../components/Spinner.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { useAuth } from '../../context/AuthContext.jsx'
import { useConfirm } from '../../context/ConfirmContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useApi, useTitle } from '../../hooks/useApi.js'
import { formatDate } from '../../lib/format.js'

/** Daftar CRUD generik untuk section dan proyek. */
export default function ResourceList({ title, noun, basePath, load, remove, previewPath, extraColumn }) {
  useTitle(title)
  const { user } = useAuth()
  const confirm = useConfirm()
  const toast = useToast()
  const { data, loading, error, reload, setData } = useApi(load, [])

  async function onDelete(row) {
    const ok = await confirm({
      title: `Hapus ${noun}?`,
      message: `"${row.title}" akan dihapus permanen dan tidak bisa dikembalikan.`,
      confirmLabel: 'Ya, hapus',
      danger: true,
    })
    if (!ok) return
    try {
      await remove(row.id)
      setData((rows) => rows.filter((r) => r.id !== row.id))
      toast(`${noun[0].toUpperCase()}${noun.slice(1)} dihapus.`)
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">{title}</h1>
        <Link to={`${basePath}/new`} className="btn btn-accent">Tambah {noun}</Link>
      </div>

      {loading && <div className="mt-8"><Spinner /></div>}
      {error && <div className="mt-8"><ErrorState error={error} onRetry={reload} /></div>}
      {data && data.length === 0 && (
        <div className="mt-8"><EmptyNote action={<Link to={`${basePath}/new`} className="btn btn-accent">Tambah {noun} pertama</Link>}>Belum ada {noun}.</EmptyNote></div>
      )}
      {data && data.length > 0 && (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <caption className="sr-only">Daftar {noun}</caption>
            <thead className="border-b border-line bg-paper">
              <tr>
                <th scope="col" className="px-4 py-3">Judul</th>
                {extraColumn && <th scope="col" className="px-4 py-3">{extraColumn.header}</th>}
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Urutan</th>
                <th scope="col" className="px-4 py-3">Diubah</th>
                <th scope="col" className="px-4 py-3"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.id} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-3 font-semibold">{row.title}</th>
                  {extraColumn && <td className="px-4 py-3 text-muted">{extraColumn.render(row)}</td>}
                  <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                  <td className="px-4 py-3">{row.sort_order}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(row.updated_at)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link to={`${basePath}/${row.id}`} className="btn btn-secondary min-h-9 py-1">Edit<span className="sr-only"> {row.title}</span></Link>
                      <Link to={previewPath(user)} className="btn btn-ghost min-h-9 py-1">Pratinjau<span className="sr-only"> {row.title}</span></Link>
                      <button type="button" onClick={() => onDelete(row)} className="btn min-h-9 py-1 text-danger hover:bg-[#fee4e2]">Hapus<span className="sr-only"> {row.title}</span></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
