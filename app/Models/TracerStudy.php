<?php

namespace App\Models;

use App\Models\Mahasiswa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'idMahasiswa',
    'statusPekerjaan',
    'namaInstansi',
    'jabatan',
    'bidangPekerjaan',
    'jenisPekerjaan',
    'lokasiPekerjaan',
    'tahunMulai',
    'masaTungguBulan',
    'kesesuaianBidang',
    'pendapatanBulanan',
    'namaUniversitasLanjut',
    'prodiLanjut',
    'saranLayanan',
])]
class TracerStudy extends Model
{
    use HasFactory;

    protected $table = 'tracer_study';
    protected $primaryKey = 'idTracer';

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'idMahasiswa', 'idMahasiswa');
    }
}
