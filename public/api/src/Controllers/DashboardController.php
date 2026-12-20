<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\{Database, Request, Response};

final class DashboardController
{
    public static function index(Request $req, array $params, array $user): void
    {
        $pdo = Database::pdo();
        $count = static function (string $sql) use ($pdo, $user): int {
            $st = $pdo->prepare($sql);
            $st->execute([$user['id']]);
            return (int) $st->fetchColumn();
        };
        Response::json([
            'sections' => $count('SELECT COUNT(*) FROM sections WHERE user_id = ?'),
            'sections_published' => $count("SELECT COUNT(*) FROM sections WHERE user_id = ? AND status = 'published'"),
            'projects' => $count('SELECT COUNT(*) FROM projects WHERE user_id = ?'),
            'projects_published' => $count("SELECT COUNT(*) FROM projects WHERE user_id = ? AND status = 'published'"),
            'media' => $count('SELECT COUNT(*) FROM media WHERE user_id = ?'),
            'messages_unread' => $count('SELECT COUNT(*) FROM messages WHERE user_id = ? AND is_read = 0'),
        ]);
    }
}