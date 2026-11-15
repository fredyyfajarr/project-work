<?php

namespace App\Services;

use App\Models\Aspirasi;
use App\Models\Akademik;
use App\Models\Beasiswa;
use App\Models\JadwalMahasiswa;
use App\Models\Keluarga;
use App\Models\Luaran;
use App\Models\Mahasiswa;
use App\Models\PermohonanSurat;
use App\Models\TracerStudy;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use ZipArchive;

class MasterDataImportService
{
    public const FREDY_NIM = '231011400245';
    public const FREDY_ID = 237;

    /**
     * Membaca sheet file .xlsx menggunakan ZipArchive dan SimpleXML (Native PHP)
     */
    public function parseSheet(string $path, string $sheetName): array
    {
        $zip = new ZipArchive();
        if ($zip->open($path) !== true) {
            throw new \RuntimeException("Tidak dapat membuka file Excel: {$path}");
        }

        // 1. Baca sharedStrings.xml jika ada
        $sharedStrings = [];
        $ns = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        $ssXml = $zip->getFromName('xl/sharedStrings.xml');
        if ($ssXml !== false) {
            $sXmlObj = simplexml_load_string($ssXml);
            $sXmlObj->registerXPathNamespace('ns', $ns);
            foreach ($sXmlObj->xpath('//ns:si') as $si) {
                $si->registerXPathNamespace('ns', $ns);
                $tNodes = $si->xpath('.//ns:t');
                $str = '';
                foreach ($tNodes as $t) {
                    $str .= (string) $t;
                }
                $sharedStrings[] = $str;
            }
        }

        // 2. Temukan target path sheet dari workbook.xml dan rels
        $wbXml = simplexml_load_string($zip->getFromName('xl/workbook.xml'));
        $wbXml->registerXPathNamespace('ns', $ns);
        $sheetRId = null;
        foreach ($wbXml->xpath('//ns:sheet') as $sheet) {
            if ((string) $sheet['name'] === $sheetName) {
                $sheetRId = (string) $sheet->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships')['id'];
                break;
            }
        }

        if (! $sheetRId) {
            $zip->close();
            throw new \RuntimeException("Sheet '{$sheetName}' tidak ditemukan di {$path}");
        }

        $relsXml = simplexml_load_string($zip->getFromName('xl/_rels/workbook.xml.rels'));
        $relsXml->registerXPathNamespace('r', 'http://schemas.openxmlformats.org/package/2006/relationships');
        $sheetPath = null;
        foreach ($relsXml->xpath('//r:Relationship') as $rel) {
            if ((string) $rel['Id'] === $sheetRId) {
                $target = (string) $rel['Target'];
                $sheetPath = str_starts_with($target, 'xl/') ? $target : 'xl/'.$target;
                break;
            }
        }

        $sheetXmlStr = $zip->getFromName($sheetPath);
        $zip->close();

        if (! $sheetXmlStr) {
            throw new \RuntimeException("Konten sheet tidak ditemukan pada {$sheetPath}");
        }

        $sheetXml = simplexml_load_string($sheetXmlStr);
        $sheetXml->registerXPathNamespace('ns', $ns);

        $rows = [];
        foreach ($sheetXml->xpath('//ns:row') as $row) {
            $row->registerXPathNamespace('ns', $ns);
            $cells = [];
            foreach ($row->xpath('ns:c') as $c) {
                $c->registerXPathNamespace('ns', $ns);
                $vNodes = $c->xpath('ns:v');
                $v = ! empty($vNodes) ? (string) $vNodes[0] : '';
                $tAttr = (string) $c['t'];
                if ($tAttr === 's' && is_numeric($v)) {
                    $idx = (int) $v;
                    $val = $sharedStrings[$idx] ?? $v;
                } else {
                    $val = $v;
                }
                $cells[] = trim($val);
            }
            $rows[] = $cells;
        }

        return $rows;
    }

