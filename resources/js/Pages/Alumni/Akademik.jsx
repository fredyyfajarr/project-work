import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';

export default function Akademik({ mahasiswa = {}, akademik = [], luaran = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(akademik) ? akademik : [];
    const luaranRows = Array.isArray(luaran) ? luaran : [];

    const lastAkademik = rows.length > 0 ? rows[rows.length - 1] : null;
    const ipkAkhir = lastAkademik?.ipk != null ? Number(lastAkademik.ipk).toFixed(2) : '-';

    return (
        <AdminLayout title="Riwayat Akademik Kelulusan">
            <div className="space-y-6">
                {/* Header Card Kelulusan */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4">
                        <div className="flex items-center gap-4 text-center sm:text-left">
                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-3xl text-white shadow-md shadow-blue-500/20">
                                <i className="bi bi-mortarboard-fill" />
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                    <h2 className="text-xl font-bold text-slate-800">{m?.nama || 'Alumni'}</h2>
                                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200">
                                        Lulusan UNPAM
                                    </span>
                                </div>
                                <p className="mt-1 text-xs text-slate-500">
                                    NIM: <span className="font-semibold text-slate-700">{m?.nim || '-'}</span> • {m?.jurusan || '-'} • Angkatan {m?.angkatan || '-'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-blue-50 border border-blue-100 px-4 py-2.5 text-center">
                                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">IPK Kelulusan</div>
                                <div className="text-2xl font-black text-[#2196f3]">{ipkAkhir}</div>
                            </div>
                            <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-2.5 text-center">
                                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Total Semester</div>
                                <div className="text-2xl font-black text-slate-700">{rows.length}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabel Hasil Studi Per Semester */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="border-b border-slate-100 pb-3.5 mb-4">
                        <h3 className="font-bold text-slate-800">Riwayat Capaian Semester (KHS)</h3>
                        <p className="text-xs text-slate-500">Rekapitulasi indeks prestasi semester (IPS) dan kumulatif (IPK) selama masa perkuliahan.</p>
                    </div>

                    <DataTable
                        searchable={false}
                        data={rows}
                        columns={[
                            {
                                key: 'semester',
                                label: 'Semester',
                                render: (r) => <span className="font-bold text-slate-800">Semester {r?.semester ?? '-'}</span>,
                            },
                            {
                                key: 'ips',
                                label: 'Indeks Prestasi Semester (IPS)',
                                render: (r) => (
                                    <span className="font-semibold text-slate-700">
                                        {r?.ips != null ? Number(r.ips).toFixed(2) : '-'}
                                    </span>
                                ),
                            },
                            {
                                key: 'ipk',
                                label: 'Indeks Prestasi Kumulatif (IPK)',
                                render: (r) => (
                                    <span className="font-bold text-[#2196f3]">
                                        {r?.ipk != null ? Number(r.ipk).toFixed(2) : '-'}
                                    </span>
                                ),
                            },
                        ]}
                        emptyTitle="Belum ada rekaman data akademik"
                    />
                </div>

                {/* Prestasi & Luaran Kelulusan */}
                {luaranRows.length > 0 && (
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                        <div className="border-b border-slate-100 pb-3.5 mb-4">
                            <h3 className="font-bold text-slate-800">Rekam Jejak Prestasi & Luaran</h3>
                            <p className="text-xs text-slate-500">Prestasi dan karya yang telah divalidasi oleh LLD selama masa studi.</p>
                        </div>

                        <DataTable
                            searchable={false}
                            data={luaranRows}
                            columns={[
                                {
                                    key: 'judul',
                                    label: 'Prestasi / Karya',
                                    render: (r) => (
                                        <div>
                                            <div className="font-bold text-slate-800 text-xs">{r.judul}</div>
                                            <div className="text-[11px] text-slate-400">
                                                {r.kategori || r.jenisLuaran || 'Prestasi'} • Tingkat: {r.tingkat || '-'}
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    key: 'tahun',
                                    label: 'Tahun',
                                    render: (r) => <span className="text-xs text-slate-600">{r.tahun || '-'}</span>,
                                },
                                {
                                    key: 'status',
                                    label: 'Status',
                                    render: (r) => <Badge status={r.status || 'diterima'} />,
                                },
                            ]}
                            emptyTitle="Tidak ada rekam jejak luaran"
                        />
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
