# Personal Page: Final Project Pemrograman Web, Departemen Teknik Informatika ITS

Aplikasi dua halaman profil pribadi dalam satu aplikasi. Pengunjung memilih profil yang ingin dilihat, sedangkan masing-masing pemilik login untuk mengubah isi halamannya tanpa menyentuh kode.

## Anggota Kelompok
| Nama|NRP |
|---|---|
|Elba Galuh Hardiyanti|5025251025|
|Tri Zuyyina Rohmah|5025251043|

## Output
| | |
|--|--|
| **URL Production** | https://personal-page.great-site.net/ |
| **Video demo** | https://drive.google.com/file/d/1RNjKTAmQD4HqYLvJaJ6HWC9u85gVu9i3/view?usp=sharing |
| **Akun demo** | `orang-a` / `OrangA#2026` dan `orang-b` / `OrangB#2026` |

## Fitur

**Pengunjung**
- Halaman pemilih profil (Orang A atau Orang B).
- Profil publik: tentang, pengalaman, keahlian, proyek, dan kontak.
- Form kontak: pesan masuk ke kotak pesan pemilik halaman yang dituju.

**Pemilik (login)**
- Login dan logout dengan sesi PHP. Setiap pemilik hanya bisa melihat dan mengubah datanya sendiri.
- Editor konten Markdown: teks tebal, daftar, tautan, gambar, dengan tab pratinjau.
- CRUD section halaman dan proyek portofolio.
- Unggah foto profil dan gambar proyek (pustaka media).
- Status Draft / Published lewat dua tombol (Simpan draft dan Publish), plus pratinjau (`?preview=1`) yang hanya berlaku untuk pemilik halaman itu.
- Kotak pesan: tandai dibaca/belum dibaca, hapus.
- Dasbor ringkasan.

## Teknologi

| Lapisan | Teknologi |
|---|---|
| Frontend | React 19, React Router (HashRouter), Tailwind CSS 4, react-markdown, Vite |
| Backend | PHP 8 murni (tanpa framework), PDO |
| Database | MySQL / MariaDB |
| PWA | vite-plugin-pwa (Workbox), IndexedDB |
| Pengujian | Test API PHP (HTTP), Vitest, Playwright + axe-core, Postman |

## Struktur folder

```text
FP_5025251025_5025251043_PersonalPage/
├── public/                  <- WEB ROOT (yang di-upload ke hosting)
│   ├── index.html, assets/, sw.js, manifest.webmanifest   (hasil build frontend)
│   ├── api/                 <- REST API PHP
│   │   ├── index.php        (front controller)
│   │   ├── .env.example     (salin menjadi .env, tidak di-commit)
│   │   └── src/
│   │       ├── Core/        (Env, Request, Response, Router, Session, Database)
│   │       ├── Controllers/ (Auth, Profile, Section, Project, Media, Message, Dashboard)
│   │       ├── Support/     (Validator, Uploader, Format)
│   │       └── routes.php
│   └── uploads/             (gambar yang diunggah)
├── frontend/                <- sumber React (build ke ../public)
│   └── src/ api/ components/ context/ hooks/ lib/ pages/
├── database/                schema.sql dan seed.sql
├── tests/                   api/ (test REST API) dan e2e/ (Playwright)
└── docs/                    postman_collection.json, TEST_RESULTS.md
```

## ERD

```mermaid
erDiagram
    users ||--o{ sections : "memiliki"
    users ||--o{ projects : "memiliki"
    users ||--o{ media : "mengunggah"
    users ||--o{ messages : "menerima"
    media |o--o{ sections : "image_id"
    media |o--o{ projects : "image_id"

    users {
        int id PK
        varchar username UK
        varchar slug UK
        varchar display_name
        varchar headline
        varchar password_hash
        timestamp created_at
    }
    sections {
        int id PK
        int user_id FK
        varchar slug "unik per user"
        varchar title
        text content "Markdown"
        int image_id FK
        int sort_order
        enum status "draft, published"
        timestamp updated_at
    }
    projects {
        int id PK
        int user_id FK
        varchar title
        text description "Markdown"
        varchar link_url
        int image_id FK
        int sort_order
        enum status "draft, published"
        timestamp created_at
        timestamp updated_at
    }
    media {
        int id PK
        int user_id FK
        varchar filename "nama acak"
        varchar original_name
        varchar mime_type
        int size_bytes
        timestamp created_at
    }
    messages {
        int id PK
        int user_id FK "penerima"
        varchar name
        varchar email
        text message
        tinyint is_read
        timestamp created_at
    }
```

## Menjalankan di komputer sendiri (XAMPP)

Prasyarat: XAMPP (Apache + MySQL, PHP 8.1 atau lebih baru). Node.js hanya dibutuhkan jika ingin mengubah kode frontend, karena hasil build sudah ada di `public/`.

