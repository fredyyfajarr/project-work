import { Link } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Pagination from '../../../Components/Pagination';

function latestAkademik(m) {
    const direct = m?.akademik_terbaru || m?.akademikTerbaru || null;
    if (direct && typeof direct === 'object') return direct;
    if (Array.isArray(m?.akademik) && m.akademik.length > 0) return m.akademik[m.akademik.length - 1];
    if (m?.akademik && typeof m.akademik === 'object') return m.akademik;
    return {};
}

export default function Terlambat({ data = {} }) {
    const paginator = data && typeof data === 'object' ? data : {};
    const rows = Array.isArray(paginator.data) ? paginator.data : [];
    return (
        <AdminLayout title="Mahasiswa Terlambat">
            <PageHeader
                title="Mahasiswa Terlambat"
                subtitle="Semester >= 8 dan belum lulus."
                actions={[{ label: 'Kembali', href: '/admin/monitoring', variant: 'secondary' }]}
            />
            <div className="rounded-2xl bg-white p-4 shadow-sm">
                <DataTable
                    searchable={false}
                    paginate={false}
                    data={rows}
                    emptyTitle="Tidak ada data."
                    columns={[
                        { key: 'nim', label: 'NIM', render: (m) => m?.nim || '-' },
                        { key: 'nama', label: 'Nama', render: (m) => <span className="font-semibold">{m?.nama || '-'}</span> },
                        { key: 'jurusan', label: 'Jurusan', render: (m) => m?.jurusan || '-' },
                        { label: 'Semester', sortValue: (m) => latestAkademik(m)?.semester ?? null, render: (m) => latestAkademik(m)?.semester ?? '-' },
                        { label: 'IPK', sortValue: (m) => latestAkademik(m)?.ipk ?? null, render: (m) => <span className="font-semibold">{latestAkademik(m)?.ipk ?? '-'}</span> },
                        {
                            label: 'Aksi',
                            render: (m) => (
                                <div className="flex items-center gap-1">
                                    <Link
                                        href={`/admin/monitoring/${m?.idMahasiswa ?? ''}`}
                                        title="Lihat Detail Monitoring"
                                        className="rounded-lg p-1.5 text-[#2563eb] hover:bg-blue-50 hover:text-blue-700 transition"
                                    >
                                        <i className="bi bi-eye text-base leading-none" />
                                    </Link>
                                </div>
                            ),
                        },
                    ]}
                />
                <Pagination paginator={paginator} />
            </div>
        </AdminLayout>
    );
}
