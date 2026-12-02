<?php

namespace App\Services;

use App\Models\Luaran;
use App\Models\Mahasiswa;
use App\Models\NomorSurat;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

/**
 * Query terpusat 5 jenis laporan. Dipakai index + export agar
 * blok filter tidak diduplikasi (masalah kode lama).
 */
class LaporanService
{
    public const JENIS = ['mahasiswa', 'akademik', 'monitoring', 'luaran', 'alumni', 'nomor_surat'];

    public function __construct(private readonly DisabilitasService $disabilitas)
    {
    }

    public static function jenisList(): array
    {
        return self::JENIS;
    }

    public function title(string $jenis): string
    {
        return match ($jenis) {
            'mahasiswa' => 'Rekap Laporan Data Mahasiswa Disabilitas',
            'akademik' => 'Rekap Laporan Monitoring Perkembangan Akademik',
            'monitoring' => 'Rekap Laporan Evaluasi Status Akademik Mahasiswa',
            'luaran' => 'Rekap Laporan Data Luaran & Prestasi Mahasiswa',
            'alumni' => 'Rekap Laporan Penelusuran Lulusan (Tracer Study Alumni)',
            'nomor_surat' => 'Rekap Laporan Registrasi Nomor Surat Resmi LLD',
            default => 'Laporan Rekapitulasi Data LLD UNPAM',
        };
    }

    public function jurusanOptions(): Collection
    {
        return Mahasiswa::select('jurusan')->whereNotNull('jurusan')->where('jurusan', '!=', '')
            ->distinct()->orderBy('jurusan')->pluck('jurusan');
    }

    /** Normalisasi filter request: kosong / 'semua' dianggap tidak ada filter. */
    public static function normalizeFilters(array $input): array
    {
        $filters = [];
        foreach (['jenis', 'jurusan', 'disabilitas', 'status', 'kondisi_ipk', 'tahun', 'angkatan', 'status_pekerjaan'] as $key) {
            $value = trim((string) ($input[$key] ?? ''));
            if ($value !== '' && strtolower($value) !== 'semua') {
                $filters[$key] = $value;
            }
        }

        return $filters;
    }

    public function query(string $jenis, array $filters): Builder
    {
        return match ($jenis) {
            'akademik' => $this->queryAkademik($filters),
            'monitoring' => $this->queryMonitoring($filters),
            'luaran' => $this->queryLuaran($filters),
            'alumni' => $this->queryAlumni($filters),
            'nomor_surat' => $this->queryNomorSurat($filters),
            default => $this->queryMahasiswa($filters),
        };
    }

    public function paginate(string $jenis, array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return $this->query($jenis, $filters)->paginate($perPage)->withQueryString();
    }

    public function all(string $jenis, array $filters): Collection
    {
        return $this->query($jenis, $filters)->get();
    }

