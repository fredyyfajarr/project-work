<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LegalitasDokumen extends Model
{
    use HasFactory;

    protected $table = 'legalitas_dokumen';

    protected $fillable = [
        'judul',
        'nomor',
        'tanggal',
        'penerbit',
        'ringkasan',
        'file',
        'kategori',
        'badge',
        'urutan',
        'status',
    ];

    protected $casts = [
        'urutan' => 'integer',
    ];
}
