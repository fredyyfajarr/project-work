<?php

namespace App\Models;

use App\Models\Mahasiswa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

#[Fillable([
    'idMahasiswa',
    'jenis_surat',
    'keperluan',
    'tanggal_pengajuan',
    'mengajukan_dana',
    'nominal_diajukan',
    'keterangan_dana',
    'status_dana',
    'nominal_disetujui',
    'tanggal_penyerahan_uang',
    'bukti_penyerahan_uang',
    'catatan_dana_admin',
    'status',
    'file_lampiran',
    'file_surat_jadi',
    'catatan_admin',
])]
class PermohonanSurat extends Model
{
    protected $table = 'permohonan_surat';

    protected $appends = ['lampiran_list'];

    protected function casts(): array
    {
        return [
            'tanggal_pengajuan' => 'date:Y-m-d',
            'tanggal_penyerahan_uang' => 'date:Y-m-d',
            'mengajukan_dana' => 'boolean',
            'nominal_diajukan' => 'integer',
            'nominal_disetujui' => 'integer',
        ];
    }

    public function getLampiranListAttribute(): array
    {
        if (! $this->file_lampiran) {
            return [];
        }
        if (\Illuminate\Support\Str::startsWith($this->file_lampiran, '[')) {
            return json_decode($this->file_lampiran, true) ?: [];
        }
        return [$this->file_lampiran];
    }

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'idMahasiswa', 'idMahasiswa');
    }

    public function pencairanDana(): HasOne
    {
        return $this->hasOne(PencairanDana::class, 'idPermohonanSurat', 'id');
    }
}
