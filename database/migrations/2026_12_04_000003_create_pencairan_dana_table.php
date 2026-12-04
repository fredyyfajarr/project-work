<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasTable('pencairan_dana')) {
            Schema::create('pencairan_dana', function (Blueprint $table) {
                $table->id();
                $table->unsignedInteger('idMahasiswa');
                $table->unsignedBigInteger('idBeasiswa')->nullable();
                $table->unsignedBigInteger('idPermohonanSurat')->nullable();
                $table->string('kategori_dana', 60)->index(); // Beasiswa, Dana Pelatihan, Bantuan Lainnya
                $table->string('nama_program', 150);
                $table->string('periode', 50)->nullable();
                $table->date('tanggal_terima')->index();
                $table->unsignedBigInteger('nominal');
                $table->string('metode_pencairan', 50)->default('Transfer Bank');
                $table->string('foto_bukti', 255)->nullable();
                $table->text('catatan')->nullable();
                $table->string('status_verifikasi', 30)->default('terverifikasi')->index();
                $table->unsignedInteger('dicatat_oleh')->nullable();
                $table->timestamps();

                $table->foreign('idMahasiswa')
                    ->references('idMahasiswa')
                    ->on('mahasiswa')
                    ->onDelete('cascade');

                $table->foreign('idBeasiswa')
                    ->references('idBeasiswa')
                    ->on('beasiswa')
                    ->nullOnDelete();

                $table->foreign('idPermohonanSurat')
                    ->references('id')
                    ->on('permohonan_surat')
                    ->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('pencairan_dana');
    }
};
