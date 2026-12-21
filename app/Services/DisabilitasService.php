<?php

namespace App\Services;

/**
 * Normalisasi + scope query jenis disabilitas.
 * Menggabungkan duplikasi logika lama (Netra/Rungu+Daksa tersebar
 * di MahasiswaController, LaporanController, AdminController).
 */
class DisabilitasService
{
    public const JENIS = ['Netra', 'Rungu', 'Daksa'];

    public const ALL_JENIS = [
        'Netra',
        'Rungu',
        'Wicara',
        'Daksa',
        'Grahita',
        'Mental / Psikososial',
        'Sensorik',
        'Ganda / Multi',
        'Lainnya',
    ];

    public function normalize(?string $value): ?string
    {
        $value = trim((string) $value);

        if ($value === '') {
            return null;
        }

        $lower = strtolower($value);

        if (str_contains($lower, 'ganda') || str_contains($lower, 'multi')) {
            return 'Ganda / Multi';
        }

        $matched = [];
        if (str_contains($lower, 'netra')) {
            $matched[] = 'Netra';
        }
        if (str_contains($lower, 'rungu') || str_contains($lower, 'tuli')) {
            $matched[] = 'Rungu';
        }
        if (str_contains($lower, 'wicara')) {
            $matched[] = 'Wicara';
        }
        if (str_contains($lower, 'daksa')) {
            $matched[] = 'Daksa';
        }
        if (str_contains($lower, 'grahita')) {
            $matched[] = 'Grahita';
        }
        if (str_contains($lower, 'mental') || str_contains($lower, 'psikososial') || str_contains($lower, 'autis')) {
            $matched[] = 'Mental / Psikososial';
        }
        if (str_contains($lower, 'sensorik')) {
            $matched[] = 'Sensorik';
        }

        if (count($matched) >= 2) {
            return 'Ganda / Multi';
        }

        if (count($matched) === 1) {
            return $matched[0];
        }

        return $value;
    }

    /** Terapkan filter jenis ke query builder mahasiswa. */
    public function scope($query, string $jenis): void
    {
        $jenis = $this->normalize($jenis) ?? $jenis;

        $query->where(function ($q) use ($jenis) {
            match ($jenis) {
                'Netra' => $q->where('disabilitas', 'LIKE', '%netra%'),
                'Rungu' => $q->where('disabilitas', 'LIKE', '%rungu%')
                    ->orWhere('disabilitas', 'LIKE', '%tuli%'),
                'Wicara' => $q->where('disabilitas', 'LIKE', '%wicara%'),
                'Daksa' => $q->where('disabilitas', 'LIKE', '%daksa%'),
                'Grahita' => $q->where('disabilitas', 'LIKE', '%grahita%'),
                'Ganda / Multi' => $q->where('disabilitas', 'LIKE', '%ganda%')
                    ->orWhere('disabilitas', 'LIKE', '%multi%'),
                default => $q->where('disabilitas', $jenis),
            };
        });
    }

    public function labels(): array
    {
        return self::JENIS;
    }
}
