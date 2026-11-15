<?php

namespace Database\Seeders;

use App\Models\Mahasiswa;
use App\Models\TracerStudy;
use App\Models\User;
use App\Services\DisabilitasService;
use App\Services\StudentAccountService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use PhpOffice\PhpSpreadsheet\IOFactory;

class ExcelDataSyncSeeder extends Seeder
{
    public function run(): void
    {
        $disabilitasService = app(DisabilitasService::class);
        $accountService = app(StudentAccountService::class);

        // ==========================================
        // 1. IMPORT DATA MAHASISWA DISABILITAS AKTIF
        // ==========================================
        $fileAktif = base_path('Data Mahasiswa Disabilitas Aktif.xlsx');
        if (file_exists($fileAktif)) {
            $this->command?->info("Membaca file: Data Mahasiswa Disabilitas Aktif.xlsx...");
            $spreadsheet = IOFactory::load($fileAktif);
            $sheet = $spreadsheet->getActiveSheet();
            $highestRow = $sheet->getHighestRow();

            $countAktifUpdated = 0;
            $countAktifCreated = 0;

            for ($r = 3; $r <= $highestRow; $r++) {
                $nim = trim((string)$sheet->getCell('C' . $r)->getValue());
                $nama = trim((string)$sheet->getCell('B' . $r)->getValue());
                $reg = trim((string)$sheet->getCell('D' . $r)->getValue());
                $prodi = trim((string)$sheet->getCell('E' . $r)->getValue());
                $jenis = trim((string)$sheet->getCell('F' . $r)->getValue());

                if (empty($nim) && empty($nama)) {
                    continue;
                }

                $jenisNorm = $disabilitasService->normalize($jenis) ?: $jenis;
                $regNorm = !empty($reg) ? "Reguler {$reg}" : null;

                // Extract angkatan from NIM if available (e.g. 231011... -> 2023)
                $angkatan = null;
                if (strlen($nim) >= 2 && is_numeric(substr($nim, 0, 2))) {
                    $prefix = (int)substr($nim, 0, 2);
                    $angkatan = $prefix > 50 ? 1900 + $prefix : 2000 + $prefix;
                }

                $mhs = Mahasiswa::where('nim', $nim)->first();
                if ($mhs) {
                    $mhs->update([
                        'nama' => $nama ?: $mhs->nama,
                        'jurusan' => $prodi ?: $mhs->jurusan,
                        'jenisReguler' => $regNorm ?: $mhs->jenisReguler,
                        'disabilitas' => $jenisNorm ?: $mhs->disabilitas,
                        'jenisHambatan' => $jenisNorm ?: $mhs->jenisHambatan,
                        'status' => 'aktif',
                    ]);
                    $countAktifUpdated++;
                } else {
                    $mhs = Mahasiswa::create([
                        'nim' => $nim ?: null,
                        'nama' => $nama,
                        'jurusan' => $prodi,
                        'angkatan' => $angkatan,
                        'jenisReguler' => $regNorm,
                        'disabilitas' => $jenisNorm,
                        'jenisHambatan' => $jenisNorm,
                        'status' => 'aktif',
                    ]);
                    $countAktifCreated++;
                }

                // Sync User Account
                if ($mhs->nim) {
                    $accountService->syncOne($mhs, false);
                }
            }

            $this->command?->info("Mahasiswa Aktif: {$countAktifCreated} baru, {$countAktifUpdated} diperbarui.");
        }

        // ==========================================
        // 2. IMPORT DATA ALUMNI DISABILITAS
        // ==========================================
        $fileAlumni = base_path('DATA ALUMNI MAHASISWA DISABILITAS UNPAM Terbaru.xlsx');
        if (file_exists($fileAlumni)) {
            $this->command?->info("Membaca file: DATA ALUMNI MAHASISWA DISABILITAS UNPAM Terbaru.xlsx...");
            $spreadsheet = IOFactory::load($fileAlumni);
            $sheet = $spreadsheet->getSheetByName('ALUMNI');

            if ($sheet) {
                $highestRow = $sheet->getHighestRow();
                $countAlumniUpdated = 0;
                $countAlumniCreated = 0;
                $countTracer = 0;

                for ($r = 13; $r <= $highestRow; $r++) {
                    $rawNama = trim((string)$sheet->getCell('C' . $r)->getValue());
                    $nama = trim(preg_replace('/\s*\(.*?\)\s*/', ' ', $rawNama));
                    $jk = trim((string)$sheet->getCell('D' . $r)->getValue());
                    $nim = trim((string)$sheet->getCell('E' . $r)->getValue());
                    $tahunMasuk = trim((string)$sheet->getCell('F' . $r)->getValue());
                    $reguler = trim((string)$sheet->getCell('G' . $r)->getValue());
                    $status = trim((string)$sheet->getCell('H' . $r)->getValue());
                    $ketStatus = trim((string)$sheet->getCell('I' . $r)->getValue());
                    $prodi = trim((string)$sheet->getCell('J' . $r)->getValue());
                    $jenjang = trim((string)$sheet->getCell('K' . $r)->getValue());
                    $disabilitas = trim((string)$sheet->getCell('L' . $r)->getValue());
                    $ketTambahan = trim((string)$sheet->getCell('M' . $r)->getValue());
                    $pekerjaan = trim((string)$sheet->getCell('N' . $r)->getValue());
                    $namaPt = trim((string)$sheet->getCell('O' . $r)->getValue());
                    $beasiswa = trim((string)$sheet->getCell('P' . $r)->getValue());

                    if (empty($beasiswa) && stripos($rawNama, 'tidak beasiswa') !== false) {
                        $beasiswa = 'Non Beasiswa';
                    }

                    if (empty($nama) && empty($nim)) {
                        continue;
                    }

                    $jenisNorm = $disabilitasService->normalize($disabilitas) ?: $disabilitas;
                    $regNorm = !empty($reguler) ? "Reguler {$reguler}" : null;
                    $angkatan = is_numeric($tahunMasuk) ? (int)$tahunMasuk : null;

                    // Parse graduation year e.g. "Lulus 2022" -> 2022
                    $tahunLulus = null;
                    if (preg_match('/(\d{4})/', $ketStatus, $matches)) {
                        $tahunLulus = (int)$matches[1];
                    }

                    $mhs = null;
                    if (!empty($nim)) {
                        $mhs = Mahasiswa::where('nim', $nim)->first();
                    }
                    if (!$mhs && !empty($nama)) {
                        $mhs = Mahasiswa::where('nama', $nama)->orWhere('nama', 'like', "%{$nama}%")->first();
                    }

                    if ($mhs) {
                        $mhs->update([
                            'nama' => $nama ?: $mhs->nama,
                            'jenisKelamin' => $jk ?: $mhs->jenisKelamin,
                            'angkatan' => $angkatan ?: $mhs->angkatan,
                            'jurusan' => $prodi ?: $mhs->jurusan,
                            'jenisReguler' => $regNorm ?: $mhs->jenisReguler,
                            'disabilitas' => $jenisNorm ?: $mhs->disabilitas,
                            'jenisHambatan' => $jenisNorm ?: $mhs->jenisHambatan,
                            'status' => 'lulus',
                        ]);
                        $countAlumniUpdated++;
                    } else {
                        $mhs = Mahasiswa::create([
                            'nim' => $nim ?: null,
                            'nama' => $nama,
                            'jenisKelamin' => $jk,
                            'angkatan' => $angkatan,
                            'jurusan' => $prodi,
                            'jenisReguler' => $regNorm,
                            'disabilitas' => $jenisNorm,
                            'jenisHambatan' => $jenisNorm,
                            'status' => 'lulus',
                        ]);
                        $countAlumniCreated++;
                    }

                    // Create/Update User Account with 'alumni' role!
                    if ($mhs->nim) {
                        $user = User::where('idMahasiswa', $mhs->idMahasiswa)
                            ->orWhere('username', $mhs->nim)
                            ->first();

                        $defaultPassword = 'lld#' . substr($mhs->nim, -6);

                        if (!$user) {
                            $user = User::create([
                                'username' => $mhs->nim,
                                'email' => $mhs->email ?: ($mhs->nim . '@alumni.unpam.ac.id'),
                                'password' => Hash::make($defaultPassword),
                                'role' => 'alumni',
                                'idMahasiswa' => $mhs->idMahasiswa,
                                'status' => 'aktif',
                            ]);
                        } else {
                            $user->role = 'alumni';
                            $user->idMahasiswa = $mhs->idMahasiswa;
                            $user->save();
                        }

                        // Ensure Spatie role is synced
                        $user->syncRoles(['alumni']);
                    }

                    // Populate Tracer Study
                    if (!empty($pekerjaan) || !empty($namaPt)) {
                        $statusPekerjaan = 'Bekerja';
                        if (stripos($pekerjaan, 'wirausaha') !== false) {
                            $statusPekerjaan = 'Wirausaha';
                        } elseif (stripos($pekerjaan, 'belum') !== false) {
                            $statusPekerjaan = 'Belum Bekerja';
                        } elseif (stripos($pekerjaan, 'studi') !== false || stripos($pekerjaan, 'kuliah') !== false) {
                            $statusPekerjaan = 'Melanjutkan Studi';
                        }

                        TracerStudy::updateOrCreate(
                            ['idMahasiswa' => $mhs->idMahasiswa],
                            [
                                'statusPekerjaan' => $statusPekerjaan,
                                'namaInstansi' => $namaPt ?: null,
                                'jabatan' => $pekerjaan ?: null,
                                'bidangPekerjaan' => $prodi ?: null,
                                'jenisPekerjaan' => 'Penuh Waktu',
                                'kesesuaianBidang' => 'Sesuai',
                                'saranLayanan' => trim(($tahunLulus ? "Lulus Tahun {$tahunLulus}. " : "") . $ketTambahan . ' ' . $beasiswa) ?: null,
                                'tahunMulai' => $tahunLulus,
                            ]
                        );
                        $countTracer++;
                    }
                }

                $this->command?->info("Alumni: {$countAlumniCreated} baru, {$countAlumniUpdated} diperbarui, {$countTracer} data tracer study disinkronkan.");
            }
        }
    }
}
