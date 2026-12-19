<?php
declare(strict_types=1);

namespace App\Support;

final class Format
{
    public static function withImage(array $row): array
    {
        $row['image_url'] = !empty($row['image']) ? 'uploads/' . $row['image'] : null;
        unset($row['image']);
        return $row;
    }
}
