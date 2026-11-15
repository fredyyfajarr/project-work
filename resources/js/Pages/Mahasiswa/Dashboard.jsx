import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import Badge from '../../Components/Badge';
import TextToSpeechButton from '../../Components/TextToSpeechButton';

export default function Dashboard({
    mahasiswa = {},
    akademik = [],
    latest = null,
    luaranCount = 0,
    luaranPending = 0,
    luaranValid = 0,
    luaranDitolak = 0,
    jadwalCount = 0,
    latestJadwal = null,
    aspirasiCount = 0,
    aspirasiTerbaru = null,
    informasiLayanan = {},
}) {
    const m = mahasiswa || {};
    const rows = Array.isArray(akademik) ? akademik : [];
    const last = latest || rows[rows.length - 1] || null;
    const ipkNumber = last?.ipk != null ? Number(last.ipk) : null;
    const isPerluMonitoring = ipkNumber !== null && ipkNumber < 2.75;

    // Analisis Checklist Langkah Mandiri Mahasiswa
    const hasFoto = m.fotoProfilStatus === 'approved';
    const isFotoPending = m.fotoProfilStatus === 'pending';
    const isFotoRejected = m.fotoProfilStatus === 'rejected';

    const hasJadwal = Boolean(latestJadwal);

    const hasKhsRejected = rows.some((r) => r.statusVerifikasi === 'ditolak');
    const hasKhsPending = rows.some((r) => r.statusVerifikasi === 'pending');
    const hasKhs = rows.length > 0 && !hasKhsRejected;

    const checklistItems = [
        {
            id: 'foto',
            title: 'Pas Foto Resmi Almamater',
            done: hasFoto,
            statusLabel: hasFoto
                ? 'Terverifikasi'
                : isFotoPending
                ? 'Menunggu ACC Admin'
                : isFotoRejected
                ? 'Ditolak (Perlu Upload Ulang)'
                : 'Belum Ada Foto',
            statusColor: hasFoto
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : isFotoPending
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : isFotoRejected
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-slate-100 text-slate-600 border-slate-200',
            desc: hasFoto
                ? 'Pas foto formal Anda telah disetujui sebagai identitas resmi almamater.'
                : isFotoRejected
                ? 'Foto ditolak karena belum sesuai standar resmi almamater. Klik untuk unggah ulang.'
                : 'Unggah pas foto formal berkemeja rapi / jas almamater latar polos untuk kartu identitas.',
            actionLabel: hasFoto ? 'Lihat Profil' : isFotoRejected ? 'Upload Ulang Foto' : 'Unggah Foto',
            actionHref: '/mahasiswa/profil',
            icon: 'bi-person-badge',
        },
        {
            id: 'jadwal',
            title: 'Jadwal Kuliah Semester Ini',
            done: hasJadwal,
            statusLabel: hasJadwal ? `Semester ${latestJadwal.semester} Terunggah` : 'Belum Diunggah',
            statusColor: hasJadwal
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-700 border-amber-200',
            desc: hasJadwal
                ? 'Jadwal Anda tersimpan di sistem LLD. Fasilitasi JBI/aksesibilitas kelas sedang dipantau.'
                : 'Unggah jadwal perkuliahan agar tim LLD dapat menyiapkan pendamping JBI atau ruang kuliah ramah akses.',
            actionLabel: hasJadwal ? 'Kelola Jadwal' : '+ Unggah Jadwal',
            actionHref: '/mahasiswa/jadwal',
            icon: 'bi-calendar-check',
        },
        {
            id: 'khs',
            title: 'KHS & Capaian Akademik',
            done: hasKhs,
            statusLabel: hasKhsRejected
                ? 'KHS Perlu Perbaikan'
                : hasKhsPending
                ? 'Menunggu Verifikasi BAAK'
                : rows.length > 0
                ? `${rows.length} Semester Tercatat`
                : 'Belum Diinput',
            statusColor: hasKhsRejected
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : hasKhsPending
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : rows.length > 0
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-100 text-slate-600 border-slate-200',
            desc: hasKhsRejected
                ? 'Terdapat bukti KHS yang ditolak admin LLD. Silakan klik tombol perbaiki untuk unggah ulang.'
                : rows.length > 0
                ? `IPK akumulatif Anda saat ini: ${ipkNumber ? ipkNumber.toFixed(2) : '-'}. Data tersinkronisasi otomatis.`
                : 'Input nilai IPS dan unggah bukti KHS dari MyUnpam per semester untuk memantau kemajuan studi.',
            actionLabel: hasKhsRejected ? 'Perbaiki KHS Sekarang' : rows.length > 0 ? 'Lihat Riwayat KHS' : '+ Input KHS',
            actionHref: '/mahasiswa/akademik',
            icon: 'bi-mortarboard',
        },
        {
            id: 'layanan',
            title: 'Komunikasi & Layanan LLD',
            done: Boolean(aspirasiTerbaru?.tanggapan || aspirasiCount > 0),
            statusLabel: aspirasiTerbaru?.tanggapan
                ? 'Ada Tanggapan LLD'
                : aspirasiCount > 0
                ? `${aspirasiCount} Aspirasi Terkirim`
                : 'Layanan Terbuka',
            statusColor: aspirasiTerbaru?.tanggapan
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-blue-50 text-blue-700 border-blue-200',
            desc: aspirasiTerbaru?.tanggapan
                ? `Tanggapan resmi LLD: "${aspirasiTerbaru.tanggapan.slice(0, 70)}..."`
                : 'Sampaikan kendala fasilitas lift, kebutuhan JBI, atau konsultasi beasiswa ke tim LLD UNPAM.',
            actionLabel: aspirasiTerbaru?.tanggapan ? 'Dengar Tanggapan' : 'Sampaikan Aspirasi',
            actionHref: '/mahasiswa/aspirasi',
            icon: 'bi-chat-heart',
        },
    ];

    const completedCount = checklistItems.filter((i) => i.done).length;
    const progressPercent = Math.round((completedCount / checklistItems.length) * 100);

    const checklistAudioText = `Panduan Langkah Anda. Kesiapan berkas dan akademik Anda saat ini ${progressPercent} persen. ${completedCount} dari 4 langkah telah siap. ` +
        checklistItems.map((item) => `${item.title}: status ${item.statusLabel}.`).join(' ');

    const ewsAspirasiUrl = `/mahasiswa/aspirasi?kategori=Akademik&subjek=${encodeURIComponent('Permohonan Pendampingan Belajar Sebaya (EWS LLD)')}&pesan=${encodeURIComponent(`Halo Tim Lembaga Layanan Disabilitas UNPAM, saya ${m.nama || ''} (NIM: ${m.nim || '-'}) dari program studi ${m.jurusan || '-'}.\n\nBerdasarkan pantauan Early Warning System (EWS) pada dashboard semester ${last?.semester || ''}, capaian IPK saya adalah ${ipkNumber ? ipkNumber.toFixed(2) : '-'} (di bawah 2.75).\n\nSaya memohon bantuan fasilitasi pendampingan belajar / tutor sebaya (peer tutor) dari rekan volunteer LLD untuk membantu memahami materi perkuliahan.`)}`;

    return (
        <AdminLayout title="Dashboard Mahasiswa">
            {/* 1. Header Banner Profil Singkat Sesuai KAK 8.5.2.a */}
            <section className="rounded-3xl bg-gradient-to-r from-[#2196f3] via-[#1e40af] to-[#1e3a8a] p-6 text-white shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                                Sistem Layanan Disabilitas • Mahasiswa Aktif
                            </span>
                            <TextToSpeechButton
                                text={`Selamat datang di Portal NADI LLD Universitas Pamulang, ${m.nama || 'Mahasiswa'}. Program Studi ${m.jurusan || ''}. IPK Anda saat ini adalah ${ipkNumber ? ipkNumber.toFixed(2) : 'belum tercatat'}.`}
                                label="Dengar Sambutan"
                                className="border border-white/20 bg-white/10 text-white hover:bg-white/20"
                            />
                        </div>
                        <h1 className="mt-2 text-xl font-bold md:text-2xl">Selamat Datang, {m.nama || 'Mahasiswa'}</h1>
                        <p className="mt-1 text-sm text-white/90">
                            NIM: <span className="font-mono font-bold">{m.nim || '-'}</span> • Program Studi: <strong>{m.jurusan || '-'}</strong> • Angkatan {m.angkatan || '-'}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1 text-xs font-medium text-white">
                                <i className="bi bi-person-wheelchair" />
                                {m.disabilitas || m.jenisHambatan || 'Disabilitas'}
                            </span>
                            <Badge status={m.status || 'aktif'} />
                            {m.jalurMasuk && !['reguler', 'non beasiswa', '-'].includes(m.jalurMasuk.toLowerCase()) && (
                                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-400/20 px-2.5 py-1 text-xs font-semibold text-emerald-200 border border-emerald-400/30">
                                    <i className="bi bi-award-fill" /> {m.jalurMasuk}
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                        <Link href="/mahasiswa/jadwal" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-blue-700 hover:bg-blue-50 transition shadow-sm">
                            <i className="bi bi-calendar-week" /> Kelola Jadwal
                        </Link>
                        <Link href="/mahasiswa/luaran" className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-500/30 hover:bg-blue-500/40 border border-white/20 px-4 py-2.5 text-xs font-bold text-white transition">
                            <i className="bi bi-plus-circle" /> Tambah Luaran
                        </Link>
                    </div>
                </div>
            </section>

            {/* 1.1 Early Warning System (EWS) Akademik Interaktif LLD */}
            {isPerluMonitoring && (
                <div className="mt-4 rounded-3xl border-2 border-rose-300 bg-gradient-to-r from-rose-50 via-amber-50/70 to-white p-5 shadow-sm">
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
                                        IPK: {ipkNumber.toFixed(2)} (Batas Standar: 2.75)
                                    </span>
                                </div>
                                <p className="text-xs text-rose-900 mt-1 max-w-2xl leading-relaxed">
                                    Indeks Prestasi Kumulatif Anda semester ini berada di bawah batas evaluasi standar. Lembaga Layanan Disabilitas (LLD) UNPAM menyediakan <strong>fasilitasi pendampingan belajar sebaya (tutor)</strong> dan konseling akademik untuk mendampingi studi Anda.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full md:w-auto pt-2 md:pt-0 border-t md:border-t-0 border-rose-200">
                            <TextToSpeechButton
                                text={`Peringatan Dini Akademik. Capaian Indeks Prestasi Kumulatif Anda semester ini adalah ${ipkNumber.toFixed(2)}, di bawah batas standar 2.75. Lembaga Layanan Disabilitas Universitas Pamulang siap memfasilitasi pendampingan belajar sebaya atau konseling akademik untuk Anda. Silakan klik tombol Minta Pendampingan Sebaya.`}
                                label="Dengar Peringatan"
                                className="bg-white border-rose-200 text-rose-700 hover:bg-rose-50"
                            />
                            <Link
                                href={ewsAspirasiUrl}
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition cursor-pointer"
                            >
                                <i className="bi bi-people-fill" />
                                <span>🤝 Minta Pendampingan Sebaya</span>
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            {/* 2. Kartu Metrik Akademik & Aktivitas KAK 8.5.2.a */}
            <div className="mt-4 grid gap-3 grid-cols-2 sm:grid-cols-3 xl:grid-cols-5">
                <div className="rounded-2xl bg-white p-4 text-center shadow-xs border border-slate-100">
                    <span className="text-xs font-medium text-slate-500">IPK Kumulatif</span>
                    <div className="mt-1 text-2xl font-black text-blue-600">
                        {last?.ipk != null ? Number(last.ipk).toFixed(2) : '-'}
                    </div>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-xs border border-slate-100">
                    <span className="text-xs font-medium text-slate-500">IPS Terakhir</span>
                    <div className="mt-1 text-2xl font-black text-indigo-600">
                        {last?.ips != null ? Number(last.ips).toFixed(2) : '-'}
                    </div>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-xs border border-slate-100">
                    <span className="text-xs font-medium text-slate-500">Semester Berjalan</span>
                    <div className="mt-1 text-2xl font-black text-slate-800">
                        Smt {last?.semester ?? '-'}
                    </div>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-xs border border-slate-100">
                    <span className="text-xs font-medium text-slate-500">Luaran Prestasi</span>
                    <div className="mt-1 text-2xl font-black text-amber-600">
                        {luaranCount}
                    </div>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-xs border border-slate-100 col-span-2 sm:col-span-1">
                    <span className="text-xs font-medium text-slate-500">Status Unggah Jadwal</span>
                    <div className="mt-1 text-base font-bold">
                        {latestJadwal ? (
                            <span className="text-emerald-600 inline-flex items-center gap-1">
                                <i className="bi bi-check-circle-fill" /> Sudah Unggah
                            </span>
                        ) : (
                            <span className="text-rose-600 inline-flex items-center gap-1">
                                <i className="bi bi-exclamation-circle-fill" /> Belum Unggah
                            </span>
                        )}
                    </div>
                </div>
            </div>

            {/* 2.1 Checklist Langkah Mandiri Mahasiswa Disabilitas (Student Guided Action Roadmap) */}
            <div className="mt-5 rounded-3xl border border-slate-200/80 bg-white p-5 md:p-6 shadow-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-blue-100 text-blue-700 text-sm font-black">
                                <i className="bi bi-compass-fill" />
                            </span>
                            <h3 className="font-black text-slate-800 text-base md:text-lg">
                                Langkah Kunci Anda Semester Ini
                            </h3>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            Panduan langkah mandiri ramah disabilitas: cek status berkas, jadwal kuliah, KHS, dan komunikasi layanan LLD Anda.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <TextToSpeechButton
                            text={checklistAudioText}
                            label="Dengar Panduan Langkah"
                            className="bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        />
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2">
                            <div className="text-right">
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Status Kesiapan</div>
                                <div className="text-xs font-black text-slate-800">{completedCount} dari {checklistItems.length} Siap ({progressPercent}%)</div>
                            </div>
                            <div className="w-16 h-2 rounded-full bg-slate-200 overflow-hidden">
                                <div
                                    className={`h-full transition-all duration-500 ${
                                        progressPercent === 100 ? 'bg-emerald-500' : progressPercent >= 50 ? 'bg-blue-600' : 'bg-amber-500'
                                    }`}
                                    style={{ width: `${progressPercent}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {checklistItems.map((item) => (
                        <div
                            key={item.id}
                            className={`rounded-2xl border p-4 flex flex-col justify-between transition hover:shadow-xs ${
                                item.done
                                    ? 'bg-slate-50/60 border-slate-200/80'
                                    : 'bg-white border-blue-200/80 shadow-2xs'
                            }`}
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-2.5">
                                    <div className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg ${
                                        item.done ? 'bg-emerald-100 text-emerald-700' : 'bg-blue-100 text-blue-700'
                                    }`}>
                                        <i className={`bi ${item.done ? 'bi-check2-circle' : item.icon}`} />
                                    </div>
                                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${item.statusColor}`}>
                                        {item.statusLabel}
                                    </span>
                                </div>
                                <h4 className="font-bold text-slate-800 text-xs sm:text-sm mb-1">{item.title}</h4>
                                <p className="text-[11px] text-slate-500 leading-relaxed">{item.desc}</p>
                            </div>

                            <div className="mt-4 pt-3 border-t border-slate-100">
                                <Link
                                    href={item.actionHref}
                                    className={`w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-bold transition cursor-pointer ${
                                        item.done
                                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                                            : 'bg-[#2196f3] hover:bg-[#1976d2] text-white shadow-xs'
                                    }`}
                                >
                                    <span>{item.actionLabel}</span>
                                    <i className="bi bi-arrow-right text-[11px]" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 3. Panel Status Jadwal Terbaru & Status Validasi Luaran (KAK 8.5.2.a) */}
            <div className="mt-4 grid gap-4 lg:grid-cols-3">
                {/* Status Jadwal Perkuliahan */}
                <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="font-bold text-slate-800 text-sm">Jadwal Perkuliahan Terbaru</h4>
                            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                                {latestJadwal ? `Semester ${latestJadwal.semester}` : 'Semester Ini'}
                            </span>
                        </div>
                        {latestJadwal ? (
                            <div className="space-y-2 text-xs text-slate-600">
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-400">Judul:</span>
                                    <span className="font-semibold text-slate-800">{latestJadwal.judul_jadwal || 'Jadwal Kuliah'}</span>
                                </div>
                                <div className="flex justify-between py-1 border-b border-slate-100">
                                    <span className="text-slate-400">Status:</span>
                                    <span className="font-semibold text-emerald-600">Terunggah di Sistem LLD</span>
                                </div>
                                <div className="flex justify-between py-1">
                                    <span className="text-slate-400">Tanggal Unggah:</span>
                                    <span className="font-medium text-slate-700">
                                        {latestJadwal.created_at ? (
                                            new Date(latestJadwal.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' • ' +
                                            new Date(latestJadwal.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
                                        ) : '-'}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-800">
                                <i className="bi bi-info-circle mr-1 text-amber-600" />
                                Anda belum mengunggah jadwal semester ini. Silakan unggah file PDF/Foto jadwal perkuliahan Anda.
                            </div>
                        )}
                    </div>
                    <div className="mt-4">
                        <Link href="/mahasiswa/jadwal" className="block text-center rounded-xl bg-slate-100 hover:bg-slate-200 py-2 text-xs font-semibold text-slate-700 transition">
                            {latestJadwal ? 'Lihat / Perbarui Jadwal' : '+ Unggah Jadwal Sekarang'}
                        </Link>
                    </div>
                </div>

                {/* Status Validasi Luaran */}
                <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="font-bold text-slate-800 text-sm">Status Validasi Luaran</h4>
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold text-amber-700">
                                Total {luaranCount}
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                            <div className="rounded-xl bg-amber-50/80 p-2.5 border border-amber-100">
                                <div className="text-[11px] font-semibold text-amber-800">Menunggu</div>
                                <div className="text-xl font-black text-amber-700 mt-0.5">{luaranPending}</div>
                            </div>
                            <div className="rounded-xl bg-emerald-50/80 p-2.5 border border-emerald-100">
                                <div className="text-[11px] font-semibold text-emerald-800">Disetujui</div>
                                <div className="text-xl font-black text-emerald-700 mt-0.5">{luaranValid}</div>
                            </div>
                            <div className="rounded-xl bg-rose-50/80 p-2.5 border border-rose-100">
                                <div className="text-[11px] font-semibold text-rose-800">Ditolak</div>
                                <div className="text-xl font-black text-rose-700 mt-0.5">{luaranDitolak}</div>
                            </div>
                        </div>
                        <p className="mt-3 text-[11px] text-slate-500">
                            Luaran prestasi/kegiatan yang disetujui akan tercatat resmi pada portofolio disabilitas LLD UNPAM.
                        </p>
                    </div>
                    <div className="mt-4">
                        <Link href="/mahasiswa/luaran" className="block text-center rounded-xl bg-slate-100 hover:bg-slate-200 py-2 text-xs font-semibold text-slate-700 transition">
                            Kelola & Riwayat Luaran
                        </Link>
                    </div>
                </div>

                {/* Status Aspirasi & Layanan Terbaru */}
                <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h4 className="font-bold text-slate-800 text-sm">Status Aspirasi Layanan</h4>
                            <span className="rounded-full bg-purple-50 px-2 py-0.5 text-[11px] font-bold text-purple-700">
                                {aspirasiCount} Diajukan
                            </span>
                        </div>
                        {aspirasiTerbaru ? (
                            <div className="rounded-xl bg-slate-50 p-3 text-xs border border-slate-100">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="font-bold text-slate-800 truncate max-w-[150px]">{aspirasiTerbaru.subjek}</span>
                                    <Badge status={aspirasiTerbaru.status || 'Diajukan'} />
                                </div>
                                <p className="text-slate-600 line-clamp-2 mt-1">{aspirasiTerbaru.pesan}</p>
                                {aspirasiTerbaru.tanggapan && (
                                    <div className="mt-2 rounded-lg bg-blue-50/80 p-2.5 text-blue-900 border border-blue-100">
                                        <div className="flex items-center justify-between mb-1">
                                            <strong>Tanggapan LLD:</strong>
                                            <TextToSpeechButton
                                                text={`Tanggapan Lembaga Layanan Disabilitas: ${aspirasiTerbaru.tanggapan}`}
                                                label="Dengar"
                                            />
                                        </div>
                                        <p className="line-clamp-3">{aspirasiTerbaru.tanggapan}</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <p className="text-xs text-slate-500">Belum ada aspirasi yang disampaikan.</p>
                        )}
                        <div className="mt-3 rounded-xl bg-blue-50/60 p-2.5 text-[11px] text-blue-900 border border-blue-100 flex items-start gap-2">
                            <i className="bi bi-bell-fill text-blue-600 mt-0.5" />
                            <div>
                                <strong>{informasiLayanan?.semesterAktif || 'Semester Aktif'}</strong>
                                <div className="text-slate-600">{informasiLayanan?.kontakHelpdesk || 'LLD UNPAM'}</div>
                            </div>
                        </div>
                    </div>
                    <div className="mt-4">
                        <Link href="/mahasiswa/aspirasi" className="block text-center rounded-xl bg-slate-100 hover:bg-slate-200 py-2 text-xs font-semibold text-slate-700 transition">
                            Sampaikan Aspirasi Baru
                        </Link>
                    </div>
                </div>
            </div>

            {/* 4. Bagian Riwayat Akademik & Profil */}
            <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-2">Riwayat Nilai Akademik per Semester</h4>
                    {rows.length === 0 ? (
                        <p className="text-sm text-slate-400">Belum ada data nilai akademik yang tercatat oleh LLD.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-xs font-semibold uppercase text-slate-400 border-b border-slate-100">
                                        <th className="pb-2">Semester</th>
                                        <th className="pb-2 text-center">IPS</th>
                                        <th className="pb-2 text-center">IPK</th>
                                        <th className="pb-2 text-right">Evaluasi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {rows.map((r, i) => (
                                        <tr key={i} className="hover:bg-slate-50/50">
                                            <td className="py-2.5 font-medium text-slate-700">Semester {r?.semester}</td>
                                            <td className="py-2.5 text-center font-semibold text-slate-800">{r?.ips ?? '-'}</td>
                                            <td className="py-2.5 text-center font-bold text-blue-600">{r?.ipk ?? '-'}</td>
                                            <td className="py-2.5 text-right">
                                                <Badge status={Number(r?.ipk ?? 4) < 2.75 ? 'Perlu Monitoring' : 'Aman'} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="rounded-2xl bg-white p-5 shadow-xs border border-slate-100">
                    <h4 className="font-bold text-slate-800 mb-2">Informasi Akun & Data Pribadi</h4>
                    {[
                        ['Nama Lengkap', m.nama],
                        ['NIM', m.nim],
                        ['Program Studi', m.jurusan],
                        ['Jenis Hambatan / Disabilitas', m.disabilitas || m.jenisHambatan || '-'],
                        ['Nomor Telepon / WhatsApp', m.noHp || '-'],
                        ['Email Terdaftar', m.email || '-'],
                    ].map(([l, v]) => (
                        <div key={l} className="flex justify-between border-b border-slate-100 py-2.5 text-sm">
                            <span className="text-slate-500">{l}</span>
                            <strong className="text-slate-800 text-right">{v || '-'}</strong>
                        </div>
                    ))}
                    <div className="mt-4 flex gap-2">
                        <Link href="/mahasiswa/profil" className="rounded-xl bg-[#2196f3] hover:bg-[#1976d2] px-4 py-2 text-xs font-bold text-white transition shadow-xs">
                            Edit Kontak & Password
                        </Link>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
