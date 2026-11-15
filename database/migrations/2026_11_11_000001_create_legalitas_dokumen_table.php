<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('legalitas_dokumen', function (Blueprint $table) {
            $table->id();
            $table->string('judul', 255);
            $table->string('nomor', 150)->nullable();
            $table->string('tanggal', 100)->nullable();
            $table->string('penerbit', 150)->default('Rektor Universitas Pamulang');
            $table->text('ringkasan')->nullable();
            $table->string('file', 255);
            $table->string('kategori', 100)->default('SK Rektor LLD');
            $table->string('badge', 100)->nullable();
            $table->integer('urutan')->default(1);
            $table->enum('status', ['aktif', 'nonaktif'])->default('aktif');
            $table->timestamps();
        });

        // Seed dokumen SK legalitas resmi Universitas Pamulang awal
        DB::table('legalitas_dokumen')->insert([
            [
                'judul' => 'Surat Keputusan Transformasi Lembaga Layanan Disabilitas (LLD) Universitas Pamulang',
                'nomor' => 'SK Rektor Universitas Pamulang Tahun 2024',
                'tanggal' => 'Tahun 2024',
                'penerbit' => 'Rektor Universitas Pamulang',
                'ringkasan' => 'Landasan hukum pembaruan tata kelola dan penguatan kelembagaan Lembaga Layanan Disabilitas (LLD) UNPAM dalam mendampingi seluruh mahasiswa berkebutuhan khusus lintas program studi.',
                'file' => '/documents/legalitas/SK_LEMBAGA_LAYANAN_DISABILITAS_2024.pdf',
                'kategori' => 'SK Rektor LLD',
                'badge' => 'Terbaru & Berlaku',
                'urutan' => 1,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'judul' => 'Peraturan Rektor Nomor 2 Tahun 2023 tentang Penerimaan Mahasiswa Baru Universitas Pamulang',
                'nomor' => 'Nomor 2 Tahun 2023',
                'tanggal' => 'Tahun 2023',
                'penerbit' => 'Rektor Universitas Pamulang',
                'ringkasan' => 'Regulasi resmi PMB UNPAM yang menjamin hak akses pendidikan tinggi inklusif, afirmasi kuota disabilitas, dan mekanisme asesmen calon mahasiswa berkebutuhan khusus.',
                'file' => '/documents/legalitas/PERATURAN_REKTOR_NO_2_TAHUN_2023.pdf',
                'kategori' => 'Peraturan Rektor',
                'badge' => 'Regulasi PMB Inklusif',
                'urutan' => 2,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'judul' => 'Surat Keputusan Pendirian Pusat Layanan Disabilitas (PLD) Universitas Pamulang',
                'nomor' => 'Nomor 507/A/O/UNIVERSITAS PAMULANG/VIII/2017',
                'tanggal' => '1 Agustus 2017',
                'penerbit' => 'Rektor Universitas Pamulang',
                'ringkasan' => 'Tonggak sejarah pendirian awal lembaga perintisan layanan disabilitas di Universitas Pamulang sebagai pelopor kampus ramah disabilitas terdepan.',
                'file' => '/documents/legalitas/SK_LEMBAGA_PLD_2017.pdf',
                'kategori' => 'SK Pendirian',
                'badge' => 'SK Pendirian Awal',
                'urutan' => 3,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('legalitas_dokumen');
    }
};
