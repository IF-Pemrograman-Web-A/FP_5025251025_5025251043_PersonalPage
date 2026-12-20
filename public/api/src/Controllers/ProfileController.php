<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\{Database, HttpException, Request, Response, Session};
use App\Support\{Format, Validator};

final class ProfileController
{
    public static function index(): void
    {
        $rows = Database::pdo()->query(
            "SELECT u.slug, u.display_name, u.headline, m.filename AS image
             FROM users u
             LEFT JOIN sections s ON s.user_id = u.id AND s.slug = 'about' AND s.status = 'published'
             LEFT JOIN media m ON m.id = s.image_id
             ORDER BY u.id"
        )->fetchAll();
        Response::json(array_map([Format::class, 'withImage'], $rows));
    }

    public static function show(Request $req, array $params): void
    {
        $user = self::findUser($params['slug']);
        $preview = ($req->query['preview'] ?? '') === '1' && Session::userId() === (int) $user['id'];
        $filter = $preview ? '' : "AND x.status = 'published'";
        $pdo = Database::pdo();

        $st = $pdo->prepare(
            "SELECT x.id, x.slug, x.title, x.content, x.sort_order, x.status, m.filename AS image
             FROM sections x LEFT JOIN media m ON m.id = x.image_id
             WHERE x.user_id = ? $filter ORDER BY x.sort_order, x.id"
        );
        $st->execute([$user['id']]);
        $sections = array_map([Format::class, 'withImage'], $st->fetchAll());

        $st = $pdo->prepare(
            "SELECT x.id, x.title, x.description, x.link_url, x.sort_order, x.status, m.filename AS image
             FROM projects x LEFT JOIN media m ON m.id = x.image_id
             WHERE x.user_id = ? $filter ORDER BY x.sort_order, x.id"
        );
        $st->execute([$user['id']]);
        $projects = array_map([Format::class, 'withImage'], $st->fetchAll());

        Response::json([
            'profile' => ['slug' => $user['slug'], 'display_name' => $user['display_name'], 'headline' => $user['headline']],
            'sections' => $sections,
            'projects' => $projects,
            'preview' => $preview,
        ]);
    }

    public static function sendMessage(Request $req, array $params): void
    {
        $user = self::findUser($params['slug']);
        $in = Validator::validate($req->input(), [
            'name' => ['Nama', 'required|max:100'],
            'email' => ['Email', 'required|email|max:150'],
            'message' => ['Pesan', 'required|min:5|max:2000'],
        ]);
        $pdo = Database::pdo();
        $pdo->prepare('INSERT INTO messages (user_id, name, email, message) VALUES (?, ?, ?, ?)')
            ->execute([$user['id'], $in['name'], $in['email'], $in['message']]);
        Response::json(['id' => (int) $pdo->lastInsertId()], 201);
    }

    private static function findUser(string $slug): array
    {
        $st = Database::pdo()->prepare('SELECT id, slug, display_name, headline FROM users WHERE slug = ?');
        $st->execute([$slug]);
        $user = $st->fetch();
        if (!$user) {
            throw new HttpException(404, 'Profil tidak ditemukan.');
        }
        return $user;
    }
}
