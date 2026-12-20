<?php
declare(strict_types=1);

namespace App\Support;

use App\Core\Env;
use App\Core\HttpException;

final class Uploader
{
    private const TYPES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

    public static function dir(): string
    {
        return Env::get('UPLOAD_DIR') ?: dirname(__DIR__, 3) . '/uploads';
    }

    /** @return array{filename:string,original_name:string,mime_type:string,size_bytes:int} */
    public static function save(?array $file): array
    {
        if ($file === null || !isset($file['error'])) {
            throw new HttpException(422, 'Pilih file gambar terlebih dahulu.', ['file' => 'File wajib diisi.']);
        }
        $max = (int) Env::get('UPLOAD_MAX_BYTES', '2097152');
        if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE || $file['size'] > $max) {
            throw new HttpException(422, 'Ukuran file terlalu besar.', ['file' => 'Ukuran maksimal ' . round($max / 1048576, 1) . ' MB.']);
        }
        if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
            throw new HttpException(422, 'Upload gagal. Coba lagi.', ['file' => 'File gagal diunggah.']);
        }
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
        if (!isset(self::TYPES[$mime]) || @getimagesize($file['tmp_name']) === false) {
            throw new HttpException(422, 'Format file tidak didukung.', ['file' => 'Hanya JPG, PNG, atau WebP.']);
        }
        $dir = self::dir();
        if (!is_dir($dir) && !mkdir($dir, 0755, true) && !is_dir($dir)) {
            throw new \RuntimeException('Folder uploads tidak dapat dibuat.');
        }
        $filename = bin2hex(random_bytes(16)) . '.' . self::TYPES[$mime];
        if (!move_uploaded_file($file['tmp_name'], $dir . '/' . $filename)) {
            throw new \RuntimeException('File tidak dapat disimpan.');
        }
        $original = mb_substr(preg_replace('/[^\w.\- ]+/u', '_', basename((string) $file['name'])) ?? 'gambar', 0, 255);
        return ['filename' => $filename, 'original_name' => $original, 'mime_type' => $mime, 'size_bytes' => (int) $file['size']];
    }

    public static function delete(string $filename): void
    {
        $path = self::dir() . '/' . basename($filename);
        if (is_file($path)) {
            @unlink($path);
        }
    }
}