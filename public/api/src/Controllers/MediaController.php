<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\{Database, HttpException, Request, Response};
use App\Support\Uploader;

final class MediaController
{
    public static function index(Request $req, array $params, array $user): void
    {
        $st = Database::pdo()->prepare('SELECT id, filename, original_name, mime_type, size_bytes, created_at FROM media WHERE user_id = ? ORDER BY id DESC');
        $st->execute([$user['id']]);
        Response::json(array_map(self::present(...), $st->fetchAll()));
    }

    public static function store(Request $req, array $params, array $user): void
    {
        $saved = Uploader::save($_FILES['file'] ?? null);
        $pdo = Database::pdo();
        $pdo->prepare('INSERT INTO media (user_id, filename, original_name, mime_type, size_bytes) VALUES (?, ?, ?, ?, ?)')
            ->execute([$user['id'], $saved['filename'], $saved['original_name'], $saved['mime_type'], $saved['size_bytes']]);
        $id = (int) $pdo->lastInsertId();
        Response::json(self::present(['id' => $id] + $saved + ['created_at' => date('Y-m-d H:i:s')]), 201);
    }

    public static function destroy(Request $req, array $params, array $user): void
    {
        $pdo = Database::pdo();
        $st = $pdo->prepare('SELECT filename FROM media WHERE id = ? AND user_id = ?');
        $st->execute([(int) $params['id'], $user['id']]);
        $row = $st->fetch();
        if (!$row) {
            throw new HttpException(404, 'Gambar tidak ditemukan.');
        }
        $pdo->prepare('DELETE FROM media WHERE id = ? AND user_id = ?')->execute([(int) $params['id'], $user['id']]);
        Uploader::delete($row['filename']);
        Response::json(['deleted' => true]);
    }

    public static function assertOwned(?int $mediaId, int $userId): void
    {
        if ($mediaId === null) {
            return;
        }
        $st = Database::pdo()->prepare('SELECT id FROM media WHERE id = ? AND user_id = ?');
        $st->execute([$mediaId, $userId]);
        if (!$st->fetch()) {
            throw new HttpException(422, 'Data yang dikirim belum valid.', ['image_id' => 'Gambar tidak ditemukan.']);
        }
    }

    private static function present(array $row): array
    {
        $row['url'] = 'uploads/' . $row['filename'];
        return $row;
    }
}