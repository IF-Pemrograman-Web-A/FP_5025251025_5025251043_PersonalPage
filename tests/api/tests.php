<?php
declare(strict_types=1);

$t = static fn (string $n, callable $f) => TestKit::test($n, $f);
$same = static fn ($e, $a, $m = '') => TestKit::same($e, $a, $m);
$ok = static fn (bool $c, string $m) => TestKit::true($c, $m);

$visitor = new Client($base);
$a = new Client($base);
$b = new Client($base);

echo "== Publik ==\n";
$t('GET /health mengembalikan status ok', function () use ($visitor, $same) {
    $r = $visitor->request('GET', '/health');
    $same(200, $r['status']);
    $same('ok', $r['json']['data']['status']);
});
$t('GET /profiles menampilkan dua pemilik', function () use ($visitor, $same) {
    $r = $visitor->request('GET', '/profiles');
    $same(200, $r['status']);
    $same(['orang-a', 'orang-b'], array_column($r['json']['data'], 'slug'));
});
$t('GET /profiles/{slug} hanya memuat konten published', function () use ($visitor, $same, $ok) {
    $r = $visitor->request('GET', '/profiles/orang-a');
    $same(200, $r['status']);
    $same(false, $r['json']['data']['preview']);
    foreach (array_merge($r['json']['data']['sections'], $r['json']['data']['projects']) as $row) {
        $same('published', $row['status']);
    }
    $ok(!in_array('hobi', array_column($r['json']['data']['sections'], 'slug'), true), 'section draft tidak boleh tampil');
});
$t('GET /profiles/{slug} tidak dikenal -> 404', function () use ($visitor, $same) {
    $same(404, $visitor->request('GET', '/profiles/tidak-ada')['status']);
});
$t('Pengunjung tidak bisa memakai ?preview=1', function () use ($visitor, $same) {
    $r = $visitor->request('GET', '/profiles/orang-a?preview=1');
    $same(false, $r['json']['data']['preview']);
});
$t('Routing gaya query (?r=/health) bekerja', function () use ($visitor, $same) {
    $r = $visitor->request('GET', '/index.php?r=/health');
    $same(200, $r['status']);
});

echo "== Pesan kontak ==\n";
$t('POST pesan valid -> 201', function () use ($visitor, $same) {
    $r = $visitor->request('POST', '/profiles/orang-a/messages', ['name' => 'Budi', 'email' => 'budi@example.com', 'message' => 'Halo, salam kenal!']);
    $same(201, $r['status']);
});
$t('POST pesan dengan email salah -> 422 + fields.email', function () use ($visitor, $same, $ok) {
    $r = $visitor->request('POST', '/profiles/orang-a/messages', ['name' => 'Budi', 'email' => 'bukan-email', 'message' => 'Halo!!']);
    $same(422, $r['status']);
    $ok(isset($r['json']['error']['fields']['email']), 'fields.email harus ada');
});
$t('POST tanpa header X-Requested-With -> 403', function () use ($visitor, $same) {
    $r = $visitor->request('POST', '/profiles/orang-a/messages', ['name' => 'x', 'email' => 'x@example.com', 'message' => 'halo halo'], []);
    $same(403, $r['status']);
});

echo "== Autentikasi ==\n";
$t('Endpoint admin tanpa login -> 401', function () use ($visitor, $same) {
    $same(401, $visitor->request('GET', '/sections')['status']);
    $same(401, $visitor->request('GET', '/messages')['status']);
});
$t('Login dengan password salah -> 401', function () use ($visitor, $same) {
    $same(401, $visitor->login('orang-a', 'salah')['status']);
});
$t('Login berhasil lalu /auth/me mengembalikan user', function () use ($a, $same) {
    $same(200, $a->login('orang-a', 'OrangA#2026')['status']);
    $same('orang-a', $a->request('GET', '/auth/me')['json']['data']['slug']);
});
$t('Login pemilik B (sesi terpisah)', function () use ($b, $same) {
    $same(200, $b->login('orang-b', 'OrangB#2026')['status']);
});

