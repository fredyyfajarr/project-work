import { useMemo, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Pagination from '../../../Components/Pagination';
import Badge from '../../../Components/Badge';
import MahasiswaSelect from '../../../Components/MahasiswaSelect';
import { confirmAction } from '../../../lib/confirm';
import {
    ANGKATAN_UNPAM,
    OPSI_TINGKAT_PRESTASI,
    OPSI_KATEGORI_LUARAN,
} from '../../../lib/indonesiaCities';

const KATEGORI_LUARAN_LIST = OPSI_KATEGORI_LUARAN;

export default function Index({
    luaran = {},
    mahasiswa = [],
    totalPending = 0,
    totalDiterima = 0,
    totalDitolak = 0,
    kategoriList = KATEGORI_LUARAN_LIST,
    tahunList = [],
    filters = {},
}) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const isAdmin = role === 'admin';
    const isMonitoring = role === 'staff' || role === 'staff_serang';
    const canValidate = isAdmin; // Hanya Administrator yang berwenang memvalidasi luaran (KAK 8.1.1.d vs 8.3.2.b & 8.4.2.c)

    const allRows = Array.isArray(luaran?.data) ? luaran.data : (Array.isArray(luaran) ? luaran : []);
    const mahasiswaList = Array.isArray(mahasiswa) ? mahasiswa : [];

    // Filter Form State
    const [search, setSearch] = useState(filters?.search || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [kategori, setKategori] = useState(filters?.kategori || '');
    const [tahun, setTahun] = useState(filters?.tahun || '');

    // Filter instan di memori (0ms, tanpa reload halaman)
    const filteredRows = useMemo(() => {
        return allRows.filter((it) => {
            if (status && it?.status !== status) return false;
            if (kategori && it?.jenisLuaran !== kategori) return false;
            if (tahun && String(it?.tahun || '') !== String(tahun)) return false;
            if (search.trim()) {
                const needle = search.trim().toLowerCase();
                const judul = String(it?.judul || '').toLowerCase();
                const jenis = String(it?.jenisLuaran || '').toLowerCase();
                const tingkat = String(it?.tingkat || '').toLowerCase();
                const nama = String(it?.mahasiswa?.nama || '').toLowerCase();
                const nim = String(it?.mahasiswa?.nim || '').toLowerCase();
                if (!judul.includes(needle) && !jenis.includes(needle) && !tingkat.includes(needle) && !nama.includes(needle) && !nim.includes(needle)) {
                    return false;
                }
            }
            return true;
        });
    }, [allRows, search, status, kategori, tahun]);

    const handleReset = () => {
        setSearch('');
        setStatus('');
        setKategori('');
        setTahun('');
    };

    // Tambah Manual Form
    const tambah = useForm({
        idMahasiswa: '',
        judul: '',
        jenisLuaran: 'Prestasi Akademik',
        tingkat: 'Universitas / Lokal',
        tahun: '2026/2027 Ganjil',
        deskripsi: '',
    });

    // State Modals
    const [detailItem, setDetailItem] = useState(null);
    const [editItem, setEditItem] = useState(null);

    // Form Ubah Kategori & Data Luaran (KAK 8.1.1.d)
    const editForm = useForm({
        judul: '',
        jenisLuaran: 'Prestasi Akademik',
        tingkat: 'Universitas / Lokal',
        tahun: '2026/2027 Ganjil',
        deskripsi: '',
        status: 'pending',
    });

    const openEditModal = (item) => {
        setEditItem(item);
        editForm.setData({
            judul: item?.judul || '',
            jenisLuaran: item?.jenisLuaran || item?.jenis || 'Prestasi Akademik',
            tingkat: item?.tingkat || 'Universitas / Lokal',
            tahun: item?.tahun || '2026/2027 Ganjil',
            deskripsi: item?.deskripsi || '',
            status: item?.status || 'pending',
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (!editItem) return;
        editForm.put(`/admin/luaran/${editItem.idLuaran || editItem.id}`, {
            preserveScroll: true,
            onSuccess: () => {
                setEditItem(null);
            },
        });
    };

    const submitTambah = (e) => {
        e.preventDefault();
        tambah.post('/admin/luaran', {
            preserveScroll: true,
            onSuccess: () => tambah.reset('judul', 'tingkat', 'deskripsi'),
        });
    };

    const validasi = (id, status) => {
        confirmAction({
            title: 'Validasi Luaran',
            message: `Ubah status luaran mahasiswa ini menjadi "${status.toUpperCase()}"?`,
            confirmText: `Ya, ${status === 'diterima' ? 'Terima' : 'Tolak'}`,
            type: status === 'ditolak' ? 'danger' : 'info',
            onConfirm: () => router.post(`/admin/luaran/validasi/${id}/${status}`),
        });
    };

    const hapus = (id) => {
        confirmAction({
            title: 'Hapus Data Luaran',
            message: 'Apakah Anda yakin ingin menghapus data luaran prestasi ini?',
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/admin/luaran/${id}`),
        });
    };

    const getFileUrl = (path) => {
        if (!path) return null;
        if (path.startsWith('http://') || path.startsWith('https://')) return path;
        return `/storage/${path.replace(/^\/+/, '')}`;
    };

    const totalSemuaLuaran = Number(totalPending || 0) + Number(totalDiterima || 0) + Number(totalDitolak || 0);

    return (
        <AdminLayout title={isMonitoring ? 'Monitoring Luaran Mahasiswa' : 'Kelola Luaran'}>
            <PageHeader
                title={isMonitoring ? 'Monitoring Luaran Mahasiswa' : 'Kelola & Validasi Luaran Mahasiswa'}
                subtitle={isMonitoring ? 'Pantau daftar luaran, prestasi, sertifikat, dokumentasi kegiatan, dan rekapitulasi status validasi luaran mahasiswa disabilitas.' : 'Modul pengelolaan dokumen luaran, validasi prestasi, perubahan kategori luaran, dan verifikasi sertifikat mahasiswa disabilitas.'}
            />

            {/* Statistik Ringkasan Luaran Sesuai Spesifikasi KAK 8.1.1.d & 8.4.2.c */}
            <div className="mb-4 grid gap-3 grid-cols-2 sm:grid-cols-4">
                <div className="rounded-2xl p-4 text-center shadow-sm text-blue-700 bg-blue-50 border border-blue-200/60">
                    <h6 className="font-semibold text-xs uppercase tracking-wider text-blue-800">Total Luaran</h6>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-1 text-blue-900">{totalSemuaLuaran}</h2>
                </div>
                <div className="rounded-2xl p-4 text-center shadow-sm text-yellow-700 bg-yellow-50 border border-yellow-200/60">
                    <h6 className="font-semibold text-xs uppercase tracking-wider text-yellow-800">Menunggu (Pending)</h6>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-1 text-yellow-900">{totalPending}</h2>
                </div>
                <div className="rounded-2xl p-4 text-center shadow-sm text-emerald-700 bg-emerald-50 border border-emerald-200/60">
                    <h6 className="font-semibold text-xs uppercase tracking-wider text-emerald-800">Diterima (Valid)</h6>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-1 text-emerald-900">{totalDiterima}</h2>
                </div>
                <div className="rounded-2xl p-4 text-center shadow-sm text-rose-700 bg-rose-50 border border-rose-200/60">
                    <h6 className="font-semibold text-xs uppercase tracking-wider text-rose-800">Ditolak</h6>
                    <h2 className="text-2xl sm:text-3xl font-bold mt-1 text-rose-900">{totalDitolak}</h2>
                </div>
            </div>

            {/* Form Tambah Luaran Manual (Khusus Administrator) */}
            {isAdmin && (
                <form onSubmit={submitTambah} className="mb-4 rounded-2xl bg-white p-5 shadow-sm border border-slate-100">
                    <div className="flex items-center gap-2 mb-3">
                        <i className="bi bi-plus-circle-fill text-[#2563eb]" />
                        <h5 className="font-bold text-slate-800 text-sm">Tambah Data Luaran Mahasiswa (Manual)</h5>
                    </div>
                    <div className="grid gap-3 md:grid-cols-3">
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                Pilih Mahasiswa <span className="text-[11px] font-normal text-slate-400">(Live Search Nama / NIM)</span>
                            </label>
                            <MahasiswaSelect
                                options={mahasiswaList}
                                value={tambah.data.idMahasiswa}
                                onChange={(val) => tambah.setData('idMahasiswa', val)}
                                placeholder="Ketik nama atau NIM mahasiswa..."
                                required
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Judul Luaran / Prestasi</label>
                            <input
                                value={tambah.data.judul}
                                onChange={(e) => tambah.setData('judul', e.target.value)}
                                placeholder="Contoh: Juara 1 Desain Grafis Inklusif Tingkat Nasional"
                                required
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Kategori Luaran (KAK)</label>
                            <select
                                value={tambah.data.jenisLuaran}
                                onChange={(e) => tambah.setData('jenisLuaran', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                            >
                                {kategoriList.map((j) => (
                                    <option key={j} value={j}>{j}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Tingkat Prestasi</label>
                            <select
                                value={tambah.data.tingkat}
                                onChange={(e) => tambah.setData('tingkat', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                            >
                                <option value="">-- Pilih Tingkat Prestasi --</option>
                                {OPSI_TINGKAT_PRESTASI.map((t) => (
                                    <option key={t} value={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Tahun Perolehan TS</label>
                            <input
                                list="daftar-ts-luaran"
                                value={tambah.data.tahun}
                                onChange={(e) => tambah.setData('tahun', e.target.value)}
                                placeholder="Contoh: 2024/2025 Ganjil"
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                            />
                            <datalist id="daftar-ts-luaran">
                                {ANGKATAN_UNPAM.map((ts) => (
                                    <option key={ts} value={ts} />
                                ))}
                            </datalist>
                        </div>
                        <div className="md:col-span-3">
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Deskripsi Tambahan</label>
                            <input
                                value={tambah.data.deskripsi}
                                onChange={(e) => tambah.setData('deskripsi', e.target.value)}
                                placeholder="Keterangan singkat mengenai luaran / dokumen pendukung..."
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                            />
                        </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                        <button className="rounded-xl bg-[#2563eb] hover:bg-blue-700 px-5 py-2 text-xs font-semibold text-white transition cursor-pointer">
                            <i className="bi bi-save mr-1" /> Simpan Luaran
                        </button>
                    </div>
                </form>
            )}

            {/* Filter & Pencarian Sesuai KAK */}
            <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <form
                    onSubmit={(e) => e.preventDefault()}
                    className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5"
                >
                    <div className="relative">
                        <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Live search judul / nama / NIM..."
                            className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-7 text-xs outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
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
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                    >
                        <option value="">Semua Kategori Luaran</option>
                        {kategoriList.map((k) => (
                            <option key={k} value={k}>{k}</option>
                        ))}
                    </select>
                    <select
                        value={tahun}
                        onChange={(e) => setTahun(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                    >
                        <option value="">Semua Periode / Tahun</option>
                        {tahunList.map((t) => (
                            <option key={t} value={t}>Tahun {t}</option>
                        ))}
                    </select>
                    <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                    >
                        <option value="">Semua Status Validasi</option>
                        <option value="pending">Pending (Menunggu)</option>
                        <option value="diterima">Diterima (Valid)</option>
                        <option value="ditolak">Ditolak</option>
                    </select>
                    <div className="flex items-center gap-1.5">
                        {(search || status || kategori || tahun) && (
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

            {/* Tabel Data Luaran */}
            <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <DataTable
                    searchable={false}
                    paginate={true}
                    perPage={15}
                    data={filteredRows}
                    columns={[
                        {
                            key: 'mahasiswa.nama',
                            label: 'Mahasiswa',
                            sortValue: (r) => r?.mahasiswa?.nama || r?.nama || '',
                            render: (r) => (
                                <div>
                                    <div className="font-bold text-slate-800 text-xs">{r?.mahasiswa?.nama || r?.nama || '-'}</div>
                                    <div className="text-[11px] text-slate-500">{r?.mahasiswa?.nim || r?.nim || '-'} • {r?.mahasiswa?.jurusan || '-'}</div>
                                </div>
                            ),
                        },
                        {
                            key: 'judul',
                            label: 'Judul Luaran',
                            render: (r) => (
                                <div>
                                    <div className="font-semibold text-slate-800 text-xs">{r?.judul}</div>
                                    {r?.tingkat && <div className="text-[11px] text-slate-500">Tingkat: {r.tingkat}</div>}
                                </div>
                            ),
                        },
                        {
                            key: 'jenisLuaran',
                            label: 'Kategori Luaran',
                            render: (r) => (
                                <span className="inline-block rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#1976d2]">
                                    {r?.jenisLuaran || r?.jenis || 'Prestasi'}
                                </span>
                            ),
                        },
                        {
                            label: 'Dokumen',
                            sortable: false,
                            className: 'text-center',
                            render: (r) => {
                                const url = getFileUrl(r?.fileBukti);
                                if (!url) return <span className="text-xs text-slate-400 italic">Tanpa File</span>;
                                return (
                                    <button
                                        onClick={() => setDetailItem(r)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-1 text-[11px] font-semibold text-sky-700 hover:bg-sky-100 transition cursor-pointer"
                                        title="Preview Dokumen Luaran"
                                    >
                                        <i className="bi bi-paperclip" />
                                        <span>Lihat</span>
                                    </button>
                                );
                            },
                        },
                        {
                            key: 'tahun',
                            label: 'Tahun',
                            className: 'text-center',
                            render: (r) => <span className="text-xs font-semibold text-slate-700">{r?.tahun ?? '-'}</span>,
                        },
                        {
                            key: 'status',
                            label: 'Status',
                            className: 'text-center',
                            render: (r) => <Badge status={r?.status || 'pending'} />,
                        },
                        {
                            label: 'Aksi',
                            className: 'text-center',
                            render: (r) => (
                                <div className="flex items-center justify-center gap-1">
                                    {/* Melihat Detail Dokumen Luaran (KAK 8.1.1.d) */}
                                    <button
                                        onClick={() => setDetailItem(r)}
                                        title="Lihat Detail Dokumen Luaran"
                                        className="rounded-lg p-1.5 text-[#2563eb] hover:bg-blue-50 hover:text-blue-700 transition cursor-pointer"
                                    >
                                        <i className="bi bi-eye text-base leading-none" />
                                    </button>

                                    {/* Mengubah Kategori Luaran (KAK 8.1.1.d - Admin) */}
                                    {isAdmin && (
                                        <button
                                            onClick={() => openEditModal(r)}
                                            title="Ubah Kategori / Edit Data Luaran"
                                            className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition cursor-pointer"
                                        >
                                            <i className="bi bi-pencil-square text-base leading-none" />
                                        </button>
                                    )}

                                    {/* Validasi Luaran: Terima & Tolak (Hanya Admin KAK 8.1.1.d) */}
                                    {canValidate && (
                                        <>
                                            <button
                                                onClick={() => validasi(r?.idLuaran || r?.id, 'diterima')}
                                                title="Validasi: Terima Luaran"
                                                className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700 transition cursor-pointer"
                                            >
                                                <i className="bi bi-check-circle text-base leading-none" />
                                            </button>

                                            <button
                                                onClick={() => validasi(r?.idLuaran || r?.id, 'ditolak')}
                                                title="Validasi: Tolak Luaran"
                                                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
                                            >
                                                <i className="bi bi-x-circle text-base leading-none" />
                                            </button>
                                        </>
                                    )}

                                    {/* Menghapus Data Luaran (KAK 8.1.1.d - Admin) */}
                                    {isAdmin && (
                                        <button
                                            onClick={() => hapus(r?.idLuaran || r?.id)}
                                            title="Hapus Data Luaran"
                                            className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
                                        >
                                            <i className="bi bi-trash text-base leading-none" />
                                        </button>
                                    )}
                                </div>
                            ),
                        },
                    ]}
                    emptyTitle="Belum ada luaran"
                />
            </div>

            {/* Modal Detail Dokumen Luaran (Fitur KAK: Melihat detail dokumen luaran) */}
            {detailItem && (
                <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setDetailItem(null)} />
                    <div className="relative w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl z-10 border border-slate-100 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <i className="bi bi-file-earmark-medical-fill text-[#2563eb] text-xl" />
                                <h3 className="text-base font-bold text-slate-800">Detail Dokumen Luaran</h3>
                            </div>
                            <button
                                onClick={() => setDetailItem(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <i className="bi bi-x-lg text-base leading-none" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3 text-xs">
                            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
                                <div className="text-slate-500 font-medium">Mahasiswa Pengunggah:</div>
                                <div className="font-bold text-slate-900 text-sm mt-0.5">
                                    {detailItem?.mahasiswa?.nama || detailItem?.nama || '-'}
                                </div>
                                <div className="text-slate-600">
                                    NIM: {detailItem?.mahasiswa?.nim || detailItem?.nim || '-'} • Program Studi: {detailItem?.mahasiswa?.jurusan || '-'}
                                </div>
                            </div>

                            <div>
                                <span className="text-slate-500 font-medium">Judul Luaran:</span>
                                <div className="font-bold text-slate-800 text-sm mt-0.5">{detailItem?.judul}</div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <span className="text-slate-500 font-medium">Kategori Luaran:</span>
                                    <div className="mt-0.5">
                                        <span className="inline-block rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#1976d2]">
                                            {detailItem?.jenisLuaran || detailItem?.jenis || '-'}
                                        </span>
                                    </div>
                                </div>
                                <div>
                                    <span className="text-slate-500 font-medium">Status Validasi:</span>
                                    <div className="mt-0.5">
                                        <Badge status={detailItem?.status || 'pending'} />
                                    </div>
                                </div>
                                <div>
                                    <span className="text-slate-500 font-medium">Tingkat Prestasi:</span>
                                    <div className="font-semibold text-slate-700 mt-0.5">{detailItem?.tingkat || '-'}</div>
                                </div>
                                <div>
                                    <span className="text-slate-500 font-medium">Tahun Perolehan:</span>
                                    <div className="font-semibold text-slate-700 mt-0.5">{detailItem?.tahun ?? '-'}</div>
                                </div>
                            </div>

                            {detailItem?.deskripsi && (
                                <div>
                                    <span className="text-slate-500 font-medium">Deskripsi / Keterangan:</span>
                                    <p className="mt-1 rounded-xl bg-slate-50 p-3 text-slate-700 leading-relaxed border border-slate-200/60">
                                        {detailItem.deskripsi}
                                    </p>
                                </div>
                            )}

                            {/* Dokumen Bukti Pendukung */}
                            <div className="pt-2 border-t border-slate-100">
                                <span className="text-slate-500 font-medium">File Dokumen Bukti / Sertifikat:</span>
                                {detailItem?.fileBukti ? (
                                    <div className="mt-2 space-y-2">
                                        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3">
                                            <div className="flex items-center gap-2 truncate">
                                                <i className="bi bi-file-earmark-pdf-fill text-red-600 text-lg" />
                                                <span className="truncate text-xs font-semibold text-slate-800">
                                                    {String(detailItem.fileBukti).split('/').pop()}
                                                </span>
                                            </div>
                                            <a
                                                href={getFileUrl(detailItem.fileBukti)}
                                                target="_blank"
                                                rel="noreferrer"
                                                download
                                                className="inline-flex items-center gap-1 rounded-lg bg-[#2563eb] hover:bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white transition"
                                            >
                                                <i className="bi bi-download" />
                                                <span>Unduh / Buka</span>
                                            </a>
                                        </div>

                                        {/* Image Preview if image */}
                                        {/\.(jpg|jpeg|png|webp)$/i.test(detailItem.fileBukti) && (
                                            <div className="mt-2 max-h-60 overflow-hidden rounded-xl border border-slate-200">
                                                <img
                                                    src={getFileUrl(detailItem.fileBukti)}
                                                    alt="Dokumen Luaran"
                                                    className="w-full object-contain max-h-60"
                                                />
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <p className="text-slate-400 italic mt-1">Tidak ada file dokumen bukti yang diunggah.</p>
                                )}
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-3">
                            <button
                                onClick={() => setDetailItem(null)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                            >
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Ubah Kategori Luaran & Data (Fitur KAK: Mengubah kategori luaran) */}
            {editItem && (
                <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs" onClick={() => setEditItem(null)} />
                    <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl z-10 border border-slate-100">
                        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                            <div className="flex items-center gap-2">
                                <i className="bi bi-pencil-square text-amber-600 text-xl" />
                                <h3 className="text-base font-bold text-slate-800">Ubah Kategori & Data Luaran</h3>
                            </div>
                            <button
                                onClick={() => setEditItem(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <i className="bi bi-x-lg text-base leading-none" />
                            </button>
                        </div>

                        <form onSubmit={submitEdit} className="mt-4 space-y-3.5">
                            <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 border border-slate-200/60">
                                <strong>Mahasiswa:</strong> {editItem?.mahasiswa?.nama || editItem?.nama} ({editItem?.mahasiswa?.nim || editItem?.nim})
                            </div>

                            {/* Pilihan Kategori Luaran (Fitur Inti KAK 8.1.1.d) */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Kategori Luaran (Ubah Kategori Sesuai Klasifikasi LLD)
                                </label>
                                <select
                                    value={editForm.data.jenisLuaran}
                                    onChange={(e) => editForm.setData('jenisLuaran', e.target.value)}
                                    className="w-full rounded-xl border border-amber-300 bg-amber-50/40 px-3 py-2 text-sm font-semibold text-slate-800 outline-none focus:border-amber-500"
                                    required
                                >
                                    {kategoriList.map((k) => (
                                        <option key={k} value={k}>{k}</option>
                                    ))}
                                </select>
                                <span className="text-[11px] text-slate-400 mt-1 block">
                                    Pilih kategori yang sesuai (misal: Prestasi, Publikasi Ilmiah, Media Massa, Karya Kreatif, dll).
                                </span>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Judul Luaran</label>
                                <input
                                    value={editForm.data.judul}
                                    onChange={(e) => editForm.setData('judul', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tingkat Prestasi</label>
                                    <select
                                        value={editForm.data.tingkat}
                                        onChange={(e) => editForm.setData('tingkat', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                                    >
                                        <option value="">-- Pilih Tingkat Prestasi --</option>
                                        {editForm.data.tingkat && !OPSI_TINGKAT_PRESTASI.includes(editForm.data.tingkat) && (
                                            <option value={editForm.data.tingkat}>{editForm.data.tingkat} (Tersimpan)</option>
                                        )}
                                        {OPSI_TINGKAT_PRESTASI.map((t) => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tahun Perolehan TS</label>
                                    <input
                                        list="daftar-ts-luaran"
                                        value={editForm.data.tahun}
                                        onChange={(e) => editForm.setData('tahun', e.target.value)}
                                        placeholder="Contoh: 2024/2025 Ganjil"
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Deskripsi Tambahan</label>
                                <textarea
                                    value={editForm.data.deskripsi}
                                    onChange={(e) => editForm.setData('deskripsi', e.target.value)}
                                    rows="2"
                                    className="w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setEditItem(null)}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-xl bg-amber-600 hover:bg-amber-700 px-5 py-2 text-xs font-semibold text-white transition cursor-pointer"
                                >
                                    <i className="bi bi-check-lg mr-1" /> Simpan Perubahan Kategori
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
