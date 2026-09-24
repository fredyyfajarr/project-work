<?php

namespace Tests\Feature;

use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Models\PermohonanSurat;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class MilestoneAndSuratTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Role::firstOrCreate(['name' => 'admin', 'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'mahasiswa', 'guard_name' => 'web']);
        Role::firstOrCreate(['name' => 'alumni', 'guard_name' => 'web']);
    }

    public function test_student_can_submit_academic_milestone(): void
    {
        $mhs = Mahasiswa::create([
            'nim' => '231011400001',
            'nama' => 'Test Mahasiswa',
            'jurusan' => 'Teknik Informatika',
            'status' => 'aktif',
        ]);

        $user = User::create([
            'username' => '231011400001',
            'email' => 'mhs@unpam.ac.id',
            'password' => bcrypt('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);
        $user->assignRole('mahasiswa');

        $response = $this->actingAs($user)->post('/mahasiswa/milestone', [
            'jenis' => 'sempro',
            'tanggal_daftar' => '2026-09-24',
            'catatan' => 'Judul Skripsi Sistem Rekomendasi',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('milestone_akademik', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'jenis' => 'sempro',
            'status' => 'terdaftar',
        ]);
    }

    public function test_student_can_request_letter_to_lld(): void
    {
        $mhs = Mahasiswa::create([
            'nim' => '231011400002',
            'nama' => 'Test Mahasiswa 2',
            'jurusan' => 'Manajemen',
            'status' => 'aktif',
        ]);

        $user = User::create([
            'username' => '231011400002',
            'email' => 'mhs2@unpam.ac.id',
            'password' => bcrypt('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);
        $user->assignRole('mahasiswa');

        $response = $this->actingAs($user)->post('/mahasiswa/surat', [
            'jenis_surat' => 'Surat Rekomendasi Beasiswa',
            'keperluan' => 'Pencairan beasiswa semester ganjil',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('permohonan_surat', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'jenis_surat' => 'Surat Rekomendasi Beasiswa',
            'status' => 'diajukan',
        ]);
    }

    public function test_student_can_update_toefl_and_upload_id_card(): void
    {
        Storage::fake('public');

        $mhs = Mahasiswa::create([
            'nim' => '231011400003',
            'nama' => 'Test Mahasiswa 3',
            'jurusan' => 'Hukum',
            'status' => 'aktif',
        ]);

        $user = User::create([
            'username' => '231011400003',
            'email' => 'mhs3@unpam.ac.id',
            'password' => bcrypt('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);
        $user->assignRole('mahasiswa');

        // Update TOEFL
        $toeflRes = $this->actingAs($user)->post('/mahasiswa/toefl', [
            'skorToefl' => 475,
            'tanggalToefl' => '2026-08-15',
        ]);
        $toeflRes->assertRedirect();
        $this->assertDatabaseHas('mahasiswa', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'skorToefl' => 475,
        ]);

        // Upload ID Card
        $docRes = $this->actingAs($user)->post('/mahasiswa/dokumen', [
            'fileIdCard' => UploadedFile::fake()->create('id_card.png', 100, 'image/png'),
        ]);
        $docRes->assertRedirect();

        $mhs->refresh();
        $this->assertNotNull($mhs->fileIdCard);
        Storage::disk('public')->assertExists($mhs->fileIdCard);
    }

    public function test_admin_can_update_milestone_and_letter_status(): void
    {
        $mhs = Mahasiswa::create([
            'nim' => '231011400004',
            'nama' => 'Test Mahasiswa 4',
            'jurusan' => 'Teknik Elektro',
            'status' => 'aktif',
        ]);

        $admin = User::create([
            'username' => 'admin_test',
            'email' => 'admin@unpam.ac.id',
            'password' => bcrypt('admin123'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);
        $admin->assignRole('admin');

        $milestone = MilestoneAkademik::create([
            'idMahasiswa' => $mhs->idMahasiswa,
            'jenis' => 'sidang_skripsi',
            'status' => 'terdaftar',
        ]);

        $surat = PermohonanSurat::create([
            'idMahasiswa' => $mhs->idMahasiswa,
            'jenis_surat' => 'Surat Pengantar',
            'keperluan' => 'Daftar Sidang',
            'status' => 'diajukan',
        ]);

        // Admin updates milestone
        $resM = $this->actingAs($admin)->post("/admin/milestone/{$milestone->id}/status", [
            'status' => 'diproses',
            'tanggal_pelaksanaan' => '2026-10-10',
            'catatan_admin' => 'Jadwal sidang ruangan 401',
        ]);
        $resM->assertRedirect();
        $this->assertDatabaseHas('milestone_akademik', [
            'id' => $milestone->id,
            'status' => 'diproses',
            'catatan_admin' => 'Jadwal sidang ruangan 401',
        ]);

        // Admin updates surat
        $resS = $this->actingAs($admin)->post("/admin/permohonan-surat/{$surat->id}/status", [
            'status' => 'selesai',
            'catatan_admin' => 'Nomor Surat: 042/LLD-UNPAM/IX/2026',
        ]);
        $resS->assertRedirect();
        $this->assertDatabaseHas('permohonan_surat', [
            'id' => $surat->id,
            'status' => 'selesai',
            'catatan_admin' => 'Nomor Surat: 042/LLD-UNPAM/IX/2026',
        ]);
    }
}
