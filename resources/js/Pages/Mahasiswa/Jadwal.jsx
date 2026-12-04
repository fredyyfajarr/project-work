import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';
import VoiceInputButton, { appendSpeechText } from '../../Components/VoiceInputButton';
import { confirmAction } from '../../lib/confirm';

function formatDateIndo(dateStr) {
    if (!dateStr) return '-';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        }) + ', ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';
    } catch {
        return dateStr;
    }
}

const PRESET_JUDUL = [
    'Jadwal Reguler Ganjil',
    'Jadwal Reguler Genap',
    'Jadwal Perkuliahan Utama',
    'Jadwal Semester Pendek (SP)',
    'Jadwal Ujian UTS / UAS',
    'Jadwal Bimbingan Skripsi',
];

const PRESET_AKOMODASI = [
    {
        icon: 'bi-person-arms-up',
        label: 'Butuh JBI di Kelas',
        text: 'Memerlukan pendampingan Juru Bahasa Isyarat (JBI) pada sesi perkuliahan tatap muka di ruang kelas.',
    },
    {
        icon: 'bi-universal-access',
        label: 'Akses Ramp / Lantai 1',
        text: 'Memerlukan akses kelas di lantai dasar atau gedung yang memiliki lift/ramp aktif untuk pengguna kursi roda/kruk.',
    },
    {
        icon: 'bi-people',
        label: 'Pendamping Catatan / Volunteer',
        text: 'Memerlukan rekan volunteer LLD untuk pendampingan pencatatan materi perkuliahan di kelas.',
    },
    {
        icon: 'bi-book',
        label: 'Modul Screen Reader',
        text: 'Memerlukan bahan ajar/modul kuliah dalam format digital yang terbaca screen reader (bukan hasil scan foto miring).',
    },
    {
        icon: 'bi-mic',
        label: 'Izin Rekam Audio Dosen',
        text: 'Memohon izin akomodasi perekaman audio penjelasan dosen di kelas sebagai alat bantu belajar mandiri.',
    },
    {
        icon: 'bi-stopwatch',
        label: 'Tambahan Waktu Ujian',
        text: 'Memerlukan dispensasi penambahan durasi waktu pada saat ujian tengah semester (UTS) dan ujian akhir semester (UAS).',
    },
];

