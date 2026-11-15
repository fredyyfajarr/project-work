<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'file',
    'total',
    'berhasil',
    'gagal',
])]
class ImportLog extends Model
{
    use HasFactory;

    protected $table = 'import_logs';

    protected $primaryKey = 'id';

    protected function casts(): array
    {
        return [
            'total' => 'integer',
            'berhasil' => 'integer',
            'gagal' => 'integer',
        ];
    }
}
