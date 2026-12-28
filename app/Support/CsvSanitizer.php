<?php

namespace App\Support;

class CsvSanitizer
{
    /**
     * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) on free-text CSV cells.
     */
    public static function cell(mixed $value, string $fallback = '-'): string
    {
        if ($value === null) {
            return $fallback;
        }

        $str = trim((string) $value);
        if ($str === '') {
            return $fallback;
        }

        if (preg_match('/^[=+\-@\t\r]/', $str) === 1 && ! preg_match('/^-\d+(\.\d+)?$/', $str)) {
            return "'".$str;
        }

        return $str;
    }

    /**
     * Format long numeric identifiers (NIM, phone, bank account) safely without scientific notation.
     */
    public static function digits(mixed $value, string $fallback = '-'): string
    {
        $digits = preg_replace('/[^0-9]/', '', (string) ($value ?? ''));
        if ($digits === '' || $digits === null) {
            return $fallback;
        }

        return '="'.$digits.'"';
    }
}
