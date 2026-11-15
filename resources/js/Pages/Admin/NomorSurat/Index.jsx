import { useMemo, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import { route } from '../../../lib/route';

export default function Index({ data = [], filters = {} }) {
    const allRows = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
    const [search, setSearch] = useState(filters?.search || '');

    const filteredRows = useMemo(() => {
        if (!search.trim()) return allRows;
        const needle = search.trim().toLowerCase();
        return allRows.filter((r) => {
            const no = (r?.nomorSurat || '').toLowerCase();
            const jenis = (r?.jenisSurat || '').toLowerCase();
            const perihal = (r?.perihal || '').toLowerCase();
            const tgl = (r?.tanggalSurat || '').toLowerCase();
            const ket = (r?.keterangan || '').toLowerCase();
            return no.includes(needle) || jenis.includes(needle) || perihal.includes(needle) || tgl.includes(needle) || ket.includes(needle);
        });
    }, [allRows, search]);

    return (
        <AdminLayout title="Nomor Surat">
            <PageHeader
                title="Nomor Surat"
                subtitle="Kelola penomoran surat resmi LLD."
                actions={[{ label: '+ Tambah Nomor', href: route('nomor-surat.create') }]}
            />

            {/* Live Search Bar */}
            <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <div className="relative max-w-md">
                    <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Live search nomor surat / perihal / jenis..."
                        className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-8 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                    />
                    {search && (
                        <button
                            type="button"
                            onClick={() => setSearch('')}
                            title="Hapus pencarian"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                        >
                            <i className="bi bi-x-circle-fill text-sm" />
                        </button>
                    )}
                </div>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <DataTable
                    searchable={false}
                    paginate={true}
                    perPage={15}
                    data={filteredRows}
                    columns={[
                        { key: 'nomorSurat', label: 'Nomor Surat', render: (r) => r?.nomorSurat || '-' },
                        { key: 'jenisSurat', label: 'Jenis', render: (r) => r?.jenisSurat || '-' },
                        { key: 'perihal', label: 'Perihal' },
                        { key: 'tanggalSurat', label: 'Tanggal', render: (r) => r?.tanggalSurat || '-' },
                        { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || 'draft'} /> },
                        { key: 'keterangan', label: 'Keterangan', render: (r) => r?.keterangan || '-' },
                    ]}
                    emptyTitle="Belum ada nomor surat"
                />
            </div>
        </AdminLayout>
    );
}
