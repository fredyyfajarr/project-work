<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mahasiswa', function (Blueprint $table) {
            $table->index('status', 'idx_mahasiswa_status');
            $table->index('nama', 'idx_mahasiswa_nama');
            $table->index('jurusan', 'idx_mahasiswa_jurusan');
            $table->index('angkatan', 'idx_mahasiswa_angkatan');
        });

        Schema::table('akademik', function (Blueprint $table) {
            $table->index(['idMahasiswa', 'semester'], 'idx_akademik_mhs_smt');
        });

        Schema::table('cms', function (Blueprint $table) {
            $table->index(['menu_slug', 'status', 'urutan'], 'idx_cms_slug_status_urutan');
        });

        Schema::table('luaran', function (Blueprint $table) {
            $table->index('status', 'idx_luaran_status');
        });

        Schema::table('beasiswa', function (Blueprint $table) {
            $table->index('status', 'idx_beasiswa_status');
        });

        Schema::table('password_reset_requests', function (Blueprint $table) {
            $table->index('status', 'idx_prr_status');
        });
    }

    public function down(): void
    {
        Schema::table('mahasiswa', function (Blueprint $table) {
            $table->dropIndex('idx_mahasiswa_status');
            $table->dropIndex('idx_mahasiswa_nama');
            $table->dropIndex('idx_mahasiswa_jurusan');
            $table->dropIndex('idx_mahasiswa_angkatan');
        });

        Schema::table('akademik', function (Blueprint $table) {
            $table->dropIndex('idx_akademik_mhs_smt');
        });

        Schema::table('cms', function (Blueprint $table) {
            $table->dropIndex('idx_cms_slug_status_urutan');
        });

        Schema::table('luaran', function (Blueprint $table) {
            $table->dropIndex('idx_luaran_status');
        });

        Schema::table('beasiswa', function (Blueprint $table) {
            $table->dropIndex('idx_beasiswa_status');
        });

        Schema::table('password_reset_requests', function (Blueprint $table) {
            $table->dropIndex('idx_prr_status');
        });
    }
};
