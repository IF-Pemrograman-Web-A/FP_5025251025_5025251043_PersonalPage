import { ApiError, NetworkError, request } from '../api/client.js'
import { addToOutbox, listOutbox, removeFromOutbox } from './outbox.js'

/** Kirim sekarang; jika offline, simpan ke antrean IndexedDB. */
export async function submitOrQueue({ method, path, body, label, ownerId = null }) {
  try {
    const data = await request(method, path, { body })
    return { queued: false, data }
  } catch (e) {
    if (e instanceof NetworkError) {
      await addToOutbox({ method, path, body, label, ownerId })
      return { queued: true }
    }
    throw e
  }
}

let flushing = false

/**
 * Kirim ulang antrean. Item milik pemilik lain atau yang butuh login dilewati (tetap di antrean).
 * Berhenti begitu koneksi putus. Item yang ditolak server (4xx) dibuang dan dilaporkan.
 */
export async function flushOutbox({ userId = null } = {}) {
  const result = { sent: 0, rejected: [], skipped: 0, offline: false }
  if (flushing) return result
  flushing = true
  try {
    for (const item of await listOutbox()) {
      if (item.ownerId !== null && item.ownerId !== userId) {
        result.skipped++
        continue
      }
      try {
        await request(item.method, item.path, { body: item.body })
        await removeFromOutbox(item.id)
        result.sent++
      } catch (e) {
        if (e instanceof NetworkError) {
          result.offline = true
          break
        }
        if (e instanceof ApiError && e.status === 401) {
          result.skipped++
          continue
        }
        await removeFromOutbox(item.id)
        result.rejected.push({ label: item.label, message: e.message })
      }
    }
  } finally {
    flushing = false
  }
  return result
}
