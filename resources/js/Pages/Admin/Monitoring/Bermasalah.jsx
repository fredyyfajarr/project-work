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

export default function Bermasalah({ data = {} }) {
    const paginator = data && typeof data === 'object' ? data : {};
    const rows = Array.isArray(paginator.data) ? paginator.data : [];
    return (
        <AdminLayout title="Mahasiswa Bermasalah Akademik">
            <PageHeader
                title="Mahasiswa Bermasalah Akademik"
                subtitle="Monitoring mahasiswa dengan IPK di bawah 2.75."
                actions={[{ label: 'Kembali', href: '/admin/monitoring', variant: 'secondary' }]}
            />
            <div className="rounded-2xl bg-white p-4 shadow-sm">
                <DataTable
                    searchable={false}
                    paginate={false}
                    data={rows}
                    emptyTitle="Tidak ada mahasiswa bermasalah akademik."
                    columns={[
                        { key: 'nim', label: 'NIM', render: (m) => m?.nim || '-' },
                        { key: 'nama', label: 'Nama', render: (m) => <span className="font-semibold">{m?.nama || '-'}</span> },
                        { key: 'jurusan', label: 'Jurusan', render: (m) => m?.jurusan || '-' },
                        { label: 'Semester', sortValue: (m) => latestAkademik(m)?.semester ?? null, render: (m) => latestAkademik(m)?.semester ?? '-' },
                        {
                            label: 'IPK',
                            sortValue: (m) => latestAkademik(m)?.ipk ?? null,
                            render: (m) => <span className="font-semibold text-red-600">{latestAkademik(m)?.ipk ?? '-'}</span>,
                        },
                        {
                            label: 'Status',
                            sortValue: (m) => {
                                const ipk = Number(latestAkademik(m)?.ipk ?? NaN);
                                return !Number.isNaN(ipk) && ipk < 2.0 ? 'Kritis' : 'Perlu Pendampingan';
                            },
                            render: (m) => {
                                const ipk = Number(latestAkademik(m)?.ipk ?? NaN);
                                return !Number.isNaN(ipk) && ipk < 2.0 ? (
                                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">Kritis</span>
                                ) : (
                                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-xs font-bold text-yellow-700">Perlu Pendampingan</span>
                                );
                            },
                        },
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
