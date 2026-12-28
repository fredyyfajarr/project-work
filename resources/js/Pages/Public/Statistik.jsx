import { Link } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import { route } from '../../lib/route';

function toCards(cards) {
    if (Array.isArray(cards)) return cards;
    if (cards && typeof cards === 'object') return Object.values(cards);
    return [];
}

export default function Statistik({ statistik = {} }) {
    const s = statistik || {};
    const cards = toCards(s.cards);
    const ringkasan = s.ringkasan || {};
    const status = Array.isArray(s.status) ? s.status : [];
    const disabilitas = Array.isArray(s.disabilitas) ? s.disabilitas : [];
    const jurusan = Array.isArray(s.jurusan) ? s.jurusan : [];
    const angkatan = Array.isArray(s.angkatan) ? s.angkatan : [];
    const akademik = s.akademik || {};

    return (
        <PublicLayout>
            <section className="relative min-h-dvh pt-28 pb-20 px-4 sm:px-8 bg-[#eef5fb] dark:bg-[#050d24] transition-colors duration-300">
                <div className="container mx-auto max-w-6xl space-y-10">
                    <div className="text-center max-w-3xl mx-auto">
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            Statistik Lengkap LLD UNPAM
                        </h1>
                        <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
                            Data berikut terhubung langsung dengan database master LLD, menyajikan perkembangan terkini mahasiswa dan luaran akademik secara transparan dan akurat.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {cards.map((stat, i) => (
                            <div
                                key={i}
                                className="flex flex-col items-center justify-center p-5 sm:p-6 rounded-3xl border border-slate-200/80 bg-white shadow-xs dark:border-white/10 dark:bg-slate-900"
                            >
                                <div className="text-3xl sm:text-4xl font-extrabold text-[#1565c0] dark:text-sky-400 font-mono">
                                    {stat?.value ?? 0}
                                </div>
                                <p className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 mt-1 uppercase tracking-wider text-center">
                                    {stat?.label ?? '-'}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        <div className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-5 dark:border-white/10 dark:bg-slate-900">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <i className="bi bi-person-lines-fill text-[#1976d2] dark:text-sky-400" aria-hidden="true" />
                                <span>Status Mahasiswa</span>
                            </h2>

                            <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5 gap-2 text-center">
                                {[
                                    { label: 'Total', val: ringkasan.total },
                                    { label: 'Aktif', val: ringkasan.aktif },
                                    { label: 'Lulus', val: ringkasan.lulus },
                                    { label: 'Cuti', val: ringkasan.cuti },
                                    { label: 'Nonaktif', val: ringkasan.nonaktif },
                                ].map((it) => (
                                    <div key={it.label} className="min-w-0 px-2 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 dark:bg-white/5 dark:border-white/10">
                                        <div className="text-base sm:text-lg font-bold text-[#1565c0] dark:text-sky-400 font-mono">{it.val ?? 0}</div>
                                        <div className="text-[10px] sm:text-[11px] leading-tight text-slate-600 dark:text-slate-300 font-bold uppercase mt-0.5 break-words">{it.label}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/80">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-[#f8fafc] text-[#1565c0] uppercase tracking-wider border-b border-slate-200 font-bold dark:bg-slate-800/80 dark:text-sky-300 dark:border-white/10">
                                        <tr>
                                            <th className="p-3">Status</th>
                                            <th className="p-3 text-right">Total Mahasiswa</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-slate-700 dark:text-slate-200">
                                        {status.length === 0 ? (
                                            <tr><td colSpan="2" className="p-4 text-center text-slate-500 dark:text-slate-400">Belum ada data status.</td></tr>
                                        ) : (
                                            status.map((row, i) => (
                                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                                    <td className="p-3 font-medium">{row?.label ?? '-'}</td>
                                                    <td className="p-3 text-right font-mono font-bold text-[#1565c0] dark:text-sky-400">{row?.total ?? 0}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-5 dark:border-white/10 dark:bg-slate-900">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <i className="bi bi-universal-access text-[#1976d2] dark:text-sky-400" aria-hidden="true" />
                                <span>Jenis Disabilitas</span>
                            </h2>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center">
                                {[
                                    { label: 'Netra', val: ringkasan.netra },
                                    { label: 'Rungu', val: ringkasan.rungu },
                                    { label: 'Daksa', val: ringkasan.daksa },
                                ].map((it) => (
                                    <div key={it.label} className="min-w-0 px-2 py-2.5 rounded-2xl bg-[#f8fafc] border border-slate-200 dark:bg-white/5 dark:border-white/10">
                                        <div className="text-base sm:text-lg font-bold text-[#1565c0] dark:text-sky-400 font-mono">{it.val ?? 0}</div>
                                        <div className="text-[10px] sm:text-[11px] leading-tight text-slate-600 dark:text-slate-300 font-bold uppercase mt-0.5 break-words">{it.label}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/80">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-[#f8fafc] text-[#1565c0] uppercase tracking-wider border-b border-slate-200 font-bold dark:bg-slate-800/80 dark:text-sky-300 dark:border-white/10">
                                        <tr>
                                            <th className="p-3">Kategori Disabilitas</th>
                                            <th className="p-3 text-right">Total Mahasiswa</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-slate-700 dark:text-slate-200">
                                        {disabilitas.length === 0 ? (
                                            <tr><td colSpan="2" className="p-4 text-center text-slate-500 dark:text-slate-400">Belum ada data ragam disabilitas.</td></tr>
                                        ) : (
                                            disabilitas.map((row, i) => (
                                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                                    <td className="p-3 font-medium">{row?.label ?? '-'}</td>
                                                    <td className="p-3 text-right font-mono font-bold text-[#1565c0] dark:text-sky-400">{row?.total ?? 0}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-6">
                        <div className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-4 dark:border-white/10 dark:bg-slate-900">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <i className="bi bi-mortarboard-fill text-[#1976d2] dark:text-sky-400" aria-hidden="true" />
                                <span>Persebaran Program Studi</span>
                            </h2>
                            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/80">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-[#f8fafc] text-[#1565c0] uppercase tracking-wider border-b border-slate-200 font-bold dark:bg-slate-800/80 dark:text-sky-300 dark:border-white/10">
                                        <tr>
                                            <th className="p-3">Program Studi</th>
                                            <th className="p-3 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-slate-700 dark:text-slate-200">
                                        {jurusan.length === 0 ? (
                                            <tr><td colSpan="2" className="p-4 text-center text-slate-500 dark:text-slate-400">Belum ada data program studi.</td></tr>
                                        ) : (
                                            jurusan.map((row, i) => (
                                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                                    <td className="p-3 font-medium">{row?.label ?? '-'}</td>
                                                    <td className="p-3 text-right font-mono font-bold text-[#1565c0] dark:text-sky-400">{row?.total ?? 0}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="min-w-0 rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-4 dark:border-white/10 dark:bg-slate-900">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <i className="bi bi-calendar3 text-[#1976d2] dark:text-sky-400" aria-hidden="true" />
                                <span>Persebaran Angkatan</span>
                            </h2>
                            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-slate-900/80">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-[#f8fafc] text-[#1565c0] uppercase tracking-wider border-b border-slate-200 font-bold dark:bg-slate-800/80 dark:text-sky-300 dark:border-white/10">
                                        <tr>
                                            <th className="p-3">Tahun Angkatan</th>
                                            <th className="p-3 text-right">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-slate-700 dark:text-slate-200">
                                        {angkatan.length === 0 ? (
                                            <tr><td colSpan="2" className="p-4 text-center text-slate-500 dark:text-slate-400">Belum ada data angkatan.</td></tr>
                                        ) : (
                                            angkatan.map((row, i) => (
                                                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-white/5 transition">
                                                    <td className="p-3 font-medium">{row?.label ?? '-'}</td>
                                                    <td className="p-3 text-right font-mono font-bold text-[#1565c0] dark:text-sky-400">{row?.total ?? 0}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-7 shadow-xs space-y-4 dark:border-white/10 dark:bg-slate-900">
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <i className="bi bi-graph-up-arrow text-[#1976d2] dark:text-sky-400" aria-hidden="true" />
                            <span>Monitoring Indeks Prestasi Akademik</span>
                        </h2>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 text-center dark:bg-white/5 dark:border-white/10">
                                <div className="text-2xl font-bold text-[#1565c0] dark:text-sky-400 font-mono">{akademik.rata_ipk ?? 0}</div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">Rata-rata IPK</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 text-center dark:bg-white/5 dark:border-white/10">
                                <div className="text-2xl font-bold text-[#1565c0] dark:text-sky-400 font-mono">{akademik.rata_ips ?? 0}</div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">Rata-rata IPS</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 text-center dark:bg-white/5 dark:border-white/10">
                                <div className="text-2xl font-bold text-amber-700 dark:text-amber-400 font-mono">{akademik.bermasalah ?? 0}</div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">IPK &lt; 2.75</p>
                            </div>
                            <div className="p-4 rounded-2xl bg-[#f8fafc] border border-slate-200 text-center dark:bg-white/5 dark:border-white/10">
                                <div className="text-2xl font-bold text-rose-700 dark:text-rose-400 font-mono">{akademik.terlambat_lulus ?? 0}</div>
                                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">Potensi Terlambat</p>
                            </div>
                        </div>
                    </div>

                    <div className="text-center pt-4">
                        <Link
                            href={route('home')}
                            className="inline-flex items-center gap-2 rounded-full border border-[#1976d2] bg-white px-8 py-3 text-xs font-bold text-[#1565c0] shadow-xs transition duration-200 hover:bg-[#1976d2] hover:text-white dark:bg-slate-800 dark:text-white dark:border-sky-400/40 dark:hover:bg-[#1976d2]"
                        >
                            <i className="bi bi-arrow-left" aria-hidden="true" />
                            <span>Kembali ke Beranda</span>
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
