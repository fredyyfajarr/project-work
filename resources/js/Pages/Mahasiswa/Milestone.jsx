import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';
import { confirmAction } from '../../lib/confirm';

export default function Milestone({ mahasiswa = {}, milestones = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(milestones) ? milestones : [];

    const form = useForm({
        jenis: 'sempro',
        tanggal_daftar: new Date().toISOString().substring(0, 10),
        tanggal_pelaksanaan: '',
        catatan: '',
        berkas_bukti: null,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/mahasiswa/milestone', {
            forceFormData: true,
            onSuccess: () => form.reset('catatan', 'berkas_bukti', 'tanggal_pelaksanaan'),
        });
    };

    const hapus = (id) => {
        confirmAction({
            title: 'Hapus Tahapan',
            message: 'Apakah Anda yakin ingin membatalkan atau menghapus pengajuan tahapan ini?',
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/mahasiswa/milestone/${id}`),
        });
    };

    const jenisLabels = {
        sempro: 'Seminar Proposal (Sempro)',
        sidang_skripsi: 'Sidang Skripsi / Tugas Akhir',
        wisuda: 'Pendaftaran Wisuda',
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15';

    return (
        <AdminLayout title="Milestone Akademik (Sempro, Sidang, Wisuda)">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Form Pendaftaran Milestone */}
                <div className="lg:col-span-1">
                    <form onSubmit={submit} className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5 mb-4">
                            <i className="bi bi-mortarboard-fill text-[#2196f3] text-lg" />
                            <div>
                                <h3 className="font-bold text-slate-800">Ajukan Tahapan Akademik</h3>
                                <p className="text-xs text-slate-500">Daftarkan Sempro, Sidang, atau Wisuda ke LLD.</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Jenis Tahapan <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={form.data.jenis}
                                    onChange={(e) => form.setData('jenis', e.target.value)}
                                    required
                                    className={inputClass}
                                >
                                    <option value="sempro">Seminar Proposal (Sempro)</option>
                                    <option value="sidang_skripsi">Sidang Skripsi</option>
                                    <option value="wisuda">Wisuda</option>
                                </select>
                                {form.errors.jenis && <p className="mt-1 text-xs text-rose-500">{form.errors.jenis}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Daftar</label>
                                <input
                                    type="date"
                                    value={form.data.tanggal_daftar}
                                    onChange={(e) => form.setData('tanggal_daftar', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Estimasi / Tanggal Pelaksanaan
                                </label>
                                <input
                                    type="date"
                                    value={form.data.tanggal_pelaksanaan}
                                    onChange={(e) => form.setData('tanggal_pelaksanaan', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Upload Bukti / Berkas Pendukung
                                </label>
                                <p className="text-[11px] text-slate-500 mb-1">
                                    Form persetujuan pembimbing, bukti bayar, atau berkas pendukung (PDF/JPG/PNG maks 5MB).
                                </p>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => form.setData('berkas_bukti', e.target.files[0])}
                                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2196f3] hover:file:bg-blue-100"
                                />
                                {form.errors.berkas_bukti && <p className="mt-1 text-xs text-rose-500">{form.errors.berkas_bukti}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Judul / Catatan Tambahan</label>
                                <textarea
                                    value={form.data.catatan}
                                    onChange={(e) => form.setData('catatan', e.target.value)}
                                    rows="3"
                                    placeholder="Judul skripsi / proposal atau catatan untuk LLD"
                                    className={inputClass}
                                />
                                {form.errors.catatan && <p className="mt-1 text-xs text-rose-500">{form.errors.catatan}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2196f3] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                            >
                                <i className="bi bi-send-fill" />
                                <span>{form.processing ? 'Mengirim...' : 'Kirim Pendaftaran'}</span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* Riwayat Pendaftaran Milestone */}
                <div className="lg:col-span-2">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
                            <div>
                                <h3 className="font-bold text-slate-800">Riwayat Tahapan Akademik Anda</h3>
                                <p className="text-xs text-slate-500">Status verifikasi dan pendampingan dari Lembaga Layanan Disabilitas.</p>
                            </div>
                            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2196f3]">
                                {rows.length} Pengajuan
                            </span>
                        </div>

                        <DataTable
                            perPage={10}
                            data={rows}
                            searchable={rows.length > 3}
                            placeholder="Cari tahapan / judul..."
                            columns={[
                                {
                                    label: 'Tahapan & Catatan',
                                    render: (it) => (
                                        <div>
                                            <div className="font-bold text-slate-800 text-sm">
                                                {jenisLabels[it?.jenis] || it?.jenis}
                                            </div>
                                            {it?.catatan && (
                                                <div className="text-xs text-slate-600 mt-0.5 line-clamp-2">
                                                    {it.catatan}
                                                </div>
                                            )}
                                            {it?.catatan_admin && (
                                                <div className="mt-1.5 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900 border border-amber-200">
                                                    <strong>Catatan LLD:</strong> {it.catatan_admin}
                                                </div>
                                            )}
                                            <div className="text-[11px] text-slate-400 mt-1">
                                                Daftar: {it?.tanggal_daftar || '-'} • Pelaksanaan: {it?.tanggal_pelaksanaan || '-'}
                                            </div>
                                        </div>
                                    ),
                                },
                                {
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
                                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2196f3] hover:bg-blue-100"
                                                >
                                                    <i className="bi bi-file-earmark-pdf" /> Berkas
                                                </a>
                                            )}
                                            <button
                                                onClick={() => hapus(it?.id)}
                                                title="Hapus Pengajuan"
                                                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
                                            >
                                                <i className="bi bi-trash text-base" />
                                            </button>
                                        </div>
                                    ),
                                },
                            ]}
                            emptyTitle="Belum ada pendaftaran tahapan akademik (Sempro, Sidang, Wisuda)"
                        />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
