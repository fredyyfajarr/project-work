import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';

export default function Surat({ mahasiswa = {}, suratList = [], templates = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(suratList) ? suratList : [];
    const templateList = Array.isArray(templates) ? templates : [];

    const defaultJenis = templateList[0]?.nama_template || 'Surat Keterangan Lulus LLD (Disabilitas)';

    const form = useForm({
        jenis_surat: defaultJenis,
        keperluan: '',
        file_lampiran: null,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/alumni/surat', {
            forceFormData: true,
            onSuccess: () => form.reset('keperluan', 'file_lampiran'),
        });
    };

    const jenisOptions = templateList.length > 0
        ? templateList.map((t) => t.nama_template)
        : [
              'Surat Keterangan Lulus LLD (Disabilitas)',
              'Surat Rekomendasi Kerja Inklusif / Karier',
              'Permohonan Legalisir Dokumen Akademik',
              'Surat Keterangan Pendamping Ijazah (SKPI)',
              'Surat Rekomendasi Studi Lanjut (S2)',
              'Surat Keterangan Alumni Lainnya',
          ];

    const currentTpl = templateList.find((t) => t.nama_template === form.data.jenis_surat);

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15';

    return (
        <AdminLayout title="Permohonan Surat Alumni">
            <div className="grid gap-6 lg:grid-cols-3">
                {/* Form Permohonan Surat */}
                <div className="lg:col-span-1">
                    <form onSubmit={submit} className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5 mb-4">
                            <i className="bi bi-envelope-paper-fill text-[#2196f3] text-lg" />
                            <div>
                                <h3 className="font-bold text-slate-800">Ajukan Surat Alumni</h3>
                                <p className="text-xs text-slate-500">Minta surat resmi atau rekomendasi dari LLD.</p>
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
                                    placeholder="Jelaskan keperluan Anda (misal: Syarat berkas seleksi kerja di instansi BUMN)"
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
                                    className="w-full rounded-xl border border-slate-200 px-2 py-1.5 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2196f3] hover:file:bg-blue-100"
                                />
                                {form.errors.file_lampiran && <p className="mt-1 text-xs text-rose-500">{form.errors.file_lampiran}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={form.processing}
                                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1976d2] px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1565c0] transition disabled:opacity-50 cursor-pointer"
                            >
                                <i className="bi bi-send" />
                                <span>{form.processing ? 'Mengirim...' : 'Kirim Permohonan Surat'}</span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* Tabel Riwayat Permohonan Surat */}
                <div className="lg:col-span-2">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
                            <div>
                                <h3 className="font-bold text-slate-800">Riwayat Pengajuan Surat Anda</h3>
                                <p className="text-xs text-slate-500">Pantau proses pembuatan surat dan unduh berkas yang sudah diterbitkan LLD.</p>
                            </div>
                            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#2196f3]">
                                {rows.length} Permohonan
                            </span>
                        </div>

                        <DataTable
                            searchable={rows.length > 3}
                            placeholder="Cari permohonan surat..."
                            data={rows}
                            columns={[
                                {
                                    key: 'jenis_surat',
                                    label: 'Jenis & Nomor Surat',
                                    render: (s) => (
                                        <div>
                                            <div className="font-bold text-slate-800 text-xs">{s.jenis_surat}</div>
                                            <div className="mt-0.5 text-[11px] text-slate-400">
                                                Diajukan: {s.created_at ? new Date(s.created_at).toLocaleDateString('id-ID') : '-'}
                                            </div>
                                            {s.nomor_surat && (
                                                <div className="mt-1 inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-700">
                                                    <i className="bi bi-hash" /> {s.nomor_surat}
                                                </div>
                                            )}
                                        </div>
                                    ),
                                },
                                {
                                    key: 'keperluan',
                                    label: 'Keperluan',
                                    render: (s) => (
                                        <div className="text-xs text-slate-600 max-w-xs">
                                            {s.keperluan}
                                            {s.file_lampiran && (
                                                <div className="mt-1">
                                                    <a
                                                        href={`/file/privat/surat/${s.id}/lampiran-0`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1565c0] hover:underline"
                                                    >
                                                        <i className="bi bi-paperclip" aria-hidden="true" /> Lampiran Anda
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    ),
                                },
                                {
                                    key: 'status',
                                    label: 'Status',
                                    render: (s) => (
                                        <div>
                                            <Badge status={s.status} />
                                            {s.catatan_admin && (
                                                <p className="mt-1 text-[11px] text-amber-600 bg-amber-50 rounded p-1">
                                                    {s.catatan_admin}
                                                </p>
                                            )}
                                        </div>
                                    ),
                                },
                                {
                                    key: 'unduh',
                                    label: 'Surat Jadi',
                                    render: (s) => (s.file_surat_jadi || s.file_surat_selesai) ? (
                                        <a
                                            href={`/file/privat/surat/${s.id}/${s.file_surat_jadi ? 'jadi' : 'selesai'}?download=1`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition"
                                        >
                                            <i className="bi bi-file-earmark-check-fill" aria-hidden="true" />
                                            Unduh Surat
                                        </a>
                                    ) : (
                                        <span className="text-[11px] text-slate-500 italic">Belum terbit</span>
                                    ),
                                },
                            ]}
                            emptyTitle="Belum ada riwayat permohonan surat"
                        />
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
