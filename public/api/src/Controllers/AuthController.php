<?php
declare(strict_types=1);

namespace App\Controllers;

use App\Core\{Database, HttpException, Request, Response, Session};
use App\Support\Validator;

final class AuthController
{
    public static function login(Request $req): void
    {
        $in = Validator::validate($req->input(), [
            'username' => ['Username', 'required|max:50'],
            'password' => ['Password', 'required|max:200'],
        ]);
        $st = Database::pdo()->prepare('SELECT id, username, slug, display_name, headline, password_hash FROM users WHERE username = ?');
        $st->execute([$in['username']]);
        $user = $st->fetch();
        $hash = $user['password_hash'] ?? '$2y$10$usesomesillystringforsaltexample.NotARealHashAtAllXXXXXXXXXXXX';
        if (!password_verify($in['password'], $hash) || !$user) {
            usleep(300000);
            throw new HttpException(401, 'Username atau password salah.');
        }
        Session::login((int) $user['id']);
        unset($user['password_hash']);
        Response::json($user);
    }

    public static function me(): void
    {
        Response::json(Session::user());
    }

    public static function logout(): void
    {
        Session::logout();
        Response::json(['logged_out' => true]);
    }
}