    /** Baris siap export: ['judul','header','rows']. */
    public function exportRows(string $jenis, array $filters): array
    {
        $data = $this->all($jenis, $filters);

        return match ($jenis) {
            'akademik' => [
                'judul' => $this->title($jenis),
                'header' => ['No', 'NIM', 'Nama Mahasiswa', 'Program Studi', 'Semester Terdata', 'IPS Terakhir', 'IPK Kumulatif', 'Evaluasi Akademik', 'Status Mahasiswa'],
                'rows' => $data->values()->map(function ($m, $i) {
                    $ipk = (float) ($m->akademikTerbaru->ipk ?? 0);
                    $eval = $ipk >= 2.75 ? 'Aman (Memenuhi Standar)' : ($ipk > 0 ? 'Perlu Pendampingan Khusus (< 2.75)' : 'Belum Ada Nilai');
                    return [
                        $i + 1,
                        $m->nim ?? '-',
                        $m->nama ?? '-',
                        $m->jurusan ?? '-',
                        $m->akademikTerbaru->semester ?? ($m->semester ?? '-'),
                        $m->akademikTerbaru->ips ?? '-',
                        $m->akademikTerbaru->ipk ?? '-',
                        $eval,
                        ucfirst((string) ($m->status ?? 'aktif')),
                    ];
                })->toArray(),
            ],
            'monitoring' => [
                'judul' => $this->title($jenis),
                'header' => ['No', 'NIM', 'Nama Mahasiswa', 'Program Studi', 'Status Mahasiswa', 'IPK Terakhir', 'Kondisi Akademik'],
                'rows' => $data->values()->map(function ($m, $i) {
                    $ipk = (float) ($m->akademikTerbaru->ipk ?? 0);
                    $kondisi = $ipk >= 2.75 ? 'Aman' : ($ipk > 0 ? 'Bermasalah (< 2.75)' : 'Belum Ada IPK');
                    return [
                        $i + 1,
                        $m->nim ?? '-',
                        $m->nama ?? '-',
                        $m->jurusan ?? '-',
                        ucfirst((string) ($m->status ?? 'aktif')),
                        $m->akademikTerbaru->ipk ?? '-',
                        $kondisi,
                    ];
                })->toArray(),
            ],
            'luaran' => [
                'judul' => $this->title($jenis),
                'header' => ['No', 'NIM', 'Nama Mahasiswa', 'Judul Luaran / Prestasi', 'Jenis Luaran', 'Tingkat', 'Tahun', 'Status Validasi'],
                'rows' => $data->values()->map(fn ($l, $i) => [
                    $i + 1,
                    $l->mahasiswa->nim ?? '-',
                    $l->mahasiswa->nama ?? '-',
                    $l->judul ?? '-',
                    $l->jenisLuaran ?? '-',
                    $l->tingkat ?? '-',
                    $l->tahun ?? '-',
                    ucfirst((string) ($l->status ?? 'pending')),
                ])->toArray(),
            ],
            'alumni' => [
                'judul' => $this->title($jenis),
                'header' => ['No', 'NIM', 'Nama Alumni', 'Program Studi', 'Tahun Lulus', 'Status Bekerja', 'Nama Instansi', 'Bidang Pekerjaan', 'Masa Tunggu (Bulan)'],
                'rows' => $data->values()->map(function ($m, $i) {
                    $t = $m->tracerTerbaru;
                    return [
                        $i + 1,
                        $m->nim ?? '-',
                        $m->nama ?? '-',
                        $m->jurusan ?? '-',
                        $m->tahunLulus ?? ($t?->tahunLulus ?? '-'),
                        $t?->statusPekerjaan ?? 'Belum Mengisi',
                        $t?->namaInstansi ?? '-',
                        $t?->bidangPekerjaan ?? '-',
                        $t?->masaTungguBulan ?? '-',
                    ];
                })->toArray(),
            ],
            'nomor_surat' => [
                'judul' => $this->title($jenis),
                'header' => ['No', 'Nomor Surat', 'Jenis Surat', 'Perihal', 'Tanggal Surat', 'Status Surat'],
                'rows' => $data->values()->map(fn ($s, $i) => [
                    $i + 1,
                    $s->nomorSurat ?? '-',
                    $s->jenisSurat ?? '-',
                    $s->perihal ?? '-',
                    $s->tanggalSurat ?? '-',
                    ucfirst((string) ($s->status ?? '-')),
                ])->toArray(),
            ],
            default => [
                'judul' => $this->title($jenis),
                'header' => ['No', 'NIM', 'Nama Mahasiswa', 'Program Studi', 'Angkatan', 'Jalur Masuk / Beasiswa', 'Jenis Disabilitas', 'Hambatan', 'Status'],
                'rows' => $data->values()->map(fn ($m, $i) => [
                    $i + 1,
                    $m->nim ?? '-',
                    $m->nama ?? '-',
                    $m->jurusan ?? '-',
                    $m->angkatan ?? '-',
                    $m->jalurMasuk ?? 'Reguler',
                    $m->disabilitas ?? '-',
                    $m->jenisHambatan ?? ($m->disabilitas ?? '-'),
                    ucfirst((string) ($m->status ?? 'aktif')),
                ])->toArray(),
            ],
        };
    }

    protected static ?array $cachedKopLogos = null;

