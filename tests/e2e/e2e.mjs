import { chromium } from 'playwright'
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const require = createRequire(import.meta.url)
/**
 * Uji end-to-end di browser sungguhan. Syarat: aplikasi berjalan dengan database yang baru di-seed.
 *   cd tests/e2e && npm install && npx playwright install chromium
 *   E2E_BASE_URL=http://localhost/FP_5025251025_5025251043_PersonalPage/public/ node e2e.mjs
 * Opsional: CHROME_PATH=/jalur/ke/chrome untuk memakai Chrome/Chromium yang sudah ada.
 */
const BASE = (process.env.E2E_BASE_URL || 'http://127.0.0.1:8099/').replace(/\/?$/, '/')
const exe = process.env.CHROME_PATH || undefined
const here = path.dirname(fileURLToPath(import.meta.url))
const SHOTS = path.join(here, 'screenshots')
fs.mkdirSync(SHOTS, { recursive: true })
const UPLOAD_FILE = path.join(here, 'fixtures', 'upload-test.png')

const results = []
const consoleErrors = []
async function check(name, fn) {
  try { await fn(); results.push(['PASS', name]); console.log('  [PASS]', name) }
  catch (e) { results.push(['FAIL', name, e.message.split('\n')[0]]); console.log('  [FAIL]', name, '\n        ', e.message.split('\n')[0]) }
}
const ok = (c, m) => { if (!c) throw new Error(m) }

const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: 'id-ID' })
const page = await ctx.newPage()
page.setDefaultTimeout(8000)
page.on('pageerror', (e) => consoleErrors.push('pageerror: ' + e.message))
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push('console: ' + m.text()) })