export default function Jadwal({ mahasiswa = {}, jadwal = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(jadwal) ? jadwal : [];

    // Form Unggah Jadwal Baru
    const form = useForm({
        semester: '',
        judul_jadwal: '',
        file_jadwal: null,
        keterangan: '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/mahasiswa/jadwal', {
            forceFormData: true,
            onSuccess: () => form.reset(),
        });
    };

    // State Preview & Edit Jadwal
    const [previewItem, setPreviewItem] = useState(null);
    const [editItem, setEditItem] = useState(null);

    const editForm = useForm({
        semester: '',
        judul_jadwal: '',
        file_jadwal: null,
        keterangan: '',
    });

    const openEdit = (item) => {
        setEditItem(item);
        editForm.setData({
            semester: item?.semester ?? '',
            judul_jadwal: item?.judul_jadwal || '',
            file_jadwal: null,
            keterangan: item?.keterangan || '',
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (!editItem) return;
        editForm.post(`/mahasiswa/jadwal/${editItem.idJadwal || editItem.id}`, {
            forceFormData: true,
            _method: 'put',
            onSuccess: () => setEditItem(null),
        });
    };

    const hapus = (id) => {
        confirmAction({
            title: 'Hapus File Jadwal',
            message: 'Apakah Anda yakin ingin menghapus file jadwal semester ini?',
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/mahasiswa/jadwal/${id}`),
        });
    };

    const appendAkomodasi = (akomodasiText, targetForm = form) => {
        targetForm.setData((prev) => ({
            ...prev,
            keterangan: prev.keterangan ? `${prev.keterangan}\n• ${akomodasiText}` : `• ${akomodasiText}`,
        }));
    };

    const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-[#2196f3] focus:ring-2 focus:ring-blue-100 transition';

    return (
        <AdminLayout title="Kelola Jadwal Perkuliahan">
            <div className="mb-4">
                <h2 className="text-xl font-bold text-slate-800">Kelola Jadwal Perkuliahan Mahasiswa</h2>
                <p className="text-xs text-slate-500">
                    Unggah dokumen jadwal perkuliahan Anda setiap semester dan tandai kebutuhan akomodasi khusus (JBI, akses kelas, pendamping) untuk tim LLD.
                </p>
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
                {/* Form Upload Jadwal (KAK 8.5.2.d) */}
                <div className="lg:col-span-5">
                    <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                                <i className="bi bi-cloud-arrow-up text-[#2196f3]" /> Unggah Jadwal Baru
                            </h3>
                            <span className="text-[11px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded-md">
                                Inklusif & Cepat
                            </span>
                        </div>

                        <div className="space-y-3">
                            {/* Semester Selection dengan Pill Button Group */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">
                                    Pilih Semester *
                                </label>
                                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => {
                                        const isSelected = String(form.data.semester) === String(s);
                                        const isFilled = rows.some((r) => Number(r.semester) === s);
                                        return (
                                            <button
                                                type="button"
                                                key={s}
                                                onClick={() => {
                                                    form.setData('semester', String(s));
                                                    if (!form.data.judul_jadwal) {
                                                        form.setData('judul_jadwal', `Jadwal Kuliah Semester ${s}`);
                                                    }
                                                }}
                                                className={`rounded-xl px-2.5 py-1 text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                                                    isSelected
                                                        ? 'bg-[#2196f3] text-white shadow-xs'
                                                        : isFilled
                                                        ? 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                                        : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-400 hover:text-blue-600'
                                                }`}
                                            >
                                                <span>Smt {s}</span>
                                                {isFilled && <i className="bi bi-check2 text-[10px]" title="Sudah diunggah" />}
                                            </button>
                                        );
                                    })}
                                </div>
                                <input
                                    type="number"
                                    min="1"
                                    max="14"
                                    value={form.data.semester}
                                    onChange={(e) => form.setData('semester', e.target.value)}
                                    required
                                    placeholder="Atau ketik semester (1-14)"
                                    className={input}
                                />
                                {form.errors.semester && <p className="mt-1 text-xs text-rose-500">{form.errors.semester}</p>}
                            </div>

                            {/* Judul / Label Jadwal dengan Preset & Voice-to-Text */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Judul / Label Jadwal</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                judul_jadwal: appendSpeechText(prev.judul_jadwal, text),
                                            }));
                                        }}
                                        title="Bicara untuk mengisi label jadwal"
                                    />
                                </div>
                                <div className="flex flex-wrap gap-1 mb-1.5">
                                    {PRESET_JUDUL.map((j) => (
                                        <button
                                            type="button"
                                            key={j}
                                            onClick={() => form.setData('judul_jadwal', j)}
                                            className={`rounded-lg px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                                                form.data.judul_jadwal === j
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                            }`}
                                        >
                                            {j}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    value={form.data.judul_jadwal}
                                    onChange={(e) => form.setData('judul_jadwal', e.target.value)}
                                    placeholder="Contoh: Jadwal Reguler Ganjil Semester 3"
                                    className={input}
                                />
                            </div>

                            {/* File Upload Jadwal */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">
                                    File Dokumen Jadwal (PDF / JPG / PNG) *
                                </label>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                                    onChange={(e) => form.setData('file_jadwal', e.target.files[0])}
                                    required
                                    className="w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#2196f3] hover:file:bg-blue-100 cursor-pointer"
                                />
                                <small className="text-[11px] text-slate-400 block mt-1">Ukuran maksimal file: 5 MB.</small>
                                {form.errors.file_jadwal && <p className="mt-1 text-xs text-rose-500">{form.errors.file_jadwal}</p>}
                            </div>

                            {/* Kebutuhan Aksesibilitas Perkuliahan (Fitur Khusus Disabilitas) */}
                            <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200/80">
                                <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                                    <i className="bi bi-universal-access-circle text-blue-600 mr-1" />
                                    Tandai Kebutuhan Aksesibilitas Kuliah (Tinggal Klik):
                                </span>
                                <div className="flex flex-wrap gap-1 mb-2">
                                    {PRESET_AKOMODASI.map((a) => (
                                        <button
                                            type="button"
                                            key={a.label}
                                            onClick={() => appendAkomodasi(a.text, form)}
                                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 px-2 py-0.5 text-[11px] text-slate-700 font-medium transition cursor-pointer text-left shadow-2xs"
                                        >
                                            <i className={`bi ${a.icon} text-[#2196f3]`} />
                                            <span>{a.label}</span>
                                        </button>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Catatan / Kebutuhan Tambahan</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                keterangan: appendSpeechText(prev.keterangan, text),
                                            }));
                                        }}
                                        title="Bicara untuk mendikte catatan jadwal"
                                    />
                                </div>
                                <textarea
                                    value={form.data.keterangan}
                                    onChange={(e) => form.setData('keterangan', e.target.value)}
                                    rows="3"
                                    placeholder="Jelaskan kebutuhan akomodasi khusus Anda di kelas (misal: perlu JBI, ruang kelas lantai dasar)..."
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#2196f3]"
                                />
                            </div>

                            <button
                                disabled={form.processing}
                                className="w-full rounded-xl bg-[#2196f3] hover:bg-[#1976d2] py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50"
                            >
                                <i className="bi bi-upload mr-1" /> Unggah Jadwal ke Sistem
                            </button>
                        </div>
                    </form>
                </div>

                {/* Tabel Riwayat Jadwal Mahasiswa (KAK 8.5.2.d) */}
                <div className="lg:col-span-7">
                    <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-bold text-slate-800 text-sm">Riwayat Jadwal Saya</h3>
                            <span className="text-xs text-slate-500">{rows.length} file terunggah</span>
                        </div>

                        <DataTable
                            perPage={6}
                            data={rows}
                            searchable={rows.length > 3}
                            placeholder="Cari jadwal kuliah..."
                            columns={[
                                {
                                    label: 'Semester & Dokumen',
                                    render: (it) => {
                                        const hasAkomodasi = it?.keterangan && (
                                            it.keterangan.includes('JBI') ||
                                            it.keterangan.includes('Ramp') ||
                                            it.keterangan.includes('Lantai 1') ||
                                            it.keterangan.includes('Screen Reader') ||
                                            it.keterangan.includes('Rekam Audio') ||
                                            it.keterangan.includes('Waktu Ujian') ||
                                            it.keterangan.includes('Volunteer')
                                        );

                                        return (
                                            <div>
                                                <div className="font-semibold text-slate-800 text-xs">
                                                    {it?.judul_jadwal || `Jadwal Semester ${it?.semester}`}
                                                </div>
                                                <div className="text-[11px] text-slate-500 mt-0.5">
                                                    <span className="font-bold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-md mr-1.5">
                                                        Semester {it?.semester}
                                                    </span>
                                                    {it?.keterangan ? (
                                                        <span className="text-slate-600 line-clamp-1 max-w-[200px]" title={it.keterangan}>
                                                            {it.keterangan}
                                                        </span>
                                                    ) : '-'}
                                                </div>
                                                {hasAkomodasi && (
                                                    <div className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-md px-2 py-0.5 w-fit">
                                                        <i className="bi bi-universal-access" />
                                                        <span>Akomodasi Khusus Terdaftar (Dipantau LLD)</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    },
                                },
                                {
                                    label: 'Waktu Upload',
                                    render: (it) => (
                                        <span className="text-xs text-slate-600">
                                            {formatDateIndo(it?.created_at)}
                                        </span>
                                    ),
                                },
                                {
                                    label: 'Status',
                                    className: 'text-center',
                                    render: () => <Badge status="aktif" />,
                                },
                                {
                                    label: 'Aksi',
                                    className: 'text-right',
                                    render: (it) => (
                                        <div className="flex items-center justify-end gap-1">
                                            <button
                                                onClick={() => setPreviewItem(it)}
                                                title="Preview Dokumen"
                                                className="rounded-lg p-1 text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                                            >
                                                <i className="bi bi-eye text-sm" />
                                            </button>
                                            <button
                                                onClick={() => openEdit(it)}
                                                title="Edit Catatan Jadwal"
                                                className="rounded-lg p-1 text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                                            >
                                                <i className="bi bi-pencil-square text-sm" />
                                            </button>
                                            <button
                                                onClick={() => hapus(it?.idJadwal || it?.id)}
                                                title="Hapus Jadwal"
                                                className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                            >
                                                <i className="bi bi-trash text-sm" />
                                            </button>
                                        </div>
                                    ),
                                },
                            ]}
                            emptyTitle="Belum ada file jadwal kuliah yang diunggah"
                        />
                    </div>
                </div>
            </div>

            {/* Modal Preview Dokumen Jadwal */}
            {previewItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <h4 className="font-bold text-slate-800 text-base">
                                    {previewItem.judul_jadwal || `Jadwal Semester ${previewItem.semester}`}
                                </h4>
                                <span className="text-xs text-slate-400">
                                    Semester {previewItem.semester} • Diunggah {formatDateIndo(previewItem.created_at)}
                                </span>
                            </div>
                            <button onClick={() => setPreviewItem(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <i className="bi bi-x-lg text-lg" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3">
                            {previewItem.keterangan && (
                                <div className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-100">
                                    <span className="font-bold text-slate-700 block mb-1">Kebutuhan Aksesibilitas & Catatan:</span>
                                    <p className="text-slate-600 whitespace-pre-line leading-relaxed">{previewItem.keterangan}</p>
                                </div>
                            )}

                            <div className="flex items-center justify-between rounded-xl bg-blue-50 p-3 text-xs">
                                <span className="text-blue-900 font-medium">Buka dokumen di tab baru untuk tampilan penuh:</span>
                                <a
                                    href={`/file/jadwal/${previewItem.idJadwal || previewItem.id}/preview`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 rounded-lg bg-[#2196f3] hover:bg-[#1976d2] px-3 py-1.5 font-bold text-white transition"
                                >
                                    <i className="bi bi-box-arrow-up-right" /> Buka Dokumen
                                </a>
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end">
                            <button
                                onClick={() => setPreviewItem(null)}
                                className="rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Perbarui Jadwal */}
            {editItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <h4 className="font-bold text-slate-800 text-base">
                                    Perbarui Jadwal Semester {editItem.semester}
                                </h4>
                                <span className="text-xs text-slate-400">Sesuaikan label dan catatan akomodasi</span>
                            </div>
                            <button onClick={() => setEditItem(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <i className="bi bi-x-lg text-lg" />
                            </button>
                        </div>

                        <form onSubmit={submitEdit} className="mt-4 space-y-3">
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Judul / Label</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            editForm.setData((prev) => ({
                                                ...prev,
                                                judul_jadwal: appendSpeechText(prev.judul_jadwal, text),
                                            }));
                                        }}
                                        title="Bicara untuk mengisi label"
                                    />
                                </div>
                                <input
                                    value={editForm.data.judul_jadwal}
                                    onChange={(e) => editForm.setData('judul_jadwal', e.target.value)}
                                    className={input}
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Ganti File Jadwal (Opsional)</label>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                                    onChange={(e) => editForm.setData('file_jadwal', e.target.files[0])}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#2196f3] hover:file:bg-blue-100 cursor-pointer"
                                />
                                <small className="text-[11px] text-slate-400 block mt-1">Kosongkan jika tidak ingin mengganti file.</small>
                            </div>

                            {/* Tambah Kebutuhan Akomodasi pada Edit */}
                            <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-200/80">
                                <span className="text-[11px] font-bold text-slate-700 block mb-1">
                                    Tambah Kebutuhan Aksesibilitas:
                                </span>
                                <div className="flex flex-wrap gap-1 mb-2">
                                    {PRESET_AKOMODASI.map((a) => (
                                        <button
                                            type="button"
                                            key={a.label}
                                            onClick={() => appendAkomodasi(a.text, editForm)}
                                            className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 px-2 py-0.5 text-[11px] text-slate-700 font-medium transition cursor-pointer text-left"
                                        >
                                            <i className={`bi ${a.icon} text-[#2196f3]`} />
                                            <span>{a.label}</span>
                                        </button>
                                    ))}
                                </div>

                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Catatan / Keterangan</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            editForm.setData((prev) => ({
                                                ...prev,
                                                keterangan: appendSpeechText(prev.keterangan, text),
                                            }));
                                        }}
                                        title="Bicara untuk mendikte catatan"
                                    />
                                </div>
                                <textarea
                                    value={editForm.data.keterangan}
                                    onChange={(e) => editForm.setData('keterangan', e.target.value)}
                                    rows="3"
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#2196f3]"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditItem(null)}
                                    className="rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-xl bg-[#2196f3] hover:bg-[#1976d2] px-5 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50"
                                >
                                    Simpan Perubahan
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
