<?php
declare(strict_types=1);

use App\Controllers\ProfileController;
use App\Core\{Response, Router};

return static function (Router $r): void {
    $r->add('GET', '/health', static fn () => Response::json(['status' => 'ok']));

    $r->add('GET', '/profiles', [ProfileController::class, 'index']);
    $r->add('GET', '/profiles/{slug}', [ProfileController::class, 'show']);
};
