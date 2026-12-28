import { useForm, usePage } from '@inertiajs/react';
import PublicLayout from '../../Layouts/PublicLayout';
import { route } from '../../lib/route';

export default function Kontak({ cms = {} }) {
    const { flash } = usePage().props;
    const form = useForm({ nama: '', email: '', pesan: '' });
    const submit = (e) => {
        e.preventDefault();
        form.post(route('kontak.kirim'));
    };

    const judul = cms?.judul || 'KONTAK KAMI';
    const deskripsi = cms?.deskripsi || 'Kampus Viktor Gd. Viktor Lt. 1, Jl. Raya Puspitek No. 46, Buaran, Serpong, Tangerang Selatan';
    const email = cms?.meta?.email || 'lld@unpam.ac.id';
    const telepon = cms?.meta?.telepon || '(021) 7412566';
    const jamLayanan = cms?.meta?.jam_layanan || 'Senin – Jumat, 08.00 – 16.00 WIB';
    const linktree = cms?.link_berita || 'https://linktr.ee/lld_unpam';

    return (
        <PublicLayout>
            <section className="relative min-h-dvh pt-28 pb-20 px-4 sm:px-8 bg-[#eef5fb] dark:bg-[#050d24] transition-colors duration-300">
                <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-10">
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
                            {judul}
                        </h1>
                        <p className="text-slate-600 dark:text-slate-300 text-xs sm:text-sm font-medium max-w-2xl mx-auto mb-5">
                            {deskripsi}
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-2xl mx-auto mb-6 text-left">
                            <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs dark:border-white/10 dark:bg-slate-900/60">
                                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Email Resmi</span>
                                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 break-all">{email}</span>
                            </div>
                            <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs dark:border-white/10 dark:bg-slate-900/60">
                                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Telepon / Layanan</span>
                                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">{telepon}</span>
                            </div>
                            <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-xs dark:border-white/10 dark:bg-slate-900/60">
                                <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">Jam Operasional</span>
                                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">{jamLayanan}</span>
                            </div>
                        </div>

                        <a
                            href={linktree}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[44px] items-center gap-2 px-5 py-2.5 rounded-full bg-[#1976d2] hover:bg-[#1565c0] text-white text-xs sm:text-sm font-semibold shadow-sm transition-colors duration-200"
                        >
                            <img src="/assets/Linktree.png" alt="" aria-hidden="true" width="16" height="16" className="w-4 h-4 object-contain" />
                            Kunjungi Linktree Kami
                        </a>
                    </div>

                    <div className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { nama: 'Kampus Pusat', icon: 'bi-geo-alt-fill', alamat: 'Jl. Surya Kencana No.1, Pamulang Barat, Kec. Pamulang, Kota Tangerang Selatan, Banten 15417' },
                                { nama: 'Kampus Viktor', icon: 'bi-geo-alt-fill', alamat: 'Jl. Raya Puspitek, Buaran, Kec. Pamulang, Kota Tangerang Selatan, Banten 15310' },
                                { nama: 'Kampus Witana Harja', icon: 'bi-geo-alt-fill', alamat: 'Jl. Witana Harja No.18b, Pamulang Barat, Kec. Pamulang, Kota Tangerang Selatan' },
                                { nama: 'Kampus Serang', icon: 'bi-geo-alt-fill', alamat: 'Jl. Lintas Serang - Jakarta Kampung Malandang, Kel. Kelodran, Kec. Walantaka, Kota Serang, Banten 42183' },
                            ].map((k) => (
                                <div key={k.nama} className="bg-white border border-slate-200/80 rounded-2xl p-5 text-slate-800 shadow-xs transition-colors duration-200 dark:border-white/10 dark:bg-slate-900 dark:text-slate-200">
                                    <h2 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-1.5">
                                        <i className={`bi ${k.icon} text-[#1976d2] dark:text-sky-400`} aria-hidden="true"></i> {k.nama}
                                    </h2>
                                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                        {k.alamat}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm dark:border-white/10 dark:bg-slate-900">
                            <div className="text-center mb-6">
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Hubungi Kami</h2>
                                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">Silakan kirimkan pesan, pertanyaan, atau saran melalui formulir di bawah ini.</p>
                            </div>

                            {flash?.success && (
                                <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2 dark:bg-emerald-950/40 dark:border-emerald-700/40 dark:text-emerald-300">
                                    <i className="bi bi-check-circle-fill text-emerald-700 dark:text-emerald-400" aria-hidden="true"></i>
                                    <span>{flash.success}</span>
                                </div>
                            )}

                            <form onSubmit={submit} className="space-y-4">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="kontak-nama" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Nama Lengkap
                                        </label>
                                        <input
                                            id="kontak-nama"
                                            type="text"
                                            name="nama"
                                            placeholder="Masukkan nama Anda"
                                            value={form.data.nama}
                                            onChange={(e) => form.setData('nama', e.target.value)}
                                            required
                                            className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-slate-300 text-slate-800 placeholder-slate-500 text-sm focus:border-[#1976d2] focus:ring-2 focus:ring-[#1976d2]/20 focus:bg-white transition-all dark:bg-white/10 dark:border-white/20 dark:text-white dark:placeholder-slate-400"
                                        />
                                        {form.errors.nama && <p className="text-rose-700 dark:text-rose-400 text-xs mt-1">{form.errors.nama}</p>}
                                    </div>
                                    <div>
                                        <label htmlFor="kontak-email" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                                            Alamat Email
                                        </label>
                                        <input
                                            id="kontak-email"
                                            type="email"
                                            name="email"
                                            placeholder="email@contoh.com"
                                            value={form.data.email}
                                            onChange={(e) => form.setData('email', e.target.value)}
                                            required
                                            className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-slate-300 text-slate-800 placeholder-slate-500 text-sm focus:border-[#1976d2] focus:ring-2 focus:ring-[#1976d2]/20 focus:bg-white transition-all dark:bg-white/10 dark:border-white/20 dark:text-white dark:placeholder-slate-400"
                                        />
                                        {form.errors.email && <p className="text-rose-700 dark:text-rose-400 text-xs mt-1">{form.errors.email}</p>}
                                    </div>
                                </div>
                                <div>
                                    <label htmlFor="kontak-pesan" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                                        Pesan atau Pertanyaan
                                    </label>
                                    <textarea
                                        id="kontak-pesan"
                                        name="pesan"
                                        rows="4"
                                        placeholder="Tuliskan pesan Anda..."
                                        value={form.data.pesan}
                                        onChange={(e) => form.setData('pesan', e.target.value)}
                                        required
                                        className="w-full px-4 py-3 rounded-xl bg-[#f8fafc] border border-slate-300 text-slate-800 placeholder-slate-500 text-sm focus:border-[#1976d2] focus:ring-2 focus:ring-[#1976d2]/20 focus:bg-white transition-all resize-y dark:bg-white/10 dark:border-white/20 dark:text-white dark:placeholder-slate-400"
                                    ></textarea>
                                    {form.errors.pesan && <p className="text-rose-700 dark:text-rose-400 text-xs mt-1">{form.errors.pesan}</p>}
                                </div>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="w-full min-h-[44px] py-3.5 px-6 rounded-xl bg-[#1976d2] hover:bg-[#1565c0] disabled:opacity-50 text-white font-semibold text-sm shadow-sm transition-colors duration-200 cursor-pointer flex items-center justify-center gap-2"
                                >
                                    <i className="bi bi-send-fill text-xs" aria-hidden="true"></i>
                                    <span>{form.processing ? 'Mengirim...' : 'Kirim Pesan'}</span>
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
