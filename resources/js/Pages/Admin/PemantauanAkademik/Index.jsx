import { useMemo, useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Modal from '../../../Components/Modal';

const STAGE_BADGES = {
    sudah: { bg: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: 'bi-check-circle-fill text-emerald-600' },
    proses: { bg: 'bg-amber-50 text-amber-800 border-amber-200', icon: 'bi-clock-history text-amber-600' },
    belum: { bg: 'bg-rose-50 text-rose-700 border-rose-200', icon: 'bi-x-circle-fill text-rose-500' },
};

export default function Index({
    students = [],
    rekap = {},
    rekapProdi = [],
    rekapAngkatan = [],
    prodiList = [],
    angkatanList = [],
    pendingMilestoneCount = 0,
}) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const allRows = Array.isArray(students) ? students : [];

    const [activeTab, setActiveTab] = useState('monitoring'); // 'monitoring' | 'rekap'
    const [search, setSearch] = useState('');
    const [filterProdi, setFilterProdi] = useState('');
    const [filterAngkatan, setFilterAngkatan] = useState('');
    const [filterSempro, setFilterSempro] = useState('');
    const [filterTa, setFilterTa] = useState('');
    const [onlyAkhirBelumSempro, setOnlyAkhirBelumSempro] = useState(false);

    const [editModal, setEditModal] = useState(null); // { row, jenis }
    const form = useForm({
        jenis: 'sempro',
        status: 'selesai',
        tanggal_pelaksanaan: '',
        catatan_admin: '',
    });

    const filteredRows = useMemo(() => {
        return allRows.filter((r) => {
            if (filterProdi && r.jurusan !== filterProdi) return false;
            if (filterAngkatan && r.angkatan !== filterAngkatan) return false;
            if (filterSempro && r.semproStatus !== filterSempro) return false;
            if (filterTa && r.taStatus !== filterTa) return false;
            if (onlyAkhirBelumSempro && !r.isTingkatAkhirBelumSempro) return false;
            if (search.trim()) {
                const needle = search.trim().toLowerCase();
                if (
                    !String(r.nama || '').toLowerCase().includes(needle) &&
                    !String(r.nim || '').toLowerCase().includes(needle) &&
                    !String(r.jurusan || '').toLowerCase().includes(needle)
                ) {
                    return false;
                }
            }
            return true;
        });
    }, [allRows, search, filterProdi, filterAngkatan, filterSempro, filterTa, onlyAkhirBelumSempro]);

    const resetFilter = () => {
        setSearch('');
        setFilterProdi('');
        setFilterAngkatan('');
        setFilterSempro('');
        setFilterTa('');
        setOnlyAkhirBelumSempro(false);
    };

    const applyKpiFilter = (preset) => {
        resetFilter();
        setActiveTab('monitoring');
        if (preset === 'sudah_sempro') setFilterSempro('sudah');
        if (preset === 'belum_sempro') setFilterSempro('belum');
        if (preset === 'sudah_ta') setFilterTa('sudah');
        if (preset === 'belum_ta') setFilterTa('belum');
        if (preset === 'akhir_belum') setOnlyAkhirBelumSempro(true);
    };

    const openQuickEdit = (row, jenis) => {
        const isSempro = jenis === 'sempro';
        const curStatus = isSempro ? row.semproStatus : row.taStatus;
        setEditModal({ row, jenis });
        form.setData({
            jenis,
            status: curStatus === 'sudah' ? 'selesai' : curStatus === 'proses' ? 'diproses' : 'selesai',
            tanggal_pelaksanaan: (isSempro ? row.semproTanggal : row.taTanggal) || new Date().toISOString().substring(0, 10),
            catatan_admin: (isSempro ? row.semproCatatan : row.taCatatan) || '',
        });
    };

    const submitQuickEdit = (e) => {
        e.preventDefault();
        if (!editModal) return;
        form.post(`/admin/pemantauan-akademik/${editModal.row.idMahasiswa}/progres`, {
            preserveScroll: true,
            onSuccess: () => setEditModal(null),
        });
    };

    const total = Math.max(1, rekap.totalMahasiswa || 0);
    const pctSempro = Math.round(((rekap.sudahSempro || 0) / total) * 100);
    const pctTa = Math.round(((rekap.sudahTa || 0) / total) * 100);
    const pctWisuda = Math.round(((rekap.sudahWisuda || 0) / total) * 100);

    return (
        <AdminLayout title="Pemantauan Progres Akademik">
            <PageHeader
                title="Pemantauan Progres Akademik (Sempro & Tugas Akhir)"
                subtitle="Rekapitulasi dan pemantauan mahasiswa yang sudah atau belum melaksanakan Seminar Proposal serta Sidang Tugas Akhir."
                actions={[
                    {
                        label: `Antrean Verifikasi (${pendingMilestoneCount})`,
                        icon: 'bi-check2-square',
                        href: '/admin/milestone',
                        variant: 'secondary',
                    },
                    {
                        label: 'Export Rekap CSV',
                        icon: 'bi-download',
                        href: '/admin/pemantauan-akademik/export',
                        external: true,
                        variant: 'primary',
                    },
                ]}
            />

            {/* KPI Interaktif (Klik Kartu untuk Filter Langsung) */}
            <div className="grid gap-3 grid-cols-2 md:grid-cols-3 xl:grid-cols-6 mb-6">
                {[
                    { key: 'all', label: 'Total Mahasiswa', val: rekap.totalMahasiswa || 0, sub: 'Semua status aktif/lulus', icon: 'bi-people-fill', color: 'text-slate-700 bg-slate-100', active: !filterSempro && !filterTa && !onlyAkhirBelumSempro },
                    { key: 'sudah_sempro', label: 'Sudah Sempro', val: rekap.sudahSempro || 0, sub: `${pctSempro}% dari total`, icon: 'bi-check-circle-fill', color: 'text-emerald-700 bg-emerald-50', active: filterSempro === 'sudah' },
                    { key: 'belum_sempro', label: 'Belum Sempro', val: rekap.belumSempro || 0, sub: `${rekap.prosesSempro || 0} sedang proses`, icon: 'bi-hourglass-split', color: 'text-rose-700 bg-rose-50', active: filterSempro === 'belum' },
                    { key: 'sudah_ta', label: 'Sudah Tugas Akhir', val: rekap.sudahTa || 0, sub: `${pctTa}% dari total`, icon: 'bi-mortarboard-fill', color: 'text-blue-700 bg-blue-50', active: filterTa === 'sudah' },
                    { key: 'belum_ta', label: 'Belum Tugas Akhir', val: rekap.belumTa || 0, sub: `${rekap.prosesTa || 0} sedang proses`, icon: 'bi-journal-x', color: 'text-amber-700 bg-amber-50', active: filterTa === 'belum' },
                    { key: 'akhir_belum', label: 'Smt ≥ 7 Belum Sempro', val: rekap.tingkatAkhirBelumSempro || 0, sub: 'Prioritas pendampingan', icon: 'bi-exclamation-triangle-fill', color: 'text-purple-700 bg-purple-50', active: onlyAkhirBelumSempro },
                ].map((c) => (
                    <button
                        key={c.key}
                        type="button"
                        onClick={() => applyKpiFilter(c.key)}
                        className={`text-left rounded-2xl border p-3.5 bg-white shadow-xs transition cursor-pointer hover:shadow-md ${
                            c.active ? 'border-[#2196f3] ring-2 ring-[#2196f3]/20' : 'border-slate-200/80'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">{c.label}</span>
                            <span className={`flex h-8 w-8 items-center justify-center rounded-xl text-sm ${c.color}`}>
                                <i className={`bi ${c.icon}`} />
                            </span>
                        </div>
                        <div className="mt-1 text-2xl font-black text-slate-800">{c.val}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{c.sub}</div>
                    </button>
                ))}
            </div>

            {/* Visual Progress Funnel Interaktif */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs mb-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                        <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                            <i className="bi bi-funnel-fill text-[#2196f3]" />
                            Peta Progres Kelulusan Mahasiswa Disabilitas
                        </h3>
                        <p className="text-xs text-slate-500">Klik tahapan atau beralih ke tab Rekapitulasi per Program Studi untuk detail.</p>
                    </div>
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                        <button
                            type="button"
                            onClick={() => setActiveTab('monitoring')}
                            className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${activeTab === 'monitoring' ? 'bg-white text-[#1976d2] shadow-xs' : 'text-slate-600'}`}
                        >
                            Daftar Mahasiswa ({filteredRows.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('rekap')}
                            className={`px-3.5 py-1.5 rounded-lg transition cursor-pointer ${activeTab === 'rekap' ? 'bg-white text-[#1976d2] shadow-xs' : 'text-slate-600'}`}
                        >
                            Rekap per Prodi &amp; Angkatan
                        </button>
                    </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {[
                        { label: '1. Seminar Proposal (Sempro)', count: rekap.sudahSempro || 0, pct: pctSempro, bar: 'bg-emerald-500', text: 'text-emerald-700', preset: 'sudah_sempro' },
                        { label: '2. Sidang Tugas Akhir / Skripsi', count: rekap.sudahTa || 0, pct: pctTa, bar: 'bg-[#2196f3]', text: 'text-[#1976d2]', preset: 'sudah_ta' },
                        { label: '3. Wisuda / Lulus', count: rekap.sudahWisuda || 0, pct: pctWisuda, bar: 'bg-purple-500', text: 'text-purple-700', preset: 'all' },
                    ].map((stage) => (
                        <div
                            key={stage.label}
                            onClick={() => applyKpiFilter(stage.preset)}
                            className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 hover:border-blue-200 transition cursor-pointer"
                        >
                            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                                <span className="text-slate-700">{stage.label}</span>
                                <span className={stage.text}>{stage.count}/{rekap.totalMahasiswa || 0} ({stage.pct}%)</span>
                            </div>
                            <div className="h-2.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                                <div className={`h-full rounded-full transition-all duration-500 ${stage.bar}`} style={{ width: `${stage.pct}%` }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {activeTab === 'monitoring' ? (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
                    {/* Bar Filter */}
                    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
                        <div className="lg:col-span-2 relative">
                            <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari nama, NIM, atau prodi..."
                                className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-3 text-xs outline-none focus:border-[#2196f3]"
                            />
                        </div>
                        <select value={filterProdi} onChange={(e) => setFilterProdi(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
                            <option value="">Semua Program Studi</option>
                            {prodiList.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                        <select value={filterAngkatan} onChange={(e) => setFilterAngkatan(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
                            <option value="">Semua Angkatan</option>
                            {angkatanList.map((a) => <option key={a} value={a}>{a}</option>)}
                        </select>
                        <select value={filterSempro} onChange={(e) => setFilterSempro(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
                            <option value="">Semua Status Sempro</option>
                            <option value="sudah">Sudah Sempro</option>
                            <option value="proses">Proses / Terdaftar</option>
                            <option value="belum">Belum Sempro</option>
                        </select>
                        <div className="flex gap-1.5">
                            <select value={filterTa} onChange={(e) => setFilterTa(e.target.value)} className="flex-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs">
                                <option value="">Semua Status TA</option>
                                <option value="sudah">Sudah TA</option>
                                <option value="proses">Proses TA</option>
                                <option value="belum">Belum TA</option>
                            </select>
                            {(search || filterProdi || filterAngkatan || filterSempro || filterTa || onlyAkhirBelumSempro) && (
                                <button type="button" onClick={resetFilter} className="rounded-xl bg-slate-100 px-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer" title="Reset Filter">
                                    <i className="bi bi-arrow-counterclockwise" />
                                </button>
                            )}
                        </div>
                    </div>

                    <DataTable
                        data={filteredRows}
                        paginate={true}
                        perPage={15}
                        columns={[
                            {
                                key: 'nama',
                                label: 'Mahasiswa & Studi',
                                render: (r) => (
                                    <div>
                                        <Link href={`/admin/mahasiswa/${r.idMahasiswa}`} className="font-bold text-slate-800 hover:text-[#1976d2] hover:underline">
                                            {r.nama}
                                        </Link>
                                        <div className="text-xs text-slate-500">
                                            NIM: <span className="font-mono font-semibold">{r.nim}</span> • {r.jurusan || '-'}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[10px]">
                                            <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600">{r.angkatan || '-'}</span>
                                            {r.semester && <span className="rounded bg-blue-50 px-1.5 py-0.5 font-bold text-blue-700">Smt {r.semester}</span>}
                                            {r.ipk !== null && <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">IPK {Number(r.ipk).toFixed(2)}</span>}
                                            {r.isTingkatAkhirBelumSempro && (
                                                <span className="rounded bg-purple-100 px-1.5 py-0.5 font-bold text-purple-800">Prioritas Bimbingan</span>
                                            )}
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'semproStatus',
                                label: 'Seminar Proposal (Sempro)',
                                render: (r) => {
                                    const st = STAGE_BADGES[r.semproStatus] || STAGE_BADGES.belum;
                                    return (
                                        <div className="space-y-1">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${st.bg}`}>
                                                <i className={`bi ${st.icon}`} />
                                                <span>{r.semproLabel}</span>
                                            </span>
                                            {r.semproTanggal && (
                                                <div className="text-[11px] text-slate-500">Tgl: {new Date(r.semproTanggal).toLocaleDateString('id-ID')}</div>
                                            )}
                                            {r.semproBerkas && (
                                                <a href={`/file/privat/milestone/${r.semproId}`} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-blue-600 hover:underline block">
                                                    <i className="bi bi-paperclip" /> Lihat Bukti Sempro
                                                </a>
                                            )}
                                        </div>
                                    );
                                },
                            },
                            {
                                key: 'taStatus',
                                label: 'Tugas Akhir / Sidang',
                                render: (r) => {
                                    const st = STAGE_BADGES[r.taStatus] || STAGE_BADGES.belum;
                                    return (
                                        <div className="space-y-1">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${st.bg}`}>
                                                <i className={`bi ${st.icon}`} />
                                                <span>{r.taLabel}</span>
                                            </span>
                                            {r.taTanggal && (
                                                <div className="text-[11px] text-slate-500">Tgl: {new Date(r.taTanggal).toLocaleDateString('id-ID')}</div>
                                            )}
                                            {r.taBerkas && (
                                                <a href={`/file/privat/milestone/${r.taId}`} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-blue-600 hover:underline block">
                                                    <i className="bi bi-paperclip" /> Lihat Bukti Sidang
                                                </a>
                                            )}
                                        </div>
                                    );
                                },
                            },
                            ...(isAdmin
                                ? [
                                      {
                                          label: 'Aksi Cepat Admin',
                                          className: 'text-right',
                                          render: (r) => (
                                              <div className="flex items-center justify-end gap-1.5 flex-wrap">
                                                  <button
                                                      type="button"
                                                      onClick={() => openQuickEdit(r, 'sempro')}
                                                      className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                                                  >
                                                      Update Sempro
                                                  </button>
                                                  <button
                                                      type="button"
                                                      onClick={() => openQuickEdit(r, 'sidang_skripsi')}
                                                      className="rounded-lg bg-blue-50 border border-blue-200 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                                                  >
                                                      Update TA
                                                  </button>
                                              </div>
                                          ),
                                      },
                                  ]
                                : []),
                        ]}
                        emptyTitle="Tidak ada data mahasiswa sesuai filter progres"
                    />
                </div>
            ) : (
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Rekap per Program Studi */}
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                            <i className="bi bi-building text-[#2196f3]" />
                            Rekapitulasi Progres per Program Studi
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 text-left text-[11px] uppercase text-slate-500">
                                        <th className="py-2 pr-3">Program Studi</th>
                                        <th className="py-2 px-2 text-center">Mhs</th>
                                        <th className="py-2 px-2 text-center text-emerald-700">Sudah Sempro</th>
                                        <th className="py-2 px-2 text-center text-rose-600">Belum Sempro</th>
                                        <th className="py-2 px-2 text-center text-blue-700">Sudah TA</th>
                                        <th className="py-2 pl-2 text-center text-amber-700">Belum TA</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {rekapProdi.map((p) => (
                                        <tr
                                            key={p.prodi}
                                            onClick={() => {
                                                resetFilter();
                                                setFilterProdi(p.prodi);
                                                setActiveTab('monitoring');
                                            }}
                                            className="hover:bg-blue-50/50 cursor-pointer transition"
                                        >
                                            <td className="py-2.5 pr-3 font-semibold text-slate-800">
                                                <div>{p.prodi}</div>
                                                <div className="mt-1 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
                                                    <div className="bg-emerald-500 h-full" style={{ width: `${p.pctSempro}%` }} title={`Sempro ${p.pctSempro}%`} />
                                                </div>
                                            </td>
                                            <td className="py-2.5 px-2 text-center font-bold">{p.total}</td>
                                            <td className="py-2.5 px-2 text-center font-bold text-emerald-700">{p.sudahSempro}</td>
                                            <td className="py-2.5 px-2 text-center font-semibold text-rose-600">{p.belumSempro}</td>
                                            <td className="py-2.5 px-2 text-center font-bold text-blue-700">{p.sudahTa}</td>
                                            <td className="py-2.5 pl-2 text-center font-semibold text-amber-700">{p.belumTa}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Rekap per Angkatan / TS */}
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <h3 className="text-sm font-bold text-slate-800 mb-3 flex items-center gap-2">
                            <i className="bi bi-calendar-range text-[#2196f3]" />
                            Rekapitulasi Progres per Angkatan (TS)
                        </h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs">
                                <thead>
                                    <tr className="border-b border-slate-200 text-left text-[11px] uppercase text-slate-500">
                                        <th className="py-2 pr-3">Angkatan (TS)</th>
                                        <th className="py-2 px-2 text-center">Total</th>
                                        <th className="py-2 px-2 text-center text-emerald-700">Sudah Sempro</th>
                                        <th className="py-2 px-2 text-center text-rose-600">Belum Sempro</th>
                                        <th className="py-2 px-2 text-center text-blue-700">Sudah TA</th>
                                        <th className="py-2 pl-2 text-center text-amber-700">Belum TA</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {rekapAngkatan.map((a) => (
                                        <tr
                                            key={a.angkatan}
                                            onClick={() => {
                                                resetFilter();
                                                setFilterAngkatan(a.angkatan);
                                                setActiveTab('monitoring');
                                            }}
                                            className="hover:bg-blue-50/50 cursor-pointer transition"
                                        >
                                            <td className="py-2.5 pr-3 font-semibold text-slate-800">{a.angkatan}</td>
                                            <td className="py-2.5 px-2 text-center font-bold">{a.total}</td>
                                            <td className="py-2.5 px-2 text-center font-bold text-emerald-700">{a.sudahSempro}</td>
                                            <td className="py-2.5 px-2 text-center font-semibold text-rose-600">{a.belumSempro}</td>
                                            <td className="py-2.5 px-2 text-center font-bold text-blue-700">{a.sudahTa}</td>
                                            <td className="py-2.5 pl-2 text-center font-semibold text-amber-700">{a.belumTa}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Update Cepat Status Sempro / Tugas Akhir */}
            <Modal
                open={Boolean(editModal)}
                show={Boolean(editModal)}
                onClose={() => setEditModal(null)}
                title={editModal ? `Update ${editModal.jenis === 'sempro' ? 'Seminar Proposal' : 'Tugas Akhir / Sidang'}` : 'Update Progres'}
            >
                {editModal && (
                    <form onSubmit={submitQuickEdit} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs">
                            <div className="font-bold text-slate-800">{editModal.row.nama} ({editModal.row.nim})</div>
                            <div className="text-slate-500 mt-0.5">{editModal.row.jurusan}</div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Status Pelaksanaan</label>
                            <select
                                value={form.data.status}
                                onChange={(e) => form.setData('status', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2196f3]"
                            >
                                <option value="selesai">Sudah Melaksanakan (Selesai)</option>
                                <option value="diproses">Terjadwal / Sedang Diproses</option>
                                <option value="terdaftar">Terdaftar</option>
                                <option value="belum">Belum Melaksanakan</option>
                            </select>
                        </div>

                        {form.data.status !== 'belum' && (
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pelaksanaan</label>
                                <input
                                    type="date"
                                    value={form.data.tanggal_pelaksanaan}
                                    onChange={(e) => form.setData('tanggal_pelaksanaan', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2196f3]"
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Pembimbing / Admin</label>
                            <textarea
                                rows="2"
                                value={form.data.catatan_admin}
                                onChange={(e) => form.setData('catatan_admin', e.target.value)}
                                placeholder="Catatan jadwal, JBI/pendamping, atau keterangan kelulusan tahap..."
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2196f3]"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button type="button" onClick={() => setEditModal(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer">
                                Batal
                            </button>
                            <button type="submit" disabled={form.processing} className="rounded-xl bg-[#2196f3] px-5 py-2 text-xs font-bold text-white hover:bg-[#1976d2] cursor-pointer">
                                {form.processing ? 'Menyimpan...' : 'Simpan Progres'}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </AdminLayout>
    );
}
