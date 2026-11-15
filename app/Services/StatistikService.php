<?php

namespace App\Services;

use App\Models\Akademik;
use App\Models\Mahasiswa;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Throwable;

/**
 * Port StatistikService lama tanpa N+1: semua hitungan memakai
 * agregat query builder / whereHas, tidak ada get()+filter koleksi.
 */
class StatistikService
{
    public function __construct(
        private readonly CmsContentService $cms,
        private readonly DisabilitasService $disabilitas,
    ) {
    }

    public function publicCards(): array
    {
        if (! app()->runningUnitTests()) {
            return Cache::remember('statistik.public_cards', 60, fn () => $this->buildPublicCards());
        }

        return $this->buildPublicCards();
    }

    private function buildPublicCards(): array
    {
        $ringkasan = $this->ringkasanDasar();

        return [
            'mahasiswa_aktif' => ['label' => 'Mahasiswa Aktif', 'value' => $ringkasan['aktif']],
            'lulusan' => ['label' => 'Lulusan', 'value' => $ringkasan['lulus']],
            'program_kerja' => ['label' => 'Program Kerja', 'value' => count($this->cms->sectionsByCategory('program'))],
            'jenis_disabilitas' => ['label' => 'Jenis Disabilitas', 'value' => $ringkasan['jenis_disabilitas']],
        ];
    }

    public function dashboardCards(): array
    {
        $ringkasan = $this->ringkasanDasar();

        return [
            'total' => $ringkasan['total'],
            'netra' => $ringkasan['netra'],
            'rungu' => $ringkasan['rungu'],
            'daksa' => $ringkasan['daksa'],
        ];
    }

    public function detail(): array
    {
        if (! app()->runningUnitTests()) {
            return Cache::remember('statistik.detail', 60, fn () => $this->buildDetail());
        }

        return $this->buildDetail();
    }

    private function buildDetail(): array
    {
        $ringkasan = $this->ringkasanDasar();

        return [
            'cards' => [
                'mahasiswa_aktif' => ['label' => 'Mahasiswa Aktif', 'value' => $ringkasan['aktif']],
                'lulusan' => ['label' => 'Lulusan', 'value' => $ringkasan['lulus']],
                'program_kerja' => ['label' => 'Program Kerja', 'value' => count($this->cms->sectionsByCategory('program'))],
                'jenis_disabilitas' => ['label' => 'Jenis Disabilitas', 'value' => $ringkasan['jenis_disabilitas']],
            ],
            'ringkasan' => $ringkasan,
            'status' => $this->statistikStatus(),
            'disabilitas' => [
                ['label' => 'Netra', 'total' => $ringkasan['netra']],
                ['label' => 'Rungu', 'total' => $ringkasan['rungu']],
                ['label' => 'Daksa', 'total' => $ringkasan['daksa']],
            ],
            'jurusan' => $this->statistikJurusan(),
            'angkatan' => $this->statistikAngkatan(),
            'akademik' => $this->statistikAkademik(),
        ];
    }

    public function jurusanUntukDashboard()
    {
        $detail = $this->detail();

        return collect($detail['jurusan'] ?? [])->pluck('total', 'label');
    }