const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')
const a11y = []
async function axeScan(label) {
  await page.evaluate(axeSrc)
  const r = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'] }))
  a11y.push([label, r.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length} node)`)])
}
const shot = (n) => page.screenshot({ path: path.join(SHOTS, `${n}.png`), fullPage: true })
const api = async (p) => (await (await page.request.get(BASE + 'api' + p)).json()).data

console.log('== Pengunjung ==')
await check('Halaman pemilih menampilkan Orang A dan Orang B', async () => {
  await page.goto(BASE); await page.getByRole('link', { name: /Orang A/ }).waitFor()
  ok(await page.getByRole('link', { name: /Orang B/ }).isVisible(), 'Orang B tidak tampil')
  await shot('01-picker'); await axeScan('Pemilih')
})
await check('Profil Orang A: tentang, keahlian, tanpa konten draft', async () => {
  await page.getByRole('link', { name: /Orang A/ }).click()
  await page.getByRole('heading', { name: 'Tentang saya' }).waitFor()
  const t = await page.locator('main').innerText()
  ok(t.includes('Keahlian') && t.includes('Pengalaman'), 'section utama hilang')
  ok(!t.includes('Hobi'), 'draft bocor')
  await shot('02-profile'); await axeScan('Profil beranda')
})
await check('Halaman proyek hanya memuat proyek published', async () => {
  await page.getByRole('link', { name: 'Proyek', exact: true }).click()
  await page.getByRole('heading', { name: 'Catatan Kuliah' }).waitFor()
  const t = await page.locator('main').innerText()
  ok(!t.includes('Dasbor Nilai'), 'draft bocor')
  await shot('03-projects'); await axeScan('Profil proyek')
})
await check('Form kontak: validasi, lalu kirim berhasil', async () => {
  await page.getByRole('link', { name: 'Kontak', exact: true }).click()
  await page.getByRole('button', { name: 'Kirim pesan' }).click()
  await page.getByText('Nama wajib diisi.').waitFor()
  await shot('04-contact-errors'); await axeScan('Kontak (error)')
  await page.getByLabel(/^Nama/).fill('Penguji E2E')
  await page.getByLabel(/^Email/).fill('penguji@example.com')
  await page.getByLabel(/^Pesan/).fill('Halo dari uji end-to-end.')
  await page.getByRole('button', { name: 'Kirim pesan' }).click()
  await page.getByText('Pesan terkirim.').waitFor()
})

console.log('== Pemilik ==')
await check('Login salah menampilkan error, login benar masuk dasbor', async () => {
  await page.goto(BASE + '#/admin/login')
  await page.getByLabel('Username').fill('orang-a'); await page.getByLabel('Password').fill('salah')
  await page.getByRole('button', { name: 'Masuk' }).click()
  await page.getByText('Username atau password salah.').waitFor()
  await axeScan('Login')
  await page.getByLabel('Password').fill('OrangA#2026')
  await page.getByRole('button', { name: 'Masuk' }).click()
  await page.getByRole('heading', { name: 'Halo, Orang A' }).waitFor()
  await shot('05-dashboard'); await axeScan('Dasbor')
})
await check('Akses admin tanpa login diarahkan ke halaman login (konteks baru)', async () => {
  const p2 = await (await browser.newContext()).newPage()
  await p2.goto(BASE + '#/admin/sections'); await p2.getByRole('heading', { name: 'Masuk sebagai pemilik' }).waitFor(); await p2.close()
})
await check('Daftar section menampilkan Hobi (draft)', async () => {
  await page.getByRole('navigation', { name: 'Menu admin' }).getByRole('link', { name: 'Section' }).click()
  await page.getByRole('heading', { name: 'Section halaman' }).waitFor()
  ok((await page.locator('tr', { hasText: 'Hobi' }).innerText()).includes('Draft'), 'Hobi bukan draft')
  await shot('06-sections-list'); await axeScan('Daftar section')
})
await check('Tambah section dengan editor (tebal, daftar) lalu Publish', async () => {
  await page.getByRole('link', { name: 'Tambah section' }).first().click()
  await page.getByLabel(/^Judul/).fill('Prestasi Lomba')
  ok((await page.getByLabel('Slug').inputValue()) === 'prestasi-lomba', 'slug otomatis salah')
  const ta = page.getByLabel(/^Isi/)
  await ta.fill('Juara'); await ta.selectText()
  await page.getByRole('button', { name: 'Tebal' }).click()
  await ta.press('End'); await ta.press('Enter'); await ta.type('Finalis web')
  await page.getByRole('button', { name: 'Daftar' }).click()
  ok((await ta.inputValue()).includes('**Juara**') && (await ta.inputValue()).includes('- Finalis web'), 'toolbar tidak bekerja: ' + await ta.inputValue())
  await page.getByRole('button', { name: 'Pratinjau', exact: true }).click()
  await page.locator('.md strong', { hasText: 'Juara' }).waitFor()
  await shot('07-section-form'); await axeScan('Form section')
  await page.getByRole('button', { name: 'Tulis', exact: true }).click()
  await page.getByRole('button', { name: 'Publish' }).click()
  await page.getByText('Section dipublikasikan.').waitFor()
  ok((await api('/profiles/orang-a')).sections.some((s) => s.slug === 'prestasi-lomba'), 'section published harus tampil di API publik')
})
await check('Validasi form: simpan kosong menampilkan error', async () => {
  await page.getByRole('link', { name: 'Tambah section' }).first().click()
  await page.getByRole('button', { name: 'Simpan draft' }).click()
  await page.getByText('Judul wajib diisi.').waitFor()
  ok(await page.evaluate(() => document.activeElement?.getAttribute('aria-invalid') === 'true'), 'fokus tidak pindah ke field error')
  await page.getByRole('link', { name: 'Batal' }).click()
})
await check('Preview menampilkan banner dan konten draft', async () => {
  await page.getByRole('link', { name: 'Pratinjau Hobi' }).click()
  await page.getByText('Mode pratinjau').waitFor()
  ok((await page.locator('main').innerText()).includes('Hobi'), 'draft tidak tampil di preview')
  await shot('08-preview')
})
await check('Tambah proyek dengan gambar dari pustaka lalu Publish', async () => {
  await page.goto(BASE + '#/admin/projects/new')
  await page.getByLabel(/^Judul/).fill('Proyek E2E')
  await page.getByLabel('Link proyek (opsional)').fill('https://example.com/e2e')
  await page.getByAltText('cover-a.png').click()
  await page.getByLabel(/^Deskripsi/).fill('Dibuat oleh **uji otomatis**.')
  await axeScan('Form proyek')
  await page.getByRole('button', { name: 'Publish' }).click()
  await page.getByText('Proyek dipublikasikan.').waitFor()
  const proj = (await api('/profiles/orang-a')).projects.find((p) => p.title === 'Proyek E2E')
  ok(proj && proj.image_url.includes('seed-cover-a'), 'proyek harus punya gambar sampul yang dipilih')
})
await check('Unggah gambar di pustaka media', async () => {
  await page.goto(BASE + '#/admin/media')
  await page.getByRole('heading', { name: 'Media' }).waitFor()
  await page.locator('input[type=file]').setInputFiles(UPLOAD_FILE)
  await page.getByText('Gambar berhasil diunggah.').waitFor()
  await page.getByText('upload-test.png').first().waitFor()
  await shot('09-media'); await axeScan('Media')
})
await check('Hapus gambar memakai dialog konfirmasi (batal lalu setuju)', async () => {
  await page.getByRole('button', { name: 'Hapus upload-test.png' }).click()
  await page.getByRole('dialog').waitFor()
  await page.getByRole('button', { name: 'Batal' }).click()
  ok(await page.getByText('upload-test.png').first().isVisible(), 'batal harus mempertahankan gambar')
  await page.getByRole('button', { name: 'Hapus upload-test.png' }).click()
  await page.getByRole('button', { name: 'Ya, hapus' }).click()
  await page.getByText('Gambar dihapus.').waitFor()
})
await check('Kotak pesan: pesan pengunjung tampil, tandai dibaca, hapus', async () => {
  await page.goto(BASE + '#/admin/messages')
  await page.getByRole('heading', { name: 'Penguji E2E' }).waitFor()
  await shot('10-messages'); await axeScan('Pesan')
  await page.getByRole('button', { name: /Tandai sudah dibaca dari Penguji E2E/ }).click()
  await page.getByRole('button', { name: /Tandai belum dibaca dari Penguji E2E/ }).waitFor()
  await page.getByRole('button', { name: /Hapus pesan dari Penguji E2E/ }).click()
  await page.getByRole('button', { name: 'Ya, hapus' }).click()
  await page.getByText('Pesan dihapus.').waitFor()
})
await check('Daftar proyek & hapus section hasil uji', async () => {
  await page.goto(BASE + '#/admin/projects'); await page.getByRole('heading', { name: 'Proyek portofolio' }).waitFor(); await axeScan('Daftar proyek')
  await page.goto(BASE + '#/admin/sections')
  await page.getByRole('button', { name: 'Hapus Prestasi Lomba' }).click()
  await page.getByRole('button', { name: 'Ya, hapus' }).click()
  await page.getByText('Section dihapus.').waitFor()
})
await check('Logout mengakhiri sesi', async () => {
  await page.getByRole('button', { name: 'Keluar' }).click()
  await page.getByRole('heading', { name: 'Masuk sebagai pemilik' }).waitFor()
})

console.log('== Tampilan mobile ==')
await check('Layout mobile 390px tanpa scroll horizontal', async () => {
  await page.setViewportSize({ width: 390, height: 844 })
  for (const h of ['#/', '#/u/orang-b', '#/u/orang-b/projects', '#/u/orang-b/contact']) {
    await page.goto(BASE + h); await page.waitForTimeout(500)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    ok(over <= 1, `scroll horizontal ${over}px di ${h}`)
  }
  await page.goto(BASE + '#/u/orang-b'); await page.waitForTimeout(400); await shot('11-mobile-profile')
  await page.goto(BASE + '#/'); await page.waitForTimeout(400); await shot('12-mobile-picker')
  await page.setViewportSize({ width: 1280, height: 860 })
})

console.log('== Offline (PWA) ==')
await check('Service worker aktif dan manifest valid', async () => {
  await page.goto(BASE); await page.evaluate(() => navigator.serviceWorker.ready)
  await page.reload(); await page.waitForTimeout(800)
  ok(await page.evaluate(() => !!navigator.serviceWorker.controller), 'halaman belum dikontrol service worker')
  const m = await (await page.request.get(BASE + 'manifest.webmanifest')).json()
  ok(m.display === 'standalone' && m.icons.length >= 3, 'manifest tidak lengkap')
})
await check('Offline: halaman profil yang pernah dibuka tetap terbuka', async () => {
  await page.goto(BASE + '#/u/orang-a/contact'); await page.getByRole('button', { name: 'Kirim pesan' }).waitFor()
  await page.goto(BASE + '#/u/orang-a'); await page.getByRole('heading', { name: 'Tentang saya' }).waitFor()
  await ctx.setOffline(true)
  await page.reload()
  await page.getByRole('heading', { name: 'Tentang saya' }).waitFor({ timeout: 10000 })
  await page.getByText('Anda sedang offline').first().waitFor()
  await shot('13-offline')
})
await check('Offline: pesan kontak diantrekan di IndexedDB lalu terkirim saat online', async () => {
  await page.getByRole('link', { name: 'Kontak', exact: true }).click()
  await page.getByLabel(/^Nama/).fill('Penguji Offline')
  await page.getByLabel(/^Email/).fill('offline@example.com')
  await page.getByLabel(/^Pesan/).fill('Dikirim saat tidak ada internet.')
  await page.getByRole('button', { name: 'Kirim pesan' }).click()
  await page.getByText('Pesan disimpan di perangkat ini.').waitFor()
  await page.getByText(/1 data menunggu dikirim/).waitFor()
  await ctx.setOffline(false)
  await page.getByText(/berhasil dikirim/).waitFor({ timeout: 15000 })
})

console.log('\nAksesibilitas (axe-core, WCAG 2.1 A/AA + best-practice):')
for (const [l, v] of a11y) console.log(' ', v.length ? 'X' : 'OK', l, v.join('; '))
console.log('\nError konsol browser:', consoleErrors.length ? consoleErrors : 'tidak ada')
const fails = results.filter((r) => r[0] === 'FAIL').length
console.log(`\nHasil E2E: ${results.length - fails} lulus, ${fails} gagal.`)
await browser.close()
process.exit(fails ? 1 : 0)
