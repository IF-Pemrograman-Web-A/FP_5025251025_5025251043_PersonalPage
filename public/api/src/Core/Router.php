<?php
declare(strict_types=1);

namespace App\Core;

final class Router
{
    private array $routes = [];

    public function add(string $method, string $pattern, callable $handler, bool $auth = false): void
    {
        $regex = '#^' . preg_replace('#\{(\w+)\}#', '(?P<$1>[^/]+)', $pattern) . '$#';
        $this->routes[] = [$method, $regex, $handler, $auth];
    }

    public function dispatch(Request $req): never
    {
        $allowed = [];
        foreach ($this->routes as [$method, $regex, $handler, $auth]) {
            if (!preg_match($regex, $req->path, $matches)) {
                continue;
            }
            if ($method !== $req->method) {
                $allowed[] = $method;
                continue;
            }
            if ($req->method !== 'GET' && $req->header('X-Requested-With') !== 'XMLHttpRequest') {
                throw new HttpException(403, 'Header X-Requested-With: XMLHttpRequest wajib disertakan.');
            }
            $user = $auth ? Session::requireUser() : null;
            $params = array_filter($matches, 'is_string', ARRAY_FILTER_USE_KEY);
            $handler($req, $params, $user);
            Response::json(null, 204);
        }
        if ($allowed !== []) {
            header('Allow: ' . implode(', ', array_unique($allowed)));
            throw new HttpException(405, 'Method tidak diizinkan untuk endpoint ini.');
        }
        throw new HttpException(404, 'Endpoint tidak ditemukan.');
    }
}
