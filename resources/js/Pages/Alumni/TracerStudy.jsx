import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';
import DataTable from '../../Components/DataTable';
import Badge from '../../Components/Badge';

export default function TracerStudy({ mahasiswa = {}, tracer = null, riwayat = [] }) {
    const m = mahasiswa || {};
    const t = tracer || null;
    const historyList = Array.isArray(riwayat) ? riwayat : [];

    const form = useForm({
        statusPekerjaan: t?.statusPekerjaan || 'Bekerja',
        namaInstansi: t?.namaInstansi || '',
        jabatan: t?.jabatan || '',
        bidangPekerjaan: t?.bidangPekerjaan || '',
        jenisPekerjaan: t?.jenisPekerjaan || 'Penuh Waktu (Full Time)',
        lokasiPekerjaan: t?.lokasiPekerjaan || '',
        tahunMulai: t?.tahunMulai || new Date().getFullYear(),
        masaTungguBulan: t?.masaTungguBulan ?? 0,
        kesesuaianBidang: t?.kesesuaianBidang || 'Sesuai',
        pendapatanBulanan: t?.pendapatanBulanan || '',
        namaUniversitasLanjut: t?.namaUniversitasLanjut || '',
        prodiLanjut: t?.prodiLanjut || '',
        saranLayanan: t?.saranLayanan || '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post('/alumni/tracer-study');
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-950 dark:text-white';

    return (
        <AdminLayout title="Kuesioner Tracer Study Alumni">
            <div className="mx-auto max-w-4xl space-y-6">
                <form onSubmit={submit} className="rounded-2xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-xs dark:bg-slate-900 dark:border-white/10">
                    <div className="border-b border-slate-100 dark:border-white/10 pb-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-bold text-slate-800 dark:text-white">Tracer Study Alumni Disabilitas</h2>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Data ini digunakan oleh LLD Universitas Pamulang untuk evaluasi mutu layanan dan pelaporan lulusan disabilitas.
                                </p>
                            </div>
                            {t?.updated_at && (
                                <span className="rounded-full bg-blue-50 dark:bg-sky-500/20 text-[#1976d2] dark:text-sky-300 text-xs px-3 py-1 font-bold">
                                    Status: Terisi & Aktif
                                </span>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 space-y-5">
                        {/* Status Pekerjaan */}
                        <div>
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Status Pekerjaan Saat Ini *</label>
                            <select
                                value={form.data.statusPekerjaan}
                                onChange={(e) => form.setData('statusPekerjaan', e.target.value)}
                                required
                                className={`mt-1.5 ${inputClass}`}
                            >
                                <option value="Bekerja">Bekerja (Karyawan / Pegawai)</option>
                                <option value="Wirausaha">Wirausaha / Membuka Usaha Sendiri</option>
                                <option value="Melanjutkan Studi">Melanjutkan Studi (S2 / Kursus Profesi)</option>
                                <option value="Belum Bekerja">Belum Bekerja / Sedang Mencari Kerja</option>
                                <option value="Lainnya">Kondisi Lainnya</option>
                            </select>
                        </div>

                        {/* Jika Bekerja atau Wirausaha */}
                        {(form.data.statusPekerjaan === 'Bekerja' || form.data.statusPekerjaan === 'Wirausaha') && (
                            <div className="grid gap-4 sm:grid-cols-2 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 p-5 border border-slate-100 dark:border-white/10">
                                <div className="sm:col-span-2 text-xs font-bold text-[#1976d2] dark:text-sky-400 border-b border-slate-200/60 dark:border-white/10 pb-2">
                                    Informasi Tempat Kerja & Profesi
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Nama Instansi / Perusahaan / Usaha *</label>
                                    <input
                                        type="text"
                                        value={form.data.namaInstansi}
                                        onChange={(e) => form.setData('namaInstansi', e.target.value)}
                                        placeholder="Contoh: PT Teknologi Inklusif Indonesia"
                                        required
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Jabatan / Posisi Pekerjaan *</label>
                                    <input
                                        type="text"
                                        value={form.data.jabatan}
                                        onChange={(e) => form.setData('jabatan', e.target.value)}
                                        placeholder="Contoh: IT Support / Administrasi / Developer"
                                        required
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Bidang Pekerjaan *</label>
                                    <input
                                        type="text"
                                        value={form.data.bidangPekerjaan}
                                        onChange={(e) => form.setData('bidangPekerjaan', e.target.value)}
                                        placeholder="Contoh: Teknologi Informasi / Pendidikan / Keuangan"
                                        required
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Jenis Pekerjaan</label>
                                    <select
                                        value={form.data.jenisPekerjaan}
                                        onChange={(e) => form.setData('jenisPekerjaan', e.target.value)}
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    >
                                        <option value="Penuh Waktu (Full Time)">Penuh Waktu (Full Time)</option>
                                        <option value="Paruh Waktu (Part Time)">Paruh Waktu (Part Time)</option>
                                        <option value="Freelance / Lepas">Freelance / Lepas</option>
                                        <option value="Kontrak">Kontrak</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Lokasi Pekerjaan (Kota / Daerah)</label>
                                    <input
                                        type="text"
                                        value={form.data.lokasiPekerjaan}
                                        onChange={(e) => form.setData('lokasiPekerjaan', e.target.value)}
                                        placeholder="Contoh: Jakarta Selatan / Tangerang Selatan"
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Tahun Mulai Bekerja *</label>
                                    <input
                                        type="number"
                                        min="2010"
                                        max={new Date().getFullYear() + 1}
                                        value={form.data.tahunMulai}
                                        onChange={(e) => form.setData('tahunMulai', e.target.value)}
                                        required
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Masa Tunggu Mendapat Kerja (Bulan)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={form.data.masaTungguBulan}
                                        onChange={(e) => form.setData('masaTungguBulan', e.target.value)}
                                        placeholder="0 jika langsung bekerja setelah lulus"
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Kesesuaian dengan Bidang Pendidikan</label>
                                    <select
                                        value={form.data.kesesuaianBidang}
                                        onChange={(e) => form.setData('kesesuaianBidang', e.target.value)}
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    >
                                        <option value="Sangat Sesuai">Sangat Sesuai</option>
                                        <option value="Sesuai">Sesuai</option>
                                        <option value="Kurang Sesuai">Kurang Sesuai</option>
                                        <option value="Tidak Sesuai">Tidak Sesuai</option>
                                    </select>
                                </div>
                            </div>
                        )}

                        {/* Jika Melanjutkan Studi */}
                        {form.data.statusPekerjaan === 'Melanjutkan Studi' && (
                            <div className="grid gap-4 sm:grid-cols-2 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 p-5 border border-indigo-100 dark:border-indigo-900/40">
                                <div className="sm:col-span-2 text-xs font-bold text-indigo-900 dark:text-indigo-300 border-b border-indigo-200/60 dark:border-white/10 pb-2">
                                    Informasi Studi Lanjutan
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Nama Universitas / Lembaga Pendidikan *</label>
                                    <input
                                        type="text"
                                        value={form.data.namaUniversitasLanjut}
                                        onChange={(e) => form.setData('namaUniversitasLanjut', e.target.value)}
                                        placeholder="Contoh: Universitas Pamulang"
                                        required
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Program Studi / Jenjang *</label>
                                    <input
                                        type="text"
                                        value={form.data.prodiLanjut}
                                        onChange={(e) => form.setData('prodiLanjut', e.target.value)}
                                        placeholder="Contoh: Magister Ilmu Komputer (S2)"
                                        required
                                        className={`mt-1.5 ${inputClass} bg-white`}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Saran dan Masukan untuk LLD */}
                        <div>
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                Saran & Masukan untuk Peningkatan Layanan LLD UNPAM
                            </label>
                            <textarea
                                rows="3"
                                value={form.data.saranLayanan}
                                onChange={(e) => form.setData('saranLayanan', e.target.value)}
                                placeholder="Tuliskan pengalaman atau masukan yang dapat membantu adik-adik mahasiswa disabilitas lainnya..."
                                className={`mt-1.5 ${inputClass}`}
                            />
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/10">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex items-center gap-2 rounded-xl bg-[#2196f3] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                            >
                                <i className="bi bi-check-circle-fill text-sm" />
                                <span>{form.processing ? 'Menyimpan...' : 'Simpan Kuesioner Tracer Study'}</span>
                            </button>
                        </div>
                    </div>
                </form>

                {/* Riwayat Pengisian Tracer Study */}
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:bg-slate-900 dark:border-white/10">
                    <div className="border-b border-slate-100 dark:border-white/10 pb-3 mb-4">
                        <h3 className="font-bold text-slate-800 dark:text-white">Riwayat Pengisian Tracer Study</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Rekam jejak pemutakhiran data kondisi alumni yang telah tersimpan di pangkalan data LLD.
                        </p>
                    </div>

                    <DataTable
                        data={historyList}
                        searchable={false}
                        columns={[
                            {
                                key: 'statusPekerjaan',
                                label: 'Status & Instansi',
                                render: (r) => (
                                    <div>
                                        <div className="font-bold text-xs text-slate-800 dark:text-white">
                                            {r.statusPekerjaan}
                                        </div>
                                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                            {r.namaInstansi || r.namaUniversitasLanjut || '-'} {r.jabatan ? `• ${r.jabatan}` : ''}
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'tahunMulai',
                                label: 'Tahun Mulai / Tunggu',
                                render: (r) => (
                                    <div className="text-xs text-slate-700 dark:text-slate-300">
                                        {r.tahunMulai ? `Tahun ${r.tahunMulai}` : '-'}
                                        <div className="text-[10px] text-slate-400">
                                            Masa tunggu: {r.masaTungguBulan != null ? `${r.masaTungguBulan} bln` : '-'}
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'updated_at',
                                label: 'Tanggal Pemutakhiran',
                                render: (r) => (
                                    <span className="text-xs text-slate-500 dark:text-slate-400">
                                        {r.updated_at ? new Date(r.updated_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' }) : '-'}
                                    </span>
                                ),
                            },
                            {
                                key: 'status',
                                label: 'Status Data',
                                render: () => <Badge status="Disetujui" />,
                            },
                        ]}
                        emptyTitle="Belum ada riwayat Tracer Study"
                        emptyDescription="Data kuesioner yang Anda simpan akan tercatat di sini."
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
