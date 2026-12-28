<?php

namespace App\Models;

use App\Models\Mahasiswa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'mahasiswa_id',
    'subjek',
    'kategori',
    'pesan',
    'file_lampiran',
    'tanggal',
    'status',
    'tanggapan',
])]
class Aspirasi extends Model
{
    use HasFactory;

    protected $table = 'aspirasi';

    protected $primaryKey = 'id';

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'mahasiswa_id', 'idMahasiswa');
    }
}
