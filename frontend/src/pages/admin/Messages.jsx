import { api } from '../../api/index.js'
import EmptyNote from '../../components/EmptyNote.jsx'
import ErrorState from '../../components/ErrorState.jsx'
import Spinner from '../../components/Spinner.jsx'
import { useConfirm } from '../../context/ConfirmContext.jsx'
import { useToast } from '../../context/ToastContext.jsx'
import { useApi, useTitle } from '../../hooks/useApi.js'
import { formatDate } from '../../lib/format.js'

export default function Messages() {
  useTitle('Pesan masuk')
  const confirm = useConfirm()
  const toast = useToast()
  const { data, loading, error, reload, setData } = useApi(api.messages.list, [])

  async function toggleRead(m) {
    try {
      await api.messages.setRead(m.id, !m.is_read)
      setData((rows) => rows.map((r) => (r.id === m.id ? { ...r, is_read: !m.is_read } : r)))
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  async function onDelete(m) {
    const ok = await confirm({ title: 'Hapus pesan?', message: `Pesan dari ${m.name} akan dihapus permanen.`, confirmLabel: 'Ya, hapus', danger: true })
    if (!ok) return
    try {
      await api.messages.remove(m.id)
      setData((rows) => rows.filter((r) => r.id !== m.id))
      toast('Pesan dihapus.')
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl font-bold">Pesan masuk</h1>
      <p className="mt-1 text-muted">Pesan dari formulir kontak. Balas lewat email pengirim.</p>

      {loading && <div className="mt-8"><Spinner /></div>}
      {error && <div className="mt-8"><ErrorState error={error} onRetry={reload} /></div>}
      {data?.length === 0 && <div className="mt-8"><EmptyNote>Belum ada pesan. Pesan dari pengunjung akan muncul di sini.</EmptyNote></div>}
      {data?.length > 0 && (
        <ul className="mt-6 space-y-4">
          {data.map((m) => (
            <li key={m.id}>
              <article className={`card p-5 ${m.is_read ? '' : 'border-l-8 border-l-[var(--accent)]'}`}>
                <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h2 className="font-display text-lg font-bold">{m.name}</h2>
                  {!m.is_read && <span className="rounded-full bg-ink px-2.5 py-0.5 text-xs font-bold text-white">Baru</span>}
                  <a href={`mailto:${m.email}`} className="text-sm underline underline-offset-4">{m.email}</a>
                  <time dateTime={m.created_at.replace(' ', 'T')} className="ml-auto text-sm text-muted">{formatDate(m.created_at)}</time>
                </header>
                <p className="mt-3 whitespace-pre-line">{m.message}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-secondary min-h-9 py-1" onClick={() => toggleRead(m)}>
                    {m.is_read ? 'Tandai belum dibaca' : 'Tandai sudah dibaca'}<span className="sr-only"> dari {m.name}</span>
                  </button>
                  <button type="button" className="btn min-h-9 py-1 text-danger hover:bg-[#fee4e2]" onClick={() => onDelete(m)}>Hapus<span className="sr-only"> pesan dari {m.name}</span></button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
