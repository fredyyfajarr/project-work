import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import Modal from '../../../Components/Modal';

export default function Index({ permohonan = {}, filters = {}, stats = {} }) {
    const data = permohonan?.data || [];
    const [selected, setSelected] = useState(null);

    const form = useForm({
        status: 'diproses',
        catatan_admin: '',
        file_surat_jadi: null,
    });

    const openModal = (item) => {
        setSelected(item);
        form.setData({
            status: item.status || 'diproses',
            catatan_admin: item.catatan_admin || '',
            file_surat_jadi: null,
        });
    };

    const submitStatus = (e) => {
        e.preventDefault();
        if (!selected) return;
        form.post(`/admin/permohonan-surat/${selected.id}/status`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => setSelected(null),
        });
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15';

    return (
        <AdminLayout title="Kelola Permohonan Surat Mahasiswa">
            <PageHeader
                title="Kelola Permohonan Surat Mahasiswa"
                subtitle="Daftar pengajuan surat keterangan dan rekomendasi dari mahasiswa disabilitas ke LLD."
            />

            {/* Metrik Statistik */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-6">
                {[
                    { label: 'Total Permohonan', val: stats.total || 0, icon: 'bi-envelope-paper', color: 'text-blue-600 bg-blue-50' },
                    { label: 'Menunggu (Diajukan)', val: stats.diajukan || 0, icon: 'bi-clock-history', color: 'text-amber-600 bg-amber-50' },
                    { label: 'Sedang Diproses', val: stats.diproses || 0, icon: 'bi-gear-wide-connected', color: 'text-indigo-600 bg-indigo-50' },
                    { label: 'Selesai Terbit', val: stats.selesai || 0, icon: 'bi-check-circle-fill', color: 'text-emerald-600 bg-emerald-50' },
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

            {/* Tabel Data Permohonan */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <DataTable
                    data={data}
                    searchable={true}
                    searchPlaceholder="Cari surat, mahasiswa, atau NIM..."
                    searchValue={filters.search || ''}
                    onSearch={(q) => router.get('/admin/permohonan-surat', { ...filters, search: q }, { preserveState: true })}
                    pagination={permohonan}
                    columns={[
                        {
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
                            label: 'Jenis & Keperluan Surat',
                            render: (it) => (
                                <div>
                                    <div className="font-bold text-slate-800 text-sm">{it?.jenis_surat}</div>
                                    <div className="text-xs text-slate-600 mt-1 line-clamp-2 max-w-xs">{it?.keperluan}</div>
                                    <div className="text-[11px] text-slate-400 mt-1">
                                        Diajukan: {it?.created_at ? new Date(it.created_at).toLocaleDateString('id-ID') : '-'}
                                    </div>
                                </div>
                            ),
                        },
                        {
                            label: 'Status',
                            render: (it) => <Badge status={it?.status || 'diajukan'} />,
                        },
                        {
                            label: 'Berkas & Aksi',
                            className: 'text-right',
                            render: (it) => (
                                <div className="flex items-center justify-end gap-2">
                                    {it?.file_lampiran && (
                                        <a
                                            href={`/storage/${it.file_lampiran}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Lampiran Mahasiswa"
                                            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                                        >
                                            <i className="bi bi-paperclip" /> Lampiran
                                        </a>
                                    )}
                                    {it?.file_surat_jadi && (
                                        <a
                                            href={`/storage/${it.file_surat_jadi}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title="Surat Terbit"
                                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                        >
                                            <i className="bi bi-file-earmark-check" /> Surat Jadi
                                        </a>
                                    )}
                                    <button
                                        onClick={() => openModal(it)}
                                        className="inline-flex items-center gap-1 rounded-xl bg-slate-800 hover:bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition shadow-xs cursor-pointer"
                                    >
                                        <i className="bi bi-pencil-square" /> Proses
                                    </button>
                                </div>
                            ),
                        },
                    ]}
                    emptyTitle="Belum ada permohonan surat masuk"
                />
            </div>

            {/* Modal Proses Surat */}
            {selected && (
                <Modal show={true} onClose={() => setSelected(null)} title="Proses Permohonan Surat">
                    <form onSubmit={submitStatus} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs">
                            <div className="font-bold text-slate-800">{selected?.mahasiswa?.nama} ({selected?.mahasiswa?.nim})</div>
                            <div className="text-slate-600 mt-1">Jenis: <strong>{selected?.jenis_surat}</strong></div>
                            <div className="text-slate-500 mt-0.5">Keperluan: {selected?.keperluan}</div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Status Permohonan</label>
                            <select
                                value={form.data.status}
                                onChange={(e) => form.setData('status', e.target.value)}
                                className={inputClass}
                            >
                                <option value="diajukan">Diajukan</option>
                                <option value="diproses">Diproses (Sedang Dibuatkan)</option>
                                <option value="selesai">Selesai (Surat Siap Diunduh)</option>
                                <option value="ditolak">Ditolak</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Unggah File Surat Jadi (PDF / Scan Resmi)
                            </label>
                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => form.setData('file_surat_jadi', e.target.files[0])}
                                className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2196f3] hover:file:bg-blue-100"
                            />
                            {form.errors.file_surat_jadi && <p className="mt-1 text-xs text-rose-500">{form.errors.file_surat_jadi}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Admin / No. Surat</label>
                            <textarea
                                value={form.data.catatan_admin}
                                onChange={(e) => form.setData('catatan_admin', e.target.value)}
                                rows="3"
                                placeholder="Nomor surat resmi, keterangan pengambilan, atau alasan penolakan"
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
