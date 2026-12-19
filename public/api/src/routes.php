<?php
declare(strict_types=1);

use App\Controllers\{AuthController, ProfileController};
use App\Core\{Response, Router};

return static function (Router $r): void {
    $r->add('GET', '/health', static fn () => Response::json(['status' => 'ok']));

    $r->add('GET', '/profiles', [ProfileController::class, 'index']);
    $r->add('GET', '/profiles/{slug}', [ProfileController::class, 'show']);

    $r->add('POST', '/auth/login', [AuthController::class, 'login']);
    $r->add('GET', '/auth/me', [AuthController::class, 'me']);
    $r->add('POST', '/auth/logout', [AuthController::class, 'logout']);
};
