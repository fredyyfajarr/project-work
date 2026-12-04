import { useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import { route } from '../../../lib/route';
import { confirmAction } from '../../../lib/confirm';

export default function Index({ data = [], syncInfo = {}, totalMahasiswa = 0, akunMahasiswa = 0, akunMhsAktif = 0, akunAlumni = 0, filters = {} }) {
    const { pendingResetCount = 0 } = usePage().props;
    const allRows = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);

    const [search, setSearch] = useState(filters?.search || '');
    const [role, setRole] = useState(filters?.role || '');

    const filteredRows = useMemo(() => {
        return allRows.filter((r) => {
            const needle = search.trim().toLowerCase();
            if (needle) {
                const u = (r?.username || '').toLowerCase();
                const mNama = (r?.mahasiswa?.nama || r?.nama || '').toLowerCase();
                const mNim = (r?.mahasiswa?.nim || '').toLowerCase();
                const e = (r?.email || r?.mahasiswa?.email || '').toLowerCase();
                if (!u.includes(needle) && !mNama.includes(needle) && !mNim.includes(needle) && !e.includes(needle)) {
                    return false;
                }
            }
            if (role && r?.role !== role) return false;
            return true;
        });
    }, [allRows, search, role]);

    const handleReset = () => {
        setSearch('');
        setRole('');
    };

    const hapus = (id) => {
        confirmAction({
            title: 'Hapus User',
            message: 'Apakah Anda yakin ingin menghapus user ini? Akun ini tidak akan dapat login lagi ke sistem.',
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(route('user.destroy', id)),
        });
    };

    const reset = (id) => {
        confirmAction({
            title: 'Reset Password User',
            message: 'Reset password user ini ke default? Mahasiswa akan kembali ke lld#6digitakhirNIM dan staff ke password default.',
            confirmText: 'Ya, Reset Password',
            type: 'warning',
            onConfirm: () => router.post(`/admin/user/${id}/reset`),
        });
    };

    const sync = () => {
        confirmAction({
            title: 'Sinkronisasi Akun Mahasiswa',
            message: 'Sinkronisasi akan membuatkan akun login secara otomatis untuk seluruh mahasiswa yang belum memiliki akun. Lanjutkan?',
            confirmText: 'Mulai Sinkronisasi',
            type: 'info',
            onConfirm: () => router.post('/admin/user/sync-mahasiswa'),
        });
    };

    return (
        <AdminLayout title="Kelola User">
            <PageHeader
                title="Kelola User"
                subtitle="Kelola akun admin, kabid, kepala lembaga, dan mahasiswa."
                actions={[
                    {
                        label: pendingResetCount > 0 ? `Permohonan Reset (${pendingResetCount})` : 'Permohonan Reset',
                        href: '/admin/permohonan-reset',
                        icon: 'bi-key',
                        variant: pendingResetCount > 0 ? 'warning' : 'secondary',
                    },
                    { label: '+ Tambah User', href: route('user.create') },
                    { label: 'Sinkron Akun Mhs', icon: 'bi-arrow-repeat', variant: 'success', onClick: sync },
                ]}
            />
            <div className="mb-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-slate-100">
                    <h6 className="text-sm text-slate-500">Total Mahasiswa (ber-NIM)</h6>
                    <h3 className="text-2xl font-bold text-slate-800">{totalMahasiswa}</h3>
                    <p className="mt-1 text-[11px] text-slate-400">Database Master Mahasiswa</p>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-slate-100">
                    <h6 className="text-sm text-slate-500">Akun Mahasiswa Terhubung</h6>
                    <h3 className="text-2xl font-bold text-[#2563eb]">{akunMahasiswa}</h3>
                    <p className="mt-1 text-[11px] text-slate-400">{akunMhsAktif} Mahasiswa Aktif + {akunAlumni} Alumni</p>
                </div>
                <div className="rounded-2xl bg-white p-4 text-center shadow-sm border border-slate-100">
                    <h6 className="text-sm text-slate-500">Belum Punya Akun</h6>
                    <h3 className={`text-2xl font-bold ${Number(totalMahasiswa || 0) - Number(akunMahasiswa || 0) > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                        {Math.max(0, Number(totalMahasiswa || 0) - Number(akunMahasiswa || 0))}
                    </h3>
                    <p className="mt-1 text-[11px] text-emerald-600 font-medium">
                        {Number(totalMahasiswa || 0) <= Number(akunMahasiswa || 0) ? (
                            <span className="inline-flex items-center gap-1">
                                <i className="bi bi-check-lg" />
                                <span>100% Seluruh Mahasiswa Berakun</span>
                            </span>
                        ) : 'Perlu Sinkronisasi'}
                    </p>
                </div>
            </div>
            {(syncInfo?.created || syncInfo?.updated || syncInfo?.skipped) && (
                <p className="mb-3 text-xs text-slate-500">
                    Sinkron terakhir — dibuat: {syncInfo.created ?? 0}, diperbarui: {syncInfo.updated ?? 0}, dilewati: {syncInfo.skipped ?? 0}.{' '}
                    <button onClick={sync} className="font-semibold text-[#2563eb] hover:underline cursor-pointer">
                        Jalankan sinkronisasi
                    </button>
                </p>
            )}

            {/* Filter & Live Search Bar */}
            <div className="mb-4 rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <div className="grid gap-2 sm:grid-cols-3">
                    <div className="relative sm:col-span-2">
                        <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Live search username / NIM / nama / email..."
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-8 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                title="Hapus teks"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                <i className="bi bi-x-circle-fill text-sm" />
                            </button>
                        )}
                    </div>
                    <div className="flex gap-2">
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-[#2563eb]"
                        >
                            <option value="">Semua Role</option>
                            <option value="admin">Administrator</option>
                            <option value="ketua">Ketua LLD</option>
                            <option value="staff">Staff Viktor</option>
                            <option value="staff_serang">Staff Serang</option>
                            <option value="mahasiswa">Mahasiswa</option>
                            <option value="alumni">Alumni</option>
                        </select>
                        {(search || role) && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                                title="Reset Filter"
                            >
                                <i className="bi bi-arrow-counterclockwise mr-1" />Reset
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="rounded-2xl bg-white p-4 shadow-sm border border-slate-100">
                <DataTable
                    searchable={false}
                    paginate={true}
                    perPage={15}
                    data={filteredRows}
                    columns={[
                        { key: 'username', label: 'Username / NIM' },
                        { key: 'nama', label: 'Nama', sortValue: (r) => r?.mahasiswa?.nama || r?.nama || '', render: (r) => r?.mahasiswa?.nama || r?.nama || '-' },
                        { key: 'email', label: 'Email', sortValue: (r) => r?.email || r?.mahasiswa?.email || '', render: (r) => r?.email || r?.mahasiswa?.email || <span className="text-slate-400 italic text-xs">-</span> },
                        { key: 'role', label: 'Role', render: (r) => <Badge status={String(r?.role || '-').replace(/_/g, ' ')} /> },
                        { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || 'aktif'} /> },
                        { label: 'Aksi', render: (r) => (
                            <div className="flex items-center gap-1">
                                <Link href={route('user.edit', r?.idUser || r?.id)} title="Edit User" className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition">
                                    <i className="bi bi-pencil-square text-base leading-none" />
                                </Link>
                                <button onClick={() => reset(r?.idUser || r?.id)} title="Reset Password" className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 hover:text-blue-700 transition cursor-pointer">
                                    <i className="bi bi-key text-base leading-none" />
                                </button>
                                <button onClick={() => hapus(r?.idUser || r?.id)} title="Hapus User" className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 hover:text-red-700 transition cursor-pointer">
                                    <i className="bi bi-trash text-base leading-none" />
                                </button>
                            </div>
                        ) },
                    ]}
                    emptyTitle="Belum ada user"
                />
                <p className="mt-2 text-xs text-slate-500">Username mahasiswa memakai NIM; password default memakai format lld#6digitakhirNIM.</p>
            </div>
        </AdminLayout>
    );
}
