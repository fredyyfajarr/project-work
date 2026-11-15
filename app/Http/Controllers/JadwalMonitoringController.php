<?php

namespace App\Http\Controllers;

use App\Models\JadwalMahasiswa;
use App\Models\Mahasiswa;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class JadwalMonitoringController extends Controller
{
    public function index(Request $request): Response
    {
        $tab = $request->input('tab', 'terunggah');
        $semester = $request->input('semester');
        $search = $request->input('search');

        // Query Mahasiswa yang sudah mengunggah jadwal
        $uploadedQuery = JadwalMahasiswa::query();
        if ($request->filled('semester')) {
            $uploadedQuery->where('semester', $semester);
        }
        $uploadedMahasiswaIds = $uploadedQuery->distinct()->pluck('idMahasiswa');

        // Statistik Kepatuhan Mahasiswa Aktif
        $mahasiswaAktifTotal = Mahasiswa::where('status', 'aktif')->count();
        $sudahUploadCount = Mahasiswa::where('status', 'aktif')->whereIn('idMahasiswa', $uploadedMahasiswaIds)->count();
        $belumUploadCount = max(0, $mahasiswaAktifTotal - $sudahUploadCount);

        // Tab 1: Jadwal Terunggah
        $queryJadwal = JadwalMahasiswa::with('mahasiswa')->orderByDesc('semester')->orderByDesc('created_at');
        if ($request->filled('search')) {
            $queryJadwal->where(fn ($q) => $q->where('judul_jadwal', 'like', "%{$search}%")
                ->orWhere('keterangan', 'like', "%{$search}%")
                ->orWhereHas('mahasiswa', fn ($m) => $m->where('nama', 'like', "%{$search}%")
                    ->orWhere('nim', 'like', "%{$search}%")
                    ->orWhere('jurusan', 'like', "%{$search}%")));
        }
        if ($request->filled('semester')) {
            $queryJadwal->where('semester', $semester);
        }

        // Tab 2: Mahasiswa Belum Mengunggah (Kepatuhan Jadwal KAK 8.1.2.a)
        $queryBelumUpload = Mahasiswa::where('status', 'aktif')
            ->whereNotIn('idMahasiswa', $uploadedMahasiswaIds)
            ->with('akademikTerbaru')
            ->orderBy('nama');

        if ($request->filled('search')) {
            $queryBelumUpload->where(fn ($q) => $q->where('nama', 'like', "%{$search}%")
                ->orWhere('nim', 'like', "%{$search}%")
                ->orWhere('jurusan', 'like', "%{$search}%"));
        }

        // Filter Spesifikasi KAK: Program Studi, Angkatan, dan Ragam Disabilitas
        if ($request->filled('jurusan')) {
            $jurusan = $request->input('jurusan');
            $queryJadwal->whereHas('mahasiswa', fn ($m) => $m->where('jurusan', $jurusan));
            $queryBelumUpload->where('jurusan', $jurusan);
        }
        if ($request->filled('angkatan')) {
            $angkatan = $request->input('angkatan');
            $queryJadwal->whereHas('mahasiswa', fn ($m) => $m->where('angkatan', $angkatan));
            $queryBelumUpload->where('angkatan', $angkatan);
        }
        if ($request->filled('disabilitas')) {
            $dis = $request->input('disabilitas');
            $queryJadwal->whereHas('mahasiswa', fn ($m) => $m->where('disabilitas', 'like', "%{$dis}%")->orWhere('jenisHambatan', 'like', "%{$dis}%"));
            $queryBelumUpload->where(fn ($m) => $m->where('disabilitas', 'like', "%{$dis}%")->orWhere('jenisHambatan', 'like', "%{$dis}%"));
        }

        return Inertia::render('Admin/MonitoringJadwal/Index', [
            'jadwal' => $queryJadwal->get(),
            'belumUpload' => $queryBelumUpload->get(),
            'stats' => [
                'totalAktif' => $mahasiswaAktifTotal,
                'sudahUpload' => $sudahUploadCount,
                'belumUpload' => $belumUploadCount,
                'totalFile' => JadwalMahasiswa::count(),
            ],
            'tab' => $tab,
            'jurusanList' => Mahasiswa::select('jurusan')->whereNotNull('jurusan')->distinct()->orderBy('jurusan')->pluck('jurusan'),
            'angkatanList' => Mahasiswa::select('angkatan')->whereNotNull('angkatan')->distinct()->orderByDesc('angkatan')->pluck('angkatan'),
            'filters' => $request->only('search', 'semester', 'jurusan', 'angkatan', 'disabilitas', 'tab'),
        ]);
    }
}
