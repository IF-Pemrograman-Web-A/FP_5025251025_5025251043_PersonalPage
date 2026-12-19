export class ApiError extends Error {
  constructor(message, status, fields = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}
export class NetworkError extends Error {
  constructor(message = 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.') {
    super(message)
    this.name = 'NetworkError'
  }
}

const DEFAULT_BASE = import.meta.env?.VITE_API_BASE ?? './api'
const DEFAULT_STYLE = import.meta.env?.VITE_API_STYLE ?? 'path'

export function buildUrl(path, params, { base = DEFAULT_BASE, style = DEFAULT_STYLE } = {}) {
  const qs = new URLSearchParams()
  Object.entries(params ?? {}).forEach(([k, v]) => v !== undefined && v !== null && qs.set(k, String(v)))
  if (style === 'query') {
    const q = new URLSearchParams({ r: path })
    qs.forEach((v, k) => q.set(k, v))
    return `${base}/index.php?${q.toString().replace(/%2F/g, '/')}`
  }
  const rest = qs.toString()
  return `${base}${path}${rest ? `?${rest}` : ''}`
}

export async function request(method, path, { body, params, form } = {}) {
  const headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
  const init = { method, headers, credentials: 'same-origin' }
  if (form) init.body = form
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    init.body = JSON.stringify(body)
  }
  let res
  try {
    res = await fetch(buildUrl(path, params), init)
  } catch {
    throw new NetworkError()
  }
  let json = null
  try {
    json = await res.json()
  } catch {}
  if (!res.ok || json === null || json.error) {
    const err = json?.error
    throw new ApiError(err?.message ?? `Server mengembalikan respons tak terduga (HTTP ${res.status}).`, res.status, err?.fields ?? {})
  }
  return json.data
}
