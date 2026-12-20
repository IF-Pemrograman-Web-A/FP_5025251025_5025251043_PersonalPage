// Fungsi murni untuk toolbar editor Markdown. Semua mengembalikan { value, start, end }.

export function wrapSelection(value, start, end, before, after = before, placeholder = 'teks') {
  const selected = value.slice(start, end) || placeholder
  const next = value.slice(0, start) + before + selected + after + value.slice(end)
  return { value: next, start: start + before.length, end: start + before.length + selected.length }
}

/** Ubah baris terpilih menjadi daftar "- item"; jika sudah daftar, kembalikan ke teks biasa. */
export function toggleList(value, start, end) {
  const lineStart = start === 0 ? 0 : value.lastIndexOf('\n', start - 1) + 1
  let lineEnd = value.indexOf('\n', end)
  if (lineEnd === -1) lineEnd = value.length
  const lines = value.slice(lineStart, lineEnd).split('\n')
  let out
  if (lines.every((l) => l.trim() === '')) {
    out = '- item'
  } else {
    const allListed = lines.filter((l) => l.trim() !== '').every((l) => /^\s*[-*]\s+/.test(l))
    out = lines
      .map((l) => (l.trim() === '' ? l : allListed ? l.replace(/^(\s*)[-*]\s+/, '$1') : `- ${l}`))
      .join('\n')
  }
  return { value: value.slice(0, lineStart) + out + value.slice(lineEnd), start: lineStart, end: lineStart + out.length }
}

export function insertLink(value, start, end, url, text = '') {
  const label = text || value.slice(start, end) || 'teks tautan'
  const md = `[${label}](${url})`
  return { value: value.slice(0, start) + md + value.slice(end), start, end: start + md.length }
}

export function insertImage(value, start, end, alt, path) {
  const md = `![${alt.replace(/[\[\]]/g, '')}](${path})`
  return { value: value.slice(0, start) + md + value.slice(end), start, end: start + md.length }
}
