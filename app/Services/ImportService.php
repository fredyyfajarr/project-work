<?php

namespace App\Services;

use App\Models\Akademik;
use App\Models\Keluarga;
use App\Models\Luaran;
use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Support\ImportNormalizer;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use PhpOffice\PhpSpreadsheet\IOFactory;
use Throwable;

/**
 * Plumbing import Excel (preview + eksekusi) untuk mahasiswa,
 * akademik, dan luaran. Controller tetap tipis: validasi file
 * via FormRequest/validate, eksekusi via service ini.
 */
class ImportService
{
    public function __construct(
        private readonly DisabilitasService $disabilitas,
        private readonly StudentAccountService $accounts,
    ) {
    }

    /** @return array{mapped: array, stats: array, headers: array} */
    public function previewMahasiswa(UploadedFile $file): array
    {
        $rows = IOFactory::load($file->getRealPath())->getActiveSheet()->toArray(null, true, false, false);
        abort_if(count($rows) < 2, 422, 'File kosong / tidak valid.');

        $rawHeaders = array_map(fn ($h) => ImportNormalizer::normalizeHeaderKey($h), $rows[0]);
        $mapped = [];
        $stats = ['total' => 0, 'valid' => 0, 'invalid' => 0];
        $seenNims = [];

        foreach (array_slice($rows, 1) as $r) {
            $row = [];
            foreach ($rawHeaders as $idx => $key) {
                if ($key !== '') {
                    $row[$key] = $r[$idx] ?? null;
                }
            }

            $nim = ImportNormalizer::cleanNim($row['nim'] ?? null);
            $nama = ImportNormalizer::formatPersonName($row['nama_mahasiswa'] ?? ($row['nama'] ?? null));

            // Lewati baris yang sepenuhnya kosong
            if ($nim === null && $nama === null) {
                continue;
            }

            $stage = ImportNormalizer::classifyAcademicStage(
                $row['semester'] ?? null,
                $row['keterangan_status'] ?? null,
                $row['status'] ?? null
            );

            $stats['total']++;
            $errors = [];

            if ($nim === null && $stage['status'] !== 'nonaktif') {
                $errors[] = 'NIM kosong';
            }
            if ($nama === null) {
                $errors[] = 'Nama kosong';
            }
            if ($nim !== null && Mahasiswa::where('nim', $nim)->exists()) {
                $errors[] = 'NIM sudah ada (duplikat)';
            } elseif ($nim !== null && isset($seenNims[$nim])) {
                $errors[] = 'NIM duplikat di dalam file Excel';
            }

            if ($nim !== null) {
                $seenNims[$nim] = true;
            }

            $angkatanTs = ImportNormalizer::normalizeAngkatanTs(
                $row['tahun_masuk'] ?? ($row['angkatan'] ?? null),
                $row['ganjil_genap'] ?? null,
                $nim
            );

            $row['nim'] = $nim;
            $row['nama_mahasiswa'] = $nama;
            $row['program_studi'] = ImportNormalizer::normalizeProgramStudi($row['program_studi'] ?? null, $row['jenjang'] ?? null);
            $row['tahun_masuk'] = $angkatanTs;
            $row['jenis_kelamin'] = ImportNormalizer::normalizeGender($row['jenis_kelamin'] ?? null);
            $row['nik'] = ImportNormalizer::cleanNik($row['nik'] ?? null);
            $row['agama'] = ImportNormalizer::normalizeAgama($row['agama'] ?? null);
            $row['no_hp'] = ImportNormalizer::cleanPhone($row['no_hp'] ?? null);
            $row['email'] = ImportNormalizer::cleanEmail($row['email'] ?? null);
            $row['alamat'] = ImportNormalizer::cleanText($row['alamat'] ?? null);
            $row['jenis_kebutuhan_khusus'] = $this->disabilitas->normalize(ImportNormalizer::cleanText($row['jenis_kebutuhan_khusus'] ?? null));
            $row['level_hambatan'] = ImportNormalizer::cleanText($row['level_hambatan'] ?? null) ?? 'Sedang';
            $row['mobilitas'] = ImportNormalizer::cleanText($row['mobilitas'] ?? null);
            $row['kemampuan_bahasa'] = ImportNormalizer::cleanText($row['kemampuan_bahasa'] ?? null);
            $row['keterangan_tambahan'] = ImportNormalizer::normalizeJalurMasuk($row['keterangan_tambahan'] ?? null) ?? 'Non Beasiswa';
            $row['reguler'] = ImportNormalizer::normalizeReguler($row['reguler'] ?? null);
            $row['nama_ayah'] = ImportNormalizer::formatPersonName($row['nama_ayah'] ?? null);
            $row['nama_ibu'] = ImportNormalizer::formatPersonName($row['nama_ibu'] ?? null);
            $row['pekerjaan_ayah'] = ImportNormalizer::cleanText($row['pekerjaan_ayah'] ?? null);
            $row['pekerjaan_ibu'] = ImportNormalizer::cleanText($row['pekerjaan_ibu'] ?? null);
            $row['no_hp_ayah'] = ImportNormalizer::cleanPhone($row['no_hp_ayah'] ?? null);
            $row['no_hp_ibu'] = ImportNormalizer::cleanPhone($row['no_hp_ibu'] ?? null);
            $row['status_akademik'] = $stage['status'];
            $row['milestone_stage'] = $stage;

            $status = empty($errors) ? 'valid' : 'invalid';
            $stats[$status]++;
            $mapped[] = ['data' => $row, 'status' => $status, 'errors' => $errors];
        }

        return ['mapped' => $mapped, 'stats' => $stats, 'headers' => array_values(array_filter($rawHeaders))];
    }

