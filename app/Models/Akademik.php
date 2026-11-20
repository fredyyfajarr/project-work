<?php

namespace App\Models;

use App\Models\Mahasiswa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'idMahasiswa',
    'semester',
    'ips',
    'ipk',
    'fileKhs',
    'statusVerifikasi',
    'catatanVerifikasi',
])]
class Akademik extends Model
{
    use HasFactory;

    protected $table = 'akademik';

    protected $primaryKey = 'idAkademik';

    public $timestamps = false;

    protected function casts(): array
    {
        return [
            'semester' => 'integer',
            'ips' => 'decimal:2',
            'ipk' => 'decimal:2',
        ];
    }

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'idMahasiswa', 'idMahasiswa');
    }

    /**
     * Hitung ulang IPK Kumulatif otomatis berdasarkan seluruh IPS semester yang telah ditempuh.
     * IPK semester ke-N = (Total seluruh IPS semester 1 s.d. N) / N
     */
    public static function recalculateForMahasiswa(int $idMahasiswa): void
    {
        $records = self::where('idMahasiswa', $idMahasiswa)->orderBy('semester')->get();

        $runningSum = 0;
        $count = 0;

        foreach ($records as $item) {
            if ($item->statusVerifikasi === 'ditolak') {
                continue;
            }

            $runningSum += (float) $item->ips;
            $count++;
            $calculatedIpk = round($runningSum / $count, 2);

            if ((float) $item->ipk !== (float) $calculatedIpk) {
                $item->ipk = $calculatedIpk;
                $item->saveQuietly();
            }
        }
    }
}
