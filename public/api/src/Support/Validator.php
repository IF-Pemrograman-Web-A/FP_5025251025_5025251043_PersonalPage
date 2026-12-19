<?php
declare(strict_types=1);

namespace App\Support;

use App\Core\HttpException;

final class Validator
{
    public static function validate(array $input, array $rules): array
    {
        $errors = [];
        $clean = [];
        foreach ($rules as $field => [$label, $ruleString]) {
            $rs = explode('|', $ruleString);
            $value = $input[$field] ?? null;
            if (is_string($value)) {
                $value = trim($value);
            }
            if ($value === null || $value === '') {
                if (in_array('required', $rs, true)) {
                    $errors[$field] = "$label wajib diisi.";
                } else {
                    $clean[$field] = null;
                }
                continue;
            }
            if (is_array($value) || is_object($value)) {
                $errors[$field] = "$label tidak valid.";
                continue;
            }
            foreach ($rs as $rule) {
                if ($rule === 'required') {
                    continue;
                }
                [$name, $arg] = array_pad(explode(':', $rule, 2), 2, null);
                $error = self::check($name, $arg, $label, $value);
                if ($error !== null) {
                    $errors[$field] = $error;
                    break;
                }
                if ($name === 'int') {
                    $value = (int) $value;
                }
            }
            if (!isset($errors[$field])) {
                $clean[$field] = $value;
            }
        }
        if ($errors !== []) {
            throw new HttpException(422, 'Data yang dikirim belum valid.', $errors);
        }
        return $clean;
    }

    private static function check(string $name, ?string $arg, string $label, mixed $value): ?string
    {
        switch ($name) {
            case 'max':
                return mb_strlen((string) $value) > (int) $arg ? "$label maksimal $arg karakter." : null;
            case 'min':
                return mb_strlen((string) $value) < (int) $arg ? "$label minimal $arg karakter." : null;
            case 'email':
                return filter_var($value, FILTER_VALIDATE_EMAIL) === false ? "$label harus berupa email yang valid." : null;
            case 'slug':
                return preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', (string) $value) !== 1
                    ? "$label hanya boleh huruf kecil, angka, dan tanda hubung." : null;
            case 'url':
                $ok = filter_var($value, FILTER_VALIDATE_URL) !== false
                    && in_array(strtolower((string) parse_url((string) $value, PHP_URL_SCHEME)), ['http', 'https'], true);
                return $ok ? null : "$label harus berupa URL http atau https.";
            case 'in':
                return in_array((string) $value, explode(',', (string) $arg), true) ? null : "$label tidak valid.";
            case 'int':
                return filter_var($value, FILTER_VALIDATE_INT) === false ? "$label harus berupa angka bulat." : null;
            case 'between':
                [$lo, $hi] = array_map('intval', explode(',', (string) $arg));
                return ((int) $value < $lo || (int) $value > $hi) ? "$label harus antara $lo dan $hi." : null;
        }
        return null;
    }
}