    /** @return array{berhasil: int, gagal: int} */
    public function importMahasiswa(array $mapped): array
    {
        $berhasil = 0;
        $gagal = 0;

        DB::transaction(function () use ($mapped, &$berhasil, &$gagal) {
            foreach ($mapped as $item) {
                if (($item['status'] ?? null) !== 'valid') {
                    $gagal++;
                    continue;
                }
                try {
                    $row = $item['data'];
                    $nim = ImportNormalizer::cleanNim($row['nim'] ?? null);
                    $jenis = $this->disabilitas->normalize($row['jenis_kebutuhan_khusus'] ?? null);
                    $stage = $row['milestone_stage'] ?? ImportNormalizer::classifyAcademicStage($row['semester'] ?? null);
                    $statusMhs = $row['status_akademik'] ?? ($stage['status'] ?? 'aktif');

                    $m = Mahasiswa::create([
                        'nim' => $nim,
                        'nama' => mb_substr((string) ($row['nama_mahasiswa'] ?? ''), 0, 100),
                        'jurusan' => $row['program_studi'] ?? null,
                        'angkatan' => $row['tahun_masuk'] ?? null,
                        'jalurMasuk' => $row['keterangan_tambahan'] ?? 'Non Beasiswa',
                        'jenisReguler' => $row['reguler'] ?? null,
                        'jenisKelamin' => $row['jenis_kelamin'] ?? null,
                        'nik' => $row['nik'] ?? null,
                        'agama' => $row['agama'] ?? null,
                        'noHp' => $row['no_hp'] ?? null,
                        'email' => $row['email'] ?? null,
                        'alamat' => $row['alamat'] ?? null,
                        'disabilitas' => $jenis,
                        'jenisHambatan' => $jenis,
                        'levelHambatan' => $row['level_hambatan'] ?? 'Sedang',
                        'kemampuanMobilitas' => $row['mobilitas'] ?? null,
                        'kemampuanBahasa' => $row['kemampuan_bahasa'] ?? null,
                        'status' => $statusMhs,
                    ]);

                    if ($nim !== null && $statusMhs !== 'nonaktif') {
                        $this->accounts->syncOne($m, true);
                    }

                    Keluarga::create([
                        'idMahasiswa' => $m->idMahasiswa,
                        'namaAyah' => $row['nama_ayah'] ?? null,
                        'namaIbu' => $row['nama_ibu'] ?? null,
                        'pekerjaanAyah' => $row['pekerjaan_ayah'] ?? null,
                        'pekerjaanIbu' => $row['pekerjaan_ibu'] ?? null,
                        'noHpAyah' => $row['no_hp_ayah'] ?? null,
                        'noHpIbu' => $row['no_hp_ibu'] ?? null,
                    ]);

                    // Sinkronisasi milestone Sempro / TA / Wisuda bila terdeteksi dari kolom Semester
                    foreach (['sempro', 'sidang_skripsi', 'wisuda'] as $jenisMs) {
                        if (! empty($stage[$jenisMs])) {
                            MilestoneAkademik::create([
                                'idMahasiswa' => $m->idMahasiswa,
                                'jenis' => $jenisMs,
                                'tanggal_daftar' => now()->toDateString(),
                                'status' => $stage[$jenisMs],
                                'catatan_admin' => $stage['catatan'] ?? null,
                            ]);
                        }
                    }

                    $berhasil++;
                } catch (Throwable) {
                    $gagal++;
                }
            }
        });

        return compact('berhasil', 'gagal');
    }

