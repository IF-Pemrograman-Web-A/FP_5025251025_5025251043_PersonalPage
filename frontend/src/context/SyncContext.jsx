import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { countOutbox } from '../lib/outbox.js'
import { flushOutbox } from '../lib/sync.js'
import { useAuth } from './AuthContext.jsx'
import { useToast } from './ToastContext.jsx'

const SyncCtx = createContext({ online: true, pending: 0, syncing: false, syncNow: async () => {} })

export function SyncProvider({ children }) {
  const { user, loading } = useAuth()
  const toast = useToast()
  const [online, setOnline] = useState(() => navigator.onLine)
  const [pending, setPending] = useState(0)
  const [syncing, setSyncing] = useState(false)

  const refresh = useCallback(async () => {
    try {
      setPending(await countOutbox())
    } catch {
      setPending(0)
    }
  }, [])

  const syncNow = useCallback(async () => {
    setSyncing(true)
    try {
      const r = await flushOutbox({ userId: user?.id ?? null })
      if (r.sent > 0) toast(`${r.sent} data yang dibuat saat offline berhasil dikirim.`)
      r.rejected.forEach((x) => toast(`${x.label} ditolak server: ${x.message}`, 'error'))
    } catch {
      /* IndexedDB tidak tersedia */
    } finally {
      setSyncing(false)
      refresh()
    }
  }, [user, toast, refresh])

  useEffect(() => {
    refresh()
    const onChange = () => refresh()
    const onOnline = () => {
      setOnline(true)
      syncNow()
    }
    const onOffline = () => setOnline(false)
    window.addEventListener('outbox-changed', onChange)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('outbox-changed', onChange)
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [refresh, syncNow])

  // Saat aplikasi dibuka (dan status login sudah diketahui), kirim antrean yang tersisa.
  useEffect(() => {
    if (!loading && navigator.onLine) syncNow()
  }, [loading, user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo(() => ({ online, pending, syncing, syncNow }), [online, pending, syncing, syncNow])
  return <SyncCtx.Provider value={value}>{children}</SyncCtx.Provider>
}

export const useSync = () => useContext(SyncCtx)
