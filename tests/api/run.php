<?php
declare(strict_types=1);

$root = dirname(__DIR__, 2);
$env = [
    'DB_HOST' => getenv('TEST_DB_HOST') ?: '127.0.0.1',
    'DB_NAME' => getenv('TEST_DB_NAME') ?: 'personal_page_test',
    'DB_USER' => getenv('TEST_DB_USER') ?: 'root',
    'DB_PASS' => getenv('TEST_DB_PASS') ?: '',
    'UPLOAD_DIR' => sys_get_temp_dir() . '/pp_test_uploads',
    'UPLOAD_MAX_BYTES' => '200000',
    'APP_DEBUG' => 'true',
];
@mkdir($env['UPLOAD_DIR'], 0755, true);

$pdo = new PDO("mysql:host={$env['DB_HOST']};dbname={$env['DB_NAME']};charset=utf8mb4", $env['DB_USER'], $env['DB_PASS'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_EMULATE_PREPARES => true,
]);
$pdo->exec(file_get_contents($root . '/database/schema.sql'));
$pdo->exec(file_get_contents($root . '/database/seed.sql'));

// --- nyalakan server
$port = (int) (getenv('TEST_PORT') ?: 8765);
$cmd = [PHP_BINARY, '-S', "127.0.0.1:$port", __DIR__ . '/dev-router.php'];
$null = PHP_OS_FAMILY === 'Windows' ? 'NUL' : '/dev/null'; // perangkat "buang output" per sistem operasi
$proc = proc_open($cmd, [1 => ['file', $null, 'w'], 2 => ['file', $null, 'w']], $pipes, $root . '/public', $env + getenv());
register_shutdown_function(static function () use ($proc): void {
    proc_terminate($proc);
});
$base = "http://127.0.0.1:$port/api";
for ($i = 0; $i < 50; $i++) {
    if (@file_get_contents("$base/health") !== false) {
        break;
    }
    usleep(100000);
}

require __DIR__ . '/TestKit.php';
require __DIR__ . '/tests.php';
exit(TestKit::report());
