import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';
import VoiceInputButton, { appendSpeechText } from '../../Components/VoiceInputButton';
import TextToSpeechButton from '../../Components/TextToSpeechButton';
import { confirmAction } from '../../lib/confirm';

export default function Surat({ mahasiswa = {}, suratList = [], templates = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(suratList) ? suratList : [];
    const templateList = Array.isArray(templates) ? templates : [];

    const defaultJenis = templateList[0]?.nama_template || 'Surat Keterangan Aktif Mahasiswa Disabilitas';

    const form = useForm({
        jenis_surat: defaultJenis,
        keperluan: '',
        files_lampiran: [],
    });

    const [selectedFiles, setSelectedFiles] = useState([]);

    const handleFileChange = (e) => {
        const picked = Array.from(e.target.files || []);
        if (picked.length === 0) return;

        // Gabungkan atau batasi maks 5 file
        const merged = [...selectedFiles, ...picked].slice(0, 5);
        setSelectedFiles(merged);
        form.setData('files_lampiran', merged);
        // Reset input value so re-selecting same file works
        e.target.value = '';
    };

    const removeFile = (index) => {
        const next = selectedFiles.filter((_, i) => i !== index);
        setSelectedFiles(next);
        form.setData('files_lampiran', next);
    };

    const formatFileSize = (bytes) => {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
    };

    const submit = (e) => {
        e.preventDefault();
        form.post('/mahasiswa/surat', {
            forceFormData: true,
            onSuccess: () => {
                form.reset('keperluan', 'files_lampiran');
                setSelectedFiles([]);
            },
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

    const jenisOptions = templateList.length > 0
        ? templateList.map((t) => t.nama_template)
        : [
              'Surat Keterangan Aktif Mahasiswa Disabilitas',
              'Surat Rekomendasi Beasiswa',
              'Surat Pengantar Sidang / Sempro',
              'Surat Keterangan Pendampingan Khusus',
              'Surat Izin Perkuliahan / Dispensasi',
              'Surat Keterangan Lainnya',
          ];

    const currentTpl = templateList.find((t) => t.nama_template === form.data.jenis_surat);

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
                                {currentTpl?.syarat_lampiran && (
                                    <div className="mt-1.5 p-2 rounded-lg bg-sky-50 border border-sky-100 text-[11px] text-sky-800 flex items-start gap-1.5">
                                        <i className="bi bi-info-circle-fill text-sky-600 mt-0.5 shrink-0" />
                                        <span>Persyaratan berkas: <strong>{currentTpl.syarat_lampiran}</strong></span>
                                    </div>
                                )}
                                {form.errors.jenis_surat && <p className="mt-1 text-xs text-rose-500">{form.errors.jenis_surat}</p>}
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1.5">
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Keperluan Surat <span className="text-rose-500">*</span>
                                    </label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                keperluan: appendSpeechText(prev.keperluan, text),
                                            }));
                                        }}
                                        title="Bicara untuk mengisi keperluan surat"
                                    />
                                </div>

                                {/* Quick Chips Keperluan Inklusif */}
                                <div className="mb-2">
                                    <span className="text-[10px] text-slate-400 font-medium block mb-1">Pilihan Cepat (Tinggal Klik):</span>
                                    <div className="flex flex-wrap gap-1">
                                        {[
                                            'Pencairan beasiswa LLD UNPAM semester aktif',
                                            'Pengantar pelaksanaan magang / PKL inklusif',
                                            'Keterangan aktif kuliah & binaan disabilitas',
                                            'Dispensasi rawat medis / terapi berkala',
                                            'Rekomendasi pendaftaran lomba disabilitas',
                                        ].map((chip) => (
                                            <button
                                                type="button"
                                                key={chip}
                                                onClick={() => form.setData('keperluan', chip)}
                                                className="rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 border border-transparent px-2 py-0.5 text-[11px] text-slate-600 transition cursor-pointer text-left"
                                            >
                                                + {chip}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <textarea
                                    value={form.data.keperluan}
                                    onChange={(e) => form.setData('keperluan', e.target.value)}
                                    required
                                    rows="3"
                                    placeholder="Jelaskan keperluan Anda atau pilih dari tombol cepat di atas..."
                                    className={inputClass}
                                />
                                {form.errors.keperluan && <p className="mt-1 text-xs text-rose-500">{form.errors.keperluan}</p>}
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Berkas Lampiran Pendukung (Bisa &gt; 1 File)
                                    </label>
                                    <span className="text-[11px] text-slate-400 font-medium">
                                        {selectedFiles.length}/5 file
                                    </span>
                                </div>
                                <p className="text-[11px] text-slate-500 mb-2">
                                    Format PDF, JPG, PNG (maks. 5MB per berkas). Anda dapat mengunggah KTM, bukti registrasi, atau berkas pendukung lainnya.
                                </p>
                                <input
                                    type="file"
                                    multiple
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={handleFileChange}
                                    disabled={selectedFiles.length >= 5}
                                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#2196f3] hover:file:bg-blue-100 cursor-pointer disabled:opacity-50"
                                />

                                {/* Preview Daftar File Terpilih */}
                                {selectedFiles.length > 0 && (
                                    <div className="mt-2.5 space-y-1.5">
                                        {selectedFiles.map((file, idx) => (
                                            <div
                                                key={idx}
                                                className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700"
                                            >
                                                <div className="flex items-center gap-2 truncate">
                                                    <i className={`bi ${file.name.endsWith('.pdf') ? 'bi-file-earmark-pdf-fill text-rose-500' : 'bi-file-earmark-image-fill text-blue-500'}`} />
                                                    <span className="truncate max-w-[160px] font-medium" title={file.name}>{file.name}</span>
                                                    <span className="text-[10px] text-slate-400">({formatFileSize(file.size)})</span>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => removeFile(idx)}
                                                    className="ml-2 text-slate-400 hover:text-rose-600 transition p-0.5 cursor-pointer"
                                                    title="Hapus berkas ini"
                                                >
                                                    <i className="bi bi-x-circle-fill text-sm" />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {form.errors.files_lampiran && <p className="mt-1 text-xs text-rose-500">{form.errors.files_lampiran}</p>}
                                {Object.keys(form.errors).filter(k => k.startsWith('files_lampiran.')).map(k => (
                                    <p key={k} className="mt-1 text-xs text-rose-500">{form.errors[k]}</p>
                                ))}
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

                        {/* Banner Informasi Opsi Pengambilan Surat Resmi */}
                        <div className="mb-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-3 text-xs text-blue-950 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
                            <div className="flex items-start gap-2">
                                <i className="bi bi-info-circle-fill text-blue-600 text-sm mt-0.5 shrink-0" />
                                <div>
                                    <strong>Ketentuan Berkas Digital vs Fisik LLD:</strong>
                                    <p className="text-[11px] text-slate-600 mt-0.5">
                                        Surat yang terbit dapat langsung diunduh dalam bentuk <strong>PDF digital sah</strong>. Apabila instansi Anda mewajibkan cap stempel basah, dokumen fisik dapat diambil di <strong>Kantor LLD, Gedung Viktor Lt. 1 Ruang 114</strong>.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <DataTable
                            perPage={10}
                            data={rows}
                            searchable={rows.length > 3}
                            placeholder="Cari permohonan surat..."
                            columns={[
                                {
                                    label: 'Jenis & Keperluan',
                                    render: (it) => {
                                        const lampiranList = Array.isArray(it?.lampiran_list) && it.lampiran_list.length > 0
                                            ? it.lampiran_list
                                            : (it?.file_lampiran ? [it.file_lampiran] : []);

                                        return (
                                            <div>
                                                <div className="font-bold text-slate-800 text-sm">
                                                    {it?.jenis_surat}
                                                </div>
                                                <div className="text-xs text-slate-600 mt-0.5">
                                                    {it?.keperluan}
                                                </div>
                                                {lampiranList.length > 0 && (
                                                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                                        <span className="text-[11px] text-slate-400 font-medium">Lampiran:</span>
                                                        {lampiranList.map((f, idx) => (
                                                            <a
                                                                key={idx}
                                                                href={`/storage/${f}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 hover:underline"
                                                            >
                                                                <i className="bi bi-paperclip" />
                                                                {lampiranList.length > 1 ? `Berkas ${idx + 1}` : 'Lihat Berkas'}
                                                            </a>
                                                        ))}
                                                    </div>
                                                )}
                                                {it?.catatan_admin && (
                                                    <div className="mt-1.5 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900 border border-amber-200">
                                                        <strong>Catatan LLD:</strong> {it.catatan_admin}
                                                    </div>
                                                )}
                                                <div className="text-[11px] text-slate-400 mt-1">
                                                    Diajukan: {it?.created_at ? (
                                                        new Date(it.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                                                        new Date(it.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
                                                    ) : '-'}
                                                </div>
                                            </div>
                                        );
                                    },
                                },
                                {
                                    label: 'Status',
                                    render: (it) => (
                                        <div className="flex flex-col items-start gap-1">
                                            <Badge status={it?.status || 'diajukan'} />
                                            <TextToSpeechButton
                                                text={`Status permohonan ${it.jenis_surat}: ${it.status || 'diajukan'}. ${it.catatan_admin ? 'Catatan LLD: ' + it.catatan_admin : ''}`}
                                                label="Dengar"
                                            />
                                        </div>
                                    ),
                                },
                                {
                                    label: 'Hasil & Aksi',
                                    className: 'text-right',
                                    render: (it) => (
                                        <div className="flex flex-col items-end gap-1.5">
                                            {it?.file_surat_jadi ? (
                                                <div className="flex flex-col items-end gap-1">
                                                    <a
                                                        href={`/storage/${it.file_surat_jadi}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition"
                                                    >
                                                        <i className="bi bi-download" /> Unduh Berkas PDF
                                                    </a>
                                                    <span className="text-[10px] text-slate-400 font-medium">
                                                        📄 Sah Digital • Fisik di LLD Viktor Lt. 1
                                                    </span>
                                                </div>
                                            ) : it?.status === 'ditolak' ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600">
                                                    <i className="bi bi-x-circle-fill" /> Ditolak (Lihat Catatan)
                                                </span>
                                            ) : it?.status === 'selesai' ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                                    <i className="bi bi-building-check" /> Ambil Fisik di LLD Viktor Lt. 1
                                                </span>
                                            ) : (
                                                <span className="text-xs text-slate-400 italic">Sedang Diproses LLD</span>
                                            )}
                                            {it?.status === 'diajukan' && (
                                                <button
                                                    onClick={() => hapus(it?.id)}
                                                    title="Batalkan Permohonan"
                                                    className="inline-flex items-center gap-1 text-[11px] text-red-500 hover:text-red-700 transition cursor-pointer"
                                                >
                                                    <i className="bi bi-x-circle" />
                                                    <span>Batalkan</span>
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
