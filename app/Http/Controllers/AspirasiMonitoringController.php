<?php

namespace App\Http\Controllers;

use App\Models\Aktivitas;
use App\Models\Aspirasi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AspirasiMonitoringController extends Controller
{
    public function index(Request $request): Response
    {
        $query = Aspirasi::with('mahasiswa')->orderByDesc('created_at');

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(fn ($q) => $q->where('subjek', 'like', "%{$search}%")->orWhere('kategori', 'like', "%{$search}%")->orWhere('pesan', 'like', "%{$search}%")
                ->orWhereHas('mahasiswa', fn ($m) => $m->where('nama', 'like', "%{$search}%")->orWhere('nim', 'like', "%{$search}%")->orWhere('jurusan', 'like', "%{$search}%")));
        }
        if ($request->filled('kategori')) {
            $query->where('kategori', $request->input('kategori'));
        }
        if ($request->filled('status')) {
            $status = $request->input('status');
            if ($status === 'Baru' || $status === 'Diajukan') {
                $query->whereIn('status', ['Diajukan', 'Dikirim']);
            } else {
                $query->where('status', $status);
            }
        }
        if ($request->filled('tanggal')) {
            $query->whereDate('created_at', $request->input('tanggal'));
        }

        $totalAspirasi = Aspirasi::count();
        $selesaiAspirasi = Aspirasi::where('status', 'Selesai')->count();
        $ratePenyelesaian = $totalAspirasi > 0 ? round(($selesaiAspirasi / $totalAspirasi) * 100) : 0;

        $stats = [
            'total' => $totalAspirasi,
            'baru' => Aspirasi::whereIn('status', ['Diajukan', 'Dikirim'])->count(),
            'diproses' => Aspirasi::where('status', 'Diproses')->count(),
            'selesai' => $selesaiAspirasi,
            'ratePenyelesaian' => $ratePenyelesaian,
        ];

        // Statistik Jumlah Aspirasi Berdasarkan Kategori (KAK 8.2.2.b)
        $kategoriStats = Aspirasi::selectRaw('kategori, count(*) as count')
            ->whereNotNull('kategori')
            ->groupBy('kategori')
            ->orderByDesc('count')
            ->pluck('count', 'kategori');

        return Inertia::render('Admin/MonitoringAspirasi/Index', [
            'aspirasi' => $query->get(),
            'stats' => $stats,
            'kategoriStats' => $kategoriStats,
            'kategoriList' => Aspirasi::select('kategori')->whereNotNull('kategori')->distinct()->pluck('kategori'),
            'filters' => $request->only('search', 'kategori', 'status', 'tanggal'),
        ]);
    }

    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:Diajukan,Dikirim,Diproses,Selesai'],
            'tanggapan' => ['nullable', 'string', 'max:2000'],
        ]);

        $aspirasi = Aspirasi::with('mahasiswa')->findOrFail($id);
        $aspirasi->status = $validated['status'];
        if ($request->has('tanggapan')) {
            $aspirasi->tanggapan = $validated['tanggapan'];
        }
        $aspirasi->save();

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memperbarui status aspirasi #'.$aspirasi->id.' ("'.$aspirasi->subjek.'") menjadi '.$aspirasi->status,
        ]);

        return back()->with('success', 'Status dan tanggapan aspirasi berhasil diperbarui.');
    }
}