    /**
     * Menggabungkan dataset mahasiswa template, maba 2025/2026, dan alumni secara dedup (Zero Redundancy)
     */
    public function getMergedDataset(string $mhsPath, string $alumniPath): array
    {
        $templateRows = $this->parseSheet($mhsPath, 'Template Mahasiswa');
        $mabaRows = $this->parseSheet($mhsPath, 'Sheet1');
        $alumniRows = $this->parseSheet($alumniPath, 'Sheet1');

        $merged = [];

        // 1. Sheet Template Mahasiswa (156 data)
        foreach (array_slice($templateRows, 1) as $r) {
            if (empty($r) || empty($r[0])) {
                continue;
            }
            $nim = (string) $r[0];
            $merged[$nim] = [
                'nim' => $nim,
                'nama' => $r[1] ?? '',
                'jurusan' => $r[2] ?? '',
                'angkatan' => $r[3] ?? '',
                'jenisKelamin' => $this->normalizeGender($r[4] ?? 'Laki-laki'),
                'nik' => $r[5] ?? '',
                'agama' => $r[6] ?? '',
                'noHp' => $r[7] ?? '',
                'email' => $r[8] ?? '',
                'alamat' => $r[9] ?? '',
                'disabilitas' => $this->normalizeDisabilitas($r[10] ?? 'Lainnya'),
                'levelHambatan' => ! empty($r[11]) ? $r[11] : 'Sedang',
                'kemampuanMobilitas' => $r[12] ?? '',
                'kemampuanBahasa' => $r[13] ?? '',
                'jalurMasuk' => $r[14] ?? '',
                'namaAyah' => $r[15] ?? '',
                'namaIbu' => $r[16] ?? '',
                'pekerjaanAyah' => $r[17] ?? '',
                'pekerjaanIbu' => $r[18] ?? '',
                'noHpAyah' => $r[19] ?? '',
                'noHpIbu' => $r[20] ?? '',
                'status' => 'aktif',
                'jenisReguler' => 'Reguler A',
                'alumni_pekerjaan' => '',
                'alumni_instansi' => '',
            ];
        }

        // 2. Sheet MABA 2025/2026 (Sheet1)
        foreach (array_slice($mabaRows, 2) as $r) {
            if (count($r) < 4 || empty($r[2])) {
                continue;
            }
            $nim = (string) $r[2];
            $reg = ! empty($r[5]) ? 'Reguler '.trim($r[5]) : 'Reguler A';

            if (! isset($merged[$nim])) {
                $merged[$nim] = [
                    'nim' => $nim,
                    'nama' => $r[3] ?? '',
                    'jurusan' => str_replace("\n", ' ', $r[6] ?? ''),
                    'angkatan' => '2025/2026 Ganjil',
                    'jenisKelamin' => $this->normalizeGender($r[4] ?? 'Laki-laki'),
                    'nik' => '',
                    'agama' => '',
                    'noHp' => $r[10] ?? '',
                    'email' => '',
                    'alamat' => '',
                    'disabilitas' => $this->normalizeDisabilitas($r[8] ?? 'Lainnya'),
                    'levelHambatan' => 'Sedang',
                    'kemampuanMobilitas' => '',
                    'kemampuanBahasa' => '',
                    'jalurMasuk' => $r[9] ?? '',
                    'namaAyah' => '',
                    'namaIbu' => '',
                    'pekerjaanAyah' => '',
                    'pekerjaanIbu' => '',
                    'noHpAyah' => '',
                    'noHpIbu' => '',
                    'status' => 'aktif',
                    'jenisReguler' => $reg,
                    'alumni_pekerjaan' => '',
                    'alumni_instansi' => '',
                ];
            } else {
                if (! empty($r[5])) {
                    $merged[$nim]['jenisReguler'] = $reg;
                }
                if (! empty($r[9]) && empty($merged[$nim]['jalurMasuk'])) {
                    $merged[$nim]['jalurMasuk'] = $r[9];
                }
                if (! empty($r[10]) && empty($merged[$nim]['noHp'])) {
                    $merged[$nim]['noHp'] = $r[10];
                }
            }
        }

        // 3. Sheet Alumni Disabilitas UNPAM (30 data)
        foreach (array_slice($alumniRows, 1) as $r) {
            if (count($r) < 4 || empty($r[3])) {
                continue;
            }
            $nim = (string) $r[3];
            if (isset($merged[$nim])) {
                $merged[$nim]['status'] = 'lulus';
                if (! empty($r[5])) {
                    $merged[$nim]['jenisReguler'] = 'Reguler '.trim($r[5]);
                }
                if (! empty($r[12])) {
                    $merged[$nim]['alumni_pekerjaan'] = trim($r[12]);
                }
                if (! empty($r[13])) {
                    $merged[$nim]['alumni_instansi'] = trim($r[13]);
                }
                if (! empty($r[14]) && empty($merged[$nim]['jalurMasuk'])) {
                    $merged[$nim]['jalurMasuk'] = trim($r[14]);
                }
            }
        }

        return $merged;
    }

