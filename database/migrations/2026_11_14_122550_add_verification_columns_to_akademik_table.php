<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('akademik', function (Blueprint $table) {
            $table->string('fileKhs', 255)->nullable()->after('ipk');
            $table->string('statusVerifikasi', 50)->default('valid')->after('fileKhs');
            $table->text('catatanVerifikasi')->nullable()->after('statusVerifikasi');
        });
    }

    public function down(): void
    {
        Schema::table('akademik', function (Blueprint $table) {
            $table->dropColumn(['fileKhs', 'statusVerifikasi', 'catatanVerifikasi']);
        });
    }
};
