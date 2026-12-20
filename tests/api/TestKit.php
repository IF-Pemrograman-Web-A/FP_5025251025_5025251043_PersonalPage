<?php
declare(strict_types=1);

final class TestKit
{
    public static int $passed = 0;
    public static array $failures = [];

    public static function test(string $name, callable $fn): void
    {
        try {
            $fn();
            self::$passed++;
            echo "  [PASS] $name\n";
        } catch (Throwable $e) {
            self::$failures[] = "$name: " . $e->getMessage();
            echo "  [FAIL] $name\n         " . $e->getMessage() . "\n";
        }
    }

    public static function same(mixed $expected, mixed $actual, string $msg = ''): void
    {
        if ($expected !== $actual) {
            throw new RuntimeException(trim("$msg diharapkan " . json_encode($expected) . ', dapat ' . json_encode($actual)));
        }
    }

    public static function true(bool $cond, string $msg): void
    {
        if (!$cond) {
            throw new RuntimeException($msg);
        }
    }

    public static function report(): int
    {
        $failed = count(self::$failures);
        echo "\nHasil: " . self::$passed . ' lulus, ' . $failed . " gagal.\n";
        return $failed === 0 ? 0 : 1;
    }
}

final class Client
{
    private string $jar;

    public function __construct(private string $base)
    {
        $this->jar = tempnam(sys_get_temp_dir(), 'ppjar');
    }

    /** @return array{status:int,json:?array,raw:string} */
    public function request(string $method, string $path, ?array $json = null, array $headers = ['X-Requested-With: XMLHttpRequest'], ?array $multipart = null): array
    {
        $ch = curl_init($this->base . $path);
        curl_setopt_array($ch, [
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_COOKIEJAR => $this->jar,
            CURLOPT_COOKIEFILE => $this->jar,
            CURLOPT_HTTPHEADER => array_merge($headers, $json !== null ? ['Content-Type: application/json'] : []),
        ]);
        if ($json !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($json));
        } elseif ($multipart !== null) {
            curl_setopt($ch, CURLOPT_POSTFIELDS, $multipart);
        }
        $raw = (string) curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
        curl_close($ch);
        return ['status' => $status, 'json' => json_decode($raw, true), 'raw' => $raw];
    }

    public function login(string $user, string $pass): array
    {
        return $this->request('POST', '/auth/login', ['username' => $user, 'password' => $pass]);
    }
}
