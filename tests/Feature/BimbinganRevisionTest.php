<?php

namespace Tests\Feature;

use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Models\PencairanDana;
use App\Models\PermohonanSurat;
use App\Models\TemplateSurat;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BimbinganRevisionTest extends TestCase
{
    use RefreshDatabase;

    private function createAdmin(): User
    {
        return User::create([
            'username' => 'admin_revisi_'.uniqid(),
            'email' => 'admin_'.uniqid().'@test.com',
            'password' => bcrypt('password'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);
    }

    private function createStudent(string $nim, string $nama, string $jurusan = 'S1 Teknik Informatika'): array
    {
        $mhs = Mahasiswa::create([
            'nim' => $nim,
            'nama' => $nama,
            'jurusan' => $jurusan,
            'angkatan' => '2023/2024 Ganjil',
            'status' => 'aktif',
            'jalurMasuk' => 'Beasiswa Sasmita Jaya Group',
        ]);

        $user = User::create([
            'username' => $nim,
            'email' => $nim.'@student.test',
            'password' => bcrypt('password'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);

        return [$user, $mhs];
    }

    public function test_template_surat_supports_multiple_paper_sizes(): void
    {
        $admin = $this->createAdmin();

        $res = $this->actingAs($admin)->post('/admin/template-surat', [
            'nama_template' => 'Surat Keterangan Beasiswa Folio',
            'kode_surat' => 'SKBF',
            'perihal' => 'Keterangan Penerima Beasiswa',
            'pejabat_nama' => 'Dr. Nani Rusnaeni, S.E., M.M.',
            'pejabat_jabatan' => 'Kepala LLD UNPAM',
            'format_nomor' => '{nomor}/UNPAM/LLD-{kode}/{bulan}/{tahun}',
            'ukuran_kertas' => 'F4',
            'orientasi' => 'landscape',
            'status' => 'aktif',
        ]);
        $res->assertSessionHas('success');

        $this->assertDatabaseHas('template_surat', [
            'kode_surat' => 'SKBF',
            'ukuran_kertas' => 'F4',
            'orientasi' => 'landscape',
        ]);

        $tpl = TemplateSurat::where('kode_surat', 'SKBF')->firstOrFail();

        $this->actingAs($admin)->put("/admin/template-surat/{$tpl->id}", [
            'nama_template' => 'Surat Keterangan Beasiswa Legal',
            'kode_surat' => 'SKBF',
            'perihal' => 'Keterangan Penerima Beasiswa',
            'pejabat_nama' => 'Dr. Nani Rusnaeni, S.E., M.M.',
            'pejabat_jabatan' => 'Kepala LLD UNPAM',
            'format_nomor' => '{nomor}/UNPAM/LLD-{kode}/{bulan}/{tahun}',
            'ukuran_kertas' => 'Legal',
            'orientasi' => 'portrait',
            'status' => 'aktif',
        ])->assertSessionHas('success');

        $this->assertSame('Legal', $tpl->fresh()->ukuran_kertas);
    }

    public function test_kelola_luaran_accepts_custom_lainnya_category(): void
    {
        $admin = $this->createAdmin();
        [$user, $mhs] = $this->createStudent('231011400901', 'Budi Santoso');

        $this->actingAs($user)->post('/mahasiswa/luaran', [
            'judul' => 'Pelatihan Desain Aksesibel BNSP',
            'jenisLuaran' => 'Sertifikasi Kompetensi BNSP',
            'tingkat' => 'Nasional',
            'tahun' => '2025/2026 Ganjil',
            'deskripsi' => 'Kategori diisi mandiri oleh mahasiswa.',
        ])->assertSessionHas('success');

        $this->assertDatabaseHas('luaran', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'jenisLuaran' => 'Sertifikasi Kompetensi BNSP',
        ]);

        $this->actingAs($admin)->get('/admin/luaran')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/Luaran/Index')
                ->where('kategoriList', fn ($list) => collect($list)->contains('Sertifikasi Kompetensi BNSP'))
            );
    }

    public function test_pemantauan_akademik_tracks_sempro_ta_and_rekap(): void
    {
        $admin = $this->createAdmin();
        [, $mhs1] = $this->createStudent('231011400902', 'Andi Pratama', 'S1 Teknik Informatika');
        [, $mhs2] = $this->createStudent('231011400903', 'Siti Rahma', 'S1 Hukum');

        MilestoneAkademik::create([
            'idMahasiswa' => $mhs1->idMahasiswa,
            'jenis' => 'sempro',
            'status' => 'selesai',
            'tanggal_daftar' => '2026-01-10',
            'tanggal_pelaksanaan' => '2026-01-25',
        ]);

        $this->actingAs($admin)->get('/admin/pemantauan-akademik')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/PemantauanAkademik/Index')
                ->where('rekap.totalMahasiswa', 2)
                ->where('rekap.sudahSempro', 1)
                ->where('rekap.belumSempro', 1)
                ->where('rekap.belumTa', 2)
            );

        // Admin quick-update progres TA mahasiswa 1
        $this->actingAs($admin)->post("/admin/pemantauan-akademik/{$mhs1->idMahasiswa}/progres", [
            'jenis' => 'sidang_skripsi',
            'status' => 'selesai',
            'tanggal_pelaksanaan' => '2026-05-12',
            'catatan_admin' => 'Lulus sidang tugas akhir dengan JBI.',
        ])->assertSessionHas('success');

        $this->assertDatabaseHas('milestone_akademik', [
            'idMahasiswa' => $mhs1->idMahasiswa,
            'jenis' => 'sidang_skripsi',
            'status' => 'selesai',
        ]);

        $this->actingAs($admin)->get('/admin/pemantauan-akademik/export')
            ->assertOk();
    }

    public function test_permohonan_surat_with_nominal_dana_validation_and_bukti_penyerahan(): void
    {
        Storage::fake('public');

        $admin = $this->createAdmin();
        [$user, $mhs] = $this->createStudent('231011400904', 'Dina Lestari');

        $this->actingAs($user)->post('/mahasiswa/surat', [
            'jenis_surat' => 'Surat Pengantar Pelatihan',
            'tanggal_pengajuan' => '2026-12-01',
            'keperluan' => 'Mengikuti pelatihan bahasa isyarat nasional',
            'mengajukan_dana' => true,
            'nominal_diajukan' => 750000,
            'keterangan_dana' => 'Biaya registrasi pelatihan & akomodasi',
        ])->assertSessionHas('success');

        $surat = PermohonanSurat::where('idMahasiswa', $mhs->idMahasiswa)->firstOrFail();
        $this->assertTrue($surat->mengajukan_dana);
        $this->assertSame(750000, $surat->nominal_diajukan);
        $this->assertSame('menunggu_validasi', $surat->status_dana);

        $buktiFile = UploadedFile::fake()->image('kuitansi_serah_terima.jpg');

        $this->actingAs($admin)->post("/admin/permohonan-surat/{$surat->id}/status", [
            'status' => 'selesai',
            'catatan_admin' => 'Surat diterbitkan dan dana disetujui.',
            'status_dana' => 'disetujui',
            'nominal_disetujui' => 600000,
            'tanggal_penyerahan_uang' => '2026-12-03',
            'bukti_penyerahan_uang' => $buktiFile,
            'catatan_dana_admin' => 'Diserahkan tunai di ruang LLD.',
        ])->assertSessionHas('success');

        $surat->refresh();
        $this->assertSame('disetujui', $surat->status_dana);
        $this->assertSame(600000, $surat->nominal_disetujui);
        $this->assertNotNull($surat->bukti_penyerahan_uang);
        Storage::disk('public')->assertExists($surat->bukti_penyerahan_uang);

        // Otomatis masuk ke laporan pencairan dana
        $this->assertDatabaseHas('pencairan_dana', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'idPermohonanSurat' => $surat->id,
            'nominal' => 600000,
            'status_verifikasi' => 'terverifikasi',
        ]);

        // Cek dari sisi mahasiswa
        $this->actingAs($user)->get('/mahasiswa/surat')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Mahasiswa/Surat')
                ->where('suratList.0.nominal_disetujui', 600000)
                ->where('suratList.0.status_dana', 'disetujui')
            );
    }

    public function test_pencairan_beasiswa_dan_pelatihan_with_foto_bukti_and_admin_report(): void
    {
        Storage::fake('public');

        $admin = $this->createAdmin();
        [$user, $mhs] = $this->createStudent('231011400905', 'Rama Wijaya');

        // 1. Mahasiswa mencatat penerimaan Dana Pelatihan + upload foto bukti
        $fotoPelatihan = UploadedFile::fake()->image('bukti_transfer_pelatihan.png');
        $this->actingAs($user)->post('/mahasiswa/pencairan-dana', [
            'kategori_dana' => 'Dana Pelatihan',
            'nama_program' => 'Workshop Juru Bahasa Isyarat UNPAM',
            'periode' => '2026/2027 Ganjil',
            'tanggal_terima' => '2026-12-02',
            'nominal' => 500000,
            'metode_pencairan' => 'Transfer Bank',
            'foto_bukti' => $fotoPelatihan,
            'catatan' => 'Sudah masuk ke rekening BRI',
        ])->assertSessionHas('success');

        $record = PencairanDana::where('idMahasiswa', $mhs->idMahasiswa)->firstOrFail();
        $this->assertSame('menunggu_verifikasi', $record->status_verifikasi);
        Storage::disk('public')->assertExists($record->foto_bukti);

        // 2. Admin memverifikasi catatan mahasiswa
        $this->actingAs($admin)->post("/admin/laporan-pencairan-uang/{$record->id}/verifikasi", [
            'status_verifikasi' => 'terverifikasi',
            'nominal' => 500000,
            'tanggal_terima' => '2026-12-02',
        ])->assertSessionHas('success');

        // 3. Admin mencatat pencairan Beasiswa secara langsung
        $fotoBeasiswa = UploadedFile::fake()->image('bukti_beasiswa.jpg');
        $this->actingAs($admin)->post('/admin/laporan-pencairan-uang', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'kategori_dana' => 'Beasiswa',
            'nama_program' => 'Beasiswa Sasmita Jaya Group Tahap 1',
            'periode' => '2026/2027 Ganjil',
            'tanggal_terima' => '2026-12-04',
            'nominal' => 2500000,
            'metode_pencairan' => 'Transfer Bank',
            'foto_bukti' => $fotoBeasiswa,
        ])->assertSessionHas('success');

        // 4. Verifikasi halaman Laporan Pencairan Uang khusus Admin + CSV & PDF export
        $this->actingAs($admin)->get('/admin/laporan-pencairan-uang')
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('Admin/LaporanPencairan/Index')
                ->where('stats.totalBeasiswa', 2500000)
                ->where('stats.totalPelatihan', 500000)
                ->where('stats.totalNominal', 3000000)
            );

        $this->actingAs($admin)->get('/admin/laporan-pencairan-uang/export')->assertOk();
        $this->actingAs($admin)->get('/admin/laporan-pencairan-uang/pdf')->assertOk();
    }
}
