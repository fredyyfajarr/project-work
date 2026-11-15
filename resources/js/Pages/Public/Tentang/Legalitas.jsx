import PublicLayout from '../../../Layouts/PublicLayout';
import DocumentCard from '../../../Components/DocumentCard';

export default function Legalitas({ documents = [], cms = {} }) {
    const list = Array.isArray(documents) ? documents : [];
    const judul = cms?.judul || 'Legalitas & Dokumen SK Lembaga';
    const deskripsi = cms?.deskripsi || 'Seluruh operasional, penerimaan mahasiswa, dan pendampingan disabilitas di Universitas Pamulang berlandaskan Surat Keputusan Rektor dan Regulasi Universitas resmi.';

    return (
        <PublicLayout>
            <section className="relative min-h-screen pt-28 pb-20 px-4 sm:px-8 bg-[#eef5fb] dark:bg-[#050d24] transition-colors duration-300">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-12">
                        <span className="inline-block px-3.5 py-1 rounded-full bg-[#e3f2fd] border border-[#bbdefb] text-xs font-bold uppercase tracking-wider text-[#1976d2] mb-2 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                            Keabsahan &amp; Landasan Hukum
                        </span>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                            {judul}
                        </h1>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-2xl mx-auto">
                            {deskripsi}
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
                        {list.map((doc) => (
                            <DocumentCard key={doc.id || doc.nomor} doc={doc} />
                        ))}
                        {list.length === 0 && (
                            <div className="col-span-full rounded-3xl border border-slate-200 bg-white p-12 text-center text-slate-400 dark:bg-slate-900/60 dark:border-white/10">
                                Belum ada dokumen SK resmi yang dipublikasikan.
                            </div>
                        )}
                    </div>

                    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm dark:border-white/10 dark:bg-slate-900/60 dark:backdrop-blur-md">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-[#1976d2] border border-blue-100 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                                <i className="bi bi-shield-check text-xl" />
                            </div>
                            <div>
                                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                                    Komitmen Inklusi Universitas Pamulang
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Kepatuhan terhadap UU No. 8 Tahun 2016 tentang Penyandang Disabilitas &amp; Permendikbudristek No. 48 Tahun 2023
                                </p>
                            </div>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed text-justify">
                            Lembaga Layanan Disabilitas (LLD) Universitas Pamulang beroperasi secara independen dan profesional di bawah koordinasi Wakil Rektor III Bidang Kemahasiswaan dan Alumni. Dengan didukung regulasi resmi, Universitas Pamulang berkomitmen menjamin kesetaraan hak belajar, aksesibilitas fisik dan digital, beasiswa afirmasi, serta layanan pendampingan juru bahasa isyarat dan relawan bagi seluruh mahasiswa disabilitas tanpa diskriminasi.
                        </p>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
