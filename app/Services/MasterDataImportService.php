<?php

namespace App\Services;

use App\Models\Akademik;
use App\Models\Aspirasi;
use App\Models\Beasiswa;
use App\Models\JadwalMahasiswa;
use App\Models\Keluarga;
use App\Models\Luaran;
use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Models\PencairanDana;
use App\Models\PermohonanSurat;
use App\Models\TracerStudy;
use App\Models\User;
use App\Support\ImportNormalizer;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use PhpOffice\PhpSpreadsheet\IOFactory;

class MasterDataImportService
{
    public const FREDY_NIM = '231011400245';
    public const FREDY_ID = 237;

    private readonly DisabilitasService $disabilitas;

    public function __construct(?DisabilitasService $disabilitas = null)
    {
        $this->disabilitas = $disabilitas ?? new DisabilitasService();
    }

    /**
     * Membaca sheet file .xlsx menggunakan PhpSpreadsheet (header-aware & coordinate-safe,
     * sehingga sel kosong dan pergeseran kolom tidak lagi mengacaukan indeks).
     *
     * @return array<int, array<string, mixed>>
     */
    public function parseSheetAsAssoc(string $path, string $sheetName, int $headerRowIndex = 0): array
    {
        $spreadsheet = IOFactory::load($path);
        $sheet = $spreadsheet->getSheetByName($sheetName);

        if (! $sheet) {
            throw new \RuntimeException("Sheet '{$sheetName}' tidak ditemukan di {$path}");
        }

        $rawRows = $sheet->toArray(null, true, false, false);
        if (count($rawRows) <= $headerRowIndex) {
            return [];
        }

        // Deteksi otomatis baris header bila baris 0 adalah judul gabungan (seperti "DATA PENDAFTAR DISABILITAS 2025/2026")
        $detectedHeaderIdx = $headerRowIndex;
        for ($i = $headerRowIndex; $i < min(5, count($rawRows)); $i++) {
            $keys = array_map(fn ($c) => ImportNormalizer::normalizeHeaderKey($c), $rawRows[$i]);
            if (in_array('nim', $keys, true) || in_array('nama_mahasiswa', $keys, true)) {
                $detectedHeaderIdx = $i;
                break;
            }
        }

        $headers = array_map(fn ($c) => ImportNormalizer::normalizeHeaderKey($c), $rawRows[$detectedHeaderIdx]);
        $assocRows = [];

        foreach (array_slice($rawRows, $detectedHeaderIdx + 1) as $row) {
            $mapped = [];
            $hasAnyValue = false;
            foreach ($headers as $idx => $key) {
                if ($key === '') {
                    continue;
                }
                $val = $row[$idx] ?? null;
                if ($val !== null && trim((string) $val) !== '') {
                    $hasAnyValue = true;
                }
                $mapped[$key] = $val;
            }

            if ($hasAnyValue) {
                $assocRows[] = $mapped;
            }
        }

        return $assocRows;
    }

