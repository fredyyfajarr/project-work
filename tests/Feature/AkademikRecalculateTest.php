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

class AkademikRecalculateTest extends TestCase
{
    use RefreshDatabase;

    public function test_automatic_cumulative_ipk_calculation_per_semester(): void
    {
        $admin = User::create([
            'username' => 'admin_test',
            'email' => 'admin@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $mhs = Mahasiswa::create([
            'nim' => '231011400245',
            'nama' => 'Fredy Fajar Adi Putra',
            'jurusan' => 'S1 Teknik Informatika',
            'status' => 'aktif',
        ]);

        // Input Semester 1: IPS 3.90
        $this->actingAs($admin)->post('/admin/akademik', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'semester' => 1,
            'ips' => 3.90,
        ])->assertSessionHasNoErrors();

        $sem1 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 1)->first();
        $this->assertNotNull($sem1);
        $this->assertEquals(3.90, (float) $sem1->ips);
        $this->assertEquals(3.90, (float) $sem1->ipk);

        // Input Semester 2: IPS 3.80 -> IPK Kumulatif harus (3.90 + 3.80) / 2 = 3.85
        $this->actingAs($admin)->post('/admin/akademik', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'semester' => 2,
            'ips' => 3.80,
        ])->assertSessionHasNoErrors();

        $sem2 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 2)->first();
        $this->assertNotNull($sem2);
        $this->assertEquals(3.80, (float) $sem2->ips);
        $this->assertEquals(3.85, (float) $sem2->ipk);

        // Input Semester 3: IPS 3.70 -> IPK Kumulatif harus (3.90 + 3.80 + 3.70) / 3 = 3.80
        $this->actingAs($admin)->post('/admin/akademik', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'semester' => 3,
            'ips' => 3.70,
        ])->assertSessionHasNoErrors();

        $sem3 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 3)->first();
        $this->assertEquals(3.80, (float) $sem3->ipk);

        // Update Semester 2 IPS menjadi 4.00 -> IPK sem 2 = (3.90+4.00)/2 = 3.95, IPK sem 3 = (3.90+4.00+3.70)/3 = 3.87
        $this->actingAs($admin)->put("/admin/akademik/{$sem2->idAkademik}", [
            'semester' => 2,
            'ips' => 4.00,
        ])->assertSessionHasNoErrors();

        $this->assertEquals(3.95, (float) $sem2->fresh()->ipk);
        $this->assertEquals(3.87, (float) $sem3->fresh()->ipk);

        // Hapus Semester 2 -> sisa Semester 1 (IPS 3.90, IPK 3.90) dan Semester 3 (IPS 3.70, IPK (3.90+3.70)/2 = 3.80)
        $this->actingAs($admin)->delete("/admin/akademik/{$sem2->idAkademik}")->assertSessionHasNoErrors();
        $this->assertEquals(3.80, (float) $sem3->fresh()->ipk);
    }

    public function test_student_self_service_academic_input_recalculates_ipk(): void
    {
        $mhs = Mahasiswa::create([
            'nim' => '231011400999',
            'nama' => 'Budi Santoso',
            'jurusan' => 'S1 Sistem Informasi',
            'status' => 'aktif',
        ]);

        $user = User::create([
            'username' => '231011400999',
            'email' => 'budi@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);

        Storage::fake('public');

        // Mahasiswa input semester 1 IPS 3.60 + bukti KHS
        $this->actingAs($user)->post('/mahasiswa/akademik', [
            'semester' => 1,
            'ips' => 3.60,
            'fileKhs' => UploadedFile::fake()->create('khs_1.pdf', 100, 'application/pdf'),
        ])->assertSessionHasNoErrors();

        $sem1 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 1)->first();
        $this->assertEquals(3.60, (float) $sem1->ipk);

        // Mahasiswa input semester 2 IPS 3.40 -> IPK (3.60+3.40)/2 = 3.50
        $this->actingAs($user)->post('/mahasiswa/akademik', [
            'semester' => 2,
            'ips' => 3.40,
            'fileKhs' => UploadedFile::fake()->create('khs_2.pdf', 100, 'application/pdf'),
        ])->assertSessionHasNoErrors();

        $sem2 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 2)->first();
        $this->assertEquals(3.50, (float) $sem2->ipk);
    }

    public function test_student_khs_submission_and_admin_verification(): void
    {
        Storage::fake('public');

        $admin = User::create([
            'username' => 'admin_baak',
            'email' => 'baak@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $mhs = Mahasiswa::create([
            'nim' => '231011400888',
            'nama' => 'Rian Hidayat',
            'jurusan' => 'S1 Teknik Informatika',
            'status' => 'aktif',
        ]);

        $studentUser = User::create([
            'username' => '231011400888',
            'email' => 'rian@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);

        $fileKhs = UploadedFile::fake()->create('khs_semester_1.pdf', 300, 'application/pdf');

        // Mahasiswa input akademik + upload bukti KHS
        $this->actingAs($studentUser)->post('/mahasiswa/akademik', [
            'semester' => 1,
            'ips' => 3.75,
            'fileKhs' => $fileKhs,
        ])->assertSessionHasNoErrors();

        $akademik = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 1)->first();
        $this->assertNotNull($akademik);
        $this->assertEquals('pending', $akademik->statusVerifikasi);
        $this->assertNotNull($akademik->fileKhs);
        Storage::disk('public')->assertExists($akademik->fileKhs);

        // Admin melakukan verifikasi: disetujui (valid)
        $this->actingAs($admin)->post("/admin/akademik/{$akademik->idAkademik}/verifikasi", [
            'status' => 'valid',
            'catatan' => 'Sesuai dengan portal MyUNPAM',
        ])->assertSessionHasNoErrors();

        $this->assertEquals('valid', $akademik->fresh()->statusVerifikasi);
        $this->assertEquals('Sesuai dengan portal MyUNPAM', $akademik->fresh()->catatanVerifikasi);

        // Admin dapat mengubah status menjadi ditolak
        $this->actingAs($admin)->post("/admin/akademik/{$akademik->idAkademik}/verifikasi", [
            'status' => 'ditolak',
            'catatan' => 'KHS buram, mohon upload ulang screenshot yang jelas',
        ])->assertSessionHasNoErrors();

        $this->assertEquals('ditolak', $akademik->fresh()->statusVerifikasi);
        $this->assertEquals('KHS buram, mohon upload ulang screenshot yang jelas', $akademik->fresh()->catatanVerifikasi);
    }

    public function test_verified_akademik_locked_and_rejected_excluded_from_ipk(): void
    {
        $admin = User::create([
            'username' => 'admin_lock_test',
            'email' => 'admin_lock@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'admin',
            'status' => 'aktif',
        ]);

        $mhs = Mahasiswa::create([
            'nim' => '231011400777',
            'nama' => 'Siti Aminah',
            'jurusan' => 'S1 Akuntansi',
            'status' => 'aktif',
        ]);

        $student = User::create([
            'username' => '231011400777',
            'email' => 'siti@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);

        // Semester 1 valid (IPS 3.60)
        $this->actingAs($admin)->post('/admin/akademik', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'semester' => 1,
            'ips' => 3.60,
        ]);
        $sem1 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 1)->first();

        // Mahasiswa tidak boleh edit atau hapus semester 1 yang sudah valid
        $this->actingAs($student)->put("/mahasiswa/akademik/{$sem1->idAkademik}", [
            'semester' => 1,
            'ips' => 4.00,
        ])->assertSessionHas('error');
        $this->assertEquals(3.60, (float) $sem1->fresh()->ips);

        $this->actingAs($student)->delete("/mahasiswa/akademik/{$sem1->idAkademik}")
            ->assertSessionHas('error');
        $this->assertNotNull(Akademik::find($sem1->idAkademik));

        Storage::fake('public');

        // Mahasiswa input semester 2 (IPS 1.00) lalu ditolak admin, dan semester 3 (IPS 3.80) valid
        $this->actingAs($student)->post('/mahasiswa/akademik', [
            'semester' => 2,
            'ips' => 1.00,
            'fileKhs' => UploadedFile::fake()->create('khs_2.pdf', 100, 'application/pdf'),
        ]);
        $sem2 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 2)->first();

        $this->actingAs($admin)->post("/admin/akademik/{$sem2->idAkademik}/verifikasi", [
            'status' => 'ditolak',
            'catatan' => 'Nilai tidak sesuai KHS',
        ]);

        $this->actingAs($admin)->post('/admin/akademik', [
            'idMahasiswa' => $mhs->idMahasiswa,
            'semester' => 3,
            'ips' => 3.80,
        ]);
        $sem3 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 3)->first();

        // IPK semester 3 harus (3.60 + 3.80) / 2 = 3.70 (semester 2 yang ditolak tidak dihitung)
        $this->assertEquals(3.70, (float) $sem3->fresh()->ipk);
    }

    public function test_student_semester_lock_and_bulk_upload_khs(): void
    {
        Storage::fake('public');

        // Angkatan 2024/2025 Genap -> pada Nov 2026 berada di Semester 4 (Smt 5+ harus terkunci)
        $mhs = Mahasiswa::create([
            'nim' => '242011400123',
            'nama' => 'Rani Puspita',
            'jurusan' => 'S1 Teknik Informatika',
            'angkatan' => '2024/2025 Genap',
            'status' => 'aktif',
        ]);

        $student = User::create([
            'username' => '242011400123',
            'email' => 'rani@unpam.ac.id',
            'password' => Hash::make('password123'),
            'role' => 'mahasiswa',
            'idMahasiswa' => $mhs->idMahasiswa,
            'status' => 'aktif',
        ]);

        $maxSem = $mhs->getMaxAllowedSemester();

        // Coba input semester di atas batas maksimal -> wajib ditolak
        $this->actingAs($student)->post('/mahasiswa/akademik', [
            'semester' => $maxSem + 1,
            'ips' => 3.80,
            'fileKhs' => UploadedFile::fake()->create('khs_future.pdf', 100, 'application/pdf'),
        ])->assertSessionHasErrors('semester');

        // Bulk upload semester 1 & 2 sekaligus beserta bukti KHS
        $this->actingAs($student)->post('/mahasiswa/akademik/bulk', [
            'entries' => [
                [
                    'semester' => 1,
                    'ips' => 3.50,
                    'fileKhs' => UploadedFile::fake()->create('khs_smt1.pdf', 120, 'application/pdf'),
                ],
                [
                    'semester' => 2,
                    'ips' => 3.70,
                    'fileKhs' => UploadedFile::fake()->create('khs_smt2.pdf', 120, 'application/pdf'),
                ],
            ],
        ])->assertSessionHasNoErrors();

        $sem1 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 1)->first();
        $sem2 = Akademik::where('idMahasiswa', $mhs->idMahasiswa)->where('semester', 2)->first();

        $this->assertNotNull($sem1);
        $this->assertNotNull($sem2);
        $this->assertEquals('pending', $sem1->statusVerifikasi);
        $this->assertEquals('pending', $sem2->statusVerifikasi);
        $this->assertEquals(3.60, (float) $sem2->ipk);
        Storage::disk('public')->assertExists($sem1->fileKhs);
        Storage::disk('public')->assertExists($sem2->fileKhs);
    }
}