echo "== CRUD section ==\n";
$sectionId = 0;
$t('POST /sections membuat section draft -> 201', function () use ($a, $same, &$sectionId) {
    $r = $a->request('POST', '/sections', ['title' => 'Prestasi', 'slug' => 'prestasi', 'content' => "- Juara **harapan**\n- Lomba web", 'status' => 'draft', 'sort_order' => 9]);
    $same(201, $r['status']);
    $same('draft', $r['json']['data']['status']);
    $sectionId = $r['json']['data']['id'];
});
$t('Slug ganda dalam satu pemilik -> 422', function () use ($a, $same) {
    $r = $a->request('POST', '/sections', ['title' => 'Lain', 'slug' => 'prestasi', 'content' => 'x', 'status' => 'draft']);
    $same(422, $r['status']);
});
$t('Slug sama boleh dipakai pemilik lain', function () use ($b, $same) {
    $r = $b->request('POST', '/sections', ['title' => 'Prestasi B', 'slug' => 'prestasi', 'content' => 'isi', 'status' => 'draft']);
    $same(201, $r['status']);
});
$t('Slug tidak valid -> 422', function () use ($a, $same) {
    $same(422, $a->request('POST', '/sections', ['title' => 'X', 'slug' => 'Slug Salah!', 'content' => 'x', 'status' => 'draft'])['status']);
});
$t('Draft belum tampil ke pengunjung', function () use ($visitor, $ok) {
    $r = $visitor->request('GET', '/profiles/orang-a');
    $ok(!in_array('prestasi', array_column($r['json']['data']['sections'], 'slug'), true), 'draft bocor ke publik');
});
$t('Pemilik bisa preview draft miliknya', function () use ($a, $same, $ok) {
    $r = $a->request('GET', '/profiles/orang-a?preview=1');
    $same(true, $r['json']['data']['preview']);
    $ok(in_array('prestasi', array_column($r['json']['data']['sections'], 'slug'), true), 'preview harus memuat draft');
});
$t('Pemilik B tidak bisa preview halaman A', function () use ($b, $same) {
    $same(false, $b->request('GET', '/profiles/orang-a?preview=1')['json']['data']['preview']);
});
$t('PUT /sections/{id} mempublikasikan section', function () use ($a, $same, &$sectionId) {
    $r = $a->request('PUT', "/sections/$sectionId", ['title' => 'Prestasi', 'slug' => 'prestasi', 'content' => 'Juara harapan', 'status' => 'published', 'sort_order' => 9]);
    $same(200, $r['status']);
    $same('published', $r['json']['data']['status']);
});
$t('Section published tampil ke pengunjung', function () use ($visitor, $ok) {
    $r = $visitor->request('GET', '/profiles/orang-a');
    $ok(in_array('prestasi', array_column($r['json']['data']['sections'], 'slug'), true), 'section published harus tampil');
});
$t('Pemilik B tidak bisa membaca/ubah/hapus section A (404)', function () use ($b, $same, &$sectionId) {
    $same(404, $b->request('GET', "/sections/$sectionId")['status']);
    $same(404, $b->request('PUT', "/sections/$sectionId", ['title' => 'x', 'slug' => 'x', 'content' => 'x', 'status' => 'draft'])['status']);
    $same(404, $b->request('DELETE', "/sections/$sectionId")['status']);
});
$t('DELETE /sections/{id} lalu GET -> 404', function () use ($a, $same, &$sectionId) {
    $same(200, $a->request('DELETE', "/sections/$sectionId")['status']);
    $same(404, $a->request('GET', "/sections/$sectionId")['status']);
});

echo "== CRUD proyek ==\n";
$t('Siklus lengkap proyek: buat, ubah, hapus', function () use ($a, $same) {
    $c = $a->request('POST', '/projects', ['title' => 'Proyek Uji', 'description' => 'Deskripsi', 'link_url' => 'https://example.com', 'status' => 'draft']);
    $same(201, $c['status']);
    $id = $c['json']['data']['id'];
    $u = $a->request('PUT', "/projects/$id", ['title' => 'Proyek Uji 2', 'description' => 'Baru', 'link_url' => null, 'status' => 'published']);
    $same(200, $u['status']);
    $same('Proyek Uji 2', $u['json']['data']['title']);
    $same(200, $a->request('DELETE', "/projects/$id")['status']);
    $same(404, $a->request('GET', "/projects/$id")['status']);
});
$t('Link proyek bukan URL http(s) -> 422', function () use ($a, $same) {
    $r = $a->request('POST', '/projects', ['title' => 'X', 'description' => 'x', 'link_url' => 'javascript:alert(1)', 'status' => 'draft']);
    $same(422, $r['status']);
});