    private function ringkasanDasar(): array
    {
        return $this->safe(function () {
            $row = Mahasiswa::selectRaw("
                COUNT(*) as total,
                COALESCE(SUM(CASE WHEN status = 'aktif' THEN 1 ELSE 0 END), 0) as aktif,
                COALESCE(SUM(CASE WHEN status = 'lulus' THEN 1 ELSE 0 END), 0) as lulus,
                COALESCE(SUM(CASE WHEN status = 'cuti' THEN 1 ELSE 0 END), 0) as cuti,
                COALESCE(SUM(CASE WHEN status = 'nonaktif' THEN 1 ELSE 0 END), 0) as nonaktif,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(disabilitas, '')) LIKE '%netra%' THEN 1 ELSE 0 END), 0) as netra,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(disabilitas, '')) LIKE '%rungu%' OR LOWER(COALESCE(disabilitas, '')) LIKE '%tuli%' THEN 1 ELSE 0 END), 0) as rungu,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(disabilitas, '')) LIKE '%daksa%' THEN 1 ELSE 0 END), 0) as daksa
            ")->first();

            return [
                'total' => (int) ($row->total ?? 0),
                'aktif' => (int) ($row->aktif ?? 0),
                'lulus' => (int) ($row->lulus ?? 0),
                'cuti' => (int) ($row->cuti ?? 0),
                'nonaktif' => (int) ($row->nonaktif ?? 0),
                'netra' => (int) ($row->netra ?? 0),
                'rungu' => (int) ($row->rungu ?? 0),
                'daksa' => (int) ($row->daksa ?? 0),
                'jenis_disabilitas' => count(DisabilitasService::JENIS),
            ];
        }, ['total' => 0, 'aktif' => 0, 'lulus' => 0, 'cuti' => 0, 'nonaktif' => 0, 'netra' => 0, 'rungu' => 0, 'daksa' => 0, 'jenis_disabilitas' => 3]);
    }

    private function countByJenis(string $jenis): int
    {
        $query = Mahasiswa::query();
        $this->disabilitas->scope($query, $jenis);

        return (clone $query)->count();
    }

    private function statistikStatus(): array
    {
        return $this->safe(function () {
            return Mahasiswa::select('status', DB::raw('COUNT(*) as total'))
                ->whereNotNull('status')->where('status', '!=', '')
                ->groupBy('status')->orderByDesc('total')->get()
                ->map(fn ($row) => ['label' => ucfirst((string) $row->status), 'total' => (int) $row->total])
                ->toArray();
        }, []);
    }

    private function statistikDisabilitas(): array
    {
        return collect(DisabilitasService::JENIS)
            ->map(fn ($jenis) => ['label' => $jenis, 'total' => $this->countByJenis($jenis)])
            ->toArray();
    }

    private function statistikJurusan(): array
    {
        return $this->safe(function () {
            return Mahasiswa::select('jurusan', DB::raw('COUNT(*) as total'))
                ->whereNotNull('jurusan')->where('jurusan', '!=', '')
                ->groupBy('jurusan')->orderByDesc('total')->get()
                ->map(fn ($row) => ['label' => (string) $row->jurusan, 'total' => (int) $row->total])
                ->toArray();
        }, []);
    }

    private function statistikAngkatan(): array
    {
        return $this->safe(function () {
            return Mahasiswa::select('angkatan', DB::raw('COUNT(*) as total'))
                ->whereNotNull('angkatan')->where('angkatan', '!=', '')
                ->groupBy('angkatan')->orderBy('angkatan')->get()
                ->map(fn ($row) => ['label' => (string) $row->angkatan, 'total' => (int) $row->total])
                ->toArray();
        }, []);
    }

    private function statistikAkademik(): array
    {
        return $this->safe(function () {
            return [
                'rata_ipk' => round((float) Akademik::whereNotNull('ipk')->where('ipk', '>', 0)->avg('ipk'), 2),
                'rata_ips' => round((float) Akademik::whereNotNull('ips')->where('ips', '>', 0)->avg('ips'), 2),
                'bermasalah' => Mahasiswa::whereHas('akademikTerbaru', fn ($q) => $q->whereNotNull('ipk')->where('ipk', '>', 0)->where('ipk', '<', 2.75))->count(),
                'terlambat_lulus' => Mahasiswa::where('status', '!=', 'lulus')->whereHas('akademikTerbaru', fn ($q) => $q->where('semester', '>=', 8))->count(),
            ];
        }, ['rata_ipk' => 0, 'rata_ips' => 0, 'bermasalah' => 0, 'terlambat_lulus' => 0]);
    }

    private function safe(callable $callback, mixed $fallback): mixed
    {
        try {
            return $callback();
        } catch (Throwable $e) {
            report($e);

            return $fallback;
        }
    }
}
