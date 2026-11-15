import { useMemo, useState } from 'react';
import { Link, router, usePoll } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Pagination from '../../../Components/Pagination';
import Badge from '../../../Components/Badge';

function latestAkademik(m) {
    const direct = m?.akademik_terbaru || m?.akademikTerbaru || null;
    if (direct && typeof direct === 'object') return direct;
    if (Array.isArray(m?.akademik) && m.akademik.length > 0) return m.akademik[m.akademik.length - 1];
    if (m?.akademik && typeof m.akademik === 'object') return m.akademik;
    return {};
}

export default function Index({
    total = 0,
    rataIpk = 0,
    jumlahBermasalah = 0,
    jumlahTerlambat = 0,
    aktif = 0,
    cuti = 0,
    nonaktif = 0,
    lulus = 0,
    labels = [],
    values = [],
    mahasiswa = [],
    jurusanList = [],
    filters = {},
}) {
    const allRows = Array.isArray(mahasiswa?.data) ? mahasiswa.data : (Array.isArray(mahasiswa) ? mahasiswa : []);
    const chartLabels = Array.isArray(labels) ? labels : [];
    const chartValues = Array.isArray(values) ? values : [];
    const maxVal = Math.max(4, ...chartValues.map((v) => Number(v) || 0));

    usePoll(4000, {
        preserveScroll: true,
        preserveState: true,
    });

    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [jurusan, setJurusan] = useState(filters?.jurusan || '');

    // Filter instan di memori (0ms, tanpa reload halaman)
    const filteredRows = useMemo(() => {
        return allRows.filter((m) => {
            if (jurusan && m?.jurusan !== jurusan) return false;
            if (status && String(m?.status || '').toLowerCase() !== status.toLowerCase()) return false;
            if (search.trim()) {
                const needle = search.trim().toLowerCase();
                const nama = String(m?.nama || '').toLowerCase();
                const nim = String(m?.nim || '').toLowerCase();
                const jur = String(m?.jurusan || '').toLowerCase();
                if (!nama.includes(needle) && !nim.includes(needle) && !jur.includes(needle)) {
                    return false;
                }
            }
            return true;
        });
    }, [allRows, search, status, jurusan]);

    const handleReset = () => {
        setSearch('');
        setStatus('');
        setJurusan('');
    };

    return (
        <AdminLayout title="Monitoring Akademik">
            <PageHeader
                title="Monitoring Perkembangan Akademik Mahasiswa"
                subtitle="Pantau capaian IPS, IPK, riwayat nilai per semester, dan status studi mahasiswa penyandang disabilitas secara terpusat."
            >
                <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200 shadow-2xs">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span>Live Sync Otomatis</span>
                </div>
            </PageHeader>

            {/* Metrik Statistik Akademik KAK 8.2.1.b */}
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-slate-100">
                    <h6 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Mahasiswa</h6>
                    <h3 className="text-2xl font-bold text-slate-800 mt-1">{total}</h3>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-slate-100">
                    <h6 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rata-rata IPK</h6>
                    <h3 className="text-2xl font-bold text-blue-600 mt-1">{Number(rataIpk || 0).toFixed(2)}</h3>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-slate-100">
                    <h6 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Perlu Evaluasi (IPK &lt; 2.75)</h6>
                    <h3 className="text-2xl font-bold text-rose-600 mt-1">{jumlahBermasalah}</h3>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-slate-100">
                    <h6 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Masa Studi &gt; 7 Smt</h6>
                    <h3 className="text-2xl font-bold text-amber-600 mt-1">{jumlahTerlambat}</h3>
                </div>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl p-4 text-center shadow-sm text-emerald-700 bg-emerald-50 border border-emerald-100">
                    <h6 className="font-bold text-xs uppercase tracking-wider">Mahasiswa Aktif</h6>
                    <h2 className="text-2xl font-bold mt-0.5">{aktif}</h2>
                </div>
                <div className="rounded-2xl p-4 text-center shadow-sm text-amber-700 bg-amber-50 border border-amber-100">
                    <h6 className="font-bold text-xs uppercase tracking-wider">Mahasiswa Cuti</h6>
                    <h2 className="text-2xl font-bold mt-0.5">{cuti}</h2>
                </div>
                <div className="rounded-2xl p-4 text-center shadow-sm text-rose-700 bg-rose-50 border border-rose-100">
                    <h6 className="font-bold text-xs uppercase tracking-wider">Nonaktif</h6>
                    <h2 className="text-2xl font-bold mt-0.5">{nonaktif}</h2>
                </div>
                <div className="rounded-2xl p-4 text-center shadow-sm text-blue-700 bg-blue-50 border border-blue-100">
                    <h6 className="font-bold text-xs uppercase tracking-wider">Lulus (Alumni)</h6>
                    <h2 className="text-2xl font-bold mt-0.5">{lulus}</h2>
                </div>
            </div>

            {/* Quick Links Filter Kelompok Mahasiswa */}
            <div className="mt-3 flex flex-wrap gap-2">
                <Link href="/admin/monitoring" className="rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition">
                    Semua Mahasiswa
                </Link>
                <Link href="/admin/monitoring/lulus" className="rounded-xl bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-[#2563eb] hover:bg-blue-100 transition">
                    Mahasiswa Lulus
                </Link>
                <Link href="/admin/monitoring/terlambat" className="rounded-xl bg-yellow-50 px-3.5 py-1.5 text-xs font-semibold text-yellow-700 hover:bg-yellow-100 transition">
                    Terlambat Studi
                </Link>
                <Link href="/admin/monitoring/bermasalah" className="rounded-xl bg-red-50 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition">
                    Evaluasi Khusus (IPK Rendah)
                </Link>
            </div>

            {/* Grafik Rata-rata IPK per Semester Berjalan (KAK 8.2.1.b) */}
            <div className="mt-4 rounded-3xl bg-white p-5 shadow-sm border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <h6 className="font-bold text-slate-800 text-sm">Grafik Perkembangan Rata-rata IPK per Semester</h6>
                        <small className="text-slate-500 text-xs">Monitoring tren capaian indeks prestasi kumulatif seluruh mahasiswa per semester</small>
                    </div>
                    <span className="inline-block rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#2563eb]">
                        Tren Studi
                    </span>
                </div>
                {chartLabels.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-400">Belum ada data nilai akademik semester.</p>
                ) : (
                    <div className="mt-4 flex items-end gap-3 overflow-x-auto pb-2 pt-4">
                        {chartLabels.map((lab, i) => {
                            const val = Number(chartValues[i] || 0);
                            return (
                                <div key={i} className="flex min-w-[56px] flex-1 flex-col items-center gap-1 group">
                                    <span className="text-xs font-bold text-slate-600 group-hover:text-blue-600 transition">{val.toFixed(2)}</span>
                                    <div className="flex h-36 w-full max-w-[36px] items-end rounded-t-lg bg-slate-100 overflow-hidden">
                                        <div
                                            className="w-full bg-gradient-to-t from-[#2563eb] to-sky-400 rounded-t-lg transition-all duration-500 group-hover:from-blue-700 group-hover:to-sky-500"
                                            style={{ height: `${Math.min(100, Math.max(15, (val / maxVal) * 100))}%` }}
                                        />
                                    </div>
                                    <span className="text-xs font-medium text-slate-500">Smt {lab}</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Form Pencarian & Filter Program Studi (KAK 8.2.1.b) */}
            <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <form onSubmit={(e) => e.preventDefault()} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="relative">
                        <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Live search nama / NIM / jurusan..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-7 text-xs outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                title="Hapus pencarian"
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                <i className="bi bi-x-circle-fill text-xs" />
                            </button>
                        )}
                    </div>
                    <select
                        value={jurusan}
                        onChange={(e) => setJurusan(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                    >
                        <option value="">Semua Program Studi</option>
                        {jurusanList.map((j) => (
                            <option key={j} value={j}>{j}</option>
                        ))}
                    </select>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                    >
                        <option value="">Semua Status Mahasiswa</option>
                        <option value="aktif">Aktif</option>
                        <option value="cuti">Cuti</option>
                        <option value="nonaktif">Nonaktif</option>
                        <option value="lulus">Lulus</option>
                    </select>
                    <div className="flex items-center gap-2">
                        {(search || status || jurusan) && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <i className="bi bi-arrow-counterclockwise mr-1" />Reset
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Tabel Monitoring Mahasiswa (Menampilkan Data IPS, IPK, Semester, Status, dan Riwayat KAK 8.2.1.b) */}
            <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <DataTable
                    searchable={false}
                    paginate={true}
                    perPage={15}
                    data={filteredRows}
                    columns={[
                        {
                            key: 'nim',
                            label: 'NIM',
                            render: (r) => <span className="font-mono text-xs font-semibold text-slate-700">{r?.nim}</span>,
                        },
                        {
                            key: 'nama',
                            label: 'Nama Mahasiswa',
                            render: (r) => (
                                <div>
                                    <div className="font-bold text-slate-800 text-xs">{r?.nama}</div>
                                    <div className="text-[11px] text-slate-500">{r?.disabilitas || 'Disabilitas'}</div>
                                </div>
                            ),
                        },
                        {
                            key: 'jurusan',
                            label: 'Program Studi',
                            render: (r) => <span className="text-xs text-slate-700">{r?.jurusan || '-'}</span>,
                        },
                        {
                            label: 'Semester',
                            sortValue: (r) => latestAkademik(r)?.semester ?? null,
                            className: 'text-center',
                            render: (r) => (
                                <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                                    Semester {latestAkademik(r)?.semester ?? '-'}
                                </span>
                            ),
                        },
                        {
                            label: 'IPS Terakhir',
                            sortValue: (r) => latestAkademik(r)?.ips ?? null,
                            className: 'text-center',
                            render: (r) => {
                                const ipsVal = latestAkademik(r)?.ips;
                                return <span className="font-semibold text-slate-700 text-xs">{ipsVal ?? '-'}</span>;
                            },
                        },
                        {
                            label: 'IPK Kumulatif',
                            sortValue: (r) => latestAkademik(r)?.ipk ?? null,
                            className: 'text-center',
                            render: (r) => {
                                const ipkVal = latestAkademik(r)?.ipk;
                                return (
                                    <span className="font-bold text-blue-700 text-xs bg-blue-50 px-2 py-0.5 rounded-md">
                                        {ipkVal ?? '-'}
                                    </span>
                                );
                            },
                        },
                        {
                            key: 'status',
                            label: 'Status',
                            className: 'text-center',
                            render: (r) => <Badge status={r?.status || 'aktif'} />,
                        },
                        {
                            label: 'Aksi',
                            className: 'text-center',
                            render: (r) => (
                                <div className="flex items-center justify-center gap-1">
                                    <Link
                                        href={`/admin/monitoring/${r?.idMahasiswa ?? ''}`}
                                        title="Melihat Riwayat Perkembangan Akademik Lengkap (KAK 8.2.1.b)"
                                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563eb] hover:bg-blue-100 transition"
                                    >
                                        <i className="bi bi-eye text-sm leading-none" />
                                        <span>Detail</span>
                                    </Link>
                                </div>
                            ),
                        },
                    ]}
                    emptyTitle="Belum ada data mahasiswa"
                />
            </div>
        </AdminLayout>
    );
}
