import { useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import Badge from '../../Components/Badge';
import Modal from '../../Components/Modal';
import { formatRupiah } from '../../lib/paperSizes';
import { ANGKATAN_UNPAM } from '../../lib/indonesiaCities';

export default function Beasiswa({ beasiswa, mahasiswa = {}, isBeasiswaMaster = false, namaBeasiswa = '', pencairanList = [] }) {
    const m = mahasiswa || {};
    const b = beasiswa || null;
    const pencairanRows = Array.isArray(pencairanList) ? pencairanList : [];
    const programBeasiswa = namaBeasiswa || b?.jenisBeasiswa || m?.jalurMasuk || 'Beasiswa Disabilitas';
    const [showManualForm, setShowManualForm] = useState(false);
    const [buktiPreviewUrl, setBuktiPreviewUrl] = useState(null);

    const pencairanForm = useForm({
        kategori_dana: isBeasiswaMaster ? 'Beasiswa' : 'Dana Pelatihan',
        nama_program: isBeasiswaMaster ? programBeasiswa : 'Pelatihan / Workshop LLD UNPAM',
        periode: ANGKATAN_UNPAM[0] || '2026/2027 Ganjil',
        tanggal_terima: new Date().toISOString().substring(0, 10),
        nominal: '',
        metode_pencairan: 'Transfer Bank',
        foto_bukti: null,
        catatan: '',
    });

    const submitPencairan = (e) => {
        e.preventDefault();
        pencairanForm.post('/mahasiswa/pencairan-dana', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => pencairanForm.reset('nominal', 'foto_bukti', 'catatan'),
        });
    };

    const totalDiterima = pencairanRows
        .filter((r) => r.status_verifikasi === 'terverifikasi')
        .reduce((acc, r) => acc + Number(r.nominal || 0), 0);

    const form = useForm({
        nikKtp: b?.nikKtp || m?.nik || '',
        namaBank: b?.namaBank || '',
        noRekening: b?.noRekening || '',
        atasNama: b?.atasNama || m?.nama || '',
        jenisBeasiswa: b?.jenisBeasiswa || programBeasiswa,
        periode: b?.periode || ANGKATAN_UNPAM[0] || '2026/2027 Ganjil',
        fileBukuTabungan: null,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/mahasiswa/beasiswa', {
            forceFormData: true,
        });
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100';

    return (
        <AdminLayout title="Kelola Beasiswa & Rekening">
            {/* Banner Pengumuman Status */}
            {isBeasiswaMaster ? (
                <div className="mb-6 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-5 shadow-xs">
                    <div className="flex items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                            <i className="bi bi-award-fill text-xl" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-bold text-emerald-950">Status: Penerima Beasiswa Aktif</h3>
                                <span className="rounded-full bg-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                                    Resmi Terdaftar
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-emerald-800">
                                Anda terdaftar di database master sebagai penerima <strong>{programBeasiswa}</strong>. Silakan lengkapi atau perbarui nomor rekening dan foto buku tabungan di bawah ini untuk kelancaran pencairan beasiswa.
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="mb-6 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50/80 via-slate-50 to-indigo-50/40 p-5 shadow-xs">
                    <div className="flex items-start gap-3.5">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                            <i className="bi bi-person-badge text-xl" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-sm font-bold text-slate-900">Status Perkuliahan: Jalur Mandiri (Reguler)</h3>
                                <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-700">
                                    Mahasiswa Inklusi Aktif
                                </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                                Berdasarkan hasil asesmen PMB Inklusi dan data akademik LLD, Anda saat ini menempuh perkuliahan melalui <strong>Jalur Mandiri (Reguler)</strong>. Anda tetap mendapatkan hak layanan inklusi & pendampingan penuh dari LLD. Anda tidak diwajibkan mengisi formulir rekening beasiswa.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="grid gap-6 lg:grid-cols-3">
                {/* Informasi Status Beasiswa */}
                <div className="space-y-6 lg:col-span-1">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <h3 className="text-base font-bold text-slate-800">Status & Rekening Beasiswa</h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Informasi status penerima & verifikasi nomor rekening LLD.
                        </p>

                        <div className="mt-5 space-y-4">
                            {/* Card Status Beasiswa Master */}
                            <div className={`rounded-xl p-4 border ${isBeasiswaMaster ? 'bg-emerald-50/60 border-emerald-100' : 'bg-slate-50 border-slate-200'}`}>
                                <div className="text-xs text-slate-500 font-medium">Status Beasiswa Anda</div>
                                <div className="mt-1.5 flex items-center justify-between">
                                    <span className={`font-bold text-xs ${isBeasiswaMaster ? 'text-emerald-900' : 'text-slate-800'}`}>
                                        {isBeasiswaMaster ? programBeasiswa : (m?.jalurMasuk || 'Reguler')}
                                    </span>
                                    <Badge status={isBeasiswaMaster ? 'Disetujui' : 'Reguler'} />
                                </div>
                            </div>

                            {/* Card Status Rekening Pencairan */}
                            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                                <div className="text-xs text-slate-500 font-medium">Status Rekening Pencairan</div>
                                <div className="mt-1.5 flex items-center justify-between">
                                    {isBeasiswaMaster ? (
                                        <Badge status={b?.status || 'Belum Mengisi Rekening'} />
                                    ) : (
                                        <span className="rounded-full bg-slate-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                            Tidak Diperlukan
                                        </span>
                                    )}
                                    <span className="text-xs text-slate-400">
                                        {b?.updated_at ? new Date(b.updated_at).toLocaleDateString('id-ID') : '-'}
                                    </span>
                                </div>
                            </div>

                            {b?.catatan && (
                                <div className="rounded-xl bg-amber-50 p-4 border border-amber-200 text-amber-900 text-xs">
                                    <span className="font-semibold block mb-1">Catatan Verifikator:</span>
                                    {b.catatan}
                                </div>
                            )}

                            <div className="space-y-2 text-xs text-slate-600">
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-400">Nama Mahasiswa</span>
                                    <span className="font-semibold text-slate-700">{m?.nama}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-400">NIM</span>
                                    <span className="font-semibold text-slate-700">{m?.nim}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-400">Program Studi</span>
                                    <span className="font-semibold text-slate-700">{m?.jurusan}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-400">Disabilitas</span>
                                    <span className="font-semibold text-slate-700">{m?.disabilitas}</span>
                                </div>
                            </div>

                            {(b?.fileBukuTabungan || b?.fileSkRektor || b?.nomorSkRektor) && (
                                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5">
                                    {b?.nomorSkRektor && (
                                        <div className="text-xs text-purple-800 bg-purple-50 border border-purple-200/80 rounded-xl px-3 py-2">
                                            <span className="text-[11px] font-semibold block text-purple-600">No. SK Ketentuan Rektor</span>
                                            <span className="font-mono font-bold">{b.nomorSkRektor}</span>
                                        </div>
                                    )}
                                    {b?.fileSkRektor && (
                                        <a
                                            href={`/file/privat/beasiswa/${b.idBeasiswa}/sk_rektor`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-xs font-semibold text-purple-700 hover:underline"
                                        >
                                            <i className="bi bi-file-earmark-ruled text-base" />
                                            Unduh SK Ketentuan Penerimaan Beasiswa Rektor
                                        </a>
                                    )}
                                    {b?.fileBukuTabungan && (
                                        <a
                                            href={`/file/privat/beasiswa/${b.idBeasiswa}/buku_tabungan`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-xs font-semibold text-[#2563eb] hover:underline"
                                        >
                                            <i className="bi bi-file-earmark-pdf text-base" />
                                            Lihat Scan Buku Tabungan
                                        </a>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Kolom Kanan: Edukasi Alur Mandiri ATAU Form Rekening */}
                <div className="lg:col-span-2">
                    {!isBeasiswaMaster && !showManualForm ? (
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-6">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-4">
                                <div>
                                    <h3 className="text-base font-bold text-slate-800">Status & Ketentuan Beasiswa LLD</h3>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Informasi alur seleksi beasiswa dan panduan bagi mahasiswa jalur mandiri.
                                    </p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 self-start rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                    <i className="bi bi-info-circle text-xs" />
                                    Jalur Mandiri (Reguler)
                                </span>
                            </div>

                            {/* Penjelasan Status Mandiri */}
                            <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 text-xs text-slate-700 leading-relaxed">
                                <div className="font-semibold text-blue-900 mb-1 flex items-center gap-2">
                                    <i className="bi bi-shield-check text-blue-600 text-sm" />
                                    Apakah Mahasiswa Mandiri Tetap Mendapatkan Layanan LLD?
                                </div>
                                <p>
                                    <strong>Tentu saja!</strong> Seluruh mahasiswa disabilitas UNPAM, baik jalur <strong>Beasiswa</strong> maupun <strong>Mandiri (Reguler)</strong>, memiliki hak yang sama terhadap seluruh fasilitas dan pendampingan Lembaga Layanan Disabilitas (LLD), mencakup: pendampingan juru bahasa isyarat, konseling, bimbingan akademik, asistensi ujian, serta advokasi dispensasi perkuliahan.
                                </p>
                            </div>

                            {/* Alur Seleksi Beasiswa vs Mandiri */}
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Alur Seleksi PMB Disabilitas UNPAM
                                </h4>
                                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-xs font-bold text-[#2563eb]">
                                            1
                                        </div>
                                        <h5 className="mt-2 text-xs font-bold text-slate-800">Pendaftaran & Asesmen</h5>
                                        <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                                            Calon mahasiswa mengikuti tes bakat dan asesmen ragam disabilitas oleh tim LLD & PMB UNPAM.
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-xs font-bold text-emerald-700">
                                            2
                                        </div>
                                        <h5 className="mt-2 text-xs font-bold text-slate-800">Lolos Seleksi Beasiswa</h5>
                                        <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                                            Peserta yang lolos kuota beasiswa yayasan/KIP ditetapkan via SK Rektor & mengisi rekening untuk pencairan.
                                        </p>
                                    </div>

                                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-4">
                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-100 text-xs font-bold text-indigo-700">
                                            3
                                        </div>
                                        <h5 className="mt-2 text-xs font-bold text-slate-800">Jalur Mandiri (Reguler)</h5>
                                        <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                                            Peserta di luar kuota beasiswa tetap diterima kuliah mandiri dengan hak pendampingan inklusi penuh LLD.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Opsi & Rekomendasi Langkah Selanjutnya */}
                            <div className="border-t border-slate-100 pt-5">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                    Langkah & Opsi Mahasiswa Mandiri
                                </h4>
                                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                    <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 hover:border-blue-200 transition">
                                        <div>
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                                                <i className="bi bi-file-earmark-text text-[#2563eb]" />
                                                Minta Rekomendasi Beasiswa
                                            </div>
                                            <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed">
                                                Jika Anda memiliki prestasi akademik atau ingin mendaftar beasiswa eksternal (Pemda, BAZNAS, dsb.), Anda dapat meminta surat rekomendasi resmi dari LLD.
                                            </p>
                                        </div>
                                        <Link
                                            href="/mahasiswa/surat"
                                            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-50 px-3 py-2 text-xs font-semibold text-[#2563eb] hover:bg-blue-100 transition"
                                        >
                                            <i className="bi bi-envelope-plus" />
                                            <span>Ajukan Permohonan Surat</span>
                                        </Link>
                                    </div>

                                    <div className="flex flex-col justify-between rounded-xl border border-slate-200 p-4 hover:border-blue-200 transition">
                                        <div>
                                            <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                                                <i className="bi bi-chat-dots text-amber-600" />
                                                Klarifikasi Status Penetapan
                                            </div>
                                            <p className="mt-1.5 text-[11px] text-slate-500 leading-relaxed">
                                                Jika Anda telah resmi dinyatakan lolos beasiswa melalui SK Rektor namun status sistem masih 'Reguler', hubungi admin LLD untuk sinkronisasi data.
                                            </p>
                                        </div>
                                        <div className="mt-4 flex items-center gap-2">
                                            <Link
                                                href="/mahasiswa/aspirasi"
                                                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 transition"
                                            >
                                                <i className="bi bi-send" />
                                                <span>Kirim Aspirasi</span>
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => setShowManualForm(true)}
                                                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                                                title="Buka form jika Anda telah memiliki SK beasiswa"
                                            >
                                                Input Rekening
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={submit} className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                                <div>
                                    <h3 className="text-base font-bold text-slate-800">Formulir Rekening & Data Beasiswa</h3>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Pastikan nomor rekening masih aktif dan atas nama mahasiswa sendiri.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563eb]">
                                        TS: {form.data.periode || ANGKATAN_UNPAM[0]}
                                    </span>
                                    {!isBeasiswaMaster && (
                                        <button
                                            type="button"
                                            onClick={() => setShowManualForm(false)}
                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                        >
                                            <i className="bi bi-x" />
                                            Tutup Form
                                        </button>
                                    )}
                                </div>
                            </div>

                            {!isBeasiswaMaster && (
                                <div className="mt-4 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                                    <strong>Perhatian:</strong> Status Anda di sistem saat ini adalah <strong>Jalur Mandiri (Reguler)</strong>. Pengisian nomor rekening ini hanya disarankan jika Anda telah menerima SK Penetapan Beasiswa resmi dari pihak UNPAM atau LLD.
                                </div>
                            )}

                        <div className="mt-5 grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="text-xs font-semibold text-slate-700">
                                    NIK KTP <span className="text-[11px] text-slate-400 font-normal">(Maks. 16 digit angka)</span>
                                </label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={16}
                                    value={form.data.nikKtp}
                                    onChange={(e) => form.setData('nikKtp', e.target.value.replace(/\D/g, '').slice(0, 16))}
                                    placeholder="16 digit NIK KTP"
                                    className={`mt-1.5 ${inputClass}`}
                                />
                                {form.errors.nikKtp && <p className="mt-1 text-xs text-rose-500">{form.errors.nikKtp}</p>}
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700">Jenis Beasiswa</label>
                                <input
                                    type="text"
                                    value={form.data.jenisBeasiswa}
                                    onChange={(e) => form.setData('jenisBeasiswa', e.target.value)}
                                    placeholder="Contoh: Beasiswa Disabilitas UNPAM"
                                    className={`mt-1.5 ${inputClass}`}
                                />
                            </div>

                            <div className="sm:col-span-2">
                                <label className="text-xs font-semibold text-slate-700">Periode Tahun Semester (TS)</label>
                                <select
                                    value={form.data.periode}
                                    onChange={(e) => form.setData('periode', e.target.value)}
                                    className={`mt-1.5 ${inputClass}`}
                                >
                                    {form.data.periode && !ANGKATAN_UNPAM.includes(form.data.periode) && (
                                        <option value={form.data.periode}>{form.data.periode}</option>
                                    )}
                                    {ANGKATAN_UNPAM.map((ts) => (
                                        <option key={ts} value={ts}>{ts}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700">
                                    Nama Bank <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={form.data.namaBank}
                                    onChange={(e) => form.setData('namaBank', e.target.value)}
                                    required
                                    className={`mt-1.5 ${inputClass}`}
                                >
                                    <option value="">Pilih Bank</option>
                                    <option value="Bank BCA">Bank BCA</option>
                                    <option value="Bank Mandiri">Bank Mandiri</option>
                                    <option value="Bank BNI">Bank BNI</option>
                                    <option value="Bank BRI">Bank BRI</option>
                                    <option value="Bank BSI">Bank Syariah Indonesia (BSI)</option>
                                    <option value="Bank Banten">Bank Banten</option>
                                    <option value="Bank DKI">Bank DKI</option>
                                    <option value="Bank Lainnya">Bank Lainnya</option>
                                </select>
                                {form.errors.namaBank && <p className="mt-1 text-xs text-rose-500">{form.errors.namaBank}</p>}
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700">
                                    Nomor Rekening <span className="text-rose-500">*</span> <span className="text-[11px] text-slate-400 font-normal">(Angka saja)</span>
                                </label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={25}
                                    value={form.data.noRekening}
                                    onChange={(e) => form.setData('noRekening', e.target.value.replace(/\D/g, '').slice(0, 25))}
                                    placeholder="Nomor rekening bank"
                                    required
                                    className={`mt-1.5 ${inputClass}`}
                                />
                                {form.errors.noRekening && <p className="mt-1 text-xs text-rose-500">{form.errors.noRekening}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="text-xs font-semibold text-slate-700">
                                    Nama Pemilik Rekening (Sesuai Buku Tabungan) <span className="text-rose-500">*</span> <span className="text-[11px] text-slate-400 font-normal">(Tanpa angka/simbol)</span>
                                </label>
                                <input
                                    type="text"
                                    maxLength={100}
                                    value={form.data.atasNama}
                                    onChange={(e) => form.setData('atasNama', e.target.value.replace(/[^a-zA-Z\s.,'`-]/g, '').slice(0, 100))}
                                    placeholder="Nama pemilik rekening sesuai buku tabungan"
                                    required
                                    className={`mt-1.5 ${inputClass}`}
                                />
                                {form.errors.atasNama && <p className="mt-1 text-xs text-rose-500">{form.errors.atasNama}</p>}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="text-xs font-semibold text-slate-700">
                                    Unggah Scan Halaman Depan Buku Tabungan / E-Statement
                                </label>
                                <p className="text-[11px] text-slate-500 mb-1.5">
                                    Format file: PDF, JPG, PNG (Maksimal 5MB). Harus memperlihatkan nomor rekening dan nama pemilik dengan jelas.
                                </p>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => form.setData('fileBukuTabungan', e.target.files[0])}
                                    className={`mt-1 ${inputClass} file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#2563eb] hover:file:bg-blue-100`}
                                />
                                {form.errors.fileBukuTabungan && <p className="mt-1 text-xs text-rose-500">{form.errors.fileBukuTabungan}</p>}
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                            >
                                <i className="bi bi-send-fill" />
                                <span>{form.processing ? 'Menyimpan...' : 'Simpan & Kirim Verifikasi'}</span>
                            </button>
                        </div>
                    </form>
                    )}
                </div>
            </div>

            {/* Pencatatan Penerimaan Uang Beasiswa & Dana Pelatihan */}
            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <form onSubmit={submitPencairan} className="lg:col-span-1 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
                    <div className="border-b border-slate-100 pb-3">
                        <h3 className="text-base font-bold text-slate-800 flex items-center gap-2">
                            <i className="bi bi-cash-stack text-emerald-600" />
                            Catat Penerimaan Beasiswa &amp; Dana Pelatihan
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Catat tanggal penerimaan, nominal, dan unggah foto bukti uang telah diterima.
                        </p>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Jenis Dana *</label>
                        <select
                            value={pencairanForm.data.kategori_dana}
                            onChange={(e) => pencairanForm.setData('kategori_dana', e.target.value)}
                            className={inputClass}
                        >
                            <option value="Beasiswa">Beasiswa</option>
                            <option value="Dana Pelatihan">Dana Pelatihan</option>
                            <option value="Bantuan Lainnya">Bantuan Lainnya</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Program / Kegiatan *</label>
                        <input
                            type="text"
                            required
                            value={pencairanForm.data.nama_program}
                            onChange={(e) => pencairanForm.setData('nama_program', e.target.value)}
                            placeholder="Contoh: Beasiswa Sasmita / Pelatihan JBI"
                            className={inputClass}
                        />
                        {pencairanForm.errors.nama_program && <p className="mt-1 text-xs text-rose-500">{pencairanForm.errors.nama_program}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tgl Diterima *</label>
                            <input
                                type="date"
                                required
                                value={pencairanForm.data.tanggal_terima}
                                onChange={(e) => pencairanForm.setData('tanggal_terima', e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Periode TS</label>
                            <input
                                list="mhs-ts-pencairan"
                                value={pencairanForm.data.periode}
                                onChange={(e) => pencairanForm.setData('periode', e.target.value)}
                                className={inputClass}
                            />
                            <datalist id="mhs-ts-pencairan">
                                {ANGKATAN_UNPAM.map((a) => <option key={a} value={a} />)}
                            </datalist>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Jumlah Uang Diterima (Rp) *</label>
                        <input
                            type="number"
                            min="1000"
                            required
                            value={pencairanForm.data.nominal}
                            onChange={(e) => pencairanForm.setData('nominal', e.target.value)}
                            placeholder="Contoh: 1500000"
                            className={inputClass}
                        />
                        {pencairanForm.data.nominal > 0 && (
                            <span className="text-[11px] font-bold text-emerald-700 mt-0.5 block">
                                {formatRupiah(pencairanForm.data.nominal)}
                            </span>
                        )}
                        {pencairanForm.errors.nominal && <p className="mt-1 text-xs text-rose-500">{pencairanForm.errors.nominal}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Metode Penerimaan</label>
                        <select
                            value={pencairanForm.data.metode_pencairan}
                            onChange={(e) => pencairanForm.setData('metode_pencairan', e.target.value)}
                            className={inputClass}
                        >
                            <option value="Transfer Bank">Transfer Bank</option>
                            <option value="Tunai / Penyerahan Langsung">Tunai / Penyerahan Langsung</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                            Foto Bukti Uang Telah Diterima <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="file"
                            required
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            onChange={(e) => pencairanForm.setData('foto_bukti', e.target.files[0])}
                            className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-2.5 file:py-1 file:text-xs file:font-bold file:text-emerald-700"
                        />
                        {pencairanForm.errors.foto_bukti && <p className="mt-1 text-xs text-rose-500">{pencairanForm.errors.foto_bukti}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan (Opsional)</label>
                        <input
                            type="text"
                            value={pencairanForm.data.catatan}
                            onChange={(e) => pencairanForm.setData('catatan', e.target.value)}
                            placeholder="Keterangan pencairan tahap 1 / pelatihan..."
                            className={inputClass}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={pencairanForm.processing}
                        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 transition cursor-pointer disabled:opacity-50"
                    >
                        <i className="bi bi-check-circle-fill" />
                        <span>{pencairanForm.processing ? 'Mengirim...' : 'Simpan Catatan & Foto Bukti'}</span>
                    </button>
                </form>

                {/* Riwayat Penerimaan Dana Mahasiswa */}
                <div className="lg:col-span-2 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
                        <div>
                            <h3 className="text-base font-bold text-slate-800">Riwayat Penerimaan Beasiswa &amp; Dana Pelatihan</h3>
                            <p className="text-xs text-slate-500">Seluruh pencairan beasiswa dan dana pelatihan yang tercatat pada akun Anda.</p>
                        </div>
                        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs">
                            <span className="text-emerald-700 font-medium">Total Terverifikasi: </span>
                            <strong className="text-emerald-900 font-black">{formatRupiah(totalDiterima)}</strong>
                        </div>
                    </div>

                    {pencairanRows.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-xs text-slate-400">
                            Belum ada pencatatan penerimaan uang beasiswa atau dana pelatihan. Silakan isi form di samping saat Anda menerima pencairan dana.
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {pencairanRows.map((item) => (
                                <div key={item.id} className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                                                item.kategori_dana === 'Beasiswa' ? 'bg-blue-100 text-blue-800' :
                                                item.kategori_dana === 'Dana Pelatihan' ? 'bg-indigo-100 text-indigo-800' :
                                                'bg-teal-100 text-teal-800'
                                            }`}>
                                                {item.kategori_dana}
                                            </span>
                                            <span className="text-xs font-bold text-slate-800">{item.nama_program}</span>
                                        </div>
                                        <div className="text-[11px] text-slate-500">
                                            Tanggal Terima: <strong>{item.tanggal_terima ? new Date(item.tanggal_terima).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}</strong>
                                            {' '}• {item.metode_pencairan} {item.periode ? `• ${item.periode}` : ''}
                                        </div>
                                        {item.catatan && <div className="text-[11px] text-slate-500 italic">{item.catatan}</div>}
                                    </div>

                                    <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
                                        <div className="text-base font-black text-emerald-700">{formatRupiah(item.nominal)}</div>
                                        <div className="flex items-center gap-2">
                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                item.status_verifikasi === 'terverifikasi' ? 'bg-emerald-100 text-emerald-800' :
                                                item.status_verifikasi === 'ditolak' ? 'bg-rose-100 text-rose-700' :
                                                'bg-amber-100 text-amber-800'
                                            }`}>
                                                {item.status_verifikasi === 'terverifikasi' ? 'Terverifikasi' : item.status_verifikasi === 'ditolak' ? 'Ditolak' : 'Menunggu Verifikasi'}
                                            </span>
                                            {item.foto_bukti && (
                                                <button
                                                    type="button"
                                                    onClick={() => setBuktiPreviewUrl(`/file/privat/pencairan/${item.id}`)}
                                                    className="inline-flex items-center gap-1 rounded-lg bg-white border border-blue-200 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-50 cursor-pointer"
                                                >
                                                    <i className="bi bi-image" /> Foto Bukti
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Preview Foto Bukti */}
            <Modal open={Boolean(buktiPreviewUrl)} show={Boolean(buktiPreviewUrl)} onClose={() => setBuktiPreviewUrl(null)} title="Foto Bukti Penerimaan Dana" maxWidth="2xl">
                {buktiPreviewUrl && (
                    <div className="space-y-4">
                        {buktiPreviewUrl.toLowerCase().endsWith('.pdf') ? (
                            <iframe src={buktiPreviewUrl} className="w-full h-[65vh] rounded-xl border border-slate-200" title="Bukti PDF" />
                        ) : (
                            <img src={buktiPreviewUrl} alt="Bukti Penerimaan Uang" className="w-full max-h-[65vh] object-contain rounded-xl border border-slate-200 bg-slate-50" />
                        )}
                        <div className="flex justify-end gap-2">
                            <a href={buktiPreviewUrl} target="_blank" rel="noreferrer" className="rounded-xl bg-[#2196f3] px-4 py-2 text-xs font-bold text-white">
                                Unduh / Buka Tab Baru
                            </a>
                            <button type="button" onClick={() => setBuktiPreviewUrl(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">
                                Tutup
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
}