import { Link } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import Badge from '../../Components/Badge';

export default function Dashboard({ mahasiswa = {}, tracer = null, stats = {} }) {
    const m = mahasiswa || {};
    const hasFilled = Boolean(stats?.hasFilledTracer);
    const initials = String(m.nama || 'A')
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('');

    return (
        <AdminLayout title="Portal Alumni LLD">
            <div className="space-y-6">
                {!hasFilled && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 dark:bg-amber-950/40 dark:border-amber-700/60 dark:text-amber-100">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-700 text-white font-bold text-lg shadow-xs">
                                <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold text-amber-950 dark:text-amber-100">Data Tracer Study Belum Diisi</h2>
                                <p className="text-xs text-amber-900 dark:text-amber-200">
                                    Mohon lengkapi data pekerjaan dan transisi karier Anda untuk mendukung akreditasi dan evaluasi layanan LLD UNPAM.
                                </p>
                            </div>
                        </div>
                        <Link
                            href="/alumni/tracer-study"
                            className="shrink-0 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-amber-700 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-800 transition"
                        >
                            <span>Isi Tracer Study</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                )}

                {/* Kartu identitas alumni terstruktur */}
                <section className="rounded-2xl border border-slate-200/90 border-t-4 border-t-[#1976d2] bg-white p-5 sm:p-6 shadow-xs dark:bg-slate-900 dark:border-white/10 dark:border-t-[#1976d2]">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div className="flex items-start sm:items-center gap-4">
                            {m.fotoProfil ? (
                                <img
                                    src={`/file/privat/profil/${m.idMahasiswa}/aktif`}
                                    alt={m.nama || 'Foto Alumni'}
                                    width="64"
                                    height="64"
                                    className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl object-cover border border-slate-200 shrink-0"
                                />
                            ) : (
                                <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 text-lg font-extrabold text-[#1565c0] dark:text-sky-300">
                                    {initials || 'A'}
                                </div>
                            )}

                            <div className="min-w-0">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                    Portal Alumni Disabilitas • LLD UNPAM
                                </span>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2">
                                    <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                                        {m?.nama || 'Alumni'}
                                    </h1>
                                    <Badge status={m?.status || 'lulus'} />
                                </div>
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 max-w-2xl">
                                    Perbarui data Tracer Study secara berkala untuk mendukung evaluasi layanan inklusif LLD UNPAM.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Link
                                href="/alumni/tracer-study"
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1976d2] hover:bg-[#1565c0] px-4 py-2 text-xs font-bold text-white shadow-xs transition"
                            >
                                <i className="bi bi-briefcase-fill" aria-hidden="true" />
                                <span>{hasFilled ? 'Perbarui Tracer Study' : 'Isi Tracer Study'}</span>
                            </Link>
                            <Link
                                href="/alumni/surat"
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                            >
                                <i className="bi bi-envelope-paper-fill text-[#1976d2] dark:text-sky-400" aria-hidden="true" />
                                <span>Permohonan Surat</span>
                            </Link>
                            <Link
                                href="/alumni/akademik"
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                            >
                                <i className="bi bi-mortarboard-fill text-[#1976d2] dark:text-sky-400" aria-hidden="true" />
                                <span>Riwayat Akademik</span>
                            </Link>
                        </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-white/10 grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-white/10 px-3.5 py-2.5">
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">NIM</span>
                            <span className="mt-0.5 block text-xs sm:text-sm font-mono font-bold text-slate-800 dark:text-white">{m?.nim || '-'}</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-white/10 px-3.5 py-2.5">
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Program Studi</span>
                            <span className="mt-0.5 block text-xs sm:text-sm font-bold text-slate-800 dark:text-white truncate" title={m?.jurusan || '-'}>{m?.jurusan || '-'}</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-white/10 px-3.5 py-2.5">
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Angkatan (TS)</span>
                            <span className="mt-0.5 block text-xs sm:text-sm font-bold text-slate-800 dark:text-white">{m?.angkatan || '-'}</span>
                        </div>
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-white/10 px-3.5 py-2.5">
                            <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Tahun Kelulusan</span>
                            <span className="mt-0.5 block text-xs sm:text-sm font-bold text-slate-800 dark:text-white">{stats?.tahunLulus || m?.tahunLulus || '-'}</span>
                        </div>
                    </div>
                </section>

                {/* Ringkasan Data Tracer Study & Statistik */}
                <div className="grid gap-5 md:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-5 shadow-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Status Pekerjaan</span>
                            <Badge status={tracer?.statusPekerjaan ? 'Disetujui' : 'Belum Mengisi'} />
                        </div>
                        <div className="mt-3 text-lg font-bold text-slate-800 dark:text-white">{stats?.statusPekerjaan || 'Belum Diisi'}</div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 truncate">
                            {tracer?.namaInstansi ? `Instansi: ${tracer.namaInstansi}` : 'Belum mengisi data instansi kerja'}
                        </p>
                        {stats?.lastUpdatedTracer && (
                            <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                                Terakhir diperbarui: {stats.lastUpdatedTracer}
                            </div>
                        )}
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-5 shadow-xs">
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Akademik Kelulusan</div>
                        <div className="mt-3 text-lg font-bold text-slate-800 dark:text-white">{m?.jurusan || '-'}</div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                            Lulus Tahun {stats?.tahunLulus || '-'} • Angkatan {m?.angkatan || '-'}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-5 shadow-xs">
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">Layanan Terkirim</div>
                        <div className="mt-3 text-lg font-bold text-slate-800 dark:text-white">
                            {stats?.aspirasiCount ?? 0} Aspirasi • {stats?.suratCount ?? 0} Surat
                        </div>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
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
