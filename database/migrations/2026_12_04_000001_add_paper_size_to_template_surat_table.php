<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('template_surat', function (Blueprint $table) {
            if (! Schema::hasColumn('template_surat', 'ukuran_kertas')) {
                $table->string('ukuran_kertas', 20)->default('A4')->after('syarat_lampiran');
            }
            if (! Schema::hasColumn('template_surat', 'orientasi')) {
                $table->string('orientasi', 20)->default('portrait')->after('ukuran_kertas');
            }
        });
    }

    public function down(): void
    {
        Schema::table('template_surat', function (Blueprint $table) {
            foreach (['orientasi', 'ukuran_kertas'] as $col) {
                if (Schema::hasColumn('template_surat', $col)) {
                    $table->dropColumn($col);
                }
            }
        });
    }
};
