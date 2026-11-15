import { useState } from 'react';
import PublicLayout from '../../../Layouts/PublicLayout';
import Modal from '../../../Components/Modal';

function assetSrc(gambar, fallback = 'assets/dummy.jpg') {
    const g = gambar || fallback;
    const s = String(g);
    if (/^https?:\/\//.test(s)) return s;
    return `/${s.replace(/^\//, '')}`;
}

function toArray(v) {
    if (Array.isArray(v)) return v;
    if (v && typeof v === 'object') return Object.values(v);
    return [];
}

export function CmsGrid({ contents = [] }) {
    const rows = toArray(contents);
    const [detailItem, setDetailItem] = useState(null);

    if (rows.length === 0) {
        return (
            <div className="rounded-3xl border border-slate-200/80 bg-white p-12 text-center text-slate-500 shadow-sm dark:border-white/10 dark:bg-slate-900/60 dark:text-slate-400">
                Belum ada data konten pada bagian ini.
            </div>
        );
    }

    return (
        <>
            <div className="space-y-6 max-w-5xl mx-auto">
                {rows.map((content, i) => {
                    const judul = content?.judul || 'Konten LLD';
                    const deskripsi = content?.deskripsi || 'Konten belum tersedia.';
                    const gambar = assetSrc(content?.gambar);
                    const linkBerita = content?.link_berita || null;
                    return (
                        <article
                            key={content?.idCms || content?.slug || i}
                            className="group flex flex-col md:flex-row overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm hover:shadow-md transition-all duration-300 hover:border-[#2196f3]/60 hover:-translate-y-1 dark:border-white/10 dark:bg-slate-900/60 dark:backdrop-blur-md dark:hover:border-[#2196f3]/50 md:h-[270px]"
                        >
                            <div className="w-full md:w-5/12 h-56 md:h-full overflow-hidden bg-slate-100 shrink-0 dark:bg-slate-900 relative">
                                <img
                                    src={gambar}
                                    alt={judul}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 md:w-7/12 min-w-0 h-full">
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <span className="inline-block rounded-full bg-[#e3f2fd] border border-[#bbdefb] px-3 py-0.5 text-[10px] font-bold text-[#1976d2] uppercase dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                                            DOKUMENTASI
                                        </span>
                                        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 flex items-center gap-1">
                                            <i className="bi bi-patch-check-fill text-[#2196f3]" />
                                            <span>Resmi</span>
                                        </span>
                                    </div>
                                    <h2 className="text-base sm:text-lg font-bold text-slate-900 transition group-hover:text-[#1976d2] dark:text-white dark:group-hover:text-sky-300 line-clamp-2 min-h-[3rem] leading-snug">
                                        {judul}
                                    </h2>
                                    <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                                        {deskripsi}
                                    </p>
                                </div>
                                <div className="mt-auto pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setDetailItem(content)}
                                        className="text-xs font-semibold text-[#1976d2] dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                                    >
                                        <span>Baca Ringkasan</span>
                                        <i className="bi bi-arrow-right text-[11px]" />
                                    </button>
                                    {linkBerita ? (
                                        <a
                                            href={linkBerita}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 rounded-full bg-[#2196f3] hover:bg-[#1976d2] px-4 py-2 text-xs font-bold text-white shadow-xs transition shrink-0"
                                        >
                                            <span>Buka Link Berita</span>
                                            <i className="bi bi-box-arrow-up-right text-[11px]" />
                                        </a>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                                            <i className="bi bi-shield-check text-[#1976d2]" /> LLD UNPAM
                                        </span>
                                    )}
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>

            {/* Modal Detail Dokumentasi */}
            {detailItem && (
                <Modal
                    show={!!detailItem}
                    open={!!detailItem}
                    onClose={() => setDetailItem(null)}
                    title={detailItem.judul || 'Detail Dokumentasi'}
                    maxWidth="2xl"
                >
                    <div className="space-y-4">
                        <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10 max-h-72 w-full bg-slate-100 dark:bg-slate-900">
                            <img
                                src={assetSrc(detailItem.gambar)}
                                alt={detailItem.judul}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-line text-justify">
                            {detailItem.deskripsi}
                        </p>
                        {detailItem.link_berita && (
                            <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex justify-end">
                                <a
                                    href={detailItem.link_berita}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#2196f3] px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#1976d2] transition"
                                >
                                    <span>Buka Tautan Sumber Asli</span>
                                    <i className="bi bi-box-arrow-up-right" />
                                </a>
                            </div>
                        )}
                    </div>
                </Modal>
            )}
        </>
    );
}

export default function Berita({ contents = [], sectionTitle = 'Berita Acara' }) {
    return (
        <PublicLayout>
            <section className="relative min-h-screen pt-28 pb-20 px-4 sm:px-8 bg-[#eef5fb] dark:bg-[#050d24] transition-colors duration-300">
                <div className="container mx-auto max-w-5xl">
                    <div className="text-center mb-10">
                        <span className="inline-block px-3.5 py-1 rounded-full bg-[#e3f2fd] border border-[#bbdefb] text-xs font-bold uppercase tracking-wider text-[#1976d2] mb-2 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                            Publikasi &amp; Agenda
                        </span>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            {sectionTitle || 'Berita Acara'}
                        </h1>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
                            Dokumentasi berita acara dan kegiatan LLD UNPAM
                        </p>
                    </div>
                    <CmsGrid contents={contents} />
                </div>
            </section>
        </PublicLayout>
    );
}
