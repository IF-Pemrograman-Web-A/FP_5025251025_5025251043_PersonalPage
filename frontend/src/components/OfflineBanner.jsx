import { useSync } from '../context/SyncContext.jsx'

export default function OfflineBanner() {
  const { online, pending, syncing, syncNow } = useSync()
  if (online && pending === 0) return null
  return (
    <div role="status" className="bg-[#fef0c7] px-4 py-2 text-sm font-medium text-[#5c3306]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-1">
        {!online && <p>Anda sedang offline. Halaman yang pernah dibuka tetap bisa dibaca.</p>}
        {pending > 0 && <p>{pending} data menunggu dikirim ke server.</p>}
        {pending > 0 && online && (
          <button type="button" className="btn btn-secondary min-h-9 py-1" onClick={syncNow} disabled={syncing}>
            {syncing ? 'Mengirim…' : 'Kirim sekarang'}
          </button>
        )}
      </div>
    </div>
  )
}
