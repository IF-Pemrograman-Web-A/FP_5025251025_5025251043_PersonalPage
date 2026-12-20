<?php
declare(strict_types=1);

use App\Controllers\{AuthController, ProfileController, MediaController, SectionController, ProjectController, DashboardController, MessageController};
use App\Core\{Response, Router};

return static function (Router $r): void {
    $r->add('GET', '/health', static fn () => Response::json(['status' => 'ok']));

    $r->add('GET', '/profiles', [ProfileController::class, 'index']);
    $r->add('GET', '/profiles/{slug}', [ProfileController::class, 'show']);
    $r->add('POST', '/profiles/{slug}/messages', [ProfileController::class, 'sendMessage']);

    $r->add('POST', '/auth/login', [AuthController::class, 'login']);
    $r->add('GET', '/auth/me', [AuthController::class, 'me']);
    $r->add('POST', '/auth/logout', [AuthController::class, 'logout']);

    $r->add('GET', '/media', [MediaController::class, 'index'], true);
    $r->add('POST', '/media', [MediaController::class, 'store'], true);
    $r->add('DELETE', '/media/{id}', [MediaController::class, 'destroy'], true);

    $r->add('GET', '/sections', [SectionController::class, 'index'], true);
    $r->add('POST', '/sections', [SectionController::class, 'store'], true);
    $r->add('GET', '/sections/{id}', [SectionController::class, 'show'], true);
    $r->add('PUT', '/sections/{id}', [SectionController::class, 'update'], true);
    $r->add('DELETE', '/sections/{id}', [SectionController::class, 'destroy'], true);

    $r->add('GET', '/projects', [ProjectController::class, 'index'], true);
    $r->add('POST', '/projects', [ProjectController::class, 'store'], true);
    $r->add('GET', '/projects/{id}', [ProjectController::class, 'show'], true);
    $r->add('PUT', '/projects/{id}', [ProjectController::class, 'update'], true);
    $r->add('DELETE', '/projects/{id}', [ProjectController::class, 'destroy'], true);

    $r->add('GET', '/dashboard', [DashboardController::class, 'index'], true);

    $r->add('GET', '/messages', [MessageController::class, 'index'], true);
    $r->add('PATCH', '/messages/{id}', [MessageController::class, 'update'], true);
    $r->add('DELETE', '/messages/{id}', [MessageController::class, 'destroy'], true);
};
