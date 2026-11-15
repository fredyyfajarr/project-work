<?php

namespace App\Models;

use App\Models\Mahasiswa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'idMahasiswa',
    'jenis',
    'tanggal_daftar',
    'tanggal_pelaksanaan',
    'status',
    'berkas_bukti',
    'catatan',
    'catatan_admin',
])]
class MilestoneAkademik extends Model
{
    protected $table = 'milestone_akademik';

    protected function casts(): array
    {
        return [
            'tanggal_daftar' => 'date',
            'tanggal_pelaksanaan' => 'date',
        ];
    }

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'idMahasiswa', 'idMahasiswa');
    }
}
