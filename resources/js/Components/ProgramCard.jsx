import { Link } from '@inertiajs/react';

export default function ProgramCard({ program }) {
    const {
        nama,
        tag,
        deskripsi,
        icon = 'bi-bookmark-star-fill',
        indikator = null,
        target = null,
        href = null,
        pic = null,
    } = program;

    return (
        <div className="group relative flex h-full flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs hover:shadow-lg hover:border-blue-300/80 transition-all duration-300 dark:border-white/10 dark:bg-slate-900/60 dark:backdrop-blur-md dark:hover:border-sky-500/40">
            <div className="flex flex-col flex-1">
                {/* 1. Header: Icon & Tag Badge (Uniform 44px Height) */}
                <div className="flex items-center justify-between gap-3 mb-4 h-11">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#1976d2] group-hover:bg-[#1976d2] group-hover:text-white transition-colors duration-300 shadow-2xs dark:bg-sky-500/20 dark:text-sky-300">
                        <i className={`bi ${icon} text-lg`} />
                    </div>
                    {tag && (
                        <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200/60 dark:bg-white/10 dark:text-slate-300 dark:border-white/10">
                            {tag}
                        </span>
                    )}
                </div>

                {/* 2. Program Title (Strict Uniform 2-Line Height) */}
                <div className="h-14 mb-2 flex items-start">
                    <h3 className="text-base sm:text-[17px] font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-[#1976d2] dark:group-hover:text-sky-400 transition-colors">
                        {nama}
                    </h3>
                </div>

                {/* 3. Program Description (Strict Uniform 4-Line Height) */}
                <div className="h-24 sm:h-24 mb-4">
                    <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed text-justify line-clamp-4">
                        {deskripsi}
                    </p>
                </div>

                {/* 4. Indikator & Target Box (Uniform Height & Aligned Columns Across All Cards) */}
                <div className="flex-1 flex flex-col justify-between rounded-2xl bg-blue-50/50 dark:bg-slate-800/50 p-3.5 border border-blue-100/70 dark:border-white/5 mb-4 min-h-[120px]">
                    <div className="space-y-2">
                        <div className="flex items-start gap-2 text-xs">
                            <span className="w-16 shrink-0 font-bold text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider">
                                Indikator
                            </span>
                            <span className="font-semibold text-slate-800 dark:text-slate-200 leading-snug line-clamp-2 text-xs">
                                {indikator || '-'}
                            </span>
                        </div>
                        <div className="flex items-start gap-2 text-xs">
                            <span className="w-16 shrink-0 font-bold text-slate-500 dark:text-slate-400 text-[11px] uppercase tracking-wider">
                                Target
                            </span>
                            <span className="font-bold text-[#1976d2] dark:text-sky-300 leading-snug line-clamp-2 text-xs">
                                {target || '-'}
                            </span>
                        </div>
                    </div>

                    {pic && (
                        <div className="flex items-center gap-2 pt-2 mt-2 border-t border-blue-200/50 dark:border-white/10">
                            <span className="w-16 shrink-0 font-bold text-slate-400 dark:text-slate-500 text-[10px] uppercase tracking-wider">
                                PIC
                            </span>
                            <span className="text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate">
                                {pic}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* 5. Footer Link (Pinned at Exact Bottom Baseline) */}
            {href && (
                <div className="pt-3 border-t border-slate-100 dark:border-white/10 mt-auto">
                    <Link
                        href={href}
                        className="inline-flex items-center justify-between w-full text-xs font-bold text-[#1976d2] dark:text-sky-400 hover:text-[#1565c0] dark:hover:text-sky-300 transition"
                    >
                        <span>Informasi Detail Program</span>
                        <i className="bi bi-arrow-right transition-transform group-hover:translate-x-1" />
                    </Link>
                </div>
            )}
        </div>
    );
}
