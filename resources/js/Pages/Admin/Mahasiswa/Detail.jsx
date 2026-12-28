import { useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import Modal from '../../../Components/Modal';
import { confirmAction } from '../../../lib/confirm';
import { route } from '../../../lib/route';

function formatDate(dateStr) {
    if (!dateStr) return '-';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch {
        return dateStr;
    }
}

function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }) + ' WIB';
    } catch {
        return dateStr;
    }
}

function formatWa(phone) {
    if (!phone) return null;
    let clean = String(phone).replace(/[^0-9]/g, '');
    if (clean.startsWith('0')) clean = '62' + clean.slice(1);
    return clean;
}

export default function Detail({ m = null, mahasiswa = null }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const mhs = m || mahasiswa || {};
    const kel = mhs.keluarga || {};
    const riwayat = Array.isArray(mhs.akademik) ? mhs.akademik : [];
    const jadwalList = Array.isArray(mhs.jadwal) ? mhs.jadwal : [];
    const milestoneList = Array.isArray(mhs.milestone) ? mhs.milestone : [];
    const suratList = Array.isArray(mhs.permohonanSurat || mhs.permohonan_surat)
        ? (mhs.permohonanSurat || mhs.permohonan_surat)
        : [];
    const luaranList = Array.isArray(mhs.luaran) ? mhs.luaran : [];
    const beasiswaList = Array.isArray(mhs.beasiswa) ? mhs.beasiswa : [];
    const aktivitasList = Array.isArray(mhs.akun?.aktivitas) ? mhs.akun.aktivitas : [];
    const tracer = mhs.tracerTerbaru || null;

    const [activeTab, setActiveTab] = useState('profil');
    const [verifikasiLoading, setVerifikasiLoading] = useState(false);
    const [showTolakModal, setShowTolakModal] = useState(false);
    const [alasanTolak, setAlasanTolak] = useState('Foto tidak memenuhi kriteria pas foto resmi almamater UNPAM (harus mengenakan jas almamater/kemeja rapi dengan latar belakang polos).');

    const handleSetujuiFoto = () => {
        confirmAction({
            title: 'Setujui Pas Foto Resmi',
            message: `Apakah Anda yakin ingin menyetujui pas foto "${mhs.nama}" sebagai foto profil resmi almamater mahasiswa?`,
            confirmText: 'Ya, Setujui',
            type: 'success',
            onConfirm: () => {
                setVerifikasiLoading(true);
                router.post(`/admin/mahasiswa/${mhs.idMahasiswa}/verifikasi-foto`, {
                    aksi: 'setujui',
                }, {
                    onFinish: () => setVerifikasiLoading(false),
                });
            },
        });
    };

    const handleTolakFotoSubmit = (e) => {
        e.preventDefault();
        if (!alasanTolak.trim()) return;
        setVerifikasiLoading(true);
        router.post(`/admin/mahasiswa/${mhs.idMahasiswa}/verifikasi-foto`, {
            aksi: 'tolak',
            catatan: alasanTolak.trim(),
        }, {
            onFinish: () => {
                setVerifikasiLoading(false);
                setShowTolakModal(false);
            },
        });
    };

    // Analisis status kelengkapan berkas identitas
    const hasKtp = Boolean(mhs.fileKtp);
    const hasKk = Boolean(mhs.fileKk);
    const hasIdCard = Boolean(mhs.fileIdCard);
    const berkasCount = [hasKtp, hasKk, hasIdCard].filter(Boolean).length;

    // Analisis milestone aktif
    const hasSempro = milestoneList.some((x) => x.jenis === 'sempro');
    const hasSidang = milestoneList.some((x) => x.jenis === 'sidang_skripsi');
    const hasWisuda = milestoneList.some((x) => x.jenis === 'wisuda');

    // IPK Terakhir
    const latestAkademik = riwayat.length > 0 ? riwayat[riwayat.length - 1] : null;
    const ipkTerakhir = latestAkademik?.ipk || '-';
    const semesterTerakhir = latestAkademik?.semester || '-';

    const tabs = [
        { id: 'profil', label: 'Profil & Berkas', icon: 'bi-person-badge' },
        { id: 'akademik', label: 'Akademik & KHS', count: riwayat.length, icon: 'bi-mortarboard' },
        { id: 'jadwal', label: 'Jadwal Kuliah', count: jadwalList.length, icon: 'bi-calendar-check' },
        { id: 'milestone', label: 'Milestone Kelulusan', count: milestoneList.length, icon: 'bi-flag' },
        { id: 'surat', label: 'Permohonan Surat', count: suratList.length, icon: 'bi-envelope-paper' },
        { id: 'luaran', label: 'Prestasi & Beasiswa', count: luaranList.length + beasiswaList.length, icon: 'bi-trophy' },
        { id: 'aktivitas', label: 'Linimasa Aktivitas', count: aktivitasList.length, icon: 'bi-clock-history' },
    ];

    const waNumber = formatWa(mhs.noHp);

    return (
        <AdminLayout title={`Rekam Jejak - ${mhs.nama || 'Mahasiswa'}`}>
            <PageHeader
                title="Rekam Jejak Mahasiswa"
                subtitle="Profil komprehensif, riwayat studi, berkas, jadwal, dan linimasa aktivitas mahasiswa disabilitas."
                actions={[
                    ...(waNumber
                        ? [
                              {
                                  label: 'Chat WhatsApp',
                                  href: `https://wa.me/${waNumber}`,
                                  icon: 'bi-whatsapp',
                                  variant: 'success',
                                  external: true,
                              },
                          ]
                        : []),
                    {
                        label: 'Cetak Biodata (PDF)',
                        href: `/admin/mahasiswa/${mhs.idMahasiswa}/cetak-biodata`,
                        icon: 'bi-printer-fill',
                        variant: 'secondary',
                        external: true,
                    },
                    ...(isAdmin
                        ? [
                              {
                                  label: 'Edit Data',
                                  href: route('mahasiswa.edit', mhs.idMahasiswa),
                                  icon: 'bi-pencil',
                                  variant: 'primary',
                              },
                          ]
                        : []),
                    {
                        label: 'Kembali',
                        href: route('mahasiswa.index'),
                        variant: 'secondary',
                        icon: 'bi-arrow-left',
                    },
                ]}
            />

            <div className="space-y-6">
                {/* Banner Verifikasi Pas Foto Resmi (Khusus Admin, jika ada pengajuan pending) */}
                {isAdmin && mhs.fotoProfilStatus === 'pending' && mhs.fotoProfilPending && (
                    <div className="rounded-3xl border-2 border-amber-300 bg-amber-50/90 p-5 shadow-sm">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                            <div className="flex items-start gap-4">
                                <div className="rounded-2xl bg-amber-500 p-3 text-white shadow-xs shrink-0">
                                    <i className="bi bi-camera-fill text-2xl" />
                                </div>
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h4 className="font-bold text-amber-950 text-base">Permohonan Verifikasi Pas Foto Akademik</h4>
                                        <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">Menunggu ACC Admin</span>
                                    </div>
                                    <p className="text-xs text-amber-800 mt-1 max-w-2xl leading-relaxed">
                                        Mahasiswa ini telah mengajukan pas foto profil resmi. Harap verifikasi apakah foto telah memenuhi standar akademik (jas almamater/kemeja rapi, background polos, wajah tampak jelas).
                                    </p>
                                    <div className="mt-3.5 flex items-center gap-5">
                                        <div>
                                            <span className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Foto Aktif</span>
                                            {mhs.fotoProfil ? (
                                                <img src={`/file/privat/profil/${mhs.idMahasiswa}/aktif`} alt="Foto Aktif" className="h-16 w-16 rounded-xl object-cover border border-slate-200 shadow-xs" />
                                            ) : (
                                                <div className="h-16 w-16 rounded-xl bg-slate-200 flex items-center justify-center text-slate-400 text-xs italic">Belum Ada</div>
                                            )}
                                        </div>
                                        <div className="text-amber-500 font-bold text-xl"><i className="bi bi-arrow-right" /></div>
                                        <div>
                                            <span className="text-[10px] font-bold text-amber-900 uppercase block mb-1">Pas Foto Diajukan</span>
                                            <a href={`/file/privat/profil/${mhs.idMahasiswa}/pending`} target="_blank" rel="noopener noreferrer" title="Klik untuk membuka ukuran penuh" className="block group">
                                                <img src={`/file/privat/profil/${mhs.idMahasiswa}/pending`} alt="Pas Foto Baru" className="h-16 w-16 rounded-xl object-cover border-2 border-amber-400 shadow-sm group-hover:scale-105 transition" />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-row lg:flex-col gap-2 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-amber-200">
                                <button
                                    type="button"
                                    onClick={handleSetujuiFoto}
                                    disabled={verifikasiLoading}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition cursor-pointer disabled:opacity-50"
                                >
                                    <i className="bi bi-check-circle-fill" /> Setujui Pas Foto
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setShowTolakModal(true)}
                                    disabled={verifikasiLoading}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-2.5 text-xs font-bold text-rose-600 shadow-xs hover:bg-rose-50 transition cursor-pointer disabled:opacity-50"
                                >
                                    <i className="bi bi-x-circle-fill" /> Tolak Foto
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* 1. Header Ringkasan Profil & Lifespan Mahasiswa */}
                <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                        <div className="flex items-start sm:items-center gap-4">
                            {mhs.fotoProfil ? (
                                <img
                                    src={`/file/privat/profil/${mhs.idMahasiswa}/aktif`}
                                    alt={mhs.nama}
                                    className="h-16 w-16 shrink-0 rounded-2xl object-cover border-2 border-white shadow-md shadow-blue-500/20"
                                />
                            ) : (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-2xl font-bold text-white shadow-md shadow-blue-500/20">
                                    {String(mhs.nama || '?').slice(0, 1).toUpperCase()}
                                </div>
                            )}
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-xl font-bold text-slate-800">{mhs.nama || '-'}</h3>
                                    <Badge status={mhs.status || 'aktif'} />
                                    <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                                        {mhs.jenisReguler || 'Reguler A'}
                                    </span>
                                </div>
                                <div className="text-xs text-slate-500 mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <span>NIM: <strong className="text-slate-700 font-mono">{mhs.nim || '-'}</strong></span>
                                    <span>•</span>
                                    <span>Program Studi: <strong className="text-slate-700">{mhs.jurusan || '-'}</strong></span>
                                    <span>•</span>
                                    <span>Angkatan: <strong className="text-slate-700">{mhs.angkatan || '-'}</strong></span>
                                    <span>•</span>
                                    <span>Ragam: <strong className="text-blue-600 font-semibold">{mhs.disabilitas || mhs.jenisHambatan || 'Disabilitas'}</strong></span>
                                </div>
                            </div>
                        </div>

                        {/* Metrik Mini Mahasiswa */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 border-t lg:border-t-0 lg:border-l border-slate-200/80 pt-4 lg:pt-0 lg:pl-6 text-center">
                            <div className="bg-slate-50 rounded-2xl p-3 border border-slate-100">
                                <div className="text-[11px] font-medium text-slate-500">Semester Terkini</div>
                                <div className="text-lg font-bold text-slate-800 mt-0.5">{semesterTerakhir}</div>
                            </div>
                            <div className="bg-blue-50/60 rounded-2xl p-3 border border-blue-100">
                                <div className="text-[11px] font-medium text-blue-600">IPK Akumulatif</div>
                                <div className="text-lg font-bold text-blue-700 mt-0.5">{ipkTerakhir}</div>
                            </div>
                            <div className="bg-amber-50/60 rounded-2xl p-3 border border-amber-100">
                                <div className="text-[11px] font-medium text-amber-700">Skor TOEFL</div>
                                <div className="text-lg font-bold text-amber-800 mt-0.5">{mhs.skorToefl || '-'}</div>
                            </div>
                            <div className="bg-emerald-50/60 rounded-2xl p-3 border border-emerald-100">
                                <div className="text-[11px] font-medium text-emerald-700">Tahap Akhir</div>
                                <div className="text-xs font-bold text-emerald-800 mt-1.5">
                                    {hasWisuda ? 'Wisuda' : hasSidang ? 'Sidang' : hasSempro ? 'Sempro' : 'Kuliah'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Progress Lifecycle Stepper Bar */}
                    <div className="mt-6 pt-5 border-t border-slate-100">
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                            Indikator Perjalanan Studi (Student Lifecycle Journey)
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                            <div className={`p-3 rounded-2xl border flex items-center gap-3 ${berkasCount >= 2 ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'}`}>
                                <i className={`bi ${berkasCount >= 2 ? 'bi-check-circle-fill text-emerald-600' : 'bi-exclamation-circle-fill text-amber-600'} text-lg`} />
                                <div>
                                    <div className="font-bold">1. Berkas & Onboarding</div>
                                    <div className="text-[11px] opacity-80">{berkasCount}/3 Berkas Kunci Ada</div>
                                </div>
                            </div>
                            <div className={`p-3 rounded-2xl border flex items-center gap-3 ${riwayat.length > 0 ? 'bg-blue-50/80 border-blue-200 text-blue-900' : 'bg-slate-50 border-slate-200 text-slate-700'}`}>
                                <i className={`bi ${riwayat.length > 0 ? 'bi-mortarboard-fill text-blue-600' : 'bi-dash-circle text-slate-400'} text-lg`} />
                                <div>
                                    <div className="font-bold">2. Perkuliahan Aktif</div>
                                    <div className="text-[11px] opacity-80">{riwayat.length} Semester KHS Tercatat</div>
                                </div>
                            </div>
                            <div className={`p-3 rounded-2xl border flex items-center gap-3 ${hasSempro || hasSidang ? 'bg-indigo-50/80 border-indigo-200 text-indigo-900' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                                <i className={`bi ${hasSidang ? 'bi-award-fill text-indigo-600' : hasSempro ? 'bi-file-earmark-check-fill text-indigo-600' : 'bi-hourglass text-slate-400'} text-lg`} />
                                <div>
                                    <div className="font-bold">3. Tahapan Skripsi</div>
                                    <div className="text-[11px] opacity-80">{hasSidang ? 'Lulus Sidang' : hasSempro ? 'Seminar Proposal' : 'Belum Mulai'}</div>
                                </div>
                            </div>
                            <div className={`p-3 rounded-2xl border flex items-center gap-3 ${tracer ? 'bg-purple-50/80 border-purple-200 text-purple-900' : hasWisuda ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-600'}`}>
                                <i className={`bi ${tracer ? 'bi-briefcase-fill text-purple-600' : hasWisuda ? 'bi-patch-check-fill text-emerald-600' : 'bi-mortarboard text-slate-400'} text-lg`} />
                                <div>
                                    <div className="font-bold">4. Alumni & Karir</div>
                                    <div className="text-[11px] opacity-80">{tracer ? 'Tracer Terisi' : hasWisuda ? 'Lulusan Wisuda' : 'Mahasiswa Aktif'}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. Tab Navigation Terpadu */}
                <div className="border-b border-slate-200 flex flex-wrap gap-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`inline-flex items-center gap-2 px-4 py-3 text-xs font-semibold rounded-t-2xl transition border-b-2 -mb-px ${
                                activeTab === tab.id
                                    ? 'border-blue-600 text-blue-600 bg-white shadow-sm'
                                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100/60'
                            }`}
                        >
                            <i className={`bi ${tab.icon} text-sm`} />
                            <span>{tab.label}</span>
                            {typeof tab.count === 'number' && tab.count > 0 && (
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                    activeTab === tab.id ? 'bg-blue-100 text-blue-700' : 'bg-slate-200 text-slate-600'
                                }`}>
                                    {tab.count}
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* 3. Konten Masing-Masing Tab */}

                {/* Tab 1: Profil dan berkas identitas */}
                {activeTab === 'profil' && (
                    <div className="grid gap-6 md:grid-cols-3">
                        <div className="md:col-span-2 space-y-6">
                            {/* Asesmen Ragam Disabilitas & Kebutuhan Khusus */}
                            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                                    <i className="bi bi-universal-access text-blue-600" />
                                    Asesmen Ragam Disabilitas & Kemampuan
                                </h4>
                                <div className="grid gap-2.5 sm:grid-cols-2">
                                    {[
                                        ['Tingkat / Level Hambatan', mhs.levelHambatan],
                                        ['Kemampuan Mobilitas', mhs.kemampuanMobilitas],
                                        ['Kemampuan Bahasa & Komunikasi', mhs.kemampuanBahasa],
                                        ['Jalur Masuk Mahasiswa', mhs.jalurMasuk],
                                    ].map(([l, v]) => (
                                        <div key={l} className="flex justify-between items-center rounded-xl bg-slate-50/80 px-3.5 py-2.5 text-xs border border-slate-100">
                                            <span className="text-slate-500">{l}</span>
                                            <span className="font-semibold text-slate-800 text-right">{v || '-'}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Data Kontak & Administrasi Kependudukan */}
                            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                                    <i className="bi bi-person-vcard text-blue-600" />
                                    Kontak & Administrasi Kependudukan
                                </h4>
                                <div className="grid gap-2.5 sm:grid-cols-2">
                                    {[
                                        ['NIK KTP', mhs.nik],
                                        ['Nomor Telepon / WA', mhs.noHp],
                                        ['Alamat Email', mhs.email],
                                        ['Alamat Domisili', mhs.alamat],
                                    ].map(([l, v]) => (
                                        <div key={l} className="flex justify-between items-center rounded-xl bg-slate-50/80 px-3.5 py-2.5 text-xs border border-slate-100">
                                            <span className="text-slate-500">{l}</span>
                                            <span className="font-semibold text-slate-800 text-right">{v || '-'}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4 flex items-center gap-2">
                                    <i className="bi bi-people text-blue-600" />
                                    Data Keluarga & Kontak Wali
                                </h4>
                                <div className="grid gap-2.5 sm:grid-cols-2">
                                    {[
                                        ['Nama Ayah', kel.namaAyah],
                                        ['Pekerjaan Ayah', kel.pekerjaanAyah],
                                        ['No HP Ayah', kel.noHpAyah],
                                        ['Nama Ibu', kel.namaIbu],
                                        ['Pekerjaan Ibu', kel.pekerjaanIbu],
                                        ['No HP Ibu', kel.noHpIbu],
                                    ].map(([l, v]) => (
                                        <div key={l} className="flex justify-between rounded-xl bg-slate-50/80 px-3.5 py-2 text-xs border border-slate-100">
                                            <span className="text-slate-500">{l}</span>
                                            <span className="font-semibold text-slate-800 text-right">{v || '-'}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Berkas Identitas Dokumen Fisik */}
                        <div className="space-y-6">
                            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                                <div className="flex items-center justify-between gap-2 mb-4">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                                        <i className="bi bi-folder-check text-blue-600" />
                                        Berkas Identitas Mahasiswa
                                    </h4>
                                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                        berkasCount === 3 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'
                                    }`}>
                                        {berkasCount}/3 Wajib
                                    </span>
                                </div>
                                <div className="space-y-3">
                                    <div className={`rounded-2xl border p-4 ${hasKtp ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-300 bg-rose-50/80'}`}>
                                        <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                                            <span>Kartu Tanda Penduduk (KTP)</span>
                                            {hasKtp ? <span className="text-emerald-700 font-bold">Lengkap</span> : <span className="text-rose-600 font-bold">Belum Diunggah</span>}
                                        </div>
                                        {hasKtp ? (
                                            <a href={`/file/privat/dokumen/${mhs.idMahasiswa}/fileKtp`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline">
                                                <i className="bi bi-file-earmark-pdf text-base" /> Lihat Dokumen KTP
                                            </a>
                                        ) : (
                                            <span className="text-xs text-rose-600 font-medium mt-1 block">Berkas KTP belum diunggah oleh mahasiswa</span>
                                        )}
                                    </div>

                                    <div className={`rounded-2xl border p-4 ${hasKk ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-300 bg-rose-50/80'}`}>
                                        <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                                            <span>Kartu Keluarga (KK)</span>
                                            {hasKk ? <span className="text-emerald-700 font-bold">Lengkap</span> : <span className="text-rose-600 font-bold">Belum Diunggah</span>}
                                        </div>
                                        {hasKk ? (
                                            <a href={`/file/privat/dokumen/${mhs.idMahasiswa}/fileKk`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline">
                                                <i className="bi bi-file-earmark-pdf text-base" /> Lihat Dokumen KK
                                            </a>
                                        ) : (
                                            <span className="text-xs text-rose-600 font-medium mt-1 block">Berkas KK belum diunggah oleh mahasiswa</span>
                                        )}
                                    </div>

                                    <div className={`rounded-2xl border p-4 ${mhs.fileSuratKerja ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-300 bg-rose-50/80'}`}>
                                        <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                                            <span>Surat Keterangan Kerja (Reg C)</span>
                                            {mhs.fileSuratKerja ? <span className="text-emerald-700 font-bold">Lengkap</span> : <span className="text-rose-600 font-bold">Belum Diunggah</span>}
                                        </div>
                                        {mhs.fileSuratKerja ? (
                                            <a href={`/file/privat/dokumen/${mhs.idMahasiswa}/fileSuratKerja`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline">
                                                <i className="bi bi-file-earmark-pdf text-base" /> Lihat Surat Kerja
                                            </a>
                                        ) : (
                                            <span className="text-xs text-rose-600 font-medium mt-1 block">Belum ada berkas keterangan kerja</span>
                                        )}
                                    </div>

                                    <div className={`rounded-2xl border p-4 ${hasIdCard ? 'border-emerald-200 bg-emerald-50/70' : 'border-rose-300 bg-rose-50/80'}`}>
                                        <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                                            <span>ID Card / KTM Disabilitas</span>
                                            {hasIdCard ? <span className="text-emerald-700 font-bold">Lengkap</span> : <span className="text-rose-600 font-bold">Belum Diunggah</span>}
                                        </div>
                                        {hasIdCard ? (
                                            <a href={`/file/privat/dokumen/${mhs.idMahasiswa}/fileIdCard`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:underline">
                                                <i className="bi bi-card-heading text-base" /> Lihat ID Card
                                            </a>
                                        ) : (
                                            <span className="text-xs text-rose-600 font-medium mt-1 block">Berkas ID Card / KTM belum diunggah</span>
                                        )}
                                    </div>

                                    <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
                                        <div className="text-xs font-semibold text-slate-700">Skor & Sertifikat TOEFL</div>
                                        <div className="mt-1 flex items-center justify-between text-xs">
                                            <span className="text-slate-500">Skor:</span>
                                            <span className="font-bold text-blue-600">{mhs.skorToefl || 'Belum tes'}</span>
                                        </div>
                                        {mhs.tanggalToefl && (
                                            <div className="text-[11px] text-slate-400 mt-0.5">Tanggal: {mhs.tanggalToefl}</div>
                                        )}
                                        {mhs.fileSertifikatToefl ? (
                                            <a href={`/file/privat/dokumen/${mhs.idMahasiswa}/fileSertifikatToefl`} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline">
                                                <i className="bi bi-file-earmark-pdf text-base" /> Unduh Sertifikat TOEFL
                                            </a>
                                        ) : (
                                            <span className="text-xs text-slate-400 mt-1 block">Sertifikat belum diunggah</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab 2: Akademik dan KHS per semester */}
                {activeTab === 'akademik' && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Riwayat Hasil Studi (KHS) Per Semester
                                </h4>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Rekam capaian indeks prestasi semester (IPS) dan indeks prestasi kumulatif (IPK).
                                </p>
                            </div>
                            {isAdmin && (
                                <Link href={route('akademik.show', mhs.idMahasiswa)} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition">
                                    <i className="bi bi-pencil-square" />
                                    Kelola Nilai Mahasiswa
                                </Link>
                            )}
                        </div>
                        <DataTable
                            searchable={false}
                            perPage={10}
                            data={riwayat}
                            columns={[
                                { key: 'semester', label: 'Semester', render: (r) => <span className="font-semibold">Semester {r?.semester ?? '-'}</span> },
                                { key: 'ips', label: 'IPS', render: (r) => <span className="font-semibold text-slate-700">{r?.ips ?? '-'}</span> },
                                { key: 'ipk', label: 'IPK Kumulatif', render: (r) => <span className="font-bold text-blue-700">{r?.ipk ?? '-'}</span> },
                                { key: 'created_at', label: 'Waktu Input', render: (r) => <span className="text-slate-500 text-xs">{formatDate(r?.created_at)}</span> },
                            ]}
                            emptyTitle="Belum ada riwayat akademik semester yang diinput"
                        />
                    </div>
                )}

                {/* Tab 3: Jadwal kuliah per semester */}
                {activeTab === 'jadwal' && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Rekam Jejak Kepatuhan Jadwal Perkuliahan
                                </h4>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    File jadwal perkuliahan yang diunggah mahasiswa setiap awal semester.
                                </p>
                            </div>
                            <Link href={route('jadwal.monitoring')} className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition">
                                <i className="bi bi-clipboard-data" />
                                Monitoring Jadwal Terpusat
                            </Link>
                        </div>
                        <DataTable
                            searchable={false}
                            perPage={10}
                            data={jadwalList}
                            columns={[
                                { key: 'semester', label: 'Semester', render: (r) => <span className="font-semibold">Semester {r?.semester ?? '-'}</span> },
                                { key: 'judul_jadwal', label: 'Judul / Keterangan', render: (r) => (
                                    <div>
                                        <div className="font-semibold text-slate-800">{r?.judul_jadwal || 'Jadwal Kuliah'}</div>
                                        {r?.keterangan && <div className="text-[11px] text-slate-400">{r.keterangan}</div>}
                                    </div>
                                ) },
                                { key: 'file', label: 'File Dokumen', render: (r) => r?.file_jadwal ? (
                                    <a href={`/file/jadwal/${r.idJadwal}/preview`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline">
                                        <i className="bi bi-file-earmark-arrow-down" /> {r.nama_file || 'Unduh Jadwal'}
                                    </a>
                                ) : <span className="text-slate-400 text-xs">Tidak ada file</span> },
                                { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || 'aktif'} /> },
                                { key: 'created_at', label: 'Waktu Unggah', render: (r) => <span className="text-slate-500 text-xs">{formatDateTime(r?.created_at)}</span> },
                            ]}
                            emptyTitle="Belum ada berkas jadwal kuliah yang diunggah mahasiswa ini"
                        />
                    </div>
                )}

                {/* Tab 4: Milestone kelulusan (Sempro, Sidang, Wisuda) */}
                {activeTab === 'milestone' && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Tahapan Akhir & Kelulusan (Milestone Akademik)
                                </h4>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Pelacakan Seminar Proposal (Sempro), Sidang Skripsi, hingga Wisuda Mahasiswa Disabilitas.
                                </p>
                            </div>
                            <Link href={route('admin.milestone.index')} className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition">
                                <i className="bi bi-check2-circle" />
                                Validasi Milestone
                            </Link>
                        </div>
                        <DataTable
                            searchable={false}
                            perPage={10}
                            data={milestoneList}
                            columns={[
                                { key: 'jenis', label: 'Tahapan', render: (r) => {
                                    const labels = { sempro: 'Seminar Proposal', sidang_skripsi: 'Sidang Skripsi', wisuda: 'Wisuda' };
                                    return <span className="font-bold text-slate-800">{labels[r?.jenis] || r?.jenis}</span>;
                                } },
                                { key: 'tanggal_daftar', label: 'Tgl Pengajuan', render: (r) => <span className="text-slate-600 text-xs">{formatDate(r?.tanggal_daftar)}</span> },
                                { key: 'tanggal_pelaksanaan', label: 'Tgl Pelaksanaan', render: (r) => <span className="text-slate-800 text-xs font-semibold">{formatDate(r?.tanggal_pelaksanaan)}</span> },
                                { key: 'berkas_bukti', label: 'Bukti Berkas', render: (r) => r?.berkas_bukti ? (
                                    <a href={`/file/privat/milestone/${r.id}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                                        <i className="bi bi-file-earmark-pdf" /> Lihat Berkas
                                    </a>
                                ) : <span className="text-slate-400 text-xs">-</span> },
                                { key: 'catatan', label: 'Catatan Mahasiswa', render: (r) => <span className="text-slate-500 text-xs">{r?.catatan || '-'}</span> },
                                { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || 'terdaftar'} /> },
                            ]}
                            emptyTitle="Mahasiswa belum mengajukan tahapan akhir kelulusan"
                        />
                    </div>
                )}

                {/* Tab 5: Permohonan surat resmi ke LLD */}
                {activeTab === 'surat' && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Riwayat Permohonan Surat Menyurat LLD
                                </h4>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Permohonan surat keterangan aktif, surat rekomendasi beasiswa, dan surat pengantar magang.
                                </p>
                            </div>
                            {isAdmin && (
                                <Link href="/admin/permohonan-surat" className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3.5 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition">
                                    <i className="bi bi-envelope-check" aria-hidden="true" />
                                    Proses Permohonan Surat
                                </Link>
                            )}
                        </div>
                        <DataTable
                            searchable={false}
                            perPage={10}
                            data={suratList}
                            columns={[
                                { key: 'jenis_surat', label: 'Jenis Surat', render: (r) => <span className="font-bold text-slate-800">{r?.jenis_surat}</span> },
                                { key: 'keperluan', label: 'Keperluan', render: (r) => <span className="text-slate-600 text-xs">{r?.keperluan}</span> },
                                { key: 'nomor_surat', label: 'Nomor Surat Terbit', render: (r) => <span className="text-xs font-mono font-semibold text-indigo-700">{r?.nomor_surat || '-'}</span> },
                                { key: 'lampiran', label: 'Lampiran Mahasiswa', render: (r) => {
                                    const list = Array.isArray(r?.lampiran_list) && r.lampiran_list.length > 0
                                        ? r.lampiran_list
                                        : (r?.file_lampiran ? [r.file_lampiran] : []);
                                    if (list.length === 0) return <span className="text-slate-400 text-xs">-</span>;
                                    return (
                                        <div className="flex flex-wrap gap-1">
                                            {list.map((f, idx) => (
                                                <a
                                                    key={idx}
                                                    href={`/file/privat/surat/${r.id}/lampiran-${idx}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs text-blue-600 hover:bg-blue-50 hover:underline"
                                                >
                                                    <i className="bi bi-paperclip" />
                                                    {list.length > 1 ? `Lampiran #${idx + 1}` : 'Lampiran'}
                                                </a>
                                            ))}
                                        </div>
                                    );
                                }},
                                { key: 'file_surat', label: 'Surat Selesai (LLD)', render: (r) => (r?.file_surat_jadi || r?.file_surat_selesai) ? (
                                    <a href={`/file/privat/surat/${r.id}/${r?.file_surat_jadi ? 'jadi' : 'selesai'}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 hover:underline">
                                        <i className="bi bi-file-earmark-check-fill" /> Unduh Surat
                                    </a>
                                ) : <span className="text-slate-400 text-xs">Belum terbit</span> },
                                { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || 'diajukan'} /> },
                            ]}
                            emptyTitle="Belum ada permohonan surat dari mahasiswa ini"
                        />
                    </div>
                )}

                {/* Tab 6: Prestasi dan beasiswa */}
                {activeTab === 'luaran' && (
                    <div className="space-y-6">
                        {/* Sub-tabel Luaran / Prestasi */}
                        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                                <i className="bi bi-trophy text-amber-600" />
                                Riwayat Luaran & Prestasi Mahasiswa
                            </h4>
                            <DataTable
                                searchable={false}
                                perPage={10}
                                data={luaranList}
                                columns={[
                                    { key: 'judul', label: 'Judul Prestasi / Karya', render: (r) => (
                                        <div>
                                            <div className="font-semibold text-slate-800">{r?.judul}</div>
                                            <div className="text-[11px] text-slate-400">{r?.kategori || 'Prestasi'} • Tingkat: {r?.tingkat || '-'}</div>
                                        </div>
                                    ) },
                                    { key: 'tahun', label: 'Tahun', render: (r) => <span className="text-xs text-slate-700">{r?.tahun || '-'}</span> },
                                    { key: 'fileBukti', label: 'Bukti Sertifikat', render: (r) => r?.fileBukti ? (
                                        <a href={`/file/privat/luaran/${r.idLuaran}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                                            <i className="bi bi-file-earmark-image" /> Lihat Bukti
                                        </a>
                                    ) : <span className="text-slate-400 text-xs">-</span> },
                                    { key: 'status', label: 'Status Validasi', render: (r) => <Badge status={r?.status || 'pending'} /> },
                                ]}
                                emptyTitle="Belum ada data prestasi / luaran yang diajukan"
                            />
                        </div>

                        {/* Sub-tabel Beasiswa */}
                        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
                                <i className="bi bi-wallet2 text-emerald-600" />
                                Riwayat Bantuan Beasiswa
                            </h4>
                            <DataTable
                                searchable={false}
                                perPage={10}
                                data={beasiswaList}
                                columns={[
                                    { key: 'jenisBeasiswa', label: 'Jenis & Periode', render: (r) => (
                                        <div>
                                            <div className="font-semibold text-slate-800">{r?.jenisBeasiswa || 'Beasiswa Disabilitas'}</div>
                                            <div className="text-[11px] text-slate-400">Periode: {r?.periode || '-'}</div>
                                        </div>
                                    ) },
                                    { key: 'namaBank', label: 'Rekening Bank', render: (r) => (
                                        <div className="text-xs">
                                            <span className="font-semibold text-slate-800">{r?.namaBank}</span> - {r?.noRekening}
                                            <div className="text-[11px] text-slate-400">a.n. {r?.atasNama}</div>
                                        </div>
                                    ) },
                                    { key: 'bukuTabungan', label: 'Buku Tabungan', render: (r) => r?.fileBukuTabungan ? (
                                        <a href={`/file/privat/beasiswa/${r.idBeasiswa}/buku_tabungan`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">
                                            <i className="bi bi-file-earmark-pdf" /> Lihat Cover
                                        </a>
                                    ) : <span className="text-slate-400 text-xs">-</span> },
                                    { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || 'Menunggu Verifikasi'} /> },
                                ]}
                                emptyTitle="Belum ada riwayat pengajuan beasiswa"
                            />
                        </div>
                    </div>
                )}

                {/* Tab 7: Linimasa aktivitas mahasiswa */}
                {activeTab === 'aktivitas' && (
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                    Linimasa Rekam Jejak Aktivitas (Student Activity Feed)
                                </h4>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    Catatan audit kronologis seluruh aksi dan interaksi yang dilakukan oleh mahasiswa ini di sistem.
                                </p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                {aktivitasList.length} Catatan Terekam
                            </span>
                        </div>

                        {aktivitasList.length === 0 ? (
                            <div className="text-center py-12 text-slate-400">
                                <i className="bi bi-clock-history text-4xl block mb-2 text-slate-300" />
                                <div className="text-sm font-semibold">Belum ada rekam jejak aktivitas</div>
                                <div className="text-xs mt-1">Aktivitas mahasiswa akan otomatis tercatat setiap kali mereka berinteraksi di portal.</div>
                            </div>
                        ) : (
                            <div className="relative pl-6 border-l-2 border-slate-200 space-y-6">
                                {aktivitasList.map((item, idx) => (
                                    <div key={item.id || idx} className="relative group">
                                        {/* Titik Lingkaran Timeline */}
                                        <div className="absolute -left-[31px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white bg-blue-600 shadow-sm" />
                                        
                                        <div className="rounded-2xl border border-slate-100 bg-slate-50/80 p-4 transition group-hover:bg-blue-50/40 group-hover:border-blue-100">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                                                <div className="text-xs font-bold text-slate-800">
                                                    {item.aktivitas}
                                                </div>
                                                <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                                                    <i className="bi bi-clock" />
                                                    {formatDateTime(item.created_at)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Modal Tolak Pas Foto Profil Custom (Tanpa Alert Browser) */}
            <Modal
                open={showTolakModal}
                onClose={() => setShowTolakModal(false)}
                title="Tolak Pengajuan Pas Foto Profil"
            >
                <form onSubmit={handleTolakFotoSubmit} className="space-y-4">
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 border border-slate-100">
                        {mhs.fotoProfilPending ? (
                            <img
                                src={`/file/privat/profil/${mhs.idMahasiswa}/pending`}
                                alt="Foto Diajukan"
                                className="h-14 w-14 rounded-xl object-cover border border-slate-200 shadow-2xs"
                            />
                        ) : null}
                        <div className="text-xs">
                            <p className="font-bold text-slate-800">{mhs.nama}</p>
                            <p className="text-slate-500 font-mono">{mhs.nim}</p>
                            <p className="text-slate-500">{mhs.jurusan}</p>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Alasan Penolakan <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                            rows={3}
                            required
                            value={alasanTolak}
                            onChange={(e) => setAlasanTolak(e.target.value)}
                            placeholder="Tuliskan catatan mengapa foto ini ditolak..."
                            className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                        />
                        <p className="mt-1 text-[11px] text-slate-400">
                            Catatan ini akan langsung tampil di portal mahasiswa agar mahasiswa mengunggah foto yang sesuai.
                        </p>
                    </div>

                    {/* Quick Template Buttons */}
                    <div>
                        <span className="block text-[11px] font-semibold text-slate-500 mb-1.5">Pilihan Cepat Alasan:</span>
                        <div className="flex flex-wrap gap-1.5">
                            {[
                                'Wajib mengenakan jas almamater resmi UNPAM.',
                                'Foto buram atau wajah tidak tampak dengan jelas.',
                                'Latar belakang foto harus polos (bukan pemandangan/pola).',
                                'Foto berupa swafoto santai, bukan pas foto resmi.',
                            ].map((tpl) => (
                                <button
                                    key={tpl}
                                    type="button"
                                    onClick={() => setAlasanTolak(tpl)}
                                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                                >
                                    {tpl.slice(0, 32)}...
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={() => setShowTolakModal(false)}
                            disabled={verifikasiLoading}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={verifikasiLoading}
                            className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-rose-700 transition cursor-pointer disabled:opacity-50"
                        >
                            {verifikasiLoading ? 'Memproses...' : 'Kirim Penolakan'}
                        </button>
                    </div>
                </form>
            </Modal>
        </AdminLayout>
    );
}