<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE `user` MODIFY COLUMN `role` ENUM('admin', 'ketua', 'staff', 'staff_serang', 'mahasiswa', 'alumni') NULL");
        }
    }

    public function down(): void
    {
        if (DB::getDriverName() === 'mysql') {
            DB::statement("ALTER TABLE `user` MODIFY COLUMN `role` ENUM('admin', 'ketua', 'staff', 'staff_serang', 'mahasiswa') NULL");
        }
    }
};