    /**
     * Menyediakan asset Base64 Logo UNPAM & Logo LLD untuk Kop Dokumen Resmi DomPDF.
     * Menggunakan versi resolusi optimal untuk render kilat (<500ms) dan kualitas tajam.
     */
    public static function getKopLogos(): array
    {
        if (self::$cachedKopLogos !== null) {
            return self::$cachedKopLogos;
        }

        $unpamPath = public_path('assets/kop/logo_unpam_kop.png');
        if (! file_exists($unpamPath)) {
            $unpamPath = public_path('assets/Logo UNPAM.png');
        }

        $lldPath = public_path('assets/kop/logo_lld_kop.png');
        if (! file_exists($lldPath)) {
            $lldPath = public_path('assets/Logo LLD.png');
        }

        $unpamBase64 = file_exists($unpamPath) ? 'data:image/png;base64,' . base64_encode(file_get_contents($unpamPath)) : '';
        $lldBase64 = file_exists($lldPath) ? 'data:image/png;base64,' . base64_encode(file_get_contents($lldPath)) : '';

        return self::$cachedKopLogos = [
            'logoUnpam' => $unpamBase64,
            'logoLld' => $lldBase64,
        ];
    }

    public function exportHtml(string $jenis, array $filters): array
    {
        $export = $this->exportRows($jenis, $filters);
        $cells = fn ($tag, $row) => '<tr>'.collect($row)->map(fn ($c) => "<{$tag}>".e((string) $c)."</{$tag}>")->implode('').'</tr>';
        
        $tableHtml = '<thead>'.$cells('th', $export['header']).'</thead><tbody>'
            .collect($export['rows'])->map(fn ($r) => $cells('td', $r))->implode('').'</tbody>';

        $tanggalCetak = now()->locale('id')->isoFormat('D MMMM Y');
        $logos = self::getKopLogos();
        $logoUnpamTag = $logos['logoUnpam'] ? '<img src="' . $logos['logoUnpam'] . '" style="height: 60px; width: auto;" alt="Logo UNPAM">' : '';
        $logoLldTag = $logos['logoLld'] ? '<img src="' . $logos['logoLld'] . '" style="height: 60px; width: auto;" alt="Logo LLD">' : '';

        $html = <<<HTML
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
    @page { size: A4 portrait; margin: 12mm 15mm 12mm 15mm; }
    body { font-family: Helvetica, Arial, sans-serif; font-size: 10.5px; color: #1e293b; margin: 0; line-height: 1.35; }
    .kop-table { width: 100%; border-collapse: collapse; margin-bottom: 0; }
    .kop-yayasan { font-size: 9.5pt; font-weight: bold; color: #1e3a8a; letter-spacing: 0.6px; text-transform: uppercase; }
    .kop-universitas { font-size: 13pt; font-weight: bold; color: #1e3a8a; margin: 1px 0; text-transform: uppercase; }
    .kop-lembaga { font-size: 11pt; font-weight: bold; color: #0f172a; margin-bottom: 2px; text-transform: uppercase; }
    .kop-alamat { font-size: 7.5pt; color: #475569; line-height: 1.25; }
    .kop-line {
        border-top: 2.5px solid #1e3a8a;
        border-bottom: 0.8px solid #1e3a8a;
        height: 2px;
        margin-top: 5px;
        margin-bottom: 12px;
    }
    .meta { margin-bottom: 12px; font-size: 10.5px; }
    .meta table { width: 100%; border: none; }
    .meta td { padding: 2px 0; }
    table.data { width: 100%; border-collapse: collapse; margin-top: 8px; }
    table.data th { background-color: #f1f5f9; color: #0f172a; border: 1px solid #cbd5e1; padding: 6px 5px; font-size: 9.5px; text-transform: uppercase; font-weight: bold; }
    table.data td { border: 1px solid #cbd5e1; padding: 5px; font-size: 9.5px; vertical-align: top; }
    table.data tr:nth-child(even) { background-color: #f8fafc; }
    .footer { margin-top: 25px; width: 100%; page-break-inside: avoid; }
    .footer td { vertical-align: top; font-size: 10.5px; }
</style>
</head>
<body>
    <table class="kop-table">
        <tr>
            <td style="width: 75px; text-align: left; vertical-align: middle;">
                {$logoUnpamTag}
            </td>
            <td style="text-align: center; vertical-align: middle; padding: 0 10px;">
                <div class="kop-yayasan">YAYASAN SASMITA JAYA</div>
                <div class="kop-universitas">UNIVERSITAS PAMULANG</div>
                <div class="kop-lembaga">LEMBAGA LAYANAN DISABILITAS (LLD)</div>
                <div class="kop-alamat">
                    Kampus Viktor Lt. 1, Jl. Raya Puspitek No. 46 Buaran, Serpong, Tangerang Selatan, Banten 15310<br>
                    Telp: (021) 7412566 | Email: lld@unpam.ac.id | Website: lld.unpam.ac.id
                </div>
            </td>
            <td style="width: 75px; text-align: right; vertical-align: middle;">
                {$logoLldTag}
            </td>
        </tr>
    </table>
    <div class="kop-line"></div>

    <div class="meta">
        <table>
            <tr>
                <td style="font-weight: bold; font-size: 12.5px; color: #1e3a8a;">{$export['judul']}</td>
                <td style="text-align: right; color: #64748b;">Tanggal Cetak: {$tanggalCetak}</td>
            </tr>
            <tr>
                <td style="color: #64748b;">Total Data: <strong>{$this->all($jenis, $filters)->count()} Baris</strong></td>
                <td style="text-align: right; color: #64748b;">Status: Dokumen Resmi Terverifikasi Sistem NADI</td>
            </tr>
        </table>
    </div>

    <table class="data">
        {$tableHtml}
    </table>

    <table class="footer">
        <tr>
            <td style="width: 60%;"></td>
            <td style="width: 40%; text-align: center;">
                Tangerang Selatan, {$tanggalCetak}<br>
                Kepala Lembaga Layanan Disabilitas<br>
                Universitas Pamulang<br><br><br><br>
                <strong><u>Dr. Nani Rusnaeni, S.E., M.M.</u></strong><br>
                NIDN. 0418097104
            </td>
        </tr>
    </table>
</body>
</html>
HTML;

        return [$export['judul'], $html];
    }

    private function baseMahasiswa(): Builder
    {
        return Mahasiswa::with('akademikTerbaru')->orderBy('nama');
    }

    private function applyJurusan(Builder $query, array $filters): void
    {
        if (isset($filters['jurusan'])) {
            $query->where('jurusan', $filters['jurusan']);
        }
    }

    private function applyStatus(Builder $query, array $filters): void
    {
        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }
    }

    private function applyKondisiIpk(Builder $query, array $filters): void
    {
        if (($filters['kondisi_ipk'] ?? null) === 'bermasalah') {
            $query->whereHas('akademikTerbaru', fn ($q) => $q->whereNotNull('ipk')->where('ipk', '>', 0)->where('ipk', '<', 2.75));
        } elseif (($filters['kondisi_ipk'] ?? null) === 'aman') {
            $query->whereHas('akademikTerbaru', fn ($q) => $q->where('ipk', '>=', 2.75));
        }
    }

    private function queryMahasiswa(array $filters): Builder
    {
        $query = $this->baseMahasiswa();
        $this->applyJurusan($query, $filters);
        if (isset($filters['disabilitas'])) {
            $this->disabilitas->scope($query, $filters['disabilitas']);
        }
        $this->applyStatus($query, $filters);
        if (isset($filters['angkatan'])) {
            $query->where('angkatan', $filters['angkatan']);
        }

        return $query;
    }

    private function queryAkademik(array $filters): Builder
    {
        $query = $this->baseMahasiswa();
        $this->applyJurusan($query, $filters);
        $this->applyKondisiIpk($query, $filters);

        return $query;
    }

    private function queryMonitoring(array $filters): Builder
    {
        $query = $this->baseMahasiswa();
        $this->applyStatus($query, $filters);
        $this->applyKondisiIpk($query, $filters);

        return $query;
    }

    private function queryLuaran(array $filters): Builder
    {
        $query = Luaran::with('mahasiswa')->latest();
        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (isset($filters['tahun'])) {
            $query->where('tahun', $filters['tahun']);
        }

        return $query;
    }

    private function queryAlumni(array $filters): Builder
    {
        $query = Mahasiswa::with(['tracerTerbaru', 'akademikTerbaru'])->where('status', 'lulus')->orderBy('nama');
        $this->applyJurusan($query, $filters);
        if (isset($filters['status_pekerjaan'])) {
            $status = $filters['status_pekerjaan'];
            $query->whereHas('tracerTerbaru', fn ($q) => $q->where('statusPekerjaan', $status));
        }

        return $query;
    }

    private function queryNomorSurat(array $filters): Builder
    {
        $query = NomorSurat::query()->orderByDesc('tanggalSurat')->orderByDesc('idSurat');
        if (isset($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (isset($filters['tahun'])) {
            $query->whereYear('tanggalSurat', $filters['tahun']);
        }

        return $query;
    }
}
