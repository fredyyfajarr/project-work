import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import Badge from '../../Components/Badge';

export default function Dashboard({ mahasiswa = {}, tracer = null, stats = {} }) {
    const m = mahasiswa || {};
    const hasFilled = Boolean(stats?.hasFilledTracer);

    return (
        <AdminLayout title="Portal Alumni LLD">
            <div className="space-y-6">
                {/* Notifikasi Perlu Pemutakhiran Data Tracer Study */}
                {!hasFilled && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white font-bold text-lg shadow-xs">
                                <i className="bi bi-exclamation-triangle-fill" />
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-amber-950">Data Tracer Study Belum Diisi</h4>
                                <p className="text-xs text-amber-800">
                                    Mohon lengkapi data pekerjaan dan transisi karier Anda untuk mendukung akreditasi dan evaluasi layanan LLD UNPAM.
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/alumni/tracer-study"
                            className="shrink-0 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-700 transition"
                        >
                            <span>Isi Tracer Study</span>
                            <i className="bi bi-arrow-right" />
                        </Link>
                    </div>
                )}

                {/* Banner Selamat Datang & Profil Singkat Alumni */}
                <div className="rounded-3xl bg-gradient-to-r from-[#1e88e5] to-[#1565c0] p-6 text-white shadow-lg md:p-8 relative overflow-hidden">
                    <div className="relative z-10 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                            <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                                Sistem Alumni Mahasiswa Disabilitas
                            </span>
                            <span className="inline-block rounded-full bg-emerald-400/90 text-slate-900 px-2.5 py-0.5 text-xs font-extrabold uppercase">
                                Status: {m?.status ? String(m.status).toUpperCase() : 'LULUS'}
                            </span>
                        </div>

                        <h2 className="text-2xl font-black tracking-tight md:text-3xl text-white">
                            Selamat Datang, {m?.nama || 'Alumni'}!
                        </h2>
                        <p className="mt-2 text-xs sm:text-sm text-blue-100 leading-relaxed">
                            Terima kasih telah menjadi bagian dari alumni Universitas Pamulang. Mari bantu adik tingkat dan lembaga dengan memperbarui data Tracer Study Anda secara berkala.
                        </p>

                        {/* Quick Metadata Bar */}
                        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/90 font-medium border-t border-white/20 pt-3">
                            <div>NIM: <span className="font-bold text-white">{m?.nim || '-'}</span></div>
                            <div>Program Studi: <span className="font-bold text-white">{m?.jurusan || '-'}</span></div>
                            <div>Angkatan: <span className="font-bold text-white">{m?.angkatan || '-'}</span></div>
                            <div>Tahun Kelulusan: <span className="font-bold text-white">{stats?.tahunLulus || m?.tahunLulus || '-'}</span></div>
                        </div>

                        {/* Navigasi Layanan Cepat */}
                        <div className="mt-5 flex flex-wrap gap-2.5">
                            <Link
                                href="/alumni/tracer-study"
                                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-[#1976d2] shadow-xs transition hover:bg-blue-50"
                            >
                                <i className="bi bi-briefcase-fill" />
                                <span>{hasFilled ? 'Perbarui Tracer Study' : 'Isi Tracer Study Sekarang'}</span>
                            </Link>
                            <Link
                                href="/alumni/surat"
                                className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
                            >
                                <i className="bi bi-envelope-paper-fill" />
                                <span>Permohonan Surat Alumni</span>
                            </Link>
                            <Link
                                href="/alumni/akademik"
                                className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
                            >
                                <i className="bi bi-mortarboard-fill" />
                                <span>Riwayat Akademik Kelulusan</span>
                            </Link>
                            <Link
                                href="/alumni/aspirasi"
                                className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/25 px-4 py-2 text-xs font-semibold text-white transition hover:bg-white/25"
                            >
                                <i className="bi bi-chat-left-text-fill" />
                                <span>Kirim Aspirasi</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Ringkasan Data Tracer Study & Statistik */}
                <div className="grid gap-5 md:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Status Pekerjaan</span>
                            <Badge status={tracer?.statusPekerjaan ? 'Disetujui' : 'Belum Mengisi'} />
                        </div>
                        <div className="mt-3 text-lg font-bold text-slate-800">{stats?.statusPekerjaan || 'Belum Diisi'}</div>
                        <p className="mt-1 text-xs text-slate-500 truncate">
                            {tracer?.namaInstansi ? `Instansi: ${tracer.namaInstansi}` : 'Belum mengisi data instansi kerja'}
                        </p>
                        {stats?.lastUpdatedTracer && (
                            <div className="mt-2 text-[11px] text-slate-400">
                                Terakhir diperbarui: {stats.lastUpdatedTracer}
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Akademik Kelulusan</div>
                        <div className="mt-3 text-lg font-bold text-slate-800">{m?.jurusan || '-'}</div>
                        <p className="mt-1 text-xs text-slate-500">
                            Lulus Tahun {stats?.tahunLulus || '-'} • Angkatan {m?.angkatan || '-'}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                        <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Layanan Terkirim</div>
                        <div className="mt-3 text-lg font-bold text-slate-800">
                            {stats?.aspirasiCount ?? 0} Aspirasi • {stats?.suratCount ?? 0} Surat
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                            Saluran aspirasi dan administrasi surat aktif
                        </p>
                    </div>
                </div>

                {/* Informasi Layanan & Pengumuman LLD */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
                    <div className="flex items-center gap-2 mb-2">
                        <i className="bi bi-megaphone-fill text-[#2196f3] text-lg" />
                        <h3 className="text-base font-bold text-slate-800">Pengumuman & Layanan Alumni Disabilitas</h3>
                    </div>
                    <p className="text-xs text-slate-500">
                        Informasi terkini kegiatan kemitraan kerja sama dan layanan transisi karier untuk lulusan Universitas Pamulang.
                    </p>

                    <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                        <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 text-xs text-slate-700">
                            <div className="font-bold text-[#1565c0] flex items-center gap-2 mb-1">
                                <i className="bi bi-briefcase text-sm" />
                                Penyaluran Lowongan Kerja Inklusif
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                LLD UNPAM secara aktif menghubungkan alumni penyandang disabilitas dengan mitra industri BUMN dan swasta. Pastikan data kontak (Nomor WhatsApp dan Email) di halaman profil Anda selalu terbarui.
                            </p>
                        </div>

                        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-4 text-xs text-slate-700">
                            <div className="font-bold text-indigo-900 flex items-center gap-2 mb-1">
                                <i className="bi bi-award text-sm" />
                                Surat Keterangan & Rekomendasi Kerja
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                Membutuhkan Surat Rekomendasi Kerja Inklusif atau Surat Keterangan Lulus LLD untuk keperluan seleksi kerja? Ajukan melalui menu Permohonan Surat secara online.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
