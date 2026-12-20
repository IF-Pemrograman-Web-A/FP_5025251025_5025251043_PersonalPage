import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError, NetworkError, buildUrl, request } from './client.js'

const jsonResponse = (body, status = 200) => ({ ok: status < 400, status, json: async () => body })

afterEach(() => vi.unstubAllGlobals())

describe('api client', () => {
  it('buildUrl gaya path', () => {
    expect(buildUrl('/profiles/orang-a', { preview: 1 }, { base: './api', style: 'path' })).toBe('./api/profiles/orang-a?preview=1')
  })
  it('buildUrl gaya query', () => {
    expect(buildUrl('/profiles/orang-a', { preview: 1 }, { base: './api', style: 'query' })).toBe('./api/index.php?r=/profiles/orang-a&preview=1')
  })
  it('request mengembalikan isi data dan mengirim header CSRF', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: { ok: true } }))
    vi.stubGlobal('fetch', fetchMock)
    await expect(request('POST', '/x', { body: { a: 1 } })).resolves.toEqual({ ok: true })
    const init = fetchMock.mock.calls[0][1]
    expect(init.headers['X-Requested-With']).toBe('XMLHttpRequest')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(init.body).toBe('{"a":1}')
  })
  it('request melempar ApiError dengan pesan field untuk 422', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ error: { message: 'Tidak valid', fields: { email: 'salah' } } }, 422)))
    const err = await request('POST', '/x', { body: {} }).catch((e) => e)
    expect(err).toBeInstanceOf(ApiError)
    expect(err.status).toBe(422)
    expect(err.fields.email).toBe('salah')
  })
  it('request melempar NetworkError saat fetch gagal', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
    await expect(request('GET', '/x')).rejects.toBeInstanceOf(NetworkError)
  })
  it('respons non-JSON dianggap ApiError', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => { throw new Error('bukan json') } }))
    await expect(request('GET', '/x')).rejects.toMatchObject({ name: 'ApiError', status: 500 })
  })
})