1. Letakkan folder proyek di `C:\xampp\htdocs\FP_5025251025_5025251043_PersonalPage`.
2. Nyalakan **Apache** dan **MySQL** dari XAMPP Control Panel.
3. Buka phpMyAdmin, buat database `personal_page` (collation `utf8mb4_general_ci`), lalu impor `database/schema.sql` dan sesudahnya `database/seed.sql`.
4. Salin `public/api/.env.example` menjadi `public/api/.env`, lalu sesuaikan `DB_*`. Pengaturan bawaan XAMPP: user `root`, password kosong.
5. Buka `http://localhost/FP_5025251025_5025251043_PersonalPage/public/`.
6. Untuk masuk sebagai pemilik, buka `#/admin/login` (tautan "Masuk sebagai pemilik" di halaman depan).

Mengubah frontend (opsional):

```bash
cd frontend
npm install
npm run dev      # server pengembangan, API di-proxy ke Apache (lihat frontend/.env.example)
npm run build    # hasil build ditulis ke ../public
```

## Deployment ke hosting (PHP + MySQL)

1. Buat database MySQL di panel hosting, lalu impor `schema.sql` dan `seed.sql`.
2. Upload **isi folder `public/`** ke direktori web (misalnya `htdocs/`). Folder `api/` dan `uploads/` ikut terunggah.
3. Di server, buat `api/.env` dari `api/.env.example` dan isi kredensial database hosting. Pastikan `APP_DEBUG=false`.
4. **Ganti password akun demo.** Buat hash baru dengan `php -r "echo password_hash('password-baru', PASSWORD_DEFAULT);"`, lalu `UPDATE users SET password_hash = '...' WHERE username = 'orang-a';` (ulangi untuk `orang-b`).
5. Pastikan folder `uploads/` dapat ditulis oleh PHP dan HTTPS aktif (wajib agar PWA bisa dipasang dan cookie sesi aman).
6. Cek `https://domain-anda/api/health`. Respons harus `{"data":{"status":"ok"}}`.

Jika hosting tidak mendukung `.htaccess` rewrite (URL `/api/profiles` menghasilkan 404), build ulang frontend dengan `VITE_API_STYLE=query` (API dipanggil sebagai `api/index.php?r=/profiles`) lalu upload ulang `public/`.

## Dokumentasi endpoint

Base URL: `/api`. Semua respons JSON: sukses `{"data": ...}`, gagal `{"error": {"message": "...", "fields": {...}}}`.
Request selain GET wajib membawa header `X-Requested-With: XMLHttpRequest` (perlindungan CSRF dasar). Login memakai cookie sesi `pp_session` (HttpOnly, SameSite=Lax).

| Method | Endpoint | Login | Fungsi | Kode sukses |
|---|---|---|---|---|
| GET | `/health` | tidak | Cek server | 200 |
| GET | `/profiles` | tidak | Daftar pemilik (untuk halaman pemilih) | 200 |
| GET | `/profiles/{slug}` | tidak | Profil beserta section dan proyek yang published. Dengan `?preview=1` dan sesi pemilik yang sama, draft ikut tampil | 200 |
| POST | `/profiles/{slug}/messages` | tidak | Kirim pesan kontak: `name`, `email`, `message` | 201 |
| POST | `/auth/login` | tidak | Login: `username`, `password` | 200 |
| GET | `/auth/me` | tidak | Pemilik yang sedang login (`null` jika belum) | 200 |
| POST | `/auth/logout` | tidak | Akhiri sesi | 200 |
| GET | `/dashboard` | ya | Jumlah section, proyek, media, pesan belum dibaca | 200 |
| GET | `/sections` | ya | Semua section milik sendiri (draft dan published) | 200 |
| POST | `/sections` | ya | Buat section: `title`, `slug`, `content`, `image_id`, `sort_order`, `status` | 201 |
| GET | `/sections/{id}` | ya | Detail section | 200 |
| PUT | `/sections/{id}` | ya | Ubah section (isi lengkap) | 200 |
| DELETE | `/sections/{id}` | ya | Hapus section | 200 |
| GET | `/projects` | ya | Semua proyek milik sendiri | 200 |
| POST | `/projects` | ya | Buat proyek: `title`, `description`, `link_url`, `image_id`, `sort_order`, `status` | 201 |
| GET | `/projects/{id}` | ya | Detail proyek | 200 |
| PUT | `/projects/{id}` | ya | Ubah proyek | 200 |
| DELETE | `/projects/{id}` | ya | Hapus proyek | 200 |
| GET | `/media` | ya | Daftar gambar milik sendiri | 200 |
| POST | `/media` | ya | Unggah gambar (`multipart/form-data`, field `file`; JPG/PNG/WebP, maks. 2 MB) | 201 |
| DELETE | `/media/{id}` | ya | Hapus gambar dan filenya | 200 |
| GET | `/messages` | ya | Kotak pesan | 200 |
| PATCH | `/messages/{id}` | ya | Tandai dibaca: `{"is_read": true}` | 200 |
| DELETE | `/messages/{id}` | ya | Hapus pesan | 200 |

Kode galat umum: `401` belum login, `403` header CSRF tidak ada, `404` tidak ditemukan atau bukan milik Anda, `405` method salah, `422` validasi gagal (rincian per field di `error.fields`).

Contoh:

