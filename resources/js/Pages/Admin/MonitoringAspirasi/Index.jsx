import { useMemo, useState } from 'react';
import { useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';

export default function Index({
    aspirasi = {},
    stats = {},
    kategoriStats = {},
    kategoriList = [],
    filters = {},
}) {
    const { auth } = usePage().props;
    const isKetua = auth?.user?.role === 'ketua';
    const isStaff = auth?.user?.role === 'staff' || auth?.user?.role === 'staff_serang';

    const allRows = Array.isArray(aspirasi) ? aspirasi : (Array.isArray(aspirasi?.data) ? aspirasi.data : []);
    const [search, setSearch] = useState(filters?.search || '');
    const [kategori, setKategori] = useState(filters?.kategori || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [tanggal, setTanggal] = useState(filters?.tanggal || '');

    const filteredRows = useMemo(() => {
        return allRows.filter((r) => {
            const needle = search.trim().toLowerCase();
            if (needle) {
                const subjek = (r?.subjek || '').toLowerCase();
                const pesan = (r?.pesan || '').toLowerCase();
                const kat = (r?.kategori || '').toLowerCase();
                const nama = (r?.mahasiswa?.nama || r?.nama || '').toLowerCase();
                const nim = (r?.mahasiswa?.nim || r?.nim || '').toLowerCase();
                const jur = (r?.mahasiswa?.jurusan || '').toLowerCase();
                if (!subjek.includes(needle) && !pesan.includes(needle) && !kat.includes(needle) && !nama.includes(needle) && !nim.includes(needle) && !jur.includes(needle)) {
                    return false;
                }
            }
            if (kategori && r?.kategori !== kategori) return false;
            if (status) {
                if (status === 'Baru' && !['Diajukan', 'Dikirim'].includes(r?.status)) return false;
                if (status !== 'Baru' && r?.status !== status) return false;
            }
            if (tanggal && !(r?.created_at || '').startsWith(tanggal)) return false;
            return true;
        });
    }, [allRows, search, kategori, status, tanggal]);

    const handleReset = () => {
        setSearch('');
        setKategori('');
        setStatus('');
        setTanggal('');
    };

    // State modal tindak lanjut / detail
    const [selectedAspirasi, setSelectedAspirasi] = useState(null);
    const respondForm = useForm({
        status: 'Diproses',
        tanggapan: '',
    });

    const openModal = (item) => {
        setSelectedAspirasi(item);
        respondForm.setData({
            status: item?.status === 'Diajukan' || item?.status === 'Dikirim' ? 'Diproses' : (item?.status || 'Diproses'),
            tanggapan: item?.tanggapan || '',
        });
    };

    const submitResponse = (e) => {
        e.preventDefault();
        if (!selectedAspirasi) return;

        respondForm.post(`/admin/monitoring-aspirasi/${selectedAspirasi.id}/tanggapi`, {
            preserveScroll: true,
            onSuccess: () => {
                setSelectedAspirasi(null);
                respondForm.reset();
            },
        });
    };

    const katEntries = kategoriStats && typeof kategoriStats === 'object' ? Object.entries(kategoriStats) : [];
    const maxKatCount = Math.max(1, ...katEntries.map(([, v]) => Number(v) || 0));

    const totalAspirasi = Number(stats?.total || 0);
    const rateSelesai = Number(stats?.ratePenyelesaian || 0);

    return (
        <AdminLayout title="Monitoring Aspirasi">
            <PageHeader
                title="Manajemen & Monitoring Aspirasi Mahasiswa"
                subtitle="Media monitoring komunikasi antara mahasiswa disabilitas dengan pihak LLD, tindak lanjut aspirasi, dan evaluasi kepuasan layanan akademik."
            />

            {/* 1. Baris Statistik Jumlah Aspirasi Sesuai KAK 8.1.2.b & 8.2.2.b */}
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Aspirasi</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-slate-800">{stats?.total ?? 0}</span>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">Masuk</span>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Aspirasi Baru</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-rose-600">{stats?.baru ?? 0}</span>
                        <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">Perlu Tindak Lanjut</span>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sedang Diproses</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-amber-600">{stats?.diproses ?? 0}</span>
                        <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-700">Dalam Penanganan</span>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Aspirasi Selesai</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-emerald-600">{stats?.selesai ?? 0}</span>
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">Dituntaskan</span>
                    </div>
                </div>
            </div>

            {/* 2. Dua Widget Spesifikasi KAK 8.2.2.b: Grafik Penyelesaian & Statistik Kategori */}
            <div className="mb-6 grid gap-6 lg:grid-cols-2">
                {/* Grafik Penyelesaian Aspirasi (KAK 8.2.2.b) */}
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h5 className="font-bold text-slate-800">Grafik Penyelesaian Aspirasi</h5>
                            <small className="text-slate-500">Tingkat efektivitas penanganan aspirasi mahasiswa oleh LLD</small>
                        </div>
                        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                            {rateSelesai}% Tuntas
                        </span>
                    </div>

                    <div className="mt-3">
                        <div className="flex items-baseline justify-between text-xs mb-1.5 font-semibold text-slate-600">
                            <span>Status Penyelesaian: {stats?.selesai ?? 0} dari {totalAspirasi} Aspirasi Selesai</span>
                            <span className="text-emerald-600 font-bold">{rateSelesai}%</span>
                        </div>
                        <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden flex">
                            <div
                                style={{ width: `${totalAspirasi > 0 ? ((Number(stats?.selesai || 0) / totalAspirasi) * 100) : 0}%` }}
                                className="bg-emerald-500 transition-all duration-500"
                                title="Selesai"
                            />
                            <div
                                style={{ width: `${totalAspirasi > 0 ? ((Number(stats?.diproses || 0) / totalAspirasi) * 100) : 0}%` }}
                                className="bg-amber-400 transition-all duration-500"
                                title="Diproses"
                            />
                            <div
                                style={{ width: `${totalAspirasi > 0 ? ((Number(stats?.baru || 0) / totalAspirasi) * 100) : 0}%` }}
                                className="bg-rose-400 transition-all duration-500"
                                title="Baru / Diajukan"
                            />
                        </div>
                        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-xs">
                            <div className="p-2 rounded-xl bg-rose-50 border border-rose-100">
                                <span className="block text-slate-500 font-medium text-[11px]">Baru</span>
                                <strong className="text-rose-700 text-sm">{stats?.baru ?? 0}</strong>
                            </div>
                            <div className="p-2 rounded-xl bg-amber-50 border border-amber-100">
                                <span className="block text-slate-500 font-medium text-[11px]">Diproses</span>
                                <strong className="text-amber-700 text-sm">{stats?.diproses ?? 0}</strong>
                            </div>
                            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-100">
                                <span className="block text-slate-500 font-medium text-[11px]">Selesai</span>
                                <strong className="text-emerald-700 text-sm">{stats?.selesai ?? 0}</strong>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Statistik Jumlah Aspirasi Berdasarkan Kategori (KAK 8.2.2.b) */}
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h5 className="font-bold text-slate-800">Statistik Kategori Aspirasi</h5>
                            <small className="text-slate-500">Sebaran topik dan kendala mahasiswa yang dilaporkan</small>
                        </div>
                        <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1976d2]">
                            Kategori
                        </span>
                    </div>

                    <div className="space-y-2.5 max-h-44 overflow-y-auto pr-1">
                        {katEntries.length === 0 ? (
                            <p className="text-xs text-slate-400 text-center py-4">Belum ada sebaran kategori aspirasi.</p>
                        ) : (
                            katEntries.map(([kat, count]) => {
                                const cNum = Number(count) || 0;
                                const wPercent = Math.max(8, Math.round((cNum / maxKatCount) * 100));
                                return (
                                    <div key={kat}>
                                        <div className="flex justify-between text-xs mb-1">
                                            <span className="font-semibold text-slate-700">{kat}</span>
                                            <span className="font-bold text-slate-800">{cNum} Aspirasi</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                                            <div
                                                className="h-2 rounded-full bg-gradient-to-r from-sky-400 to-[#2196f3] transition-all duration-500"
                                                style={{ width: `${wPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>

            {/* 3. Filter Berdasarkan Status dan Periode / Tanggal (KAK 8.1.2.b & 8.2.2.b) */}
            <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <form onSubmit={(e) => e.preventDefault()} className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="relative">
                        <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Live search nama / NIM / aspirasi..."
                            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-7 text-xs text-slate-800 outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                title="Hapus pencarian"
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                <i className="bi bi-x-circle-fill text-xs" />
                            </button>
                        )}
                    </div>
                    <select
                        value={kategori}
                        onChange={(e) => setKategori(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#2196f3]"
                    >
                        <option value="">Semua Kategori</option>
                        {['Akademik', 'Fasilitas', 'Layanan Disabilitas', 'Beasiswa', 'Kegiatan & Kemahasiswaan', 'Lainnya'].map((k) => (
                            <option key={k} value={k}>{k}</option>
                        ))}
                    </select>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#2196f3]"
                    >
                        <option value="">Semua Status</option>
                        <option value="Baru">Baru / Diajukan</option>
                        <option value="Diproses">Sedang Diproses</option>
                        <option value="Selesai">Selesai</option>
                    </select>
                    <input
                        type="date"
                        value={tanggal}
                        onChange={(e) => setTanggal(e.target.value)}
                        title="Filter Periode / Tanggal Aspirasi"
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-[#2196f3]"
                    />
                    <div className="flex items-center gap-1.5">
                        {(search || kategori || status || tanggal) && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <i className="bi bi-arrow-counterclockwise mr-1" />Reset
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* 4. Tabel Daftar Aspirasi & Riwayat Tindak Lanjut */}
            <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <DataTable
                    searchable={false}
                    paginate={true}
                    perPage={15}
                    data={filteredRows}
                    columns={[
                        {
                            key: 'mahasiswa.nama',
                            label: 'Mahasiswa / Pengirim',
                            sortValue: (r) => r?.mahasiswa?.nama || r?.nama || '',
                            render: (r) => (
                                <div>
                                    <div className="font-bold text-slate-800">{r?.mahasiswa?.nama || r?.nama || '-'}</div>
                                    <div className="text-xs text-slate-500">{r?.mahasiswa?.nim || r?.nim || '-'} • {r?.mahasiswa?.jurusan || '-'}</div>
                                </div>
                            ),
                        },
                        {
                            key: 'subjek',
                            label: 'Aspirasi & Kategori',
                            render: (r) => (
                                <div>
                                    <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#1976d2] mb-1">
                                        {r?.kategori || 'Umum'}
                                    </span>
                                    <div className="font-semibold text-slate-800 text-sm">{r?.subjek}</div>
                                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-2">{r?.pesan}</p>
                                    {r?.tanggapan && (
                                        <div className="mt-1.5 rounded-lg bg-emerald-50 border border-emerald-200 p-2 text-xs text-emerald-800">
                                            <strong>Tindak Lanjut LLD:</strong> {r.tanggapan}
                                        </div>
                                    )}
                                </div>
                            ),
                        },
                        {
                            key: 'tanggal',
                            label: 'Tanggal',
                            sortValue: (r) => r?.tanggal || r?.created_at?.slice(0, 10) || '',
                            render: (r) => <span className="text-xs text-slate-500">{r?.tanggal || r?.created_at?.slice(0, 10) || '-'}</span>,
                        },
                        {
                            key: 'status',
                            label: 'Status Penanganan',
                            render: (r) => <Badge status={r?.status || 'dikirim'} />,
                        },
                        {
                            label: 'Aksi',
                            className: 'text-right',
                            render: (r) => (
                                <button
                                    onClick={() => openModal(r)}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#1976d2] border border-sky-200 px-3 py-1.5 text-xs font-bold transition cursor-pointer"
                                    title={isKetua ? 'Lihat Detail Aspirasi & Riwayat' : (isStaff ? 'Berikan Rekomendasi Tindak Lanjut (KAK 8.3.2.c)' : 'Berikan Tanggapan / Update Status')}
                                >
                                    <i className={isKetua ? 'bi bi-eye-fill' : 'bi bi-chat-dots-fill'} />
                                    <span>{isKetua ? 'Lihat Detail' : (isStaff ? 'Rekomendasi' : 'Tanggapi')}</span>
                                </button>
                            ),
                        },
                    ]}
                    emptyTitle="Belum ada aspirasi"
                />
            </div>

            {/* Modal Tanggapan & Tindak Lanjut Aspirasi (Admin: Update, Ketua: Read-only) */}
            {selectedAspirasi && (
                <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
                        onClick={() => setSelectedAspirasi(null)}
                    />
                    <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl z-10 border border-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <i className="bi bi-chat-square-text-fill text-[#2196f3] text-xl" />
                                <h3 className="text-base font-bold text-slate-800">
                                    {isKetua ? 'Detail Aspirasi Mahasiswa' : 'Tindak Lanjut Aspirasi'}
                                </h3>
                            </div>
                            <button
                                onClick={() => setSelectedAspirasi(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                            >
                                <i className="bi bi-x-lg text-base leading-none" />
                            </button>
                        </div>

                        <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs border border-slate-200">
                            <div className="font-bold text-slate-800">
                                {selectedAspirasi?.mahasiswa?.nama || selectedAspirasi?.nama || '-'} ({selectedAspirasi?.mahasiswa?.nim || '-'})
                            </div>
                            <div className="text-slate-500 mt-0.5">
                                Kategori: <span className="font-semibold text-blue-700">{selectedAspirasi?.kategori || 'Umum'}</span> • Tanggal: {selectedAspirasi?.created_at?.slice(0, 10)}
                            </div>
                            <div className="text-slate-500 mt-1">
                                Subjek: <span className="font-semibold text-slate-700">{selectedAspirasi?.subjek}</span>
                            </div>
                            <p className="mt-2 text-slate-600 italic bg-white p-3 rounded-lg border border-slate-200/60 leading-relaxed">
                                "{selectedAspirasi?.pesan}"
                            </p>
                        </div>

                        {/* Jika Ketua Lembaga: Tampilan Read-only Riwayat & Tindak Lanjut */}
                        {isKetua ? (
                            <div className="mt-4 space-y-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500">Status Penanganan:</label>
                                    <div className="mt-1">
                                        <Badge status={selectedAspirasi?.status || 'Diajukan'} />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500">Tanggapan & Solusi dari LLD:</label>
                                    <div className="mt-1 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900 leading-relaxed">
                                        {selectedAspirasi?.tanggapan || <span className="italic text-slate-400">Belum ada tanggapan resmi dari pihak LLD.</span>}
                                    </div>
                                </div>
                                <div className="rounded-xl bg-blue-50/60 p-2.5 text-[11px] text-blue-700 border border-blue-100 flex items-center gap-1.5">
                                    <i className="bi bi-info-circle-fill" />
                                    <span>Hak akses Kepala Lembaga bersifat monitoring (Read-only).</span>
                                </div>
                                <div className="flex justify-end pt-2 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedAspirasi(null)}
                                        className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition cursor-pointer"
                                    >
                                        Tutup
                                    </button>
                                </div>
                            </div>
                        ) : (
                            /* Jika Admin: Form Input Tanggapan Resmi */
                            <form onSubmit={submitResponse} className="mt-4 space-y-3.5">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700">
                                        Status Penanganan Aspirasi
                                    </label>
                                    <select
                                        value={respondForm.data.status}
                                        onChange={(e) => respondForm.setData('status', e.target.value)}
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#2196f3]"
                                    >
                                        <option value="Diajukan">Diajukan / Baru</option>
                                        <option value="Diproses">Diproses (Sedang Ditindaklanjuti LLD)</option>
                                        <option value="Selesai">Selesai (Sudah Diberikan Tanggapan / Solusi)</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold text-slate-700">
                                        {isStaff ? 'Catatan Rekomendasi Tindak Lanjut Kepala Bidang (KAK 8.3.2.c)' : 'Catatan Tanggapan dari LLD (Akan Dilihat Mahasiswa)'}
                                    </label>
                                    <textarea
                                        value={respondForm.data.tanggapan}
                                        onChange={(e) => respondForm.setData('tanggapan', e.target.value)}
                                        rows="4"
                                        placeholder={isStaff ? 'Tuliskan catatan rekomendasi atau usulan tindak lanjut penanganan aspirasi mahasiswa...' : 'Tuliskan respon, solusi, atau penjelasan tindak lanjut dari pihak LLD...'}
                                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-[#2196f3]"
                                    />
                                </div>

                                <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedAspirasi(null)}
                                        className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={respondForm.processing}
                                        className="rounded-xl bg-[#2196f3] hover:bg-[#1976d2] px-5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                                    >
                                        <i className="bi bi-send-check mr-1" />
                                        <span>{isStaff ? 'Simpan Rekomendasi Tindak Lanjut' : 'Simpan Tanggapan Resmi'}</span>
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
