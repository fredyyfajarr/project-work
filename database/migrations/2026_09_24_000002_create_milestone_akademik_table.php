<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel milestone akademik mahasiswa: Sempro, Sidang Skripsi, Wisuda.
     * Mahasiswa mengajukan pendaftaran, admin/staf memvalidasi.
     */
    public function up(): void
    {
        Schema::create('milestone_akademik', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('idMahasiswa');
            $table->enum('jenis', ['sempro', 'sidang_skripsi', 'wisuda']);
            $table->date('tanggal_daftar')->nullable();
            $table->date('tanggal_pelaksanaan')->nullable();
            $table->enum('status', ['terdaftar', 'diproses', 'selesai', 'ditolak'])->default('terdaftar');
            $table->string('berkas_bukti')->nullable();
            $table->text('catatan')->nullable();
            $table->text('catatan_admin')->nullable();
            $table->timestamps();

            $table->foreign('idMahasiswa')->references('idMahasiswa')->on('mahasiswa')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('milestone_akademik');
    }
};
