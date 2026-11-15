<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mahasiswa', function (Blueprint $table) {
            if (!Schema::hasColumn('mahasiswa', 'fotoProfilPending')) {
                $table->string('fotoProfilPending')->nullable()->after('fotoProfil');
            }
            if (!Schema::hasColumn('mahasiswa', 'fotoProfilStatus')) {
                $table->string('fotoProfilStatus', 20)->default('none')->after('fotoProfilPending');
            }
            if (!Schema::hasColumn('mahasiswa', 'fotoProfilCatatan')) {
                $table->string('fotoProfilCatatan')->nullable()->after('fotoProfilStatus');
            }
        });

        Schema::table('permohonan_surat', function (Blueprint $table) {
            if (Schema::hasColumn('permohonan_surat', 'file_lampiran')) {
                $table->text('file_lampiran')->nullable()->change();
            }
        });
    }

    public function down(): void
    {
        Schema::table('mahasiswa', function (Blueprint $table) {
            $table->dropColumn(['fotoProfilPending', 'fotoProfilStatus', 'fotoProfilCatatan']);
        });

        Schema::table('permohonan_surat', function (Blueprint $table) {
            $table->string('file_lampiran', 255)->nullable()->change();
        });
    }
};
