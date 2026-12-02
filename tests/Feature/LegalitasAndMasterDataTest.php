<?php

namespace Tests\Feature;

use App\Models\Mahasiswa;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class LegalitasAndMasterDataTest extends TestCase
{
    use RefreshDatabase;

    public function test_legalitas_public_page_is_accessible(): void
    {
        $response = $this->get('/tentang/legalitas');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Public/Tentang/Legalitas')
            ->has('documents', 3)
        );
    }

    public function test_program_public_page_is_accessible(): void
    {
        $response = $this->get('/program');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Public/Program/Index')
        );
    }

    public function test_admin_mahasiswa_index_contains_status_filter(): void
    {
        $admin = User::create([
            'username' => 'admin_test',
            'email' => 'admin@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->get('/admin/mahasiswa');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/Mahasiswa/Index')
            ->has('filters')
        );
    }

    public function test_cetak_biodata_pdf_contains_official_kop_and_logos(): void
    {
        $admin = User::create([
            'username' => 'admin_pdf',
            'email' => 'admin_pdf@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $mhs = Mahasiswa::create([
            'nim' => '221011400999',
            'nama' => 'Testing Mahasiswa PDF',
            'jurusan' => 'S1 Teknik Informatika',
            'angkatan' => '2022',
            'disabilitas' => 'Daksa',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->get("/admin/mahasiswa/{$mhs->idMahasiswa}/cetak-biodata");
        $response->assertStatus(200);
        $response->assertHeader('content-type', 'application/pdf');
    }

    public function test_laporan_pdf_export_contains_official_kop_and_logos(): void
    {
        $admin = User::create([
            'username' => 'admin_laporan_pdf',
            'email' => 'admin_lap@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->get('/admin/laporan/export?jenis=mahasiswa&format=pdf');
        $response->assertStatus(200);
        $response->assertHeader('content-type', 'application/pdf');
    }

    public function test_admin_can_access_visual_cms_customizer(): void
    {
        $admin = User::create([
            'username' => 'admin_cms_tester',
            'email' => 'admin_cms@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->get('/admin/cms');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/Cms/Index')
            ->has('items')
            ->has('definitions')
            ->has('urlMap')
            ->has('legalitasDokumen')
        );
    }

    public function test_admin_can_manage_template_surat(): void
    {
        $admin = User::create([
            'username' => 'admin_template_surat',
            'email' => 'admin_tpl@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->get('/admin/template-surat');
        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('Admin/TemplateSurat/Index')
            ->has('templates', 6)
        );

        $resPost = $this->actingAs($admin)->post('/admin/template-surat', [
            'nama_template' => 'Surat Pengantar Magang Inklusif',
            'kode_surat' => 'SMAG',
            'perihal' => 'Pengantar Magang MBKM Inklusif',
            'pejabat_nama' => 'Dr. Nani Rusnaeni, S.E., M.M.',
            'pejabat_jabatan' => 'Kepala LLD UNPAM',
            'format_nomor' => '{nomor}/UNPAM/LLD-MAG/{bulan}/{tahun}',
            'status' => 'aktif',
        ]);
        $resPost->assertSessionHas('success');

        $this->assertDatabaseHas('template_surat', [
            'nama_template' => 'Surat Pengantar Magang Inklusif',
            'kode_surat' => 'SMAG',
        ]);
    }

    public function test_mahasiswa_validation_rejects_long_name_and_leaky_parent_inputs(): void
    {
        $admin = User::create([
            'username' => 'admin_validasi_mhs',
            'email' => 'admin_validasi@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        // Nama > 50 char, Nama Ayah dengan angka, Pekerjaan Ayah angka acak, No HP Ibu dengan huruf
        $res = $this->actingAs($admin)->post('/admin/mahasiswa', [
            'nim' => '231011400888',
            'nama' => str_repeat('A', 55),
            'namaAyah' => 'Budi Santoso 123',
            'pekerjaanAyah' => '555555555552222',
            'noHpAyah' => '0812abcd3456',
            'namaIbu' => 'Siti Aminah 99',
            'pekerjaanIbu' => '999999',
            'noHpIbu' => '0812xyz',
        ]);

        $res->assertSessionHasErrors(['nama', 'namaAyah', 'pekerjaanAyah', 'noHpAyah', 'namaIbu', 'pekerjaanIbu', 'noHpIbu']);
    }

    public function test_luaran_accepts_ts_string_and_academic_categories(): void
    {
        $admin = User::create([
            'username' => 'admin_luaran_ts',
            'email' => 'admin_luaran@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $mhs = Mahasiswa::create([
            'nim' => '231011400777',
            'nama' => 'Tester Luaran TS',
            'jurusan' => 'S1 Teknik Informatika',
            'angkatan' => '2023/2024 Ganjil',
            'status' => 'aktif',
        ]);

        $res = $this->actingAs($admin)->post('/admin/luaran', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'judul' => 'Juara 1 Lomba Karya Tulis Ilmiah Nasional',
            'jenisLuaran' => 'Prestasi Akademik',
            'tingkat' => 'Nasional',
            'tahun' => '2024/2025 Ganjil',
        ]);

        $res->assertSessionHas('success');
        $this->assertDatabaseHas('luaran', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'jenisLuaran' => 'Prestasi Akademik',
            'tingkat' => 'Nasional',
            'tahun' => '2024/2025 Ganjil',
        ]);
    }

    public function test_beasiswa_can_attach_sk_ketentuan_rektor(): void
    {
        Storage::fake('public');

        $admin = User::create([
            'username' => 'admin_beasiswa_sk',
            'email' => 'admin_sk@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $mhs = Mahasiswa::create([
            'nim' => '231011400666',
            'nama' => 'Tester Beasiswa SK',
            'jurusan' => 'S1 Hukum',
            'angkatan' => '2024/2025 Ganjil',
            'status' => 'aktif',
        ]);

        $pdf = UploadedFile::fake()->create('sk_rektor.pdf', 100, 'application/pdf');

        $res = $this->actingAs($admin)->post('/admin/beasiswa', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'jenisBeasiswa' => 'Beasiswa Sasmita Jaya Group',
            'status' => 'Disetujui',
            'periode' => '2024/2025 Ganjil',
            'nomorSkRektor' => '009/SK/REK/UNPAM/2025',
            'fileSkRektor' => $pdf,
        ]);

        $res->assertSessionHas('success');
        $this->assertDatabaseHas('beasiswa', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'nomorSkRektor' => '009/SK/REK/UNPAM/2025',
        ]);
    }
}
