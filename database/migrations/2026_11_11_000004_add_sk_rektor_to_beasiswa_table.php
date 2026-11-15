<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('beasiswa', function (Blueprint $table) {
            $table->string('nomorSkRektor', 100)->nullable()->after('periode');
            $table->string('fileSkRektor', 255)->nullable()->after('nomorSkRektor');
        });
    }

    public function down(): void
    {
        Schema::table('beasiswa', function (Blueprint $table) {
            $table->dropColumn(['nomorSkRektor', 'fileSkRektor']);
        });
    }
};