```http
POST /api/sections
X-Requested-With: XMLHttpRequest
Content-Type: application/json

{"title":"Prestasi","slug":"prestasi","content":"- Juara **harapan**","sort_order":5,"status":"published"}
```

```json
{"data":{"id":12,"slug":"prestasi","title":"Prestasi","content":"- Juara **harapan**","image_id":null,"sort_order":5,"status":"published","updated_at":"2026-12-17 10:00:00","image_url":null}}
```

## Pemenuhan kriteria brief

| Kriteria | Implementasi |
|---|---|
| **R1** CRUD via REST API + MySQL | CRUD section, proyek, media, dan pesan lewat API PHP + PDO (prepared statement) ke MySQL |
| **R2** Modular | PHP dipisah menjadi Core, Controllers, Support, dan `routes.php`. React dipisah menjadi api, components, context, hooks, lib, pages. `.env` ada di `.gitignore` |
| **R3** Responsive | Tailwind responsif. Diuji pada lebar 390 px dan 1280 px: tanpa scroll horizontal, navigasi dan tabel menyesuaikan |
| **R4** Media | Unggah JPG/PNG/WebP maks. 2 MB, validasi tipe sebenarnya (`finfo` dan `getimagesize`), nama file acak, tampil di profil, proyek, dan editor |
| **R5** Framework | React + Tailwind di frontend, backend PHP |
| **R6** Interactivity | Single-page app tanpa reload; indikator loading, toast, validasi inline, dialog konfirmasi sebelum hapus |
| **R7** Deployability | `public/` siap diunggah apa adanya, termasuk build, `schema.sql`, `seed.sql`, dan gambar contoh. HTTPS bergantung pada hosting |
| **A1** Offline | Manifest (bisa di-install), service worker dengan precache aplikasi dan cache data profil publik. Pesan kontak, section baru, dan proyek baru yang dibuat saat offline disimpan di IndexedDB lalu dikirim otomatis saat online |
| **A2** Accessibility | Tautan lewati-konten, label dan pesan error terhubung (`aria-describedby`), `alt` pada gambar, fokus keyboard terlihat, `<dialog>` modal, kontras ≥ 4.5:1. Hasil: Lighthouse Accessibility 100, axe-core 0 pelanggaran |
| **A3** Testability | Koleksi Postman, 36 test API + 32 test frontend + 20 skenario E2E. Cara menjalankan di bawah |

Batasan yang disengaja: saat offline, hanya pembuatan data baru yang diantrekan. Mengubah data yang sudah ada dan mengunggah gambar membutuhkan koneksi internet. Alamat memakai hash (`#/u/orang-a`) supaya berjalan di hosting mana pun tanpa pengaturan rewrite.

## Menjalankan pengujian

Hasil lengkap ada di [`docs/TEST_RESULTS.md`](docs/TEST_RESULTS.md).

**1. Test REST API (PHP).** Menyalakan server PHP sementara dan mereset database uji. Gunakan database terpisah, karena semua tabelnya dihapus:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS personal_page_test CHARACTER SET utf8mb4"
php tests/api/run.php
# bila perlu: TEST_DB_HOST, TEST_DB_NAME, TEST_DB_USER, TEST_DB_PASS, TEST_PORT
```

**2. Test frontend (Vitest).**

```bash
cd frontend && npm install && npm test
```

**3. Test end-to-end (Playwright, opsional).** Aplikasi harus berjalan dengan database yang baru di-seed:

```bash
cd tests/e2e && npm install && npx playwright install chromium
E2E_BASE_URL=http://localhost/FP_5025251025_5025251043_PersonalPage/public/ node e2e.mjs
```

**4. Postman.** Impor `docs/postman_collection.json`, ubah variabel `baseUrl` bila perlu, lalu jalankan folder 1 sampai 4 dan 7 dengan Collection Runner. Folder 5 membutuhkan file gambar, dan folder 6 membutuhkan `messageId` dari respons "Daftar pesan".

## Keamanan singkat

- Password disimpan dengan `password_hash` (bcrypt). Respons login tidak membedakan username salah atau password salah.
- Semua query memakai prepared statement. Setiap query admin dibatasi `user_id` pemilik yang login, dan gambar yang dipasang harus milik pemilik yang sama.
- Markdown dirender tanpa HTML mentah (react-markdown), tautan eksternal memakai `rel="noopener noreferrer"`.
- Upload divalidasi isi filenya, bukan hanya ekstensi. Folder `uploads/` menolak eksekusi skrip. `api/src/` dan `.env` ditolak lewat `.htaccess`.
- Cookie sesi `HttpOnly`, `SameSite=Lax`, dan `Secure` saat HTTPS. Request pengubah data wajib membawa header `X-Requested-With`.

## Penggunaan AI

Rincian bagian yang dibantu AI beserta prompt-nya ada di [`docs/LAPORAN_PENGGUNAAN_AI.md`](docs/LAPORAN_PENGGUNAAN_AI.md).

## Laporan Akhir

Dokumentasi lengkap perancangan, arsitektur, implementasi, dan hasil pengujian project tersedia di [`docs/Laporan.pdf`](docs/Laporan.pdf).
