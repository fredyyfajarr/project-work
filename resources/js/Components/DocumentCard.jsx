import { useState } from 'react';

export default function DocumentCard({ doc }) {
    const [previewOpen, setPreviewOpen] = useState(false);

    return (
        <>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm hover:shadow-md transition-all duration-300 dark:border-white/10 dark:bg-slate-900/60 dark:backdrop-blur-md">
                <div className="flex flex-col flex-1">
                    <div className="flex items-center justify-between gap-2 mb-3 h-8">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-[#1976d2] border border-blue-100 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                            <i className="bi bi-patch-check-fill text-xs" />
                            {doc.kategori || 'Dokumen Resmi'}
                        </span>
                        {doc.badge && (
                            <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/40 dark:text-emerald-300">
                                {doc.badge}
                            </span>
                        )}
                    </div>

                    <div className="h-14 mb-2 flex items-start">
                        <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug line-clamp-2">
                            {doc.judul}
                        </h3>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 mb-4 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-100 dark:border-white/5">
                        <div className="flex items-start gap-2">
                            <span className="font-semibold text-slate-500 dark:text-slate-400 min-w-[70px]">Nomor:</span>
                            <span className="font-mono font-medium text-slate-800 dark:text-slate-200 truncate">{doc.nomor}</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <span className="font-semibold text-slate-500 dark:text-slate-400 min-w-[70px]">Penetapan:</span>
                            <span className="font-medium text-slate-800 dark:text-slate-200 truncate">{doc.tanggal} ({doc.penerbit})</span>
                        </div>
                    </div>

                    <div className="h-20 mb-4">
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-justify line-clamp-4">
                            {doc.ringkasan}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2.5 pt-4 border-t border-slate-100 dark:border-white/10 mt-auto">
                    <button
                        type="button"
                        onClick={() => setPreviewOpen(true)}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2196f3] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1976d2] transition shadow-xs cursor-pointer"
                    >
                        <i className="bi bi-file-earmark-pdf-fill text-sm" />
                        <span>Pratinjau PDF</span>
                    </button>
                    <a
                        href={doc.file}
                        download
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs dark:border-white/10 dark:bg-slate-800 dark:text-slate-200"
                        title="Unduh Salinan Resmi"
                    >
                        <i className="bi bi-download text-sm" />
                        <span className="hidden sm:inline">Unduh</span>
                    </a>
                </div>
            </div>

            {/* Interactive PDF Modal */}
            {previewOpen && (
                <div
                    className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200"
                    onClick={() => setPreviewOpen(false)}
                >
                    <div
                        className="relative flex flex-col w-full max-w-4xl h-[90vh] bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:bg-slate-900 dark:border-white/10"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-200 bg-slate-50 dark:bg-slate-800 dark:border-white/10">
                            <div className="pr-4 truncate">
                                <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">{doc.judul}</h4>
                                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">{doc.nomor}</span>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                                <a
                                    href={doc.file}
                                    download
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-[#1976d2] text-xs font-semibold hover:bg-blue-100 transition dark:bg-sky-500/20 dark:text-sky-300"
                                >
                                    <i className="bi bi-download" />
                                    <span>Unduh</span>
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setPreviewOpen(false)}
                                    className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition dark:hover:bg-slate-700 cursor-pointer"
                                    aria-label="Tutup pratinjau"
                                >
                                    <i className="bi bi-x-lg text-sm" />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 w-full bg-slate-100 dark:bg-slate-950 relative">
                            <iframe
                                src={`${doc.file}#toolbar=1`}
                                className="w-full h-full border-0"
                                title={doc.judul}
                            />
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
