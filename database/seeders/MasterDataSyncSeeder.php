<?php

namespace Database\Seeders;

use App\Services\MasterDataImportService;
use Illuminate\Database\Seeder;

class MasterDataSyncSeeder extends Seeder
{
    public function run(): void
    {
        $mhsPath = base_path('data-baru-lld/Master Data_mahasiswa.xlsx');
        $alumniPath = base_path('data-baru-lld/Alumni Disabilitas UNPAM.xlsx');

        if (! file_exists($mhsPath) || ! file_exists($alumniPath)) {
            $this->command->error('File Excel tidak ditemukan pada direktori data-baru-lld!');
            return;
        }

        $service = new MasterDataImportService();
        $this->command->info('Memulai sinkronisasi master data dan alumni terbaru...');
        $result = $service->executeSync($mhsPath, $alumniPath);

        $this->command->info('=== HASIL SINKRONISASI MASTER DATA ===');
        $this->command->info("Total Mahasiswa di Database : {$result['total_mahasiswa']}");
        $this->command->info("Total Alumni (Lulus)       : {$result['total_alumni']}");
        $this->command->info("Total Akun User Dibuat      : {$result['total_users_created']}");
        $this->command->info("Proteksi Data Fredy Mhs     : ".($result['fredy_preserved'] ? 'AMAN (Tersimpan)' : 'TIDAK DITEMUKAN'));
        $this->command->info("Proteksi User Login Fredy   : ".($result['fredy_user_preserved'] ? 'AMAN (Tersimpan)' : 'TIDAK DITEMUKAN'));
    }
}
