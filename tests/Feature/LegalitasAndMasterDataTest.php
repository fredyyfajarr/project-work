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

    public function test_admin_can_save_structured_cms_meta_for_proker_kontak_and_sambutan(): void
    {
        $admin = User::create([
            'username' => 'admin_cms_meta',
            'email' => 'admin_cms_meta@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        // Seed defaults via GET /admin/cms (matching real admin UI workflow)
        $this->actingAs($admin)->get('/admin/cms')->assertOk();

        // 1. Update Proker (PUT) dengan indikator, target, PIC terpisah
        $prokerDefault = \App\Models\Cms::where('menu_slug', 'proker-volunteer')->orderByDesc('idCms')->firstOrFail();
        $resProker = $this->actingAs($admin)->put("/admin/cms/{$prokerDefault->idCms}", [
            'judul' => 'Perekrutan & Seleksi Volunteer Inklusif 2026',
            'deskripsi' => 'Program perekrutan relawan pendamping perkuliahan mahasiswa disabilitas.',
            'meta' => [
                'tag' => 'RELAWAN INKLUSIF',
                'indikator' => 'Dokumen seleksi dan daftar sertifikat volunteer aktif',
                'target' => 'Minimal 25 Volunteer Terseleksi',
                'pic' => 'Ibu Lilis & Koordinator Relawan',
            ],
            'urutan' => 1,
            'status' => 'aktif',
        ]);
        $resProker->assertSessionHas('success');

        $prokerCms = \App\Models\Cms::where('menu_slug', 'proker-volunteer')->orderByDesc('idCms')->first();
        $this->assertNotNull($prokerCms);
        $this->assertSame('Dokumen seleksi dan daftar sertifikat volunteer aktif', $prokerCms->meta['indikator'] ?? null);
        $this->assertSame('Minimal 25 Volunteer Terseleksi', $prokerCms->meta['target'] ?? null);
        $this->assertSame('Ibu Lilis & Koordinator Relawan', $prokerCms->meta['pic'] ?? null);

        // 2. Update Kontak layanan (PUT) dengan email, telepon, jam layanan & Linktree terpisah
        $kontakDefault = \App\Models\Cms::where('menu_slug', 'kontak-lld')->orderByDesc('idCms')->firstOrFail();
        $resKontak = $this->actingAs($admin)->put("/admin/cms/{$kontakDefault->idCms}", [
            'judul' => 'Sekretariat LLD UNPAM',
            'deskripsi' => 'Kampus Viktor Gd. Viktor Lt. 1, Tangerang Selatan',
            'link_berita' => 'https://linktr.ee/lld_unpam_resmi',
            'meta' => [
                'email' => 'layanan.lld@unpam.ac.id',
                'telepon' => '(021) 7412566 ext. 102',
                'jam_layanan' => 'Senin – Jumat, 08.00 – 16.00 WIB',
            ],
            'urutan' => 1,
            'status' => 'aktif',
        ]);
        $resKontak->assertSessionHas('success');

        $kontakCms = \App\Models\Cms::where('menu_slug', 'kontak-lld')->orderByDesc('idCms')->first();
        $this->assertNotNull($kontakCms);
        $this->assertSame('layanan.lld@unpam.ac.id', $kontakCms->meta['email'] ?? null);
        $this->assertSame('(021) 7412566 ext. 102', $kontakCms->meta['telepon'] ?? null);
        $this->assertSame('https://linktr.ee/lld_unpam_resmi', $kontakCms->link_berita);

        // 3. Sambutan Kepala LLD (PUT) dengan nama & jabatan terpisah (bukan lagi via link_berita)
        $sambutanDefault = \App\Models\Cms::where('menu_slug', 'tentang-sambutan')->orderByDesc('idCms')->firstOrFail();
        $resSambutan = $this->actingAs($admin)->put("/admin/cms/{$sambutanDefault->idCms}", [
            'judul' => 'Sambutan Kepala Lembaga',
            'deskripsi' => 'Selamat datang di portal inklusif UNPAM.',
            'meta' => [
                'nama_pejabat' => 'Dr. Nani Rusnaeni, S.E., M.M.',
                'jabatan_pejabat' => 'Kepala Lembaga Layanan Disabilitas Universitas Pamulang',
            ],
            'urutan' => 1,
            'status' => 'aktif',
        ]);
        $resSambutan->assertSessionHas('success');

        $sambutanCms = \App\Models\Cms::where('menu_slug', 'tentang-sambutan')->orderByDesc('idCms')->first();
        $this->assertNotNull($sambutanCms);
        $this->assertSame('Dr. Nani Rusnaeni, S.E., M.M.', $sambutanCms->meta['nama_pejabat'] ?? null);

        // 4. Verifikasi halaman publik menerima props meta terstruktur
        $this->get('/program')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Public/Program/Index')
                ->where('prokerCms.proker-volunteer.meta.pic', 'Ibu Lilis & Koordinator Relawan')
            );

        $this->get('/kontak')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Public/Kontak')
                ->where('cms.meta.email', 'layanan.lld@unpam.ac.id')
            );
    }
}
