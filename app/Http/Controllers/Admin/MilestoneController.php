<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aktivitas;
use App\Models\MilestoneAkademik;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MilestoneController extends Controller
{
    public function index(Request $request): Response
    {
        $query = MilestoneAkademik::with('mahasiswa')->orderByDesc('created_at');

        if ($request->filled('jenis')) {
            $query->where('jenis', $request->input('jenis'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->whereHas('mahasiswa', function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                  ->orWhere('nim', 'like', "%{$search}%");
            });
        }

        return Inertia::render('Admin/Milestone/Index', [
            'milestones' => $query->paginate(15)->withQueryString(),
            'filters' => $request->only('jenis', 'status', 'search'),
            'stats' => [
                'total' => MilestoneAkademik::count(),
                'sempro' => MilestoneAkademik::where('jenis', 'sempro')->count(),
                'sidang' => MilestoneAkademik::where('jenis', 'sidang_skripsi')->count(),
                'wisuda' => MilestoneAkademik::where('jenis', 'wisuda')->count(),
            ],
        ]);
    }

    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:terdaftar,diproses,selesai,ditolak'],
            'tanggal_pelaksanaan' => ['nullable', 'date'],
            'catatan_admin' => ['nullable', 'string', 'max:1000'],
        ]);

        $milestone = MilestoneAkademik::with('mahasiswa')->findOrFail($id);
        $milestone->update($validated);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memperbarui status milestone mahasiswa "'.$milestone->mahasiswa?->nama.'" menjadi: '.$validated['status'],
        ]);

        return back()->with('success', 'Status milestone berhasil diperbarui.');
    }
}
