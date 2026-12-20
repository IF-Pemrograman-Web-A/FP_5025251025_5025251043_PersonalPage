<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\{Database, HttpException, Request, Response};
use App\Support\{Format, Validator};

final class ProjectController
{
    private const SELECT = 'SELECT p.id, p.title, p.description, p.link_url, p.image_id, p.sort_order, p.status, p.created_at, p.updated_at, m.filename AS image
                            FROM projects p LEFT JOIN media m ON m.id = p.image_id';

    public static function index(Request $req, array $params, array $user): void
    {
        $st = Database::pdo()->prepare(self::SELECT . ' WHERE p.user_id = ? ORDER BY p.sort_order, p.id');
        $st->execute([$user['id']]);
        Response::json(array_map([Format::class, 'withImage'], $st->fetchAll()));
    }

    public static function show(Request $req, array $params, array $user): void
    {
        Response::json(self::find((int) $params['id'], (int) $user['id']));
    }

    public static function store(Request $req, array $params, array $user): void
    {
        $d = self::payload($req, (int) $user['id']);
        $pdo = Database::pdo();
        $pdo->prepare('INSERT INTO projects (user_id, title, description, link_url, image_id, sort_order, status) VALUES (?, ?, ?, ?, ?, ?, ?)')
            ->execute([$user['id'], $d['title'], $d['description'], $d['link_url'], $d['image_id'], $d['sort_order'], $d['status']]);
        Response::json(self::find((int) $pdo->lastInsertId(), (int) $user['id']), 201);
    }

    public static function update(Request $req, array $params, array $user): void
    {
        $id = (int) $params['id'];
        self::find($id, (int) $user['id']);
        $d = self::payload($req, (int) $user['id']);
        Database::pdo()->prepare('UPDATE projects SET title = ?, description = ?, link_url = ?, image_id = ?, sort_order = ?, status = ? WHERE id = ? AND user_id = ?')
            ->execute([$d['title'], $d['description'], $d['link_url'], $d['image_id'], $d['sort_order'], $d['status'], $id, $user['id']]);
        Response::json(self::find($id, (int) $user['id']));
    }

    public static function destroy(Request $req, array $params, array $user): void
    {
        $id = (int) $params['id'];
        self::find($id, (int) $user['id']);
        Database::pdo()->prepare('DELETE FROM projects WHERE id = ? AND user_id = ?')->execute([$id, $user['id']]);
        Response::json(['deleted' => true]);
    }

    private static function find(int $id, int $userId): array
    {
        $st = Database::pdo()->prepare(self::SELECT . ' WHERE p.id = ? AND p.user_id = ?');
        $st->execute([$id, $userId]);
        $row = $st->fetch();
        if (!$row) {
            throw new HttpException(404, 'Proyek tidak ditemukan.');
        }
        return Format::withImage($row);
    }

    private static function payload(Request $req, int $userId): array
    {
        $d = Validator::validate($req->input(), [
            'title' => ['Judul', 'required|max:150'],
            'link_url' => ['Link', 'max:255|url'],
            'image_id' => ['Gambar', 'int'],
            'sort_order' => ['Urutan', 'int|between:0,9999'],
            'status' => ['Status', 'required|in:draft,published'],
        ]);
        $d['sort_order'] ??= 0;
        $d['description'] = (string) ($req->input()['description'] ?? '');
        if (trim($d['description']) === '' || mb_strlen($d['description']) > 20000) {
            throw new HttpException(422, 'Data yang dikirim belum valid.', ['description' => 'Deskripsi wajib diisi (maksimal 20000 karakter).']);
        }
        MediaController::assertOwned($d['image_id'], $userId);
        return $d;
    }
}