import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import Badge from '../../Components/Badge';
import DataTable from '../../Components/DataTable';
import VoiceInputButton, { appendSpeechText } from '../../Components/VoiceInputButton';
import TextToSpeechButton from '../../Components/TextToSpeechButton';

const QUICK_PRESETS = [
    {
        icon: 'bi-building',
        label: 'Antrean Lift Viktor',
        kategori: 'Fasilitas & Aksesibilitas',
        subjek: 'Kendala Antrean Panjang & Prioritas Lift Gedung Viktor',
        pesan: 'Mohon bantuan dan penertiban prioritas akses lift bagi mahasiswa disabilitas di Gedung Viktor, terutama pada jam pergantian perkuliahan.',
    },
    {
        icon: 'bi-universal-access',
        label: 'Ramp Kursi Roda',
        kategori: 'Fasilitas & Aksesibilitas',
        subjek: 'Akses Ramp Jalur Kursi Roda Terhalang / Licin',
        pesan: 'Akses jalur ramp kursi roda menuju lobi/gedung terhalang kendaraan/licin saat hujan. Mohon perhatian fasilitas aksesibilitas.',
    },
    {
        icon: 'bi-person-arms-up',
        label: 'Juru Bahasa Isyarat',
        kategori: 'Pendampingan Ujian / Kuliah',
        subjek: 'Permohonan Juru Bahasa Isyarat (JBI) di Kelas',
        pesan: 'Saya memohon bantuan ketersediaan JBI untuk mendampingi penyampaian materi perkuliahan tatap muka di ruang kelas.',
    },
    {
        icon: 'bi-book',
        label: 'Modul Screen Reader',
        kategori: 'Akademik',
        subjek: 'Kebutuhan Materi Kuliah Ramah Screen Reader',
        pesan: 'Mohon bantuan koordinasi dosen pengampu agar bahan tayang/materi perkuliahan disediakan dalam format teks digital yang terbaca screen reader.',
    },
    {
        icon: 'bi-stopwatch',
        label: 'Waktu Tambahan Ujian',
        kategori: 'Pendampingan Ujian / Kuliah',
        subjek: 'Permohonan Dispensasi Tambahan Waktu Ujian',
        pesan: 'Sehubungan dengan kendala motorik, saya memohon dispensasi penambahan durasi waktu pengerjaan ujian tertulis/praktik.',
    },
    {
        icon: 'bi-people',
        label: 'Konseling Sebaya',
        kategori: 'Layanan Disabilitas',
        subjek: 'Permohonan Konseling & Pendamping Teman Sebaya',
        pesan: 'Saya ingin mengajukan jadwal konsultasi konseling serta pendampingan belajar bersama volunteer LLD UNPAM.',
    },
];

const KATEGORI_ASPIRASI = [
    'Akademik',
    'Fasilitas & Aksesibilitas',
    'Layanan Disabilitas',
    'Pendampingan Ujian / Kuliah',
    'Beasiswa & Administrasi',
    'Lainnya',
];

