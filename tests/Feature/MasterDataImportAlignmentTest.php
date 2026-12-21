<?php

namespace Tests\Feature;

use App\Models\Keluarga;
use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Models\TracerStudy;
use App\Models\User;
use App\Services\DisabilitasService;
use App\Services\ImportService;
use App\Services\MasterDataImportService;
use App\Services\StudentAccountService;
use App\Support\ImportNormalizer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use Tests\TestCase;

class MasterDataImportAlignmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_normalizer_handles_title_case_ts_phones_nims_and_disabilitas(): void
    {
        $this->assertSame('Elsa Salsabila', ImportNormalizer::formatPersonName('Elsa salsabila'));
        $this->assertSame('M. Adam Najil Hakim', ImportNormalizer::formatPersonName('M.Adam Najil Hakim'));
        $this->assertSame('A. Muh. Moudzan Maulidan', ImportNormalizer::formatPersonName('A.Muh. Moudzan maulidan'));
        $this->assertSame('Moh. Ardiansyah', ImportNormalizer::formatPersonName('Moh. Ardiansyah (tidak beasiswa)'));
        $this->assertSame('Dita Irvandi, S.E.', ImportNormalizer::formatPersonName('Dita Irvandi, S.E.'));
        $this->assertSame('Muhamad, M.Pd', ImportNormalizer::formatPersonName('Muhamad, M.Pd'));
        $this->assertSame('Aleh (Alm.)', ImportNormalizer::formatPersonName('Aleh (alm.)'));

        $this->assertSame('191011500243', ImportNormalizer::cleanNim("\u{00A0}191011500243"));
        $this->assertSame('231011401982', ImportNormalizer::cleanNim('231011401982.00'));

        $this->assertSame('081574774246', ImportNormalizer::cleanPhone('081574774246 & +628138272505'));
        $this->assertSame('085714022309', ImportNormalizer::cleanPhone('08571402-2309'));
        $this->assertSame('087823348922', ImportNormalizer::cleanPhone('87823348922'));
        $this->assertNull(ImportNormalizer::cleanPhone('-'));

        $this->assertSame('2026/2027 Ganjil', ImportNormalizer::normalizeAngkatanTs('2026', 'Ganjil'));
        $this->assertSame('2021/2022 Genap', ImportNormalizer::normalizeAngkatanTs('2021', 'Genap'));

        $this->assertSame('S1 Ilmu Komunikasi', ImportNormalizer::normalizeProgramStudi('Ilmu Komunikasi S1'));
        $this->assertSame('S2 Teknik Informatika', ImportNormalizer::normalizeProgramStudi('Teknik Informatika (S2)'));
        $this->assertSame('S1 Akuntansi', ImportNormalizer::normalizeProgramStudi('S1 Akutansi '));
        $this->assertNull(ImportNormalizer::normalizeProgramStudi('Wisuda ke 117'));
        $this->assertNull(ImportNormalizer::normalizeProgramStudi('Proses Revisi'));

        $dis = new DisabilitasService();
        $this->assertSame('Ganda / Multi', $dis->normalize('Tuna Daksa dan Rungu'));
        $this->assertSame('Wicara', $dis->normalize('Tuna Wicara'));
        $this->assertSame('Grahita', $dis->normalize('Tuna Grahita'));
        $this->assertSame('Netra', $dis->normalize('Disabilitas Netra'));
    }

    public function test_master_data_import_aligns_23col_template_maba_and_17col_alumni_with_stage_rules(): void
    {
        $mhsFile = tempnam(sys_get_temp_dir(), 'mhs_').'.xlsx';
        $alumniFile = tempnam(sys_get_temp_dir(), 'alu_').'.xlsx';

        // 1. Buat Workbook 1: Template Mahasiswa (23 kolom A..W) + Sheet1 Pendaftar (11 kolom A..K)
        $wb1 = new Spreadsheet();
        $tpl = $wb1->getActiveSheet();
        $tpl->setTitle('Template Mahasiswa');
        $tpl->fromArray([
            [
                'nim', 'nama_mahasiswa', 'program_studi', 'tahun_masuk', 'Semester', 'Gnjil/Genap',
                ' jenis_kelamin', 'nik', 'agama', 'no_hp', 'email', 'alamat',
                'jenis_kebutuhan_khusus', 'level_hambatan', 'mobilitas', 'kemampuan_bahasa',
                'keterangan_tambahan', 'nama_ayah', 'nama_ibu', 'pekerjaan_ayah',
                'pekerjaan_ibu', 'no_hp_ayah', 'no_hp_ibu',
            ],
            // 1. Sudah Lulus 2022
            [
                '171011402650', 'aris yohanes elean', 'S1 Teknik Informatika', 2017, '11 Lulus Thn 2022', 'Ganjil',
                'Laki-laki', null, 'Kristen Protestan', '081113804542', 'aris.yohanes@gmail.com ', 'Jakarta Selatan',
                'Tuna Netra', 'Total', 'Tongkat', 'Bahasa Indonesia',
                'Beasiswa Sasmita Jaya Group', 'SAMUEL KARUNDENG', 'SARIYATI YUNIKE', 'Pedagang', 'IRT', '087862536718', '081278364726',
            ],
            // 2. Siti Solihat (NIM asli 211010700189; di workbook alumni salah ketik jadi NIM Maulana)
            [
                '211010700189', 'siti solihat', 'S1 Sastra Indonesia', 2021, '11', 'Ganjil',
                'Perempuan', null, 'Islam', null, null, null,
                'Tuna Netra', null, null, null, 'Beasiswa Sasmita Jaya Group',
                null, null, null, null, null, null,
            ],
            // 3. Maulana Alfarisi (NIM 201011400438)
            [
                '201011400438', 'maulana alfarisi', 'S1 Teknik Informatika', 2020, '13', 'Ganjil',
                'Laki-laki', null, 'Islam', null, null, null,
                'Tuna Daksa', null, null, null, 'Non Beasiswa',
                null, null, null, null, null, null,
            ],
            // 4. Mahasiswa Proses Revisi (belum wisuda -> wajib tetap aktif + milestone TA diproses)
            [
                '221010502889', 'agung laksono', 'S1 Manajemen', 2022, '9', 'Ganjil',
                'Laki-laki', null, 'Islam', '085806777717', null, 'Way Kanan',
                'Tuna Netra', 'Total', 'Tongkat', 'Bahasa Indonesia', 'Beasiswa Sasmita Jaya Group',
                null, null, null, null, null, null,
            ],
            // 5. Mahasiswa Menunggu Wisuda (belum wisuda -> wajib tetap aktif + milestone wisuda terdaftar)
            [
                '221010700180', 'aini dhuha hidayah', 'S1 Sastra Indonesia', 2022, '8 (Menunggu Wisuda 135)', 'Genap',
                'Perempuan', null, 'Islam', '083872051105', 'Ainidhuhahidayah@Gmail.Com', 'Jakarta Utara',
                'Tuna Netra', 'Low Vision', 'Tongkat', 'Bahasa Indonesia', 'Beasiswa Sasmita Jaya Group',
                null, null, null, null, null, null,
            ],
            // 6. Multi-disabilitas + NBSP NIM + nomor HP gabungan
            [
                "\u{00A0}211011401188", 'agus tri haryanto', 'Teknik Informatika S1', 2021, '11', 'Ganjil',
                'Laki-laki', null, 'Kristen', '08571402-2309', null, 'Tangerang',
                'Tuna Daksa dan Rungu', null, null, null, 'Non Beasiswa',
                'ade sumpena', 'siti ngaisah', 'Wirausaha', 'IRT', '081574774246 & +628138272505', '-',
            ],
        ]);

        $maba = $wb1->createSheet();
        $maba->setTitle('Sheet1');
        $maba->fromArray([
            ['DATA PENDAFTAR DISABILITAS 2025/2026'],
            ['NO', 'Nomor Pendaftaran', 'NIM', 'Nama Mahasiswa', 'Jenis Kelamin', 'Reg', 'Program Studi', 'Jenjang (S1,D3, D4)', 'Jenis Kebutuhan Khusus', 'Ket.', 'No Telphone'],
            [1, '261010035225', '261012400143', 'abdul halim dalimunte', 'Laki-laki', 'CS', "Pendidikan Guru Sekolah\nDasar S1", 'S1', 'Disabilitas Netra', 'Non Beasiswa', '87823348922'],
            [2, '261010035063', '261011500062', 'naysilla sarah', 'Perempuan', 'A', "Pendidikan Pancasila dan\nKewarganegaraan S1", 'S1', 'Disabilitas Netra', 'Beasiswa Sasmita Jaya Group', '81384916924'],
            [3, null, null, 'chaerul umam', 'Laki-laki', null, "Administrasi Negara\nSerang", 'S1', null, 'Non Beasiswa - SERANG', 'MENGUNDURKAN DIRI'],
        ]);
        (new Xlsx($wb1))->save($mhsFile);

        // 2. Buat Workbook 2: Alumni / Lulusan / Sidang (17 kolom A..Q)
        $wb2 = new Spreadsheet();
        $alu = $wb2->getActiveSheet();
        $alu->setTitle('Sheet1');
        $alu->fromArray([
            [
                'NO', 'Nama Mahasiswa', 'Jenis Kelamin', 'NIM', 'Tahun Masuk', 'Semester', 'Ganjil/Genap',
                'Reguler', 'Status', 'Keterangan Status', 'Program Studi', 'Jenjang (S1,D3,D4)',
                'Jenis Kebutuhan Khusus', 'Keterangan tambahan', 'PEKERJAAN', 'NAMA PT', 'Beasiswa / Non Beasiswa',
            ],
            [1, 'Aris Yohanes Elean', 'Laki-laki', '171011402650', 2017, 11, 'Ganjil', 'C', 'Non Aktif', 'Lulus 2022', 'Teknik Informatika', 'S1', 'Tuna netra', 'Beasiswa Sasmita Jaya Group', 'Guru', 'SLB-A Pembina', 'Beasiswa Yayasan'],
            [15, 'Maulana Alfarisi', 'Laki-laki', '201011400438', 2020, 11, 'Ganjil', 'C', 'Non Aktif', 'Lulus 2025', 'Teknik Informatika', 'S1', 'Tuna Daksa', 'Non Beasiswa', null, null, 'NON Beasiswa'],
            // Anomali Siti Solihat memakai NIM Maulana Alfarisi + Prodi salah isi "Wisuda ke 117"
            [23, 'Siti Solihat ', 'Perempuan', '201011400438', 2020, 11, 'Ganjil', 'C', 'Non Aktif', 'Wisuda ke 117', 'Wisuda ke 117', null, 'Tuna Daksa', null, null, null, 'Beasiswa Yayasan'],
            // Menunggu Wisuda -> tetap aktif (belum wisuda)
            [34, 'Aini Dhuha Hidayah', 'Perempuan', '221010700180', 2022, 8, 'Genap', 'C', 'Non Aktif', 'Lulus Agustus 2026 (Nunggu Wisuda) Periode 135', 'Sastra Indonesia S1', null, 'Tuna Netra', null, null, null, 'Beasiswa Yayasan & Adik'],
            // Sidang Oktober 2026 (Proses Revisi) -> tetap aktif (belum wisuda)
            [40, 'Agung Laksono', 'Laki-laki', '221010502889', 2022, 8, 'Genap', 'C', 'Non Aktif', 'Sidang Oktober 2026 (Proses Revisi)', 'Manajemen S1', null, 'Tuna Netra', null, null, null, 'Beasiswa Yayasan & Adik'],
        ]);
        (new Xlsx($wb2))->save($alumniFile);

        try {
            $service = new MasterDataImportService();
            $result = $service->executeSync($mhsFile, $alumniFile);

            // Total 6 dari Template + 3 dari MABA Sheet1 (termasuk Chaerul Umam nonaktif tanpa NIM) = 9
            $this->assertSame(9, $result['total_mahasiswa']);
            // Hanya 3 yang benar-benar sudah lulus/wisuda: Aris, Maulana, Siti Solihat
            $this->assertSame(3, $result['total_alumni']);
            // User dibuat untuk 8 mahasiswa bernim (Chaerul Umam nonaktif tanpa NIM tidak dibuatkan user)
            $this->assertSame(8, $result['total_users_created']);

            // 1. Cek Aris Yohanes Elean (Title Case, TS, Lulus, Tracer Study)
            $aris = Mahasiswa::where('nim', '171011402650')->firstOrFail();
            $this->assertSame('Aris Yohanes Elean', $aris->nama);
            $this->assertSame('2017/2018 Ganjil', $aris->angkatan);
            $this->assertSame('lulus', $aris->status);
            $this->assertSame('Reguler C', $aris->jenisReguler);
            $this->assertDatabaseHas('tracer_study', ['idMahasiswa' => $aris->idMahasiswa, 'jabatan' => 'Guru', 'namaInstansi' => 'SLB-A Pembina']);

            // 2. Cek koreksi NIM Siti Solihat & proteksi Maulana Alfarisi
            $siti = Mahasiswa::where('nim', '211010700189')->firstOrFail();
            $this->assertSame('Siti Solihat', $siti->nama);
            $this->assertSame('S1 Sastra Indonesia', $siti->jurusan); // Tidak tertimpa "Wisuda ke 117"
            $this->assertSame('lulus', $siti->status);
            $maulana = Mahasiswa::where('nim', '201011400438')->firstOrFail();
            $this->assertSame('Maulana Alfarisi', $maulana->nama);
            $this->assertSame('lulus', $maulana->status);

            // 3. Cek Agung Laksono (Proses Revisi -> tetap aktif + Sempro selesai + TA diproses)
            $agung = Mahasiswa::where('nim', '221010502889')->firstOrFail();
            $this->assertSame('aktif', $agung->status);
            $this->assertSame('Beasiswa Yayasan & ADiK', $agung->jalurMasuk);
            $this->assertDatabaseHas('milestone_akademik', ['idMahasiswa' => $agung->idMahasiswa, 'jenis' => 'sempro', 'status' => 'selesai']);
            $this->assertDatabaseHas('milestone_akademik', ['idMahasiswa' => $agung->idMahasiswa, 'jenis' => 'sidang_skripsi', 'status' => 'diproses']);
            $this->assertSame(0, TracerStudy::where('idMahasiswa', $agung->idMahasiswa)->count());

            // 4. Cek Aini Dhuha Hidayah (Menunggu Wisuda -> tetap aktif + TA selesai + Wisuda terdaftar)
            $aini = Mahasiswa::where('nim', '221010700180')->firstOrFail();
            $this->assertSame('aktif', $aini->status);
            $this->assertDatabaseHas('milestone_akademik', ['idMahasiswa' => $aini->idMahasiswa, 'jenis' => 'sidang_skripsi', 'status' => 'selesai']);
            $this->assertDatabaseHas('milestone_akademik', ['idMahasiswa' => $aini->idMahasiswa, 'jenis' => 'wisuda', 'status' => 'terdaftar']);

            // 5. Cek Agus Tri Haryanto (NBSP dibersihkan, multi-disabilitas, nomor HP & keluarga)
            $agus = Mahasiswa::where('nim', '211011401188')->firstOrFail();
            $this->assertSame('Agus Tri Haryanto', $agus->nama);
            $this->assertSame('Ganda / Multi', $agus->disabilitas);
            $this->assertSame('Kristen Protestan', $agus->agama);
            $this->assertSame('085714022309', $agus->noHp);
            $kel = Keluarga::where('idMahasiswa', $agus->idMahasiswa)->firstOrFail();
            $this->assertSame('Ade Sumpena', $kel->namaAyah);
            $this->assertSame('081574774246', $kel->noHpAyah);
            $this->assertNull($kel->noHpIbu);

            // 6. Cek MABA tambahan & mahasiswa mengundurkan diri
            $abdul = Mahasiswa::where('nim', '261012400143')->firstOrFail();
            $this->assertSame('Abdul Halim Dalimunte', $abdul->nama);
            $this->assertSame('2026/2027 Ganjil', $abdul->angkatan);
            $this->assertSame('Reguler CS', $abdul->jenisReguler);
            $this->assertSame('087823348922', $abdul->noHp);
            $this->assertSame('aktif', $abdul->status);

            $chaerul = Mahasiswa::where('nama', 'Chaerul Umam')->firstOrFail();
            $this->assertNull($chaerul->nim);
            $this->assertSame('nonaktif', $chaerul->status);
            $this->assertSame(0, User::where('idMahasiswa', $chaerul->idMahasiswa)->count());
        } finally {
            @unlink($mhsFile);
            @unlink($alumniFile);
        }
    }

    public function test_admin_ui_import_service_parses_23col_template_with_title_case_and_ts(): void
    {
        $file = tempnam(sys_get_temp_dir(), 'ui_imp_').'.xlsx';
        $wb = new Spreadsheet();
        $sheet = $wb->getActiveSheet();
        $sheet->fromArray([
            ['nim', 'nama_mahasiswa', 'program_studi', 'tahun_masuk', 'Semester', 'Gnjil/Genap', ' jenis_kelamin', 'jenis_kebutuhan_khusus', 'keterangan_tambahan'],
            ["\u{00A0}261010500907", 'muthia addina fahira', 'Manajemen S1', 2026, 1, 'Ganjil', 'Perempuan', 'Tuna Rungu', 'Beasiswa Sasmita Jaya Group'],
            ['221010503153', 'clementine fitzria sari', 'S1 Manajemen', 2022, '8 (Revisi Skripsi)', 'Genap', 'Perempuan', 'Tuna Rungu', 'Non Beasiswa'],
        ]);
        (new Xlsx($wb))->save($file);

        try {
            $upload = new UploadedFile($file, 'template_baru.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', null, true);
            $svc = new ImportService(new DisabilitasService(), new StudentAccountService());

            $preview = $svc->previewMahasiswa($upload);
            $this->assertSame(2, $preview['stats']['valid']);
            $this->assertSame('Muthia Addina Fahira', $preview['mapped'][0]['data']['nama_mahasiswa']);
            $this->assertSame('2026/2027 Ganjil', $preview['mapped'][0]['data']['tahun_masuk']);
            $this->assertSame('2022/2023 Genap', $preview['mapped'][1]['data']['tahun_masuk']);
            $this->assertSame('aktif', $preview['mapped'][1]['data']['status_akademik']);

            $res = $svc->importMahasiswa($preview['mapped']);
            $this->assertSame(2, $res['berhasil']);

            $clem = Mahasiswa::where('nim', '221010503153')->firstOrFail();
            $this->assertSame('Clementine Fitzria Sari', $clem->nama);
            $this->assertSame('aktif', $clem->status);
            $this->assertDatabaseHas('milestone_akademik', [
                'idMahasiswa' => $clem->idMahasiswa,
                'jenis' => 'sidang_skripsi',
                'status' => 'diproses',
            ]);
            $this->assertSame(2, MilestoneAkademik::where('idMahasiswa', $clem->idMahasiswa)->count());
        } finally {
            @unlink($file);
        }
    }
}
