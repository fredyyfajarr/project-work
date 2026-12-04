<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aktivitas;
use App\Models\PencairanDana;
use App\Models\PermohonanSurat;
use App\Models\TemplateSurat;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PermohonanSuratController extends Controller
{
    public function index(Request $request): Response
    {
        $query = PermohonanSurat::with(['mahasiswa', 'pencairanDana'])->orderByDesc('created_at');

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
                'dana_menunggu' => PermohonanSurat::where('status_dana', 'menunggu_validasi')->count(),
                'dana_disetujui' => (int) PermohonanSurat::where('status_dana', 'disetujui')->sum('nominal_disetujui'),
            ],
        ]);
    }

    public function updateStatus(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:diajukan,diproses,selesai,ditolak'],
            'catatan_admin' => ['nullable', 'string', 'max:1000'],
            'file_surat_jadi' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'status_dana' => ['nullable', 'in:tidak_ada,menunggu_validasi,disetujui,ditolak'],
            'nominal_disetujui' => ['nullable', 'integer', 'min:0', 'max:500000000'],
            'tanggal_penyerahan_uang' => ['nullable', 'date'],
            'bukti_penyerahan_uang' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:5120'],
            'catatan_dana_admin' => ['nullable', 'string', 'max:1000'],
        ], [
            'file_surat_jadi.mimes' => 'File surat harus berformat PDF, JPG, atau PNG.',
            'file_surat_jadi.max' => 'Ukuran file surat maksimal 5MB.',
            'nominal_disetujui.integer' => 'Nominal disetujui harus berupa angka.',
            'bukti_penyerahan_uang.mimes' => 'Bukti penyerahan uang harus berformat PDF, JPG, JPEG, PNG, atau WEBP.',
            'bukti_penyerahan_uang.max' => 'Ukuran bukti penyerahan uang maksimal 5MB.',
        ]);

        $surat = PermohonanSurat::with('mahasiswa')->findOrFail($id);
        $payload = [
            'status' => $validated['status'],
            'catatan_admin' => $validated['catatan_admin'] ?? $surat->catatan_admin,
        ];

        if ($surat->mengajukan_dana || isset($validated['status_dana'])) {
            $statusDana = $validated['status_dana'] ?? $surat->status_dana ?? 'menunggu_validasi';
            $payload['status_dana'] = $statusDana;
            $payload['catatan_dana_admin'] = $validated['catatan_dana_admin'] ?? $surat->catatan_dana_admin;

            if ($statusDana === 'disetujui') {
                $payload['nominal_disetujui'] = array_key_exists('nominal_disetujui', $validated) && $validated['nominal_disetujui'] !== null
                    ? (int) $validated['nominal_disetujui']
                    : ($surat->nominal_disetujui ?? $surat->nominal_diajukan ?? 0);
                $payload['tanggal_penyerahan_uang'] = $validated['tanggal_penyerahan_uang'] ?? $surat->tanggal_penyerahan_uang;
            } elseif ($statusDana === 'ditolak') {
                $payload['nominal_disetujui'] = 0;
            }
        }

        if ($request->hasFile('file_surat_jadi')) {
            if ($surat->file_surat_jadi && ! Str::startsWith($surat->file_surat_jadi, ['http://', 'https://'])) {
                Storage::disk('public')->delete($surat->file_surat_jadi);
            }
            $payload['file_surat_jadi'] = $request->file('file_surat_jadi')->store('surat/selesai', 'public');
        }

        if ($request->hasFile('bukti_penyerahan_uang')) {
            if ($surat->bukti_penyerahan_uang && ! Str::startsWith($surat->bukti_penyerahan_uang, ['http://', 'https://'])) {
                Storage::disk('public')->delete($surat->bukti_penyerahan_uang);
            }
            $payload['bukti_penyerahan_uang'] = $request->file('bukti_penyerahan_uang')->store('surat/bukti_dana', 'public');
            if (empty($payload['tanggal_penyerahan_uang']) && empty($surat->tanggal_penyerahan_uang)) {
                $payload['tanggal_penyerahan_uang'] = now()->toDateString();
            }
        }

        $surat->update($payload);

        // Sinkron otomatis ke ledger PencairanDana apabila dana disetujui & diserahkan
        $finalStatusDana = $surat->status_dana;
        $finalNominal = (int) ($surat->nominal_disetujui ?? 0);
        if ($surat->mengajukan_dana && $finalStatusDana === 'disetujui' && $finalNominal > 0 && ($surat->tanggal_penyerahan_uang || $surat->bukti_penyerahan_uang)) {
            $kategoriDana = Str::contains(strtolower($surat->jenis_surat.' '.$surat->keterangan_dana), ['pelatihan', 'workshop', 'sertifikasi', 'bimtek', 'seminar'])
                ? 'Dana Pelatihan'
                : (Str::contains(strtolower($surat->jenis_surat.' '.$surat->keterangan_dana), 'beasiswa') ? 'Beasiswa' : 'Bantuan Lainnya');

            PencairanDana::updateOrCreate(
                ['idPermohonanSurat' => $surat->id],
                [
                    'idMahasiswa' => $surat->idMahasiswa,
                    'kategori_dana' => $kategoriDana,
                    'nama_program' => $surat->jenis_surat.($surat->keterangan_dana ? ' — '.$surat->keterangan_dana : ''),
                    'periode' => $surat->mahasiswa?->angkatan ?? null,
                    'tanggal_terima' => $surat->tanggal_penyerahan_uang ?? now()->toDateString(),
                    'nominal' => $finalNominal,
                    'metode_pencairan' => 'Penyerahan via Permohonan Surat',
                    'foto_bukti' => $surat->bukti_penyerahan_uang,
                    'catatan' => $surat->catatan_dana_admin ?? $surat->keperluan,
                    'status_verifikasi' => 'terverifikasi',
                    'dicatat_oleh' => $request->user()->idUser,
                ]
            );
        }

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memperbarui status permohonan surat mahasiswa "'.$surat->mahasiswa?->nama.'" menjadi: '.$validated['status'],
        ]);

        return back()->with('success', 'Status permohonan surat berhasil diperbarui.');
    }
}
