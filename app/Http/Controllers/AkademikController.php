<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAkademikRequest;
use App\Models\Akademik;
use App\Models\Aktivitas;
use App\Models\Mahasiswa;
use App\Services\ImportService;
use App\Support\PrivateStorage;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class AkademikController extends Controller
{
    public function __construct(private readonly ImportService $imports)
    {
    }

    public function index(Request $request): Response
    {
        $query = Mahasiswa::with('akademikTerbaru')
            ->select(['idMahasiswa', 'nim', 'nama', 'jurusan', 'status'])
            ->orderBy('nama');

        return Inertia::render('Admin/Akademik/Index', [
            'mahasiswa' => $query->get(),
            'filters' => $request->only('search'),
        ]);
    }

    public function show(int $id): Response
    {
        return Inertia::render('Admin/Akademik/Show', [
            'mahasiswa' => Mahasiswa::findOrFail($id),
            'riwayat' => Akademik::where('idMahasiswa', $id)->orderBy('semester')->get(),
        ]);
    }

    public function store(StoreAkademikRequest $request): RedirectResponse
    {
        $data = $request->validated();

        if (Akademik::where('idMahasiswa', $data['idMahasiswa'])->where('semester', $data['semester'])->exists()) {
            return back()->with('error', 'Semester tersebut sudah ada untuk mahasiswa ini.');
        }

        $data['ipk'] = $data['ipk'] ?? $data['ips'];
        $data['statusVerifikasi'] = 'valid'; // Input admin langsung berstatus valid
        $akademik = Akademik::create($data);
        Akademik::recalculateForMahasiswa((int) $data['idMahasiswa']);

        $mahasiswa = Mahasiswa::find($data['idMahasiswa']);
        Aktivitas::create(['user_id' => $request->user()->idUser, 'aktivitas' => 'Menambahkan data akademik semester '.$data['semester'].' mahasiswa "'.($mahasiswa->nama ?? '-').'"']);
        Cache::forget('statistik.detail');

        return back()->with('success', 'Data akademik berhasil ditambahkan dan IPK kumulatif dihitung otomatis.');
    }

    public function update(StoreAkademikRequest $request, int $id): RedirectResponse
    {
        $data = $request->validated();
        $akademik = Akademik::findOrFail($id);

        $duplikat = Akademik::where('idMahasiswa', $akademik->idMahasiswa)->where('semester', $data['semester'])->where('idAkademik', '!=', $akademik->idAkademik)->exists();
        if ($duplikat) {
            return back()->with('error', 'Semester tersebut sudah ada untuk mahasiswa ini.');
        }

        $akademik->update(['semester' => $data['semester'], 'ips' => $data['ips']]);
        Akademik::recalculateForMahasiswa((int) $akademik->idMahasiswa);

        $mahasiswa = Mahasiswa::find($akademik->idMahasiswa);
        Aktivitas::create(['user_id' => $request->user()->idUser, 'aktivitas' => 'Mengupdate data akademik semester '.$data['semester'].' mahasiswa "'.($mahasiswa->nama ?? '-').'"']);
        Cache::forget('statistik.detail');

        return back()->with('success', 'Data akademik berhasil diperbarui dan IPK kumulatif disinkronisasi ulang.');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $akademik = Akademik::findOrFail($id);
        $mahasiswaId = (int) $akademik->idMahasiswa;
        $mahasiswa = Mahasiswa::find($mahasiswaId);
        $semester = $akademik->semester;

        if ($akademik->fileKhs && ! Str::startsWith($akademik->fileKhs, ['http://', 'https://'])) {
            PrivateStorage::delete($akademik->fileKhs);
        }

        $akademik->delete();
        Akademik::recalculateForMahasiswa($mahasiswaId);

        Aktivitas::create(['user_id' => $request->user()->idUser, 'aktivitas' => 'Menghapus data akademik semester '.$semester.' mahasiswa "'.($mahasiswa->nama ?? '-').'"']);
        Cache::forget('statistik.detail');

        return back()->with('success', 'Data akademik berhasil dihapus dan IPK kumulatif disinkronisasi ulang.');
    }

    public function verifikasi(Request $request, int $id): RedirectResponse
    {
        $request->validate([
            'status' => ['required', 'in:valid,ditolak'],
            'catatan' => ['nullable', 'string', 'max:500'],
        ]);

        $akademik = Akademik::findOrFail($id);
        $akademik->update([
            'statusVerifikasi' => $request->status,
            'catatanVerifikasi' => $request->catatan,
        ]);

        Akademik::recalculateForMahasiswa((int) $akademik->idMahasiswa);
        Cache::forget('statistik.detail');

        $statusLabel = $request->status === 'valid' ? 'disetujui' : 'ditolak';
        $mahasiswa = Mahasiswa::find($akademik->idMahasiswa);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => "Admin memverifikasi bukti KHS semester {$akademik->semester} mahasiswa \"".($mahasiswa->nama ?? '-')."\" ({$statusLabel})",
        ]);

        return back()->with('success', "Bukti KHS semester {$akademik->semester} berhasil {$statusLabel}.");
    }

    public function preview(Request $request): Response
    {
        $request->validate(['file' => ['required', 'file', 'mimes:xlsx,xls']], ['file.required' => 'File Excel wajib diunggah.', 'file.mimes' => 'File harus berformat XLSX atau XLS.']);
        $result = $this->imports->previewAkademik($request->file('file'));
        session(['preview_akademik' => $result['mapped']]);

        return Inertia::render('Admin/Akademik/Preview', $result);
    }

    public function importExcel(Request $request): RedirectResponse
    {
        $mapped = session('preview_akademik');
        abort_if(! $mapped, 422, 'Tidak ada data preview.');
        ['berhasil' => $berhasil] = $this->imports->importAkademik($mapped);
        session()->forget('preview_akademik');

        // Sinkronisasi hitung ulang IPK kumulatif untuk seluruh mahasiswa yang datanya diimpor
        foreach (collect($mapped)->pluck('idMahasiswa')->unique()->filter() as $mId) {
            Akademik::recalculateForMahasiswa((int) $mId);
        }

        Aktivitas::create(['user_id' => $request->user()->idUser, 'aktivitas' => 'Import '.$berhasil.' data akademik']);

        return redirect()->route('admin.akademik.index')->with('success', "{$berhasil} data berhasil diimport.");
    }

    public function template(): BinaryFileResponse
    {
        $filePath = public_path('template_akademik.xlsx');
        abort_if(! file_exists($filePath), 404, 'File template tidak ditemukan.');

        return response()->download(
            $filePath,
            'Template_Import_Akademik_LLD_UNPAM.xlsx',
            [
                'Content-Type' => 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            ]
        );
    }
}
