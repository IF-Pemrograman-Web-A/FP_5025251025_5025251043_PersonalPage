INSERT INTO users (id, username, slug, display_name, headline, password_hash) VALUES
(1, 'orang-a', 'orang-a', 'Tri Zuyyina', 'Mahasiswa Teknik Informatika, suka merancang antarmuka', '$2y$10$hv4ZXPm1VoRPvDzKmSX7we8kn5YNJijtcat9Vgex9bZunL4NJeT3y'),
(2, 'orang-b', 'orang-b', 'Elba Galuh', 'Mahasiswa Teknik Informatika, suka membangun API dan data', '$2y$10$AaBPoEtxL/PK6MhlgRnNj.EOFrDT49Ik5y.CF3/.aVBsNXiDGkfKa');

INSERT INTO media (id, user_id, filename, original_name, mime_type, size_bytes) VALUES
(1, 1, 'seed-avatar-a.png', 'avatar-a.png', 'image/png', 13501),
(2, 2, 'seed-avatar-b.png', 'avatar-b.png', 'image/png', 11429),
(3, 1, 'seed-cover-a.png',  'cover-a.png',  'image/png', 9088),
(4, 2, 'seed-cover-b.png',  'cover-b.png',  'image/png', 12163);

INSERT INTO sections (user_id, slug, title, content, image_id, sort_order, status) VALUES
(1, 'about', 'Tentang saya',
'Halo, saya **Tri Zuyyina**. Saya mahasiswa Teknik Informatika yang senang merancang antarmuka yang rapi, cepat, dan mudah dipakai siapa saja.

Saya suka mengubah ide di kertas menjadi halaman web yang benar-benar berjalan. Saat ini saya sedang mendalami React dan aksesibilitas web.', 1, 1, 'published'),
(1, 'experience', 'Pengalaman',
'- **Asisten praktikum Pemrograman Web** (contoh): membantu teman sekelas memahami HTML, CSS, dan JavaScript.
- **Panitia acara jurusan** (contoh): membuat poster dan halaman pendaftaran.
- **Proyek mandiri**: aplikasi catatan kuliah dengan fitur offline.', NULL, 2, 'published'),
(1, 'skills', 'Keahlian',
'- HTML, CSS, JavaScript
- React dan Tailwind CSS
- Desain responsif dan aksesibilitas
- Dasar PHP dan MySQL
- Git dan GitHub', NULL, 3, 'published'),
(1, 'contact', 'Kontak',
'Punya pertanyaan atau ingin berkolaborasi? Kirim pesan lewat formulir di bawah, atau kunjungi [GitHub](https://github.com/).', NULL, 4, 'published'),
(1, 'hobi', 'Hobi',
'Draft: menggambar sketsa antarmuka dan bersepeda sore hari. *Bagian ini belum dipublikasikan.*', NULL, 5, 'draft'),

(2, 'about', 'Tentang saya',
'Halo, saya **Elba Galuh**. Saya mahasiswa Teknik Informatika yang tertarik pada backend, basis data, dan cara membuat API yang mudah dipakai.

Saya senang merapikan data yang berantakan menjadi layanan yang andal. Saat ini saya belajar tentang pengujian otomatis dan deployment.', 2, 1, 'published'),
(2, 'experience', 'Pengalaman',
'- **Asisten praktikum Basis Data** (contoh): menyiapkan latihan SQL dan memeriksa tugas.
- **Anggota tim lomba** (contoh): membangun layanan API untuk aplikasi kompetisi.
- **Proyek mandiri**: API perpustakaan dengan autentikasi.', NULL, 2, 'published'),
(2, 'skills', 'Keahlian',
'- PHP, JavaScript, dan SQL
- Desain REST API
- MySQL dan perancangan skema
- Pengujian otomatis
- Git dan GitHub', NULL, 3, 'published'),
(2, 'contact', 'Kontak',
'Ada ide proyek atau pertanyaan soal API? Tulis pesan lewat formulir di bawah, atau lihat karya saya di [GitHub](https://github.com/).', NULL, 4, 'published');

INSERT INTO projects (user_id, title, description, link_url, image_id, sort_order, status) VALUES
(1, 'Catatan Kuliah', 'Aplikasi catatan dengan **pencarian cepat** dan mode offline. Dibangun dengan React dan Tailwind.', 'https://github.com/', 3, 1, 'published'),
(1, 'Halaman Pendaftaran Acara', 'Formulir pendaftaran responsif untuk acara jurusan, lengkap dengan:

- validasi di sisi klien
- tampilan nyaman di ponsel', 'https://github.com/', NULL, 2, 'published'),
(1, 'Dasbor Nilai', 'Draft: dasbor untuk memantau nilai per semester. Masih tahap rencana.', NULL, NULL, 3, 'draft'),

(2, 'API Perpustakaan', 'REST API untuk data buku dan peminjaman, dengan **autentikasi** dan dokumentasi endpoint.', 'https://github.com/', 4, 1, 'published'),
(2, 'Pengingat Tugas', 'Layanan kecil yang mengirim pengingat tenggat tugas lewat email, dijadwalkan dengan cron.', 'https://github.com/', NULL, 2, 'published'),
(2, 'Visualisasi Data Kampus', 'Draft: eksperimen grafik dari data terbuka. Belum siap dipublikasikan.', NULL, NULL, 3, 'draft');

INSERT INTO messages (user_id, name, email, message, is_read) VALUES
(1, 'Dosen Pengampu', 'dosen@example.com', 'Halaman profilnya rapi. Semoga lancar sampai demo!', 0),
(2, 'Teman Sekelas', 'teman@example.com', 'Boleh minta penjelasan soal endpoint API Perpustakaan?', 0);
