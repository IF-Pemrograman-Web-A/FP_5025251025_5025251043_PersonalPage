<?php
declare(strict_types=1);

namespace App\Core;

final class Session
{
    private const NAME = 'pp_session';

    private static function start(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }
        $secure = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
        session_name(self::NAME);
        session_set_cookie_params(['path' => '/', 'httponly' => true, 'secure' => $secure, 'samesite' => 'None']);
        session_start();
    }

    public static function userId(): ?int
    {
        if (!isset($_COOKIE[self::NAME])) {
            return null;
        }
        self::start();
        return isset($_SESSION['uid']) ? (int) $_SESSION['uid'] : null;
    }

    public static function login(int $userId): void
    {
        self::start();
        session_regenerate_id(true);
        $_SESSION['uid'] = $userId;
    }

    public static function logout(): void
    {
        self::start();
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $p = session_get_cookie_params();
            setcookie(self::NAME, '', ['expires' => time() - 3600, 'path' => $p['path'], 'secure' => $p['secure'], 'httponly' => true, 'samesite' => 'None']);
        }
        session_destroy();
    }

    public static function user(): ?array
    {
        $id = self::userId();
        if ($id === null) {
            return null;
        }
        $st = Database::pdo()->prepare('SELECT id, username, slug, display_name, headline FROM users WHERE id = ?');
        $st->execute([$id]);
        return $st->fetch() ?: null;
    }

    public static function requireUser(): array
    {
        $user = self::user();
        if ($user === null) {
            throw new HttpException(401, 'Anda harus login terlebih dahulu.');
        }
        return $user;
    }
}
