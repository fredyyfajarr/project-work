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

    public function test_student_can_request_letter_with_multiple_lampiran(): void
    {
        Storage::fake('public');

        $mhs = Mahasiswa::create([
            'nim' => '231011400005',
            'nama' => 'Multi Lampiran Mahasiswa',
            'jurusan' => 'Teknik Informatika',
            'status' => 'aktif',
        ]);

        $user = User::create([
            'username' => '231011400005',
            'email' => 'mhs5@unpam.ac.id',
            'password' => bcrypt('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);
        $user->assignRole('mahasiswa');

        $file1 = UploadedFile::fake()->create('ktm.pdf', 200, 'application/pdf');
        $file2 = UploadedFile::fake()->create('krs.png', 150, 'image/png');

        $response = $this->actingAs($user)->post('/mahasiswa/surat', [
            'jenis_surat' => 'Surat Keterangan Aktif Mahasiswa Disabilitas',
            'keperluan' => 'Pengajuan Beasiswa Eksternal',
            'files_lampiran' => [$file1, $file2],
        ]);

        $response->assertRedirect();

        $surat = PermohonanSurat::where('idMahasiswa', $mhs->idMahasiswa)->first();
        $this->assertNotNull($surat);
        $this->assertIsArray($surat->lampiran_list);
        $this->assertCount(2, $surat->lampiran_list);
        foreach ($surat->lampiran_list as $path) {
            Storage::disk('public')->assertExists($path);
        }
    }

    public function test_student_can_upload_pas_foto_and_admin_can_verify_it(): void
    {
        Storage::fake('public');

        $mhs = Mahasiswa::create([
            'nim' => '231011400006',
            'nama' => 'Pas Foto Mahasiswa',
            'jurusan' => 'Sistem Informasi',
            'status' => 'aktif',
        ]);

        $user = User::create([
            'username' => '231011400006',
            'email' => 'mhs6@unpam.ac.id',
            'password' => bcrypt('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);
        $user->assignRole('mahasiswa');

        $admin = User::create([
            'username' => 'admin_foto',
            'email' => 'admin_foto@unpam.ac.id',
            'password' => bcrypt('admin123'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);
        $admin->assignRole('admin');

        // 1. Mahasiswa mengunggah pas foto formal
        $fotoFile = UploadedFile::fake()->image('pas_foto_almamater.jpg', 600, 800);
        $resUpload = $this->actingAs($user)->post('/mahasiswa/foto-profil', [
            'fotoProfil' => $fotoFile,
        ]);
        $resUpload->assertRedirect();

        $mhs->refresh();
        $this->assertEquals('pending', $mhs->fotoProfilStatus);
        $this->assertNotNull($mhs->fotoProfilPending);
        $this->assertNull($mhs->fotoProfil);
        Storage::disk('public')->assertExists($mhs->fotoProfilPending);

        // 2. Admin menyetujui pas foto
        $resApprove = $this->actingAs($admin)->post("/admin/mahasiswa/{$mhs->idMahasiswa}/verifikasi-foto", [
            'aksi' => 'setujui',
        ]);
        $resApprove->assertRedirect();

        $mhs->refresh();
        $this->assertEquals('approved', $mhs->fotoProfilStatus);
        $this->assertNotNull($mhs->fotoProfil);
        $this->assertNull($mhs->fotoProfilPending);
        Storage::disk('public')->assertExists($mhs->fotoProfil);

        // 3. Mahasiswa mengajukan foto baru lagi, lalu admin menolak dengan catatan
        $fotoBaru = UploadedFile::fake()->image('foto_kaos.jpg', 600, 800);
        $this->actingAs($user)->post('/mahasiswa/foto-profil', [
            'fotoProfil' => $fotoBaru,
        ]);
        $mhs->refresh();
        $this->assertEquals('pending', $mhs->fotoProfilStatus);

        $resReject = $this->actingAs($admin)->post("/admin/mahasiswa/{$mhs->idMahasiswa}/verifikasi-foto", [
            'aksi' => 'tolak',
            'catatan' => 'Foto tidak memakai jas almamater resmi UNPAM.',
        ]);
        $resReject->assertRedirect();

        $mhs->refresh();
        $this->assertEquals('rejected', $mhs->fotoProfilStatus);
        $this->assertNull($mhs->fotoProfilPending);
        $this->assertEquals('Foto tidak memakai jas almamater resmi UNPAM.', $mhs->fotoProfilCatatan);
    }
}
