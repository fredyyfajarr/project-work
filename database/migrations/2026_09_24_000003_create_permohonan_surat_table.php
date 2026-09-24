<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tabel permohonan surat dari mahasiswa ke LLD.
     * Alur: Mahasiswa ajukan → Admin/Staf proses → Generate nomor surat → Upload surat jadi → Mahasiswa download.
     */
    public function up(): void
    {
        Schema::create('permohonan_surat', function (Blueprint $table) {
            $table->id();
            $table->unsignedInteger('idMahasiswa');
            $table->string('jenis_surat');
            $table->text('keperluan');
            $table->enum('status', ['diajukan', 'diproses', 'selesai', 'ditolak'])->default('diajukan');
            $table->string('file_lampiran')->nullable();
            $table->string('file_surat_jadi')->nullable();
            $table->text('catatan_admin')->nullable();
            $table->timestamps();

            $table->foreign('idMahasiswa')->references('idMahasiswa')->on('mahasiswa')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('permohonan_surat');
    }
};
