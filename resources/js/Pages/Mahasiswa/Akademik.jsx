import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';
import TextToSpeechButton from '../../Components/TextToSpeechButton';
import { confirmAction } from '../../lib/confirm';

export default function Akademik({ mahasiswa = {}, akademik = [] }) {
    const m = mahasiswa || {};
    const rows = Array.isArray(akademik) ? akademik : [];
    const latest = rows.length > 0 ? rows[rows.length - 1] : null;

    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [showGuide, setShowGuide] = useState(false);
    const form = useForm({
        semester: '',
        ips: '',
        ipk: '',
        fileKhs: null,
    });

    const guideTtsText = 'Panduan Mengunduh Berkas KHS dari MyUnpam. Langkah satu: buka website my.unpam.ac.id dan masuk dengan akun NIM Anda. Langkah dua: buka menu KHS pada bilah menu akademik. Langkah tiga: pilih semester yang ingin dilihat, lalu klik tombol Cetak atau Simpan PDF. Langkah empat: unggah berkas PDF tersebut ke form di portal ini agar dapat diverifikasi oleh admin Lembaga Layanan Disabilitas.';

    // Hitung proyeksi IPK kumulatif live (Σ IPS / Jumlah Semester Ditempuh)
    const calculateProjectedIpk = (newSemester, newIps) => {
        const ipsVal = parseFloat(newIps);
        if (isNaN(ipsVal) || ipsVal < 0 || ipsVal > 4) return null;

        const currentOther = rows.filter((r) => {
            if (editingItem) {
                return (r.idAkademik || r.id) !== (editingItem.idAkademik || editingItem.id);
            }
            return String(r.semester) !== String(newSemester);
        });
        const allIps = [...currentOther.map((r) => parseFloat(r.ips)).filter((v) => !isNaN(v)), ipsVal];
        if (allIps.length === 0) return ipsVal.toFixed(2);

        const sum = allIps.reduce((acc, val) => acc + val, 0);
        return (sum / allIps.length).toFixed(2);
    };

    const previewIpk = calculateProjectedIpk(form.data.semester, form.data.ips);

    const existingRecord = rows.find(
        (r) => String(r.semester) === String(form.data.semester) && (!editingItem || (r.idAkademik || r.id) !== (editingItem.idAkademik || editingItem.id))
    );

    const startEdit = (r) => {
        setEditingItem(r);
        form.setData({
            semester: r?.semester ?? '',
            ips: r?.ips != null ? String(r.ips) : '',
            ipk: r?.ipk != null ? String(r.ipk) : '',
            fileKhs: null,
        });
        setShowForm(true);
    };

    const cancelEdit = () => {
        setEditingItem(null);
        form.reset('semester', 'ips', 'ipk', 'fileKhs');
    };

    const submit = (e) => {
        e.preventDefault();
        if (editingItem) {
            form.transform((data) => ({
                ...data,
                ipk: previewIpk || data.ips,
                _method: 'PUT',
            })).post(`/mahasiswa/akademik/${editingItem.idAkademik || editingItem.id}`, {
                preserveScroll: true,
                forceFormData: true,
                onSuccess: () => {
                    setEditingItem(null);
                    form.reset('semester', 'ips', 'ipk', 'fileKhs');
                    setShowForm(false);
                },
            });
        } else {
            form.transform((data) => ({
                ...data,
                ipk: previewIpk || data.ips,
            })).post('/mahasiswa/akademik', {
                preserveScroll: true,
                forceFormData: true,
                onSuccess: () => {
                    form.reset('semester', 'ips', 'ipk', 'fileKhs');
                    setShowForm(false);
                },
            });
        }
    };

    const hapus = (id) => {
        confirmAction({
            title: 'Hapus Data Akademik',
            message: 'Apakah Anda yakin ingin menghapus data semester ini? IPK kumulatif akan dihitung ulang secara otomatis.',
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/mahasiswa/akademik/${id}`),
        });
    };

    const ipkVal = latest?.ipk != null ? Number(latest.ipk) : null;
    const isPerluMonitoring = ipkVal !== null && ipkVal < 2.75;

    return (
        <AdminLayout title="Kelola Akademik Saya">
            <div className="mb-4">
                <h2 className="text-xl font-bold text-slate-800">Perkembangan Akademik Mahasiswa</h2>
                <p className="text-xs text-slate-500">
                    Pantau riwayat Indeks Prestasi Semester (IPS), Indeks Prestasi Kumulatif (IPK), dan status verifikasi KHS dari Lembaga Layanan Disabilitas.
                </p>
            </div>

            {/* 1. Baris Metrik Akademik KAK 8.5.2.b */}
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">IPK Kumulatif</span>
                    <div className="mt-1 text-2xl font-black text-blue-600">
                        {ipkVal !== null ? ipkVal.toFixed(2) : '-'}
                    </div>
                    <span className="text-[11px] text-slate-400">Skala 4.00</span>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">IPS Terakhir</span>
                    <div className="mt-1 text-2xl font-black text-indigo-600">
                        {latest?.ips != null ? Number(latest.ips).toFixed(2) : '-'}
                    </div>
                    <span className="text-[11px] text-slate-400">Semester {latest?.semester ?? '-'}</span>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Semester Ditempuh</span>
                    <div className="mt-1 text-2xl font-black text-slate-800">
                        {rows.length} Smt
                    </div>
                    <span className="text-[11px] text-slate-400">Status: <strong className="text-emerald-600 uppercase">{m?.status || 'Aktif'}</strong></span>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Evaluasi Studi</span>
                    <div className="mt-1">
                        {isPerluMonitoring ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-lg">
                                <i className="bi bi-exclamation-triangle-fill" /> Perlu Pendampingan
                            </span>
                        ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                                <i className="bi bi-check-circle-fill" /> Memenuhi Standar
                            </span>
                        )}
                    </div>
                    <span className="text-[11px] text-slate-400 block mt-1">Monitoring LLD</span>
                </div>
            </div>

            {/* 1.1 Early Warning System (EWS) Akademik Interaktif LLD */}
            {isPerluMonitoring && (
                <div className="mb-6 rounded-3xl border-2 border-rose-300 bg-gradient-to-r from-rose-50 via-amber-50/70 to-white p-5 shadow-sm">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                        <div className="flex items-start gap-3.5">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-md shadow-rose-600/20 text-xl">
                                <i className="bi bi-bell-fill animate-bounce" />
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-black text-rose-950 text-sm sm:text-base">
                                        Peringatan Dini Akademik (Early Warning System)
                                    </h3>
                                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800 border border-rose-200">
                                        IPK: {ipkVal ? ipkVal.toFixed(2) : '-'} (Batas Standar: 2.75)
                                    </span>
                                </div>
                                <p className="text-xs text-rose-900 mt-1 max-w-2xl leading-relaxed">
                                    Indeks Prestasi Kumulatif Anda semester ini berada di bawah batas evaluasi standar. Lembaga Layanan Disabilitas (LLD) UNPAM siap memfasilitasi <strong>pendampingan belajar sebaya (tutor volunteer)</strong> dan bimbingan konseling akademik untuk mendampingi perkuliahan Anda.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto pt-2 md:pt-0 border-t md:border-t-0 border-rose-200">
                            <TextToSpeechButton
                                text={`Peringatan Dini Akademik. Capaian Indeks Prestasi Kumulatif Anda semester ini adalah ${ipkVal ? ipkVal.toFixed(2) : 'belum tercatat'}, di bawah batas standar 2.75. Lembaga Layanan Disabilitas Universitas Pamulang siap memfasilitasi pendampingan belajar sebaya atau konseling akademik untuk Anda. Silakan klik tombol Minta Pendampingan Sebaya.`}
                                label="Dengar Peringatan"
                                className="bg-white border-rose-200 text-rose-700 hover:bg-rose-50"
                            />
                            <Link
                                href={`/mahasiswa/aspirasi?kategori=Akademik&subjek=${encodeURIComponent('Permohonan Pendampingan Belajar Sebaya (EWS LLD)')}&pesan=${encodeURIComponent(`Halo Tim Lembaga Layanan Disabilitas UNPAM, saya ${m.nama || ''} (NIM: ${m.nim || '-'}) dari program studi ${m.jurusan || '-'}.\n\nBerdasarkan pantauan Early Warning System (EWS) pada semester ${latest?.semester || ''}, capaian IPK saya adalah ${ipkVal ? ipkVal.toFixed(2) : '-'} (di bawah 2.75).\n\nSaya memohon bantuan fasilitasi pendampingan belajar / tutor sebaya (peer tutor) dari rekan volunteer LLD untuk membantu memahami materi perkuliahan.`)}`}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition cursor-pointer"
                            >
                                <i className="bi bi-people-fill" />
                                <span>🤝 Minta Pendampingan Sebaya</span>
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* 2. Visual Grafik Tren Akademik per Semester (KAK 8.5.2.b) */}
            {rows.length > 0 && (
                <div className="mb-6 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h4 className="font-bold text-slate-800 text-sm">Grafik Perkembangan Nilai Akademik</h4>
                            <small className="text-slate-500">Tren capaian IPK kumulatif dari semester ke semester</small>
                        </div>
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#2196f3]">
                            Riwayat Studi
                        </span>
                    </div>

                    <div className="flex items-end justify-between gap-3 h-36 pt-6 pb-2 px-2 border-b border-slate-100 overflow-x-auto">
                        {rows.map((r) => {
                            const val = Number(r?.ipk || 0);
                            const hPercent = Math.min(100, Math.max(15, Math.round((val / 4.0) * 100)));
                            return (
                                <div key={r?.semester} className="flex flex-1 flex-col items-center gap-1 group min-w-[40px]">
                                    <span className="text-[11px] font-bold text-slate-600 group-hover:text-blue-600 transition">
                                        {val.toFixed(2)}
                                    </span>
                                    <div className="w-full max-w-[28px] bg-slate-100 rounded-t-lg overflow-hidden flex flex-col justify-end h-24">
                                        <div
                                            className="w-full bg-gradient-to-t from-[#2196f3] to-sky-400 rounded-t-lg transition-all duration-500"
                                            style={{ height: `${hPercent}%` }}
                                        />
                                    </div>
                                    <span className="text-[11px] text-slate-500 font-medium">
                                        Smt {r?.semester}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* 3. Tabel Riwayat Akademik & Form Input */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
                    <div>
                        <h3 className="font-bold text-slate-800 text-sm">Riwayat Perkembangan Akademik</h3>
                        <p className="text-xs text-slate-500">Daftar IPS dan IPK resmi yang tercatat di sistem LLD Universitas Pamulang.</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
                        <button
                            type="button"
                            onClick={() => setShowGuide(!showGuide)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                        >
                            <i className="bi bi-question-circle-fill text-blue-600" />
                            <span>{showGuide ? 'Tutup Panduan' : 'Cara Ambil KHS MyUnpam'}</span>
                        </button>

                        <button
                            onClick={() => {
                                if (showForm) {
                                    cancelEdit();
                                    setShowForm(false);
                                } else {
                                    setShowForm(true);
                                }
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-bold text-[#2196f3] hover:bg-blue-100 transition cursor-pointer"
                        >
                            <i className={`bi ${showForm ? 'bi-x-lg' : 'bi-plus-circle'}`} />
                            <span>{showForm ? 'Tutup Form' : 'Input Nilai Mandiri'}</span>
                        </button>
                    </div>
                </div>

                {/* Mini Panduan Visual "Cara Download KHS dari MyUnpam" */}
                {showGuide && (
                    <div className="mb-5 rounded-3xl border-2 border-blue-200 bg-gradient-to-br from-blue-50/70 to-indigo-50/40 p-5 shadow-xs animate-in fade-in">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 border-b border-blue-100 pb-3">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-bold text-base shadow-xs">
                                    <i className="bi bi-file-earmark-pdf-fill" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-slate-800 text-xs sm:text-sm">
                                        Panduan Mengunduh Berkas KHS Resmi dari MyUnpam
                                    </h4>
                                    <p className="text-[11px] text-slate-500">Ikuti 4 langkah mudah berikut sebelum mengisi form nilai mandiri:</p>
                                </div>
                            </div>
                            <TextToSpeechButton text={guideTtsText} label="Dengar Panduan KHS" />
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
                            <div className="rounded-2xl border border-white/80 bg-white/90 p-3.5 shadow-2xs">
                                <div className="flex items-center gap-2 mb-1.5 text-blue-700 font-bold">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[11px]">1</span>
                                    <span>Buka MyUnpam</span>
                                </div>
                                <p className="text-slate-600 text-[11px] leading-relaxed">
                                    Kunjungi portal <strong>my.unpam.ac.id</strong> dan login menggunakan NIM dan kata sandi mahasiswa Anda.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/80 bg-white/90 p-3.5 shadow-2xs">
                                <div className="flex items-center gap-2 mb-1.5 text-blue-700 font-bold">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[11px]">2</span>
                                    <span>Menu Nilai / KHS</span>
                                </div>
                                <p className="text-slate-600 text-[11px] leading-relaxed">
                                    Pada navigasi samping atau dashboard akademik, pilih menu <strong>KHS (Kartu Hasil Studi)</strong>.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/80 bg-white/90 p-3.5 shadow-2xs">
                                <div className="flex items-center gap-2 mb-1.5 text-blue-700 font-bold">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[11px]">3</span>
                                    <span>Cetak / Unduh PDF</span>
                                </div>
                                <p className="text-slate-600 text-[11px] leading-relaxed">
                                    Pilih semester yang bersangkutan, lalu klik tombol <strong>Cetak / Simpan PDF KHS</strong> ke HP/laptop Anda.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-white/80 bg-white/90 p-3.5 shadow-2xs">
                                <div className="flex items-center gap-2 mb-1.5 text-emerald-700 font-bold">
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-[11px]">4</span>
                                    <span>Upload ke LLD</span>
                                </div>
                                <p className="text-slate-600 text-[11px] leading-relaxed">
                                    Unggah file PDF tersebut di form bawah ini agar IPS dan IPK Anda <strong>diverifikasi resmi</strong> oleh admin.
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                {/* Form Input Tambah / Edit Nilai Mandiri */}
                {showForm && (
                    <form onSubmit={submit} className="mb-5 rounded-2xl bg-slate-50/80 p-4 border border-slate-200/80">
                        {editingItem?.statusVerifikasi === 'ditolak' && (
                            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900 flex items-start gap-2.5">
                                <i className="bi bi-exclamation-octagon-fill text-rose-600 text-base mt-0.5 shrink-0" />
                                <div>
                                    <span className="font-bold block">Memperbaiki Berkas KHS Semester {editingItem.semester}</span>
                                    <p className="mt-0.5 text-rose-800">
                                        <strong>Catatan Admin LLD:</strong> {editingItem.catatanVerifikasi || 'Berkas KHS belum memenuhi standar verifikasi.'}
                                    </p>
                                    <span className="text-[11px] text-rose-700 block mt-1">
                                        Harap periksa kembali angka IPS dan unggah file PDF KHS resmi terbaru di bawah ini.
                                    </span>
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between mb-3 border-b border-slate-200/60 pb-2">
                            <div className="flex items-center gap-2">
                                <i className={`bi ${editingItem ? 'bi-pencil-square text-amber-500' : 'bi-plus-circle text-[#2196f3]'}`} />
                                <h4 className="font-bold text-slate-800 text-xs">
                                    {editingItem ? `Edit Nilai Akademik Semester ${editingItem.semester}` : 'Input Nilai Akademik Semester'}
                                </h4>
                            </div>
                            {editingItem && (
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                    className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 rounded-lg px-2.5 py-1 transition cursor-pointer"
                                >
                                    Batal Edit
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {/* Semester Selection dengan Pill Button Group */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Pilih Semester *</label>
                                <div className="flex flex-wrap items-center gap-1.5 mt-1.5 mb-2">
                                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => {
                                        const isSelected = String(form.data.semester) === String(s);
                                        const isFilled = rows.some((r) => Number(r.semester) === s && (!editingItem || Number(editingItem.semester) !== s));
                                        return (
                                            <button
                                                type="button"
                                                key={s}
                                                onClick={() => form.setData('semester', String(s))}
                                                className={`rounded-xl px-2.5 py-1 text-xs font-bold transition cursor-pointer flex items-center gap-1 ${
                                                    isSelected
                                                        ? 'bg-[#2196f3] text-white shadow-xs'
                                                        : isFilled
                                                        ? 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                                                        : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-400 hover:text-blue-600'
                                                }`}
                                            >
                                                <span>Smt {s}</span>
                                                {isFilled && <i className="bi bi-check2 text-[10px]" title="Sudah ada data" />}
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
                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#2196f3]"
                                />
                                {form.errors.semester && (
                                    <p className="mt-1 text-[11px] text-rose-500 font-medium">{form.errors.semester}</p>
                                )}
                                {existingRecord && !editingItem && (
                                    <div className="mt-1.5 flex items-center justify-between rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800 border border-amber-200">
                                        <span>Semester {form.data.semester} sudah terdata (IPS: {existingRecord.ips}).</span>
                                        <button
                                            type="button"
                                            onClick={() => startEdit(existingRecord)}
                                            className="font-bold underline text-amber-900 hover:text-amber-950 ml-2 cursor-pointer"
                                        >
                                            Edit Nilai Ini
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* IPS dengan Preset Cepat & Stepper */}
                            <div>
                                <label className="text-xs font-semibold text-slate-700">IPS Semester Ini *</label>
                                <div className="mt-1.5 flex items-center gap-2">
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="4"
                                        value={form.data.ips}
                                        onChange={(e) => form.setData('ips', e.target.value)}
                                        required
                                        placeholder="0.00 - 4.00"
                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#2196f3]"
                                    />
                                    <div className="flex shrink-0 items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const curr = parseFloat(form.data.ips || 0);
                                                const next = Math.max(0, curr - 0.05);
                                                form.setData('ips', next.toFixed(2));
                                            }}
                                            title="Kurangi 0.05"
                                            className="rounded-lg bg-slate-200 hover:bg-slate-300 px-2 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                                        >
                                            -
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const curr = parseFloat(form.data.ips || 0);
                                                const next = Math.min(4, curr + 0.05);
                                                form.setData('ips', next.toFixed(2));
                                            }}
                                            title="Tambah 0.05"
                                            className="rounded-lg bg-slate-200 hover:bg-slate-300 px-2 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>
                                <div className="mt-2 flex flex-wrap items-center gap-1">
                                    <span className="text-[10px] text-slate-400 font-medium mr-1">Preset:</span>
                                    {['3.00', '3.25', '3.50', '3.75', '4.00'].map((preset) => (
                                        <button
                                            type="button"
                                            key={preset}
                                            onClick={() => form.setData('ips', preset)}
                                            className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition cursor-pointer ${
                                                form.data.ips === preset
                                                    ? 'bg-indigo-600 text-white'
                                                    : 'bg-white text-indigo-700 hover:bg-indigo-50 border border-indigo-200'
                                            }`}
                                        >
                                            {preset}
                                        </button>
                                    ))}
                                </div>
                                {form.errors.ips && (
                                    <p className="mt-1 text-[11px] text-rose-500 font-medium">{form.errors.ips}</p>
                                )}
                            </div>

                            {/* IPK Kumulatif Otomatis */}
                            <div>
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold text-slate-700">IPK Kumulatif</label>
                                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                                        Otomatis Sistem
                                    </span>
                                </div>
                                <div className="relative mt-1.5">
                                    <input
                                        type="text"
                                        readOnly
                                        disabled
                                        value={previewIpk ? `${previewIpk} (Prediksi)` : 'Dihitung Otomatis'}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-100/70 pl-3 pr-28 py-2 text-xs font-bold text-blue-700 cursor-not-allowed select-none"
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-[11px] font-medium text-slate-500 pointer-events-none">
                                        <i className="bi bi-calculator text-blue-500" />
                                        <span>Σ IPS / Smt</span>
                                    </div>
                                </div>
                                <p className="mt-1 text-[10px] text-slate-400">
                                    Dihitung otomatis: jumlah seluruh IPS dibagi semester yang ditempuh.
                                </p>
                            </div>

                            {/* Upload Bukti KHS MyUNPAM */}
                            <div className="sm:col-span-3 rounded-xl bg-white p-3 border border-slate-200/80">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                                        <i className="bi bi-file-earmark-arrow-up text-blue-600" />
                                        Unggah Bukti KHS Resmi MyUNPAM
                                        <span className="text-[11px] font-normal text-slate-400">(Screenshot/PDF)</span>
                                    </label>
                                    {editingItem?.fileKhs && (
                                        <a
                                            href={`/storage/${editingItem.fileKhs}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-[11px] font-bold text-blue-600 hover:underline inline-flex items-center gap-1"
                                        >
                                            <i className="bi bi-eye" /> Lihat Bukti Sebelumnya
                                        </a>
                                    )}
                                </div>
                                <p className="text-[11px] text-slate-500 mb-2">
                                    Unggah tangkapan layar atau lembar KHS MyUNPAM agar nilai dapat diverifikasi keabsahannya oleh BAAK / LLD UNPAM (Maks 5MB, JPG/PNG/PDF).
                                </p>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => form.setData('fileKhs', e.target.files[0] || null)}
                                    className="w-full text-xs text-slate-600 file:mr-3 file:rounded-xl file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-[#2196f3] hover:file:bg-blue-100 cursor-pointer"
                                />
                                {form.errors.fileKhs && (
                                    <p className="mt-1 text-[11px] text-rose-500 font-medium">{form.errors.fileKhs}</p>
                                )}
                            </div>
                        </div>

                        <div className="mt-3 flex justify-end gap-2">
                            {editingItem && (
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                                >
                                    Batal
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={form.processing}
                                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50 ${
                                    editingItem ? 'bg-amber-600 hover:bg-amber-700' : 'bg-[#2196f3] hover:bg-[#1976d2]'
                                }`}
                            >
                                <i className={`bi ${editingItem ? 'bi-check2-circle' : 'bi-save'}`} />
                                <span>{form.processing ? 'Menyimpan...' : (editingItem ? 'Perbarui Data Nilai' : 'Simpan Data Nilai')}</span>
                            </button>
                        </div>
                    </form>
                )}

                <DataTable
                    data={rows}
                    perPage={10}
                    searchable={false}
                    columns={[
                        {
                            key: 'semester',
                            label: 'Semester',
                            render: (r) => (
                                <span className="font-bold text-slate-800 text-xs">
                                    Semester {r?.semester ?? '-'}
                                </span>
                            ),
                        },
                        {
                            key: 'ips',
                            label: 'IPS',
                            render: (r) => (
                                <span className="font-semibold text-slate-700 text-xs">
                                    {r?.ips != null ? Number(r.ips).toFixed(2) : '-'}
                                </span>
                            ),
                        },
                        {
                            key: 'ipk',
                            label: 'IPK Kumulatif',
                            render: (r) => (
                                <span className="font-bold text-blue-700 text-xs bg-blue-50 px-2 py-0.5 rounded-md">
                                    {r?.ipk != null ? Number(r.ipk).toFixed(2) : '-'}
                                </span>
                            ),
                        },
                        {
                            key: 'statusVerifikasi',
                            label: 'Verifikasi KHS',
                            render: (r) => {
                                const status = r?.statusVerifikasi || 'valid';
                                return (
                                    <div className="flex flex-col gap-1 items-start">
                                        {status === 'valid' && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                                                <i className="bi bi-patch-check-fill text-emerald-600 text-[10px]" /> Terverifikasi BAAK
                                            </span>
                                        )}
                                        {status === 'pending' && (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                                                <i className="bi bi-clock-history text-amber-600 text-[10px]" /> Menunggu Verifikasi
                                            </span>
                                        )}
                                        {status === 'ditolak' && (
                                            <div className="flex flex-col items-start gap-1">
                                                <span
                                                    className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 border border-rose-200"
                                                    title={r?.catatanVerifikasi || ''}
                                                >
                                                    <i className="bi bi-x-circle-fill text-rose-600 text-[10px]" /> KHS Ditolak Admin
                                                </span>
                                                {r?.catatanVerifikasi && (
                                                    <p className="text-[11px] text-rose-700 font-medium bg-rose-50/80 p-1.5 rounded-lg border border-rose-200 max-w-xs" title={r.catatanVerifikasi}>
                                                        <strong>Alasan:</strong> {r.catatanVerifikasi}
                                                    </p>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        startEdit(r);
                                                        setShowForm(true);
                                                        window.scrollTo({ top: 350, behavior: 'smooth' });
                                                    }}
                                                    className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1 text-[11px] font-bold shadow-2xs transition cursor-pointer mt-0.5"
                                                >
                                                    <i className="bi bi-arrow-repeat" />
                                                    <span>Perbaiki & Upload Ulang KHS</span>
                                                </button>
                                            </div>
                                        )}
                                        {r?.fileKhs && (
                                            <a
                                                href={`/storage/${r.fileKhs}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:text-blue-800 hover:underline"
                                            >
                                                <i className="bi bi-file-earmark-pdf" /> Lihat KHS
                                            </a>
                                        )}
                                    </div>
                                );
                            },
                        },
                        {
                            label: 'Status Monitoring',
                            render: (r) => {
                                const val = Number(r?.ipk ?? 4);
                                return val < 2.75 ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200">
                                        <i className="bi bi-exclamation-triangle-fill text-[10px]" /> Perlu Pendampingan
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                        <i className="bi bi-check-circle-fill text-[10px]" /> Memenuhi Standar
                                    </span>
                                );
                            },
                        },
                        {
                            label: 'Aksi',
                            className: 'text-right',
                            render: (r) => (
                                r?.statusVerifikasi === 'valid' ? (
                                    <span
                                        title="Nilai sudah diverifikasi resmi LLD/BAAK sehingga terkunci dari perubahan mandiri"
                                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500"
                                    >
                                        <i className="bi bi-lock-fill text-[10px]" /> Terkunci
                                    </span>
                                ) : (
                                    <div className="flex items-center justify-end gap-1">
                                        <button
                                            onClick={() => startEdit(r)}
                                            title="Edit Nilai Semester"
                                            className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                                        >
                                            <i className="bi bi-pencil-square text-sm" />
                                        </button>
                                        <button
                                            onClick={() => hapus(r?.idAkademik || r?.id)}
                                            title="Hapus Catatan Semester"
                                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                                        >
                                            <i className="bi bi-trash text-sm" />
                                        </button>
                                    </div>
                                )
                            ),
                        },
                    ]}
                    emptyTitle="Belum ada riwayat akademik yang tercatat"
                />
            </div>
        </AdminLayout>
    );
}
