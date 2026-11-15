import { useMemo, useState } from 'react';
import { Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';

export default function Index({ data, stats = {}, filters = {}, jurusanList = [], angkatanList = [] }) {
    const allRows = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
    const [search, setSearch] = useState(filters.search || '');
    const [jurusan, setJurusan] = useState(filters.jurusan || '');
    const [angkatan, setAngkatan] = useState(filters.angkatan || '');
    const [statusPekerjaan, setStatusPekerjaan] = useState(filters.statusPekerjaan || '');

    // Filter instan di memori (0ms, tanpa reload halaman)
    const filteredRows = useMemo(() => {
        return allRows.filter((it) => {
            if (jurusan && it?.jurusan !== jurusan) return false;
            if (angkatan && String(it?.angkatan || '') !== String(angkatan)) return false;
            if (statusPekerjaan) {
                const t = it?.tracerTerbaru;
                if (!t || t.statusPekerjaan !== statusPekerjaan) return false;
            }
            if (search.trim()) {
                const needle = search.trim().toLowerCase();
                const nama = String(it?.nama || '').toLowerCase();
                const nim = String(it?.nim || '').toLowerCase();
                const jur = String(it?.jurusan || '').toLowerCase();
                const instansi = String(it?.tracerTerbaru?.namaInstansi || '').toLowerCase();
                if (!nama.includes(needle) && !nim.includes(needle) && !jur.includes(needle) && !instansi.includes(needle)) {
                    return false;
                }
            }
            return true;
        });
    }, [allRows, search, jurusan, angkatan, statusPekerjaan]);

    const handleReset = () => {
        setSearch('');
        setJurusan('');
        setAngkatan('');
        setStatusPekerjaan('');
    };

    const totalLulus = Number(stats?.totalLulus || 0);
    const sudahTracer = Number(stats?.sudahTracer || 0);
    const rateTracer = totalLulus > 0 ? Math.round((sudahTracer / totalLulus) * 100) : 0;

    const columns = [
        {
            key: 'nama',
            label: 'Alumni',
            render: (it) => (
                <div>
                    <div className="font-semibold text-slate-800">{it.nama || '-'}</div>
                    <div className="text-xs text-slate-500">NIM: {it.nim} • {it.jurusan}</div>
                    <div className="mt-0.5 text-xs text-blue-600 font-medium">Disabilitas: {it.disabilitas}</div>
                </div>
            ),
        },
        {
            label: 'Status Tracer Study & Pekerjaan',
            sortValue: (it) => it.tracerTerbaru?.statusPekerjaan || 'Belum Mengisi',
            render: (it) => {
                const t = it.tracerTerbaru;
                if (!t) return <Badge status="Belum Mengisi" />;
                return (
                    <div>
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            {t.statusPekerjaan}
                        </span>
                        {t.namaInstansi && (
                            <div className="text-xs text-slate-700 font-medium mt-1">
                                <strong>Instansi:</strong> {t.namaInstansi} {t.jabatan ? `(${t.jabatan})` : ''}
                            </div>
                        )}
                        {t.bidangPekerjaan && (
                            <div className="text-[11px] text-slate-600">
                                <strong>Bidang:</strong> {t.bidangPekerjaan}
                            </div>
                        )}
                        {t.kesesuaianBidang && (
                            <div className="text-[11px] text-slate-500">
                                Kesesuaian: <span className="font-medium text-slate-700">{t.kesesuaianBidang}</span>
                            </div>
                        )}
                    </div>
                );
            },
        },
        {
            label: 'Masa Tunggu',
            sortValue: (it) => it.tracerTerbaru?.masaTungguBulan ?? null,
            render: (it) => {
                const t = it.tracerTerbaru;
                if (!t || t.masaTungguBulan === null) return <span className="text-xs text-slate-400">-</span>;
                return <span className="text-xs font-semibold text-slate-700">{t.masaTungguBulan} Bulan</span>;
            },
        },
        {
            key: 'noHp',
            label: 'Kontak',
            render: (it) => (
                <div className="text-xs text-slate-600">
                    <div>{it.noHp || '-'}</div>
                    <div className="text-slate-400">{it.email || '-'}</div>
                </div>
            ),
        },
        {
            label: 'Aksi',
            className: 'text-center',
            render: (it) => (
                <Link
                    href={`/admin/mahasiswa/${it.idMahasiswa}`}
                    title="Melihat Profil Alumni (KAK 8.2.2.c)"
                    className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563eb] hover:bg-blue-100 transition"
                >
                    <i className="bi bi-person-lines-fill" />
                    <span>Profil</span>
                </Link>
            ),
        },
    ];

    return (
        <AdminLayout title="Monitoring Alumni & Tracer Study">
            <PageHeader
                title="Monitoring Alumni & Tracer Study"
                subtitle="Pantau kondisi lulusan mahasiswa penyandang disabilitas setelah menyelesaikan studi di Universitas Pamulang melalui hasil Tracer Study."
            />

            {/* 1. Visual Kartu Statistik Alumni Sesuai KAK 8.2.2.c */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-5 mb-6">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Alumni Lulus</div>
                    <div className="mt-2 text-2xl font-bold text-slate-800">{totalLulus}</div>
                    <span className="text-[11px] text-slate-400">100% Lulusan</span>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Bekerja</div>
                    <div className="mt-2 text-2xl font-bold text-blue-600">{stats.bekerja || 0}</div>
                    <span className="text-[11px] text-slate-400">Pegawai / Profesional</span>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Wirausaha</div>
                    <div className="mt-2 text-2xl font-bold text-emerald-600">{stats.wirausaha || 0}</div>
                    <span className="text-[11px] text-slate-400">Mandiri / Usaha</span>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">Studi Lanjut</div>
                    <div className="mt-2 text-2xl font-bold text-indigo-600">{stats.studiLanjut || 0}</div>
                    <span className="text-[11px] text-slate-400">Magister / Kuliah</span>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Belum Bekerja</div>
                    <div className="mt-2 text-2xl font-bold text-amber-600">{stats.belumBekerja || 0}</div>
                    <span className="text-[11px] text-slate-400">Mencari Kerja</span>
                </div>
            </div>

            {/* 2. Grafik Tracer Study & Rekap Sebaran Status Pekerjaan (KAK 8.2.2.c) */}
            <div className="mb-6 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
                    <div>
                        <h5 className="font-bold text-slate-800">Grafik Tracer Study & Rekapitulasi Lulusan</h5>
                        <small className="text-slate-500">Distribusi status pekerjaan alumni penyandang disabilitas Universitas Pamulang</small>
                    </div>
                    <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#2563eb]">
                        Partisipasi Tracer: {rateTracer}% ({sudahTracer}/{totalLulus})
                    </span>
                </div>

                <div className="space-y-3 pt-2">
                    {[
                        { label: 'Bekerja di Instansi / Perusahaan', count: stats.bekerja || 0, color: 'from-blue-500 to-sky-400' },
                        { label: 'Wirausaha / Usaha Mandiri', count: stats.wirausaha || 0, color: 'from-emerald-500 to-teal-400' },
                        { label: 'Melanjutkan Pendidikan (Studi Lanjut)', count: stats.studiLanjut || 0, color: 'from-indigo-500 to-purple-400' },
                        { label: 'Belum Bekerja / Sedang Mencari Kerja', count: stats.belumBekerja || 0, color: 'from-amber-500 to-yellow-400' },
                    ].map((item) => {
                        const percent = totalLulus > 0 ? Math.round((Number(item.count) / totalLulus) * 100) : 0;
                        return (
                            <div key={item.label}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="font-semibold text-slate-700">{item.label}</span>
                                    <span className="font-bold text-slate-900">{item.count} Alumni ({percent}%)</span>
                                </div>
                                <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full bg-gradient-to-r ${item.color} transition-all duration-500`}
                                        style={{ width: `${Math.max(item.count > 0 ? 5 : 0, percent)}%` }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 3. Filter & Table Data Alumni */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
                    <form onSubmit={(e) => e.preventDefault()} className="flex flex-wrap items-center gap-2.5">
                        <div className="relative">
                            <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Live search nama / NIM..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="rounded-xl border border-slate-200 py-2 pl-8 pr-7 text-xs outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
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
                            value={angkatan}
                            onChange={(e) => setAngkatan(e.target.value)}
                            className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                        >
                            <option value="">Semua Tahun Angkatan / Lulus</option>
                            {angkatanList.map((a) => (
                                <option key={a} value={a}>Angkatan {a}</option>
                            ))}
                        </select>
                        <select
                            value={statusPekerjaan}
                            onChange={(e) => setStatusPekerjaan(e.target.value)}
                            className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                        >
                            <option value="">Semua Status Kerja</option>
                            <option value="Bekerja">Bekerja</option>
                            <option value="Wirausaha">Wirausaha</option>
                            <option value="Melanjutkan Studi">Melanjutkan Studi</option>
                            <option value="Belum Bekerja">Belum Bekerja</option>
                        </select>
                        {(search || jurusan || angkatan || statusPekerjaan) && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <i className="bi bi-arrow-counterclockwise mr-1" />Reset
                            </button>
                        )}
                    </form>

                    {/* Mengunduh Laporan Monitoring Alumni (KAK 8.2.2.c) */}
                    <div className="flex items-center gap-2">
                        <a
                            href={`/admin/alumni/export${jurusan ? `?jurusan=${jurusan}` : ''}`}
                            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                            title="Unduh Laporan Data Tracer Alumni Format Excel/CSV"
                        >
                            <i className="bi bi-file-earmark-excel text-emerald-600 text-sm" />
                            <span>Unduh Laporan Tracer (CSV)</span>
                        </a>
                        <Link
                            href="/admin/laporan?kategori=alumni"
                            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-[#2563eb] hover:bg-blue-100 transition"
                            title="Cetak Rekap Laporan Alumni Resmi PDF / Excel"
                        >
                            <i className="bi bi-file-earmark-pdf text-red-600 text-sm" />
                            <span>Laporan PDF</span>
                        </Link>
                    </div>
                </div>

                <DataTable
                    columns={columns}
                    data={filteredRows}
                    paginate={true}
                    perPage={10}
                    searchable={false}
                    emptyTitle="Tidak ada data alumni"
                    emptyDescription="Belum ada data mahasiswa dengan status lulus atau hasil pencarian tidak ditemukan."
                />
            </div>
        </AdminLayout>
    );
}
