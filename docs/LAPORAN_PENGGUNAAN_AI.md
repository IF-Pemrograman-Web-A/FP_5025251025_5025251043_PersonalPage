# Laporan Penggunaan AI

## 1. Pendahuluan

AI digunakan untuk membantu mengerjakan bagian-bagian yang paling sulit dalam proyek ini. Laporan ini mencatat bagian mana yang dibantu AI, untuk apa, dan prompt apa yang kami berikan.

## 2. Tujuan Penggunaan AI

- Memahami konsep dan alur kerja sebuah fitur sebelum menulis kodenya.
- Mendapat rancangan dan kode yang sesuai dengan struktur proyek kami.
- Mengerjakan bagian sulit satu per satu, dengan ruang lingkup yang jelas.
- Mendapat cara memeriksa hasil, supaya kode tidak diterima begitu saja.
- Menyiapkan diri untuk pertanyaan dosen penguji.

## 3. Rincian Penggunaan AI

### 3.1 Elba Galuh (Frontend)

#### 1) Editor Markdown

**Tujuan penggunaan AI**

Membantu merancang editor Markdown dengan toolbar di atas textarea, dengan logika pemformatan dipisah menjadi fungsi murni agar mudah diuji.

**Prompt yang diberikan**

```text
Aku mahasiswa yang sedang membuat aplikasi halaman pribadi dengan React + Vite. Nanti saat demo aku harus
bisa menjelaskan dan mengubah kodenya sendiri, jadi yang aku cari bukan sekadar kode jadi, tapi juga
pemahamannya.

Di aplikasiku, pemilik halaman menulis isi section dengan Markdown. Supaya mereka terbantu, aku membayangkan
sebuah editor dengan toolbar di atas textarea. Logika pemformatannya ingin kupisahkan dalam
lib/markdownEdit.js, berisi fungsi-fungsi murni untuk tebal, miring, daftar, tautan, dan gambar, supaya
gampang diuji. Masing-masing fungsi menerima teks, awalSeleksi, dan akhirSeleksi, lalu mengembalikan
{teks, awalSeleksi, akhirSeleksi}. Tampilannya ada di components/MarkdownEditor.jsx, yang memuat toolbar,
textarea terkontrol, tombol ber-aria-label, dan pratinjau. Setelah sebuah tombol diklik, fokus dan seleksi
teksnya perlu kembali seperti yang diharapkan. Aku juga butuh unit test Vitest untuk fungsi-fungsi murninya.

Aku ingin memahami dulu konsep dan alurnya lewat penjelasan singkat, cukup sampai 10 baris, baru kemudian
melihat kode lengkap tiap file beserta path-nya. Sesudah itu, ceritakan tiga keputusan desain yang paling
penting dan alasannya, tunjukkan bagaimana aku bisa memeriksa hasilnya (perintah yang dijalankan dan hasil
yang seharusnya muncul), serta berikan tiga contoh pertanyaan yang mungkin diajukan dosen penguji lengkap
dengan jawaban singkatnya. Cukup fokus ke bagian ini saja, ya. Tolong jangan mengarang fungsi atau hasil
uji. Kalau ada yang belum bisa kamu pastikan, terus terang saja, dan kalau permintaanku kurang jelas,
tanyakan satu hal dulu sebelum menulis kode.

File: components/Markdown.jsx 
```

#### 2) Mode Offline

**Tujuan penggunaan AI**

Membantu merancang antrean permintaan saat tidak ada koneksi: data baru disimpan sementara di IndexedDB, lalu dikirim ulang saat koneksi kembali.

**Prompt yang diberikan**

