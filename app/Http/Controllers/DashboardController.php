<?php

namespace App\Http\Controllers;

use App\Models\Akademik;
use App\Models\Aktivitas;
use App\Models\Aspirasi;
use App\Models\JadwalMahasiswa;
use App\Models\Luaran;
use App\Models\Mahasiswa;
use App\Models\PermohonanSurat;
use App\Services\StatistikService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(private readonly StatistikService $statistik)
    {
    }

    public function index(Request $request): Response
    {
        $detailStats = $this->statistik->detail();
        $ringkasan = $detailStats['ringkasan'] ?? ['total' => 0, 'aktif' => 0, 'lulus' => 0, 'netra' => 0, 'rungu' => 0, 'daksa' => 0];
        $mhsAktif = (int) ($ringkasan['aktif'] ?? 0);

        // Kepatuhan Unggah Jadwal (1 query join)
        $jadwalUploadedCount = (int) JadwalMahasiswa::join('mahasiswa', 'jadwal_mahasiswa.idMahasiswa', '=', 'mahasiswa.idMahasiswa')
            ->where('mahasiswa.status', 'aktif')
            ->distinct('jadwal_mahasiswa.idMahasiswa')
            ->count('jadwal_mahasiswa.idMahasiswa');
        $jadwalRate = $mhsAktif > 0 ? round(($jadwalUploadedCount / $mhsAktif) * 100) : 0;

        // Perkembangan Akademik per Semester
        $akademikTrend = Akademik::selectRaw('semester, ROUND(AVG(ipk), 2) as rata_ipk')
            ->whereNotNull('ipk')
            ->where('ipk', '>', 0)
            ->groupBy('semester')
            ->orderBy('semester')
            ->get();

        $aspirasiAgg = Aspirasi::selectRaw("COUNT(*) as total, COALESCE(SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END), 0) as selesai")->first();
        $suratAgg = PermohonanSurat::selectRaw("COUNT(*) as total, COALESCE(SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END), 0) as selesai")->first();

        return Inertia::render('Admin/Dashboard', [
            // Metrik Utama Sesuai Spesifikasi KAK 8.1.1.a & 8.2.1.a
            'totalMahasiswa' => (int) ($ringkasan['total'] ?? 0),
            'mahasiswaAktif' => $mhsAktif,
            'totalAlumni' => (int) ($ringkasan['lulus'] ?? 0),
            'totalLuaran' => Luaran::count(),
            'akademikStats' => $detailStats['akademik'] ?? [
                'rata_ipk' => 0,
                'rata_ips' => 0,
            ],
            // Rincian Hambatan Disabilitas
            'netra' => (int) ($ringkasan['netra'] ?? 0),
            'rungu' => (int) ($ringkasan['rungu'] ?? 0),
            'daksa' => (int) ($ringkasan['daksa'] ?? 0),
            // Grafik Perkembangan Mahasiswa per Angkatan & Jurusan (KAK 8.1.1.a & 8.2.1.a)
            'perkembanganAngkatan' => $detailStats['angkatan'] ?? [],
            'jurusan' => $this->statistik->jurusanUntukDashboard(),
            // Grafik Perkembangan Akademik Mahasiswa per Semester (KAK 8.2.1.a)
            'akademikTrend' => $akademikTrend,
            // Ringkasan Aktivitas Layanan LLD (KAK 8.2.1.a)
            'ringkasanLayanan' => [
                'jadwalRate' => $jadwalRate,
                'jadwalUploaded' => $jadwalUploadedCount,
                'jadwalTotal' => $mhsAktif,
                'aspirasiTotal' => (int) ($aspirasiAgg->total ?? 0),
                'aspirasiSelesai' => (int) ($aspirasiAgg->selesai ?? 0),
                'suratTotal' => (int) ($suratAgg->total ?? 0),
                'suratSelesai' => (int) ($suratAgg->selesai ?? 0),
                'beasiswaAktif' => Mahasiswa::where('status', 'aktif')->whereNotNull('jalurMasuk')->where('jalurMasuk', '!=', 'Reguler')->where('jalurMasuk', '!=', 'Non Beasiswa')->count(),
            ],
            // Informasi Terbaru dari Sistem (KAK 8.2.1.a)
            'informasiSistem' => [
                'semesterAktif' => 'Semester Ganjil 2025/2026',
                'statusServer' => 'Normal & Terintegrasi',
                'aksesibilitasWidget' => 'Aktif (Universal Widget)',
                'waktuSistem' => now()->translatedFormat('l, d F Y - H:i').' WIB',
            ],
            // Informasi Aktivitas Terbaru pada Sistem (KAK 8.1.1.a)
            'aktivitasTerbaru' => Aktivitas::with('user:idUser,username,role')->latest()->take(5)->get(),
        ]);
    }
}
