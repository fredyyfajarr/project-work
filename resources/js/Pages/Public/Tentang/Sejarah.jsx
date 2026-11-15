import { Link } from '@inertiajs/react';
import PublicLayout from '../../../Layouts/PublicLayout';

export default function Sejarah({ cms = {} }) {
    const judul = cms?.judul || 'Sejarah Lembaga Layanan Disabilitas';
    const deskripsi = cms?.deskripsi;
    const gambar = cms?.gambar ? (cms.gambar.startsWith('/') ? cms.gambar : `/${cms.gambar}`) : '/assets/sejarah.png';

    // Jika admin mengubah deskripsi di CMS, tampilkan deskripsi dinamis; jika tidak, tampilkan sejarah lengkap UNPAM
    const paragraphs = deskripsi
        ? deskripsi.split('\n\n').filter((p) => p.trim() !== '')
        : [
              'Lembaga Layanan Disabilitas Universitas Pamulang merupakan lembaga yang bertugas menyediakan layanan dan dukungan bagi mahasiswa penyandang disabilitas di lingkungan Universitas Pamulang. Lembaga ini berfokus pada pemenuhan akses pendidikan yang inklusif dan berkesetaraan, baik dari segi fasilitas maupun dukungan akademik.',
              'Lembaga Layanan Disabilitas Universitas Pamulang resmi didirikan pada 1 Agustus 2017 berdasarkan Surat Keputusan Rektor Nomor 507/A/O/UNIVERSITAS PAMULANG/VIII/2017. Sejak tahun akademik 2017, Universitas Pamulang mulai menerima mahasiswa penyandang disabilitas, khususnya tunanetra. Hingga saat ini, terdapat mahasiswa disabilitas netra, disabilitas tuli, dan disabilitas daksa, yang tersebar di 12 program studi.',
          ];

    return (
        <PublicLayout>
            <section className="relative min-h-screen pt-28 pb-20 px-4 sm:px-8 bg-[#eef5fb] dark:bg-[#050d24] transition-colors duration-300">
                <div className="container mx-auto max-w-5xl">
                    <div className="text-center mb-10">
                        <span className="inline-block px-3.5 py-1 rounded-full bg-[#e3f2fd] border border-[#bbdefb] text-xs font-bold uppercase tracking-wider text-[#1976d2] mb-2 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                            Profil &amp; Rekam Jejak
                        </span>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            {judul}
                        </h1>
                    </div>

                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-10 shadow-md space-y-8 dark:border-white/10 dark:bg-slate-900/60 dark:backdrop-blur-md">
                        <div className="grid md:grid-cols-12 gap-8 items-center">
                            <div className="md:col-span-5">
                                <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm dark:border-white/10">
                                    <img
                                        src={gambar}
                                        alt="Sejarah LLD UNPAM"
                                        className="w-full h-auto object-cover hover:scale-105 transition duration-500"
                                    />
                                </div>
                            </div>
                            <div className="md:col-span-7 space-y-4 text-slate-700 text-sm sm:text-base leading-relaxed text-justify dark:text-slate-200">
                                {paragraphs.map((p, idx) => (
                                    <p key={idx}>{p}</p>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-slate-100 pt-6 text-slate-700 text-sm sm:text-base leading-relaxed text-justify dark:border-white/10 dark:text-slate-200">
                            <p>
                                Mahasiswa penyandang disabilitas di Universitas Pamulang mendapatkan hak yang sama dalam proses pembelajaran serta layanan, baik akademik maupun non-akademik. Hal ini didukung dengan hadirnya Lembaga Layanan Disabilitas Universitas Pamulang sebagai bentuk komitmen dalam mewujudkan pendidikan yang inklusif. Semangat belajar mahasiswa penyandang disabilitas pun sangat tinggi, didukung oleh fasilitas dan aksesibilitas yang berada di Universitas Pamulang. Banyak di antara mereka yang memiliki tekad kuat untuk meraih kesuksesan, seperti menjadi programmer yang andal, pengajar profesional, dan bekerja sesuai bidang keahliannya.
                            </p>
                        </div>

                        {/* Callout ke Dokumen Legalitas & SK Resmi */}
                        <div className="rounded-2xl bg-gradient-to-r from-blue-50 to-sky-50 dark:from-slate-800/80 dark:to-slate-800/40 p-5 sm:p-6 border border-blue-100 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#2196f3] text-white shadow-sm">
                                    <i className="bi bi-file-earmark-pdf-fill text-xl" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                                        Dokumen SK &amp; Landasan Hukum Lembaga
                                    </h4>
                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                        Lihat salinan resmi SK Rektor Pendirian 2017, SK LLD 2024, dan Peraturan Rektor PMB Disabilitas.
                                    </p>
                                </div>
                            </div>
                            <Link
                                href="/tentang/legalitas"
                                className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-slate-700 px-4 py-2 text-xs font-bold text-[#1976d2] dark:text-sky-300 border border-blue-200 dark:border-white/10 hover:bg-blue-50 transition shadow-2xs shrink-0 cursor-pointer"
                            >
                                <span>Buka Legalitas SK</span>
                                <i className="bi bi-arrow-right" />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
