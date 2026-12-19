<?php
declare(strict_types=1);

require __DIR__ . '/autoload.php';

use App\Core\{Env, HttpException, Request, Response, Router};

Env::load(dirname(__DIR__) . '/.env');

ini_set('display_errors', '0');
error_reporting(E_ALL);

set_exception_handler(static function (\Throwable $e): void {
    if ($e instanceof HttpException) {
        Response::error($e->getMessage(), $e->status, $e->fields);
    }
    error_log('[personal-page] ' . $e);
    Response::error(Env::bool('APP_DEBUG') ? $e->getMessage() : 'Terjadi kesalahan pada server.', 500);
});

$router = new Router();
(require __DIR__ . '/routes.php')($router);
$router->dispatch(Request::capture());
