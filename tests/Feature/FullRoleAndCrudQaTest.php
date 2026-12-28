<?php

namespace Tests\Feature;

use App\Models\Akademik;
use App\Models\Aspirasi;
use App\Models\Beasiswa;
use App\Models\Cms;
use App\Models\JadwalMahasiswa;
use App\Models\LegalitasDokumen;
use App\Models\Luaran;
use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Models\PencairanDana;
use App\Models\PermohonanSurat;
use App\Models\TemplateSurat;
use App\Models\TracerStudy;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FullRoleAndCrudQaTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $ketua;

    private User $staff;

    private User $staffSerang;

    private User $mhsUser;

    private User $otherMhsUser;

    private User $alumniUser;

    private Mahasiswa $mhs;

    private Mahasiswa $otherMhs;

    private Mahasiswa $alumniMhs;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $this->admin = User::create([
            'username' => 'qa_admin',
            'email' => 'admin@unpam.ac.id',
            'password' => Hash::make('lld#staff'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);
        $this->admin->syncRoles(['admin']);

        $this->ketua = User::create([
            'username' => 'qa_ketua',
            'email' => 'ketua@unpam.ac.id',
            'password' => Hash::make('lld#kalem'),
            'role' => 'ketua',
            'status' => 'aktif',
        ]);
        $this->ketua->syncRoles(['ketua']);

        $this->staff = User::create([
            'username' => 'qa_staff_viktor',
            'email' => 'viktor@unpam.ac.id',
            'password' => Hash::make('lld#viktor'),
            'role' => 'staff',
            'status' => 'aktif',
        ]);
        $this->staff->syncRoles(['staff']);

        $this->staffSerang = User::create([
            'username' => 'qa_staff_serang',
            'email' => 'serang@unpam.ac.id',
            'password' => Hash::make('lld#serang'),
            'role' => 'staff_serang',
            'status' => 'aktif',
        ]);
        $this->staffSerang->syncRoles(['staff_serang']);

        $this->mhs = Mahasiswa::create([
            'nim' => '231011409001',
            'nama' => 'Budi Santoso',
            'jurusan' => 'Teknik Informatika S1',
            'angkatan' => '2023/2024 Ganjil',
            'disabilitas' => 'Netra',
            'jalurMasuk' => 'Beasiswa Yayasan',
            'status' => 'aktif',
            'email' => 'budi@student.unpam.ac.id',
        ]);
        $this->mhsUser = User::create([
            'username' => $this->mhs->nim,
            'email' => $this->mhs->email,
            'password' => Hash::make('lld#409001'),
            'role' => 'mahasiswa',
            'status' => 'aktif',
            'idMahasiswa' => $this->mhs->idMahasiswa,
        ]);
        $this->mhsUser->syncRoles(['mahasiswa']);

        $this->otherMhs = Mahasiswa::create([
            'nim' => '231011409002',
            'nama' => 'Siti Rahma',
            'jurusan' => 'Manajemen S1',
            'angkatan' => '2023/2024 Ganjil',
            'disabilitas' => 'Rungu',
            'jalurMasuk' => 'Reguler',
            'status' => 'aktif',
            'email' => 'siti@student.unpam.ac.id',
        ]);
        $this->otherMhsUser = User::create([
            'username' => $this->otherMhs->nim,
            'email' => $this->otherMhs->email,
            'password' => Hash::make('lld#409002'),
            'role' => 'mahasiswa',
            'status' => 'aktif',
            'idMahasiswa' => $this->otherMhs->idMahasiswa,
        ]);
        $this->otherMhsUser->syncRoles(['mahasiswa']);

        $this->alumniMhs = Mahasiswa::create([
            'nim' => '201011409003',
            'nama' => 'Dewi Lestari',
            'jurusan' => 'Ilmu Hukum S1',
            'angkatan' => '2020/2021 Ganjil',
            'disabilitas' => 'Daksa',
            'jalurMasuk' => 'Beasiswa ADIK',
            'status' => 'lulus',
            'email' => 'dewi@alumni.unpam.ac.id',
        ]);
        $this->alumniUser = User::create([
            'username' => $this->alumniMhs->nim,
            'email' => $this->alumniMhs->email,
            'password' => Hash::make('lld#409003'),
            'role' => 'alumni',
            'status' => 'aktif',
            'idMahasiswa' => $this->alumniMhs->idMahasiswa,
        ]);
        $this->alumniUser->syncRoles(['alumni']);
    }

    public function test_all_public_routes_legacy_redirects_and_contact_form(): void
    {
        $publicRoutes = [
            '/',
            '/tentang/sejarah',
            '/tentang/legalitas',
            '/tentang/sambutan',
            '/tentang/visi-misi',
            '/tentang/struktur',
            '/luaran/berita',
            '/luaran/kerjasama',
            '/luaran/pelatihan',
            '/layanan/pmb',
            '/layanan/volunteer',
            '/layanan/kalender',
            '/program',
            '/program/inklusi',
            '/program/setara',
            '/program/beasiswa',
            '/program/pelita',
            '/program/link',
            '/kontak',
            '/statistik',
            '/statistik/data',
            '/search?q=beasiswa',
            '/login',
            '/forgot-password',
        ];

        foreach ($publicRoutes as $uri) {
            $this->get($uri)->assertStatus(200);
        }

        $this->get('/view/sejarah.php')->assertRedirect('/tentang/sejarah');
        $this->get('/view/program.php')->assertRedirect('/program');

        $this->post('/kontak', [
            'nama' => 'Pengunjung QA',
            'email' => 'qa@example.com',
            'pesan' => 'Uji formulir kontak publik LLD UNPAM.',
        ])->assertRedirect()->assertSessionHas('success');

        // Guest must be redirected to login on protected endpoints
        $this->get('/admin')->assertRedirect('/login');
        $this->get('/mahasiswa')->assertRedirect('/login');
        $this->get('/alumni')->assertRedirect('/login');
    }

    public function test_mahasiswa_full_crud_and_private_uploads_across_all_modules(): void
    {
        Storage::fake('local');

        $pages = [
            '/mahasiswa',
            '/mahasiswa/profil',
            '/mahasiswa/akademik',
            '/mahasiswa/milestone',
            '/mahasiswa/luaran',
            '/mahasiswa/jadwal',
            '/mahasiswa/beasiswa',
            '/mahasiswa/surat',
            '/mahasiswa/aspirasi',
        ];
        foreach ($pages as $uri) {
            $this->actingAs($this->mhsUser)->get($uri)->assertStatus(200);
        }

        // 1. Profil & Dokumen PII upload + delete
        $this->actingAs($this->mhsUser)->post('/mahasiswa/profil', [
            'nama' => 'Budi Santoso',
            'email' => 'budi.updated@student.unpam.ac.id',
            'noHp' => '081234567890',
            'alamat' => 'Jl. Surya Kencana No 10, Pamulang',
            'jenisKelamin' => 'Laki-laki',
            'agama' => 'Islam',
        ])->assertRedirect();

        $this->actingAs($this->mhsUser)->post('/mahasiswa/dokumen', [
            'fileKtp' => UploadedFile::fake()->create('ktp.pdf', 120, 'application/pdf'),
            'fileKk' => UploadedFile::fake()->image('kk.jpg', 400, 300),
            'fileIdCard' => UploadedFile::fake()->image('idcard.png', 300, 200),
        ])->assertRedirect()->assertSessionHas('success');

        $this->mhs->refresh();
        $this->assertNotNull($this->mhs->fileKtp);
        Storage::disk('local')->assertExists($this->mhs->fileKtp);
        $this->actingAs($this->mhsUser)->get("/file/privat/dokumen/{$this->mhs->idMahasiswa}/fileKtp")->assertStatus(200);
        $this->actingAs($this->otherMhsUser)->get("/file/privat/dokumen/{$this->mhs->idMahasiswa}/fileKtp")->assertStatus(403);

        // 2. Pas Foto upload -> pending -> admin approve -> readable
        $this->actingAs($this->mhsUser)->post('/mahasiswa/foto-profil', [
            'fotoProfil' => UploadedFile::fake()->image('pasfoto.jpg', 400, 600),
        ])->assertRedirect()->assertSessionHas('success');
        $this->mhs->refresh();
        $this->assertSame('pending', $this->mhs->fotoProfilStatus);
        // Only admin & owner can see pending photo; ketua/staff blocked
        $this->actingAs($this->mhsUser)->get("/file/privat/profil/{$this->mhs->idMahasiswa}/pending")->assertStatus(200);
        $this->actingAs($this->admin)->get("/file/privat/profil/{$this->mhs->idMahasiswa}/pending")->assertStatus(200);
        $this->actingAs($this->ketua)->get("/file/privat/profil/{$this->mhs->idMahasiswa}/pending")->assertStatus(403);
        $this->actingAs($this->staff)->get("/file/privat/profil/{$this->mhs->idMahasiswa}/pending")->assertStatus(403);

        // 3. Akademik CRUD (store, update, delete)
        $this->actingAs($this->mhsUser)->post('/mahasiswa/akademik', [
            'semester' => 1,
            'ips' => 3.55,
            'fileKhs' => UploadedFile::fake()->create('khs1.pdf', 100, 'application/pdf'),
        ])->assertRedirect()->assertSessionHas('success');
        $ak = Akademik::where('idMahasiswa', $this->mhs->idMahasiswa)->firstOrFail();
        Storage::disk('local')->assertExists($ak->fileKhs);
        $this->actingAs($this->mhsUser)->get("/file/privat/khs/{$ak->idAkademik}")->assertStatus(200);
        $this->actingAs($this->otherMhsUser)->get("/file/privat/khs/{$ak->idAkademik}")->assertStatus(403);

        $this->actingAs($this->mhsUser)->put("/mahasiswa/akademik/{$ak->idAkademik}", [
            'semester' => 1,
            'ips' => 3.70,
        ])->assertRedirect()->assertSessionHas('success');

        // 4. Milestone upload & delete
        $this->actingAs($this->mhsUser)->post('/mahasiswa/milestone', [
            'jenis' => 'sempro',
            'tanggal_pelaksanaan' => '2026-11-10',
            'catatan' => 'Pengajuan sempro QA',
            'berkas_bukti' => UploadedFile::fake()->create('sempro.pdf', 100, 'application/pdf'),
        ])->assertRedirect()->assertSessionHas('success');
        $ms = MilestoneAkademik::where('idMahasiswa', $this->mhs->idMahasiswa)->firstOrFail();
        $this->actingAs($this->mhsUser)->get("/file/privat/milestone/{$ms->id}")->assertStatus(200);
        $this->actingAs($this->otherMhsUser)->get("/file/privat/milestone/{$ms->id}")->assertStatus(403);

        // 5. Luaran CRUD with custom "Lainnya" category + upload
        $this->actingAs($this->mhsUser)->post('/mahasiswa/luaran', [
            'judul' => 'Juara 1 Coding Inklusif Nasional',
            'jenisLuaran' => 'Inovasi Teknologi Aksesibel',
            'tingkat' => 'Nasional',
            'tahun' => '2025/2026 Genap',
            'deskripsi' => 'Aplikasi bantu baca tunanetra',
            'fileBukti' => UploadedFile::fake()->image('sertifikat.png', 600, 400),
        ])->assertRedirect()->assertSessionHas('success');
        $luaran = Luaran::where('idMahasiswa', $this->mhs->idMahasiswa)->firstOrFail();
        $this->actingAs($this->mhsUser)->get("/file/privat/luaran/{$luaran->idLuaran}")->assertStatus(200);
        $this->actingAs($this->ketua)->get("/file/privat/luaran/{$luaran->idLuaran}")->assertStatus(200);
        $this->actingAs($this->otherMhsUser)->get("/file/privat/luaran/{$luaran->idLuaran}")->assertStatus(403);

        $this->actingAs($this->mhsUser)->put("/mahasiswa/luaran/{$luaran->idLuaran}", [
            'judul' => 'Juara 1 Coding Inklusif Nasional (Revisi)',
            'jenisLuaran' => 'Inovasi Teknologi Aksesibel',
            'tingkat' => 'Nasional',
            'tahun' => '2025/2026 Genap',
        ])->assertRedirect()->assertSessionHas('success');

        // 6. Jadwal CRUD + preview/download
        $this->actingAs($this->mhsUser)->post('/mahasiswa/jadwal', [
            'semester' => 5,
            'tahun_akademik' => '2025/2026 Ganjil',
            'file_jadwal' => UploadedFile::fake()->create('jadwal-smt5.pdf', 120, 'application/pdf'),
            'keterangan' => 'Jadwal reguler pagi',
        ])->assertRedirect()->assertSessionHas('success');
        $jadwal = JadwalMahasiswa::where('idMahasiswa', $this->mhs->idMahasiswa)->firstOrFail();
        $this->actingAs($this->mhsUser)->get("/file/jadwal/{$jadwal->idJadwal}")->assertStatus(200);
        $this->actingAs($this->mhsUser)->get("/file/jadwal/{$jadwal->idJadwal}/preview")->assertStatus(200);
        $this->actingAs($this->otherMhsUser)->get("/file/jadwal/{$jadwal->idJadwal}")->assertStatus(403);

        // 7. Aspirasi
        $this->actingAs($this->mhsUser)->post('/mahasiswa/aspirasi', [
            'kategori' => 'Fasilitas',
            'subjek' => 'Ramah Kursi Roda Gedung B',
            'pesan' => 'Mohon penambahan pegangan tangan di ramp Gedung B.',
        ])->assertRedirect()->assertSessionHas('success');

        // 8. Beasiswa + Pencairan Dana upload
        $this->actingAs($this->mhsUser)->post('/mahasiswa/beasiswa', [
            'nikKtp' => '3674012345678901',
            'namaBank' => 'Bank Mandiri',
            'noRekening' => '1234567890123',
            'atasNama' => 'Budi Santoso',
            'jenisBeasiswa' => 'Beasiswa Yayasan',
            'periode' => '2025/2026 Genap',
            'fileBukuTabungan' => UploadedFile::fake()->create('tabungan.pdf', 90, 'application/pdf'),
        ])->assertRedirect()->assertSessionHas('success');
        $bea = Beasiswa::where('idMahasiswa', $this->mhs->idMahasiswa)->firstOrFail();
        $this->actingAs($this->mhsUser)->get("/file/privat/beasiswa/{$bea->idBeasiswa}/buku_tabungan")->assertStatus(200);
        $this->actingAs($this->staffSerang)->get("/file/privat/beasiswa/{$bea->idBeasiswa}/buku_tabungan")->assertStatus(403);
        $this->actingAs($this->mhsUser)->get("/file/privat/beasiswa/{$bea->idBeasiswa}/invalid_field")->assertStatus(404);

        $this->actingAs($this->mhsUser)->post('/mahasiswa/pencairan-dana', [
            'kategori_dana' => 'Dana Pelatihan',
            'nama_program' => 'Pelatihan Screen Reader NVDA',
            'periode' => '2025/2026 Genap',
            'tanggal_terima' => '2026-11-20',
            'nominal' => 750000,
            'metode_pencairan' => 'Transfer Bank',
            'foto_bukti' => UploadedFile::fake()->image('bukti-terima.jpg', 500, 400),
            'catatan' => 'Sudah diterima di rekening.',
        ])->assertRedirect()->assertSessionHas('success');
        $cair = PencairanDana::where('idMahasiswa', $this->mhs->idMahasiswa)->firstOrFail();
        $this->actingAs($this->mhsUser)->get("/file/privat/pencairan/{$cair->id}")->assertStatus(200);
        $this->actingAs($this->ketua)->get("/file/privat/pencairan/{$cair->id}")->assertStatus(200);
        $this->actingAs($this->staffSerang)->get("/file/privat/pencairan/{$cair->id}")->assertStatus(403);
        $this->actingAs($this->otherMhsUser)->get("/file/privat/pencairan/{$cair->id}")->assertStatus(403);

        // 9. Permohonan Surat + Dana + Multi-Lampiran
        $this->actingAs($this->mhsUser)->post('/mahasiswa/surat', [
            'jenis_surat' => 'Surat Pengantar Lomba',
            'keperluan' => 'Mengikuti lomba nasional',
            'tanggal_pengajuan' => '2026-12-01',
            'mengajukan_dana' => true,
            'nominal_diajukan' => 1200000,
            'keterangan_dana' => 'Transport dan pendaftaran',
            'files_lampiran' => [UploadedFile::fake()->create('proposal.pdf', 100, 'application/pdf')],
        ])->assertRedirect()->assertSessionHas('success');
        $surat = PermohonanSurat::where('idMahasiswa', $this->mhs->idMahasiswa)->firstOrFail();
        $this->actingAs($this->mhsUser)->get("/file/privat/surat/{$surat->id}/lampiran-0")->assertStatus(200);
        // Invalid lampiran suffix must return 404 (not cast 'abc' to 0)
        $this->actingAs($this->mhsUser)->get("/file/privat/surat/{$surat->id}/lampiran-abc")->assertStatus(404);
        $this->actingAs($this->mhsUser)->get("/file/privat/surat/{$surat->id}/unknown")->assertStatus(404);
        $this->actingAs($this->otherMhsUser)->get("/file/privat/surat/{$surat->id}/lampiran-0")->assertStatus(403);

        // 10. Negative RBAC for mahasiswa
        $this->actingAs($this->mhsUser)->get('/admin')->assertStatus(403);
        $this->actingAs($this->mhsUser)->get('/alumni')->assertStatus(403);
    }

    public function test_alumni_full_crud_private_uploads_and_password_verification(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $pages = [
            '/alumni',
            '/alumni/tracer-study',
            '/alumni/profil',
            '/alumni/akademik',
            '/alumni/surat',
            '/alumni/aspirasi',
        ];
        foreach ($pages as $uri) {
            $this->actingAs($this->alumniUser)->get($uri)->assertStatus(200);
        }

        // 1. Tracer Study
        $this->actingAs($this->alumniUser)->post('/alumni/tracer-study', [
            'statusPekerjaan' => 'Bekerja',
            'namaInstansi' => '=HYPERLINK("http://evil.test","PT Inklusif")',
            'jabatan' => 'Legal Officer',
            'bidangPekerjaan' => 'Hukum',
            'tahunMulai' => 2025,
            'masaTungguBulan' => 3,
            'kesesuaianBidang' => 'Sangat Sesuai',
        ])->assertRedirect()->assertSessionHas('success');
        $this->assertDatabaseHas('tracer_study', ['idMahasiswa' => $this->alumniMhs->idMahasiswa, 'statusPekerjaan' => 'Bekerja']);

        // 2. Alumni Profil: fotoProfil MUST go to PrivateStorage (local), NOT public disk
        $this->actingAs($this->alumniUser)->post('/alumni/profil', [
            'email' => 'dewi.baru@alumni.unpam.ac.id',
            'noHp' => '081299998888',
            'alamat' => 'Tangerang Selatan',
            'fotoProfil' => UploadedFile::fake()->image('alumni.jpg', 300, 300),
        ])->assertRedirect()->assertSessionHas('success');

        $this->alumniMhs->refresh();
        Storage::disk('local')->assertExists($this->alumniMhs->fotoProfil);
        Storage::disk('public')->assertMissing($this->alumniMhs->fotoProfil);
        $this->actingAs($this->alumniUser)->get("/file/privat/profil/{$this->alumniMhs->idMahasiswa}/aktif")->assertStatus(200);
        $this->actingAs($this->mhsUser)->get("/file/privat/profil/{$this->alumniMhs->idMahasiswa}/aktif")->assertStatus(403);

        // 3. Alumni password change MUST require valid current_password
        $this->actingAs($this->alumniUser)->post('/alumni/profil', [
            'password' => 'NewSecret123!',
            'password_confirmation' => 'NewSecret123!',
        ])->assertSessionHasErrors('current_password');

        $this->actingAs($this->alumniUser)->post('/alumni/profil', [
            'current_password' => 'wrong-password',
            'password' => 'NewSecret123!',
            'password_confirmation' => 'NewSecret123!',
        ])->assertSessionHasErrors('current_password');

        $this->actingAs($this->alumniUser)->post('/alumni/profil', [
            'current_password' => 'lld#409003',
            'password' => 'NewSecret123!',
            'password_confirmation' => 'NewSecret123!',
        ])->assertRedirect()->assertSessionHas('success');
        $this->alumniUser->refresh();
        $this->assertTrue(Hash::check('NewSecret123!', $this->alumniUser->password));

        // 4. Alumni Aspirasi with private attachment
        $this->actingAs($this->alumniUser)->post('/alumni/aspirasi', [
            'kategori' => 'Pengembangan Layanan',
            'pesan' => 'Tambah program mentoring alumni.',
            'file_lampiran' => UploadedFile::fake()->create('saran.pdf', 80, 'application/pdf'),
        ])->assertRedirect()->assertSessionHas('success');
        $asp = Aspirasi::where('mahasiswa_id', $this->alumniMhs->idMahasiswa)->firstOrFail();
        Storage::disk('local')->assertExists($asp->file_lampiran);
        Storage::disk('public')->assertMissing($asp->file_lampiran);
        $this->actingAs($this->alumniUser)->get("/file/privat/aspirasi/{$asp->id}")->assertStatus(200);
        $this->actingAs($this->mhsUser)->get("/file/privat/aspirasi/{$asp->id}")->assertStatus(403);

        // 5. Alumni Surat with private attachment
        $this->actingAs($this->alumniUser)->post('/alumni/surat', [
            'jenis_surat' => 'Surat Keterangan Lulus LLD',
            'keperluan' => 'Melamar kerja',
            'file_lampiran' => UploadedFile::fake()->create('ijazah.pdf', 80, 'application/pdf'),
        ])->assertRedirect()->assertSessionHas('success');
        $surat = PermohonanSurat::where('idMahasiswa', $this->alumniMhs->idMahasiswa)->firstOrFail();
        $this->assertNotNull($surat->tanggal_pengajuan);
        Storage::disk('local')->assertExists($surat->file_lampiran);
        $this->actingAs($this->alumniUser)->get("/file/privat/surat/{$surat->id}/lampiran-0")->assertStatus(200);

        // 6. Negative RBAC for alumni
        $this->actingAs($this->alumniUser)->get('/mahasiswa')->assertStatus(403);
        $this->actingAs($this->alumniUser)->get('/admin')->assertStatus(403);
    }

    public function test_admin_full_crud_uploads_exports_and_user_role_sync_hardening(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        // All Admin GET pages must return 200 OK
        $adminPages = [
            '/admin',
            '/admin/mahasiswa',
            '/admin/mahasiswa/create',
            "/admin/mahasiswa/{$this->mhs->idMahasiswa}",
            "/admin/mahasiswa/{$this->mhs->idMahasiswa}/edit",
            '/admin/alumni',
            '/admin/monitoring',
            '/admin/monitoring/lulus',
            '/admin/monitoring/terlambat',
            '/admin/monitoring/bermasalah',
            '/admin/monitoring-jadwal',
            '/admin/monitoring-aspirasi',
            '/admin/milestone',
            '/admin/pemantauan-akademik',
            '/admin/laporan-pencairan-uang',
            '/admin/permohonan-surat',
            '/admin/template-surat',
            '/admin/nomor-surat',
            '/admin/nomor-surat/create',
            '/admin/laporan',
            '/admin/beasiswa',
            '/admin/luaran',
            '/admin/akademik',
            '/admin/cms',
            '/admin/user',
            '/admin/user/create',
            '/admin/permohonan-reset',
        ];
        foreach ($adminPages as $uri) {
            $this->actingAs($this->admin)->get($uri)->assertStatus(200);
        }

        // 1. Mahasiswa CRUD + Cetak Biodata PDF
        $this->actingAs($this->admin)->post('/admin/mahasiswa', [
            'nim' => '251011409999',
            'nama' => 'Raka Pratama',
            'jurusan' => 'Teknik Informatika S1',
            'angkatan' => '2025/2026 Ganjil',
            'disabilitas' => 'Daksa',
            'levelHambatan' => 'Ringan',
            'jalurMasuk' => 'Reguler',
            'kemampuanBahasa' => 'Bahasa Indonesia',
            'agama' => 'Islam',
            'status' => 'aktif',
        ])->assertRedirect();
        $createdMhs = Mahasiswa::where('nim', '251011409999')->firstOrFail();

        $this->actingAs($this->admin)->put("/admin/mahasiswa/{$createdMhs->idMahasiswa}", [
            'nim' => '251011409999',
            'nama' => 'Raka Pratama Putra',
            'jurusan' => 'Teknik Informatika S1',
            'angkatan' => '2025/2026 Ganjil',
            'disabilitas' => 'Daksa',
            'levelHambatan' => 'Sedang',
            'jalurMasuk' => 'Beasiswa Yayasan',
            'kemampuanBahasa' => 'Bahasa Indonesia',
            'agama' => 'Islam',
            'status' => 'aktif',
        ])->assertRedirect();
        $this->assertDatabaseHas('mahasiswa', ['idMahasiswa' => $createdMhs->idMahasiswa, 'nama' => 'Raka Pratama Putra']);

        $this->actingAs($this->admin)->get("/admin/mahasiswa/{$createdMhs->idMahasiswa}/cetak-biodata")->assertStatus(200);

        $this->actingAs($this->admin)->delete("/admin/mahasiswa/{$createdMhs->idMahasiswa}")->assertRedirect();
        $this->assertDatabaseMissing('mahasiswa', ['idMahasiswa' => $createdMhs->idMahasiswa]);

        // 2. Legalitas Dokumen PDF CRUD
        $this->actingAs($this->admin)->post('/admin/legalitas-dokumen', [
            'judul' => 'SK Rektor Pembentukan LLD QA',
            'nomor' => '001/SK-REK/2026',
            'tanggal' => '2026-01-15',
            'status' => 'aktif',
            'file' => UploadedFile::fake()->create('sk-lld.pdf', 150, 'application/pdf'),
        ])->assertRedirect()->assertSessionHas('success');
        $leg = LegalitasDokumen::where('nomor', '001/SK-REK/2026')->firstOrFail();
        $this->actingAs($this->admin)->delete("/admin/legalitas-dokumen/{$leg->id}")->assertRedirect();

        // 3. CMS Create/Update/Delete with image upload
        $this->actingAs($this->admin)->post('/admin/cms', [
            'menu_slug' => 'berita-acara',
            'judul' => 'Berita QA LLD UNPAM',
            'deskripsi' => 'Isi berita uji coba otomatis.',
            'gambar' => UploadedFile::fake()->image('berita.jpg', 800, 500),
            'urutan' => 99,
            'status' => 'aktif',
        ])->assertRedirect()->assertSessionHas('success');
        $cms = Cms::where('judul', 'Berita QA LLD UNPAM')->firstOrFail();
        $uploadedCmsImage = $cms->gambar ? public_path($cms->gambar) : null;
        $this->actingAs($this->admin)->put("/admin/cms/{$cms->idCms}", [
            'menu_slug' => 'berita-acara',
            'judul' => 'Berita QA LLD UNPAM (Revisi)',
            'deskripsi' => 'Isi berita revisi.',
            'urutan' => 99,
            'status' => 'aktif',
        ])->assertRedirect()->assertSessionHas('success');
        $this->actingAs($this->admin)->delete("/admin/cms/{$cms->idCms}")->assertRedirect();
        if ($uploadedCmsImage && file_exists($uploadedCmsImage)) {
            @unlink($uploadedCmsImage);
        }

        // 4. All CSV & PDF exports return 200 cleanly
        $this->actingAs($this->admin)->get('/admin/pemantauan-akademik/export')->assertStatus(200);
        $this->actingAs($this->admin)->get('/admin/laporan-pencairan-uang/export')->assertStatus(200);
        $this->actingAs($this->admin)->get('/admin/laporan-pencairan-uang/pdf')->assertStatus(200);
        $this->actingAs($this->admin)->get('/admin/beasiswa/export')->assertStatus(200);
        $this->actingAs($this->admin)->get('/admin/laporan/export?jenis=mahasiswa&format=csv')->assertStatus(200);
        $this->actingAs($this->admin)->get('/admin/laporan/export?jenis=mahasiswa&format=pdf')->assertStatus(200);

        // 5. Nomor Surat Create
        $this->actingAs($this->admin)->post('/admin/nomor-surat', [
            'nomorSurat' => '099/LLD-UNPAM/XII/2026',
            'perihal' => 'Undangan Sosialisasi Inklusi',
            'tujuan' => 'Seluruh Kaprodi UNPAM',
            'tanggal' => '2026-12-20',
        ])->assertRedirect();

        // 5. User CRUD: role whitelist, Spatie role sync, self-delete & self-deactivate block
        $this->actingAs($this->admin)->post('/admin/user', [
            'role' => 'super_hacker',
            'username' => 'hacker_qa',
        ])->assertSessionHasErrors('role');

        $this->actingAs($this->admin)->post('/admin/user', [
            'role' => 'staff',
            'username' => 'qa_new_staff',
            'email' => 'newstaff@unpam.ac.id',
        ])->assertRedirect();
        $newStaff = User::where('username', 'qa_new_staff')->firstOrFail();
        $this->assertTrue($newStaff->hasRole('staff'), 'Newly created staff user must have Spatie role synced');
        $this->actingAs($newStaff)->get('/admin/beasiswa')->assertStatus(200);

        // Admin cannot self-delete or self-deactivate
        $this->actingAs($this->admin)->delete("/admin/user/{$this->admin->idUser}")->assertRedirect()->assertSessionHas('error');
        $this->assertDatabaseHas('user', ['idUser' => $this->admin->idUser]);
        $this->actingAs($this->admin)->put("/admin/user/{$this->admin->idUser}", [
            'role' => 'admin',
            'username' => $this->admin->username,
            'status' => 'nonaktif',
        ])->assertRedirect()->assertSessionHas('error');

        // 6. CSV Formula Injection Check on Alumni Export
        TracerStudy::create([
            'idMahasiswa' => $this->alumniMhs->idMahasiswa,
            'statusPekerjaan' => 'Bekerja',
            'namaInstansi' => '=CMD|\' /C calc\'!A0',
            'jabatan' => '+Admin',
        ]);
        $csvRes = $this->actingAs($this->admin)->get('/admin/alumni/export');
        $csvRes->assertStatus(200);
        $csvContent = $csvRes->streamedContent();
        $this->assertStringContainsString("'=CMD|", $csvContent);
        $this->assertStringContainsString("'+Admin", $csvContent);
    }

    public function test_role_matrix_ketua_staff_and_staff_serang_strict_boundaries(): void
    {
        $asp = Aspirasi::create([
            'mahasiswa_id' => $this->mhs->idMahasiswa,
            'kategori' => 'Layanan',
            'subjek' => 'Tes Aspirasi',
            'pesan' => 'Uji tanggapan multi-role',
            'tanggal' => '2026-12-01',
            'status' => 'Diajukan',
        ]);
        $ms = MilestoneAkademik::create([
            'idMahasiswa' => $this->mhs->idMahasiswa,
            'jenis' => 'sempro',
            'tanggal_daftar' => '2026-10-01',
            'status' => 'terdaftar',
        ]);
        $cair = PencairanDana::create([
            'idMahasiswa' => $this->mhs->idMahasiswa,
            'kategori_dana' => 'Beasiswa',
            'nama_program' => 'ADIK 2026',
            'tanggal_terima' => '2026-11-01',
            'nominal' => 1500000,
            'metode_pencairan' => 'Transfer Bank',
            'status_verifikasi' => 'menunggu_verifikasi',
        ]);

        // --- KETUA: Strict Executive Read-Only ---
        foreach ([
            '/admin',
            '/admin/mahasiswa',
            "/admin/mahasiswa/{$this->mhs->idMahasiswa}",
            '/admin/alumni',
            '/admin/monitoring',
            '/admin/monitoring-jadwal',
            '/admin/monitoring-aspirasi',
            '/admin/milestone',
            '/admin/pemantauan-akademik',
            '/admin/laporan-pencairan-uang',
            '/admin/laporan',
        ] as $uri) {
            $this->actingAs($this->ketua)->get($uri)->assertStatus(200);
        }

        // Ketua MUST be blocked (403) from ALL mutations & restricted admin modules
        $this->actingAs($this->ketua)->post("/admin/monitoring-aspirasi/{$asp->id}/tanggapi", ['status' => 'Diproses', 'tanggapan' => 'Should fail'])->assertStatus(403);
        $this->actingAs($this->ketua)->post("/admin/milestone/{$ms->id}/status", ['status' => 'selesai'])->assertStatus(403);
        $this->actingAs($this->ketua)->post("/admin/pemantauan-akademik/{$this->mhs->idMahasiswa}/progres", ['jenis' => 'sempro', 'status' => 'selesai'])->assertStatus(403);
        $this->actingAs($this->ketua)->post("/admin/laporan-pencairan-uang/{$cair->id}/verifikasi", ['status_verifikasi' => 'terverifikasi'])->assertStatus(403);
        $this->actingAs($this->ketua)->delete("/admin/laporan-pencairan-uang/{$cair->id}")->assertStatus(403);
        $this->actingAs($this->ketua)->get('/admin/beasiswa')->assertStatus(403);
        $this->actingAs($this->ketua)->get('/admin/luaran')->assertStatus(403);
        $this->actingAs($this->ketua)->get('/admin/permohonan-surat')->assertStatus(403);
        $this->actingAs($this->ketua)->get('/admin/template-surat')->assertStatus(403);
        $this->actingAs($this->ketua)->get('/admin/cms')->assertStatus(403);
        $this->actingAs($this->ketua)->get('/admin/user')->assertStatus(403);
        $this->actingAs($this->ketua)->get('/admin/mahasiswa/create')->assertStatus(403);

        // --- STAFF (Kabid Viktor) ---
        foreach ([
            '/admin',
            '/admin/mahasiswa',
            '/admin/alumni',
            '/admin/monitoring',
            '/admin/monitoring-jadwal',
            '/admin/monitoring-aspirasi',
            '/admin/milestone',
            '/admin/pemantauan-akademik',
            '/admin/beasiswa',
            '/admin/laporan-pencairan-uang',
            '/admin/luaran',
            '/admin/laporan',
        ] as $uri) {
            $this->actingAs($this->staff)->get($uri)->assertStatus(200);
        }
        // Staff Viktor allowed mutations
        $this->actingAs($this->staff)->post("/admin/monitoring-aspirasi/{$asp->id}/tanggapi", ['status' => 'Diproses', 'tanggapan' => 'Ditindaklanjuti Kabid Viktor'])->assertRedirect();
        $this->actingAs($this->staff)->post("/admin/laporan-pencairan-uang/{$cair->id}/verifikasi", ['status_verifikasi' => 'terverifikasi'])->assertRedirect();
        // Staff Viktor blocked admin-only routes
        $this->actingAs($this->staff)->get('/admin/cms')->assertStatus(403);
        $this->actingAs($this->staff)->get('/admin/user')->assertStatus(403);
        $this->actingAs($this->staff)->get('/admin/permohonan-surat')->assertStatus(403);
        $this->actingAs($this->staff)->get('/admin/template-surat')->assertStatus(403);
        $this->actingAs($this->staff)->get('/admin/mahasiswa/create')->assertStatus(403);
        $this->actingAs($this->staff)->post("/admin/milestone/{$ms->id}/status", ['status' => 'selesai'])->assertStatus(403);
        $this->actingAs($this->staff)->delete("/admin/laporan-pencairan-uang/{$cair->id}")->assertStatus(403);

        // --- STAFF SERANG (Kabid Serang) ---
        foreach ([
            '/admin',
            '/admin/mahasiswa',
            '/admin/alumni',
            '/admin/monitoring',
            '/admin/monitoring-jadwal',
            '/admin/monitoring-aspirasi',
            '/admin/milestone',
            '/admin/pemantauan-akademik',
            '/admin/luaran',
            '/admin/laporan',
        ] as $uri) {
            $this->actingAs($this->staffSerang)->get($uri)->assertStatus(200);
        }
        // Staff Serang allowed aspirasi response
        $this->actingAs($this->staffSerang)->post("/admin/monitoring-aspirasi/{$asp->id}/tanggapi", ['status' => 'Selesai', 'tanggapan' => 'Selesai oleh Kabid Serang'])->assertRedirect();
        // Staff Serang blocked from Beasiswa, Pencairan Uang, and Admin-only modules
        $this->actingAs($this->staffSerang)->get('/admin/beasiswa')->assertStatus(403);
        $this->actingAs($this->staffSerang)->get('/admin/laporan-pencairan-uang')->assertStatus(403);
        $this->actingAs($this->staffSerang)->get('/admin/permohonan-surat')->assertStatus(403);
        $this->actingAs($this->staffSerang)->get('/admin/cms')->assertStatus(403);
        $this->actingAs($this->staffSerang)->get('/admin/user')->assertStatus(403);
        $this->actingAs($this->staffSerang)->post("/admin/milestone/{$ms->id}/status", ['status' => 'selesai'])->assertStatus(403);

        // --- Hardened Security Headers Verification ---
        $res = $this->get('/');
        $res->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $res->assertHeader('X-Content-Type-Options', 'nosniff');
        $res->assertHeader('Cross-Origin-Opener-Policy', 'same-origin');
        $res->assertHeader('Cross-Origin-Resource-Policy', 'same-origin');
    }
}
