<?php

namespace App\Http\Controllers;

use App\Models\Akademik;
use App\Models\Mahasiswa;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MonitoringController extends Controller
{
    public function index(Request $request): Response
    {
        $chart = Akademik::selectRaw('semester, ROUND(AVG(ipk), 2) as rata_ipk')
            ->whereNotNull('ipk')
            ->where('ipk', '>', 0)
            ->groupBy('semester')
            ->orderBy('semester')
            ->get();

        $query = Mahasiswa::with('akademikTerbaru')
            ->select(['idMahasiswa', 'nim', 'nama', 'jurusan', 'disabilitas', 'status'])
            ->orderBy('nama');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(fn ($q) => $q->where('nama', 'like', "%{$search}%")
                ->orWhere('nim', 'like', "%{$search}%")
                ->orWhere('jurusan', 'like', "%{$search}%"));
        }

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('jurusan')) {
            $query->where('jurusan', $request->input('jurusan'));
        }

        $statusAgg = Mahasiswa::selectRaw("
            COUNT(*) as total,
            COALESCE(SUM(CASE WHEN status = 'lulus' THEN 1 ELSE 0 END), 0) as lulus,
            COALESCE(SUM(CASE WHEN status = 'aktif' THEN 1 ELSE 0 END), 0) as aktif,
            COALESCE(SUM(CASE WHEN status = 'cuti' THEN 1 ELSE 0 END), 0) as cuti,
            COALESCE(SUM(CASE WHEN status = 'nonaktif' THEN 1 ELSE 0 END), 0) as nonaktif
        ")->first();

        $rows = $query->get();

        return Inertia::render('Admin/Monitoring/Index', [
            'total' => (int) ($statusAgg->total ?? 0),
            'rataIpk' => round((float) Akademik::whereNotNull('ipk')->where('ipk', '>', 0)->avg('ipk'), 2),
            'jumlahBermasalah' => $this->bermasalahQuery()->count(),
            'jumlahTerlambat' => $this->terlambatQuery()->count(),
            'lulus' => (int) ($statusAgg->lulus ?? 0),
            'aktif' => (int) ($statusAgg->aktif ?? 0),
            'cuti' => (int) ($statusAgg->cuti ?? 0),
            'nonaktif' => (int) ($statusAgg->nonaktif ?? 0),
            'labels' => $chart->pluck('semester'),
            'values' => $chart->pluck('rata_ipk'),
            'mahasiswa' => $rows,
            'jurusanList' => Mahasiswa::select('jurusan')->whereNotNull('jurusan')->distinct()->orderBy('jurusan')->pluck('jurusan'),
            'filters' => $request->only('search', 'status', 'jurusan'),
        ]);
    }

    public function monitoringDetail(int $id): Response
    {
        return Inertia::render('Admin/Monitoring/Detail', ['m' => Mahasiswa::with(['akademik', 'keluarga'])->findOrFail($id)]);
    }

    public function status(string $status): Response
    {
        abort_unless(in_array($status, ['aktif', 'cuti', 'nonaktif', 'lulus'], true), 404);

        return Inertia::render('Admin/Monitoring/Status', [
            'status' => $status,
            'data' => Mahasiswa::with('akademikTerbaru')->where('status', $status)->orderBy('nama')->paginate(15),
        ]);
    }

    public function lulus(): Response
    {
        return Inertia::render('Admin/Monitoring/Lulus', ['data' => Mahasiswa::with('akademikTerbaru')->where('status', 'lulus')->orderBy('nama')->paginate(15)]);
    }

    public function terlambat(): Response
    {
        return Inertia::render('Admin/Monitoring/Terlambat', ['data' => $this->terlambatQuery()->orderBy('nama')->paginate(15)]);
    }

    public function bermasalah(): Response
    {
        return Inertia::render('Admin/Monitoring/Bermasalah', ['data' => $this->bermasalahQuery()->orderBy('nama')->paginate(15)]);
    }

    private function bermasalahQuery()
    {
        return Mahasiswa::with('akademikTerbaru')->whereHas('akademikTerbaru', fn ($q) => $q->whereNotNull('ipk')->where('ipk', '>', 0)->where('ipk', '<', 2.75));
    }

    private function terlambatQuery()
    {
        return Mahasiswa::with('akademikTerbaru')->where('status', '!=', 'lulus')->whereHas('akademikTerbaru', fn ($q) => $q->where('semester', '>=', 8));
    }
}
