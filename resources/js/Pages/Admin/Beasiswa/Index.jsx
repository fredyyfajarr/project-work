import { useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import Modal from '../../../Components/Modal';
import MahasiswaSelect from '../../../Components/MahasiswaSelect';
import { confirmAction } from '../../../lib/confirm';
import { ANGKATAN_UNPAM } from '../../../lib/indonesiaCities';

export default function Index({ data, mahasiswaOptions = [], stats = {}, filters = {} }) {
    const { auth } = usePage().props;
    const user = auth?.user || {};
    const allRows = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);

    const [filterStatus, setFilterStatus] = useState(filters.status || '');
    const [filterJenis, setFilterJenis] = useState(filters.jenis || '');
    const [search, setSearch] = useState(filters.search || '');

    // Modals
    const [verifyModal, setVerifyModal] = useState({ open: false, item: null, status: 'Disetujui', catatan: '' });
    const [createModal, setCreateModal] = useState({
        open: false,
        idMahasiswa: '',
        jenisBeasiswa: 'Beasiswa Sasmita Jaya Group',
        status: 'Disetujui',
        namaBank: 'Dalam Pendataan',
        noRekening: '-',
        atasNama: '',
        periode: 'Tahun 2024/2025',
        catatan: '',
        nomorSkRektor: '',
        fileSkRektor: null,
    });
    const [editModal, setEditModal] = useState({
        open: false,
        item: null,
        jenisBeasiswa: '',
        status: 'Disetujui',
        namaBank: '',
        noRekening: '',
        atasNama: '',
        periode: '',
        catatan: '',
        nomorSkRektor: '',
        fileSkRektor: null,
        hapusFileSkRektor: false,
    });

    // Filter instan di memori (0ms, tanpa reload halaman)
    const filteredRows = useMemo(() => {
        return allRows.filter((it) => {
            if (filterStatus && it?.status !== filterStatus) return false;
            if (filterJenis && it?.jenisBeasiswa !== filterJenis) return false;
            if (search.trim()) {
                const needle = search.trim().toLowerCase();
                const nama = String(it?.mahasiswa?.nama || '').toLowerCase();
                const nim = String(it?.mahasiswa?.nim || '').toLowerCase();
                const jur = String(it?.mahasiswa?.jurusan || '').toLowerCase();
                const jenis = String(it?.jenisBeasiswa || '').toLowerCase();
                const rek = String(it?.noRekening || '').toLowerCase();
                const bank = String(it?.namaBank || '').toLowerCase();
                const an = String(it?.atasNama || '').toLowerCase();
                const nik = String(it?.nikKtp || it?.mahasiswa?.nik || '').toLowerCase();
                const sk = String(it?.nomorSkRektor || '').toLowerCase();
                if (!nama.includes(needle) && !nim.includes(needle) && !jur.includes(needle) && !jenis.includes(needle) && !rek.includes(needle) && !bank.includes(needle) && !an.includes(needle) && !nik.includes(needle) && !sk.includes(needle)) {
                    return false;
                }
            }
            return true;
        });
    }, [allRows, search, filterStatus, filterJenis]);

    const handleFilter = (e) => {
        e.preventDefault();
    };

    const handleVerifySubmit = (e) => {
        e.preventDefault();
        if (!verifyModal.item) return;
        router.post(`/admin/beasiswa/verifikasi/${verifyModal.item.idBeasiswa}`, {
            status: verifyModal.status,
            catatan: verifyModal.catatan,
        }, {
            onSuccess: () => setVerifyModal({ open: false, item: null, status: 'Disetujui', catatan: '' }),
        });
    };

    const handleCreateSubmit = (e) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('idMahasiswa', createModal.idMahasiswa);
        formData.append('jenisBeasiswa', createModal.jenisBeasiswa);
        formData.append('status', createModal.status);
        formData.append('namaBank', createModal.namaBank);
        formData.append('noRekening', createModal.noRekening);
        formData.append('atasNama', createModal.atasNama);
        formData.append('periode', createModal.periode);
        formData.append('catatan', createModal.catatan || '');
        if (createModal.nomorSkRektor) formData.append('nomorSkRektor', createModal.nomorSkRektor);
        if (createModal.fileSkRektor) formData.append('fileSkRektor', createModal.fileSkRektor);

        router.post('/admin/beasiswa', formData, {
            forceFormData: true,
            onSuccess: () => setCreateModal({
                open: false,
                idMahasiswa: '',
                jenisBeasiswa: 'Beasiswa Sasmita Jaya Group',
                status: 'Disetujui',
                namaBank: 'Dalam Pendataan',
                noRekening: '-',
                atasNama: '',
                periode: 'Tahun 2024/2025',
                catatan: '',
                nomorSkRektor: '',
                fileSkRektor: null,
            }),
        });
    };

    const handleEditSubmit = (e) => {
        e.preventDefault();
        if (!editModal.item) return;
        const formData = new FormData();
        formData.append('_method', 'PUT');
        formData.append('jenisBeasiswa', editModal.jenisBeasiswa);
        formData.append('status', editModal.status);
        formData.append('namaBank', editModal.namaBank);
        formData.append('noRekening', editModal.noRekening);
        formData.append('atasNama', editModal.atasNama);
        formData.append('periode', editModal.periode);
        formData.append('catatan', editModal.catatan || '');
        formData.append('nomorSkRektor', editModal.nomorSkRektor || '');
        if (editModal.fileSkRektor) formData.append('fileSkRektor', editModal.fileSkRektor);
        if (editModal.hapusFileSkRektor) formData.append('hapusFileSkRektor', '1');

        router.post(`/admin/beasiswa/${editModal.item.idBeasiswa}`, formData, {
            forceFormData: true,
            onSuccess: () => setEditModal({
                open: false,
                item: null,
                jenisBeasiswa: '',
                status: 'Disetujui',
                namaBank: '',
                noRekening: '',
                atasNama: '',
                periode: '',
                catatan: '',
                nomorSkRektor: '',
                fileSkRektor: null,
                hapusFileSkRektor: false,
            }),
        });
    };

    const handleSyncMaster = () => {
        confirmAction({
            title: 'Sinkronisasi Master Data Beasiswa',
            message: 'Sistem akan memeriksa seluruh mahasiswa yang memiliki status Beasiswa di master data dan menyelaraskannya ke tabel kelola beasiswa. Lanjutkan?',
            confirmText: 'Mulai Sinkronisasi',
            type: 'info',
            onConfirm: () => router.post('/admin/beasiswa/sync-master'),
        });
    };

    const handleDelete = (it) => {
        confirmAction({
            title: 'Batalkan / Hapus Beasiswa',
            message: `Apakah Anda yakin ingin membatalkan beasiswa untuk "${it.mahasiswa?.nama}"? Status jalur masuk mahasiswa akan dikembalikan ke Non Beasiswa.`,
            confirmText: 'Ya, Batalkan Beasiswa',
            type: 'danger',
            onConfirm: () => router.delete(`/admin/beasiswa/${it.idBeasiswa}`),
        });
    };

    const startEdit = (it) => {
        setEditModal({
            open: true,
            item: it,
            jenisBeasiswa: it.jenisBeasiswa || 'Beasiswa Sasmita Jaya Group',
            status: it.status || 'Disetujui',
            namaBank: it.namaBank || 'Dalam Pendataan',
            noRekening: it.noRekening || '-',
            atasNama: it.atasNama || it.mahasiswa?.nama || '',
            periode: it.periode || 'Tahun 2024/2025',
            catatan: it.catatan || '',
            nomorSkRektor: it.nomorSkRektor || '',
            fileSkRektor: null,
            hapusFileSkRektor: false,
        });
    };

    const columns = [
        {
            key: 'mahasiswa.nama',
            label: 'Mahasiswa',
            render: (it) => (
                <div>
                    <div className="font-semibold text-slate-800">{it.mahasiswa?.nama || '-'}</div>
                    <div className="text-xs text-slate-500">NIM: {it.mahasiswa?.nim || '-'} • {it.mahasiswa?.jurusan || '-'}</div>
                    <div className="mt-0.5 text-xs text-blue-600 font-medium">{it.mahasiswa?.disabilitas || '-'}</div>
                </div>
            ),
        },
        {
            key: 'jenisBeasiswa',
            label: 'Program Beasiswa',
            render: (it) => (
                <div>
                    <span className="inline-flex items-center gap-1 font-bold text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
                        <i className="bi bi-award-fill text-[11px] text-emerald-600" />
                        {it.jenisBeasiswa || 'Beasiswa Disabilitas'}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-1">Periode: {it.periode || 'Aktif'}</div>
                    {it.nomorSkRektor && (
                        <div className="text-[11px] font-semibold text-purple-700 mt-1 flex items-center gap-1">
                            <i className="bi bi-file-earmark-text text-[11px]" />
                            <span>SK: {it.nomorSkRektor}</span>
                        </div>
                    )}
                </div>
            ),
        },
        {
            key: 'namaBank',
            label: 'Informasi Rekening',
            render: (it) => (
                <div>
                    <div className="font-semibold text-slate-800 text-xs">{it.namaBank} — {it.noRekening}</div>
                    <div className="text-xs text-slate-500">a.n. {it.atasNama}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">NIK: {it.nikKtp || it.mahasiswa?.nik || '-'}</div>
                </div>
            ),
        },
        {
            key: 'status',
            label: 'Status & Berkas',
            render: (it) => (
                <div>
                    <Badge status={it.status} />
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {it.fileBukuTabungan && (
                            <a
                                href={`/file/privat/beasiswa/${it.idBeasiswa}/buku_tabungan`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-[#2563eb] hover:bg-blue-100 transition"
                            >
                                <i className="bi bi-file-earmark-pdf" />
                                <span>Buku Tabungan</span>
                            </a>
                        )}
                        {it.fileSkRektor && (
                            <a
                                href={`/file/privat/beasiswa/${it.idBeasiswa}/sk_rektor`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded-md bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700 border border-purple-200/80 hover:bg-purple-100 transition"
                            >
                                <i className="bi bi-file-earmark-ruled" />
                                <span>SK Ketentuan Rektor</span>
                            </a>
                        )}
                        {!it.fileBukuTabungan && !it.fileSkRektor && (
                            <span className="text-[11px] text-slate-400">Belum ada berkas SK / Tabungan</span>
                        )}
                    </div>
                    {it.catatan && <p className="mt-1 text-[11px] text-slate-500 max-w-xs">{it.catatan}</p>}
                </div>
            ),
        },
        {
            label: 'Aksi',
            className: 'text-right',
            render: (it) => (
                <div className="flex items-center justify-end gap-1.5">
                    <button
                        onClick={() => setVerifyModal({ open: true, item: it, status: it.status, catatan: it.catatan || '' })}
                        title="Verifikasi Status"
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 hover:bg-blue-100 transition cursor-pointer"
                    >
                        <i className="bi bi-shield-check" />
                        <span className="hidden sm:inline">Verifikasi</span>
                    </button>
                    <button
                        onClick={() => startEdit(it)}
                        title="Edit Data Beasiswa"
                        className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition cursor-pointer"
                    >
                        <i className="bi bi-pencil-square text-sm" />
                    </button>
                    <button
                        onClick={() => handleDelete(it)}
                        title="Batalkan Beasiswa"
                        className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700 transition cursor-pointer"
                    >
                        <i className="bi bi-trash text-sm" />
                    </button>
                </div>
            ),
        },
    ];

    return (
        <AdminLayout title="Kelola & Monitoring Beasiswa">
            {/* Header Actions */}
            <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-800">Kelola & Monitoring Beasiswa Mahasiswa</h2>
                    <p className="text-xs text-slate-500">Kelola penetapan beasiswa, sinkronisasi data master, serta verifikasi rekening pencairan.</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/admin/laporan-pencairan-uang"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition shadow-2xs"
                    >
                        <i className="bi bi-cash-stack text-sm" />
                        <span>Laporan Pencairan Uang</span>
                    </Link>
                    <button
                        onClick={handleSyncMaster}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer shadow-2xs"
                        title="Sinkronkan data mahasiswa yang memiliki status beasiswa dari database master"
                    >
                        <i className="bi bi-arrow-repeat text-sm" />
                        <span>Sinkron Master Data</span>
                    </button>
                    <button
                        onClick={() => setCreateModal({ ...createModal, open: true })}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 transition cursor-pointer shadow-sm"
                    >
                        <i className="bi bi-plus-lg text-sm" />
                        <span>+ Tetapkan Penerima</span>
                    </button>
                </div>
            </div>

            {/* Kartu Statistik */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-6">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500">Total Penerima Beasiswa</div>
                    <div className="mt-1 text-2xl font-bold text-slate-800">{stats.total || 0}</div>
                    <span className="text-[11px] text-slate-400">Tersinkron Database</span>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-emerald-600">Disetujui / Aktif</div>
                    <div className="mt-1 text-2xl font-bold text-emerald-600">{stats.disetujui || 0}</div>
                    <span className="text-[11px] text-emerald-600">Penerima Resmi</span>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-amber-600">Menunggu Verifikasi</div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">{stats.menunggu || 0}</div>
                    <span className="text-[11px] text-amber-600">Pengajuan Rekening</span>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-rose-600">Ditolak / Nonaktif</div>
                    <div className="mt-1 text-2xl font-bold text-rose-600">{stats.ditolak || 0}</div>
                    <span className="text-[11px] text-rose-500">Perlu Penyesuaian</span>
                </div>
            </div>

            {/* Filter & Table */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
                    <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-2.5">
                        <div className="relative">
                            <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Cari nama, NIM, jurusan, program..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="rounded-xl border border-slate-200 py-2 pl-8 pr-7 text-xs outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15 w-60"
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
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2563eb]"
                        >
                            <option value="">Semua Status</option>
                            <option value="Disetujui">Disetujui</option>
                            <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                            <option value="Ditolak">Ditolak</option>
                        </select>
                        {(search || filterStatus || filterJenis) && (
                            <button
                                type="button"
                                onClick={() => { setSearch(''); setFilterStatus(''); setFilterJenis(''); }}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <i className="bi bi-arrow-counterclockwise mr-1" />Reset
                            </button>
                        )}
                    </form>

                    <a
                        href={`/admin/beasiswa/export${filterStatus ? `?status=${filterStatus}` : ''}`}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
                    >
                        <i className="bi bi-file-earmark-excel text-emerald-600 text-sm" />
                        <span>Export Excel (CSV)</span>
                    </a>
                </div>

                <DataTable
                    columns={columns}
                    data={filteredRows}
                    paginate={true}
                    perPage={10}
                    searchable={false}
                    emptyTitle="Tidak ada data beasiswa"
                    emptyDescription="Belum ada data penerima beasiswa atau rekening yang sesuai."
                />
            </div>

            {/* Modal Tambah / Tetapkan Penerima Beasiswa */}
            {createModal.open && (
                <Modal open={createModal.open} onClose={() => setCreateModal({ ...createModal, open: false })} title="Tetapkan Penerima Beasiswa Baru">
                    <form onSubmit={handleCreateSubmit} className="space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-slate-700 block mb-1.5">
                                Pilih Mahasiswa * <span className="text-[11px] font-normal text-slate-400">(Live Search Nama / NIM)</span>
                            </label>
                            <MahasiswaSelect
                                options={mahasiswaOptions}
                                value={createModal.idMahasiswa}
                                onChange={(val, selectedM) => {
                                    setCreateModal({
                                        ...createModal,
                                        idMahasiswa: val,
                                        atasNama: selectedM ? selectedM.nama : createModal.atasNama,
                                    });
                                }}
                                placeholder="Ketik nama atau NIM mahasiswa..."
                                showExtra
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Jenis / Program Beasiswa *</label>
                                <select
                                    value={createModal.jenisBeasiswa}
                                    onChange={(e) => setCreateModal({ ...createModal, jenisBeasiswa: e.target.value })}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                >
                                    <option value="Beasiswa Sasmita Jaya Group">Beasiswa Sasmita Jaya Group (Yayasan)</option>
                                    <option value="Beasiswa ADik Kemendiktisaintek">Beasiswa ADik Kemendiktisaintek</option>
                                    <option value="Beasiswa Difabel Prestasi UNPAM">Beasiswa Difabel Prestasi UNPAM</option>
                                    <option value="Beasiswa Mitra Inklusif">Beasiswa Mitra Inklusif</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Status Penetapan *</label>
                                <select
                                    value={createModal.status}
                                    onChange={(e) => setCreateModal({ ...createModal, status: e.target.value })}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                >
                                    <option value="Disetujui">Disetujui (Penerima Aktif)</option>
                                    <option value="Menunggu Verifikasi">Menunggu Verifikasi Rekening</option>
                                    <option value="Ditolak">Ditolak</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Nama Bank</label>
                                <input
                                    type="text"
                                    value={createModal.namaBank}
                                    onChange={(e) => setCreateModal({ ...createModal, namaBank: e.target.value })}
                                    placeholder="Contoh: Bank DKI / Mandiri"
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Nomor Rekening</label>
                                <input
                                    type="text"
                                    value={createModal.noRekening}
                                    onChange={(e) => setCreateModal({ ...createModal, noRekening: e.target.value })}
                                    placeholder="Contoh: 1234567890 atau -"
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Atas Nama Rekening</label>
                                <input
                                    type="text"
                                    value={createModal.atasNama}
                                    onChange={(e) => setCreateModal({ ...createModal, atasNama: e.target.value })}
                                    placeholder="Nama pemilik rekening"
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Periode (TS)</label>
                                <input
                                    type="text"
                                    list="daftar-ts-beasiswa"
                                    value={createModal.periode}
                                    onChange={(e) => setCreateModal({ ...createModal, periode: e.target.value })}
                                    placeholder="Contoh: 2024/2025 Ganjil"
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                                <datalist id="daftar-ts-beasiswa">
                                    {ANGKATAN_UNPAM.map((ts) => (
                                        <option key={ts} value={ts} />
                                    ))}
                                </datalist>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Nomor SK Ketentuan Rektor</label>
                                <input
                                    type="text"
                                    value={createModal.nomorSkRektor}
                                    onChange={(e) => setCreateModal({ ...createModal, nomorSkRektor: e.target.value })}
                                    placeholder="Contoh: 123/SK/REK/UNPAM/2025"
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700">Unggah Berkas SK Ketentuan Penerima Beasiswa (PDF)</label>
                            <input
                                type="file"
                                accept=".pdf"
                                onChange={(e) => setCreateModal({ ...createModal, fileSkRektor: e.target.files[0] || null })}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 p-2 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                            />
                            <p className="mt-1 text-[11px] text-slate-400">Format PDF (Maks. 5MB). Lampiran resmi surat ketentuan dari Rektor.</p>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700">Catatan Administratif (Opsional)</label>
                            <textarea
                                value={createModal.catatan}
                                onChange={(e) => setCreateModal({ ...createModal, catatan: e.target.value })}
                                placeholder="Catatan penetapan SK Beasiswa / Surat Rekomendasi..."
                                rows="2"
                                className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setCreateModal({ ...createModal, open: false })}
                                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="rounded-xl bg-[#2563eb] px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                            >
                                Simpan Penetapan
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Modal Edit / Sesuaikan Beasiswa */}
            {editModal.open && (
                <Modal open={editModal.open} onClose={() => setEditModal({ ...editModal, open: false })} title="Edit / Sesuaikan Data Beasiswa">
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
                            <div className="font-bold text-slate-800">{editModal.item?.mahasiswa?.nama} ({editModal.item?.mahasiswa?.nim})</div>
                            <div className="text-slate-500 mt-0.5">{editModal.item?.mahasiswa?.jurusan} • Disabilitas: {editModal.item?.mahasiswa?.disabilitas}</div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Jenis / Program Beasiswa *</label>
                                <select
                                    value={editModal.jenisBeasiswa}
                                    onChange={(e) => setEditModal({ ...editModal, jenisBeasiswa: e.target.value })}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                >
                                    <option value="Beasiswa Sasmita Jaya Group">Beasiswa Sasmita Jaya Group (Yayasan)</option>
                                    <option value="Beasiswa ADik Kemendiktisaintek">Beasiswa ADik Kemendiktisaintek</option>
                                    <option value="Beasiswa Difabel Prestasi UNPAM">Beasiswa Difabel Prestasi UNPAM</option>
                                    <option value="Beasiswa Mitra Inklusif">Beasiswa Mitra Inklusif</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Status Penetapan *</label>
                                <select
                                    value={editModal.status}
                                    onChange={(e) => setEditModal({ ...editModal, status: e.target.value })}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                >
                                    <option value="Disetujui">Disetujui (Penerima Aktif)</option>
                                    <option value="Menunggu Verifikasi">Menunggu Verifikasi Rekening</option>
                                    <option value="Ditolak">Ditolak</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Nama Bank</label>
                                <input
                                    type="text"
                                    value={editModal.namaBank}
                                    onChange={(e) => setEditModal({ ...editModal, namaBank: e.target.value })}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Nomor Rekening</label>
                                <input
                                    type="text"
                                    value={editModal.noRekening}
                                    onChange={(e) => setEditModal({ ...editModal, noRekening: e.target.value })}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Atas Nama Rekening</label>
                                <input
                                    type="text"
                                    value={editModal.atasNama}
                                    onChange={(e) => setEditModal({ ...editModal, atasNama: e.target.value })}
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Periode (TS)</label>
                                <input
                                    type="text"
                                    list="daftar-ts-beasiswa"
                                    value={editModal.periode}
                                    onChange={(e) => setEditModal({ ...editModal, periode: e.target.value })}
                                    placeholder="Contoh: 2024/2025 Ganjil"
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-semibold text-slate-700">Nomor SK Ketentuan Rektor</label>
                                <input
                                    type="text"
                                    value={editModal.nomorSkRektor}
                                    onChange={(e) => setEditModal({ ...editModal, nomorSkRektor: e.target.value })}
                                    placeholder="Contoh: 123/SK/REK/UNPAM/2025"
                                    className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700">Berkas SK Ketentuan Penerima Beasiswa (PDF)</label>
                            {editModal.item?.fileSkRektor && !editModal.hapusFileSkRektor && (
                                <div className="mt-1.5 mb-2 flex items-center justify-between rounded-xl bg-purple-50 border border-purple-200/80 px-3 py-2 text-xs">
                                    <a
                                        href={`/file/privat/beasiswa/${editModal.item.idBeasiswa}/sk_rektor`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="font-semibold text-purple-700 hover:underline flex items-center gap-1.5"
                                    >
                                        <i className="bi bi-file-earmark-pdf-fill" />
                                        <span>Lihat Berkas SK Saat Ini</span>
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => setEditModal({ ...editModal, hapusFileSkRektor: true })}
                                        className="text-rose-600 hover:underline font-semibold text-[11px] cursor-pointer"
                                    >
                                        Hapus Berkas
                                    </button>
                                </div>
                            )}
                            {editModal.hapusFileSkRektor && (
                                <div className="mt-1.5 mb-2 flex items-center justify-between rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                                    <span>Berkas SK lama akan dihapus saat disimpan.</span>
                                    <button
                                        type="button"
                                        onClick={() => setEditModal({ ...editModal, hapusFileSkRektor: false })}
                                        className="font-semibold underline cursor-pointer"
                                    >
                                        Batal Hapus
                                    </button>
                                </div>
                            )}
                            <input
                                type="file"
                                accept=".pdf"
                                onChange={(e) => setEditModal({ ...editModal, fileSkRektor: e.target.files[0] || null, hapusFileSkRektor: false })}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 p-2 text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-blue-700 hover:file:bg-blue-100"
                            />
                            <p className="mt-1 text-[11px] text-slate-400">Unggah PDF baru jika ingin mengganti surat ketentuan dari Rektor.</p>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700">Catatan Administratif</label>
                            <textarea
                                value={editModal.catatan}
                                onChange={(e) => setEditModal({ ...editModal, catatan: e.target.value })}
                                rows="2"
                                className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setEditModal({ ...editModal, open: false })}
                                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="rounded-xl bg-[#2563eb] px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                            >
                                Simpan Perubahan
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Modal Verifikasi */}
            {verifyModal.open && (
                <Modal open={verifyModal.open} onClose={() => setVerifyModal({ open: false, item: null, status: 'Disetujui', catatan: '' })} title="Verifikasi Data Beasiswa">
                    <form onSubmit={handleVerifySubmit} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3.5 text-xs">
                            <div className="font-bold text-slate-800">{verifyModal.item?.mahasiswa?.nama} ({verifyModal.item?.mahasiswa?.nim})</div>
                            <div className="text-slate-500 mt-0.5">{verifyModal.item?.namaBank} — {verifyModal.item?.noRekening} (a.n. {verifyModal.item?.atasNama})</div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700">Status Verifikasi</label>
                            <select
                                value={verifyModal.status}
                                onChange={(e) => setVerifyModal({ ...verifyModal, status: e.target.value })}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                            >
                                <option value="Disetujui">Disetujui (Data Rekening Valid)</option>
                                <option value="Menunggu Verifikasi">Menunggu Verifikasi</option>
                                <option value="Ditolak">Ditolak (Data Tidak Sesuai)</option>
                            </select>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700">Catatan untuk Mahasiswa (Opsional)</label>
                            <textarea
                                value={verifyModal.catatan}
                                onChange={(e) => setVerifyModal({ ...verifyModal, catatan: e.target.value })}
                                placeholder="Contoh: Nomor rekening berhasil diverifikasi atau mohon unggah ulang buku tabungan yang lebih jelas."
                                rows="3"
                                className="mt-1.5 w-full rounded-xl border border-slate-200 p-2.5 text-xs outline-none focus:border-[#2563eb]"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setVerifyModal({ open: false, item: null, status: 'Disetujui', catatan: '' })}
                                className="rounded-xl px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                className="rounded-xl bg-[#2563eb] px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                            >
                                Simpan Status
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </AdminLayout>
    );
}