echo "== Media ==\n";
$png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==');
$tmpPng = tempnam(sys_get_temp_dir(), 'pp') . '.png';
file_put_contents($tmpPng, $png);
$tmpTxt = tempnam(sys_get_temp_dir(), 'pp') . '.png';
file_put_contents($tmpTxt, '<?php echo "bukan gambar";');
$mediaId = 0;
$t('Upload PNG valid -> 201, nama file diacak', function () use ($a, $same, $ok, $tmpPng, &$mediaId) {
    $r = $a->request('POST', '/media', null, ['X-Requested-With: XMLHttpRequest'], ['file' => new CURLFile($tmpPng, 'image/png', 'foto-saya.png')]);
    $same(201, $r['status']);
    $ok(preg_match('#^uploads/[a-f0-9]{32}\.png$#', $r['json']['data']['url']) === 1, 'nama file harus acak');
    $mediaId = $r['json']['data']['id'];
});
$t('Upload file bukan gambar (isi PHP) -> 422', function () use ($a, $same, $tmpTxt) {
    $r = $a->request('POST', '/media', null, ['X-Requested-With: XMLHttpRequest'], ['file' => new CURLFile($tmpTxt, 'image/png', 'palsu.png')]);
    $same(422, $r['status']);
});
$t('Upload melebihi batas ukuran -> 422', function () use ($a, $same) {
    $big = tempnam(sys_get_temp_dir(), 'pp') . '.png';
    file_put_contents($big, str_repeat('A', 300000));
    $r = $a->request('POST', '/media', null, ['X-Requested-With: XMLHttpRequest'], ['file' => new CURLFile($big, 'image/png', 'besar.png')]);
    $same(422, $r['status']);
});
$t('Tidak bisa memakai gambar milik pemilik lain -> 422', function () use ($b, $same, &$mediaId) {
    $r = $b->request('POST', '/projects', ['title' => 'Curi gambar', 'description' => 'x', 'image_id' => $mediaId, 'status' => 'draft']);
    $same(422, $r['status']);
});
$t('Gambar milik sendiri bisa dipasang pada proyek', function () use ($a, $same, &$mediaId) {
    $r = $a->request('POST', '/projects', ['title' => 'Dengan gambar', 'description' => 'x', 'image_id' => $mediaId, 'status' => 'draft']);
    $same(201, $r['status']);
    $same(true, str_starts_with($r['json']['data']['image_url'], 'uploads/'));
    $a->request('DELETE', '/projects/' . $r['json']['data']['id']);
});
$t('Hapus media -> 200 dan hilang dari daftar', function () use ($a, $same, $ok, &$mediaId) {
    $same(200, $a->request('DELETE', "/media/$mediaId")['status']);
    $ids = array_column($a->request('GET', '/media')['json']['data'], 'id');
    $ok(!in_array($mediaId, $ids, true), 'media masih ada');
});

echo "== Kotak pesan ==\n";
$t('Pemilik A melihat pesan yang dikirim pengunjung', function () use ($a, $same, $ok) {
    $r = $a->request('GET', '/messages');
    $same(200, $r['status']);
    $names = array_column($r['json']['data'], 'name');
    $ok(in_array('Budi', $names, true), 'pesan Budi tidak ditemukan');
});
$t('Tandai dibaca lalu hapus pesan', function () use ($a, $same) {
    $list = $a->request('GET', '/messages')['json']['data'];
    $id = $list[0]['id'];
    $same(true, $a->request('PATCH', "/messages/$id", ['is_read' => true])['json']['data']['is_read']);
    $same(200, $a->request('DELETE', "/messages/$id")['status']);
    $same(404, $a->request('DELETE', "/messages/$id")['status']);
});
$t('Pemilik B tidak bisa menghapus pesan milik A', function () use ($a, $b, $same) {
    $list = $a->request('GET', '/messages')['json']['data'];
    $same(404, $b->request('DELETE', '/messages/' . $list[0]['id'])['status']);
});

echo "== Logout ==\n";
$t('Logout mengakhiri sesi', function () use ($a, $same) {
    $same(200, $a->request('POST', '/auth/logout')['status']);
    $same(401, $a->request('GET', '/sections')['status']);
});
