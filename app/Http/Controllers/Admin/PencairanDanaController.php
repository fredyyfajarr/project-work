<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aktivitas;
use App\Models\Beasiswa;
use App\Models\Mahasiswa;
use App\Models\PencairanDana;
use App\Support\CsvSanitizer;
use App\Support\PrivateStorage;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PencairanDanaController extends Controller
{
    private function filteredQuery(Request $request)
    {
        $query = PencairanDana::with([
            'mahasiswa:idMahasiswa,nim,nama,jurusan,disabilitas,angkatan',
            'beasiswa:idBeasiswa,jenisBeasiswa,namaBank,noRekening',
            'permohonanSurat:id,jenis_surat,tanggal_pengajuan',
        ])->orderByDesc('tanggal_terima')->orderByDesc('id');

        if ($request->filled('kategori')) {
            $query->where('kategori_dana', $request->input('kategori'));
        }
        if ($request->filled('periode')) {
            $query->where('periode', $request->input('periode'));
        }
        if ($request->filled('status')) {
            $query->where('status_verifikasi', $request->input('status'));
        }
        if ($request->filled('dari')) {
            $query->whereDate('tanggal_terima', '>=', $request->input('dari'));
        }
        if ($request->filled('sampai')) {
            $query->whereDate('tanggal_terima', '<=', $request->input('sampai'));
        }
        if ($request->filled('search')) {
            $s = $request->input('search');
            $query->where(function ($q) use ($s) {
                $q->where('nama_program', 'like', "%{$s}%")
                    ->orWhere('catatan', 'like', "%{$s}%")
                    ->orWhereHas('mahasiswa', function ($mq) use ($s) {
                        $mq->where('nama', 'like', "%{$s}%")
                            ->orWhere('nim', 'like', "%{$s}%")
                            ->orWhere('jurusan', 'like', "%{$s}%");
                    });
            });
        }

        return $query;
    }

    public function index(Request $request): Response
    {
        $records = $this->filteredQuery($request)->get();

        $all = PencairanDana::query()->get();
        $verified = $all->where('status_verifikasi', 'terverifikasi');

        $rekapPeriode = [];
        foreach ($verified as $item) {
            $p = trim((string) ($item->periode ?: 'Tanpa Periode'));
            if (! isset($rekapPeriode[$p])) {
                $rekapPeriode[$p] = [
                    'periode' => $p,
                    'Beasiswa' => 0,
                    'Dana Pelatihan' => 0,
                    'Bantuan Lainnya' => 0,
                    'total' => 0,
                    'count' => 0,
                ];
            }
            $kat = in_array($item->kategori_dana, ['Beasiswa', 'Dana Pelatihan', 'Bantuan Lainnya'], true)
                ? $item->kategori_dana
                : 'Bantuan Lainnya';
            $rekapPeriode[$p][$kat] += (int) $item->nominal;
            $rekapPeriode[$p]['total'] += (int) $item->nominal;
            $rekapPeriode[$p]['count']++;
        }
        krsort($rekapPeriode);

        return Inertia::render('Admin/LaporanPencairan/Index', [
            'pencairan' => $records,
            'stats' => [
                'totalNominal' => (int) $verified->sum('nominal'),
                'totalBeasiswa' => (int) $verified->where('kategori_dana', 'Beasiswa')->sum('nominal'),
                'totalPelatihan' => (int) $verified->where('kategori_dana', 'Dana Pelatihan')->sum('nominal'),
                'totalLainnya' => (int) $verified->where('kategori_dana', 'Bantuan Lainnya')->sum('nominal'),
                'totalTransaksi' => $verified->count(),
                'totalPenerimaUnik' => $verified->pluck('idMahasiswa')->unique()->count(),
                'menungguVerifikasi' => $all->where('status_verifikasi', 'menunggu_verifikasi')->count(),
            ],
            'rekapPeriode' => array_values($rekapPeriode),
            'periodeList' => PencairanDana::select('periode')->whereNotNull('periode')->distinct()->orderByDesc('periode')->pluck('periode'),
            'mahasiswaOptions' => Mahasiswa::orderBy('nama')->get(['idMahasiswa', 'nim', 'nama', 'jurusan', 'angkatan']),
            'filters' => $request->only('kategori', 'periode', 'status', 'dari', 'sampai', 'search'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'idMahasiswa' => ['required', 'exists:mahasiswa,idMahasiswa'],
            'kategori_dana' => ['required', 'in:Beasiswa,Dana Pelatihan,Bantuan Lainnya'],
            'nama_program' => ['required', 'string', 'max:150'],
            'periode' => ['nullable', 'string', 'max:50'],
            'tanggal_terima' => ['required', 'date'],
            'nominal' => ['required', 'integer', 'min:1000', 'max:500000000'],
            'metode_pencairan' => ['required', 'string', 'max:50'],
            'foto_bukti' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ], [
            'idMahasiswa.required' => 'Mahasiswa penerima wajib dipilih.',
            'nama_program.required' => 'Nama program / keterangan dana wajib diisi.',
            'tanggal_terima.required' => 'Tanggal penerimaan uang wajib diisi.',
            'nominal.required' => 'Jumlah uang diterima wajib diisi.',
            'nominal.min' => 'Nominal minimal Rp 1.000.',
            'foto_bukti.mimes' => 'Foto bukti harus berformat JPG, PNG, WEBP, atau PDF.',
        ]);

        $mhs = Mahasiswa::findOrFail($validated['idMahasiswa']);
        $beasiswa = $validated['kategori_dana'] === 'Beasiswa'
            ? Beasiswa::where('idMahasiswa', $mhs->idMahasiswa)->latest('idBeasiswa')->first()
            : null;

        $fotoPath = $request->hasFile('foto_bukti')
            ? PrivateStorage::store($request->file('foto_bukti'), 'pencairan/bukti')
            : null;

        PencairanDana::create([
            'idMahasiswa' => $mhs->idMahasiswa,
            'idBeasiswa' => $beasiswa?->idBeasiswa,
            'kategori_dana' => $validated['kategori_dana'],
            'nama_program' => $validated['nama_program'],
            'periode' => ($validated['periode'] ?? null) ?: $mhs->angkatan,
            'tanggal_terima' => $validated['tanggal_terima'],
            'nominal' => (int) $validated['nominal'],
            'metode_pencairan' => $validated['metode_pencairan'],
            'foto_bukti' => $fotoPath,
            'catatan' => $validated['catatan'] ?? null,
            'status_verifikasi' => 'terverifikasi',
            'dicatat_oleh' => $request->user()->idUser,
        ]);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Mencatat pencairan '.$validated['kategori_dana'].' untuk "'.$mhs->nama.'" sebesar Rp '.number_format((int) $validated['nominal'], 0, ',', '.'),
        ]);

        return back()->with('success', 'Catatan penerimaan '.$validated['kategori_dana'].' berhasil disimpan ke Laporan Pencairan Uang.');
    }

    public function verifikasi(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'status_verifikasi' => ['required', 'in:terverifikasi,ditolak,menunggu_verifikasi'],
            'catatan' => ['nullable', 'string', 'max:1000'],
            'nominal' => ['nullable', 'integer', 'min:1000', 'max:500000000'],
            'tanggal_terima' => ['nullable', 'date'],
        ]);

        $row = PencairanDana::with('mahasiswa')->findOrFail($id);
        $row->update([
            'status_verifikasi' => $validated['status_verifikasi'],
            'catatan' => $validated['catatan'] ?? $row->catatan,
            'nominal' => $validated['nominal'] ?? $row->nominal,
            'tanggal_terima' => $validated['tanggal_terima'] ?? $row->tanggal_terima,
        ]);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memverifikasi pencairan dana "'.$row->mahasiswa?->nama.'" menjadi '.strtoupper($validated['status_verifikasi']),
        ]);

        return back()->with('success', 'Status verifikasi pencairan dana berhasil diperbarui.');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $row = PencairanDana::with('mahasiswa')->findOrFail($id);
        PrivateStorage::delete($row->foto_bukti);
        $nama = $row->mahasiswa?->nama ?? '-';
        $row->delete();

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Menghapus catatan pencairan dana mahasiswa "'.$nama.'"',
        ]);

        return back()->with('success', 'Catatan pencairan dana berhasil dihapus.');
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $rows = $this->filteredQuery($request)->get();
        $fileName = 'laporan-pencairan-dana-lld-'.date('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($rows) {
            $out = fopen('php://output', 'w');
            fprintf($out, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($out, [
                'Tanggal Terima',
                'NIM',
                'Nama Mahasiswa',
                'Program Studi',
                'Kategori Dana',
                'Nama Program',
                'Periode TS',
                'Nominal (Rp)',
                'Metode',
                'Status Verifikasi',
                'Catatan',
            ]);

            foreach ($rows as $r) {
                fputcsv($out, [
                    $r->tanggal_terima ? $r->tanggal_terima->format('Y-m-d') : '-',
                    CsvSanitizer::digits($r->mahasiswa?->nim),
                    CsvSanitizer::cell($r->mahasiswa?->nama),
                    CsvSanitizer::cell($r->mahasiswa?->jurusan),
                    CsvSanitizer::cell($r->kategori_dana),
                    CsvSanitizer::cell($r->nama_program),
                    CsvSanitizer::cell($r->periode),
                    (int) $r->nominal,
                    CsvSanitizer::cell($r->metode_pencairan),
                    strtoupper((string) $r->status_verifikasi),
                    CsvSanitizer::cell($r->catatan),
                ]);
            }
            fclose($out);
        }, $fileName, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }

    public function exportPdf(Request $request)
    {
        $rows = $this->filteredQuery($request)->get();
        $verified = $rows->where('status_verifikasi', 'terverifikasi');

        $summary = [
            'totalNominal' => (int) $verified->sum('nominal'),
            'totalBeasiswa' => (int) $verified->where('kategori_dana', 'Beasiswa')->sum('nominal'),
            'totalPelatihan' => (int) $verified->where('kategori_dana', 'Dana Pelatihan')->sum('nominal'),
            'totalLainnya' => (int) $verified->where('kategori_dana', 'Bantuan Lainnya')->sum('nominal'),
            'jumlahTransaksi' => $verified->count(),
        ];

        $filters = $request->only('kategori', 'periode', 'status', 'dari', 'sampai');

        return Pdf::loadView('pdf.laporan-pencairan', compact('rows', 'summary', 'filters'))
            ->setPaper('a4', 'landscape')
            ->download('laporan-pencairan-uang-lld-'.date('Ymd').'.pdf');
    }
}