    /**
     * Menggabungkan dataset mahasiswa template, pendaftar MABA 2025/2026, dan alumni/sidang
     * secara header-driven, sanitasi kanonikal, koreksi NIM tertukar, dan pemisahan status wisuda vs revisi.
     */
    public function getMergedDataset(string $mhsPath, string $alumniPath): array
    {
        $templateRows = $this->parseSheetAsAssoc($mhsPath, 'Template Mahasiswa');
        $mabaRows = $this->parseSheetAsAssoc($mhsPath, 'Sheet1');
        $alumniRows = $this->parseSheetAsAssoc($alumniPath, 'Sheet1');

        $merged = [];
        $nameToNim = [];
        $nonNimIndex = 0;

        // 1. Sheet Template Mahasiswa (Master utama)
        foreach ($templateRows as $r) {
            $nim = ImportNormalizer::cleanNim($r['nim'] ?? null);
            $nama = ImportNormalizer::formatPersonName($r['nama_mahasiswa'] ?? null);

            if ($nim === null && $nama === null) {
                continue;
            }

            $stage = ImportNormalizer::classifyAcademicStage(
                $r['semester'] ?? null,
                $r['keterangan_status'] ?? null,
                $r['status'] ?? null
            );

            $key = $nim ?? ('NO_NIM_'.(++$nonNimIndex));
            $merged[$key] = [
                'nim' => $nim,
                'nama' => $nama ?? '',
                'jurusan' => ImportNormalizer::normalizeProgramStudi($r['program_studi'] ?? null) ?? '',
                'angkatan' => ImportNormalizer::normalizeAngkatanTs($r['tahun_masuk'] ?? null, $r['ganjil_genap'] ?? null, $nim) ?? '',
                'jenisKelamin' => ImportNormalizer::normalizeGender($r['jenis_kelamin'] ?? null),
                'nik' => ImportNormalizer::cleanNik($r['nik'] ?? null),
                'agama' => ImportNormalizer::normalizeAgama($r['agama'] ?? null),
                'noHp' => ImportNormalizer::cleanPhone($r['no_hp'] ?? null),
                'email' => ImportNormalizer::cleanEmail($r['email'] ?? null),
                'alamat' => ImportNormalizer::cleanText($r['alamat'] ?? null),
                'disabilitas' => $this->disabilitas->normalize(ImportNormalizer::cleanText($r['jenis_kebutuhan_khusus'] ?? null)) ?? 'Lainnya',
                'levelHambatan' => ImportNormalizer::cleanText($r['level_hambatan'] ?? null) ?? 'Sedang',
                'kemampuanMobilitas' => ImportNormalizer::cleanText($r['mobilitas'] ?? null),
                'kemampuanBahasa' => ImportNormalizer::cleanText($r['kemampuan_bahasa'] ?? null),
                'jalurMasuk' => ImportNormalizer::normalizeJalurMasuk($r['keterangan_tambahan'] ?? null) ?? 'Non Beasiswa',
                'namaAyah' => ImportNormalizer::formatPersonName($r['nama_ayah'] ?? null),
                'namaIbu' => ImportNormalizer::formatPersonName($r['nama_ibu'] ?? null),
                'pekerjaanAyah' => ImportNormalizer::cleanText($r['pekerjaan_ayah'] ?? null),
                'pekerjaanIbu' => ImportNormalizer::cleanText($r['pekerjaan_ibu'] ?? null),
                'noHpAyah' => ImportNormalizer::cleanPhone($r['no_hp_ayah'] ?? null),
                'noHpIbu' => ImportNormalizer::cleanPhone($r['no_hp_ibu'] ?? null),
                'status' => $stage['status'],
                'milestone_stage' => $stage,
                'jenisReguler' => ImportNormalizer::normalizeReguler($r['reguler'] ?? null) ?? 'Reguler A',
                'alumni_pekerjaan' => null,
                'alumni_instansi' => null,
            ];

            if ($nim !== null && $nama !== null) {
                $fp = ImportNormalizer::nameFingerprint($nama);
                if ($fp !== '') {
                    $nameToNim[$fp] = $nim;
                }
            }
        }

        // 2. Sheet MABA / Pendaftar Disabilitas (Sheet1 pada Workbook 1)
        foreach ($mabaRows as $r) {
            $nim = ImportNormalizer::cleanNim($r['nim'] ?? null);
            $nama = ImportNormalizer::formatPersonName($r['nama_mahasiswa'] ?? null);

            if ($nim === null && $nama === null) {
                continue;
            }

            $noHpRaw = ImportNormalizer::cleanText($r['no_hp'] ?? null);
            $stage = ImportNormalizer::classifyAcademicStage(null, $noHpRaw, null);
            $reg = ImportNormalizer::normalizeReguler($r['reguler'] ?? null);
            $prodi = ImportNormalizer::normalizeProgramStudi($r['program_studi'] ?? null, ImportNormalizer::cleanText($r['jenjang_s1_d3_d4'] ?? ($r['jenjang'] ?? null)));
            $jalur = ImportNormalizer::normalizeJalurMasuk($r['keterangan_tambahan'] ?? null);
            $noHp = $stage['status'] === 'nonaktif' ? null : ImportNormalizer::cleanPhone($noHpRaw);

            if ($nim === null) {
                // Mahasiswa mengundurkan diri tanpa NIM tetap masuk dengan status nonaktif (tanpa akun login)
                $key = 'NO_NIM_'.(++$nonNimIndex);
                $merged[$key] = [
                    'nim' => null,
                    'nama' => $nama ?? '',
                    'jurusan' => $prodi ?? '',
                    'angkatan' => '2026/2027 Ganjil',
                    'jenisKelamin' => ImportNormalizer::normalizeGender($r['jenis_kelamin'] ?? null),
                    'nik' => null,
                    'agama' => null,
                    'noHp' => null,
                    'email' => null,
                    'alamat' => null,
                    'disabilitas' => $this->disabilitas->normalize(ImportNormalizer::cleanText($r['jenis_kebutuhan_khusus'] ?? null)) ?? 'Lainnya',
                    'levelHambatan' => 'Sedang',
                    'kemampuanMobilitas' => null,
                    'kemampuanBahasa' => null,
                    'jalurMasuk' => $jalur ?? 'Non Beasiswa',
                    'namaAyah' => null,
                    'namaIbu' => null,
                    'pekerjaanAyah' => null,
                    'pekerjaanIbu' => null,
                    'noHpAyah' => null,
                    'noHpIbu' => null,
                    'status' => $stage['status'],
                    'milestone_stage' => $stage,
                    'jenisReguler' => $reg ?? 'Reguler A',
                    'alumni_pekerjaan' => null,
                    'alumni_instansi' => null,
                ];
                continue;
            }

            if (! isset($merged[$nim])) {
                $merged[$nim] = [
                    'nim' => $nim,
                    'nama' => $nama ?? '',
                    'jurusan' => $prodi ?? '',
                    'angkatan' => ImportNormalizer::normalizeAngkatanTs(null, 'Ganjil', $nim) ?? '2026/2027 Ganjil',
                    'jenisKelamin' => ImportNormalizer::normalizeGender($r['jenis_kelamin'] ?? null),
                    'nik' => null,
                    'agama' => null,
                    'noHp' => $noHp,
                    'email' => null,
                    'alamat' => null,
                    'disabilitas' => $this->disabilitas->normalize(ImportNormalizer::cleanText($r['jenis_kebutuhan_khusus'] ?? null)) ?? 'Lainnya',
                    'levelHambatan' => 'Sedang',
                    'kemampuanMobilitas' => null,
                    'kemampuanBahasa' => null,
                    'jalurMasuk' => $jalur ?? 'Non Beasiswa',
                    'namaAyah' => null,
                    'namaIbu' => null,
                    'pekerjaanAyah' => null,
                    'pekerjaanIbu' => null,
                    'noHpAyah' => null,
                    'noHpIbu' => null,
                    'status' => $stage['status'],
                    'milestone_stage' => $stage,
                    'jenisReguler' => $reg ?? 'Reguler A',
                    'alumni_pekerjaan' => null,
                    'alumni_instansi' => null,
                ];

                if ($nama !== null) {
                    $fp = ImportNormalizer::nameFingerprint($nama);
                    if ($fp !== '') {
                        $nameToNim[$fp] = $nim;
                    }
                }
            } else {
                if ($reg !== null) {
                    $merged[$nim]['jenisReguler'] = $reg;
                }
                if ($jalur !== null && empty($merged[$nim]['jalurMasuk'])) {
                    $merged[$nim]['jalurMasuk'] = $jalur;
                }
                if ($noHp !== null && empty($merged[$nim]['noHp'])) {
                    $merged[$nim]['noHp'] = $noHp;
                }
                if ($prodi !== null && empty($merged[$nim]['jurusan'])) {
                    $merged[$nim]['jurusan'] = $prodi;
                }
            }
        }

        // 3. Sheet Alumni / Lulusan / Sidang Disabilitas UNPAM (Workbook 2)
        foreach ($alumniRows as $r) {
            $rawNim = ImportNormalizer::cleanNim($r['nim'] ?? null);
            $nama = ImportNormalizer::formatPersonName($r['nama_mahasiswa'] ?? null);

            if ($rawNim === null && $nama === null) {
                continue;
            }

            $targetNim = $rawNim;
            $alumniFp = ImportNormalizer::nameFingerprint($nama);

            // Deteksi & koreksi otomatis NIM tertukar (mis. Siti Solihat memakai NIM Maulana Alfarisi)
            if ($targetNim !== null && isset($merged[$targetNim]) && $alumniFp !== '') {
                $existingFp = ImportNormalizer::nameFingerprint($merged[$targetNim]['nama']);
                if ($existingFp !== '' && ! $this->isSamePerson($existingFp, $alumniFp)) {
                    $resolvedByName = $this->findNimByName($nameToNim, $alumniFp);
                    if ($resolvedByName !== null) {
                        $targetNim = $resolvedByName;
                    }
                }
            } elseif (($targetNim === null || ! isset($merged[$targetNim])) && $alumniFp !== '') {
                $resolvedByName = $this->findNimByName($nameToNim, $alumniFp);
                if ($resolvedByName !== null) {
                    $targetNim = $resolvedByName;
                }
            }

            if ($targetNim === null || ! isset($merged[$targetNim])) {
                continue;
            }

            $stage = ImportNormalizer::classifyAcademicStage(
                $r['semester'] ?? null,
                $r['keterangan_status'] ?? null,
                $r['status'] ?? null,
                true
            );

            $merged[$targetNim]['status'] = $stage['status'];
            $merged[$targetNim]['milestone_stage'] = $stage;

            $reg = ImportNormalizer::normalizeReguler($r['reguler'] ?? null);
            if ($reg !== null) {
                $merged[$targetNim]['jenisReguler'] = $reg;
            }

            $pekerjaan = ImportNormalizer::cleanText($r['pekerjaan'] ?? null);
            if ($pekerjaan !== null) {
                $merged[$targetNim]['alumni_pekerjaan'] = $pekerjaan;
            }

            $instansi = ImportNormalizer::cleanText($r['nama_pt'] ?? null);
            if ($instansi !== null) {
                $merged[$targetNim]['alumni_instansi'] = $instansi;
            }

            $beasiswaCol = ImportNormalizer::normalizeJalurMasuk($r['beasiswa_non_beasiswa'] ?? ($r['keterangan_tambahan'] ?? null));
            if ($beasiswaCol !== null && ($beasiswaCol === 'Beasiswa Yayasan & ADiK' || empty($merged[$targetNim]['jalurMasuk']))) {
                $merged[$targetNim]['jalurMasuk'] = $beasiswaCol;
            }

            $prodi = ImportNormalizer::normalizeProgramStudi($r['program_studi'] ?? null, ImportNormalizer::cleanText($r['jenjang_s1_d3_d4'] ?? ($r['jenjang'] ?? null)));
            if ($prodi !== null && empty($merged[$targetNim]['jurusan'])) {
                $merged[$targetNim]['jurusan'] = $prodi;
            }
        }

        return $merged;
    }

