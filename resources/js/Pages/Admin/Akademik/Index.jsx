import { useMemo, useState } from 'react';
import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import { route } from '../../../lib/route';

function latestAkademik(m) {
    const direct = m?.akademik_terbaru || m?.akademikTerbaru || null;
    if (direct && typeof direct === 'object') return direct;
    return {};
}

export default function Index({ mahasiswa = [], filters = {} }) {
    const allRows = Array.isArray(mahasiswa?.data) ? mahasiswa.data : (Array.isArray(mahasiswa) ? mahasiswa : []);
    const [search, setSearch] = useState(filters?.search || '');
    const [showImportModal, setShowImportModal] = useState(false);
    const importForm = useForm({ file: null });

    // Filter instan di memori (0ms, tanpa refresh halaman)
    const filteredRows = useMemo(() => {
        if (!search.trim()) return allRows;
        const needle = search.trim().toLowerCase();
        return allRows.filter((m) => {
            const nama = String(m?.nama || '').toLowerCase();
            const nim = String(m?.nim || '').toLowerCase();
            const jur = String(m?.jurusan || '').toLowerCase();
            return nama.includes(needle) || nim.includes(needle) || jur.includes(needle);
        });
    }, [allRows, search]);

    const handleImportSubmit = (e) => {
        e.preventDefault();
        importForm.post(route('admin.akademik.preview'), {
            forceFormData: true,
            onSuccess: () => setShowImportModal(false),
        });
    };

    return (
        <AdminLayout title="Kelola Akademik">
            <PageHeader
                title="Kelola Akademik"
                subtitle="Kelola data IPS/IPK mahasiswa per semester."
                actions={[
                    {
                        label: 'Download Template',
                        href: '/admin/akademik/template',
                        icon: 'bi-download',
                        variant: 'secondary',
                        download: 'Template_Import_Akademik_LLD_UNPAM.xlsx',
                        external: true,
                    },
                    { label: 'Import Excel', icon: 'bi-upload', variant: 'success', onClick: () => setShowImportModal(true) },
                ]}
            />

            <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="relative flex-1">
                        <i className="bi bi-search absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Live search nama / NIM..."
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-9 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                title="Hapus teks"
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <i className="bi bi-x-circle-fill text-sm" />
                            </button>
                        )}
                    </div>
                    <span className="text-xs text-emerald-600 font-semibold whitespace-nowrap hidden sm:inline">
                        {filteredRows.length} Mahasiswa
                    </span>
                </div>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <DataTable
                    searchable={false}
                    paginate={true}
                    perPage={15}
                    data={filteredRows}
                    emptyTitle="Data akademik tidak ditemukan"
                    emptyDescription="Tidak ada data mahasiswa atau KHS yang cocok dengan pencarian Anda."
                    columns={[
                        { key: 'nim', label: 'NIM' },
                        { key: 'nama', label: 'Nama' },
                        { key: 'jurusan', label: 'Jurusan', render: (r) => r?.jurusan || '-' },
                        { label: 'Semester Terakhir', sortValue: (r) => latestAkademik(r)?.semester ?? null, render: (r) => latestAkademik(r)?.semester ?? '-' },
                        { label: 'IPK Terakhir', sortValue: (r) => latestAkademik(r)?.ipk ?? null, render: (r) => latestAkademik(r)?.ipk ?? '-' },
                        { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || '-'} /> },
                        {
                            label: 'Aksi',
                            render: (m) => (
                                <div className="flex items-center gap-1">
                                    <Link
                                        href={`/admin/mahasiswa/${m?.idMahasiswa}`}
                                        title="Lihat Detail Mahasiswa"
                                        className="rounded-lg p-1.5 text-[#2563eb] hover:bg-blue-50 hover:text-blue-700 transition"
                                    >
                                        <i className="bi bi-eye text-base leading-none" />
                                    </Link>
                                    <Link
                                        href={route('akademik.show', m?.idMahasiswa)}
                                        title="Kelola Nilai & Riwayat"
                                        className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition"
                                    >
                                        <i className="bi bi-pencil-square text-base leading-none" />
                                    </Link>
                                </div>
                            ),
                        },
                    ]}
                />
            </div>

            {/* Modal Import Excel */}
            {showImportModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <h4 className="font-bold text-slate-800">Import Data Akademik</h4>
                            <button
                                type="button"
                                onClick={() => setShowImportModal(false)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                            >
                                <i className="bi bi-x-lg text-lg" />
                            </button>
                        </div>
                        <form onSubmit={handleImportSubmit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">
                                    Upload File Excel (.xlsx / .xls)
                                </label>
                                <input
                                    type="file"
                                    accept=".xlsx,.xls"
                                    onChange={(e) => importForm.setData('file', e.target.files[0])}
                                    required
                                    className="w-full rounded-xl border border-slate-200 p-2 text-sm outline-none focus:border-[#2563eb]"
                                />
                                {importForm.errors.file && (
                                    <p className="mt-1 text-xs text-rose-500 font-semibold">{importForm.errors.file}</p>
                                )}
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowImportModal(false)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={importForm.processing}
                                    className="rounded-xl bg-[#2563eb] px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                                >
                                    {importForm.processing ? 'Mengunggah...' : 'Unggah & Pratinjau'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
