const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50)
    .replace(/-+$/g, '')
}

function checkOrder(value, errors) {
  if (value === '' || value === null || value === undefined) return
  const n = Number(value)
  if (!Number.isInteger(n) || n < 0 || n > 9999) errors.sort_order = 'Urutan harus angka bulat 0 sampai 9999.'
}

export function validateSection(v) {
  const e = {}
  if (!v.title.trim()) e.title = 'Judul wajib diisi.'
  else if (v.title.trim().length > 100) e.title = 'Judul maksimal 100 karakter.'
  if (!v.slug.trim()) e.slug = 'Slug wajib diisi.'
  else if (!SLUG.test(v.slug.trim())) e.slug = 'Slug hanya boleh huruf kecil, angka, dan tanda hubung.'
  else if (v.slug.trim().length > 50) e.slug = 'Slug maksimal 50 karakter.'
  if (!v.content.trim()) e.content = 'Isi wajib diisi.'
  checkOrder(v.sort_order, e)
  return e
}

export function validateProject(v) {
  const e = {}
  if (!v.title.trim()) e.title = 'Judul wajib diisi.'
  else if (v.title.trim().length > 150) e.title = 'Judul maksimal 150 karakter.'
  if (!v.description.trim()) e.description = 'Deskripsi wajib diisi.'
  if (v.link_url && v.link_url.trim()) {
    try {
      const u = new URL(v.link_url.trim())
      if (!['http:', 'https:'].includes(u.protocol)) throw new Error('protocol')
    } catch {
      e.link_url = 'Link harus berupa URL http atau https yang lengkap.'
    }
  }
  checkOrder(v.sort_order, e)
  return e
}

export function validateMessage(v) {
  const e = {}
  if (!v.name.trim()) e.name = 'Nama wajib diisi.'
  else if (v.name.trim().length > 100) e.name = 'Nama maksimal 100 karakter.'
  if (!v.email.trim()) e.email = 'Email wajib diisi.'
  else if (!EMAIL.test(v.email.trim())) e.email = 'Masukkan email yang valid, misalnya nama@contoh.com.'
  if (!v.message.trim()) e.message = 'Pesan wajib diisi.'
  else if (v.message.trim().length < 5) e.message = 'Pesan minimal 5 karakter.'
  else if (v.message.trim().length > 2000) e.message = 'Pesan maksimal 2000 karakter.'
  return e
}
