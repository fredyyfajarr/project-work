import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import Badge from '../../Components/Badge';
import DataTable from '../../Components/DataTable';
import VoiceInputButton, { appendSpeechText } from '../../Components/VoiceInputButton';
import { confirmAction } from '../../lib/confirm';
import {
    ANGKATAN_UNPAM,
    OPSI_KATEGORI_LUARAN,
    OPSI_TINGKAT_PRESTASI,
} from '../../lib/indonesiaCities';

const KATEGORI_LUARAN = OPSI_KATEGORI_LUARAN;

const TINGKAT_OPTIONS = OPSI_TINGKAT_PRESTASI;

const PRESET_LUARAN = [
    {
        label: '🏆 Juara Catur Disabilitas (NPCI)',
        jenisLuaran: 'Prestasi Non-Akademik',
        tingkat: 'Nasional',
        judul: 'Juara Turnamen Catur Disabilitas Netra / Peparnas',
        deskripsi: 'Meraih kejuaraan pada cabang olahraga catur disabilitas tingkat nasional yang diselenggarakan NPCI.',
    },
    {
        label: '🎨 Desain & Karya Seni Inklusif',
        jenisLuaran: 'Karya Kreatif',
        tingkat: 'Nasional',
        judul: 'Karya Desain Poster Aksesibilitas Kampus Inklusif',
        deskripsi: 'Karya desain grafis kampanye kesadaran fasilitas dan kesetaraan hak belajar mahasiswa disabilitas.',
    },
    {
        label: '💻 Sertifikasi Digital / Akademik',
        jenisLuaran: 'Prestasi Akademik',
        tingkat: 'Nasional',
        judul: 'Sertifikasi Pelatihan Digital Talent Disability Kominfo',
        deskripsi: 'Menyelesaikan pelatihan dan sertifikasi kompetensi digital inklusif bagi talenta disabilitas.',
    },
    {
        label: '📝 Opini & Karya Ilmiah Inklusi',
        jenisLuaran: 'Publikasi Ilmiah',
        tingkat: 'Wilayah / Regional',
        judul: 'Penulis Artikel Fasilitas Ramah Disabilitas di Kampus',
        deskripsi: 'Artikel edukatif mengenai implementasi universal design dan aksesibilitas di perguruan tinggi.',
    },
    {
        label: '🤝 Volunteer LLD & Kampus Inklusi',
        jenisLuaran: 'Prestasi Non-Akademik',
        tingkat: 'Universitas / Lokal',
        judul: 'Relawan Pendampingan Teman Sebaya Disabilitas LLD',
        deskripsi: 'Aktif mendampingi rekan mahasiswa disabilitas dalam kegiatan akademik dan orientasi kampus.',
    },
    {
        label: '💡 HAKI / Paten Alat Bantu Aksesibel',
        jenisLuaran: 'HAKI / Paten',
        tingkat: 'Nasional',
        judul: 'Prototipe Perangkat Lunak Pembaca Layar Bahasa Indonesia',
        deskripsi: 'Pengembangan teknologi bantu (assistive technology) untuk mempermudah akses belajar mahasiswa disabilitas.',
    },
];

