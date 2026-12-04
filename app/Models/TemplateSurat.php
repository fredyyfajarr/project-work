<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TemplateSurat extends Model
{
    use HasFactory;

    protected $table = 'template_surat';

    protected $fillable = [
        'nama_template',
        'kode_surat',
        'perihal',
        'pejabat_nama',
        'pejabat_jabatan',
        'pejabat_nip',
        'format_nomor',
        'konten_pembuka',
        'konten_penutup',
        'syarat_lampiran',
        'ukuran_kertas',
        'orientasi',
        'urutan',
        'status',
    ];

    protected $casts = [
        'urutan' => 'integer',
    ];
}
