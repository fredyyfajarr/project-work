<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreMahasiswaRequest;
use App\Http\Requests\UpdateMahasiswaRequest;
use App\Models\Aktivitas;
use App\Models\ImportLog;
use App\Models\Keluarga;
use App\Models\Mahasiswa;
use App\Services\DisabilitasService;
use App\Services\ImportService;
use App\Services\StudentAccountService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class MahasiswaController extends Controller
{
    private const KELUARGA_KEYS = ['namaAyah', 'namaIbu', 'pekerjaanAyah', 'pekerjaanIbu', 'noHpAyah', 'noHpIbu'];

    public function __construct(
        private readonly DisabilitasService $disabilitas,
        private readonly StudentAccountService $accounts,
        private readonly ImportService $imports,
    ) {
    }

    public function index(Request $request): Response
    {
        $rows = Mahasiswa::with('akademikTerbaru')
            ->select(['idMahasiswa', 'nim', 'nama', 'jurusan', 'angkatan', 'disabilitas', 'jenisHambatan', 'jalurMasuk', 'status', 'fotoProfil', 'fotoProfilPending', 'fotoProfilStatus'])
            ->orderBy('nama')
            ->get();

        return Inertia::render('Admin/Mahasiswa/Index', [
            'data' => $rows,
            'jurusan' => $rows->pluck('jurusan')->filter(fn ($v) => $v !== null && $v !== '')->unique()->sort()->values(),
            'angkatanList' => $rows->pluck('angkatan')->filter(fn ($v) => $v !== null && $v !== '')->unique()->sortDesc()->values(),
            'filters' => $request->only('jurusan', 'angkatan', 'disabilitas', 'status', 'search'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/Mahasiswa/Create');
    }

    public function store(StoreMahasiswaRequest $request): RedirectResponse
    {
        $data = $this->normalized($request->validated());
        foreach (['fileKtp', 'fileKk', 'fileSuratKerja', 'fotoProfil'] as $docKey) {
            if ($request->hasFile($docKey)) {
                $data[$docKey] = $request->file($docKey)->store('documents/mahasiswa', 'public');
            }
        }
        $m = DB::transaction(function () use ($data) {
            $mahasiswa = Mahasiswa::create(Arr::except($data, self::KELUARGA_KEYS));
            Keluarga::create(['idMahasiswa' => $mahasiswa->idMahasiswa] + Arr::only($data, self::KELUARGA_KEYS));
            $this->accounts->syncOne($mahasiswa, true);

            return $mahasiswa;
        });
        Aktivitas::create(['user_id' => $request->user()->idUser, 'aktivitas' => 'Menambahkan data mahasiswa "'.$m->nama.'" dan membuat akun mahasiswa otomatis']);
        $this->clearStatistikCache();

        return redirect()->route('admin.mahasiswa.index')->with('success', 'Data mahasiswa berhasil ditambahkan.');
    }

    public function detail(int $id): Response
    {
        $m = Mahasiswa::with([
            'keluarga',
            'akademik' => fn ($q) => $q->orderBy('semester'),
            'beasiswa' => fn ($q) => $q->latest(),
            'luaran' => fn ($q) => $q->latest(),
            'jadwal' => fn ($q) => $q->orderByDesc('semester'),
            'milestone' => fn ($q) => $q->latest(),
            'permohonanSurat' => fn ($q) => $q->latest(),
            'tracerTerbaru',
            'akun.aktivitas' => fn ($q) => $q->latest()->take(50),
        ])->findOrFail($id);

        return Inertia::render('Admin/Mahasiswa/Detail', [
            'm' => $m,
        ]);
    }

    public function cetakBiodata(Request $request, int $id)
    {
        $m = Mahasiswa::with(['keluarga', 'akademik' => fn ($q) => $q->orderBy('semester')])->findOrFail($id);

        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Mencetak Lembar Biodata Resmi Mahasiswa "'.$m->nama.'" (NIM: '.($m->nim ?? '-').')',
        ]);

        $html = view('pdf.biodata_mahasiswa', compact('m'))->render();

        return Pdf::loadHtml($html)
            ->setPaper('a4', 'portrait')
            ->download('Biodata_Mahasiswa_'.($m->nim ?: $m->idMahasiswa).'.pdf');
    }

    public function verifikasiFoto(Request $request, int $id): RedirectResponse
    {
        $validated = $request->validate([
            'aksi' => ['required', 'in:setujui,tolak'],
            'catatan' => ['nullable', 'string', 'max:255'],
        ]);

        $m = Mahasiswa::findOrFail($id);

        if ($validated['aksi'] === 'setujui') {
            if ($m->fotoProfilPending) {
                if ($m->fotoProfil && ! Str::startsWith($m->fotoProfil, ['http://', 'https://'])) {
                    Storage::disk('public')->delete($m->fotoProfil);
                }
                $m->update([
                    'fotoProfil' => $m->fotoProfilPending,
                    'fotoProfilPending' => null,
                    'fotoProfilStatus' => 'approved',
                    'fotoProfilCatatan' => null,
                ]);

                Aktivitas::create([
                    'user_id' => $request->user()->idUser,
                    'aktivitas' => 'Menyetujui pas foto profil akademik mahasiswa "'.$m->nama.'" (NIM: '.($m->nim ?? '-').')',
                ]);

                return back()->with('success', 'Pas foto profil mahasiswa berhasil disetujui dan kini aktif.');
            }
        } else {
            if ($m->fotoProfilPending && ! Str::startsWith($m->fotoProfilPending, ['http://', 'https://'])) {
                Storage::disk('public')->delete($m->fotoProfilPending);
            }
            $m->update([
                'fotoProfilPending' => null,
                'fotoProfilStatus' => 'rejected',
                'fotoProfilCatatan' => $validated['catatan'] ?: 'Foto tidak memenuhi kriteria pas foto resmi almamater UNPAM.',
            ]);

            Aktivitas::create([
                'user_id' => $request->user()->idUser,
                'aktivitas' => 'Menolak pengajuan pas foto profil mahasiswa "'.$m->nama.'" dengan catatan: '.($validated['catatan'] ?: '-'),
            ]);

            return back()->with('success', 'Pengajuan pas foto profil mahasiswa telah ditolak.');
        }

        return back();
    }

    public function edit(int $id): Response
    {
        return Inertia::render('Admin/Mahasiswa/Edit', ['m' => Mahasiswa::with(['keluarga', 'akademik'])->findOrFail($id)]);
    }

    public function update(UpdateMahasiswaRequest $request, int $id): RedirectResponse
    {
        $m = Mahasiswa::findOrFail($id);
        $data = $this->normalized($request->validated());

        // Handle file replacements
        foreach (['fileKtp', 'fileKk', 'fileSuratKerja', 'fotoProfil'] as $docKey) {
            if ($request->hasFile($docKey)) {
                if ($m->$docKey) {
                    Storage::disk('public')->delete($m->$docKey);
                }
                $data[$docKey] = $request->file($docKey)->store('documents/mahasiswa', 'public');
            }
        }

        // Handle explicit file removals
        $deleteFileMaps = [
            'hapusSuratKerja' => 'fileSuratKerja',
            'hapusKtp' => 'fileKtp',
            'hapusKk' => 'fileKk',
            'hapusFotoProfil' => 'fotoProfil',
        ];
        foreach ($deleteFileMaps as $flag => $col) {
            if ($request->boolean($flag) && ! $request->hasFile($col)) {
                if ($m->$col) {
                    Storage::disk('public')->delete($m->$col);
                }
                $data[$col] = null;
            }
        }

        DB::transaction(function () use ($m, $id, $data) {
            $m->update(Arr::except($data, self::KELUARGA_KEYS));
            Keluarga::updateOrCreate(['idMahasiswa' => $id], Arr::only($data, self::KELUARGA_KEYS));
            $this->accounts->syncOne($m->fresh(), false);
        });
        Aktivitas::create(['user_id' => $request->user()->idUser, 'aktivitas' => 'Mengubah data mahasiswa "'.$m->nama.'"']);
        $this->clearStatistikCache();

        return redirect()->route('admin.mahasiswa.index')->with('success', 'Data mahasiswa berhasil diperbarui.');
    }

    public function destroy(Request $request, int $id): RedirectResponse
    {
        $m = Mahasiswa::findOrFail($id);
        $nama = $m->nama;
        $adminId = $request->user()->idUser;
        DB::transaction(function () use ($m, $adminId, $nama) {
            $m->akademik()->delete();
            $m->keluarga()->delete();
            $m->luaran()->delete();
            $m->jadwal()->delete();
            $m->aspirasi()->delete();
            $m->beasiswa()->delete();
            $m->milestone()->delete();
            $m->permohonanSurat()->delete();
            \App\Models\TracerStudy::where('idMahasiswa', $m->idMahasiswa)->delete();
            $m->akun()->delete();
            $m->delete();
            Aktivitas::create(['user_id' => $adminId, 'aktivitas' => 'Menghapus mahasiswa "'.$nama.'" beserta data terkait']);
        });
        $this->clearStatistikCache();

        return redirect()->route('admin.mahasiswa.index')->with('success', 'Data mahasiswa dan seluruh data terkait berhasil dihapus.');
    }

    public function preview(Request $request): Response
    {
        $request->validate(['file' => ['required', 'file', 'mimes:xlsx,xls']], ['file.required' => 'File Excel wajib diunggah.', 'file.mimes' => 'File harus berformat XLSX atau XLS.']);
        $result = $this->imports->previewMahasiswa($request->file('file'));
        session(['preview_rows' => $result['mapped'], 'preview_stats' => $result['stats']]);

        return Inertia::render('Admin/Mahasiswa/Preview', $result);
    }

    public function cancelPreview(): RedirectResponse
    {
        session()->forget(['preview_rows', 'preview_stats']);

        return redirect()->route('admin.mahasiswa.index')->with('success', 'Import dibatalkan.');
    }

    public function import(Request $request): RedirectResponse
    {
        $mapped = session('preview_rows');
        abort_if(! $mapped, 422, 'Tidak ada data preview.');
        ['berhasil' => $berhasil, 'gagal' => $gagal, 'total' => $total] = $this->imports->importMahasiswa($mapped) + ['total' => count($mapped)];
        ImportLog::create(['file' => 'import_excel', 'total' => $total, 'berhasil' => $berhasil, 'gagal' => $gagal]);
        Aktivitas::create(['user_id' => $request->user()->idUser, 'aktivitas' => 'Mengimpor '.$berhasil.' data mahasiswa dari file Excel']);
        session()->forget(['preview_rows', 'preview_stats']);
        $this->clearStatistikCache();

        return redirect()->route('admin.mahasiswa.index')->with('success', "Import selesai: {$berhasil} berhasil, {$gagal} gagal.");
    }

    private function clearStatistikCache(): void
    {
        Cache::forget('statistik.detail');
        Cache::forget('statistik.public_cards');
    }

    private function normalized(array $data): array
    {
        $jenis = $this->disabilitas->normalize($data['disabilitas'] ?? null);
        if ($jenis) {
            $data['disabilitas'] = $jenis;
            $data['jenisHambatan'] = $jenis;
        }

        return $data;
    }
}
