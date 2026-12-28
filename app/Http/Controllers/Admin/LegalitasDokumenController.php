<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aktivitas;
use App\Models\LegalitasDokumen;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class LegalitasDokumenController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'nomor' => ['nullable', 'string', 'max:150'],
            'tanggal' => ['nullable', 'string', 'max:100'],
            'penerbit' => ['nullable', 'string', 'max:150'],
            'ringkasan' => ['nullable', 'string'],
            'file' => ['required', 'file', 'mimes:pdf', 'max:20480'],
            'kategori' => ['nullable', 'string', 'max:100'],
            'badge' => ['nullable', 'string', 'max:100'],
            'urutan' => ['nullable', 'integer', 'min:1'],
            'status' => ['required', 'in:aktif,nonaktif'],
        ], [
            'judul.required' => 'Judul dokumen SK wajib diisi.',
            'file.required' => 'Berkas PDF dokumen SK wajib diunggah.',
            'file.mimes' => 'Format berkas harus PDF.',
            'file.max' => 'Ukuran berkas PDF maksimal 20 MB.',
        ]);

        $filePath = $this->uploadPdf($request->file('file'));

        $doc = LegalitasDokumen::create([
            'judul' => $validated['judul'],
            'nomor' => $validated['nomor'] ?? null,
            'tanggal' => $validated['tanggal'] ?? null,
            'penerbit' => ($validated['penerbit'] ?? null) ?: 'Rektor Universitas Pamulang',
            'ringkasan' => $validated['ringkasan'] ?? null,
            'file' => $filePath,
            'kategori' => ($validated['kategori'] ?? null) ?: 'SK Rektor LLD',
            'badge' => $validated['badge'] ?? null,
            'urutan' => $validated['urutan'] ?? 1,
            'status' => $validated['status'],
        ]);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Menambahkan dokumen SK Legalitas baru: "'.$doc->judul.'"',
        ]);

        return back()->with('success', 'Dokumen SK Legalitas berhasil ditambahkan dan langsung aktif di halaman profil.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $doc = LegalitasDokumen::findOrFail($id);

        $validated = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'nomor' => ['nullable', 'string', 'max:150'],
            'tanggal' => ['nullable', 'string', 'max:100'],
            'penerbit' => ['nullable', 'string', 'max:150'],
            'ringkasan' => ['nullable', 'string'],
            'file' => ['nullable', 'file', 'mimes:pdf', 'max:20480'],
            'kategori' => ['nullable', 'string', 'max:100'],
            'badge' => ['nullable', 'string', 'max:100'],
            'urutan' => ['nullable', 'integer', 'min:1'],
            'status' => ['required', 'in:aktif,nonaktif'],
        ], [
            'judul.required' => 'Judul dokumen SK wajib diisi.',
            'file.mimes' => 'Format berkas harus PDF.',
            'file.max' => 'Ukuran berkas PDF maksimal 20 MB.',
        ]);

        $payload = [
            'judul' => $validated['judul'],
            'nomor' => $validated['nomor'] ?? null,
            'tanggal' => $validated['tanggal'] ?? null,
            'penerbit' => ($validated['penerbit'] ?? null) ?: $doc->penerbit,
            'ringkasan' => $validated['ringkasan'] ?? null,
            'kategori' => ($validated['kategori'] ?? null) ?: $doc->kategori,
            'badge' => $validated['badge'] ?? null,
            'urutan' => $validated['urutan'] ?? $doc->urutan,
            'status' => $validated['status'],
        ];

        if ($request->hasFile('file')) {
            $payload['file'] = $this->uploadPdf($request->file('file'));
        }

        $doc->update($payload);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memperbarui dokumen SK Legalitas: "'.$doc->judul.'"',
        ]);

        return back()->with('success', 'Dokumen SK Legalitas berhasil diperbarui.');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $doc = LegalitasDokumen::findOrFail($id);
        $title = $doc->judul;
        $doc->delete();

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Menghapus dokumen SK Legalitas: "'.$title.'"',
        ]);

        return back()->with('success', 'Dokumen SK Legalitas berhasil dihapus.');
    }

    private function uploadPdf($file): string
    {
        $destination = public_path('documents/legalitas');
        if (! File::exists($destination)) {
            File::makeDirectory($destination, 0755, true);
        }

        $filename = 'SK_'.time().'_'.uniqid().'.'.$file->getClientOriginalExtension();
        $file->move($destination, $filename);

        return '/documents/legalitas/'.$filename;
    }
}