```text
Aku mahasiswa yang sedang membuat aplikasi halaman pribadi dengan React + Vite. Nanti saat demo aku harus
bisa menjelaskan dan mengubah kodenya sendiri, jadi yang aku cari bukan sekadar kode jadi, tapi juga
pemahamannya.

Di aplikasiku, semua request selain GET membawa header X-Requested-With. Ada fungsi request(method, path,
{body}) di api/client.js yang melempar ApiError (membawa status, dan fields untuk status 422), atau
NetworkError kalau jaringannya gagal. Sekarang aku ingin aplikasinya tetap bisa dipakai saat offline: data
baru yang dibuat tanpa koneksi masuk antrean dulu, lalu dikirim ulang begitu koneksi kembali.

Bayanganku, antreannya disimpan di IndexedDB lewat lib/outbox.js, yang punya addToOutbox, listOutbox,
removeFromOutbox, countOutbox, dan clearOutbox. Setiap item berbentuk {method, path, body, label, ownerId,
createdAt}, dan setiap ada perubahan akan muncul event 'outbox-changed'. Lalu lib/sync.js berisi
submitOrQueue dan flushOutbox. Sementara itu, context/SyncContext.jsx mengurus status online/offline, jumlah
antrean, pengiriman ulang saat event 'online' dan saat login, serta banner status offline. Aku juga butuh
unit test Vitest dengan fake-indexeddb.

Aku ingin memahami dulu konsep dan alurnya lewat penjelasan singkat, cukup sampai 10 baris, baru kemudian
melihat kode lengkap tiap file beserta path-nya. Sesudah itu, ceritakan tiga keputusan desain yang paling
penting dan alasannya, tunjukkan bagaimana aku bisa memeriksa hasilnya (perintah yang dijalankan dan hasil
yang seharusnya muncul), serta berikan tiga contoh pertanyaan yang mungkin diajukan dosen penguji lengkap
dengan jawaban singkatnya. Cukup fokus ke bagian ini saja, ya. Tolong jangan mengarang fungsi, opsi, atau
hasil uji. Kalau ada yang belum bisa kamu pastikan, terus terang saja, dan kalau permintaanku kurang jelas,
tanyakan satu hal dulu sebelum menulis kode.

File: api/client.js.
```

#### 3) Service Worker dan PWA

**Tujuan penggunaan AI**

Membantu mengonfigurasi PWA (service worker, manifest, ikon) agar halaman yang pernah dibuka tetap bisa diakses saat offline, tanpa menghapus folder backend dan unggahan saat build.

**Prompt yang diberikan**

```text
Aku mahasiswa yang sedang membuat aplikasi halaman pribadi dengan React + Vite. Nanti saat demo aku harus
bisa menjelaskan dan mengubah kodenya sendiri, jadi yang aku cari bukan sekadar kode jadi, tapi juga
pemahamannya.

Kode sumber aplikasiku ada di frontend/, sedangkan hasil build-nya ditulis ke ../public. Yang perlu
diperhatikan, folder itu juga menyimpan api/ (backend PHP) dan uploads/ (gambar pengguna), jadi keduanya
tidak boleh ikut terhapus saat build. Aplikasinya juga diakses dari subfolder, misalnya
http://localhost/NAMA_PROYEK/public/, sehingga semua path harus relatif. Aku ingin menjadikannya PWA,
lengkap dengan service worker, manifest, dan ikon, memakai vite-plugin-pwa (workbox). Aku juga butuh sebuah
plugin kecil yang membersihkan build lama sebelum build baru dibuat.

Aku ingin memahami dulu konsep dan alurnya lewat penjelasan singkat, cukup sampai 10 baris, baru kemudian
melihat kode lengkap tiap file beserta path-nya. Sesudah itu, ceritakan tiga keputusan desain yang paling
penting dan alasannya, tunjukkan bagaimana aku bisa memeriksa hasilnya (perintah yang dijalankan dan hasil
yang seharusnya muncul, termasuk lewat tab Application di DevTools), serta berikan tiga contoh pertanyaan
yang mungkin diajukan dosen penguji lengkap dengan jawaban singkatnya. Cukup fokus ke bagian ini saja, ya.
Tolong jangan mengarang opsi plugin atau hasil uji. Kalau ada yang belum bisa kamu pastikan, terus terang
saja, dan kalau permintaanku kurang jelas, tanyakan satu hal dulu sebelum menulis kode.

File: frontend/vite.config.js, frontend/package.json, dan frontend/index.html.
```

### 3.2 Tri Zuyyina (Backend)

#### 1) Router dan CSRF

**Tujuan penggunaan AI**

Membantu membuat router untuk backend PHP tanpa framework: mencocokkan path dan method dengan handler, memeriksa header CSRF, dan memeriksa login.

**Prompt yang diberikan**

