<?php

namespace App\Models;

use App\Models\Mahasiswa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'idMahasiswa',
    'judul',
    'jenisLuaran',
    'tingkat',
    'tahun',
    'deskripsi',
    'fileBukti',
    'status',
])]
class Luaran extends Model
{
    use HasFactory;

    protected $table = 'luaran';

    protected $primaryKey = 'idLuaran';

    protected function casts(): array
    {
        return [
            'tahun' => 'string',
        ];
    }

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'idMahasiswa', 'idMahasiswa');
    }
}
