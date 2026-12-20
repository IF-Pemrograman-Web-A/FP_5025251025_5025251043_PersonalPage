import { describe, expect, it } from 'vitest'
import { accentFor, PALETTE } from './accent.js'
import { formatBytes, formatDate, stripMarkdown, truncate } from './format.js'

describe('format dan accent', () => {
  it('formatDate memakai bulan bahasa Indonesia', () => {
    expect(formatDate('2026-12-16 11:50:00')).toMatch(/16 Des(?:ember)? 2026/)
    expect(formatDate('bukan tanggal')).toBe('')
  })
  it('formatBytes', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(2048)).toBe('2 KB')
    expect(formatBytes(1572864)).toBe('1.5 MB')
  })
  it('stripMarkdown membuang sintaks', () => {
    expect(stripMarkdown('**Halo** [situs](https://x.id) ![f](a.png)')).toBe('Halo situs')
  })
  it('truncate memotong dengan elipsis', () => {
    expect(truncate('abcdefghij', 5)).toBe('abcd…')
    expect(truncate('abc', 5)).toBe('abc')
  })
  it('accentFor konsisten dan berasal dari palet', () => {
    expect(accentFor('orang-a')).toBe(PALETTE[0])
    expect(accentFor('orang-b')).toBe(PALETTE[1])
    expect(PALETTE).toContain(accentFor('slug-lain'))
    expect(accentFor('slug-lain')).toBe(accentFor('slug-lain'))
  })
})