```text
Aku mahasiswa yang sedang membangun backend aplikasi halaman pribadi dengan PHP 8 murni tanpa framework
(namespace App\Core), dijalankan di XAMPP. Nanti saat demo aku harus bisa menjelaskan dan mengubah kodenya
sendiri, jadi yang aku cari bukan sekadar kode jadi, tapi juga pemahamannya.

Di backend-ku, respons yang sukses berbentuk {"data": ...}, sedangkan yang gagal berbentuk {"error":
{"message": "...", "fields": {...}}}. Aku sudah punya class Request, Response (selalu mengakhiri skrip),
HttpException(status, pesan, fields), dan Session::requireUser(). Yang belum ada adalah Core/Router.php.
Router ini punya add(method, pola, handler, butuhLogin=false) dan dispatch(Request), dan pola seperti
/profiles/{slug} diubah menjadi regex bernama.

Aku ingin memahami dulu konsep dan alurnya lewat penjelasan singkat, cukup sampai 10 baris (boleh dibantu
diagram teks), baru kemudian melihat kode lengkap tiap file beserta path-nya. Sesudah itu, ceritakan tiga
keputusan desain yang paling penting dan alasannya, terutama kenapa header kustom bisa menahan CSRF. Lalu
tunjukkan bagaimana aku bisa memeriksa hasilnya dengan curl (perintah yang dijalankan dan hasil yang
seharusnya muncul), serta berikan tiga contoh pertanyaan yang mungkin diajukan dosen penguji lengkap dengan
jawaban singkatnya. Cukup fokus ke bagian ini saja, ya. Tolong jangan mengarang fungsi atau hasil uji. Kalau
ada yang belum bisa kamu pastikan, terus terang saja, dan kalau permintaanku kurang jelas, tanyakan satu hal
dulu sebelum menulis kode.

File: Request.php, Response.php, HttpException.php, bootstrap.php, dan index.php.
```

#### 2) Session dan Autentikasi

**Tujuan penggunaan AI**

Membantu membuat pengelolaan sesi dan endpoint login, cek status login, dan logout, termasuk pengaturan cookie sesi yang aman.

**Prompt yang diberikan**

```text
Aku mahasiswa yang sedang membangun backend aplikasi halaman pribadi dengan PHP 8 murni dan PDO (namespace
App\Core dan App\Controllers). Nanti saat demo aku harus bisa menjelaskan dan mengubah kodenya sendiri, jadi
yang aku cari bukan sekadar kode jadi, tapi juga pemahamannya.

Data pengguna tersimpan di tabel users, dengan kolom id, username, slug, password_hash, dan seterusnya, dan
password-nya disimpan dengan password_hash(). Untuk route yang butuh login, Router memanggil
Session::requireUser(), lalu meneruskan baris user ke handler. Sekarang aku perlu Core/Session.php (start,
userId, login, logout, requireUser) dan Controllers/AuthController.php (login, me, logout) beserta
route-nya.

Aku ingin memahami dulu konsep dan alurnya lewat penjelasan singkat, cukup sampai 10 baris, baru kemudian
melihat kode lengkap tiap file beserta path-nya. Sesudah itu, ceritakan tiga keputusan desain yang paling
penting dan alasannya, termasuk apa fungsi tiap opsi cookie. Lalu tunjukkan bagaimana aku bisa memeriksa
hasilnya dengan curl dan cookie jar (perintah yang dijalankan dan hasil yang seharusnya muncul), serta
berikan tiga contoh pertanyaan yang mungkin diajukan dosen penguji lengkap dengan jawaban singkatnya. Cukup
fokus ke bagian ini saja, ya. Tolong jangan mengarang fungsi atau hasil uji. Kalau ada yang belum bisa kamu
pastikan, terus terang saja, dan kalau permintaanku kurang jelas, tanyakan satu hal dulu sebelum menulis
kode.

File: Router.php, Response.php, HttpException.php, Validator.php, dan bagian tabel users
dari schema.sql.
```

#### 3) Upload Gambar yang Aman

**Tujuan penggunaan AI**

Membantu membuat fitur unggah gambar yang memeriksa isi file (bukan hanya ekstensi), membatasi ukuran, dan memastikan setiap gambar hanya bisa dikelola pemiliknya.

**Prompt yang diberikan**

