import { Link } from '@inertiajs/react';
import Flash from '../Components/Flash';
import { useTheme } from '../lib/theme';
import AccessibilityWidget from '../Components/AccessibilityWidget';

export default function AuthLayout({ children, title = 'Login Sistem', subtitle = 'Portal Layanan Disabilitas Universitas Pamulang', flash }) {
    const { isDark, toggleTheme } = useTheme();

    return (
        <div className="flex min-h-dvh w-full bg-[#eef5fb] font-sans text-slate-800 antialiased dark:bg-[#050d24] dark:text-slate-100 transition-colors duration-300">
            {/* Panel visual kampus UNPAM (desktop) */}
            <aside className="relative hidden lg:flex lg:w-1/2 xl:w-[52%] 2xl:w-[55%] flex-col justify-between overflow-hidden bg-slate-950 p-8 sm:p-10 xl:p-14 text-white select-none">
                <img
                    src="/assets/BG UNPAM.jpg"
                    alt=""
                    aria-hidden="true"
                    fetchPriority="high"
                    className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/60 to-[#050d24]" aria-hidden="true" />

                <div className="relative z-10 flex items-center gap-5 sm:gap-6">
                    <img
                        src="/assets/Logo Yayasan Sasmita Jaya.png"
                        alt="Logo Yayasan Sasmita Jaya"
                        width="64"
                        height="64"
                        className="h-14 sm:h-16 w-auto object-contain drop-shadow-lg"
                    />
                    <img
                        src="/assets/logo-unpam-sm.png"
                        alt="Logo UNPAM"
                        width="64"
                        height="64"
                        className="h-14 sm:h-16 w-auto object-contain drop-shadow-lg"
                    />
                    <img
                        src="/assets/logo-lld-sm.png"
                        alt="Logo LLD"
                        width="64"
                        height="64"
                        className="h-14 sm:h-16 w-auto object-contain drop-shadow-lg"
                    />
                </div>

                <div className="relative z-10 my-auto py-8">
                    <p className="text-3xl font-black tracking-tight text-white xl:text-4xl drop-shadow-md">
                        LEMBAGA LAYANAN DISABILITAS
                    </p>
                    <p className="mt-1 text-xl font-bold tracking-wide text-sky-300 xl:text-2xl">
                        UNIVERSITAS PAMULANG
                    </p>

                    <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-100 xl:text-base">
                        Mewujudkan lingkungan akademik inklusif, ramah disabilitas, dan berkeadilan demi kesetaraan hak belajar seluruh sivitas akademika Universitas Pamulang.
                    </p>
                </div>

                <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-xs text-slate-200">
                    <span>© Universitas Pamulang • Berbagi untuk Sesama</span>
                    <span className="font-semibold text-sky-300">Humanis &amp; Religius</span>
                </div>
            </aside>

            {/* Panel formulir autentikasi */}
            <main id="main-content" className="flex w-full flex-1 flex-col justify-between overflow-y-auto bg-[#eef5fb] dark:bg-[#050d24] px-4 py-8 sm:px-8 md:px-12 lg:w-1/2 xl:w-[48%] xl:px-16 transition-colors duration-300">
                <div className="flex items-center justify-between w-full max-w-[440px] mx-auto mb-4">
                    <Link
                        href="/"
                        className="inline-flex min-h-[44px] items-center gap-2 text-xs font-bold text-slate-700 hover:text-[#1565c0] transition dark:text-slate-200 dark:hover:text-sky-300"
                    >
                        <i className="bi bi-arrow-left text-sm" aria-hidden="true" />
                        <span>Ke Beranda</span>
                    </Link>
                    <button
                        type="button"
                        onClick={toggleTheme}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:text-[#1565c0] transition shadow-xs cursor-pointer dark:border-white/15 dark:bg-slate-900 dark:text-slate-200 dark:hover:text-sky-300"
                        title={isDark ? 'Beralih ke Tema Terang (Light Academic)' : 'Beralih ke Tema Gelap (Dark Midnight)'}
                        aria-label="Ganti Tema"
                    >
                        <i aria-hidden="true" className={`bi ${isDark ? 'bi-sun text-amber-300' : 'bi-moon-stars text-slate-700'}`} />
                    </button>
                </div>

                <div className="my-auto mx-auto w-full max-w-[440px] py-2">
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-lg dark:border-white/10 dark:bg-slate-900">
                        <div className="mb-6 text-center">
                            <div className="mx-auto mb-4 flex items-center justify-center gap-3.5">
                                <img
                                    src="/assets/logo-unpam-sm.png"
                                    alt="Universitas Pamulang"
                                    width="40"
                                    height="40"
                                    className="h-10 w-auto object-contain select-none"
                                />
                                <div className="h-6 w-[1.5px] bg-slate-200 dark:bg-white/15" aria-hidden="true" />
                                <img
                                    src="/assets/logo-lld-sm.png"
                                    alt="Lembaga Layanan Disabilitas"
                                    width="40"
                                    height="40"
                                    className="h-10 w-auto object-contain select-none"
                                />
                            </div>
                            <h1 className="text-2xl sm:text-[27px] font-black tracking-tight text-slate-900 dark:text-white leading-tight">
                                {title}
                            </h1>
                            <p className="mt-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                {subtitle}
                            </p>
                        </div>

                        <Flash flash={flash} success={flash?.success} error={flash?.error} />
                        {children}
                    </div>
                </div>

                {/* Footer copy */}
                <div className="mt-6 text-center text-xs text-slate-400 dark:text-slate-500">
                    Sistem Informasi Layanan Disabilitas • Universitas Pamulang
                </div>
            </main>

            {/* Accessibility Widget Floating Button & Panel */}
            <AccessibilityWidget />
        </div>
    );
}
