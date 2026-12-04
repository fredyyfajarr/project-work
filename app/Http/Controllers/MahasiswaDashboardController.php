<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAkademikRequest;
use App\Http\Requests\StoreAspirasiRequest;
use App\Http\Requests\StoreJadwalRequest;
use App\Http\Requests\StoreLuaranRequest;
use App\Http\Requests\UpdateProfilRequest;
use App\Models\Aktivitas;
use App\Models\Akademik;
use App\Models\Aspirasi;
use App\Models\JadwalMahasiswa;
use App\Models\Luaran;
use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Models\PermohonanSurat;
use App\Models\TemplateSurat;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class MahasiswaDashboardController extends Controller
{
    private function currentMahasiswa(): Mahasiswa
    {
        $user = Auth::user();
        $mahasiswa = $user?->idMahasiswa
            ? Mahasiswa::with(['akademik', 'luaran', 'keluarga', 'jadwal', 'aspirasi'])->find($user->idMahasiswa)
            : Mahasiswa::with(['akademik', 'luaran', 'keluarga', 'jadwal', 'aspirasi'])->where('nim', $user->username ?? null)->first();
        abort_if(! $mahasiswa, 403, 'Akun mahasiswa belum terhubung dengan data mahasiswa. Silakan hubungi admin.');

        return $mahasiswa;
    }

    private function uploadFile(Request $request, string $field, ?string $oldPath = null): ?string
    {
        if (! $request->hasFile($field)) {
            return $oldPath;
        }
        if ($oldPath && ! Str::startsWith($oldPath, ['http://', 'https://'])) {
            Storage::disk('public')->delete($oldPath);
        }

        return $request->file($field)->store('jadwal', 'public');
    }

    public function dashboard(): Response
    {
        $mahasiswa = $this->currentMahasiswa();
        $akademik = $mahasiswa->akademik()->orderBy('semester')->get();
        $latestJadwal = $mahasiswa->jadwal()->latest()->first();
        $luaranList = $mahasiswa->luaran()->latest()->get();
        $aspirasiTerbaru = $mahasiswa->aspirasi()->latest()->first();

        $month = (int) date('n');
        $year = (int) date('Y');
        $semesterAktif = $month >= 9
            ? "Semester Ganjil {$year}/".($year + 1)
            : ($month <= 2
                ? 'Semester Ganjil '.($year - 1)."/{$year}"
                : 'Semester Genap '.($year - 1)."/{$year}");

        return Inertia::render('Mahasiswa/Dashboard', [
            'mahasiswa' => $mahasiswa,
            'akademik' => $akademik,
            'latest' => $akademik->where('statusVerifikasi', '!=', 'ditolak')->sortByDesc('semester')->first() ?? $akademik->sortByDesc('semester')->first(),
            'luaranCount' => $luaranList->count(),
            'luaranPending' => $luaranList->where('status', 'pending')->count(),
            'luaranValid' => $luaranList->where('status', 'diterima')->count(),
            'luaranDitolak' => $luaranList->where('status', 'ditolak')->count(),
            'aspirasiCount' => $mahasiswa->aspirasi()->count(),
            'aspirasiTerbaru' => $aspirasiTerbaru,
            'jadwalCount' => $mahasiswa->jadwal()->count(),
            'latestJadwal' => $latestJadwal,
            'informasiLayanan' => [
                'semesterAktif' => $semesterAktif,
                'layananDisabilitas' => 'Lembaga Layanan Disabilitas (LLD) UNPAM',
                'kontakHelpdesk' => 'Helpdesk LLD Gedung Viktor Lt. 1 & Serang',
                'jadwalUploadStatus' => $latestJadwal ? 'Sudah Mengunggah' : 'Belum Mengunggah',
            ],
        ]);
    }

    public function profil(): Response
    {
        return Inertia::render('Mahasiswa/Profil', ['mahasiswa' => $this->currentMahasiswa()]);
    }

    public function updateProfil(UpdateProfilRequest $request): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $mahasiswa->update($request->validated());

        if ($request->filled('email')) {
            $user = Auth::user();
            if ($user) {
                $user->email = $request->email;
                $user->save();
            }
        }

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa memperbarui informasi profil mandiri',
        ]);

        return back()->with('success', 'Profil berhasil diperbarui.');
    }

    public function updatePassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ], [
            'current_password.required' => 'Kata sandi saat ini wajib diisi.',
            'password.required' => 'Kata sandi baru wajib diisi.',
            'password.min' => 'Kata sandi baru minimal 8 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi baru tidak cocok.',
        ]);

        $user = Auth::user();

        if (! Hash::check($validated['current_password'], $user->password)) {
            return back()->withErrors(['current_password' => 'Kata sandi saat ini tidak cocok.']);
        }

        $user->password = Hash::make($validated['password']);
        $user->save();

        Aktivitas::create([
            'user_id' => $user->idUser,
            'aktivitas' => 'Mahasiswa mengubah kata sandi mandiri',
        ]);

        return back()->with('success', 'Kata sandi Anda berhasil diperbarui.');
    }

    public function uploadDokumen(Request $request): RedirectResponse
    {
        $request->validate([
            'fileKtp' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'fileKk' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'fileSuratKerja' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
            'fileIdCard' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'fileKtp.mimes' => 'File KTP harus berformat PDF, JPG, atau PNG.',
            'fileKtp.max' => 'Ukuran file KTP maksimal 5MB.',
            'fileKk.mimes' => 'File Kartu Keluarga harus berformat PDF, JPG, atau PNG.',
            'fileKk.max' => 'Ukuran file Kartu Keluarga maksimal 5MB.',
            'fileSuratKerja.mimes' => 'File Surat Kerja harus berformat PDF, JPG, atau PNG.',
            'fileSuratKerja.max' => 'Ukuran file Surat Kerja maksimal 5MB.',
            'fileIdCard.mimes' => 'File ID Card harus berformat PDF, JPG, atau PNG.',
            'fileIdCard.max' => 'Ukuran file ID Card maksimal 5MB.',
        ]);

        $mahasiswa = $this->currentMahasiswa();
        $labels = [];

        foreach (['fileKtp' => 'KTP', 'fileKk' => 'Kartu Keluarga', 'fileSuratKerja' => 'Surat Keterangan Kerja', 'fileIdCard' => 'ID Card'] as $field => $label) {
            if ($request->hasFile($field)) {
                if ($mahasiswa->$field && ! Str::startsWith($mahasiswa->$field, ['http://', 'https://'])) {
                    Storage::disk('public')->delete($mahasiswa->$field);
                }
                $mahasiswa->$field = $request->file($field)->store('documents/mahasiswa', 'public');
                $labels[] = $label;
            }
        }

        if (count($labels) > 0) {
            $mahasiswa->save();
            Aktivitas::create([
                'user_id' => Auth::user()->idUser,
                'aktivitas' => 'Mahasiswa mengunggah berkas: '.implode(', ', $labels),
            ]);

            return back()->with('success', 'Berkas '.implode(', ', $labels).' berhasil diunggah.');
        }

        return back()->with('error', 'Pilih minimal satu berkas untuk diunggah.');
    }

    public function deleteDokumen(string $field): RedirectResponse
    {
        $allowed = ['fileKtp' => 'KTP', 'fileKk' => 'Kartu Keluarga', 'fileSuratKerja' => 'Surat Keterangan Kerja', 'fileIdCard' => 'ID Card'];
        abort_if(! isset($allowed[$field]), 422, 'Jenis berkas tidak valid.');

        $mahasiswa = $this->currentMahasiswa();

        if ($mahasiswa->$field && ! Str::startsWith($mahasiswa->$field, ['http://', 'https://'])) {
            Storage::disk('public')->delete($mahasiswa->$field);
        }

        $mahasiswa->$field = null;
        $mahasiswa->save();

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => "Mahasiswa menghapus berkas {$allowed[$field]}",
        ]);

        return back()->with('success', "Berkas {$allowed[$field]} berhasil dihapus.");
    }

    public function updateToefl(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'skorToefl' => ['nullable', 'integer', 'min:300', 'max:677'],
            'tanggalToefl' => ['nullable', 'date'],
            'fileSertifikatToefl' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'skorToefl.integer' => 'Skor TOEFL harus berupa angka.',
            'skorToefl.min' => 'Skor TOEFL minimal 300.',
            'skorToefl.max' => 'Skor TOEFL maksimal 677.',
            'fileSertifikatToefl.mimes' => 'Sertifikat TOEFL harus berformat PDF, JPG, atau PNG.',
            'fileSertifikatToefl.max' => 'Ukuran file sertifikat maksimal 5MB.',
        ]);

        $mahasiswa = $this->currentMahasiswa();
        $payload = [
            'skorToefl' => $validated['skorToefl'] ?? $mahasiswa->skorToefl,
            'tanggalToefl' => $validated['tanggalToefl'] ?? $mahasiswa->tanggalToefl,
        ];

        if ($request->hasFile('fileSertifikatToefl')) {
            if ($mahasiswa->fileSertifikatToefl && ! Str::startsWith($mahasiswa->fileSertifikatToefl, ['http://', 'https://'])) {
                Storage::disk('public')->delete($mahasiswa->fileSertifikatToefl);
            }
            $payload['fileSertifikatToefl'] = $request->file('fileSertifikatToefl')->store('toefl', 'public');
        }

        $mahasiswa->update($payload);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa memperbarui data TOEFL (Skor: '.($payload['skorToefl'] ?? '-').')',
        ]);

        return back()->with('success', 'Data TOEFL berhasil diperbarui.');
    }

    public function uploadFoto(Request $request): RedirectResponse
    {
        $request->validate([
            'fotoProfil' => ['required', 'image', 'mimes:jpg,jpeg,png', 'max:3072'],
        ], [
            'fotoProfil.required' => 'Pilih file pas foto profil terlebih dahulu.',
            'fotoProfil.image' => 'File harus berupa gambar.',
            'fotoProfil.mimes' => 'Format pas foto harus JPG, JPEG, atau PNG.',
            'fotoProfil.max' => 'Ukuran pas foto maksimal 3MB.',
        ]);

        $mahasiswa = $this->currentMahasiswa();

        if ($mahasiswa->fotoProfilPending && ! Str::startsWith($mahasiswa->fotoProfilPending, ['http://', 'https://'])) {
            Storage::disk('public')->delete($mahasiswa->fotoProfilPending);
        }

        $path = $request->file('fotoProfil')->store('profil/pending', 'public');

        $mahasiswa->update([
            'fotoProfilPending' => $path,
            'fotoProfilStatus' => 'pending',
            'fotoProfilCatatan' => null,
        ]);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa mengajukan pas foto profil akademik baru untuk diverifikasi Administrator LLD',
        ]);

        return back()->with('success', 'Pas foto profil berhasil diajukan! Foto akan aktif setelah diverifikasi oleh Administrator LLD.');
    }

    public function milestone(): Response
    {
        $mahasiswa = $this->currentMahasiswa();
        $milestones = MilestoneAkademik::where('idMahasiswa', $mahasiswa->idMahasiswa)
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Mahasiswa/Milestone', [
            'mahasiswa' => $mahasiswa,
            'milestones' => $milestones,
        ]);
    }

    public function storeMilestone(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'jenis' => ['required', 'in:sempro,sidang_skripsi,wisuda'],
            'tanggal_daftar' => ['nullable', 'date'],
            'tanggal_pelaksanaan' => ['nullable', 'date'],
            'catatan' => ['nullable', 'string', 'max:1000'],
            'berkas_bukti' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'jenis.required' => 'Jenis tahapan milestone wajib dipilih.',
            'berkas_bukti.mimes' => 'Berkas bukti harus berformat PDF, JPG, atau PNG.',
            'berkas_bukti.max' => 'Ukuran berkas bukti maksimal 5MB.',
        ]);

        $mahasiswa = $this->currentMahasiswa();
        $fileBukti = null;
        if ($request->hasFile('berkas_bukti')) {
            $fileBukti = $request->file('berkas_bukti')->store('milestones', 'public');
        }

        MilestoneAkademik::create([
            'idMahasiswa' => $mahasiswa->idMahasiswa,
            'jenis' => $validated['jenis'],
            'tanggal_daftar' => $validated['tanggal_daftar'] ?? now()->toDateString(),
            'tanggal_pelaksanaan' => $validated['tanggal_pelaksanaan'] ?? null,
            'catatan' => $validated['catatan'] ?? null,
            'berkas_bukti' => $fileBukti,
            'status' => 'terdaftar',
        ]);

        $labels = ['sempro' => 'Seminar Proposal', 'sidang_skripsi' => 'Sidang Skripsi', 'wisuda' => 'Wisuda'];
        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa mengajukan milestone: '.($labels[$validated['jenis']] ?? $validated['jenis']),
        ]);

        return back()->with('success', 'Pengajuan '.($labels[$validated['jenis']] ?? 'milestone').' berhasil dikirim.');
    }

    public function deleteMilestone(int $id): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $m = MilestoneAkademik::where('idMahasiswa', $mahasiswa->idMahasiswa)->findOrFail($id);

        if ($m->status !== 'terdaftar') {
            return back()->with('error', 'Tahapan yang sudah diproses atau disetujui LLD tidak dapat dihapus.');
        }

        if ($m->berkas_bukti && ! Str::startsWith($m->berkas_bukti, ['http://', 'https://'])) {
            Storage::disk('public')->delete($m->berkas_bukti);
        }

        $m->delete();

        return back()->with('success', 'Data tahapan berhasil dihapus.');
    }

    public function surat(): Response
    {
        $mahasiswa = $this->currentMahasiswa();
        $suratList = PermohonanSurat::where('idMahasiswa', $mahasiswa->idMahasiswa)
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('Mahasiswa/Surat', [
            'mahasiswa' => $mahasiswa,
            'suratList' => $suratList,
            'templates' => TemplateSurat::where('status', 'aktif')->orderBy('urutan')->get(),
        ]);
    }

    public function storeSurat(Request $request): RedirectResponse
    {
        $mengajukanDana = $request->boolean('mengajukan_dana');

        $validated = $request->validate([
            'jenis_surat' => ['required', 'string', 'max:150'],
            'keperluan' => ['required', 'string', 'max:1000'],
            'tanggal_pengajuan' => ['nullable', 'date'],
            'mengajukan_dana' => ['nullable', 'boolean'],
            'nominal_diajukan' => $mengajukanDana ? ['required', 'integer', 'min:1000', 'max:500000000'] : ['nullable', 'integer', 'min:0'],
            'keterangan_dana' => ['nullable', 'string', 'max:255'],
            'file_lampiran' => ['nullable'],
            'files_lampiran' => ['nullable', 'array', 'max:5'],
            'files_lampiran.*' => ['file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'jenis_surat.required' => 'Jenis surat wajib diisi.',
            'keperluan.required' => 'Keperluan permohonan surat wajib diisi.',
            'nominal_diajukan.required' => 'Nominal dana yang dibutuhkan wajib diisi.',
            'nominal_diajukan.integer' => 'Nominal dana harus berupa angka Rupiah.',
            'nominal_diajukan.min' => 'Nominal dana minimal Rp 1.000.',
            'files_lampiran.*.mimes' => 'Setiap berkas lampiran harus berformat PDF, JPG, atau PNG.',
            'files_lampiran.*.max' => 'Ukuran setiap berkas lampiran maksimal 5MB.',
        ]);

        $mahasiswa = $this->currentMahasiswa();
        $lampiranPaths = [];

        if ($request->hasFile('files_lampiran')) {
            foreach ($request->file('files_lampiran') as $file) {
                if ($file && $file->isValid()) {
                    $lampiranPaths[] = $file->store('surat/lampiran', 'public');
                }
            }
        } elseif ($request->hasFile('file_lampiran')) {
            $lampiranPaths[] = $request->file('file_lampiran')->store('surat/lampiran', 'public');
        }

        $fileLampiran = null;
        if (count($lampiranPaths) === 1) {
            $fileLampiran = $lampiranPaths[0];
        } elseif (count($lampiranPaths) > 1) {
            $fileLampiran = json_encode($lampiranPaths);
        }

        PermohonanSurat::create([
            'idMahasiswa' => $mahasiswa->idMahasiswa,
            'jenis_surat' => $validated['jenis_surat'],
            'keperluan' => $validated['keperluan'],
            'tanggal_pengajuan' => $validated['tanggal_pengajuan'] ?? now()->toDateString(),
            'mengajukan_dana' => $mengajukanDana,
            'nominal_diajukan' => $mengajukanDana ? (int) $validated['nominal_diajukan'] : null,
            'keterangan_dana' => $mengajukanDana ? ($validated['keterangan_dana'] ?? null) : null,
            'status_dana' => $mengajukanDana ? 'menunggu_validasi' : 'tidak_ada',
            'file_lampiran' => $fileLampiran,
            'status' => 'diajukan',
        ]);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa mengajukan permohonan surat: '.$validated['jenis_surat']
                .($mengajukanDana ? ' (Pengajuan dana Rp '.number_format((int) $validated['nominal_diajukan'], 0, ',', '.').')' : ''),
        ]);

        return back()->with('success', 'Permohonan surat berhasil diajukan ke LLD.');
    }

    public function deleteSurat(int $id): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $s = PermohonanSurat::where('idMahasiswa', $mahasiswa->idMahasiswa)->findOrFail($id);

        if ($s->status !== 'diajukan') {
            return back()->with('error', 'Permohonan surat yang sudah diproses atau selesai tidak dapat dibatalkan.');
        }

        if ($s->file_lampiran) {
            foreach ($s->lampiran_list as $fPath) {
                if (! Str::startsWith($fPath, ['http://', 'https://'])) {
                    Storage::disk('public')->delete($fPath);
                }
            }
        }

        $s->delete();

        return back()->with('success', 'Permohonan surat berhasil dibatalkan.');
    }

    public function akademik(): Response
    {
        $mahasiswa = $this->currentMahasiswa();

        return Inertia::render('Mahasiswa/Akademik', [
            'mahasiswa' => $mahasiswa,
            'akademik' => $mahasiswa->akademik()->orderBy('semester')->get(),
            'maxSemester' => $mahasiswa->getMaxAllowedSemester(),
        ]);
    }

    public function storeAkademik(StoreAkademikRequest $request): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $data = $request->validated();
        $maxSemester = $mahasiswa->getMaxAllowedSemester();

        if ((int) $data['semester'] > $maxSemester) {
            return back()->withErrors([
                'semester' => "Semester {$data['semester']} belum ditempuh dan masih terkunci. Semester maksimal Anda saat ini adalah Semester {$maxSemester}.",
            ]);
        }

        if (! $request->hasFile('fileKhs')) {
            return back()->withErrors([
                'fileKhs' => 'Bukti KHS resmi MyUNPAM wajib diunggah agar nilai dapat diverifikasi Admin LLD.',
            ]);
        }

        if (Akademik::where('idMahasiswa', $mahasiswa->idMahasiswa)->where('semester', $data['semester'])->exists()) {
            return back()->with('error', 'Data semester '.$data['semester'].' sudah terdaftar. Silakan gunakan tombol edit (ikon pensil) pada tabel riwayat.');
        }

        $data['ipk'] = $data['ipk'] ?? $data['ips'];
        $data['idMahasiswa'] = $mahasiswa->idMahasiswa;
        $data['statusVerifikasi'] = 'pending';
        $data['fileKhs'] = $request->file('fileKhs')->store('khs', 'public');

        Akademik::create($data);
        Akademik::recalculateForMahasiswa((int) $mahasiswa->idMahasiswa);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa menginput data KHS Semester '.$data['semester'].' (IPS: '.($data['ips'] ?? '-').')',
        ]);

        return back()->with('success', 'Data akademik berhasil disimpan dan diajukan untuk verifikasi KHS.');
    }

    public function storeBulkAkademik(Request $request): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $maxSemester = $mahasiswa->getMaxAllowedSemester();

        $validated = $request->validate([
            'entries' => ['required', 'array', 'min:1'],
            'entries.*.semester' => ['required', 'integer', 'min:1', 'max:'.$maxSemester],
            'entries.*.ips' => ['required', 'numeric', 'min:0', 'max:4'],
            'entries.*.fileKhs' => ['required', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'],
        ], [
            'entries.required' => 'Pilih dan isi minimal satu semester untuk diunggah.',
            'entries.*.semester.max' => "Semester melebihi batas semester yang sudah ditempuh (Maksimal Semester {$maxSemester}).",
            'entries.*.ips.required' => 'Nilai IPS wajib diisi pada setiap semester yang dipilih.',
            'entries.*.ips.min' => 'Nilai IPS minimal 0.00.',
            'entries.*.ips.max' => 'Nilai IPS maksimal 4.00.',
            'entries.*.fileKhs.required' => 'Bukti KHS resmi MyUNPAM wajib diunggah pada setiap semester.',
            'entries.*.fileKhs.mimes' => 'File KHS harus berformat PDF, JPG, JPEG, atau PNG.',
            'entries.*.fileKhs.max' => 'Ukuran setiap file KHS maksimal 5MB.',
        ]);

        $savedSemesters = [];

        \Illuminate\Support\Facades\DB::transaction(function () use ($request, $validated, $mahasiswa, &$savedSemesters) {
            foreach ($validated['entries'] as $idx => $entry) {
                $sem = (int) $entry['semester'];
                $ips = (float) $entry['ips'];
                $file = $request->file("entries.{$idx}.fileKhs");

                $existing = Akademik::where('idMahasiswa', $mahasiswa->idMahasiswa)
                    ->where('semester', $sem)
                    ->first();

                if ($existing && $existing->statusVerifikasi === 'valid') {
                    continue;
                }

                $path = $file->store('khs', 'public');

                if ($existing) {
                    if ($existing->fileKhs && ! Str::startsWith($existing->fileKhs, ['http://', 'https://'])) {
                        Storage::disk('public')->delete($existing->fileKhs);
                    }
                    $existing->update([
                        'ips' => $ips,
                        'fileKhs' => $path,
                        'statusVerifikasi' => 'pending',
                        'catatanVerifikasi' => null,
                    ]);
                } else {
                    Akademik::create([
                        'idMahasiswa' => $mahasiswa->idMahasiswa,
                        'semester' => $sem,
                        'ips' => $ips,
                        'ipk' => $ips,
                        'fileKhs' => $path,
                        'statusVerifikasi' => 'pending',
                    ]);
                }

                $savedSemesters[] = $sem;
            }

            if (count($savedSemesters) > 0) {
                Akademik::recalculateForMahasiswa((int) $mahasiswa->idMahasiswa);
            }
        });

        if (count($savedSemesters) === 0) {
            return back()->with('error', 'Tidak ada data baru yang disimpan karena semester yang dipilih sudah terverifikasi resmi.');
        }

        sort($savedSemesters);
        $labelSmt = implode(', ', $savedSemesters);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa mengunggah massal data KHS Semester '.$labelSmt,
        ]);

        return back()->with('success', count($savedSemesters).' data nilai & bukti KHS (Semester '.$labelSmt.') berhasil diunggah sekaligus dan menunggu verifikasi Admin LLD.');
    }

    public function updateAkademik(StoreAkademikRequest $request, int $id): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $akademik = Akademik::where('idMahasiswa', $mahasiswa->idMahasiswa)->findOrFail($id);

        if ($akademik->statusVerifikasi === 'valid') {
            return back()->with('error', 'Data akademik yang sudah diverifikasi resmi LLD/BAAK tidak dapat diubah mandiri.');
        }

        $data = $request->validated();
        $maxSemester = $mahasiswa->getMaxAllowedSemester();

        if ((int) $data['semester'] > $maxSemester) {
            return back()->withErrors([
                'semester' => "Semester {$data['semester']} belum ditempuh dan masih terkunci. Semester maksimal Anda saat ini adalah Semester {$maxSemester}.",
            ]);
        }

        if (! $request->hasFile('fileKhs') && ! $akademik->fileKhs) {
            return back()->withErrors([
                'fileKhs' => 'Bukti KHS resmi MyUNPAM wajib diunggah agar nilai dapat diverifikasi Admin LLD.',
            ]);
        }

        $duplikat = Akademik::where('idMahasiswa', $mahasiswa->idMahasiswa)->where('semester', $data['semester'])->where('idAkademik', '!=', $akademik->idAkademik)->exists();
        if ($duplikat) {
            return back()->with('error', 'Semester tersebut sudah digunakan.');
        }

        $updateData = [
            'semester' => $data['semester'],
            'ips' => $data['ips'],
            'statusVerifikasi' => 'pending',
        ];

        if ($request->hasFile('fileKhs')) {
            if ($akademik->fileKhs && ! Str::startsWith($akademik->fileKhs, ['http://', 'https://'])) {
                Storage::disk('public')->delete($akademik->fileKhs);
            }
            $updateData['fileKhs'] = $request->file('fileKhs')->store('khs', 'public');
        }

        $akademik->update($updateData);
        Akademik::recalculateForMahasiswa((int) $mahasiswa->idMahasiswa);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa memperbarui data KHS Semester '.$data['semester'],
        ]);

        return back()->with('success', 'Data akademik berhasil diperbarui dan diajukan ulang untuk verifikasi KHS.');
    }

    public function deleteAkademik(int $id): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $akademik = Akademik::where('idMahasiswa', $mahasiswa->idMahasiswa)->findOrFail($id);

        if ($akademik->statusVerifikasi === 'valid') {
            return back()->with('error', 'Data akademik yang sudah diverifikasi resmi LLD/BAAK tidak dapat dihapus mandiri.');
        }

        $sem = $akademik->semester;

        if ($akademik->fileKhs && ! Str::startsWith($akademik->fileKhs, ['http://', 'https://'])) {
            Storage::disk('public')->delete($akademik->fileKhs);
        }

        $akademik->delete();
        Akademik::recalculateForMahasiswa((int) $mahasiswa->idMahasiswa);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa menghapus data KHS Semester '.$sem,
        ]);

        return back()->with('success', 'Data akademik berhasil dihapus dan IPK kumulatif disinkronisasi ulang.');
    }

    public function luaran(): Response
    {
        $mahasiswa = $this->currentMahasiswa();

        return Inertia::render('Mahasiswa/Luaran', ['mahasiswa' => $mahasiswa, 'luaran' => $mahasiswa->luaran()->orderByDesc('created_at')->get()]);
    }

    public function storeLuaran(StoreLuaranRequest $request): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $data = $request->validated();
        if ($request->hasFile('fileBukti')) {
            $data['fileBukti'] = $request->file('fileBukti')->store('luaran', 'public');
        }
        Luaran::create($data + ['idMahasiswa' => $mahasiswa->idMahasiswa, 'status' => 'pending']);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa mengajukan luaran/prestasi: '.$data['judul'],
        ]);

        return back()->with('success', 'Luaran berhasil dikirim dan menunggu validasi admin.');
    }

    public function updateLuaran(Request $request, int $id): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $luaran = Luaran::where('idMahasiswa', $mahasiswa->idMahasiswa)->findOrFail($id);

        if ($luaran->status === 'diterima') {
            return back()->with('error', 'Luaran yang sudah disetujui tidak dapat diubah.');
        }

        $validated = $request->validate([
            'judul' => ['required', 'string', 'max:255'],
            'jenisLuaran' => ['required', 'string', 'max:100'],
            'tingkat' => ['nullable', 'string', 'max:100'],
            'tahun' => ['nullable', 'string', 'max:50'],
            'deskripsi' => ['nullable', 'string'],
            'fileBukti' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp', 'max:5120'],
        ]);

        if ($request->hasFile('fileBukti')) {
            if ($luaran->fileBukti) {
                Storage::disk('public')->delete($luaran->fileBukti);
            }
            $validated['fileBukti'] = $request->file('fileBukti')->store('luaran', 'public');
        }

        $luaran->update($validated + ['status' => 'pending']);

        return back()->with('success', 'Data luaran berhasil diperbarui dan status kembali pending.');
    }

    public function deleteLuaran(int $id): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $luaran = Luaran::where('idMahasiswa', $mahasiswa->idMahasiswa)->findOrFail($id);

        if ($luaran->status === 'diterima') {
            return back()->with('error', 'Luaran yang telah disetujui tidak dapat dihapus.');
        }

        if ($luaran->fileBukti) {
            Storage::disk('public')->delete($luaran->fileBukti);
        }
        $luaran->delete();

        return back()->with('success', 'Luaran berhasil dihapus.');
    }

    public function jadwal(): Response
    {
        $mahasiswa = $this->currentMahasiswa();

        return Inertia::render('Mahasiswa/Jadwal', ['mahasiswa' => $mahasiswa, 'jadwal' => $mahasiswa->jadwal()->orderByDesc('semester')->orderByDesc('created_at')->get()]);
    }

    public function storeJadwal(StoreJadwalRequest $request): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $data = $request->validated();
        if (JadwalMahasiswa::where('idMahasiswa', $mahasiswa->idMahasiswa)->where('semester', $data['semester'])->exists()) {
            return back()->with('error', 'Jadwal untuk semester tersebut sudah ada. Silakan edit file jadwal yang sudah diunggah.');
        }
        $file = $request->file('file_jadwal');
        JadwalMahasiswa::create(['idMahasiswa' => $mahasiswa->idMahasiswa, 'semester' => $data['semester'], 'judul_jadwal' => $data['judul_jadwal'] ?: 'Jadwal Kuliah Semester '.$data['semester'], 'file_jadwal' => $file->store('jadwal', 'public'), 'nama_file' => $file->getClientOriginalName(), 'tipe_file' => $file->getClientMimeType(), 'ukuran_file' => $file->getSize(), 'keterangan' => $data['keterangan'] ?? null, 'status' => 'aktif']);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa mengunggah Jadwal Kuliah Semester '.$data['semester'].' ('.$file->getClientOriginalName().')',
        ]);

        return back()->with('success', 'Jadwal per semester berhasil diunggah.');
    }

    public function updateJadwal(StoreJadwalRequest $request, int $id): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $jadwal = JadwalMahasiswa::where('idMahasiswa', $mahasiswa->idMahasiswa)->findOrFail($id);
        $data = $request->validated();
        $duplikat = JadwalMahasiswa::where('idMahasiswa', $mahasiswa->idMahasiswa)->where('semester', $data['semester'])->where('idJadwal', '!=', $jadwal->idJadwal)->exists();
        if ($duplikat) {
            return back()->with('error', 'Semester tersebut sudah memiliki file jadwal.');
        }
        $payload = ['semester' => $data['semester'], 'judul_jadwal' => $data['judul_jadwal'] ?: 'Jadwal Kuliah Semester '.$data['semester'], 'keterangan' => $data['keterangan'] ?? null];
        if ($request->hasFile('file_jadwal')) {
            $file = $request->file('file_jadwal');
            $payload += ['file_jadwal' => $this->uploadFile($request, 'file_jadwal', $jadwal->file_jadwal), 'nama_file' => $file->getClientOriginalName(), 'tipe_file' => $file->getClientMimeType(), 'ukuran_file' => $file->getSize()];
        }
        $jadwal->update($payload);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa memperbarui Jadwal Kuliah Semester '.$data['semester'],
        ]);

        return back()->with('success', 'Jadwal per semester berhasil diperbarui.');
    }

    public function deleteJadwal(int $id): RedirectResponse
    {
        $jadwal = JadwalMahasiswa::where('idMahasiswa', $this->currentMahasiswa()->idMahasiswa)->findOrFail($id);
        $sem = $jadwal->semester;
        if ($jadwal->file_jadwal && ! Str::startsWith($jadwal->file_jadwal, ['http://', 'https://'])) {
            Storage::disk('public')->delete($jadwal->file_jadwal);
        }
        $jadwal->delete();

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa menghapus Jadwal Kuliah Semester '.$sem,
        ]);

        return back()->with('success', 'Jadwal berhasil dihapus.');
    }

    public function aspirasi(): Response
    {
        $mahasiswa = $this->currentMahasiswa();

        return Inertia::render('Mahasiswa/Aspirasi', ['mahasiswa' => $mahasiswa, 'aspirasi' => $mahasiswa->aspirasi()->orderByDesc('created_at')->get()]);
    }

    public function storeAspirasi(StoreAspirasiRequest $request): RedirectResponse
    {
        $mahasiswa = $this->currentMahasiswa();
        $data = $request->validated();
        Aspirasi::create($data + ['mahasiswa_id' => $mahasiswa->idMahasiswa, 'tanggal' => now()->format('Y-m-d'), 'status' => 'Diajukan']);

        Aktivitas::create([
            'user_id' => Auth::user()->idUser,
            'aktivitas' => 'Mahasiswa mengirim aspirasi/laporan: '.($data['subjek'] ?? 'Aspirasi Mahasiswa'),
        ]);

        return back()->with('success', 'Aspirasi berhasil dikirim.');
    }
}
