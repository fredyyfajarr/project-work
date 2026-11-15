<?php

namespace App\Models;

use App\Models\Mahasiswa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'idMahasiswa',
    'jenis_surat',
    'keperluan',
    'status',
    'file_lampiran',
    'file_surat_jadi',
    'catatan_admin',
])]
class PermohonanSurat extends Model
{
    protected $table = 'permohonan_surat';

    protected $appends = ['lampiran_list'];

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
}
