import { describe, expect, it } from 'vitest'
import { slugify, validateMessage, validateProject, validateSection } from './validators.js'

const section = { title: 'Tentang', slug: 'tentang', content: 'isi', sort_order: '1' }

describe('validators', () => {
  it('slugify membersihkan aksen dan simbol', () => {
    expect(slugify('  Prestasi & Lomba 2026! ')).toBe('prestasi-lomba-2026')
    expect(slugify('Café Ünik')).toBe('cafe-unik')
  })
  it('section valid tidak punya error', () => {
    expect(validateSection(section)).toEqual({})
  })
  it('section: judul, slug, dan isi wajib', () => {
    const e = validateSection({ title: ' ', slug: '', content: '', sort_order: '' })
    expect(Object.keys(e).sort()).toEqual(['content', 'slug', 'title'])
  })
  it('section: slug tidak valid ditolak', () => {
    expect(validateSection({ ...section, slug: 'Slug Salah' }).slug).toMatch(/huruf kecil/)
  })
  it('section: urutan harus bilangan bulat 0-9999', () => {
    expect(validateSection({ ...section, sort_order: '-1' }).sort_order).toBeTruthy()
    expect(validateSection({ ...section, sort_order: '1.5' }).sort_order).toBeTruthy()
  })
  it('proyek: link harus http(s)', () => {
    const base = { title: 'X', description: 'y', link_url: '', sort_order: '0' }
    expect(validateProject(base)).toEqual({})
    expect(validateProject({ ...base, link_url: 'javascript:alert(1)' }).link_url).toBeTruthy()
    expect(validateProject({ ...base, link_url: 'https://contoh.com' })).toEqual({})
  })
  it('pesan: email dan panjang pesan divalidasi', () => {
    expect(validateMessage({ name: 'A', email: 'salah', message: 'halo halo' }).email).toBeTruthy()
    expect(validateMessage({ name: 'A', email: 'a@b.co', message: 'hai' }).message).toBeTruthy()
    expect(validateMessage({ name: 'A', email: 'a@b.co', message: 'halo halo' })).toEqual({})
  })
})
