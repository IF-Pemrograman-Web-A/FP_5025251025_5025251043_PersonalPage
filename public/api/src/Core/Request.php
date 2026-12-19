<?php
declare(strict_types=1);

namespace App\Core;

final class Request
{
    private function __construct(
        public readonly string $method,
        public readonly string $path,
        public readonly array $query,
        private readonly array $body
    ) {
    }

    public static function capture(): self
    {
        $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
        return new self($method, self::detectPath(), $_GET, self::readBody($method));
    }

    private static function detectPath(): string
    {
        if (isset($_GET['r']) && is_string($_GET['r'])) {
            $path = $_GET['r'];
        } else {
            $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
            $base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '')), '/');
            if ($base !== '' && str_starts_with($path, $base)) {
                $path = substr($path, strlen($base));
            }
            if (str_starts_with($path, '/index.php')) {
                $path = substr($path, strlen('/index.php'));
            }
        }
        return '/' . trim(rawurldecode($path), '/');
    }

    private static function readBody(string $method): array
    {
        if (!in_array($method, ['POST', 'PUT', 'PATCH'], true)) {
            return [];
        }
        $type = $_SERVER['CONTENT_TYPE'] ?? '';
        if (stripos($type, 'application/json') !== false) {
            $raw = file_get_contents('php://input') ?: '';
            if (trim($raw) === '') {
                return [];
            }
            $data = json_decode($raw, true);
            if (!is_array($data)) {
                throw new HttpException(400, 'Body harus berupa JSON object yang valid.');
            }
            return $data;
        }
        return $_POST;
    }

    public function input(): array
    {
        return $this->body;
    }

    public function header(string $name): ?string
    {
        $key = 'HTTP_' . strtoupper(str_replace('-', '_', $name));
        return $_SERVER[$key] ?? null;
    }
}
