<?php

namespace Tests\Feature;

use App\Models\Akademik;
use App\Models\Mahasiswa;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class RbacSecurityTest extends TestCase
{
    use RefreshDatabase;

    public function test_student_cannot_access_admin_routes_and_receives_403(): void
    {
        $mhs = Mahasiswa::create([
            'nim' => '231011400001',
            'nama' => 'Siswa Disabilitas Test',
            'jurusan' => 'Teknik Informatika',
            'status' => 'aktif',
        ]);

        $userMhs = User::create([
            'username' => '231011400001',
            'email' => 'mhs@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);

        // Percobaan akses direct URL admin oleh mahasiswa harus ditolak 403
        $response = $this->actingAs($userMhs)->get('/admin');
        $response->assertStatus(403);

        $responseUser = $this->actingAs($userMhs)->get('/admin/user');
        $responseUser->assertStatus(403);

        $responseMahasiswa = $this->actingAs($userMhs)->get('/admin/mahasiswa');
        $responseMahasiswa->assertStatus(403);
    }

    public function test_student_can_access_own_portal_routes(): void
    {
        $mhs = Mahasiswa::create([
            'nim' => '231011400002',
            'nama' => 'Siswa Inklusi 2',
            'jurusan' => 'Sistem Informasi',
            'status' => 'aktif',
        ]);

        $userMhs = User::create([
            'username' => '231011400002',
            'email' => 'mhs2@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($userMhs)->get('/mahasiswa');
        $response->assertStatus(200);

        $responseAspirasi = $this->actingAs($userMhs)->get('/mahasiswa/aspirasi');
        $responseAspirasi->assertStatus(200);
    }

    public function test_admin_cannot_access_mahasiswa_portal_routes(): void
    {
        $admin = User::create([
            'username' => 'superadmin',
            'email' => 'admin@unpam.ac.id',
            'password' => Hash::make('admin12345'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        // Admin diblokir jika mencoba akses portal khusus mahasiswa
        $response = $this->actingAs($admin)->get('/mahasiswa');
        $response->assertStatus(403);
    }

    public function test_admin_can_access_monitoring_jadwal_kepatuhan(): void
    {
        $admin = User::create([
            'username' => 'superadmin2',
            'email' => 'admin2@unpam.ac.id',
            'password' => Hash::make('admin12345'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->get('/admin/monitoring-jadwal?tab=kepatuhan');
        $response->assertStatus(200);

        $responseAlumni = $this->actingAs($admin)->get('/admin/alumni');
        $responseAlumni->assertStatus(200);

        $responseBeasiswa = $this->actingAs($admin)->get('/admin/beasiswa');
        $responseBeasiswa->assertStatus(200);

        $responseMahasiswa = $this->actingAs($admin)->get('/admin/mahasiswa');
        $responseMahasiswa->assertStatus(200);
    }

    public function test_admin_can_download_cetak_biodata_pdf(): void
    {
        $admin = User::create([
            'username' => 'superadmin3',
            'email' => 'admin3@unpam.ac.id',
            'password' => Hash::make('admin12345'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $mhs = Mahasiswa::create([
            'nim' => '231011400003',
            'nama' => 'Mahasiswa Cetak Test',
            'jurusan' => 'Ilmu Hukum',
            'status' => 'aktif',
        ]);

        $response = $this->actingAs($admin)->get("/admin/mahasiswa/{$mhs->idMahasiswa}/cetak-biodata");
        $response->assertStatus(200);
        $response->assertHeader('content-type', 'application/pdf');
    }

    public function test_security_headers_are_present_on_web_responses(): void
    {
        $response = $this->get('/login');

        $response->assertOk();
        $response->assertHeader('X-Frame-Options', 'SAMEORIGIN');
        $response->assertHeader('X-Content-Type-Options', 'nosniff');
        $response->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->assertHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=(), microphone=(self)');
    }

    public function test_private_file_gateway_blocks_idor_and_stores_on_local_disk(): void
    {
        Storage::fake('local');
        Storage::fake('public');

        $admin = User::create([
            'username' => 'admin_sec_file',
            'email' => 'admin_sec_file@unpam.ac.id',
            'password' => Hash::make('admin12345'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $mhsA = Mahasiswa::create([
            'nim' => '231011400701',
            'nama' => 'Mahasiswa Privacy A',
            'jurusan' => 'Teknik Informatika',
            'status' => 'aktif',
        ]);
        $userA = User::create([
            'username' => '231011400701',
            'email' => 'mhs_a@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhsA->idMahasiswa,
            'status' => 'aktif',
        ]);

        $mhsB = Mahasiswa::create([
            'nim' => '231011400702',
            'nama' => 'Mahasiswa Privacy B',
            'jurusan' => 'Teknik Informatika',
            'status' => 'aktif',
        ]);
        $userB = User::create([
            'username' => '231011400702',
            'email' => 'mhs_b@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhsB->idMahasiswa,
            'status' => 'aktif',
        ]);

        $this->actingAs($userA)->post('/mahasiswa/dokumen', [
            'fileKtp' => UploadedFile::fake()->create('ktp_rahasia.pdf', 100, 'application/pdf'),
        ])->assertRedirect();

        $this->actingAs($userA)->post('/mahasiswa/akademik', [
            'semester' => 1,
            'ips' => 3.85,
            'fileKhs' => UploadedFile::fake()->create('khs_rahasia.pdf', 100, 'application/pdf'),
        ])->assertSessionHasNoErrors();

        $mhsA->refresh();
        $khsA = Akademik::where('idMahasiswa', $mhsA->idMahasiswa)->firstOrFail();

        Storage::disk('local')->assertExists($mhsA->fileKtp);
        Storage::disk('public')->assertMissing($mhsA->fileKtp);
        Storage::disk('local')->assertExists($khsA->fileKhs);
        Storage::disk('public')->assertMissing($khsA->fileKhs);

        // Guest harus dialihkan ke halaman login
        $this->app['auth']->forgetGuards();
        $this->get("/file/privat/dokumen/{$mhsA->idMahasiswa}/fileKtp")->assertRedirect('/login');

        // Mahasiswa B mencoba IDOR mengakses KTP dan KHS Mahasiswa A -> 403 Forbidden
        $this->actingAs($userB)->get("/file/privat/dokumen/{$mhsA->idMahasiswa}/fileKtp")->assertStatus(403);
        $this->actingAs($userB)->get("/file/privat/khs/{$khsA->idAkademik}")->assertStatus(403);

        // Tipe atau field tidak valid -> 404
        $this->actingAs($userA)->get("/file/privat/dokumen/{$mhsA->idMahasiswa}/password")->assertStatus(404);
        $this->actingAs($userA)->get("/file/privat/unknown/{$mhsA->idMahasiswa}")->assertStatus(404);

        // Pemilik sah dan admin -> 200 OK dengan header nosniff
        $resOwner = $this->actingAs($userA)->get("/file/privat/dokumen/{$mhsA->idMahasiswa}/fileKtp");
        $resOwner->assertOk();
        $resOwner->assertHeader('X-Content-Type-Options', 'nosniff');

        $this->actingAs($admin)->get("/file/privat/khs/{$khsA->idAkademik}")->assertOk();
    }

    public function test_rate_limiting_protects_contact_and_reset_password_endpoints(): void
    {
        for ($i = 0; $i < 6; $i++) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.99.99.1'])->post('/kontak', [
                'nama' => 'Pengirim Uji',
                'email' => 'uji@unpam.ac.id',
                'subjek' => 'Pertanyaan Layanan',
                'pesan' => 'Halo admin LLD, ini pesan uji coba rate limit.',
            ])->assertStatus(302);
        }

        $this->withServerVariables(['REMOTE_ADDR' => '10.99.99.1'])->post('/kontak', [
            'nama' => 'Pengirim Spam',
            'email' => 'spam@unpam.ac.id',
            'subjek' => 'Spam',
            'pesan' => 'Melebihi batas 6 kali per menit.',
        ])->assertStatus(429);

        for ($i = 0; $i < 5; $i++) {
            $this->withServerVariables(['REMOTE_ADDR' => '10.99.99.2'])->post('/reset-password', [
                'email' => 'tidak-ada@unpam.ac.id',
                'token' => 'token-palsu',
                'password' => 'PasswordBaru123!',
                'password_confirmation' => 'PasswordBaru123!',
            ])->assertStatus(302);
        }

        $this->withServerVariables(['REMOTE_ADDR' => '10.99.99.2'])->post('/reset-password', [
            'email' => 'tidak-ada@unpam.ac.id',
            'token' => 'token-palsu',
            'password' => 'PasswordBaru123!',
            'password_confirmation' => 'PasswordBaru123!',
        ])->assertStatus(429);
    }
}
