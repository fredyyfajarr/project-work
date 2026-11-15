<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('mahasiswa', function (Blueprint $table) {
            $table->string('levelHambatan', 255)->nullable()->change();
            $table->text('kemampuanMobilitas')->nullable()->change();
            $table->text('kemampuanBahasa')->nullable()->change();
            $table->string('disabilitas', 255)->nullable()->change();
            $table->string('jalurMasuk', 255)->nullable()->change();
            $table->string('noHp', 50)->nullable()->change();
        });

        Schema::table('keluarga', function (Blueprint $table) {
            $table->string('noHpAyah', 50)->nullable()->change();
            $table->string('noHpIbu', 50)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('keluarga', function (Blueprint $table) {
            $table->string('noHpAyah', 15)->nullable()->change();
            $table->string('noHpIbu', 15)->nullable()->change();
        });

        Schema::table('mahasiswa', function (Blueprint $table) {
            $table->string('levelHambatan', 50)->nullable()->change();
            $table->string('kemampuanMobilitas', 100)->nullable()->change();
            $table->string('kemampuanBahasa', 100)->nullable()->change();
            $table->string('disabilitas', 100)->nullable()->change();
            $table->string('jalurMasuk', 100)->nullable()->change();
            $table->string('noHp', 15)->nullable()->change();
        });
    }
};
