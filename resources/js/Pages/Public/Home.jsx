import { useEffect, useRef, useState } from 'react';
import { Link, useForm, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';

function useCountUp(target, duration = 2000) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        const end = Number(target) || 0;
        if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setValue(end);
            return undefined;
        }
        let step = 0;
        const steps = 100;
        const timer = setInterval(() => {
            step += 1;
            const current = Math.min(Math.ceil((end / steps) * step), end);
            setValue(current);
            if (current >= end) clearInterval(timer);
        }, duration / steps);
        return () => clearInterval(timer);
    }, [target]);
    return value;
}

const STAT_LINKS = {
    mahasiswa_aktif: '/statistik',
    lulusan: '/statistik',
    program_kerja: '/program',
    jenis_disabilitas: '/statistik',
};

function StatBox({ statKey, stat }) {
    const value = useCountUp(stat?.value ?? 0);
    const href = STAT_LINKS[statKey] || '/statistik';

    return (
        <Link
            href={href}
            title={`Lihat detail ${stat?.label ?? statKey}`}
            className="group flex flex-col items-center justify-center p-6 rounded-3xl bg-slate-950/65 border border-white/20 shadow-lg hover:-translate-y-1 hover:bg-slate-950/80 hover:border-sky-300/60 transition duration-200 cursor-pointer text-decoration-none"
        >
            <div className="text-3xl sm:text-4xl font-extrabold text-sky-200 font-mono drop-shadow-sm group-hover:scale-105 transition-transform duration-200">
                {value}
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-100 mt-1 uppercase tracking-wider text-center group-hover:text-white transition-colors">
                {stat?.label ?? statKey}
            </p>
            <span className="text-[11px] text-sky-200 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center gap-1 font-medium">
                Lihat Detail <i className="bi bi-arrow-right text-[10px]" aria-hidden="true" />
            </span>
        </Link>
    );
}

function stripTags(html) {
    return String(html ?? '').replace(/<[^>]*>/g, '');
}