export default function Aspirasi({ mahasiswa = {}, aspirasi = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(aspirasi) ? aspirasi : [];

    const diajukanCount = rows.filter((r) => !r?.status || r?.status === 'Diajukan' || r?.status === 'Dikirim').length;
    const diprosesCount = rows.filter((r) => r?.status === 'Diproses').length;
    const selesaiCount = rows.filter((r) => r?.status === 'Selesai').length;

    const searchParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const initialSubjek = searchParams?.get('subjek') || '';
    const initialKategori = searchParams?.get('kategori') || 'Akademik';
    const initialPesan = searchParams?.get('pesan') || '';

    const form = useForm({
        subjek: initialSubjek,
        kategori: initialKategori,
        pesan: initialPesan,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/mahasiswa/aspirasi', {
            onSuccess: () => form.reset('subjek', 'pesan'),
        });
    };

    const [detailItem, setDetailItem] = useState(null);

    const input = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2196f3] focus:ring-2 focus:ring-blue-100 transition';

    return (
        <AdminLayout title="Kelola Aspirasi Mahasiswa">
            <div className="mb-4">
                <h2 className="text-xl font-bold text-slate-800">Kelola Aspirasi & Kebutuhan Layanan</h2>
                <p className="text-xs text-slate-500">
                    Sampaikan aspirasi, kendala perkuliahan, kebutuhan pendampingan, atau masukan fasilitas langsung kepada pihak Lembaga Layanan Disabilitas.
                </p>
            </div>

            {/* Statistik Status Aspirasi KAK 8.5.2.e */}
            <div className="mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl border border-blue-200/70 bg-blue-50/80 p-3.5 text-center shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-blue-800">Diajukan</span>
                    <div className="mt-1 text-2xl font-bold text-blue-900">{diajukanCount}</div>
                </div>
                <div className="rounded-2xl border border-yellow-200/70 bg-yellow-50/80 p-3.5 text-center shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-yellow-800">Sedang Diproses</span>
                    <div className="mt-1 text-2xl font-bold text-yellow-900">{diprosesCount}</div>
                </div>
                <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/80 p-3.5 text-center shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800">Selesai / Ditanggapi</span>
                    <div className="mt-1 text-2xl font-bold text-emerald-900">{selesaiCount}</div>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-12">
                {/* Form Kirim Aspirasi (KAK 8.5.2.e) */}
                <div className="lg:col-span-5">
                    <form onSubmit={submit} className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
                        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                            <i className="bi bi-chat-left-dots text-[#2196f3]" /> Buat Aspirasi Baru
                        </h3>
                        <p className="text-xs text-slate-500 mb-3">Tuliskan kendala atau permohonan layanan secara jelas.</p>

                        {/* Pilihan Cepat Kebutuhan / Template Inklusif */}
                        <div className="mb-3 rounded-xl bg-slate-50 p-2.5 border border-slate-200/80">
                            <span className="text-[11px] font-bold text-slate-700 block mb-1.5">
                                <i className="bi bi-lightning-charge-fill text-amber-500 mr-1" />
                                Template Kendala Umum (Tinggal Klik):
                            </span>
                            <div className="flex flex-wrap gap-1">
                                {QUICK_PRESETS.map((p) => (
                                    <button
                                        type="button"
                                        key={p.label}
                                        onClick={() => {
                                            form.setData({
                                                kategori: p.kategori,
                                                subjek: p.subjek,
                                                pesan: p.pesan,
                                            });
                                        }}
                                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 hover:border-blue-400 hover:text-blue-600 px-2 py-1 text-[11px] text-slate-700 font-medium transition cursor-pointer text-left shadow-2xs"
                                    >
                                        <i className={`bi ${p.icon} text-[#2196f3]`} />
                                        <span>{p.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Subjek Aspirasi *</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                subjek: appendSpeechText(prev.subjek, text),
                                            }));
                                        }}
                                        title="Bicara untuk mengisi subjek"
                                    />
                                </div>
                                <input
                                    value={form.data.subjek}
                                    onChange={(e) => form.setData('subjek', e.target.value)}
                                    placeholder="Contoh: Kebutuhan pendampingan ujian tatap muka"
                                    required
                                    className={input}
                                />
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 mb-1 block">Kategori Aspirasi *</label>
                                <select
                                    value={form.data.kategori}
                                    onChange={(e) => form.setData('kategori', e.target.value)}
                                    className={input}
                                >
                                    {KATEGORI_ASPIRASI.map((k) => (
                                        <option key={k} value={k}>{k}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="text-xs font-semibold text-slate-700">Isi Aspirasi / Keluhan *</label>
                                    <VoiceInputButton
                                        onTranscript={(text) => {
                                            form.setData((prev) => ({
                                                ...prev,
                                                pesan: appendSpeechText(prev.pesan, text),
                                            }));
                                        }}
                                        title="Bicara untuk mendikte pesan"
                                    />
                                </div>
                                <textarea
                                    value={form.data.pesan}
                                    onChange={(e) => form.setData('pesan', e.target.value)}
                                    rows="5"
                                    placeholder="Jelaskan kebutuhan, kendala yang dihadapi, atau masukan yang ingin disampaikan..."
                                    required
                                    className={input}
                                />
                            </div>

                            <button
                                disabled={form.processing}
                                className="w-full rounded-xl bg-[#2196f3] hover:bg-[#1976d2] py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50"
                            >
                                <i className="bi bi-send mr-1" /> Kirim Aspirasi ke LLD
                            </button>
                        </div>
                    </form>
                </div>

                {/* Tabel Riwayat Aspirasi Mahasiswa (KAK 8.5.2.e) */}
                <div className="lg:col-span-7">
                    <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-bold text-slate-800 text-sm">Riwayat Aspirasi Saya</h3>
                            <span className="text-xs text-slate-500">{rows.length} total pesan</span>
                        </div>

                        <DataTable
                            perPage={5}
                            data={rows}
                            searchable={rows.length > 3}
                            placeholder="Cari aspirasi..."
                            columns={[
                                {
                                    label: 'Aspirasi & Kategori',
                                    render: (it) => (
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-0.5">
                                                <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                                                    {it?.kategori || 'Umum'}
                                                </span>
                                                <span className="text-[11px] text-slate-400">
                                                    {it?.created_at ? (
                                                        new Date(it.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
                                                        new Date(it.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
                                                    ) : '-'}
                                                </span>
                                            </div>
                                            <div className="font-bold text-slate-800 text-xs">{it?.subjek}</div>
                                            <p className="mt-1 text-xs text-slate-600 line-clamp-2">{it?.pesan}</p>

                                            {it?.tanggapan && (
                                                <div className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50/80 p-2.5 text-xs text-emerald-900">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <span className="font-bold flex items-center gap-1 text-emerald-800">
                                                            <i className="bi bi-check2-circle" />
                                                            Tanggapan Tindak Lanjut LLD:
                                                        </span>
                                                        <TextToSpeechButton
                                                            text={`Tanggapan resmi Lembaga Layanan Disabilitas untuk aspirasi ${it.subjek}: ${it.tanggapan}`}
                                                            label="Dengar"
                                                        />
                                                    </div>
                                                    <p className="text-slate-700 whitespace-pre-wrap">{it.tanggapan}</p>
                                                </div>
                                            )}
                                        </div>
                                    ),
                                },
                                {
                                    key: 'status',
                                    label: 'Status',
                                    className: 'text-right align-top',
                                    render: (it) => (
                                        <div className="flex flex-col items-end gap-1.5">
                                            <Badge status={it?.status || 'Diajukan'} />
                                            <button
                                                onClick={() => setDetailItem(it)}
                                                className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
                                            >
                                                Lihat Detail
                                            </button>
                                        </div>
                                    ),
                                },
                            ]}
                            emptyTitle="Belum ada aspirasi yang disampaikan"
                        />
                    </div>
                </div>
            </div>

            {/* Modal Detail Aspirasi */}
            {detailItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <h4 className="font-bold text-slate-800 text-base">Detail Aspirasi</h4>
                                <small className="text-slate-500">
                                    Kategori: {detailItem.kategori} • Waktu: {detailItem.created_at ? (
                                        new Date(detailItem.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' +
                                        new Date(detailItem.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
                                    ) : '-'}
                                </small>
                            </div>
                            <button onClick={() => setDetailItem(null)} className="text-slate-400 hover:text-slate-600">
                                <i className="bi bi-x-lg" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-xs">
                            <div>
                                <span className="text-slate-500">Subjek:</span>
                                <div className="text-sm font-bold text-slate-800 mt-0.5">{detailItem.subjek}</div>
                            </div>
                            <div>
                                <span className="text-slate-500">Status Penanganan:</span>
                                <div className="mt-1"><Badge status={detailItem.status || 'Diajukan'} /></div>
                            </div>
                            <div>
                                <span className="text-slate-500">Isi Aspirasi:</span>
                                <div className="text-slate-700 bg-slate-50 p-3 rounded-xl mt-0.5 whitespace-pre-wrap border border-slate-100">
                                    {detailItem.pesan}
                                </div>
                            </div>
                            {detailItem.tanggapan ? (
                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-emerald-700 font-bold">Tanggapan Resmi LLD:</span>
                                        <TextToSpeechButton
                                            text={`Tanggapan resmi Lembaga Layanan Disabilitas untuk aspirasi ${detailItem.subjek}: ${detailItem.tanggapan}`}
                                            label="Dengarkan Tanggapan"
                                        />
                                    </div>
                                    <div className="text-emerald-900 bg-emerald-50 p-3 rounded-xl whitespace-pre-wrap border border-emerald-200">
                                        {detailItem.tanggapan}
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-xl bg-amber-50 p-2.5 text-amber-800 border border-amber-200">
                                    <i className="bi bi-clock-history mr-1" />
                                    Aspirasi sedang dalam antrean review oleh pihak Lembaga Layanan Disabilitas.
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end">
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
        </AdminLayout>
    );
}
