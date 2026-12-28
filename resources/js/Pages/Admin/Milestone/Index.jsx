import { useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import Modal from '../../../Components/Modal';

export default function Index({ milestones = [], filters = {}, stats = {} }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const data = Array.isArray(milestones) ? milestones : (Array.isArray(milestones?.data) ? milestones.data : []);
    const [selected, setSelected] = useState(null);

    const form = useForm({
        status: 'diproses',
        tanggal_pelaksanaan: '',
        catatan_admin: '',
    });

    const openModal = (item) => {
        setSelected(item);
        form.setData({
            status: item.status || 'diproses',
            tanggal_pelaksanaan: item.tanggal_pelaksanaan || '',
            catatan_admin: item.catatan_admin || '',
        });
    };

    const submitStatus = (e) => {
        e.preventDefault();
        if (!selected) return;
        form.post(`/admin/milestone/${selected.id}/status`, {
            preserveScroll: true,
            onSuccess: () => setSelected(null),
        });
    };

    const jenisLabels = {
        sempro: 'Seminar Proposal',
        sidang_skripsi: 'Sidang Skripsi',
        wisuda: 'Wisuda',
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15';

    return (
        <AdminLayout title="Monitoring Milestone Mahasiswa">
            <PageHeader
                title="Monitoring Tahapan Akademik Mahasiswa"
                subtitle="Pantau dan verifikasi pengajuan Sempro, Sidang Skripsi, dan Wisuda mahasiswa disabilitas."
            />

            {/* Metrik Statistik */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-6">
                {[
                    { label: 'Total Pengajuan', val: stats.total || 0, icon: 'bi-mortarboard', color: 'text-blue-600 bg-blue-50' },
                    { label: 'Seminar Proposal', val: stats.sempro || 0, icon: 'bi-file-earmark-text', color: 'text-amber-600 bg-amber-50' },
                    { label: 'Sidang Skripsi', val: stats.sidang || 0, icon: 'bi-journal-check', color: 'text-purple-600 bg-purple-50' },
                    { label: 'Wisuda', val: stats.wisuda || 0, icon: 'bi-award', color: 'text-emerald-600 bg-emerald-50' },
                ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs flex items-center gap-3">
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl ${s.color}`}>
                            <i className={`bi ${s.icon}`} />
                        </div>
                        <div>
                            <div className="text-xs font-semibold text-slate-500">{s.label}</div>
                            <div className="text-xl font-black text-slate-800">{s.val}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tabel Monitoring */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <DataTable
                    data={data}
                    searchable={true}
                    searchPlaceholder="Cari nama atau NIM mahasiswa..."
                    paginate={true}
                    perPage={15}
                    columns={[
                        {
                            key: 'mahasiswa.nama',
                            label: 'Mahasiswa',
                            render: (it) => (
                                <div>
                                    <div className="font-bold text-slate-800">{it?.mahasiswa?.nama || '-'}</div>
                                    <div className="text-xs text-slate-500">
                                        NIM: <span className="font-mono font-semibold">{it?.mahasiswa?.nim || '-'}</span> • {it?.mahasiswa?.jurusan || '-'}
                                    </div>
                                    <div className="text-[11px] text-sky-600 font-medium mt-0.5">
                                        {it?.mahasiswa?.disabilitas || it?.mahasiswa?.jenisHambatan || '-'}
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'jenis',
                            label: 'Tahapan & Catatan',
                            render: (it) => (
                                <div>
                                    <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                                        {jenisLabels[it?.jenis] || it?.jenis}
                                    </span>
                                    {it?.catatan && (
                                        <div className="text-xs text-slate-600 mt-1 line-clamp-2 max-w-xs">{it.catatan}</div>
                                    )}
                                    <div className="text-[11px] text-slate-400 mt-0.5">
                                        Daftar: {it?.tanggal_daftar || '-'} • Rencana: {it?.tanggal_pelaksanaan || '-'}
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'status',
                            label: 'Status',
                            render: (it) => <Badge status={it?.status || 'terdaftar'} />,
                        },
                        {
                            label: 'Berkas & Aksi',
                            className: 'text-right',
                            render: (it) => (
                                <div className="flex items-center justify-end gap-2">
                                    {it?.berkas_bukti && (
                                        <a
                                            href={`/file/privat/milestone/${it.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#2196f3] hover:bg-blue-100"
                                        >
                                            <i className="bi bi-file-earmark-pdf" /> Bukti
                                        </a>
                                    )}
                                    {isAdmin && (
                                        <button
                                            onClick={() => openModal(it)}
                                            className="inline-flex items-center gap-1 rounded-xl bg-slate-800 hover:bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition shadow-xs cursor-pointer"
                                        >
                                            <i className="bi bi-pencil-square" aria-hidden="true" /> Verifikasi
                                        </button>
                                    )}
                                </div>
                            ),
                        },
                    ]}
                    emptyTitle="Belum ada data milestone akademik"
                />
            </div>

            {/* Modal Update Status */}
            {selected && (
                <Modal show={true} onClose={() => setSelected(null)} title="Verifikasi Tahapan Akademik">
                    <form onSubmit={submitStatus} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs">
                            <div className="font-bold text-slate-800">{selected?.mahasiswa?.nama} ({selected?.mahasiswa?.nim})</div>
                            <div className="text-slate-500 mt-0.5">Tahapan: <strong>{jenisLabels[selected?.jenis] || selected?.jenis}</strong></div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Status Verifikasi</label>
                            <select
                                value={form.data.status}
                                onChange={(e) => form.setData('status', e.target.value)}
                                className={inputClass}
                            >
                                <option value="terdaftar">Terdaftar</option>
                                <option value="diproses">Diproses / Dijadwalkan</option>
                                <option value="selesai">Selesai (Lulus Tahapan)</option>
                                <option value="ditolak">Ditolak / Perlu Revisi</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Pelaksanaan Resmi</label>
                            <input
                                type="date"
                                value={form.data.tanggal_pelaksanaan}
                                onChange={(e) => form.setData('tanggal_pelaksanaan', e.target.value)}
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Admin / Rekomendasi</label>
                            <textarea
                                value={form.data.catatan_admin}
                                onChange={(e) => form.setData('catatan_admin', e.target.value)}
                                rows="3"
                                placeholder="Masukkan catatan hasil verifikasi, ruangan, atau pendampingan"
                                className={inputClass}
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setSelected(null)}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-xl bg-[#2196f3] px-5 py-2 text-xs font-bold text-white hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </AdminLayout>
    );
}