    /**
     * Eksekusi reset data lama, migrasi master data baru, dan create user login (Clean & Safe)
     */
    public function executeSync(string $mhsPath, string $alumniPath): array
    {
        $dataset = $this->getMergedDataset($mhsPath, $alumniPath);

        return DB::transaction(function () use ($dataset) {
            // 1. Verifikasi dan proteksi data Fredy Fajar Adi Putra
            $fredy = Mahasiswa::where('nim', self::FREDY_NIM)
                ->orWhere('idMahasiswa', self::FREDY_ID)
                ->first();

            $fredyUser = User::where('username', self::FREDY_NIM)->first();

            // 2. Bersihkan tabel relasi data mahasiswa lama (kecuali Fredy)
            Akademik::where('idMahasiswa', '!=', self::FREDY_ID)->delete();
            TracerStudy::where('idMahasiswa', '!=', self::FREDY_ID)->delete();
            Beasiswa::where('idMahasiswa', '!=', self::FREDY_ID)->delete();
            Luaran::where('idMahasiswa', '!=', self::FREDY_ID)->delete();
            JadwalMahasiswa::where('idMahasiswa', '!=', self::FREDY_ID)->delete();
            Aspirasi::where('mahasiswa_id', '!=', self::FREDY_ID)->delete();
            PermohonanSurat::where('idMahasiswa', '!=', self::FREDY_ID)->delete();
            Keluarga::where('idMahasiswa', '!=', self::FREDY_ID)->delete();

            // 3. Bersihkan akun user mahasiswa lama (kecuali Fredy dan staf/admin)
            User::whereIn('role', ['mahasiswa', 'alumni'])
                ->where('username', '!=', self::FREDY_NIM)
                ->delete();

            // 4. Bersihkan tabel master mahasiswa lama (kecuali Fredy)
            Mahasiswa::where('idMahasiswa', '!=', self::FREDY_ID)
                ->where('nim', '!=', self::FREDY_NIM)
                ->delete();

            // Pastikan Fredy tetap berstatus lulus / aktif sesuai kebutuhan testing user
            if ($fredy) {
                $fredy->save();
            }

            $importedMhs = 0;
            $importedAlumni = 0;
            $createdUsers = 0;

            // 5. Masukkan seluruh dataset baru
            foreach ($dataset as $nim => $item) {
                if ($nim === self::FREDY_NIM) {
                    continue; // Lindungi akun testing Fredy
                }

                $isLulus = ($item['status'] === 'lulus');
                $targetRole = $isLulus ? 'alumni' : 'mahasiswa';

                $mhs = Mahasiswa::create([
                    'nim' => mb_substr((string) $item['nim'], 0, 20),
                    'nama' => mb_substr((string) $item['nama'], 0, 100),
                    'jurusan' => mb_substr((string) $item['jurusan'], 0, 100),
                    'angkatan' => mb_substr((string) $item['angkatan'], 0, 50),
                    'jenisKelamin' => $item['jenisKelamin'],
                    'nik' => ! empty($item['nik']) ? mb_substr((string) $item['nik'], 0, 20) : null,
                    'agama' => ! empty($item['agama']) ? mb_substr((string) $item['agama'], 0, 50) : null,
                    'noHp' => ! empty($item['noHp']) ? mb_substr((string) $item['noHp'], 0, 50) : null,
                    'email' => mb_substr(! empty($item['email']) ? $item['email'] : ($item['nim'].'@student.unpam.ac.id'), 0, 100),
                    'alamat' => $item['alamat'] ?? null,
                    'disabilitas' => mb_substr((string) $item['disabilitas'], 0, 255),
                    'jenisHambatan' => mb_substr((string) $item['disabilitas'], 0, 255),
                    'levelHambatan' => ! empty($item['levelHambatan']) ? mb_substr((string) $item['levelHambatan'], 0, 255) : 'Sedang',
                    'kemampuanMobilitas' => $item['kemampuanMobilitas'] ?? null,
                    'kemampuanBahasa' => $item['kemampuanBahasa'] ?? null,
                    'jalurMasuk' => ! empty($item['jalurMasuk']) ? mb_substr((string) $item['jalurMasuk'], 0, 255) : null,
                    'jenisReguler' => mb_substr((string) $item['jenisReguler'], 0, 50),
                    'status' => $item['status'],
                ]);

                // Simpan data keluarga jika ada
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

                // Jika Alumni (Lulus): Simpan record Tracer Study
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

                // Buat Akun User Mahasiswa / Alumni Otomatis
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
                $importedMhs++;
            }

            return [
                'total_mahasiswa' => Mahasiswa::count(),
                'total_alumni' => $importedAlumni,
                'total_users_created' => $createdUsers,
                'fredy_preserved' => Mahasiswa::where('nim', self::FREDY_NIM)->exists(),
                'fredy_user_preserved' => User::where('username', self::FREDY_NIM)->exists(),
            ];
        });
    }

    private function normalizeGender(string $raw): string
    {
        $val = strtolower(trim($raw));
        if ($val === 'l' || str_contains($val, 'laki')) {
            return 'Laki-laki';
        }
        if ($val === 'p' || str_contains($val, 'perempuan')) {
            return 'Perempuan';
        }

        return 'Laki-laki';
    }

    private function normalizeDisabilitas(string $raw): string
    {
        $val = trim($raw);
        if (stripos($val, 'netra') !== false) {
            return 'Netra';
        }
        if (stripos($val, 'rungu') !== false || stripos($val, 'tuli') !== false) {
            return 'Rungu';
        }
        if (stripos($val, 'daksa') !== false) {
            return 'Daksa';
        }
        if (stripos($val, 'grahita') !== false) {
            return 'Grahita';
        }
        if (stripos($val, 'autis') !== false) {
            return 'Autis';
        }

        return $val !== '' ? $val : 'Lainnya';
    }
}
