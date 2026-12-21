# Hasil Pengujian

Diuji pada 20 Desember 2026 di lingkungan lokal: PHP 8.3.6, MariaDB 10.11, Node.js 22, Chromium (build Playwright 1243). Semua pengujian dijalankan pada salinan bersih repositori (`npm ci`, build ulang, database baru dari `schema.sql` + `seed.sql`).

## Ringkasan

| Jenis | Alat | Hasil |
|---|---|---|
| REST API (integrasi lewat HTTP) | `php tests/api/run.php` | **36 lulus, 0 gagal** |
| Unit frontend | Vitest (`npm test`) |  |
| End-to-end di browser | Playwright (`tests/e2e/e2e.mjs`) | |
| Aksesibilitas | axe-core (WCAG 2.1 A/AA + best-practice) |  |
| Kualitas halaman | Lighthouse (mobile, throttling bawaan) |  |

## Cakupan test REST API (36)

Publik (health, daftar profil, hanya konten published, 404, preview ditolak untuk pengunjung, routing gaya query), pesan kontak (valid, email salah, tanpa header CSRF), autentikasi (401 tanpa login, password salah, login, sesi terpisah A dan B), CRUD section (buat, slug ganda, slug tidak valid, draft tersembunyi, preview pemilik, preview ditolak untuk pemilik lain, ubah dan publish, isolasi data antar pemilik, hapus), CRUD proyek (siklus lengkap, link bukan http/https), media (upload valid dengan nama acak, file palsu berisi PHP, melebihi batas ukuran, gambar milik pemilik lain, pemasangan gambar sendiri, hapus), kotak pesan (daftar, tandai dibaca, hapus, isolasi antar pemilik), dan logout.

## Cakupan test frontend (32)

Fungsi editor Markdown (tebal, daftar, tautan, gambar), validasi form dan `slugify`, format tanggal/ukuran/teks, warna aksen pemilik, klien API (URL gaya path dan query, header CSRF, `ApiError` untuk 422, `NetworkError`, respons bukan JSON), dan antrean offline IndexedDB (simpan, antre saat offline, kirim ulang, berhenti saat masih offline, lewati item pemilik lain, buang item yang ditolak server).

## Skenario end-to-end (20)

Pemilih profil; profil tanpa konten draft; proyek hanya yang published; form kontak (validasi dan pengiriman); login salah dan benar; admin tanpa login diarahkan ke login; daftar section; tambah section dengan toolbar editor lalu Publish; validasi form dan pemindahan fokus ke field error; pratinjau draft; tambah proyek dengan gambar dari pustaka; unggah gambar; dialog konfirmasi hapus (batal lalu setuju); kotak pesan (tandai dibaca, hapus); hapus section; logout; tata letak mobile 390 px tanpa scroll horizontal; service worker dan manifest; halaman tetap terbuka saat offline; pesan kontak saat offline diantrekan lalu terkirim otomatis saat online.

## Lighthouse (halaman publik, build produksi)

| Halaman | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Pemilih profil | 87 | 100 | 100 | 100 |
| Profil beranda | 87 | 100 | 100 | 100 |
| Profil proyek | 96 | 100 | 100 | 100 |
| Kontak | 87 | 100 | 100 | 100 |
| Login pemilik | 88 | 100 | 100 | 100 |

Halaman admin diperiksa dengan axe-core (mesin yang sama dengan audit Accessibility Lighthouse) karena Lighthouse tidak login: dasbor, daftar section, form section, form proyek, media, pesan, dan daftar proyek semuanya 0 pelanggaran.

## Catatan dan keterbatasan

- Angka Lighthouse diukur terhadap server PHP bawaan di komputer yang sama dengan emulasi mobile. Ukur ulang pada URL produksi, karena hasilnya bergantung pada hosting dan jaringan.
- Belum diuji di perangkat fisik, browser selain Chromium, dan URL produksi (HTTPS). Jalankan ulang `e2e.mjs` dengan `E2E_BASE_URL` yang diarahkan ke URL produksi setelah deploy, dengan database yang baru di-seed.
- Instal PWA ("Add to Home Screen") hanya tersedia lewat HTTPS. Service worker, manifest, dan perilaku offline sudah terverifikasi pada localhost.
- Saat offline hanya pembuatan data baru yang diantrekan (pesan kontak, section, proyek). Mengubah data yang sudah ada dan mengunggah gambar membutuhkan koneksi.