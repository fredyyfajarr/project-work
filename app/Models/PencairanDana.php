<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'idMahasiswa',
    'idBeasiswa',
    'idPermohonanSurat',
    'kategori_dana',
    'nama_program',
    'periode',
    'tanggal_terima',
    'nominal',
    'metode_pencairan',
    'foto_bukti',
    'catatan',
    'status_verifikasi',
    'dicatat_oleh',
])]
class PencairanDana extends Model
{
    use HasFactory;

    protected $table = 'pencairan_dana';

    protected function casts(): array
    {
        return [
            'tanggal_terima' => 'date:Y-m-d',
            'nominal' => 'integer',
        ];
    }

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function beasiswa(): BelongsTo
    {
        return $this->belongsTo(Beasiswa::class, 'idBeasiswa', 'idBeasiswa');
    }

    public function permohonanSurat(): BelongsTo
    {
        return $this->belongsTo(PermohonanSurat::class, 'idPermohonanSurat', 'id');
    }
}
