import { api } from '../../api/index.js'
import EmptyNote from '../../components/EmptyNote.jsx'
import ErrorState from '../../components/ErrorState.jsx'
import Spinner from '../../components/Spinner.jsx'
import UploadButton from '../../components/UploadButton.jsx'
import { useConfirm } from '../../context/ConfirmContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useApi, useTitle } from '../../hooks/useApi.js'
import { formatBytes } from '../../lib/format.js'

export default function MediaLibrary() {
  useTitle('Media')
  const confirm = useConfirm()
  const toast = useToast()
  const { data, loading, error, reload, setData } = useApi(api.media.list, [])

  async function copyPath(m) {
    try {
      await navigator.clipboard.writeText(m.url)
      toast(`Path ${m.url} disalin.`)
    } catch {
      toast(`Path gambar: ${m.url}`, 'info')
    }
  }

  async function onDelete(m) {
    const ok = await confirm({
      title: 'Hapus gambar?',
      message: `"${m.original_name}" akan dihapus permanen. Jika gambar ini dipakai di isi Markdown, gambarnya akan hilang dari tampilan.`,
      confirmLabel: 'Ya, hapus',
      danger: true,
    })
    if (!ok) return
    try {
      await api.media.remove(m.id)
      setData((rows) => rows.filter((r) => r.id !== m.id))
      toast('Gambar dihapus.')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold">Media</h1>
        <UploadButton variant="btn-accent" onUploaded={reload}>Unggah gambar</UploadButton>
      </div>
      <p className="mt-1 text-muted">JPG, PNG, atau WebP, maksimal 2 MB.</p>

      {loading && <div className="mt-8"><Spinner /></div>}
      {error && <div className="mt-8"><ErrorState error={error} onRetry={reload} /></div>}
      {data?.length === 0 && <div className="mt-8"><EmptyNote>Belum ada gambar. Unggah foto profil atau gambar proyek pertama Anda.</EmptyNote></div>}
      {data?.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {data.map((m) => (
            <li key={m.id} className="card overflow-hidden">
              <img src={m.url} alt={m.original_name} className="aspect-square w-full object-cover" loading="lazy" />
              <div className="p-3">
                <p className="truncate text-sm font-semibold" title={m.original_name}>{m.original_name}</p>
                <p className="text-xs text-muted">{formatBytes(m.size_bytes)}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-secondary min-h-9 px-3 py-1" onClick={() => copyPath(m)}>Salin path<span className="sr-only"> {m.original_name}</span></button>
                  <button type="button" className="btn min-h-9 px-3 py-1 text-danger hover:bg-[#fee4e2]" onClick={() => onDelete(m)}>Hapus<span className="sr-only"> {m.original_name}</span></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