export default function Luaran({ mahasiswa = {}, luaran = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(luaran) ? luaran : [];

    const tsOptions = ANGKATAN_UNPAM.slice(0, 6);
    const defaultTs = ANGKATAN_UNPAM[0] || '2026/2027 Ganjil';

    const pendingCount = rows.filter((r) => r?.status === 'pending').length;
    const approvedCount = rows.filter((r) => r?.status === 'diterima').length;
    const rejectedCount = rows.filter((r) => r?.status === 'ditolak').length;

    // Form Tambah
    const form = useForm({
        judul: '',
        jenisLuaran: 'Prestasi Akademik',
        tingkat: 'Nasional',
        tahun: defaultTs,
        deskripsi: '',
        fileBukti: null,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/mahasiswa/luaran', {
            forceFormData: true,
            onSuccess: () => form.reset(),
        });
    };

    // State Modal Detail & Edit
    const [detailItem, setDetailItem] = useState(null);
    const [editItem, setEditItem] = useState(null);

    const editForm = useForm({
        judul: '',
        jenisLuaran: 'Prestasi Akademik',
        tingkat: 'Nasional',
        tahun: defaultTs,
        deskripsi: '',
        fileBukti: null,
    });

    const openEdit = (item) => {
        setEditItem(item);
        editForm.setData({
            judul: item?.judul || '',
            jenisLuaran: item?.jenisLuaran || 'Prestasi Akademik',
            tingkat: item?.tingkat || 'Nasional',
            tahun: item?.tahun || defaultTs,
            deskripsi: item?.deskripsi || '',
            fileBukti: null,
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (!editItem) return;
        editForm.post(`/mahasiswa/luaran/${editItem.idLuaran || editItem.id}`, {
            forceFormData: true,
            _method: 'put',
            onSuccess: () => setEditItem(null),
        });
    };

    const hapus = (item) => {
        confirmAction({
            title: 'Hapus Data Luaran',
            message: `Yakin ingin menghapus luaran "${item?.judul}"?`,
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/mahasiswa/luaran/${item?.idLuaran || item?.id}`),
        });
    };

    const getFileUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        return `/storage/${path.replace(/^\/+/, '')}`;
    };

    const applyPreset = (preset, targetForm = form) => {
        targetForm.setData((prev) => ({
            ...prev,
            judul: preset.judul,
            jenisLuaran: preset.jenisLuaran,
            tingkat: preset.tingkat,
            deskripsi: preset.deskripsi,
        }));
    };

    const input = 'w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs outline-none focus:border-[#2196f3] focus:ring-2 focus:ring-blue-100 transition';

    return (
        <AdminLayout title="Kelola Luaran & Prestasi">
            <div className="mb-4">
                <h2 className="text-xl font-bold text-slate-800">Kelola Luaran & Prestasi Mahasiswa</h2>
                <p className="text-xs text-slate-500">
                    Dokumentasikan prestasi, publikasi, sertifikat, dan karya kreatif Anda untuk divalidasi pihak Lembaga Layanan Disabilitas.
                </p>
            </div>

            {/* Metrik Status Validasi KAK 8.5.2.c */}
            <div className="mb-4 grid grid-cols-3 gap-3">
                <div className="rounded-2xl border border-yellow-200/70 bg-yellow-50/80 p-3.5 text-center shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-yellow-800">Menunggu Validasi</span>
                    <div className="mt-1 text-2xl font-bold text-yellow-900">{pendingCount}</div>
                </div>
                <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 p-3.5 text-center shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">Disetujui (Valid)</span>
                    <div className="mt-1 text-2xl font-bold text-emerald-900">{approvedCount}</div>
                </div>
                <div className="rounded-2xl border border-rose-200/70 bg-rose-50/80 p-3.5 text-center shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-800">Ditolak</span>
                    <div className="mt-1 text-2xl font-bold text-rose-900">{rejectedCount}</div>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
                {/* Form Tambah Luaran (Inklusif & Ramah Aksesibilitas) */}
                <div className="lg:col-span-5">
                    <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                                <i className="bi bi-plus-circle text-[#2196f3]" /> Tambah Data Luaran
                            </h3>
                            <span className="text-[11px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded-md">
                                Inklusif & Cepat
                            </span>
                        </div>

                        {/* Preset Pilihan Cepat Kategori Prestasi Disabilitas */}
                        <div className="mb-3 rounded-xl bg-slate-50 p-2.5 border border-slate-200/80">
                            <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                                <i className="bi bi-lightning-charge-fill text-amber-500 mr-1" />
                                Template Prestasi / Kegiatan (Tinggal Klik):
                            </span>
                            <div className="flex flex-wrap gap-1">
                                {PRESET_LUARAN.map((p) => (
                                    <button
                                        type="button"
                                        key={p.label}
                                        onClick={() => applyPreset(p, form)}
                                        className="rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 px-2 py-1 text-[11px] text-slate-700 font-medium transition cursor-pointer text-left shadow-2xs"
                                    >
                                        {p.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-3">
                            {/* Nama / Judul Kegiatan */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Nama / Judul Kegiatan *</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                judul: appendSpeechText(prev.judul, text),
                                            }));
                                        }}
                                        title="Bicara untuk mengisi nama kegiatan"
                                    />
                                </div>
                                <input
                                    value={form.data.judul}
                                    onChange={(e) => form.setData('judul', e.target.value)}
                                    placeholder="Contoh: Juara 1 Catur Disabilitas Nasional"
                                    required
                                    className={input}
                                />
                                {form.errors.judul && <p className="mt-1 text-xs text-rose-500">{form.errors.judul}</p>}
                            </div>

                            {/* Kategori Luaran */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700 mb-1 block">Kategori Luaran *</label>
                                <select
                                    value={form.data.jenisLuaran}
                                    onChange={(e) => form.setData('jenisLuaran', e.target.value)}
                                    className={input}
                                >
                                    {KATEGORI_LUARAN.map((j) => (
                                        <option key={j} value={j}>{j}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Tingkat Prestasi Dropdown + Pilihan Cepat */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">
                                    Tingkat Prestasi / Cakupan
                                </label>
                                <div className="flex flex-wrap gap-1 mb-1.5">
                                    {TINGKAT_OPTIONS.map((t) => (
                                        <button
                                            type="button"
                                            key={t}
                                            onClick={() => form.setData('tingkat', t)}
                                            className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition cursor-pointer ${
                                                form.data.tingkat === t
                                                    ? 'bg-[#2196f3] text-white shadow-2xs'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                            }`}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                                <select
                                    value={form.data.tingkat}
                                    onChange={(e) => form.setData('tingkat', e.target.value)}
                                    className={input}
                                >
                                    <option value="">-- Pilih Tingkat Prestasi --</option>
                                    {TINGKAT_OPTIONS.map((t) => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Tahun Perolehan TS dengan Pill Selection */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">
                                    Tahun Perolehan (TS)
                                </label>
                                <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                                    {tsOptions.map((ts) => (
                                        <button
                                            type="button"
                                            key={ts}
                                            onClick={() => form.setData('tahun', ts)}
                                            className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold transition cursor-pointer ${
                                                String(form.data.tahun) === ts
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                            }`}
                                        >
                                            {ts}
                                        </button>
                                    ))}
                                </div>
                                <input
                                    type="text"
                                    list="daftar-ts-mhs-luaran"
                                    value={form.data.tahun}
                                    onChange={(e) => form.setData('tahun', e.target.value)}
                                    placeholder="Contoh: 2026/2027 Ganjil"
                                    className={input}
                                />
                                <datalist id="daftar-ts-mhs-luaran">
                                    {ANGKATAN_UNPAM.map((ts) => (
                                        <option key={ts} value={ts} />
                                    ))}
                                </datalist>
                            </div>

                            {/* Upload Bukti Sertifikat */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">
                                    Unggah Sertifikat / Bukti Luaran (PDF / Gambar)
                                </label>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                                    onChange={(e) => form.setData('fileBukti', e.target.files[0])}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#2196f3] hover:file:bg-blue-100 cursor-pointer"
                                />
                                <small className="text-[11px] text-slate-400 block mt-1">Format PDF, JPG, PNG, atau WEBP (maks. 5 MB).</small>
                                {form.errors.fileBukti && <p className="mt-1 text-xs text-rose-500">{form.errors.fileBukti}</p>}
                            </div>

                            {/* Deskripsi Singkat dengan Voice-to-Text */}
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Deskripsi Singkat Kegiatan</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                deskripsi: appendSpeechText(prev.deskripsi, text),
                                            }));
                                        }}
                                        title="Bicara untuk mendikte deskripsi"
                                    />
                                </div>
                                <textarea
                                    value={form.data.deskripsi}
                                    onChange={(e) => form.setData('deskripsi', e.target.value)}
                                    rows="3"
                                    placeholder="Ceritakan peran, rincian kejuaraan, atau manfaat karya Anda..."
                                    className={input}
                                />
                            </div>

                            <button
                                disabled={form.processing}
                                className="w-full rounded-xl bg-[#2196f3] hover:bg-[#1976d2] py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50"
                            >
                                <i className="bi bi-send mr-1" /> Kirim Luaran ke LLD
                            </button>
                        </div>
                    </form>
                </div>

                {/* Tabel Riwayat Luaran Mahasiswa (KAK 8.5.2.c) */}
                <div className="lg:col-span-7">
                    <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-bold text-slate-800 text-sm">Riwayat Luaran Saya</h3>
                            <span className="text-xs text-slate-500">{rows.length} total luaran</span>
                        </div>

                        <DataTable
                            perPage={6}
                            data={rows}
                            searchable={rows.length > 3}
                            placeholder="Cari judul luaran / prestasi..."
                            columns={[
                                {
                                    label: 'Judul & Kategori',
                                    render: (it) => (
                                        <div>
                                            <div className="font-semibold text-slate-800 text-xs">{it?.judul}</div>
                                            <div className="text-[11px] text-slate-500 mt-0.5">
                                                <span className="inline-block rounded-md bg-blue-50 px-1.5 py-0.5 font-bold text-blue-700 mr-1.5">
                                                    {it?.jenisLuaran || 'Prestasi'}
                                                </span>
                                                {it?.tingkat ? `${it.tingkat} • ` : ''}{it?.tahun || '-'}
                                            </div>
                                        </div>
                                    ),
                                },
                                {
                                    key: 'status',
                                    label: 'Status Validasi',
                                    className: 'text-center',
                                    render: (it) => <Badge status={it?.status || 'pending'} />,
                                },
                                {
                                    label: 'Aksi',
                                    className: 'text-right',
                                    render: (it) => {
                                        const isEditable = it?.status === 'pending' || it?.status === 'ditolak';
                                        return (
                                            <div className="flex items-center justify-end gap-1">
                                                <button
                                                    onClick={() => setDetailItem(it)}
                                                    title="Lihat Detail & Bukti"
                                                    className="rounded-lg p-1 text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                                                >
                                                    <i className="bi bi-eye text-sm" />
                                                </button>

                                                {isEditable && (
                                                    <>
                                                        <button
                                                            onClick={() => openEdit(it)}
                                                            title="Edit Luaran"
                                                            className="rounded-lg p-1 text-amber-600 hover:bg-amber-50 transition cursor-pointer"
                                                        >
                                                            <i className="bi bi-pencil-square text-sm" />
                                                        </button>
                                                        <button
                                                            onClick={() => hapus(it)}
                                                            title="Hapus Luaran"
                                                            className="rounded-lg p-1 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                                        >
                                                            <i className="bi bi-trash text-sm" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        );
                                    },
                                },
                            ]}
                            emptyTitle="Belum ada luaran atau prestasi yang tercatat"
                        />
                    </div>
                </div>
            </div>

            {/* Modal Detail Luaran */}
            {detailItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <h4 className="font-bold text-slate-800 text-base">{detailItem.judul}</h4>
                                <span className="text-xs text-slate-400">
                                    {detailItem.jenisLuaran} • {detailItem.tahun || '-'}
                                </span>
                            </div>
                            <button
                                onClick={() => setDetailItem(null)}
                                className="text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <i className="bi bi-x-lg text-lg" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-xs">
                            <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3">
                                <div>
                                    <span className="text-slate-400 block">Tingkat:</span>
                                    <span className="font-semibold text-slate-700">{detailItem.tingkat || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block">Status Validasi:</span>
                                    <div className="mt-0.5"><Badge status={detailItem.status || 'pending'} /></div>
                                </div>
                            </div>

                            {detailItem.deskripsi && (
                                <div>
                                    <span className="font-semibold text-slate-700 block mb-1">Deskripsi Kegiatan:</span>
                                    <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                                        {detailItem.deskripsi}
                                    </p>
                                </div>
                            )}

                            {detailItem.fileBukti ? (
                                <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3">
                                    <span className="font-semibold text-slate-700 block mb-1">File Bukti Terlampir:</span>
                                    <a
                                        href={getFileUrl(detailItem.fileBukti)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2196f3] hover:underline"
                                    >
                                        <i className="bi bi-file-earmark-arrow-down" /> Buka / Unduh Berkas Bukti
                                    </a>
                                </div>
                            ) : (
                                <div className="text-slate-400 italic">Tidak ada file bukti terlampir.</div>
                            )}
                        </div>

                        <div className="mt-5 flex justify-end">
                            <button
                                onClick={() => setDetailItem(null)}
                                className="rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Edit Luaran */}
            {editItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h4 className="font-bold text-slate-800 text-base">Edit Data Luaran</h4>
                            <button onClick={() => setEditItem(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                                <i className="bi bi-x-lg text-lg" />
                            </button>
                        </div>

                        <form onSubmit={submitEdit} className="mt-4 space-y-3">
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Nama / Judul Kegiatan *</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            editForm.setData((prev) => ({
                                                ...prev,
                                                judul: appendSpeechText(prev.judul, text),
                                            }));
                                        }}
                                        title="Bicara untuk mengisi nama kegiatan"
                                    />
                                </div>
                                <input
                                    value={editForm.data.judul}
                                    onChange={(e) => editForm.setData('judul', e.target.value)}
                                    required
                                    className={input}
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 mb-1 block">Kategori Luaran *</label>
                                <select
                                    value={editForm.data.jenisLuaran}
                                    onChange={(e) => editForm.setData('jenisLuaran', e.target.value)}
                                    className={input}
                                >
                                    {editForm.data.jenisLuaran && !KATEGORI_LUARAN.includes(editForm.data.jenisLuaran) && (
                                        <option value={editForm.data.jenisLuaran}>{editForm.data.jenisLuaran} (Tersimpan)</option>
                                    )}
                                    {KATEGORI_LUARAN.map((j) => (
                                        <option key={j} value={j}>{j}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Tingkat Prestasi</label>
                                <div className="flex flex-wrap gap-1 mb-1.5">
                                    {TINGKAT_OPTIONS.map((t) => (
                                        <button
                                            type="button"
                                            key={t}
                                            onClick={() => editForm.setData('tingkat', t)}
                                            className={`rounded-lg px-2 py-0.5 text-[11px] font-bold transition cursor-pointer ${
                                                editForm.data.tingkat === t
                                                    ? 'bg-[#2196f3] text-white'
                                                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                            }`}
                                        >
                                            {t}
                                        </button>
                                    ))}
                                </div>
                                <select
                                    value={editForm.data.tingkat}
                                    onChange={(e) => editForm.setData('tingkat', e.target.value)}
                                    className={input}
                                >
                                    <option value="">-- Pilih Tingkat Prestasi --</option>
                                    {editForm.data.tingkat && !TINGKAT_OPTIONS.includes(editForm.data.tingkat) && (
                                        <option value={editForm.data.tingkat}>{editForm.data.tingkat} (Tersimpan)</option>
                                    )}
                                    {TINGKAT_OPTIONS.map((t) => (
                                        <option key={t} value={t}>{t}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Tahun Perolehan (TS)</label>
                                <input
                                    type="text"
                                    list="daftar-ts-mhs-luaran"
                                    value={editForm.data.tahun}
                                    onChange={(e) => editForm.setData('tahun', e.target.value)}
                                    placeholder="Contoh: 2026/2027 Ganjil"
                                    className={input}
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 block mb-1">Ganti File Bukti (Opsional)</label>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                                    onChange={(e) => editForm.setData('fileBukti', e.target.files[0])}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#2196f3] hover:file:bg-blue-100 cursor-pointer"
                                />
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Deskripsi Singkat</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            editForm.setData((prev) => ({
                                                ...prev,
                                                deskripsi: appendSpeechText(prev.deskripsi, text),
                                            }));
                                        }}
                                        title="Bicara untuk mendikte deskripsi"
                                    />
                                </div>
                                <textarea
                                    value={editForm.data.deskripsi}
                                    onChange={(e) => editForm.setData('deskripsi', e.target.value)}
                                    rows="3"
                                    className={input}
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
