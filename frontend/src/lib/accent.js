// Setiap pemilik punya warna sendiri. Semua warna lolos kontras 4.5:1 dengan teks putih.
export const PALETTE = ['#0b6e64', '#5b3fd0', '#9a3412', '#1d4ed8']
const KNOWN = { 'orang-a': PALETTE[0], 'orang-b': PALETTE[1] }

export function accentFor(slug = '') {
  if (KNOWN[slug]) return KNOWN[slug]
  let h = 0
  for (const c of slug) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return PALETTE[h % PALETTE.length]
}
