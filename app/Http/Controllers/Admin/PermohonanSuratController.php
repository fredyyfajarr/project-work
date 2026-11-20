<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aktivitas;
use App\Models\PermohonanSurat;
use App\Models\TemplateSurat;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PermohonanSuratController extends Controller
{
    public function index(Request $request): Response
    {
        $query = PermohonanSurat::with('mahasiswa')->orderByDesc('created_at');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }
        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($q) use ($search) {
                $q->where('jenis_surat', 'like', "%{$search}%")
                  ->orWhere('keperluan', 'like', "%{$search}%")
                  ->orWhereHas('mahasiswa', function ($mq) use ($search) {
                      $mq->where('nama', 'like', "%{$search}%")
                         ->orWhere('nim', 'like', "%{$search}%");
                  });
            });
        }

        return Inertia::render('Admin/PermohonanSurat/Index', [
            'permohonan' => $query->get(),
            'templates' => TemplateSurat::where('status', 'aktif')->orderBy('urutan')->get(),
            'filters' => $request->only('status', 'search'),
            'stats' => [
                'total' => PermohonanSurat::count(),
                'diajukan' => PermohonanSurat::where('status', 'diajukan')->count(),
                'diproses' => PermohonanSurat::where('status', 'diproses')->count(),
                'selesai' => PermohonanSurat::where('status', 'selesai')->count(),
            ],
        ]);
    }

    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:diajukan,diproses,selesai,ditolak'],
            'catatan_admin' => ['nullable', 'string', 'max:1000'],
            'file_surat_jadi' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'file_surat_jadi.mimes' => 'File surat harus berformat PDF, JPG, atau PNG.',
            'file_surat_jadi.max' => 'Ukuran file surat maksimal 5MB.',
        ]);

        $surat = PermohonanSurat::with('mahasiswa')->findOrFail($id);
        $payload = [
            'status' => $validated['status'],
            'catatan_admin' => $validated['catatan_admin'] ?? $surat->catatan_admin,
        ];

        if ($request->hasFile('file_surat_jadi')) {
            if ($surat->file_surat_jadi && ! \Illuminate\Support\Str::startsWith($surat->file_surat_jadi, ['http://', 'https://'])) {
                \Illuminate\Support\Facades\Storage::disk('public')->delete($surat->file_surat_jadi);
            }
            $payload['file_surat_jadi'] = $request->file('file_surat_jadi')->store('surat/selesai', 'public');
        }

        $surat->update($payload);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memperbarui status permohonan surat mahasiswa "'.$surat->mahasiswa?->nama.'" menjadi: '.$validated['status'],
        ]);

        return back()->with('success', 'Status permohonan surat berhasil diperbarui.');
    }
}
