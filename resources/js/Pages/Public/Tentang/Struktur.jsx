import { useState } from 'react';
import PublicLayout from '../../../Layouts/PublicLayout';
import Modal from '../../../Components/Modal';

export default function Struktur({ cms = {} }) {
    const [zoomOpen, setZoomOpen] = useState(false);
    const judul = cms?.judul || 'Struktur Organisasi';
    const deskripsi = cms?.deskripsi || 'Lembaga Layanan Disabilitas Universitas Pamulang';
    const gambar = cms?.gambar ? (cms.gambar.startsWith('/') ? cms.gambar : `/${cms.gambar}`) : '/assets/struktur.jpg';

    return (
        <PublicLayout>
            <section className="relative min-h-screen pt-28 pb-20 px-4 sm:px-8 bg-[#eef5fb] dark:bg-[#050d24] transition-colors duration-300">
                <div className="container mx-auto max-w-5xl">
                    <div className="text-center mb-10">
                        <span className="inline-block px-3.5 py-1 rounded-full bg-[#e3f2fd] border border-[#bbdefb] text-xs font-bold uppercase tracking-wider text-[#1976d2] mb-2 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                            Tata Kelola Organisasi
                        </span>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            {judul}
                        </h1>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium">
                            {deskripsi}
                        </p>
                    </div>

                    <div className="rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-8 shadow-md dark:border-white/10 dark:bg-slate-900/60 dark:backdrop-blur-md">
                        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-white/10">
                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                                <i className="bi bi-diagram-3-fill text-[#2196f3]" />
                                <span>Bagan Resmi Struktur Tata Kelola LLD UNPAM</span>
                            </span>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setZoomOpen(true)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-[#1976d2] text-xs font-semibold hover:bg-blue-100 transition dark:bg-sky-500/20 dark:text-sky-300 cursor-pointer"
                                >
                                    <i className="bi bi-arrows-fullscreen" />
                                    <span>Perbesar</span>
                                </button>
                                <a
                                    href={gambar}
                                    download="Struktur_Organisasi_LLD_UNPAM.jpg"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition dark:border-white/10 dark:text-slate-200"
                                >
                                    <i className="bi bi-download" />
                                    <span>Unduh</span>
                                </a>
                            </div>
                        </div>

                        <div
                            onClick={() => setZoomOpen(true)}
                            className="group relative overflow-hidden rounded-2xl border border-slate-200 shadow-xs max-w-4xl mx-auto bg-white dark:border-white/10 dark:bg-slate-900 cursor-zoom-in"
                        >
                            <img
                                src={gambar}
                                alt="Bagan Struktur Organisasi LLD UNPAM"
                                className="w-full h-auto object-contain transition duration-300 group-hover:scale-[1.01]"
                            />
                            <div className="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                                <span className="px-4 py-2 rounded-xl bg-black/60 text-white text-xs font-semibold backdrop-blur-xs flex items-center gap-2">
                                    <i className="bi bi-arrows-fullscreen" />
                                    <span>Klik untuk memperbesar</span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Modal Zoom Struktur Organisasi */}
            {zoomOpen && (
                <Modal
                    show={zoomOpen}
                    open={zoomOpen}
                    onClose={() => setZoomOpen(false)}
                    title="Bagan Struktur Organisasi LLD UNPAM"
                    maxWidth="max-w-5xl"
                >
                    <div className="space-y-4">
                        <div className="overflow-auto max-h-[75vh] flex justify-center bg-slate-50 dark:bg-slate-950 rounded-2xl p-2 border border-slate-200 dark:border-white/10">
                            <img
                                src={gambar}
                                alt="Bagan Struktur Organisasi LLD UNPAM"
                                className="w-full h-auto object-contain"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-white/10">
                            <a
                                href={gambar}
                                download="Struktur_Organisasi_LLD_UNPAM.jpg"
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2196f3] text-white text-xs font-bold hover:bg-[#1976d2] transition shadow-xs"
                            >
                                <i className="bi bi-download" />
                                <span>Unduh Gambar Penuh</span>
                            </a>
                            <button
                                type="button"
                                onClick={() => setZoomOpen(false)}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-100 transition dark:border-white/10 dark:text-slate-200 cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
        </PublicLayout>
    );
}
