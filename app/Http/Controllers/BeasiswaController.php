<?php

namespace App\Http\Controllers;

use App\Models\Aktivitas;
use App\Models\Beasiswa;
use App\Models\Mahasiswa;
use App\Models\PencairanDana;
use App\Support\CsvSanitizer;
use App\Support\PrivateStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class BeasiswaController extends Controller
{
    /** Admin & Kabid Viktor Beasiswa Management */
    public function adminIndex(Request $request): Response
    {
        $statsRow = Beasiswa::selectRaw("
            COUNT(*) as total,
            COALESCE(SUM(CASE WHEN status = 'Menunggu Verifikasi' THEN 1 ELSE 0 END), 0) as menunggu,
            COALESCE(SUM(CASE WHEN status = 'Disetujui' THEN 1 ELSE 0 END), 0) as disetujui,
            COALESCE(SUM(CASE WHEN status = 'Ditolak' THEN 1 ELSE 0 END), 0) as ditolak
        ")->first();

        // Auto-sinkron jika belum ada data sama sekali dari master data
        if ((int) ($statsRow->total ?? 0) === 0) {
            $this->performMasterSync();
            $statsRow = Beasiswa::selectRaw("
                COUNT(*) as total,
                COALESCE(SUM(CASE WHEN status = 'Menunggu Verifikasi' THEN 1 ELSE 0 END), 0) as menunggu,
                COALESCE(SUM(CASE WHEN status = 'Disetujui' THEN 1 ELSE 0 END), 0) as disetujui,
                COALESCE(SUM(CASE WHEN status = 'Ditolak' THEN 1 ELSE 0 END), 0) as ditolak
            ")->first();
        }

        $query = Beasiswa::with('mahasiswa:idMahasiswa,nim,nama,jurusan,disabilitas,nik')->latest();

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        if ($request->filled('jenis')) {
            $query->where('jenisBeasiswa', $request->input('jenis'));
        }

        if ($request->filled('search')) {
            $search = $request->input('search');
            $query->where(function ($outer) use ($search) {
                $outer->whereHas('mahasiswa', function ($q) use ($search) {
                    $q->where('nama', 'like', "%{$search}%")
                      ->orWhere('nim', 'like', "%{$search}%")
                      ->orWhere('jurusan', 'like', "%{$search}%");
                })->orWhere('noRekening', 'like', "%{$search}%")
                  ->orWhere('namaBank', 'like', "%{$search}%")
                  ->orWhere('atasNama', 'like', "%{$search}%")
                  ->orWhere('jenisBeasiswa', 'like', "%{$search}%");
            });
        }

        $mahasiswaOptions = Mahasiswa::orderBy('nama')
            ->get(['idMahasiswa', 'nim', 'nama', 'jurusan', 'jalurMasuk']);

        return Inertia::render('Admin/Beasiswa/Index', [
            'data' => $query->get(),
            'mahasiswaOptions' => $mahasiswaOptions,
            'filters' => $request->only('status', 'jenis', 'search'),
            'stats' => [
                'total' => (int) ($statsRow->total ?? 0),
                'menunggu' => (int) ($statsRow->menunggu ?? 0),
                'disetujui' => (int) ($statsRow->disetujui ?? 0),
                'ditolak' => (int) ($statsRow->ditolak ?? 0),
            ],
        ]);
    }

    /** Sinkronisasi otomatis data beasiswa dari master data mahasiswa */
    public function syncMaster(Request $request): RedirectResponse
    {
        $count = $this->performMasterSync();

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => "Sinkronisasi master data beasiswa ({$count} data tersinkron)",
        ]);

        return back()->with('success', "Berhasil menyinkronkan {$count} data penerima beasiswa dari database master mahasiswa.");
    }

    private function performMasterSync(): int
    {
        $recipients = Mahasiswa::whereNotNull('jalurMasuk')
            ->where('jalurMasuk', 'like', '%beasiswa%')
            ->where('jalurMasuk', 'not like', '%non beasiswa%')
            ->get();

        $synced = 0;
        foreach ($recipients as $m) {
            $cleanJenis = trim(str_replace("\n", ' ', $m->jalurMasuk));
            $record = Beasiswa::firstOrCreate(
                ['idMahasiswa' => $m->idMahasiswa],
                [
                    'nikKtp' => $m->nik,
                    'namaBank' => 'Dalam Pendataan',
                    'noRekening' => '-',
                    'atasNama' => $m->nama,
                    'jenisBeasiswa' => $cleanJenis,
                    'status' => 'Disetujui',
                    'catatan' => 'Penerima beasiswa aktif hasil sinkronisasi database master mahasiswa UNPAM.',
                    'periode' => 'Tahun 2024/2025',
                ]
            );
            if ($record->wasRecentlyCreated) {
                $synced++;
            }
        }

        return $synced;
    }

    /** Tambah / Tetapkan Penerima Beasiswa Baru oleh Admin */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'idMahasiswa' => ['required', 'exists:mahasiswa,idMahasiswa'],
            'jenisBeasiswa' => ['required', 'string', 'max:150'],
            'status' => ['required', 'string', 'in:Disetujui,Menunggu Verifikasi,Ditolak'],
            'namaBank' => ['nullable', 'string', 'max:100'],
            'noRekening' => ['nullable', 'string', 'max:50'],
            'atasNama' => ['nullable', 'string', 'max:150'],
            'periode' => ['nullable', 'string', 'max:50'],
            'catatan' => ['nullable', 'string', 'max:500'],
            'nomorSkRektor' => ['nullable', 'string', 'max:100'],
            'fileSkRektor' => ['nullable', 'file', 'mimes:pdf', 'max:5120'],
        ]);

        $m = Mahasiswa::findOrFail($validated['idMahasiswa']);

        $filePath = null;
        if ($request->hasFile('fileSkRektor')) {
            $filePath = PrivateStorage::store($request->file('fileSkRektor'), 'documents/beasiswa/sk_rektor');
        }

        $beasiswa = Beasiswa::updateOrCreate(
            ['idMahasiswa' => $m->idMahasiswa],
            [
                'nikKtp' => $m->nik,
                'namaBank' => ($validated['namaBank'] ?? null) ?: 'Dalam Pendataan',
                'noRekening' => ($validated['noRekening'] ?? null) ?: '-',
                'atasNama' => ($validated['atasNama'] ?? null) ?: $m->nama,
                'jenisBeasiswa' => $validated['jenisBeasiswa'],
                'status' => $validated['status'],
                'catatan' => $validated['catatan'] ?? null,
                'periode' => ($validated['periode'] ?? null) ?: '2024/2025 Ganjil',
                'nomorSkRektor' => $validated['nomorSkRektor'] ?? null,
                'fileSkRektor' => $filePath,
            ]
        );

        // Selaraskan juga kolom jalurMasuk di tabel mahasiswa
        $m->update(['jalurMasuk' => $validated['jenisBeasiswa']]);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Menetapkan penerima beasiswa "'.$m->nama.'" ('.$validated['jenisBeasiswa'].')',
        ]);

        return back()->with('success', 'Data penerima beasiswa berhasil ditetapkan dan disinkronkan ke master data.');
    }

    /** Edit / Sesuaikan Data Beasiswa oleh Admin */
    public function update(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'jenisBeasiswa' => ['required', 'string', 'max:150'],
            'status' => ['required', 'string', 'in:Disetujui,Menunggu Verifikasi,Ditolak'],
            'namaBank' => ['nullable', 'string', 'max:100'],
            'noRekening' => ['nullable', 'string', 'max:50'],
            'atasNama' => ['nullable', 'string', 'max:150'],
            'periode' => ['nullable', 'string', 'max:50'],
            'catatan' => ['nullable', 'string', 'max:500'],
            'nomorSkRektor' => ['nullable', 'string', 'max:100'],
            'fileSkRektor' => ['nullable', 'file', 'mimes:pdf', 'max:5120'],
            'hapusFileSkRektor' => ['nullable', 'boolean'],
        ]);

        $beasiswa = Beasiswa::with('mahasiswa')->findOrFail($id);
        $updateData = [
            'jenisBeasiswa' => $validated['jenisBeasiswa'],
            'status' => $validated['status'],
            'namaBank' => ($validated['namaBank'] ?? null) ?: $beasiswa->namaBank,
            'noRekening' => ($validated['noRekening'] ?? null) ?: $beasiswa->noRekening,
            'atasNama' => ($validated['atasNama'] ?? null) ?: $beasiswa->atasNama,
            'periode' => ($validated['periode'] ?? null) ?: $beasiswa->periode,
            'catatan' => $validated['catatan'] ?? null,
            'nomorSkRektor' => $validated['nomorSkRektor'] ?? $beasiswa->nomorSkRektor,
        ];

        if ($request->hasFile('fileSkRektor')) {
            PrivateStorage::delete($beasiswa->fileSkRektor);
            $updateData['fileSkRektor'] = PrivateStorage::store($request->file('fileSkRektor'), 'documents/beasiswa/sk_rektor');
        } elseif ($request->boolean('hapusFileSkRektor')) {
            PrivateStorage::delete($beasiswa->fileSkRektor);
            $updateData['fileSkRektor'] = null;
        }

        $beasiswa->update($updateData);

        if ($beasiswa->mahasiswa) {
            $beasiswa->mahasiswa->update(['jalurMasuk' => $validated['jenisBeasiswa']]);
        }

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memperbarui data beasiswa mahasiswa "'.$beasiswa->mahasiswa?->nama.'"',
        ]);

        return back()->with('success', 'Data beasiswa berhasil diperbarui.');
    }

    /** Hapus / Batalkan Beasiswa */
    public function destroy(Request $request, int $id): RedirectResponse
    {
        $beasiswa = Beasiswa::with('mahasiswa')->findOrFail($id);
        $nama = $beasiswa->mahasiswa?->nama ?? '-';

        if ($beasiswa->fileSkRektor) {
            PrivateStorage::delete($beasiswa->fileSkRektor);
        }

        if ($beasiswa->mahasiswa) {
            $beasiswa->mahasiswa->update(['jalurMasuk' => 'Non Beasiswa']);
        }

        $beasiswa->delete();

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Menghapus data beasiswa mahasiswa "'.$nama.'"',
        ]);

        return back()->with('success', 'Data beasiswa berhasil dihapus dan status mahasiswa dikembalikan ke Non Beasiswa.');
    }

    /** Verifikasi status beasiswa oleh Admin / Kabid Viktor */
    public function verifikasi(Request $request, int $id): RedirectResponse
    {
        $request->validate([
            'status' => ['required', 'string', 'in:Disetujui,Ditolak,Menunggu Verifikasi'],
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        $beasiswa = Beasiswa::with('mahasiswa')->findOrFail($id);
        $beasiswa->status = $request->input('status');
        $beasiswa->catatan = $request->input('catatan');
        $beasiswa->save();

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memverifikasi beasiswa mahasiswa "'.$beasiswa->mahasiswa?->nama.'" menjadi '.strtoupper($beasiswa->status),
        ]);

        return back()->with('success', 'Status verifikasi beasiswa berhasil diperbarui.');
    }

    /** Mahasiswa Beasiswa Page */
    public function mahasiswaIndex(Request $request): Response
    {
        $mahasiswa = $request->user()->mahasiswa;
        if (! $mahasiswa) {
            abort(403, 'Akses khusus mahasiswa aktif.');
        }

        $jalur = trim((string) $mahasiswa->jalurMasuk);
        $isBeasiswaMaster = ! empty($jalur) && ! in_array(strtolower($jalur), ['reguler', 'non beasiswa', 'reguler a', 'reguler b', 'reguler c', 'mandiri', '-'], true);

        $beasiswa = Beasiswa::where('idMahasiswa', $mahasiswa->idMahasiswa)->latest()->first();
        $pencairanList = PencairanDana::where('idMahasiswa', $mahasiswa->idMahasiswa)
            ->orderByDesc('tanggal_terima')
            ->orderByDesc('id')
            ->get();

        return Inertia::render('Mahasiswa/Beasiswa', [
            'beasiswa' => $beasiswa,
            'mahasiswa' => $mahasiswa,
            'isBeasiswaMaster' => $isBeasiswaMaster,
            'namaBeasiswa' => $isBeasiswaMaster ? $jalur : ($beasiswa?->jenisBeasiswa ?? 'Beasiswa Disabilitas'),
            'pencairanList' => $pencairanList,
        ]);
    }

    /** Mahasiswa Catat Penerimaan Beasiswa / Dana Pelatihan + Unggah Foto Bukti */
    public function mahasiswaStorePencairan(Request $request): RedirectResponse
    {
        $mahasiswa = $request->user()->mahasiswa;
        if (! $mahasiswa) {
            abort(403, 'Akses khusus mahasiswa aktif.');
        }

        $validated = $request->validate([
            'kategori_dana' => ['required', 'in:Beasiswa,Dana Pelatihan,Bantuan Lainnya'],
            'nama_program' => ['required', 'string', 'max:150'],
            'periode' => ['nullable', 'string', 'max:50'],
            'tanggal_terima' => ['required', 'date'],
            'nominal' => ['required', 'integer', 'min:1000', 'max:500000000'],
            'metode_pencairan' => ['required', 'in:Transfer Bank,Tunai / Penyerahan Langsung'],
            'foto_bukti' => ['required', 'file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
            'catatan' => ['nullable', 'string', 'max:1000'],
        ], [
            'kategori_dana.required' => 'Jenis dana (Beasiswa / Dana Pelatihan) wajib dipilih.',
            'nama_program.required' => 'Nama program / keterangan dana wajib diisi.',
            'tanggal_terima.required' => 'Tanggal penerimaan uang wajib diisi.',
            'nominal.required' => 'Jumlah uang yang diterima wajib diisi.',
            'nominal.min' => 'Nominal minimal Rp 1.000.',
            'foto_bukti.required' => 'Foto bukti penerimaan uang wajib diunggah.',
            'foto_bukti.mimes' => 'Foto bukti harus berformat JPG, PNG, WEBP, atau PDF.',
            'foto_bukti.max' => 'Ukuran file foto bukti maksimal 5MB.',
        ]);

        $beasiswa = $validated['kategori_dana'] === 'Beasiswa'
            ? Beasiswa::where('idMahasiswa', $mahasiswa->idMahasiswa)->latest('idBeasiswa')->first()
            : null;

        $fotoPath = PrivateStorage::store($request->file('foto_bukti'), 'pencairan/bukti');

        PencairanDana::create([
            'idMahasiswa' => $mahasiswa->idMahasiswa,
            'idBeasiswa' => $beasiswa?->idBeasiswa,
            'kategori_dana' => $validated['kategori_dana'],
            'nama_program' => $validated['nama_program'],
            'periode' => ($validated['periode'] ?? null) ?: $mahasiswa->angkatan,
            'tanggal_terima' => $validated['tanggal_terima'],
            'nominal' => (int) $validated['nominal'],
            'metode_pencairan' => $validated['metode_pencairan'],
            'foto_bukti' => $fotoPath,
            'catatan' => $validated['catatan'] ?? null,
            'status_verifikasi' => 'menunggu_verifikasi',
            'dicatat_oleh' => $request->user()->idUser,
        ]);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Mahasiswa "'.$mahasiswa->nama.'" mencatat penerimaan '.$validated['kategori_dana'].' sebesar Rp '.number_format((int) $validated['nominal'], 0, ',', '.'),
        ]);

        return back()->with('success', 'Catatan penerimaan '.$validated['kategori_dana'].' & foto bukti berhasil dikirim untuk verifikasi admin.');
    }

    /** Mahasiswa Store / Update Data Beasiswa */
    public function mahasiswaStore(Request $request): RedirectResponse
    {
        $mahasiswa = $request->user()->mahasiswa;
        if (! $mahasiswa) {
            abort(403, 'Akses khusus mahasiswa aktif.');
        }

        $validated = $request->validate([
            'nikKtp' => ['nullable', 'string', 'regex:/^[0-9]+$/', 'max:16'],
            'namaBank' => ['required', 'string', 'max:100'],
            'noRekening' => ['required', 'string', 'regex:/^[0-9]+$/', 'max:25'],
            'atasNama' => ['required', 'string', 'max:100', "regex:/^[a-zA-Z\s.,'`-]+$/"],
            'jenisBeasiswa' => ['nullable', 'string', 'max:100'],
            'periode' => ['nullable', 'string', 'max:50'],
            'fileBukuTabungan' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'nikKtp.regex' => 'NIK KTP harus berupa angka.',
            'nikKtp.max' => 'NIK KTP maksimal 16 digit angka.',
            'namaBank.required' => 'Nama bank wajib diisi.',
            'noRekening.required' => 'Nomor rekening wajib diisi.',
            'noRekening.regex' => 'Nomor rekening harus berupa angka.',
            'atasNama.required' => 'Nama pemilik rekening wajib diisi.',
            'atasNama.regex' => 'Nama pemilik rekening hanya boleh berisi huruf (tidak boleh angka atau simbol).',
            'fileBukuTabungan.mimes' => 'File buku tabungan harus berformat PDF, JPG, JPEG, atau PNG.',
            'fileBukuTabungan.max' => 'Ukuran file maksimal 5MB.',
        ]);

        $beasiswa = Beasiswa::where('idMahasiswa', $mahasiswa->idMahasiswa)->latest()->first();

        if (! $beasiswa) {
            $beasiswa = new Beasiswa();
            $beasiswa->idMahasiswa = $mahasiswa->idMahasiswa;
        }

        $beasiswa->nikKtp = $validated['nikKtp'] ?? $mahasiswa->nik;
        $beasiswa->namaBank = $validated['namaBank'];
        $beasiswa->noRekening = $validated['noRekening'];
        $beasiswa->atasNama = $validated['atasNama'];
        $beasiswa->jenisBeasiswa = $validated['jenisBeasiswa'] ?? 'Beasiswa Disabilitas';
        $beasiswa->periode = $validated['periode'] ?? date('Y');
        $beasiswa->status = 'Menunggu Verifikasi';

        if ($request->hasFile('fileBukuTabungan')) {
            PrivateStorage::delete($beasiswa->fileBukuTabungan);
            $beasiswa->fileBukuTabungan = PrivateStorage::store($request->file('fileBukuTabungan'), 'beasiswa/buku_tabungan');
        }

        $beasiswa->save();

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Mahasiswa "'.$mahasiswa->nama.'" mengajukan/memperbarui data rekening beasiswa',
        ]);

        return back()->with('success', 'Data beasiswa dan rekening Anda berhasil dikirim untuk verifikasi.');
    }

    /** Export Beasiswa to CSV */
    public function export(Request $request): StreamedResponse
    {
        $fileName = 'data-beasiswa-lld-'.date('Ymd-His').'.csv';
        $query = Beasiswa::with('mahasiswa')->orderBy('idBeasiswa', 'desc');

        if ($request->filled('status')) {
            $query->where('status', $request->input('status'));
        }

        $records = $query->get();

        $headers = [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Content-Disposition' => "attachment; filename=\"$fileName\"",
        ];

        return response()->stream(function () use ($records) {
            $handle = fopen('php://output', 'w');
            fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF)); // UTF-8 BOM
            fputcsv($handle, ['ID', 'NIM', 'Nama Mahasiswa', 'Program Studi', 'Disabilitas', 'Nama Bank', 'No Rekening', 'Atas Nama', 'Jenis Beasiswa', 'Status', 'Catatan', 'Tanggal Pengajuan']);

            foreach ($records as $b) {
                fputcsv($handle, [
                    $b->idBeasiswa,
                    CsvSanitizer::digits($b->mahasiswa?->nim),
                    CsvSanitizer::cell($b->mahasiswa?->nama),
                    CsvSanitizer::cell($b->mahasiswa?->jurusan),
                    CsvSanitizer::cell($b->mahasiswa?->disabilitas),
                    CsvSanitizer::cell($b->namaBank),
                    CsvSanitizer::digits($b->noRekening),
                    CsvSanitizer::cell($b->atasNama),
                    CsvSanitizer::cell($b->jenisBeasiswa),
                    CsvSanitizer::cell($b->status),
                    CsvSanitizer::cell($b->catatan),
                    $b->created_at ? $b->created_at->format('d/m/Y H:i') : '-',
                ]);
            }
            fclose($handle);
        }, 200, $headers);
    }
}
