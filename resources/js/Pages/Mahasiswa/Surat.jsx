import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';
import { confirmAction } from '../../lib/confirm';

export default function Surat({ mahasiswa = {}, suratList = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(suratList) ? suratList : [];

    const form = useForm({
        jenis_surat: 'Surat Keterangan Aktif Mahasiswa Disabilitas',
        keperluan: '',
        file_lampiran: null,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/mahasiswa/surat', {
            forceFormData: true,
            onSuccess: () => form.reset('keperluan', 'file_lampiran'),
        });
    };

    const hapus = (id) => {
        confirmAction({
            title: 'Batalkan Permohonan Surat',
            message: 'Apakah Anda yakin ingin membatalkan permohonan surat ini?',
            confirmText: 'Ya, Batalkan',
            type: 'danger',
            onConfirm: () => router.delete(`/mahasiswa/surat/${id}`),
        });
    };

    const jenisOptions = [
        'Surat Keterangan Aktif Mahasiswa Disabilitas',
        'Surat Rekomendasi Beasiswa',
        'Surat Pengantar Sidang / Sempro',
        'Surat Keterangan Pendampingan Khusus',
        'Surat Izin Perkuliahan / Dispensasi',
        'Surat Keterangan Lainnya',
    ];

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15';

    return (
        <AdminLayout title="Permohonan Surat ke LLD">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Form Permohonan Surat */}
                <div className="lg:col-span-1">
                    <form onSubmit={submit} className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5 mb-4">
                            <i className="bi bi-envelope-paper-fill text-[#2196f3] text-lg" />
                            <div>
                                <h3 className="font-bold text-slate-800">Ajukan Surat Resmi</h3>
                                <p className="text-xs text-slate-500">Minta surat keterangan atau rekomendasi dari LLD.</p>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Jenis Surat <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={form.data.jenis_surat}
                                    onChange={(e) => form.setData('jenis_surat', e.target.value)}
                                    required
                                    className={inputClass}
                                >
                                    {jenisOptions.map((opt) => (
                                        <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                </select>
                                {form.errors.jenis_surat && <p className="mt-1 text-xs text-rose-500">{form.errors.jenis_surat}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Keperluan Surat <span className="text-rose-500">*</span>
                                </label>
                                <textarea
                                    value={form.data.keperluan}
                                    onChange={(e) => form.setData('keperluan', e.target.value)}
                                    required
                                    rows="3"
                                    placeholder="Jelaskan keperluan Anda (misal: Syarat pencairan beasiswa semester ganjil)"
                                    className={inputClass}
                                />
                                {form.errors.keperluan && <p className="mt-1 text-xs text-rose-500">{form.errors.keperluan}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Berkas Lampiran Pendukung (Opsional)
                                </label>
                                <p className="text-[11px] text-slate-500 mb-1">
                                    Format PDF, JPG, PNG (maksimal 5MB).
                                </p>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => form.setData('file_lampiran', e.target.files[0])}
                                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2196f3] hover:file:bg-blue-100"
                                />
                                {form.errors.file_lampiran && <p className="mt-1 text-xs text-rose-500">{form.errors.file_lampiran}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2196f3] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                            >
                                <i className="bi bi-send-fill" />
                                <span>{form.processing ? 'Mengirim...' : 'Kirim Permohonan'}</span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* Riwayat Permohonan Surat */}
                <div className="lg:col-span-2">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
                            <div>
                                <h3 className="font-bold text-slate-800">Riwayat Permohonan Surat</h3>
                                <p className="text-xs text-slate-500">Pantau proses pembuatan surat dan unduh surat yang sudah diterbitkan.</p>
                            </div>
                            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2196f3]">
                                {rows.length} Permohonan
                            </span>
                        </div>

                        <DataTable
                            perPage={10}
                            data={rows}
                            searchable={false}
                            columns={[
                                {
                                    label: 'Jenis & Keperluan',
                                    render: (it) => (
                                        <div>
                                            <div className="font-bold text-slate-800 text-sm">
                                                {it?.jenis_surat}
                                            </div>
                                            <div className="text-xs text-slate-600 mt-0.5">
                                                {it?.keperluan}
                                            </div>
                                            {it?.catatan_admin && (
                                                <div className="mt-1.5 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900 border border-amber-200">
                                                    <strong>Catatan LLD:</strong> {it.catatan_admin}
                                                </div>
                                            )}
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
                                    label: 'Hasil & Aksi',
                                    className: 'text-right',
                                    render: (it) => (
                                        <div className="flex items-center justify-end gap-2">
                                            {it?.file_surat_jadi ? (
                                                <a
                                                    href={`/storage/${it.file_surat_jadi}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs"
                                                >
                                                    <i className="bi bi-download" /> Unduh Surat
                                                </a>
                                            ) : (
                                                <span className="text-xs text-slate-400 italic">Sedang Diproses</span>
                                            )}
                                            {it?.status === 'diajukan' && (
                                                <button
                                                    onClick={() => hapus(it?.id)}
                                                    title="Batalkan Permohonan"
                                                    className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
                                                >
                                                    <i className="bi bi-x-circle text-base" />
                                                </button>
                                            )}
                                        </div>
                                    ),
                                },
                            ]}
                            emptyTitle="Belum ada permohonan surat yang diajukan ke LLD"
                        />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
