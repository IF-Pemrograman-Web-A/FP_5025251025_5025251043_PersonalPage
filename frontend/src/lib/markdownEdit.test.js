import { describe, expect, it } from 'vitest'
import { insertImage, insertLink, toggleList, wrapSelection } from './markdownEdit.js'

describe('markdownEdit', () => {
  it('membungkus teks terpilih dengan penanda tebal', () => {
    const r = wrapSelection('halo dunia', 5, 10, '**')
    expect(r.value).toBe('halo **dunia**')
    expect(r.value.slice(r.start, r.end)).toBe('dunia')
  })
  it('menyisipkan placeholder bila tidak ada teks terpilih', () => {
    expect(wrapSelection('', 0, 0, '**').value).toBe('**teks**')
  })
  it('mengubah beberapa baris menjadi daftar', () => {
    expect(toggleList('a\nb', 0, 3).value).toBe('- a\n- b')
  })
  it('mengembalikan daftar menjadi teks biasa', () => {
    expect(toggleList('- a\n- b', 0, 7).value).toBe('a\nb')
  })
  it('membuat item daftar pada baris kosong', () => {
    expect(toggleList('', 0, 0).value).toBe('- item')
  })
  it('menyisipkan tautan dari teks terpilih', () => {
    expect(insertLink('lihat ini', 6, 9, 'https://contoh.com').value).toBe('lihat [ini](https://contoh.com)')
  })
  it('menyisipkan gambar dengan alt dan path', () => {
    expect(insertImage('', 0, 0, 'Foto [saya]', 'uploads/a.png').value).toBe('![Foto saya](uploads/a.png)')
  })
})
