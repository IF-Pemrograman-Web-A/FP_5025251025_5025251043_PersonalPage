<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\{Database, HttpException, Request, Response};

/** Kotak pesan pemilik. */
final class MessageController
{
    public static function index(Request $req, array $params, array $user): void
    {
        $st = Database::pdo()->prepare('SELECT id, name, email, message, is_read, created_at FROM messages WHERE user_id = ? ORDER BY id DESC');
        $st->execute([$user['id']]);
        $rows = array_map(static function (array $r): array {
            $r['is_read'] = (bool) $r['is_read'];
            return $r;
        }, $st->fetchAll());
        Response::json($rows);
    }

    public static function update(Request $req, array $params, array $user): void
    {
        $read = filter_var($req->input()['is_read'] ?? null, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        if ($read === null) {
            throw new HttpException(422, 'Data yang dikirim belum valid.', ['is_read' => 'Nilai harus true atau false.']);
        }
        $st = Database::pdo()->prepare('UPDATE messages SET is_read = ? WHERE id = ? AND user_id = ?');
        $st->execute([$read ? 1 : 0, (int) $params['id'], $user['id']]);
        self::assertExists((int) $params['id'], (int) $user['id']);
        Response::json(['id' => (int) $params['id'], 'is_read' => $read]);
    }

    public static function destroy(Request $req, array $params, array $user): void
    {
        self::assertExists((int) $params['id'], (int) $user['id']);
        Database::pdo()->prepare('DELETE FROM messages WHERE id = ? AND user_id = ?')->execute([(int) $params['id'], $user['id']]);
        Response::json(['deleted' => true]);
    }

    private static function assertExists(int $id, int $userId): void
    {
        $st = Database::pdo()->prepare('SELECT id FROM messages WHERE id = ? AND user_id = ?');
        $st->execute([$id, $userId]);
        if (!$st->fetch()) {
            throw new HttpException(404, 'Pesan tidak ditemukan.');
        }
    }
}