```text
Aku mahasiswa yang sedang membangun backend aplikasi halaman pribadi dengan PHP 8 murni dan PDO. Nanti saat
demo aku harus bisa menjelaskan dan mengubah kodenya sendiri, jadi yang aku cari bukan sekadar kode jadi,
tapi juga pemahamannya.

Aku sedang mengerjakan fitur unggah gambar. Datanya dicatat di tabel media, dengan kolom id, user_id,
filename, original_name, mime_type, size_bytes, dan created_at. File-nya disimpan di public/uploads/, yang
sudah dilindungi .htaccess agar PHP tidak bisa dieksekusi di sana. Batas ukuran file diambil dari .env
(UPLOAD_MAX_BYTES, bawaannya 2 MB). Aku sudah punya Env::get, HttpException, Response, Database, dan Router
(route butuhLogin meneruskan $user ke handler). Yang perlu dibuat adalah Support/Uploader.php (save, delete)
dan Controllers/MediaController.php (index, store, destroy, dan assertOwned(?int $mediaId, int $userId)),
ditambah tiga route: GET /media, POST /media, dan DELETE /media/{id}.

Aku ingin memahami dulu konsep dan alurnya lewat penjelasan singkat, cukup sampai 10 baris, baru kemudian
melihat kode lengkap tiap file beserta path-nya. Sesudah itu, ceritakan tiga keputusan desain yang paling
penting dan alasannya, termasuk kenapa ekstensi file tidak boleh dipercaya. Lalu tunjukkan bagaimana aku
bisa memeriksa hasilnya dengan curl untuk file valid, file palsu, file besar, dan proses hapus (perintah
yang dijalankan dan hasil yang seharusnya muncul), serta berikan tiga contoh pertanyaan yang mungkin
diajukan dosen penguji lengkap dengan jawaban singkatnya. Cukup fokus ke bagian ini saja, ya. Tolong jangan
mengarang fungsi atau hasil uji. Kalau ada yang belum bisa kamu pastikan, terus terang saja, dan kalau
permintaanku kurang jelas, tanyakan satu hal dulu sebelum menulis kode.

File: Env.php, HttpException.php, Router.php, dan bagian tabel media dari schema.sql.
```

#### 4) Isolasi Data Antar Pemilik (Section)

**Tujuan penggunaan AI**

Membantu menerapkan pembatasan akses supaya setiap pemilik hanya bisa melihat dan mengubah section miliknya sendiri.

**Prompt yang diberikan**

```text
Aku mahasiswa yang sedang membangun backend aplikasi halaman pribadi dengan PHP 8 murni dan PDO. Nanti saat
demo aku harus bisa menjelaskan dan mengubah kodenya sendiri, jadi yang aku cari bukan sekadar kode jadi,
tapi juga pemahamannya.

Aplikasiku dipakai oleh banyak pemilik, sehingga setiap orang hanya boleh melihat dan mengubah datanya
sendiri. Tabel sections punya kolom id, user_id, slug, title, content, image_id, sort_order, dan status,
dengan UNIQUE(user_id, slug). Handler pada route butuhLogin menerima ($req, $params, $user). Aku sudah punya
Validator, Database, HttpException, Response, Format::withImage, dan MediaController::assertOwned. Sekarang
aku perlu Controllers/SectionController.php (index, show, store, update, destroy) beserta route-nya, dengan
tujuan utama menjaga data tiap pemilik tetap terpisah.

Aku ingin memahami dulu konsep dan alurnya lewat penjelasan singkat, cukup sampai 10 baris, baru kemudian
melihat kode lengkap tiap file beserta path-nya. Sesudah itu, ceritakan tiga keputusan desain yang paling
penting dan alasannya. Lalu tunjukkan bagaimana aku bisa memeriksa hasilnya dengan curl dan dua cookie jar
(perintah yang dijalankan dan hasil yang seharusnya muncul), serta berikan tiga contoh pertanyaan yang
mungkin diajukan dosen penguji lengkap dengan jawaban singkatnya. Cukup fokus ke bagian ini saja, ya. Tolong
jangan mengarang fungsi atau hasil uji. Kalau ada yang belum bisa kamu pastikan, terus terang saja, dan
kalau permintaanku kurang jelas, tanyakan satu hal dulu sebelum menulis kode.

File: Validator.php, MediaController.php, Format.php, dan schema.sql.
```

---

## 4. Strategi Penyusunan Prompt

Semua prompt kami susun dengan pola yang sama:

1. **Konteks proyek.** Teknologi, struktur, dan class yang sudah ada disebutkan, supaya jawaban AI cocok dengan kode kami.
2. **Satu prompt, satu bagian.** Ruang lingkup dibatasi agar jawaban tidak melebar ke bagian lain.
3. **File yang relevan disertakan.** Di akhir prompt dicantumkan file yang dilampirkan, supaya AI tidak menebak isi kode kami.
4. **Format jawaban yang tetap.** AI diminta memberi konsep dan alur, kode lengkap, tiga keputusan desain, cara memeriksa, dan tiga pertanyaan dosen penguji, supaya kami paham dan bisa menjelaskannya.
5. **Larangan mengarang.** AI diminta tidak mengarang fungsi atau hasil uji, menyebutkan apa yang belum ia verifikasi, dan bertanya satu hal dulu kalau permintaannya ambigu.