import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';
import VoiceInputButton, { appendSpeechText } from '../../Components/VoiceInputButton';
import TextToSpeechButton from '../../Components/TextToSpeechButton';
import Modal from '../../Components/Modal';
import { confirmAction } from '../../lib/confirm';
import { formatRupiah } from '../../lib/paperSizes';

export default function Surat({ mahasiswa = {}, suratList = [], templates = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(suratList) ? suratList : [];
    const templateList = Array.isArray(templates) ? templates : [];
    const [buktiUrl, setBuktiUrl] = useState(null);

    const defaultJenis = templateList[0]?.nama_template || 'Surat Keterangan Aktif Mahasiswa Disabilitas';

    const form = useForm({
        jenis_surat: defaultJenis,
        tanggal_pengajuan: new Date().toISOString().substring(0, 10),
        keperluan: '',
        mengajukan_dana: false,
        nominal_diajukan: '',
        keterangan_dana: '',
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
                form.reset('keperluan', 'nominal_diajukan', 'keterangan_dana', 'files_lampiran');
                form.setData('mengajukan_dana', false);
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
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Tanggal Pengajuan
                                </label>
                                <input
                                    type="date"
                                    value={form.data.tanggal_pengajuan}
                                    onChange={(e) => form.setData('tanggal_pengajuan', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            {/* Pengajuan Nominal Dana (Opsional) */}
                            <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-3.5 space-y-3">
                                <label className="flex items-center justify-between gap-2 cursor-pointer">
                                    <div>
                                        <span className="text-xs font-bold text-blue-950 flex items-center gap-1.5">
                                            <i className="bi bi-cash-coin text-[#2196f3]" />
                                            Ajukan Nominal Dana Kebutuhan
                                        </span>
                                        <span className="text-[11px] text-slate-500 block">
                                            Centang jika permohonan surat ini memerlukan pencairan / bantuan dana (harus divalidasi admin).
                                        </span>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={Boolean(form.data.mengajukan_dana)}
                                        onChange={(e) => form.setData('mengajukan_dana', e.target.checked)}
                                        className="h-4 w-4 rounded accent-[#2196f3] cursor-pointer"
                                    />
                                </label>

                                {form.data.mengajukan_dana && (
                                    <div className="space-y-2.5 pt-2 border-t border-blue-100">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                Nominal Dana Dibutuhkan (Rp) <span className="text-rose-500">*</span>
                                            </label>
                                            <div className="flex flex-wrap gap-1 mb-1.5">
                                                {[250000, 500000, 1000000, 1500000].map((preset) => (
                                                    <button
                                                        type="button"
                                                        key={preset}
                                                        onClick={() => form.setData('nominal_diajukan', preset)}
                                                        className="rounded-lg bg-white border border-blue-200 px-2 py-0.5 text-[11px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                                                    >
                                                        {formatRupiah(preset)}
                                                    </button>
                                                ))}
                                            </div>
                                            <input
                                                type="number"
                                                min="1000"
                                                required={form.data.mengajukan_dana}
                                                value={form.data.nominal_diajukan}
                                                onChange={(e) => form.setData('nominal_diajukan', e.target.value)}
                                                placeholder="Masukkan nominal Rupiah (misal: 500000)"
                                                className={inputClass}
                                            />
                                            {form.data.nominal_diajukan > 0 && (
                                                <p className="mt-1 text-[11px] font-bold text-emerald-700">
                                                    Terbaca: {formatRupiah(form.data.nominal_diajukan)}
                                                </p>
                                            )}
                                            {form.errors.nominal_diajukan && (
                                                <p className="mt-1 text-xs text-rose-500">{form.errors.nominal_diajukan}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                                Rincian Kegunaan Dana (Opsional)
                                            </label>
                                            <input
                                                type="text"
                                                value={form.data.keterangan_dana}
                                                onChange={(e) => form.setData('keterangan_dana', e.target.value)}
                                                placeholder="Contoh: Biaya pendaftaran pelatihan / alat bantu / akomodasi lomba"
                                                className={inputClass}
                                            />
                                        </div>
                                    </div>
                                )}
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
                                    key: 'tanggal_pengajuan',
                                    label: 'Tanggal Pengajuan',
                                    render: (it) => {
                                        const tgl = it?.tanggal_pengajuan || it?.created_at;
                                        return (
                                            <div className="whitespace-nowrap">
                                                <div className="text-xs font-bold text-slate-800">
                                                    <i className="bi bi-calendar3 text-[#2196f3] mr-1" />
                                                    {tgl ? new Date(tgl).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                                                </div>
                                                {it?.created_at && (
                                                    <div className="text-[10px] text-slate-400 mt-0.5">
                                                        {new Date(it.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    },
                                },
                                {
                                    label: 'Jenis, Keperluan & Pengajuan Dana',
                                    render: (it) => {
                                        const lampiranList = Array.isArray(it?.lampiran_list) && it.lampiran_list.length > 0
                                            ? it.lampiran_list
                                            : (it?.file_lampiran ? [it.file_lampiran] : []);

                                        return (
                                            <div className="space-y-1.5">
                                                <div className="font-bold text-slate-800 text-sm">
                                                    {it?.jenis_surat}
                                                </div>
                                                <div className="text-xs text-slate-600">
                                                    {it?.keperluan}
                                                </div>

                                                {/* Informasi Pengajuan & Validasi Dana */}
                                                {it?.mengajukan_dana && (
                                                    <div className={`rounded-xl border p-2.5 text-xs space-y-1 ${
                                                        it.status_dana === 'disetujui'
                                                            ? 'border-emerald-200 bg-emerald-50/70'
                                                            : it.status_dana === 'ditolak'
                                                            ? 'border-rose-200 bg-rose-50/70'
                                                            : 'border-amber-200 bg-amber-50/70'
                                                    }`}>
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span className="font-semibold text-slate-600">Nominal Diajukan:</span>
                                                            <span className="font-bold text-slate-900">{formatRupiah(it.nominal_diajukan)}</span>
                                                        </div>
                                                        {it.status_dana === 'disetujui' && (
                                                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-emerald-200/70">
                                                                <span className="font-bold text-emerald-800">Nominal Disetujui Admin:</span>
                                                                <span className="font-black text-emerald-700 text-sm">{formatRupiah(it.nominal_disetujui)}</span>
                                                            </div>
                                                        )}
                                                        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                                it.status_dana === 'disetujui'
                                                                    ? 'bg-emerald-100 text-emerald-800'
                                                                    : it.status_dana === 'ditolak'
                                                                    ? 'bg-rose-100 text-rose-700'
                                                                    : 'bg-amber-100 text-amber-800'
                                                            }`}>
                                                                {it.status_dana === 'disetujui' ? 'Dana Disetujui Admin' : it.status_dana === 'ditolak' ? 'Pengajuan Dana Ditolak' : 'Menunggu Validasi Admin'}
                                                            </span>
                                                            {it.tanggal_penyerahan_uang && (
                                                                <span className="text-[10px] text-slate-600">
                                                                    Diserahkan: <strong>{new Date(it.tanggal_penyerahan_uang).toLocaleDateString('id-ID')}</strong>
                                                                </span>
                                                            )}
                                                        </div>
                                                        {it.catatan_dana_admin && (
                                                            <div className="text-[11px] text-slate-600 italic">
                                                                Info Dana: {it.catatan_dana_admin}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {lampiranList.length > 0 && (
                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                                        <span className="text-[11px] text-slate-400 font-medium">Lampiran:</span>
                                                        {lampiranList.map((f, idx) => (
                                                            <a
                                                                key={idx}
                                                                href={`/file/privat/surat/${it.id}/lampiran-${idx}`}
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
                                                    <div className="mt-1 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-900 border border-amber-200">
                                                        <strong>Catatan LLD:</strong> {it.catatan_admin}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    },
                                },
                                {
                                    label: 'Alur & Status',
                                    render: (it) => {
                                        const st = it?.status || 'diajukan';
                                        const stepIdx = st === 'selesai' ? 3 : st === 'diproses' ? 2 : 1;
                                        return (
                                            <div className="flex flex-col items-start gap-1.5 min-w-[130px]">
                                                <Badge status={st} />
                                                {st !== 'ditolak' && (
                                                    <div className="flex items-center gap-1 w-full max-w-[120px]" title="Alur: Diajukan -> Diproses -> Selesai">
                                                        {[1, 2, 3].map((n) => (
                                                            <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= stepIdx ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                                                        ))}
                                                    </div>
                                                )}
                                                <TextToSpeechButton
                                                    text={`Status permohonan ${it.jenis_surat}: ${st}. ${it.status_dana === 'disetujui' ? 'Nominal dana disetujui ' + formatRupiah(it.nominal_disetujui) + '.' : ''} ${it.catatan_admin ? 'Catatan LLD: ' + it.catatan_admin : ''}`}
                                                    label="Dengar"
                                                />
                                            </div>
                                        );
                                    },
                                },
                                {
                                    label: 'Hasil & Bukti',
                                    className: 'text-right',
                                    render: (it) => (
                                        <div className="flex flex-col items-end gap-1.5">
                                            {it?.file_surat_jadi ? (
                                                <div className="flex flex-col items-end gap-1">
                                                    <a
                                                        href={`/file/privat/surat/${it.id}/jadi`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-xs transition"
                                                    >
                                                        <i className="bi bi-download" /> Unduh Berkas PDF
                                                    </a>
                                                    <span className="text-[10px] text-slate-400 font-medium inline-flex items-center gap-1">
                                                        <i className="bi bi-file-earmark-check text-emerald-600" />
                                                        <span>Sah Digital • Fisik di LLD Viktor Lt. 1</span>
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

                                            {it?.bukti_penyerahan_uang && (
                                                <button
                                                    type="button"
                                                    onClick={() => setBuktiUrl(`/file/privat/surat/${it.id}/bukti-dana`)}
                                                    className="inline-flex items-center gap-1 rounded-xl bg-blue-50 border border-blue-200 px-3 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 transition cursor-pointer"
                                                >
                                                    <i className="bi bi-receipt-cutoff" /> Bukti Penyerahan Uang
                                                </button>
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

            {/* Modal Preview Bukti Penyerahan Uang */}
            <Modal
                open={Boolean(buktiUrl)}
                show={Boolean(buktiUrl)}
                onClose={() => setBuktiUrl(null)}
                title="Bukti Penyerahan Uang dari LLD"
                maxWidth="2xl"
            >
                {buktiUrl && (
                    <div className="space-y-4">
                        {buktiUrl.toLowerCase().endsWith('.pdf') ? (
                            <iframe src={buktiUrl} className="w-full h-[65vh] rounded-xl border border-slate-200" title="Bukti Penyerahan PDF" />
                        ) : (
                            <img src={buktiUrl} alt="Bukti Penyerahan Uang" className="w-full max-h-[65vh] object-contain rounded-xl border border-slate-200 bg-slate-50" />
                        )}
                        <div className="flex justify-end gap-2">
                            <a href={buktiUrl} target="_blank" rel="noreferrer" className="rounded-xl bg-[#2196f3] px-4 py-2 text-xs font-bold text-white hover:bg-[#1976d2]">
                                <i className="bi bi-download mr-1" /> Unduh / Buka Tab Baru
                            </a>
                            <button type="button" onClick={() => setBuktiUrl(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">
                                Tutup
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
}
