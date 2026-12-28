<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('aspirasi', 'file_lampiran')) {
            Schema::table('aspirasi', function (Blueprint $table) {
                $table->string('file_lampiran', 255)->nullable()->after('pesan');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('aspirasi', 'file_lampiran')) {
            Schema::table('aspirasi', function (Blueprint $table) {
                $table->dropColumn('file_lampiran');
            });
        }
    }
};