export default function Home({ homeStats = {}, beritaHome = [], heroCms = {}, kontakCms = {} }) {
    const { flash } = usePage().props;
    const [stats, setStats] = useState(homeStats);
    const entries = Object.entries(stats || {});
    const berita = Array.isArray(beritaHome) ? beritaHome : [];
    const kontak = useForm({ nama: '', email: '', pesan: '' });
    const kirim = (e) => {
        e.preventDefault();
        kontak.post('/kontak', { preserveScroll: true });
    };
    const fetched = useRef(false);

    const heroBg = heroCms?.gambar
        ? (heroCms.gambar.startsWith('/') ? heroCms.gambar : `/${heroCms.gambar}`)
        : '/assets/BG UNPAM.jpg';
    const heroTitle = heroCms?.judul || 'LEMBAGA LAYANAN DISABILITAS';
    const heroSubtitle = heroCms?.meta?.subjudul || 'UNIVERSITAS PAMULANG';
    const heroDesc = heroCms?.deskripsi || 'Pusat navigasi akademik dan dukungan inklusif bagi mahasiswa penyandang disabilitas Universitas Pamulang.';
    const heroCtaLabel = heroCms?.meta?.cta_label || 'Statistik Lengkap LLD';

    useEffect(() => {
        setStats(homeStats);
    }, [homeStats]);

    useEffect(() => {
        let alive = true;
        const refresh = async () => {
            try {
                const res = await fetch('/statistik/data', { headers: { Accept: 'application/json' }, cache: 'no-store' });
                if (!res.ok) return;
                const data = await res.json();
                if (!alive || !data?.cards) return;
                setStats((prev) => {
                    const next = { ...prev };
                    Object.keys(data.cards).forEach((key) => {
                        if (!next[key]) return;
                        next[key] = { ...next[key], value: Number(data.cards[key].value || 0) };
                    });
                    return next;
                });
            } catch (e) {
                // abaikan bila server offline
            }
        };
        if (!fetched.current) {
            fetched.current = true;
            refresh();
        }
        const timer = setInterval(refresh, 15000);
        return () => {
            alive = false;
            clearInterval(timer);
        };
    }, []);

    return (
        <PublicLayout>
            <section className="relative min-h-[75dvh] sm:min-h-[85dvh] flex flex-col items-center justify-center pt-28 pb-24 sm:pb-32 px-4 text-center overflow-hidden">
                <img
                    src={heroBg}
                    alt=""
                    aria-hidden="true"
                    fetchPriority="high"
                    className="absolute inset-0 h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/65 to-[#050d24]" />

                <div
                    className="absolute -bottom-px left-0 right-0 h-32 sm:h-44 pointer-events-none bg-gradient-to-b from-transparent via-[#eef5fb]/40 to-[#eef5fb] dark:from-transparent dark:via-[#050d24]/60 dark:to-[#050d24] z-[5]"
                    aria-hidden="true"
                />

                <div className="relative z-10 container mx-auto max-w-5xl px-4 flex flex-col items-center">
                    <div className="flex items-center justify-center gap-6 mb-6 flex-wrap">
                        <img src="/assets/Logo Yayasan Sasmita Jaya.png" alt="Logo Yayasan Sasmita Jaya" width="64" height="64" className="h-14 sm:h-16 w-auto object-contain drop-shadow-lg" />
                        <img src="/assets/logo-unpam-sm.png" alt="Logo Universitas Pamulang" width="64" height="64" className="h-14 sm:h-16 w-auto object-contain drop-shadow-lg" />
                        <img src="/assets/logo-lld-sm.png" alt="Logo LLD UNPAM" width="64" height="64" className="h-14 sm:h-16 w-auto object-contain drop-shadow-lg" />
                    </div>

                    <div className="mt-2 mb-6">
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-white tracking-tight drop-shadow-md">
                            {heroTitle}
                        </h1>
                        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-sky-300 mt-2 tracking-wide drop-shadow">
                            {heroSubtitle}
                        </h2>
                        <p className="max-w-2xl mx-auto mt-4 text-sm sm:text-base text-slate-100 leading-relaxed">
                            {heroDesc}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full mt-6">
                        {entries.map(([key, stat]) => (
                            <StatBox key={key} statKey={key} stat={stat} />
                        ))}
                    </div>

                    <div className="mt-8">
                        <Link
                            href="/statistik"
                            className="inline-flex items-center gap-2 rounded-full bg-[#1976d2] hover:bg-[#1565c0] px-8 py-3 text-sm font-bold text-white shadow-lg transition duration-200 hover:scale-[1.02] active:scale-[0.98]"
                        >
                            <i className="bi bi-bar-chart-fill" aria-hidden="true" />
                            <span>{heroCtaLabel}</span>
                        </Link>
                    </div>

                    <div className="flex items-center justify-center gap-4 mt-8">
                        {[
                            { href: 'https://www.instagram.com/lld_unpam', icon: 'bi-instagram', label: 'Instagram LLD UNPAM' },
                            { href: 'https://lld.unpam.ac.id/', icon: 'bi-globe', label: 'Website LLD UNPAM' },
                            { href: 'https://www.youtube.com/@LLD_UNPAM', icon: 'bi-youtube', label: 'YouTube LLD UNPAM' },
                            { href: 'https://www.tiktok.com/@lld.unpam', icon: 'bi-tiktok', label: 'TikTok LLD UNPAM' },
                        ].map((soc) => (
                            <a
                                key={soc.label}
                                href={soc.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={soc.label}
                                className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-950/60 border border-white/25 text-white hover:bg-[#1976d2] hover:border-[#1976d2] hover:text-white transition duration-200 shadow-md"
                            >
                                <i className={`bi ${soc.icon} text-lg`} aria-hidden="true" />
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section className="py-20 px-4 bg-[#eef5fb] text-slate-800 dark:bg-[#050d24] dark:text-white transition-colors duration-300">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight uppercase">
                            BERITA ACARA
                        </h2>
                        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                            Dokumentasi dan kegiatan resmi Lembaga Layanan Disabilitas Universitas Pamulang.
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {berita.length === 0 ? (
                            <div className="col-span-full rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-500 shadow-sm dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-400">
                                Belum ada berita acara aktif.
                            </div>
                        ) : (
                            berita.map((b, i) => {
                                const judul = b?.judul || 'Berita Acara LLD UNPAM';
                                const deskripsi = b?.deskripsi || 'Informasi berita acara LLD UNPAM.';
                                const gambar = b?.gambar || 'assets/dummy.jpg';
                                const src = /^https?:\/\//.test(gambar) ? gambar : `/${String(gambar).replace(/^\//, '')}`;
                                const linkBerita = b?.link_berita || null;
                                const tanggalUpdate = b?.tanggalUpdate || b?.updated_at || null;
                                let tanggal = null;
                                if (tanggalUpdate) {
                                    try {
                                        tanggal = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(tanggalUpdate));
                                    } catch (e) {
                                        tanggal = null;
                                    }
                                }
                                const cardUrl = linkBerita || '/luaran/berita';
                                return (
                                    <a
                                        key={b?.idCms || i}
                                        href={cardUrl}
                                        target={linkBerita ? '_blank' : '_self'}
                                        rel={linkBerita ? 'noopener noreferrer' : ''}
                                        className="group flex flex-col rounded-3xl border border-slate-200/80 bg-white overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:border-[#1976d2] hover:-translate-y-1 dark:border-white/10 dark:bg-slate-900/90 dark:hover:border-sky-400/50"
                                    >
                                        <div className="h-52 w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
                                            <img src={src} alt={judul} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                                        </div>
                                        <div className="flex flex-1 flex-col justify-between p-6">
                                            <div>
                                                <span className="inline-block rounded-full bg-[#e3f2fd] border border-[#bbdefb] px-2.5 py-0.5 text-[10px] font-bold text-[#1565c0] uppercase mb-2 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                                                    BERITA
                                                </span>
                                                <h3 className="text-base font-bold text-slate-900 transition group-hover:text-[#1565c0] line-clamp-2 dark:text-white dark:group-hover:text-sky-300">
                                                    {judul}
                                                </h3>
                                                <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3 dark:text-slate-300">
                                                    {stripTags(deskripsi).slice(0, 130)}
                                                </p>
                                            </div>
                                            {tanggal && <small className="mt-4 block text-[11px] text-slate-500 dark:text-slate-400">{tanggal}</small>}
                                        </div>
                                    </a>
                                );
                            })
                        )}
                    </div>

                    <div className="mt-12 text-center">
                        <Link
                            href="/luaran/berita"
                            className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3 text-xs font-bold text-[#1565c0] shadow-sm transition duration-200 hover:bg-[#1976d2] hover:text-white hover:border-[#1976d2] dark:border-sky-400/30 dark:bg-slate-800 dark:text-white dark:hover:bg-[#1976d2]"
                        >
                            <span>Lihat Semua Berita Acara</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                        </Link>
                    </div>
                </div>
            </section>

            <section className="py-20 px-4 bg-white dark:bg-[#071330] transition-colors duration-300">
                <div className="container mx-auto max-w-4xl">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight uppercase">
                            KONTAK KAMI
                        </h2>
                        <p className="text-xs text-[#1565c0] dark:text-sky-300 font-bold tracking-wider mt-1 uppercase">
                            LEMBAGA LAYANAN DISABILITAS | UNIVERSITAS PAMULANG
                        </p>
                        <div className="mt-4">
                            <a
                                href={kontakCms?.link_berita || 'https://linktr.ee/lld_unpam'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 rounded-full bg-[#1976d2] hover:bg-[#1565c0] px-6 py-2.5 text-xs font-bold text-white shadow-md transition duration-200 hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <img src="/assets/Linktree.png" alt="" aria-hidden="true" width="16" height="16" className="h-4 w-4 object-contain" />
                                <span>Kunjungi Linktree LLD</span>
                            </a>
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4 mb-8">
                        {[
                            { nama: 'Kampus Pusat', alamat: 'Jl. Surya Kencana No.1, Pamulang Barat, Tangerang Selatan' },
                            { nama: 'Kampus Viktor', alamat: 'Jl. Raya Puspitek, Buaran, Tangerang Selatan' },
                            { nama: 'Kampus Witana Harja', alamat: 'Jl. Witana Harja No.18B, Pamulang Barat, Tangerang Selatan' },
                            { nama: 'Kampus Serang', alamat: 'Jl. Lintas Serang - Jakarta, Kota Serang, Banten' },
                        ].map((k) => (
                            <div key={k.nama} className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 shadow-xs hover:border-[#1976d2]/50 transition dark:border-white/15 dark:bg-slate-900/70 dark:hover:border-sky-400/40">
                                <h3 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white text-sm">
                                    <i className="bi bi-geo-alt-fill text-[#1976d2] dark:text-sky-400" aria-hidden="true" />
                                    <span>{k.nama}</span>
                                </h3>
                                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{k.alamat}</p>
                            </div>
                        ))}
                    </div>

                    <div className="rounded-3xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8 shadow-md dark:border-white/15 dark:bg-slate-900/80">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Kirim Pesan ke Pengelola</h3>
                        <form onSubmit={kirim} className="space-y-4">
                            <div className="grid sm:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="home-kontak-nama" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                                        Nama Lengkap
                                    </label>
                                    <input
                                        id="home-kontak-nama"
                                        type="text"
                                        value={kontak.data.nama}
                                        onChange={(e) => kontak.setData('nama', e.target.value)}
                                        placeholder="Nama Anda"
                                        required
                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs text-slate-800 placeholder-slate-500 focus:border-[#1976d2] focus:ring-2 focus:ring-[#1976d2]/30 dark:border-white/20 dark:bg-slate-950/60 dark:text-white dark:placeholder-slate-400"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="home-kontak-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                                        Alamat Email
                                    </label>
                                    <input
                                        id="home-kontak-email"
                                        type="email"
                                        value={kontak.data.email}
                                        onChange={(e) => kontak.setData('email', e.target.value)}
                                        placeholder="nama@email.com"
                                        required
                                        className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs text-slate-800 placeholder-slate-500 focus:border-[#1976d2] focus:ring-2 focus:ring-[#1976d2]/30 dark:border-white/20 dark:bg-slate-950/60 dark:text-white dark:placeholder-slate-400"
                                    />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="home-kontak-pesan" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                                    Pesan atau Pertanyaan
                                </label>
                                <textarea
                                    id="home-kontak-pesan"
                                    value={kontak.data.pesan}
                                    onChange={(e) => kontak.setData('pesan', e.target.value)}
                                    placeholder="Tuliskan pesan atau pertanyaan Anda..."
                                    rows="3"
                                    required
                                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-xs text-slate-800 placeholder-slate-500 focus:border-[#1976d2] focus:ring-2 focus:ring-[#1976d2]/30 dark:border-white/20 dark:bg-slate-950/60 dark:text-white dark:placeholder-slate-400"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={kontak.processing}
                                className="w-full min-h-[44px] rounded-xl bg-[#1976d2] hover:bg-[#1565c0] py-3 text-xs font-bold text-white shadow-md transition active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                            >
                                {kontak.processing ? 'Mengirim...' : 'Kirim Pesan'}
                            </button>
                        </form>
                        {flash?.success && (
                            <p role="status" className="mt-3 text-center text-xs font-semibold text-emerald-700 dark:text-emerald-400">{flash.success}</p>
                        )}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