    /** @return array{mapped: array, valid: int, invalid: int} */
    public function previewAkademik(UploadedFile $file): array
    {
        $rows = IOFactory::load($file->getRealPath())->getActiveSheet()->toArray();
        abort_if(count($rows) < 2, 422, 'File kosong / tidak valid.');

        $header = array_map(fn ($h) => strtolower(trim((string) $h)), $rows[0]);
        $mapped = [];
        $valid = 0;
        $invalid = 0;

        foreach (array_slice($rows, 1) as $row) {
            $data = array_combine($header, array_pad($row, count($header), null));

            // Lewati baris kosong di Excel
            if (empty(trim((string) ($data['nim'] ?? ''))) && empty(trim((string) ($data['semester'] ?? '')))) {
                continue;
            }

            $errors = [];
            $nim = ImportNormalizer::cleanNim($data['nim'] ?? null) ?? '';
            $semester = trim((string) ($data['semester'] ?? ''));
            $ipsRaw = str_replace(',', '.', trim((string) ($data['ips'] ?? '')));
            $ipkRaw = str_replace(',', '.', trim((string) ($data['ipk'] ?? '')));

            $data['nim'] = $nim;
            $data['semester'] = $semester;
            $data['ips'] = $ipsRaw;
            $data['ipk'] = $ipkRaw;

            $mahasiswa = $nim ? Mahasiswa::where('nim', $nim)->first() : null;
            if (! $mahasiswa) {
                $errors[] = 'NIM tidak ditemukan di sistem LLD';
            } else {
                $data['nama_mahasiswa'] = $mahasiswa->nama;
                if (Akademik::where('idMahasiswa', $mahasiswa->idMahasiswa)->where('semester', $semester)->exists()) {
                    $errors[] = 'Nilai semester '.$semester.' sudah ada';
                }
            }

            if (! is_numeric($ipsRaw) || (float) $ipsRaw < 0 || (float) $ipsRaw > 4) {
                $errors[] = 'IPS harus angka antara 0.00 - 4.00';
            }
            if (! is_numeric($ipkRaw) || (float) $ipkRaw < 0 || (float) $ipkRaw > 4) {
                $errors[] = 'IPK harus angka antara 0.00 - 4.00';
            }

            $status = empty($errors) ? 'valid' : 'invalid';
            $status === 'valid' ? $valid++ : $invalid++;
            $mapped[] = [
                'status' => $status,
                'error' => implode(', ', $errors),
                'data' => $data,
                'nama' => $mahasiswa->nama ?? ($data['nama_mahasiswa'] ?? '-'),
            ];
        }

        return compact('mapped', 'valid', 'invalid');
    }

    /** @return array{berhasil: int, gagal: int} */
    public function importAkademik(array $mapped): array
    {
        $berhasil = 0;
        $gagal = 0;

        foreach ($mapped as $item) {
            if (($item['status'] ?? null) !== 'valid') {
                $gagal++;
                continue;
            }
            $mahasiswa = Mahasiswa::where('nim', $item['data']['nim'] ?? null)->first();
            if (! $mahasiswa) {
                $gagal++;
                continue;
            }
            Akademik::create(['idMahasiswa' => $mahasiswa->idMahasiswa, 'semester' => $item['data']['semester'], 'ips' => $item['data']['ips'], 'ipk' => $item['data']['ipk']]);
            $berhasil++;
        }

        return compact('berhasil', 'gagal');
    }

    public function previewLuaran(UploadedFile $file): array
    {
        $rows = IOFactory::load($file->getRealPath())->getActiveSheet()->toArray();
        $preview = [];

        foreach (array_slice($rows, 1) as $row) {
            if (empty($row[0])) {
                continue;
            }
            $nim = ImportNormalizer::cleanNim($row[0]) ?? '';
            $mahasiswa = $nim !== '' ? Mahasiswa::where('nim', $nim)->first() : null;
            $preview[] = [
                'nim' => $nim, 'judul' => $row[1] ?? '', 'jenisLuaran' => $row[2] ?? '', 'tingkat' => $row[3] ?? '',
                'tahun' => $row[4] ?? '', 'deskripsi' => $row[5] ?? '', 'fileBukti' => $row[6] ?? '',
                'valid' => (bool) $mahasiswa,
                'duplicate' => $mahasiswa ? Luaran::where('idMahasiswa', $mahasiswa->idMahasiswa)->where('judul', $row[1] ?? '')->exists() : false,
            ];
        }

        return $preview;
    }

    public function importLuaran(array $preview): void
    {
        foreach ($preview as $item) {
            if (! ($item['valid'] ?? false) || ($item['duplicate'] ?? false)) {
                continue;
            }
            $mahasiswa = Mahasiswa::where('nim', $item['nim'])->first();
            if (! $mahasiswa) {
                continue;
            }
            Luaran::create(['idMahasiswa' => $mahasiswa->idMahasiswa, 'judul' => $item['judul'], 'jenisLuaran' => $item['jenisLuaran'], 'tingkat' => $item['tingkat'], 'tahun' => $item['tahun'], 'deskripsi' => $item['deskripsi'], 'fileBukti' => $item['fileBukti'], 'status' => 'diterima']);
        }
    }
}
