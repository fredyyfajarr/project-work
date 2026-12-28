<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aktivitas;
use App\Models\Mahasiswa;
use App\Models\MilestoneAkademik;
use App\Support\CsvSanitizer;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PemantauanAkademikController extends Controller
{
    private function resolveStageStatus($milestones, string $jenis, bool $isLulus = false): array
    {
        if ($isLulus) {
            $finished = $milestones->firstWhere('status', 'selesai') ?? $milestones->first();

            return [
                'code' => 'sudah',
                'label' => 'Sudah (Lulus)',
                'tanggal' => $finished?->tanggal_pelaksanaan ?? $finished?->tanggal_daftar ?? null,
                'record' => $finished,
            ];
        }

        $matching = $milestones->where('jenis', $jenis)->values();
        if ($matching->isEmpty()) {
            return [
                'code' => 'belum',
                'label' => 'Belum Melaksanakan',
                'tanggal' => null,
                'record' => null,
            ];
        }

        $selesai = $matching->firstWhere('status', 'selesai');
        if ($selesai) {
            return [
                'code' => 'sudah',
                'label' => 'Sudah Melaksanakan',
                'tanggal' => $selesai->tanggal_pelaksanaan ?? $selesai->tanggal_daftar,
                'record' => $selesai,
            ];
        }

        $proses = $matching->first(fn ($m) => in_array($m->status, ['diproses', 'terdaftar'], true));
        if ($proses) {
            return [
                'code' => 'proses',
                'label' => $proses->status === 'diproses' ? 'Dijadwalkan / Proses' : 'Terdaftar',
                'tanggal' => $proses->tanggal_pelaksanaan ?? $proses->tanggal_daftar,
                'record' => $proses,
            ];
        }

        $latest = $matching->first();

        return [
            'code' => 'belum',
            'label' => $latest?->status === 'ditolak' ? 'Perlu Pengajuan Ulang' : 'Belum Melaksanakan',
            'tanggal' => $latest?->tanggal_daftar,
            'record' => $latest,
        ];
    }

    private function buildStudentsData(): array
    {
        $students = Mahasiswa::with([
            'milestone' => fn ($q) => $q->orderByDesc('updated_at')->orderByDesc('id'),
            'akademikTerbaru',
        ])
            ->orderBy('nama')
            ->get(['idMahasiswa', 'nim', 'nama', 'jurusan', 'angkatan', 'disabilitas', 'status']);

        $rows = [];
        $rekap = [
            'totalMahasiswa' => 0,
            'sudahSempro' => 0,
            'prosesSempro' => 0,
            'belumSempro' => 0,
            'sudahTa' => 0,
            'prosesTa' => 0,
            'belumTa' => 0,
            'sudahWisuda' => 0,
            'tingkatAkhirBelumSempro' => 0,
        ];
        $prodiMap = [];
        $angkatanMap = [];

        foreach ($students as $m) {
            $isLulus = strtolower((string) $m->status) === 'lulus';
            $milestones = $m->milestone;

            $sempro = $this->resolveStageStatus($milestones, 'sempro', $isLulus);
            $ta = $this->resolveStageStatus($milestones, 'sidang_skripsi', $isLulus);
            $wisuda = $this->resolveStageStatus($milestones, 'wisuda', $isLulus);

            $semester = (int) ($m->akademikTerbaru?->semester ?? 0);
            $ipk = $m->akademikTerbaru?->ipk ? (float) $m->akademikTerbaru->ipk : null;
            $isTingkatAkhirBelumSempro = (! $isLulus) && ($semester >= 7) && ($sempro['code'] === 'belum');

            $rekap['totalMahasiswa']++;
            if ($sempro['code'] === 'sudah') {
                $rekap['sudahSempro']++;
            } elseif ($sempro['code'] === 'proses') {
                $rekap['prosesSempro']++;
            } else {
                $rekap['belumSempro']++;
            }

            if ($ta['code'] === 'sudah') {
                $rekap['sudahTa']++;
            } elseif ($ta['code'] === 'proses') {
                $rekap['prosesTa']++;
            } else {
                $rekap['belumTa']++;
            }

            if ($wisuda['code'] === 'sudah') {
                $rekap['sudahWisuda']++;
            }
            if ($isTingkatAkhirBelumSempro) {
                $rekap['tingkatAkhirBelumSempro']++;
            }

            $prodiKey = trim((string) ($m->jurusan ?: 'Belum Ditentukan'));
            if (! isset($prodiMap[$prodiKey])) {
                $prodiMap[$prodiKey] = [
                    'prodi' => $prodiKey,
                    'total' => 0,
                    'sudahSempro' => 0,
                    'prosesSempro' => 0,
                    'belumSempro' => 0,
                    'sudahTa' => 0,
                    'prosesTa' => 0,
                    'belumTa' => 0,
                ];
            }
            $prodiMap[$prodiKey]['total']++;
            $prodiMap[$prodiKey][$sempro['code'].'Sempro']++;
            $prodiMap[$prodiKey][$ta['code'].'Ta']++;

            $angkatanKey = trim((string) ($m->angkatan ?: 'Tidak Tercatat'));
            if (! isset($angkatanMap[$angkatanKey])) {
                $angkatanMap[$angkatanKey] = [
                    'angkatan' => $angkatanKey,
                    'total' => 0,
                    'sudahSempro' => 0,
                    'belumSempro' => 0,
                    'sudahTa' => 0,
                    'belumTa' => 0,
                ];
            }
            $angkatanMap[$angkatanKey]['total']++;
            if ($sempro['code'] === 'sudah') {
                $angkatanMap[$angkatanKey]['sudahSempro']++;
            } else {
                $angkatanMap[$angkatanKey]['belumSempro']++;
            }
            if ($ta['code'] === 'sudah') {
                $angkatanMap[$angkatanKey]['sudahTa']++;
            } else {
                $angkatanMap[$angkatanKey]['belumTa']++;
            }

            $rows[] = [
                'idMahasiswa' => $m->idMahasiswa,
                'nim' => $m->nim,
                'nama' => $m->nama,
                'jurusan' => $m->jurusan,
                'angkatan' => $m->angkatan,
                'disabilitas' => $m->disabilitas,
                'statusMahasiswa' => $m->status,
                'semester' => $semester > 0 ? $semester : null,
                'ipk' => $ipk,
                'semproStatus' => $sempro['code'],
                'semproLabel' => $sempro['label'],
                'semproTanggal' => $sempro['tanggal'],
                'semproId' => $sempro['record']?->id ?? null,
                'semproCatatan' => $sempro['record']?->catatan_admin ?? $sempro['record']?->catatan ?? null,
                'semproBerkas' => $sempro['record']?->berkas_bukti ?? null,
                'taStatus' => $ta['code'],
                'taLabel' => $ta['label'],
                'taTanggal' => $ta['tanggal'],
                'taId' => $ta['record']?->id ?? null,
                'taCatatan' => $ta['record']?->catatan_admin ?? $ta['record']?->catatan ?? null,
                'taBerkas' => $ta['record']?->berkas_bukti ?? null,
                'wisudaStatus' => $wisuda['code'],
                'isTingkatAkhirBelumSempro' => $isTingkatAkhirBelumSempro,
            ];
        }

        $rekapProdi = array_values(array_map(function ($item) {
            $t = max(1, $item['total']);
            $item['pctSempro'] = round(($item['sudahSempro'] / $t) * 100);
            $item['pctTa'] = round(($item['sudahTa'] / $t) * 100);

            return $item;
        }, $prodiMap));
        usort($rekapProdi, fn ($a, $b) => $b['total'] <=> $a['total']);

        $rekapAngkatan = array_values($angkatanMap);
        usort($rekapAngkatan, fn ($a, $b) => strcmp($b['angkatan'], $a['angkatan']));

        return [
            'rows' => $rows,
            'rekap' => $rekap,
            'rekapProdi' => $rekapProdi,
            'rekapAngkatan' => $rekapAngkatan,
            'prodiList' => array_keys($prodiMap),
            'angkatanList' => array_keys($angkatanMap),
        ];
    }

    public function index(Request $request): Response
    {
        $payload = $this->buildStudentsData();

        return Inertia::render('Admin/PemantauanAkademik/Index', [
            'students' => $payload['rows'],
            'rekap' => $payload['rekap'],
            'rekapProdi' => $payload['rekapProdi'],
            'rekapAngkatan' => $payload['rekapAngkatan'],
            'prodiList' => $payload['prodiList'],
            'angkatanList' => $payload['angkatanList'],
            'pendingMilestoneCount' => MilestoneAkademik::whereIn('status', ['terdaftar', 'diproses'])->count(),
            'filters' => $request->only('search', 'prodi', 'angkatan', 'sempro', 'ta'),
        ]);
    }

    public function updateProgres(Request $request, int $idMahasiswa): RedirectResponse
    {
        $validated = $request->validate([
            'jenis' => ['required', 'in:sempro,sidang_skripsi,wisuda'],
            'status' => ['required', 'in:belum,terdaftar,diproses,selesai,ditolak'],
            'tanggal_pelaksanaan' => ['nullable', 'date'],
            'catatan_admin' => ['nullable', 'string', 'max:1000'],
        ]);

        $mhs = Mahasiswa::findOrFail($idMahasiswa);

        if ($validated['status'] === 'belum') {
            MilestoneAkademik::where('idMahasiswa', $mhs->idMahasiswa)
                ->where('jenis', $validated['jenis'])
                ->delete();

            Aktivitas::create([
                'user_id' => $request->user()->idUser,
                'aktivitas' => 'Mengatur ulang status '.$validated['jenis'].' mahasiswa "'.$mhs->nama.'" menjadi Belum Melaksanakan.',
            ]);

            return back()->with('success', 'Status progres '.$mhs->nama.' berhasil diperbarui.');
        }

        $milestone = MilestoneAkademik::where('idMahasiswa', $mhs->idMahasiswa)
            ->where('jenis', $validated['jenis'])
            ->latest('id')
            ->first();

        $data = [
            'status' => $validated['status'],
            'tanggal_pelaksanaan' => $validated['tanggal_pelaksanaan'] ?? $milestone?->tanggal_pelaksanaan,
            'catatan_admin' => $validated['catatan_admin'] ?? $milestone?->catatan_admin,
        ];

        if ($milestone) {
            $milestone->update($data);
        } else {
            MilestoneAkademik::create($data + [
                'idMahasiswa' => $mhs->idMahasiswa,
                'jenis' => $validated['jenis'],
                'tanggal_daftar' => now()->toDateString(),
            ]);
        }

        $labelJenis = $validated['jenis'] === 'sempro' ? 'Seminar Proposal' : ($validated['jenis'] === 'sidang_skripsi' ? 'Tugas Akhir / Sidang' : 'Wisuda');
        Aktivitas::create([
            'user_id' => $request->user()->idUser,
            'aktivitas' => 'Memperbarui progres '.$labelJenis.' "'.$mhs->nama.'" menjadi: '.strtoupper($validated['status']),
        ]);

        return back()->with('success', 'Progres '.$labelJenis.' untuk '.$mhs->nama.' berhasil disimpan.');
    }

    public function export(): StreamedResponse
    {
        $payload = $this->buildStudentsData();
        $fileName = 'rekap-progres-sempro-ta-lld-'.date('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($payload) {
            $out = fopen('php://output', 'w');
            fprintf($out, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($out, [
                'NIM',
                'Nama Mahasiswa',
                'Program Studi',
                'Angkatan',
                'Semester',
                'IPK',
                'Status Sempro',
                'Tanggal Sempro',
                'Status Tugas Akhir',
                'Tanggal Tugas Akhir',
                'Status Mahasiswa',
            ]);

            foreach ($payload['rows'] as $row) {
                fputcsv($out, [
                    CsvSanitizer::digits($row['nim']),
                    CsvSanitizer::cell($row['nama']),
                    CsvSanitizer::cell($row['jurusan'] ?? null),
                    CsvSanitizer::cell($row['angkatan'] ?? null),
                    $row['semester'] ? 'Semester '.$row['semester'] : '-',
                    $row['ipk'] !== null ? number_format($row['ipk'], 2) : '-',
                    CsvSanitizer::cell($row['semproLabel'] ?? null),
                    CsvSanitizer::cell($row['semproTanggal'] ?? null),
                    CsvSanitizer::cell($row['taLabel'] ?? null),
                    CsvSanitizer::cell($row['taTanggal'] ?? null),
                    strtoupper((string) ($row['statusMahasiswa'] ?? 'aktif')),
                ]);
            }
            fclose($out);
        }, $fileName, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
