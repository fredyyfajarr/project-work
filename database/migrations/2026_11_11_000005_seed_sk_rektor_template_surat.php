<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (! DB::table('template_surat')->where('kode_surat', 'SKB-REK')->exists()) {
            DB::table('template_surat')->insert([
                'nama_template' => 'Surat Ketentuan Penerimaan Beasiswa Rektor',
                'kode_surat' => 'SKB-REK',
                'perihal' => 'Ketentuan Penerimaan & Kewajiban Penerima Beasiswa Rektor UNPAM',
                'pejabat_nama' => 'Dr. E. Nurzaman, A.M., M.M., M.Si.',
                'pejabat_jabatan' => 'Rektor Universitas Pamulang',
                'pejabat_nip' => '0401056201',
                'format_nomor' => '{nomor}/SK/REK/UNPAM/{bulan}/{tahun}',
                'konten_pembuka' => 'Berdasarkan Surat Keputusan Rektor Universitas Pamulang tentang Ketentuan Pemberian Beasiswa bagi Mahasiswa Penyandang Disabilitas, dengan ini ditetapkan hak, kewajiban, dan ketentuan penerimaan beasiswa bagi mahasiswa:',
                'konten_penutup' => 'Penerima beasiswa wajib menjaga status keaktifan kuliah per Tahun Semester (TS), memenuhi batas minimal IPK sesuai ketentuan Yayasan Sasmita Jaya & Universitas Pamulang, serta melaporkan capaian luaran prestasi setiap semester. Apabila melanggar ketentuan yang berlaku, hak beasiswa dapat ditinjau kembali atau dicabut sesuai SK Rektor.',
                'syarat_lampiran' => 'SK Penetapan Beasiswa Rektor, Fotokopi Buku Tabungan, & Pakta Integritas',
                'urutan' => 6,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }

    public function down(): void
    {
        DB::table('template_surat')->where('kode_surat', 'SKB-REK')->delete();
    }
};