    /**
     * Eksekusi reset data lama, migrasi master data baru, milestone Sempro/TA/Wisuda, dan user login.
     */
    public function executeSync(string $mhsPath, string $alumniPath): array
    {
        $dataset = $this->getMergedDataset($mhsPath, $alumniPath);

        return DB::transaction(function () use ($dataset) {
            $fredy = Mahasiswa::where('nim', self::FREDY_NIM)
                ->orWhere('idMahasiswa', self::FREDY_ID)
                ->first();

            $fredyId = $fredy?->idMahasiswa ?? self::FREDY_ID;

            // Bersihkan tabel relasi data mahasiswa lama (kecuali Fredy)
            Akademik::where('idMahasiswa', '!=', $fredyId)->delete();
            MilestoneAkademik::where('idMahasiswa', '!=', $fredyId)->delete();
            PencairanDana::where('idMahasiswa', '!=', $fredyId)->delete();
            TracerStudy::where('idMahasiswa', '!=', $fredyId)->delete();
            Beasiswa::where('idMahasiswa', '!=', $fredyId)->delete();
            Luaran::where('idMahasiswa', '!=', $fredyId)->delete();
            JadwalMahasiswa::where('idMahasiswa', '!=', $fredyId)->delete();
            Aspirasi::where('mahasiswa_id', '!=', $fredyId)->delete();
            PermohonanSurat::where('idMahasiswa', '!=', $fredyId)->delete();
            Keluarga::where('idMahasiswa', '!=', $fredyId)->delete();

            User::whereIn('role', ['mahasiswa', 'alumni'])
                ->where('username', '!=', self::FREDY_NIM)
                ->delete();

            Mahasiswa::where('idMahasiswa', '!=', $fredyId)
                ->where(fn ($q) => $q->whereNull('nim')->orWhere('nim', '!=', self::FREDY_NIM))
                ->delete();

            if ($fredy) {
                $fredy->save();
            }

            $importedMhs = 0;
            $importedAlumni = 0;
            $createdUsers = 0;
            $milestonesCreated = 0;

            foreach ($dataset as $item) {
                if (($item['nim'] ?? null) === self::FREDY_NIM) {
                    continue;
                }

                $isLulus = ($item['status'] === 'lulus');
                $targetRole = $isLulus ? 'alumni' : 'mahasiswa';

                $mhs = Mahasiswa::create([
                    'nim' => $item['nim'] ? mb_substr((string) $item['nim'], 0, 20) : null,
                    'nama' => mb_substr((string) $item['nama'], 0, 100),
                    'jurusan' => ! empty($item['jurusan']) ? mb_substr((string) $item['jurusan'], 0, 100) : null,
                    'angkatan' => ! empty($item['angkatan']) ? mb_substr((string) $item['angkatan'], 0, 50) : null,
                    'jenisKelamin' => $item['jenisKelamin'],
                    'nik' => ! empty($item['nik']) ? mb_substr((string) $item['nik'], 0, 20) : null,
                    'agama' => ! empty($item['agama']) ? mb_substr((string) $item['agama'], 0, 50) : null,
                    'noHp' => ! empty($item['noHp']) ? mb_substr((string) $item['noHp'], 0, 50) : null,
                    'email' => $item['email']
                        ? mb_substr((string) $item['email'], 0, 100)
                        : ($item['nim'] ? mb_substr($item['nim'].'@student.unpam.ac.id', 0, 100) : null),
                    'alamat' => $item['alamat'] ?? null,
                    'disabilitas' => mb_substr((string) $item['disabilitas'], 0, 255),
                    'jenisHambatan' => mb_substr((string) $item['disabilitas'], 0, 255),
                    'levelHambatan' => ! empty($item['levelHambatan']) ? mb_substr((string) $item['levelHambatan'], 0, 255) : 'Sedang',
                    'kemampuanMobilitas' => $item['kemampuanMobilitas'] ?? null,
                    'kemampuanBahasa' => $item['kemampuanBahasa'] ?? null,
                    'jalurMasuk' => ! empty($item['jalurMasuk']) ? mb_substr((string) $item['jalurMasuk'], 0, 255) : null,
                    'jenisReguler' => ! empty($item['jenisReguler']) ? mb_substr((string) $item['jenisReguler'], 0, 50) : null,
                    'status' => $item['status'],
                ]);

                if (! empty($item['namaAyah']) || ! empty($item['namaIbu'])) {
                    Keluarga::create([
                        'idMahasiswa' => $mhs->idMahasiswa,
                        'namaAyah' => ! empty($item['namaAyah']) ? mb_substr((string) $item['namaAyah'], 0, 100) : null,
                        'namaIbu' => ! empty($item['namaIbu']) ? mb_substr((string) $item['namaIbu'], 0, 100) : null,
                        'pekerjaanAyah' => ! empty($item['pekerjaanAyah']) ? mb_substr((string) $item['pekerjaanAyah'], 0, 100) : null,
                        'pekerjaanIbu' => ! empty($item['pekerjaanIbu']) ? mb_substr((string) $item['pekerjaanIbu'], 0, 100) : null,
                        'noHpAyah' => ! empty($item['noHpAyah']) ? mb_substr((string) $item['noHpAyah'], 0, 50) : null,
                        'noHpIbu' => ! empty($item['noHpIbu']) ? mb_substr((string) $item['noHpIbu'], 0, 50) : null,
                    ]);
                }

                // Sinkronisasi Milestone Akademik (Sempro / TA / Wisuda) untuk menu Pemantauan Akademik
                $stage = $item['milestone_stage'] ?? [];
                foreach (['sempro', 'sidang_skripsi', 'wisuda'] as $jenisMs) {
                    if (! empty($stage[$jenisMs])) {
                        MilestoneAkademik::create([
                            'idMahasiswa' => $mhs->idMahasiswa,
                            'jenis' => $jenisMs,
                            'tanggal_daftar' => now()->toDateString(),
                            'status' => $stage[$jenisMs],
                            'catatan_admin' => $stage['catatan'] ?? null,
                        ]);
                        $milestonesCreated++;
                    }
                }

                // Jika Alumni (sudah lulus / wisuda): simpan record Tracer Study
                if ($isLulus) {
                    $hasJob = ! empty($item['alumni_pekerjaan']) || ! empty($item['alumni_instansi']);
                    TracerStudy::create([
                        'idMahasiswa' => $mhs->idMahasiswa,
                        'statusPekerjaan' => $hasJob ? 'Bekerja' : 'Belum Bekerja',
                        'namaInstansi' => mb_substr($item['alumni_instansi'] ?: 'Belum Mengisi', 0, 150),
                        'jabatan' => mb_substr($item['alumni_pekerjaan'] ?: 'Belum Mengisi', 0, 100),
                        'bidangPekerjaan' => $hasJob ? 'Pendidikan & Layanan Masyarakat' : null,
                        'masaTungguBulan' => 3,
                        'kesesuaianBidang' => 'Sesuai',
                        'pendapatanBulanan' => $hasJob ? '3.000.000 - 5.000.000' : '0',
                    ]);
                    $importedAlumni++;
                }

                // Buat akun login otomatis hanya bagi mahasiswa/alumni yang memiliki NIM dan bukan nonaktif
                if (! empty($item['nim']) && $item['status'] !== 'nonaktif') {
                    $defaultPass = StudentAccountService::defaultPasswordForNim($item['nim']);
                    $user = User::create([
                        'username' => $item['nim'],
                        'email' => $mhs->email,
                        'password' => Hash::make($defaultPass),
                        'role' => $targetRole,
                        'idMahasiswa' => $mhs->idMahasiswa,
                        'status' => 'aktif',
                    ]);

                    try {
                        $user->assignRole($targetRole);
                    } catch (\Throwable) {
                    }

                    $createdUsers++;
                }

                $importedMhs++;
            }

            return [
                'total_mahasiswa' => Mahasiswa::count(),
                'total_alumni' => $importedAlumni,
                'total_users_created' => $createdUsers,
                'total_milestones_created' => $milestonesCreated,
                'fredy_preserved' => Mahasiswa::where('nim', self::FREDY_NIM)->exists(),
                'fredy_user_preserved' => User::where('username', self::FREDY_NIM)->exists(),
            ];
        });
    }

    private function isSamePerson(string $fpA, string $fpB): bool
    {
        if ($fpA === $fpB) {
            return true;
        }

        similar_text($fpA, $fpB, $percent);

        return $percent >= 80.0;
    }

    private function findNimByName(array $nameToNim, string $targetFp): ?string
    {
        if (isset($nameToNim[$targetFp])) {
            return $nameToNim[$targetFp];
        }

        foreach ($nameToNim as $fp => $nim) {
            if ($this->isSamePerson($fp, $targetFp)) {
                return $nim;
            }
        }

        return null;
    }
}
