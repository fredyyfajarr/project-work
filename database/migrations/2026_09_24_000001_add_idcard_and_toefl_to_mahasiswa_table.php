<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Tambah kolom ID Card dan TOEFL pada tabel mahasiswa.
     * - fileIdCard: scan/foto ID card mahasiswa
     * - skorToefl, tanggalToefl, fileSertifikatToefl: tracking skor TOEFL
     */
    public function up(): void
    {
        Schema::table('mahasiswa', function (Blueprint $table) {
            $table->string('fileIdCard')->nullable()->after('fileSuratKerja');
            $table->integer('skorToefl')->nullable()->after('fotoProfil');
            $table->date('tanggalToefl')->nullable()->after('skorToefl');
            $table->string('fileSertifikatToefl')->nullable()->after('tanggalToefl');
        });
    }

    public function down(): void
    {
        Schema::table('mahasiswa', function (Blueprint $table) {
            $table->dropColumn(['fileIdCard', 'skorToefl', 'tanggalToefl', 'fileSertifikatToefl']);
        });
    }
};
