import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import Badge from '../../Components/Badge';
import { confirmAction } from '../../lib/confirm';

export default function Profil({ mahasiswa = {} }) {
    const m = mahasiswa || {};
    const contactForm = useForm({
        email: m.email || '',
        noHp: m.noHp || '',
        alamat: m.alamat || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const documentForm = useForm({
        fileKtp: null,
        fileKk: null,
        fileSuratKerja: null,
        fileIdCard: null,
    });

    const toeflForm = useForm({
        skorToefl: m.skorToefl || '',
        tanggalToefl: m.tanggalToefl ? m.tanggalToefl.substring(0, 10) : '',
        fileSertifikatToefl: null,
    });

    const fotoForm = useForm({
        fotoProfil: null,
    });

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showFotoModal, setShowFotoModal] = useState(false);
    const [fotoPreview, setFotoPreview] = useState(null);

    const handleFotoChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            fotoForm.setData('fotoProfil', file);
            setFotoPreview(URL.createObjectURL(file));
        }
    };

    const submitFoto = (e) => {
        e.preventDefault();
        fotoForm.post('/mahasiswa/foto-profil', {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => {
                setShowFotoModal(false);
                setFotoPreview(null);
                fotoForm.reset();
            },
        });
    };

    const submitContact = (e) => {
        e.preventDefault();
        contactForm.post('/mahasiswa/profil', {
            preserveScroll: true,
        });
    };

    const submitPassword = (e) => {
        e.preventDefault();
        passwordForm.post('/mahasiswa/ganti-password', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    const submitDocuments = (e) => {
        e.preventDefault();
        documentForm.post('/mahasiswa/dokumen', {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => documentForm.reset(),
        });
    };

    const submitToefl = (e) => {
        e.preventDefault();
        toeflForm.post('/mahasiswa/toefl', {
            preserveScroll: true,
            forceFormData: true,
        });
    };

    const hapusDokumen = (field) => {
        confirmAction({
            title: 'Hapus Berkas Dokumen',
            message: 'Apakah Anda yakin ingin menghapus berkas ini?',
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/mahasiswa/dokumen/${field}`, { preserveScroll: true }),
        });
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15';

    return (
        <AdminLayout title="Profil & Keamanan Akun">
            <div className="space-y-6">
                {/* Header Profil Mahasiswa / KTM Digital */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
                        {/* Foto Profil / Avatar */}
                        <div className="relative group shrink-0">
                            {m.fotoProfil ? (
                                <img
                                    src={`/file/privat/profil/${m.idMahasiswa}/aktif`}
                                    alt={m.nama || 'Foto Profil'}
                                    className="h-24 w-24 rounded-2xl object-cover border-2 border-slate-200 shadow-md shadow-blue-500/10"
                                />
                            ) : (
                                <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2196f3] to-[#1565c0] text-4xl text-white shadow-md shadow-blue-500/20">
                                    <i className="bi bi-person-fill" />
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowFotoModal(true)}
                                className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#2196f3] shadow-md border border-slate-200 hover:bg-blue-50 transition cursor-pointer"
                                title="Unggah / Ganti Pas Foto"
                            >
                                <i className="bi bi-camera-fill text-sm" />
                            </button>
                        </div>

                        {/* Ringkasan Mahasiswa */}
                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">{m.nama || '-'}</h2>
                                <Badge status={m.status || 'aktif'} />
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                {/* Status Verifikasi Pas Foto */}
                                {m.fotoProfilStatus === 'approved' && (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                        <i className="bi bi-patch-check-fill text-emerald-600" />
                                        Pas Foto Terverifikasi
                                    </span>
                                )}
                                {m.fotoProfilStatus === 'pending' && (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 border border-amber-200">
                                        <i className="bi bi-clock-history text-amber-700" aria-hidden="true" />
                                        Menunggu ACC Pas Foto
                                    </span>
                                )}
                                {m.fotoProfilStatus === 'rejected' && (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 border border-rose-200">
                                        <i className="bi bi-exclamation-triangle-fill text-rose-600" />
                                        Pas Foto Ditolak
                                    </span>
                                )}
                                {(!m.fotoProfilStatus || m.fotoProfilStatus === 'none') && !m.fotoProfil && (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-600 border border-slate-200">
                                        <i className="bi bi-camera" />
                                        Belum Ada Pas Foto
                                    </span>
                                )}

                                <span className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-[#1976d2] border border-sky-200">
                                    <i className="bi bi-person-wheelchair" />
                                    {m.disabilitas || m.jenisHambatan || 'Disabilitas'}
                                </span>

                                {m.jalurMasuk && !['reguler', 'non beasiswa', '-'].includes(m.jalurMasuk.toLowerCase()) && (
                                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                        <i className="bi bi-award-fill" />
                                        {m.jalurMasuk}
                                    </span>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setShowFotoModal(true)}
                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1976d2] border border-blue-200 hover:bg-blue-100 transition cursor-pointer"
                                >
                                    <i className="bi bi-upload" />
                                    {m.fotoProfil ? 'Ganti Foto' : 'Unggah Foto'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Banner Status Pengajuan Foto */}
                {m.fotoProfilStatus === 'pending' && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-4 text-xs text-amber-900 flex items-start gap-3 shadow-xs">
                        <i className="bi bi-info-circle-fill text-amber-600 text-lg mt-0.5 shrink-0" />
                        <div>
                            <div className="font-bold text-sm text-amber-950">Pas Foto Sedang Diverifikasi Administrator LLD</div>
                            <p className="mt-0.5 text-amber-800">
                                Anda telah mengajukan pas foto profil akademik baru. Admin akan memeriksa kesesuaian foto dengan standar resmi UNPAM (jas almamater/kemeja rapi, background polos) sebelum diaktifkan secara resmi.
                            </p>
                        </div>
                    </div>
                )}

                {m.fotoProfilStatus === 'rejected' && (
                    <div className="rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-xs text-rose-900 flex items-start gap-3 shadow-xs">
                        <i className="bi bi-exclamation-octagon-fill text-rose-600 text-lg mt-0.5 shrink-0" />
                        <div className="flex-1">
                            <div className="font-bold text-sm text-rose-950">Pengajuan Pas Foto Belum Memenuhi Kriteria</div>
                            <p className="mt-0.5 text-rose-800">
                                <strong>Alasan Admin:</strong> {m.fotoProfilCatatan || 'Foto tidak memenuhi kriteria pas foto resmi almamater UNPAM.'}
                            </p>
                            <button
                                type="button"
                                onClick={() => setShowFotoModal(true)}
                                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 transition cursor-pointer"
                            >
                                <i className="bi bi-arrow-repeat" /> Ajukan Ulang Pas Foto
                            </button>
                        </div>
                    </div>
                )}

                {/* Grid Data Mahasiswa & Kontak */}
                <div className="grid gap-6 lg:grid-cols-2">
                    {/* Detail Akademik & Kebutuhan Khusus (Bebas Duplikasi / Non-DRY) */}
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
                            <i className="bi bi-person-vcard text-[#2196f3] text-lg" />
                            <div>
                                <h3 className="font-bold text-slate-800">Detail Akademik & Kebutuhan Khusus</h3>
                                <p className="text-xs text-slate-500">Data administratif dan profil aksesibilitas mahasiswa.</p>
                            </div>
                        </div>
                        <div className="mt-4 divide-y divide-slate-100 text-sm">
                            {[
                                ['Nomor Induk Mahasiswa (NIM)', m.nim || '-'],
                                ['Program Studi', m.jurusan || '-'],
                                ['Tahun Angkatan', m.angkatan || '-'],
                                ['Nomor Induk Kependudukan (NIK)', m.nik || '-'],
                                ['Jenis Perkuliahan', m.jenisReguler || 'Reguler A'],
                                ['Jalur Masuk / Kategori Beasiswa', m.jalurMasuk || 'Reguler'],
                                ['Tempat & Tanggal Lahir', [
                                    m.tempatLahir,
                                    m.tanggalLahir ? new Date(m.tanggalLahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : null
                                ].filter(Boolean).join(', ') || '-'],
                                ['Jenis Kelamin', m.jenisKelamin === 'L' ? 'Laki-laki' : (m.jenisKelamin === 'P' ? 'Perempuan' : (m.jenisKelamin || '-'))],
                                ['Agama', m.agama || '-'],
                                ['Ragam Disabilitas', m.disabilitas || m.jenisHambatan || '-'],
                                ['Tingkat / Level Hambatan', m.levelHambatan || '-'],
                                ['Kemampuan Mobilitas & Alat Bantu', m.kemampuanMobilitas || '-'],
                                ['Kemampuan Bahasa & Komunikasi', m.kemampuanBahasa || '-'],
                            ].map(([label, val]) => (
                                <div key={label} className="flex justify-between py-2.5 gap-4">
                                    <span className="text-slate-500 shrink-0">{label}</span>
                                    <span className="font-semibold text-slate-800 text-right">{val || '-'}</span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] text-slate-500 flex items-start gap-2">
                            <i className="bi bi-shield-lock-fill text-slate-400 mt-0.5 shrink-0" />
                            <span>
                                Data akademik &amp; ragam disabilitas di atas bersifat <strong>read-only</strong> demi validitas pangkalan data resmi (PDDikti/LLD). Jika terdapat kesalahan data, silakan sampaikan permohonan koreksi via menu <strong>Aspirasi</strong> atau hubungi Admin LLD.
                            </span>
                        </div>
                    </div>

                    {/* Update Kontak Mahasiswa */}
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
                            <i className="bi bi-telephone text-[#2196f3] text-lg" />
                            <h3 className="font-bold text-slate-800">Perbarui Kontak & Alamat</h3>
                        </div>
                        <form onSubmit={submitContact} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">Email Akun (Digunakan untuk login & reset password)</label>
                                <input
                                    type="email"
                                    value={contactForm.data.email}
                                    onChange={(e) => contactForm.setData('email', e.target.value)}
                                    placeholder="email.anda@unpam.ac.id"
                                    className={`mt-1.5 ${inputClass}`}
                                />
                                {contactForm.errors.email && <p className="mt-1 text-xs text-rose-500">{contactForm.errors.email}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Nomor Telepon / WhatsApp <span className="text-[11px] text-slate-400 font-normal">(Angka saja, maks. 15 digit)</span>
                                </label>
                                <input
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={15}
                                    value={contactForm.data.noHp}
                                    onChange={(e) => contactForm.setData('noHp', e.target.value.replace(/\D/g, '').slice(0, 15))}
                                    placeholder="08xxxxxxxxxx"
                                    className={`mt-1.5 ${inputClass}`}
                                />
                                {contactForm.errors.noHp && <p className="mt-1 text-xs text-rose-500">{contactForm.errors.noHp}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700">Alamat Lengkap</label>
                                <textarea
                                    value={contactForm.data.alamat}
                                    onChange={(e) => contactForm.setData('alamat', e.target.value)}
                                    rows="3"
                                    placeholder="Alamat domisili saat ini"
                                    className={`mt-1.5 ${inputClass}`}
                                />
                                {contactForm.errors.alamat && <p className="mt-1 text-xs text-rose-500">{contactForm.errors.alamat}</p>}
                            </div>

                            <button
                                type="submit"
                                disabled={contactForm.processing}
                                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-[#2196f3] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                            >
                                <i className="bi bi-save" />
                                <span>{contactForm.processing ? 'Menyimpan...' : 'Simpan Kontak'}</span>
                            </button>
                        </form>
                    </div>
                </div>

                {/* Berkas Identitas & Dokumen */}
                {(() => {
                    const docs = [
                        { key: 'fileKtp', label: 'Kartu Tanda Penduduk (KTP)', icon: 'bi-person-badge' },
                        { key: 'fileKk', label: 'Kartu Keluarga (KK)', icon: 'bi-people' },
                        { key: 'fileSuratKerja', label: 'Surat Keterangan Kerja', icon: 'bi-briefcase' },
                        { key: 'fileIdCard', label: 'ID Card / KTM Mahasiswa', icon: 'bi-card-heading' },
                    ];
                    const uploadedCount = docs.filter((d) => Boolean(m[d.key])).length;
                    const pct = Math.round((uploadedCount / docs.length) * 100);
                    const meterColor = pct === 100 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-rose-500';

                    return (
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                                <div className="flex items-center gap-2.5">
                                    <i className="bi bi-folder2-open text-[#2196f3] text-lg" />
                                    <div>
                                        <h3 className="font-bold text-slate-800">Berkas Identitas &amp; Dokumen</h3>
                                        <p className="text-xs text-slate-500">
                                            Kotak berwarna <span className="font-bold text-rose-600">merah</span> menandakan berkas belum diunggah; <span className="font-bold text-emerald-600">hijau</span> sudah lengkap.
                                        </p>
                                    </div>
                                </div>
                                <div className="min-w-[190px]">
                                    <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                                        <span className="text-slate-600">Kelengkapan Berkas</span>
                                        <span className={pct === 100 ? 'text-emerald-700' : pct >= 50 ? 'text-amber-700' : 'text-rose-600'}>
                                            {uploadedCount}/{docs.length} ({pct}%)
                                        </span>
                                    </div>
                                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                                        <div className={`h-full transition-all duration-500 ${meterColor}`} style={{ width: `${pct}%` }} />
                                    </div>
                                </div>
                            </div>

                            {/* Status Dokumen Saat Ini */}
                            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                                {docs.map((doc) => {
                                    const uploaded = Boolean(m[doc.key]);
                                    return (
                                        <div
                                            key={doc.key}
                                            className={`rounded-xl border-2 p-4 transition-all ${
                                                uploaded
                                                    ? 'border-emerald-300 bg-emerald-50/70'
                                                    : 'border-rose-300 bg-rose-50/80 shadow-2xs'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                                                    <i className={`bi ${doc.icon} text-base ${uploaded ? 'text-emerald-600' : 'text-rose-600'}`} />
                                                    <span>{doc.label}</span>
                                                </div>
                                                <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                    uploaded ? 'bg-emerald-200/80 text-emerald-900' : 'bg-rose-200 text-rose-900'
                                                }`}>
                                                    {uploaded ? 'Lengkap' : 'Belum Ada'}
                                                </span>
                                            </div>
                                            {uploaded ? (
                                                <div className="mt-2.5 flex items-center gap-3">
                                                    <a href={`/file/privat/dokumen/${m.idMahasiswa}/${doc.key}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline">
                                                        <i className="bi bi-file-earmark-check-fill" /> Lihat Berkas
                                                    </a>
                                                    <button onClick={() => hapusDokumen(doc.key)} className="text-xs font-semibold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer">
                                                        <i className="bi bi-trash" /> Hapus
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="mt-2.5 flex items-center gap-1.5 text-xs font-bold text-rose-700">
                                                    <i className="bi bi-exclamation-circle-fill" aria-hidden="true" /> Belum diunggah, silakan lengkapi di bawah
                                                </span>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                    {/* Form Upload Dokumen */}
                    <form onSubmit={submitDocuments} className="mt-5 border-t border-slate-100 pt-4">
                        <p className="text-xs text-slate-500 mb-3">
                            Pilih berkas yang ingin diunggah. Format: PDF, JPG, PNG (maks 5MB per file).
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Upload KTP</label>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => documentForm.setData('fileKtp', e.target.files[0])}
                                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2563eb] hover:file:bg-blue-100"
                                />
                                {documentForm.errors.fileKtp && <p className="mt-1 text-xs text-rose-500">{documentForm.errors.fileKtp}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Upload KK</label>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => documentForm.setData('fileKk', e.target.files[0])}
                                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2563eb] hover:file:bg-blue-100"
                                />
                                {documentForm.errors.fileKk && <p className="mt-1 text-xs text-rose-500">{documentForm.errors.fileKk}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Upload Surat Kerja</label>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => documentForm.setData('fileSuratKerja', e.target.files[0])}
                                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2563eb] hover:file:bg-blue-100"
                                />
                                {documentForm.errors.fileSuratKerja && <p className="mt-1 text-xs text-rose-500">{documentForm.errors.fileSuratKerja}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Upload ID Card / KTM</label>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => documentForm.setData('fileIdCard', e.target.files[0])}
                                    className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2563eb] hover:file:bg-blue-100"
                                />
                                {documentForm.errors.fileIdCard && <p className="mt-1 text-xs text-rose-500">{documentForm.errors.fileIdCard}</p>}
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={documentForm.processing}
                            className="mt-4 w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition disabled:opacity-50 cursor-pointer"
                        >
                            <i className="bi bi-cloud-arrow-up" />
                            <span>{documentForm.processing ? 'Mengunggah...' : 'Upload Dokumen'}</span>
                        </button>
                    </form>
                        </div>
                    );
                })()}

                {/* Tracking & Upload Sertifikat TOEFL */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                    <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
                        <i className="bi bi-award text-[#2196f3] text-lg" />
                        <div>
                            <h3 className="font-bold text-slate-800">Data & Skor TOEFL</h3>
                            <p className="text-xs text-slate-500">Kelola skor tes TOEFL Anda (wajib untuk mahasiswa beasiswa & syarat kelulusan).</p>
                        </div>
                    </div>

                    <form onSubmit={submitToefl} className="mt-4 grid gap-4 sm:grid-cols-3 max-w-3xl">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700">Skor TOEFL</label>
                            <input
                                type="number"
                                min="300"
                                max="677"
                                value={toeflForm.data.skorToefl}
                                onChange={(e) => toeflForm.setData('skorToefl', e.target.value)}
                                placeholder="Contoh: 450"
                                className={`mt-1.5 ${inputClass}`}
                            />
                            {toeflForm.errors.skorToefl && <p className="mt-1 text-xs text-rose-500">{toeflForm.errors.skorToefl}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700">Tanggal Tes</label>
                            <input
                                type="date"
                                value={toeflForm.data.tanggalToefl}
                                onChange={(e) => toeflForm.setData('tanggalToefl', e.target.value)}
                                className={`mt-1.5 ${inputClass}`}
                            />
                            {toeflForm.errors.tanggalToefl && <p className="mt-1 text-xs text-rose-500">{toeflForm.errors.tanggalToefl}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700">Upload Sertifikat</label>
                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => toeflForm.setData('fileSertifikatToefl', e.target.files[0])}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2563eb] hover:file:bg-blue-100"
                            />
                            {toeflForm.errors.fileSertifikatToefl && <p className="mt-1 text-xs text-rose-500">{toeflForm.errors.fileSertifikatToefl}</p>}
                        </div>

                        <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3 pt-2">
                            {m.fileSertifikatToefl && (
                                <a
                                    href={`/file/privat/dokumen/${m.idMahasiswa}/fileSertifikatToefl`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563eb] hover:underline"
                                >
                                    <i className="bi bi-file-earmark-pdf text-base" /> Lihat Sertifikat TOEFL Terunggah
                                </a>
                            )}
                            <button
                                type="submit"
                                disabled={toeflForm.processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#2196f3] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                            >
                                <i className="bi bi-check2-circle" />
                                <span>{toeflForm.processing ? 'Menyimpan...' : 'Simpan Data TOEFL'}</span>
                            </button>
                        </div>
                    </form>
                </div>

                {/* Card Ganti Kata Sandi */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-xs">
                    <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
                        <i className="bi bi-shield-lock text-[#2196f3] text-lg" />
                        <div>
                            <h3 className="font-bold text-slate-800">Ganti Kata Sandi (Password)</h3>
                            <p className="text-xs text-slate-500">Amankan akun Anda dengan mengganti kata sandi default sistem secara berkala.</p>
                        </div>
                    </div>

                    <div className="mt-4 mb-4 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-xs text-amber-950 space-y-2">
                        <div className="flex items-start gap-2.5">
                            <i className="bi bi-lightbulb-fill text-amber-600 text-base shrink-0 mt-0.5" />
                            <div className="space-y-1.5">
                                <strong className="text-sm text-amber-950 block">Panduan Kata Sandi Bawaan Akun LLD UNPAM</strong>
                                <p className="text-amber-900 leading-relaxed">
                                    Setiap akun mahasiswa baru yang dibuat/disinkronkan oleh Admin LLD diberikan kata sandi awal dengan pola:
                                    {' '}
                                    <code className="bg-amber-200/70 px-1.5 py-0.5 rounded font-mono font-bold text-amber-950">
                                        lld# + 6 digit terakhir NIM
                                    </code>
                                    {m?.nim ? (
                                        <>
                                            . Untuk NIM Anda (<strong>{m.nim}</strong>), pola sandi bawaannya adalah{' '}
                                            <code className="bg-white border border-amber-300 px-1.5 py-0.5 rounded font-mono font-bold text-amber-950">
                                                lld#{String(m.nim).slice(-6)}
                                            </code>.
                                        </>
                                    ) : null}
                                </p>
                                <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-amber-900/90">
                                    <li><strong>Hanya berlaku awal:</strong> Pola bawaan di atas hanya aktif jika Anda <strong>belum pernah mengganti kata sandi</strong>.</li>
                                    <li><strong>Demi keamanan data:</strong> Segera ganti kata sandi bawaan dengan kata sandi pribadi minimal 8 karakter.</li>
                                    <li><strong>Jika lupa kata sandi:</strong> Gunakan menu <em>Lupa Password</em> di halaman login atau hubungi Admin LLD untuk reset akun.</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <form onSubmit={submitPassword} className="space-y-4 max-w-xl">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700">Kata Sandi Saat Ini</label>
                            <div className="relative mt-1.5">
                                <input
                                    type={showCurrent ? 'text' : 'password'}
                                    value={passwordForm.data.current_password}
                                    onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                                    placeholder="Masukkan kata sandi lama / default"
                                    required
                                    className={`${inputClass} pr-10`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowCurrent(!showCurrent)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    <i className={`bi ${showCurrent ? 'bi-eye-slash' : 'bi-eye'}`} />
                                </button>
                            </div>
                            {passwordForm.errors.current_password && (
                                <p className="mt-1 text-xs text-rose-500 font-medium">{passwordForm.errors.current_password}</p>
                            )}
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700">Kata Sandi Baru</label>
                                <div className="relative mt-1.5">
                                    <input
                                        type={showNew ? 'text' : 'password'}
                                        value={passwordForm.data.password}
                                        onChange={(e) => passwordForm.setData('password', e.target.value)}
                                        placeholder="Minimal 8 karakter"
                                        required
                                        className={`${inputClass} pr-10`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNew(!showNew)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                    >
                                        <i className={`bi ${showNew ? 'bi-eye-slash' : 'bi-eye'}`} />
                                    </button>
                                </div>
                                {passwordForm.errors.password && (
                                    <p className="mt-1 text-xs text-rose-500 font-medium">{passwordForm.errors.password}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700">Konfirmasi Kata Sandi Baru</label>
                                <div className="relative mt-1.5">
                                    <input
                                        type={showNew ? 'text' : 'password'}
                                        value={passwordForm.data.password_confirmation}
                                        onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                                        placeholder="Ulangi kata sandi baru"
                                        required
                                        className={`${inputClass} pr-10`}
                                    />
                                </div>
                                {passwordForm.errors.password_confirmation && (
                                    <p className="mt-1 text-xs text-rose-500 font-medium">{passwordForm.errors.password_confirmation}</p>
                                )}
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={passwordForm.processing}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-800 px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-slate-900 transition disabled:opacity-50 cursor-pointer"
                        >
                            <i className="bi bi-key-fill" />
                            <span>{passwordForm.processing ? 'Memproses...' : 'Ubah Kata Sandi'}</span>
                        </button>
                    </form>
                </div>
            </div>

            {/* Modal Upload Pas Foto Profil Resmi */}
            {showFotoModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
                            <div className="flex items-center gap-2.5">
                                <div className="rounded-xl bg-blue-50 p-2 text-[#2196f3]">
                                    <i className="bi bi-camera-fill text-lg" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-800">Unggah Pas Foto Akademik</h3>
                                    <p className="text-xs text-slate-500">Pas foto resmi untuk profil almamater UNPAM</p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowFotoModal(false);
                                    setFotoPreview(null);
                                    fotoForm.reset();
                                }}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                            >
                                <i className="bi bi-x-lg" />
                            </button>
                        </div>

                        {/* Syarat Pas Foto */}
                        <div className="rounded-xl bg-sky-50 border border-sky-100 p-3.5 text-xs text-sky-900 space-y-1.5 mb-4">
                            <div className="font-bold flex items-center gap-1.5 text-sky-950">
                                <i className="bi bi-shield-check text-sky-600" />
                                Ketentuan Pas Foto Resmi:
                            </div>
                            <ul className="list-disc list-inside space-y-0.5 text-[11px] text-sky-800">
                                <li>Mengenakan <strong>jas almamater UNPAM</strong> atau kemeja formal berkerah rapi.</li>
                                <li>Latar belakang (background) polos berwarna merah atau biru.</li>
                                <li>Wajah menghadap ke depan, tegak, dan jelas tanpa kacamata hitam / masker.</li>
                                <li>Format JPG, JPEG, PNG dengan ukuran berkas maksimal <strong>3MB</strong>.</li>
                            </ul>
                        </div>

                        <form onSubmit={submitFoto} className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Pilih Berkas Foto <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/jpg"
                                    required
                                    onChange={handleFotoChange}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#2196f3] hover:file:bg-blue-100 cursor-pointer"
                                />
                                {fotoForm.errors.fotoProfil && (
                                    <p className="mt-1 text-xs text-rose-500">{fotoForm.errors.fotoProfil}</p>
                                )}
                            </div>

                            {/* Pratinjau Foto yang dipilih */}
                            {fotoPreview && (
                                <div className="text-center rounded-xl bg-slate-50 p-3 border border-slate-200/80">
                                    <div className="text-[11px] font-semibold text-slate-500 mb-2">Pratinjau Pas Foto:</div>
                                    <img
                                        src={fotoPreview}
                                        alt="Preview"
                                        className="h-32 w-28 mx-auto rounded-lg object-cover border-2 border-white shadow-md shadow-slate-300"
                                    />
                                </div>
                            )}

                            <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900 flex items-start gap-1.5">
                                <i className="bi bi-clock-history text-amber-600 shrink-0 mt-0.5" />
                                <span>
                                    Setelah diunggah, foto akan berstatus <strong>Menunggu Verifikasi Admin</strong> dan baru akan aktif menggantikan foto lama setelah disetujui.
                                </span>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowFotoModal(false);
                                        setFotoPreview(null);
                                        fotoForm.reset();
                                    }}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={fotoForm.processing || !fotoForm.data.fotoProfil}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#2196f3] px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                                >
                                    <i className="bi bi-cloud-arrow-up-fill" />
                                    <span>{fotoForm.processing ? 'Mengunggah...' : 'Kirim untuk Diverifikasi'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
