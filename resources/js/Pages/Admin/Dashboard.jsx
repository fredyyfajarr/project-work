import { usePage } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import StatCard from '../../Components/StatCard';

export default function Dashboard({
    totalMahasiswa = 0,
    mahasiswaAktif = 0,
    totalAlumni = 0,
    totalLuaran = 0,
    akademikStats = {},
    netra = 0,
    rungu = 0,
    daksa = 0,
    perkembanganAngkatan = [],
    jurusan = {},
    akademikTrend = [],
    ringkasanLayanan = {},
    informasiSistem = {},
    aktivitasTerbaru = [],
}) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    let roleTitle = 'Dashboard Administrator';
    let roleSubtitle = 'Pusat ringkasan data, statistik akademik, dan aktivitas sistem layanan disabilitas secara real-time.';

    if (role === 'ketua') {
        roleTitle = 'Dashboard Kepala Lembaga';
        roleSubtitle = 'Pusat informasi yang menampilkan ringkasan kondisi layanan akademik disabilitas secara keseluruhan sebagai dasar evaluasi dan pengambilan keputusan.';
    } else if (role === 'staff_serang') {
        roleTitle = 'Dashboard Kepala Bidang Serang';
        roleSubtitle = 'Pusat informasi pemantauan data mahasiswa, perkembangan akademik, aktivitas mahasiswa, dan tindak lanjut layanan kampus Serang.';
    } else if (role === 'staff') {
        roleTitle = 'Dashboard Kepala Bidang Viktor';
        roleSubtitle = 'Pusat informasi pemantauan data mahasiswa, perkembangan akademik, beasiswa, dan aktivitas layanan kampus Viktor.';
    }

    const jurusanEntries = jurusan && typeof jurusan === 'object' ? Object.entries(jurusan) : [];
    const maxJ = Math.max(1, ...jurusanEntries.map(([, v]) => Number(v) || 0));

    const angkatanList = Array.isArray(perkembanganAngkatan) ? perkembanganAngkatan : [];
    const maxAngkatan = Math.max(1, ...angkatanList.map((a) => Number(a?.total) || 0));

    const trendList = Array.isArray(akademikTrend) ? akademikTrend : [];
    const maxIpk = 4.0;

    return (
        <AdminLayout title={roleTitle}>
            <div className="mb-6">
                <h1 className="text-xl font-bold md:text-2xl text-slate-800">{roleTitle}</h1>
                <p className="text-sm text-slate-500">{roleSubtitle}</p>
            </div>

            {/* Baris metrik utama KAK 8.1.1.a */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    icon="bi-people-fill"
                    label="Mahasiswa Disabilitas"
                    value={`${mahasiswaAktif} Aktif`}
                    color="bg-[#1565c0]"
                />
                <StatCard
                    icon="bi-mortarboard-fill"
                    label="Jumlah Alumni"
                    value={`${totalAlumni} Lulusan`}
                    color="bg-emerald-700"
                />
                <StatCard
                    icon="bi-trophy-fill"
                    label="Data Luaran Mahasiswa"
                    value={`${totalLuaran} Luaran`}
                    color="bg-amber-700"
                />
                <StatCard
                    icon="bi-graph-up-arrow"
                    label="Monitoring Akademik"
                    value={akademikStats?.rata_ipk ? `IPK ${akademikStats.rata_ipk}` : 'Belum Ada Data'}
                    color="bg-indigo-700"
                />
            </div>

            {/* Rincian kategori hambatan disabilitas */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
                <div className="rounded-2xl bg-white p-2.5 sm:p-3.5 shadow-sm border border-slate-100 flex items-center justify-between min-w-0">
                    <div className="min-w-0">
                        <small className="text-slate-500 text-[10px] sm:text-xs font-semibold block truncate">Netra</small>
                        <h4 className="text-sm sm:text-lg font-bold text-purple-700 truncate">{netra} <span className="text-[10px] sm:text-xs font-normal">Mhs</span></h4>
                    </div>
                    <div className="h-7 w-7 sm:h-9 sm:w-9 rounded-lg sm:rounded-xl bg-purple-50 flex items-center justify-center text-purple-600 shrink-0 text-xs sm:text-base">
                        <i className="bi bi-eye-fill" />
                    </div>
                </div>
                <div className="rounded-2xl bg-white p-2.5 sm:p-3.5 shadow-sm border border-slate-100 flex items-center justify-between min-w-0">
                    <div className="min-w-0">
                        <small className="text-slate-500 text-[10px] sm:text-xs font-semibold block truncate">Rungu</small>
                        <h4 className="text-sm sm:text-lg font-bold text-amber-600 truncate">{rungu} <span className="text-[10px] sm:text-xs font-normal">Mhs</span></h4>
                    </div>
                    <div className="h-7 w-7 sm:h-9 sm:w-9 rounded-lg sm:rounded-xl bg-amber-50 flex items-center justify-center text-amber-600 shrink-0 text-xs sm:text-base">
                        <i className="bi bi-ear-fill" />
                    </div>
                </div>
                <div className="rounded-2xl bg-white p-2.5 sm:p-3.5 shadow-sm border border-slate-100 flex items-center justify-between min-w-0">
                    <div className="min-w-0">
                        <small className="text-slate-500 text-[10px] sm:text-xs font-semibold block truncate">Daksa</small>
                        <h4 className="text-sm sm:text-lg font-bold text-emerald-600 truncate">{daksa} <span className="text-[10px] sm:text-xs font-normal">Mhs</span></h4>
                    </div>
                    <div className="h-7 w-7 sm:h-9 sm:w-9 rounded-lg sm:rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600 shrink-0 text-xs sm:text-base">
                        <i className="bi bi-person-wheelchair" />
                    </div>
                </div>
            </div>

            {/* 3. Dua Kolom Grafik: Perkembangan Mahasiswa per Angkatan & Persebaran per Jurusan */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Grafik Perkembangan Data Mahasiswa per Angkatan (KAK) */}
                <div className="rounded-3xl border-0 bg-white p-4 sm:p-5 shadow-sm md:p-6 overflow-hidden">
                    <div className="flex items-center justify-between mb-4">
                        <div className="min-w-0 pr-2">
                            <h5 className="font-bold text-slate-800 text-sm sm:text-base">Grafik Perkembangan Data Mahasiswa</h5>
                            <small className="text-slate-500 text-xs block truncate">Tren pertumbuhan mahasiswa disabilitas per angkatan</small>
                        </div>
                        <span className="inline-block shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#2196f3]">
                            Tren Angkatan
                        </span>
                    </div>

                    <div className="overflow-x-auto scrollbar-thin pb-2">
                        <div className="min-w-[460px] sm:min-w-0">
                            <div className="mt-4 flex items-end justify-between gap-2 h-44 pt-6 pb-2 px-1 border-b border-slate-100">
                                {angkatanList.length === 0 ? (
                                    <p className="text-sm text-slate-400 m-auto">Belum ada data angkatan.</p>
                                ) : (
                                    angkatanList.map((a) => {
                                        const heightPercent = Math.max(10, Math.round(((Number(a?.total) || 0) / maxAngkatan) * 100));
                                        return (
                                            <div key={a?.label} className="flex flex-1 flex-col items-center gap-1 group">
                                                <span className="text-[11px] font-bold text-slate-600 opacity-80 group-hover:opacity-100 group-hover:text-blue-600 transition">
                                                    {a?.total}
                                                </span>
                                                <div className="w-full max-w-[28px] bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-28">
                                                    <div
                                                        className="w-full bg-gradient-to-t from-[#2196f3] to-sky-400 rounded-t-lg transition-all duration-500 group-hover:from-blue-600 group-hover:to-sky-500"
                                                        style={{ height: `${heightPercent}%` }}
                                                    />
                                                </div>
                                                <span className="text-[10px] sm:text-[11px] text-slate-500 font-medium group-hover:text-slate-900 transition text-center truncate max-w-[55px]" title={a?.label}>
                                                    {a?.label}
                                                </span>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Persebaran Mahasiswa per Program Studi */}
                <div className="rounded-3xl border-0 bg-white p-4 sm:p-5 shadow-sm md:p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h5 className="font-bold text-slate-800">Persebaran Mahasiswa per Jurusan</h5>
                            <small className="text-slate-500">Statistik jumlah mahasiswa berdasarkan program studi</small>
                        </div>
                        <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-bold text-sky-700">
                            Program Studi
                        </span>
                    </div>

                    <div className="mt-4 space-y-3 max-h-52 overflow-y-auto pr-1">
                        {jurusanEntries.length === 0 && <p className="text-sm text-slate-400">Belum ada data jurusan.</p>}
                        {jurusanEntries.map(([k, v]) => (
                            <div key={k}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="font-medium text-slate-700 truncate max-w-[70%]">{k}</span>
                                    <strong className="text-slate-900">{v} Mhs</strong>
                                </div>
                                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                    <div
                                        className="h-2 rounded-full bg-gradient-to-r from-sky-400 to-[#2196f3]"
                                        style={{ width: `${(Number(v) / maxJ) * 100}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* 4. Bagian Khusus KAK 8.2.1.a: Grafik Perkembangan Akademik & Ringkasan Aktivitas Layanan */}
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Grafik Perkembangan Akademik Mahasiswa (KAK 8.2.1.a) */}
                <div className="rounded-3xl border-0 bg-white p-5 shadow-sm md:p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h5 className="font-bold text-slate-800">Grafik Perkembangan Akademik Mahasiswa</h5>
                            <small className="text-slate-500">Rata-rata Indeks Prestasi Kumulatif (IPK) per semester berjalan</small>
                        </div>
                        <span className="inline-block rounded-full bg-purple-50 px-3 py-1 text-xs font-bold text-purple-700">
                            Tren Akademik
                        </span>
                    </div>

                    <div className="mt-6 flex items-end justify-between gap-2 h-44 pt-6 pb-2 px-2 border-b border-slate-100">
                        {trendList.length === 0 ? (
                            <p className="text-sm text-slate-400 m-auto">Belum ada data nilai akademik semester.</p>
                        ) : (
                            trendList.map((t) => {
                                const ipkVal = Number(t?.rata_ipk || 0);
                                const hPercent = Math.min(100, Math.max(15, Math.round((ipkVal / maxIpk) * 100)));
                                return (
                                    <div key={t?.semester} className="flex flex-1 flex-col items-center gap-1 group">
                                        <span className="text-[11px] font-bold text-slate-600 opacity-80 group-hover:opacity-100 group-hover:text-purple-700 transition">
                                            {ipkVal.toFixed(2)}
                                        </span>
                                        <div className="w-full max-w-[28px] bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-28">
                                            <div
                                                className="w-full bg-gradient-to-t from-purple-600 to-indigo-400 rounded-t-lg transition-all duration-500 group-hover:from-purple-700 group-hover:to-indigo-500"
                                                style={{ height: `${hPercent}%` }}
                                            />
                                        </div>
                                        <span className="text-[11px] text-slate-500 font-medium group-hover:text-slate-900 transition">
                                            Smt {t?.semester}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Ringkasan Aktivitas Layanan & Informasi Terbaru dari Sistem (KAK 8.2.1.a) */}
                <div className="rounded-3xl border-0 bg-white p-5 shadow-sm md:p-6 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h5 className="font-bold text-slate-800">Ringkasan Aktivitas Layanan LLD</h5>
                                <small className="text-slate-500">Rekapitulasi kepatuhan jadwal, surat, beasiswa, dan aspirasi</small>
                            </div>
                            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                Real-time
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 mt-2">
                            <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                                <div className="text-[11px] font-semibold text-slate-500 uppercase">Kepatuhan Jadwal</div>
                                <div className="text-lg font-bold text-slate-800 mt-0.5">
                                    {ringkasanLayanan?.jadwalRate ?? 0}%
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    {ringkasanLayanan?.jadwalUploaded ?? 0} dari {ringkasanLayanan?.jadwalTotal ?? 0} Mhs
                                </div>
                            </div>

                            <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                                <div className="text-[11px] font-semibold text-slate-500 uppercase">Aspirasi Selesai</div>
                                <div className="text-lg font-bold text-emerald-600 mt-0.5">
                                    {ringkasanLayanan?.aspirasiSelesai ?? 0}
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    Dari {ringkasanLayanan?.aspirasiTotal ?? 0} Aspirasi Masuk
                                </div>
                            </div>

                            <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                                <div className="text-[11px] font-semibold text-slate-500 uppercase">Surat Kemahasiswaan</div>
                                <div className="text-lg font-bold text-blue-600 mt-0.5">
                                    {ringkasanLayanan?.suratSelesai ?? 0} Selesai
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    Total {ringkasanLayanan?.suratTotal ?? 0} Permohonan
                                </div>
                            </div>

                            <div className="rounded-2xl bg-slate-50 p-3 border border-slate-100">
                                <div className="text-[11px] font-semibold text-slate-500 uppercase">Penerima Beasiswa</div>
                                <div className="text-lg font-bold text-purple-600 mt-0.5">
                                    {ringkasanLayanan?.beasiswaAktif ?? 0} Mhs
                                </div>
                                <div className="text-[11px] text-slate-500">
                                    Terdaftar & Aktif Kuliah
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Informasi Terbaru dari Sistem */}
                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs text-slate-500">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="flex h-2 w-2 rounded-full bg-emerald-600 shrink-0" aria-hidden="true" />
                            <span className="font-medium text-slate-700">{informasiSistem?.semesterAktif || 'Semester Berjalan'}</span>
                            <span>•</span>
                            <span className="text-emerald-700 font-semibold">{informasiSistem?.statusServer || 'Sistem Aktif'}</span>
                        </div>
                        <span className="text-[11px] text-slate-500">{informasiSistem?.waktuSistem}</span>
                    </div>
                </div>
            </div>

            {/* 5. Informasi Aktivitas Terbaru pada Sistem Sesuai Spesifikasi KAK 8.1.1.a */}
            <div className="mt-6 rounded-3xl border-0 bg-white p-4 sm:p-5 shadow-sm md:p-6">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                        <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-blue-50 text-[#2196f3] shrink-0">
                            <i className="bi bi-clock-history text-base sm:text-lg" />
                        </div>
                        <div className="min-w-0">
                            <h5 className="font-bold text-slate-800 text-sm sm:text-base truncate">Informasi Aktivitas Terbaru pada Sistem</h5>
                            <small className="text-slate-500 text-xs block truncate">Log pencatatan aksi operasional dan perubahan data secara real-time</small>
                        </div>
                    </div>
                    <span className="inline-block shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                        Audit Log
                    </span>
                </div>

                <div className="space-y-2.5">
                    {Array.isArray(aktivitasTerbaru) && aktivitasTerbaru.length > 0 ? (
                        aktivitasTerbaru.map((act) => (
                            <div key={act.idAktivitas || act.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 rounded-2xl bg-slate-50/80 p-3 text-xs border border-slate-100/80 hover:bg-slate-50 transition">
                                <div className="flex items-start gap-2.5 min-w-0">
                                    <span className="flex h-2 w-2 rounded-full bg-blue-500 mt-1.5 shrink-0" />
                                    <div className="min-w-0">
                                        <div className="font-semibold text-slate-800 break-words">{act.aktivitas}</div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">
                                            Pengguna: <span className="font-medium text-slate-700">{act?.user?.name || act?.user?.username || 'Sistem'}</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-[11px] font-medium text-slate-400 shrink-0 sm:text-right pl-4 sm:pl-0 sm:ml-2">
                                    {act.created_at ? (
                                        <span className="inline-flex sm:flex sm:flex-col items-center sm:items-end gap-1.5 sm:gap-0">
                                            <span className="text-slate-500 font-semibold">
                                                {new Date(act.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </span>
                                            <span className="text-[10px] text-slate-400">
                                                {new Date(act.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                                            </span>
                                        </span>
                                    ) : '-'}
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-xs text-slate-400 py-3 text-center">Belum ada catatan aktivitas sistem hari ini.</p>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
