<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MilestoneAkademik extends Model
{
    protected $table = 'milestone_akademik';

    protected $fillable = [
        'idMahasiswa',
        'jenis',
        'tanggal_daftar',
        'tanggal_pelaksanaan',
        'status',
        'berkas_bukti',
        'catatan',
        'catatan_admin',
    ];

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
