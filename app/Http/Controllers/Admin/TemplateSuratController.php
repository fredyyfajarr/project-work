<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aktivitas;
use App\Models\TemplateSurat;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TemplateSuratController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/TemplateSurat/Index', [
            'templates' => TemplateSurat::orderBy('urutan')->orderBy('id')->get(),
        ]);
    }

    private function validateTemplate(Request $request, bool $withMessages = false): array
    {
        $rules = [
            'nama_template' => ['required', 'string', 'max:150'],
            'kode_surat' => ['required', 'string', 'max:30'],
            'perihal' => ['required', 'string', 'max:200'],
            'pejabat_nama' => ['required', 'string', 'max:150'],
            'pejabat_jabatan' => ['required', 'string', 'max:150'],
            'pejabat_nip' => ['nullable', 'string', 'max:50'],
            'format_nomor' => ['required', 'string', 'max:150'],
            'konten_pembuka' => ['nullable', 'string'],
            'konten_penutup' => ['nullable', 'string'],
            'syarat_lampiran' => ['nullable', 'string', 'max:255'],
            'ukuran_kertas' => ['nullable', 'in:A4,F4,Legal,Letter,A5'],
            'orientasi' => ['nullable', 'in:portrait,landscape'],
            'urutan' => ['nullable', 'integer', 'min:1'],
            'status' => ['required', 'in:aktif,nonaktif'],
        ];

        $messages = $withMessages ? [
            'nama_template.required' => 'Nama template surat wajib diisi.',
            'kode_surat.required' => 'Kode surat wajib diisi (contoh: SKET, SREK).',
            'perihal.required' => 'Perihal surat wajib diisi.',
            'pejabat_nama.required' => 'Nama pejabat penandatangan wajib diisi.',
            'pejabat_jabatan.required' => 'Jabatan penandatangan wajib diisi.',
            'format_nomor.required' => 'Format nomor surat wajib diisi.',
            'ukuran_kertas.in' => 'Ukuran kertas harus A4, F4, Legal, Letter, atau A5.',
            'orientasi.in' => 'Orientasi kertas harus portrait atau landscape.',
        ] : [];

        return $request->validate($rules, $messages);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateTemplate($request, true);

        $tpl = TemplateSurat::create([
            'nama_template' => $validated['nama_template'],
            'kode_surat' => strtoupper($validated['kode_surat']),
            'perihal' => $validated['perihal'],
            'pejabat_nama' => $validated['pejabat_nama'],
            'pejabat_jabatan' => $validated['pejabat_jabatan'],
            'pejabat_nip' => $validated['pejabat_nip'] ?? null,
            'format_nomor' => $validated['format_nomor'],
            'konten_pembuka' => $validated['konten_pembuka'] ?? null,
            'konten_penutup' => $validated['konten_penutup'] ?? null,
            'syarat_lampiran' => $validated['syarat_lampiran'] ?? null,
            'ukuran_kertas' => $validated['ukuran_kertas'] ?? 'A4',
            'orientasi' => $validated['orientasi'] ?? 'portrait',
            'urutan' => $validated['urutan'] ?? 1,
            'status' => $validated['status'],
        ]);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Menambahkan master template surat baru: "'.$tpl->nama_template.'"',
        ]);

        return back()->with('success', 'Template surat "'.$tpl->nama_template.'" berhasil ditambahkan.');
    }

    public function update(Request $request, int $id): RedirectResponse
    {
        $tpl = TemplateSurat::findOrFail($id);

        $validated = $this->validateTemplate($request);

        $tpl->update([
            'nama_template' => $validated['nama_template'],
            'kode_surat' => strtoupper($validated['kode_surat']),
            'perihal' => $validated['perihal'],
            'pejabat_nama' => $validated['pejabat_nama'],
            'pejabat_jabatan' => $validated['pejabat_jabatan'],
            'pejabat_nip' => $validated['pejabat_nip'] ?? null,
            'format_nomor' => $validated['format_nomor'],
            'konten_pembuka' => $validated['konten_pembuka'] ?? null,
            'konten_penutup' => $validated['konten_penutup'] ?? null,
            'syarat_lampiran' => $validated['syarat_lampiran'] ?? null,
            'ukuran_kertas' => $validated['ukuran_kertas'] ?? $tpl->ukuran_kertas ?? 'A4',
            'orientasi' => $validated['orientasi'] ?? $tpl->orientasi ?? 'portrait',
            'urutan' => $validated['urutan'] ?? $tpl->urutan,
            'status' => $validated['status'],
        ]);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memperbarui master template surat: "'.$tpl->nama_template.'"',
        ]);

        return back()->with('success', 'Template surat "'.$tpl->nama_template.'" berhasil diperbarui.');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $tpl = TemplateSurat::findOrFail($id);
        $title = $tpl->nama_template;
        $tpl->delete();

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Menghapus master template surat: "'.$title.'"',
        ]);

        return back()->with('success', 'Template surat berhasil dihapus.');
    }
}
