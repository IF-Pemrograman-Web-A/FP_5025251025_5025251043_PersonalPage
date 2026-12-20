import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { addToOutbox, clearOutbox, countOutbox, listOutbox } from './outbox.js'
import { flushOutbox, submitOrQueue } from './sync.js'

const ok = (data = {}) => ({ ok: true, status: 200, json: async () => ({ data }) })
const fail = (status, message) => ({ ok: false, status, json: async () => ({ error: { message } }) })

beforeEach(async () => {
  await clearOutbox()
})
afterEach(() => vi.unstubAllGlobals())

describe('outbox offline', () => {
  it('menyimpan dan membaca item antrean', async () => {
    await addToOutbox({ method: 'POST', path: '/x', body: { a: 1 }, label: 'Uji' })
    const items = await listOutbox()
    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({ path: '/x', ownerId: null, label: 'Uji' })
    expect(await countOutbox()).toBe(1)
  })
  it('submitOrQueue mengantre saat offline', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))
    const r = await submitOrQueue({ method: 'POST', path: '/profiles/orang-a/messages', body: { name: 'A' }, label: 'Pesan' })
    expect(r.queued).toBe(true)
    expect(await countOutbox()).toBe(1)
  })
  it('submitOrQueue tidak mengantre bila server menolak (422)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fail(422, 'Tidak valid')))
    await expect(submitOrQueue({ method: 'POST', path: '/x', body: {}, label: 'X' })).rejects.toMatchObject({ status: 422 })
    expect(await countOutbox()).toBe(0)
  })
  it('flushOutbox mengirim semua item lalu mengosongkan antrean', async () => {
    await addToOutbox({ method: 'POST', path: '/a', body: {}, label: '1' })
    await addToOutbox({ method: 'POST', path: '/b', body: {}, label: '2' })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(ok()))
    const r = await flushOutbox()
    expect(r.sent).toBe(2)
    expect(await countOutbox()).toBe(0)
  })
  it('flushOutbox berhenti saat masih offline dan item tetap tersimpan', async () => {
    await addToOutbox({ method: 'POST', path: '/a', body: {}, label: '1' })
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('offline')))
    const r = await flushOutbox()
    expect(r.offline).toBe(true)
    expect(await countOutbox()).toBe(1)
  })
  it('flushOutbox melewati item milik pemilik lain', async () => {
    await addToOutbox({ method: 'POST', path: '/sections', body: {}, label: 'milik 1', ownerId: 1 })
    const fetchMock = vi.fn().mockResolvedValue(ok())
    vi.stubGlobal('fetch', fetchMock)
    const r = await flushOutbox({ userId: 2 })
    expect(r.skipped).toBe(1)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(await countOutbox()).toBe(1)
  })
  it('flushOutbox membuang item yang ditolak server dan melaporkannya', async () => {
    await addToOutbox({ method: 'POST', path: '/a', body: {}, label: 'Pesan A' })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(fail(422, 'Email tidak valid')))
    const r = await flushOutbox()
    expect(r.rejected).toEqual([{ label: 'Pesan A', message: 'Email tidak valid' }])
    expect(await countOutbox()).toBe(0)
  })
})
