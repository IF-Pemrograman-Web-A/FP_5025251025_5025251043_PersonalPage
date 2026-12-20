// Antrean data yang dibuat saat offline (IndexedDB). Dikirim ulang saat koneksi kembali.
const DB_NAME = 'pp-outbox'
const STORE = 'queue'
let dbPromise = null

function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true })
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => {
        dbPromise = null
        reject(req.error)
      }
    })
  }
  return dbPromise
}

const wrap = (req) =>
  new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })

async function store(mode) {
  const db = await open()
  return db.transaction(STORE, mode).objectStore(STORE)
}

function notify() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('outbox-changed'))
}

/** item: { method, path, body, label, ownerId? } ownerId null = publik (mis. pesan kontak) */
export async function addToOutbox(item) {
  const id = await wrap((await store('readwrite')).add({ ownerId: null, ...item, createdAt: Date.now() }))
  notify()
  return id
}
export async function listOutbox() {
  return wrap((await store('readonly')).getAll())
}
export async function removeFromOutbox(id) {
  await wrap((await store('readwrite')).delete(id))
  notify()
}
export async function countOutbox() {
  return wrap((await store('readonly')).count())
}
export async function clearOutbox() {
  await wrap((await store('readwrite')).clear())
  notify()
}
