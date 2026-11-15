<?php

namespace App\Models;

use App\Models\Mahasiswa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'mahasiswa_id',
    'original_name',
    'file_name',
    'file_path',
    'mime_type',
    'size_bytes',
])]
class Upload extends Model
{
    use HasFactory;

    protected $table = 'uploads';

    protected $primaryKey = 'id';

    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
        ];
    }

    public function mahasiswa(): BelongsTo
    {
        return $this->belongsTo(Mahasiswa::class, 'mahasiswa_id', 'idMahasiswa');
    }
}
