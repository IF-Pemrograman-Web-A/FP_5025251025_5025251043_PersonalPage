<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\{Database, HttpException, Request, Response};
use App\Support\{Format, Validator};

final class SectionController
{
    private const SELECT = 'SELECT s.id, s.slug, s.title, s.content, s.image_id, s.sort_order, s.status, s.updated_at, m.filename AS image
                            FROM sections s LEFT JOIN media m ON m.id = s.image_id';

    public static function index(Request $req, array $params, array $user): void
    {
        $st = Database::pdo()->prepare(self::SELECT . ' WHERE s.user_id = ? ORDER BY s.sort_order, s.id');
        $st->execute([$user['id']]);
        Response::json(array_map([Format::class, 'withImage'], $st->fetchAll()));
    }

    public static function show(Request $req, array $params, array $user): void
    {
        Response::json(self::find((int) $params['id'], (int) $user['id']));
    }

    public static function store(Request $req, array $params, array $user): void
    {
        $d = self::payload($req, (int) $user['id'], null);
        $pdo = Database::pdo();
        $pdo->prepare('INSERT INTO sections (user_id, slug, title, content, image_id, sort_order, status) VALUES (?, ?, ?, ?, ?, ?, ?)')
            ->execute([$user['id'], $d['slug'], $d['title'], $d['content'], $d['image_id'], $d['sort_order'], $d['status']]);
        Response::json(self::find((int) $pdo->lastInsertId(), (int) $user['id']), 201);
    }

    public static function update(Request $req, array $params, array $user): void
    {
        $id = (int) $params['id'];
        self::find($id, (int) $user['id']);
        $d = self::payload($req, (int) $user['id'], $id);
        Database::pdo()->prepare('UPDATE sections SET slug = ?, title = ?, content = ?, image_id = ?, sort_order = ?, status = ? WHERE id = ? AND user_id = ?')
            ->execute([$d['slug'], $d['title'], $d['content'], $d['image_id'], $d['sort_order'], $d['status'], $id, $user['id']]);
        Response::json(self::find($id, (int) $user['id']));
    }

    public static function destroy(Request $req, array $params, array $user): void
    {
        $id = (int) $params['id'];
        self::find($id, (int) $user['id']);
        Database::pdo()->prepare('DELETE FROM sections WHERE id = ? AND user_id = ?')->execute([$id, $user['id']]);
        Response::json(['deleted' => true]);
    }

    private static function find(int $id, int $userId): array
    {
        $st = Database::pdo()->prepare(self::SELECT . ' WHERE s.id = ? AND s.user_id = ?');
        $st->execute([$id, $userId]);
        $row = $st->fetch();
        if (!$row) {
            throw new HttpException(404, 'Section tidak ditemukan.');
        }
        return Format::withImage($row);
    }

    private static function payload(Request $req, int $userId, ?int $ignoreId): array
    {
        $d = Validator::validate($req->input(), [
            'title' => ['Judul', 'required|max:100'],
            'slug' => ['Slug', 'required|max:50|slug'],
            'content' => ['Isi', 'required|max:20000'],
            'image_id' => ['Gambar', 'int'],
            'sort_order' => ['Urutan', 'int|between:0,9999'],
            'status' => ['Status', 'required|in:draft,published'],
        ]);
        $d['sort_order'] ??= 0;
        $d['content'] = (string) ($req->input()['content'] ?? ''); // pertahankan spasi/baris baru Markdown
        if (trim($d['content']) === '') {
            throw new HttpException(422, 'Data yang dikirim belum valid.', ['content' => 'Isi wajib diisi.']);
        }
        $pdo = Database::pdo();
        $st = $pdo->prepare('SELECT id FROM sections WHERE user_id = ? AND slug = ? AND id <> ?');
        $st->execute([$userId, $d['slug'], $ignoreId ?? 0]);
        if ($st->fetch()) {
            throw new HttpException(422, 'Data yang dikirim belum valid.', ['slug' => 'Slug sudah dipakai section lain.']);
        }
        MediaController::assertOwned($d['image_id'], $userId);
        return $d;
    }
}