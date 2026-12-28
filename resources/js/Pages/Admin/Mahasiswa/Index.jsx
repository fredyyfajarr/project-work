import { useMemo, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import { route } from '../../../lib/route';
import { confirmAction } from '../../../lib/confirm';

export default function Index({ data = [], jurusan = [], angkatanList = [], filters = {} }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';

    const allRows = Array.isArray(data?.data) ? data.data : (Array.isArray(data) ? data : []);
    const jurusanList = Array.isArray(jurusan) ? jurusan : [];
    const angkatans = Array.isArray(angkatanList) ? angkatanList : [];

    const [search, setSearch] = useState(filters?.search || '');
    const [jurusanVal, setJurusanVal] = useState(filters?.jurusan || '');
    const [angkatanVal, setAngkatanVal] = useState(filters?.angkatan || '');
    const [disabilitasVal, setDisabilitasVal] = useState(filters?.disabilitas || '');
    const [statusVal, setStatusVal] = useState(filters?.status || '');
    const [filterFotoPending, setFilterFotoPending] = useState(false);

    const pendingFotoCount = useMemo(() => {
        return allRows.filter((m) => m?.fotoProfilStatus === 'pending' && m?.fotoProfilPending).length;
    }, [allRows]);

    // Filter instan di memori (0ms response, tanpa reload halaman / round-trip network)
    const filteredRows = useMemo(() => {
        return allRows.filter((m) => {
            if (filterFotoPending && m?.fotoProfilStatus !== 'pending') return false;
            if (statusVal && String(m?.status || '').toLowerCase() !== statusVal.toLowerCase()) return false;
            if (jurusanVal && m?.jurusan !== jurusanVal) return false;
            if (angkatanVal && String(m?.angkatan || '') !== String(angkatanVal)) return false;
            if (disabilitasVal && !String(m?.disabilitas || m?.jenisHambatan || '').toLowerCase().includes(disabilitasVal.toLowerCase())) return false;
            if (search.trim()) {
                const needle = search.trim().toLowerCase();
                const nama = String(m?.nama || '').toLowerCase();
                const nim = String(m?.nim || '').toLowerCase();
                const jur = String(m?.jurusan || '').toLowerCase();
                const dis = String(m?.disabilitas || '').toLowerCase();
                if (!nama.includes(needle) && !nim.includes(needle) && !jur.includes(needle) && !dis.includes(needle)) {
                    return false;
                }
            }
            return true;
        });
    }, [allRows, search, jurusanVal, angkatanVal, disabilitasVal, statusVal, filterFotoPending]);

    const handleReset = () => {
        setSearch('');
        setJurusanVal('');
        setAngkatanVal('');
        setDisabilitasVal('');
        setStatusVal('');
        setFilterFotoPending(false);
    };

    const hasActiveFilters = Boolean(search || jurusanVal || angkatanVal || disabilitasVal || statusVal || filterFotoPending);

    const destroy = (id) => {
        confirmAction({
            title: 'Hapus Data Mahasiswa',
            message: 'Yakin hapus data ini? Semua data akademik, keluarga, luaran, jadwal, aspirasi, dan akun login mahasiswa akan ikut dihapus secara permanen.',
            confirmText: 'Ya, Hapus Data',
            type: 'danger',
            onConfirm: () => router.delete(route('mahasiswa.destroy', id)),
        });
    };

    return (
        <AdminLayout title="Database Master Mahasiswa">
            <PageHeader
                title="Kelola Data Mahasiswa"
                subtitle="Kelola seluruh profil, data identitas, dan berkas digital mahasiswa penyandang disabilitas."
                actions={isAdmin ? [
                    { label: '+ Tambah Baru', href: route('mahasiswa.create') },
                ] : []}
            />

            {/* Banner Verifikasi Pas Foto Menunggu ACC */}
            {pendingFotoCount > 0 && (
                <div className="mb-4 rounded-3xl border-2 border-amber-300 bg-amber-50/90 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3.5">
                        <div className="rounded-2xl bg-amber-500 text-white p-3 shrink-0 shadow-xs">
                            <i className="bi bi-camera-fill text-xl" />
                        </div>
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <strong className="text-amber-950 text-sm sm:text-base">Pengajuan Pas Foto Menunggu Verifikasi</strong>
                                <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                                    {pendingFotoCount} Mahasiswa
                                </span>
                            </div>
                            <p className="text-xs text-amber-800 mt-1">
                                Terdapat mahasiswa yang mengajukan pas foto formal almamater baru. Silakan verifikasi untuk mengaktifkan pas foto resmi.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setFilterFotoPending(!filterFotoPending)}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white px-4 py-2.5 text-xs font-bold transition shadow-xs cursor-pointer shrink-0"
                    >
                        <i className={`bi ${filterFotoPending ? 'bi-x-circle' : 'bi-funnel-fill'}`} />
                        <span>{filterFotoPending ? 'Tampilkan Semua Mahasiswa' : 'Saring Yang Butuh ACC Foto'}</span>
                    </button>
                </div>
            )}

            <div className="mb-4 rounded-3xl bg-white p-4 shadow-sm md:p-5 border border-slate-100">
                <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
                    <div className="relative">
                        <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Live search nama / NIM..."
                            className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-8 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-[#2563eb]/15"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                title="Hapus teks"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                            >
                                <i className="bi bi-x-circle-fill text-sm" />
                            </button>
                        )}
                    </div>
                    <select
                        value={statusVal}
                        onChange={(e) => setStatusVal(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#2563eb]"
                    >
                        <option value="">Semua Status</option>
                        <option value="aktif">Aktif</option>
                        <option value="lulus">Lulus (Alumni)</option>
                        <option value="cuti">Cuti</option>
                        <option value="nonaktif">Nonaktif</option>
                    </select>
                    <select
                        value={jurusanVal}
                        onChange={(e) => setJurusanVal(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#2563eb]"
                    >
                        <option value="">Semua Program Studi</option>
                        {jurusanList.map((j) => <option key={j} value={j}>{j}</option>)}
                    </select>
                    <select
                        value={angkatanVal}
                        onChange={(e) => setAngkatanVal(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#2563eb]"
                    >
                        <option value="">Semua Angkatan (TS)</option>
                        {angkatans.map((a) => <option key={a} value={a}>Angkatan {a}</option>)}
                    </select>
                    <select
                        value={disabilitasVal}
                        onChange={(e) => setDisabilitasVal(e.target.value)}
                        className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#2563eb]"
                    >
                        <option value="">Semua Disabilitas</option>
                        {['Netra', 'Rungu', 'Daksa', 'Grahita', 'Lainnya'].map((d) => <option key={d} value={d}>{d}</option>)}
                    </select>
                    <div className="flex items-center gap-2">
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                            >
                                <i className="bi bi-arrow-counterclockwise mr-1.5" />Reset
                            </button>
                        )}
                        <span className="text-xs text-emerald-600 font-semibold italic hidden lg:inline">
                            {filteredRows.length} data ditemukan
                        </span>
                    </div>
                </div>
            </div>
            <div className="rounded-3xl bg-white p-4 shadow-sm md:p-5 border border-slate-100">
                <DataTable
                    searchable={false}
                    paginate={true}
                    perPage={15}
                    data={filteredRows}
                    emptyTitle="Mahasiswa tidak ditemukan"
                    emptyDescription="Tidak ada data mahasiswa yang cocok dengan kata kunci atau filter yang Anda pilih."
                    columns={[
                        {
                            key: 'nama',
                            label: 'Nama / NIM',
                            render: (m) => (
                                <div className="flex items-center gap-2.5">
                                    {m?.fotoProfil ? (
                                        <img
                                            src={`/file/privat/profil/${m.idMahasiswa}/aktif`}
                                            alt={m?.nama || 'Foto'}
                                            className="h-9 w-9 rounded-full object-cover border border-slate-200 shadow-xs"
                                        />
                                    ) : (
                                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-[#2563eb]">
                                            {String(m?.nama || '?').slice(0, 1).toUpperCase()}
                                        </div>
                                    )}
                                    <div>
                                        <div className="font-bold flex items-center gap-1.5">
                                            <span>{m?.nama}</span>
                                            {m?.fotoProfilStatus === 'pending' && (
                                                <span className="inline-block h-2 w-2 rounded-full bg-amber-600" title="Ada pengajuan pas foto baru" aria-label="Menunggu persetujuan pas foto" />
                                            )}
                                        </div>
                                        <small className="text-slate-500">{m?.nim}</small>
                                    </div>
                                </div>
                            ),
                        },
                        { key: 'jurusan', label: 'Program Studi', render: (m) => (<span>{m?.jurusan || '-'}<br /><small className="text-slate-500">Semester {m?.semester ?? m?.akademikTerbaru?.semester ?? '-'}</small></span>) },
                        { key: 'disabilitas', label: 'Disabilitas' },
                        { key: 'jalurMasuk', label: 'Beasiswa', render: (m) => m?.jalurMasuk || '-' },
                        { key: 'status', label: 'Status', className: 'text-center', render: (m) => <Badge status={m?.status || '-'} /> },
                        { label: 'Aksi', className: 'text-center', render: (m) => (
                            <div className="flex items-center justify-center gap-1.5">
                                {m?.fotoProfilStatus === 'pending' && (
                                    <Link
                                        href={route('mahasiswa.detail', m?.idMahasiswa)}
                                        className="inline-flex items-center gap-1 rounded-lg bg-amber-700 hover:bg-amber-800 text-white px-2.5 py-1.5 text-xs font-bold shadow-xs transition"
                                        title="Ada pengajuan pas foto baru. Klik untuk verifikasi (ACC / Tolak)"
                                    >
                                        <i className="bi bi-camera-fill" />
                                        <span>ACC Foto</span>
                                    </Link>
                                )}
                                <Link href={route('mahasiswa.detail', m?.idMahasiswa)} title="Lihat Detail" className="rounded-lg p-1.5 text-[#2563eb] hover:bg-blue-50 hover:text-blue-700 transition">
                                    <i className="bi bi-eye text-base leading-none" />
                                </Link>
                                {isAdmin && (
                                    <>
                                        <Link href={route('mahasiswa.edit', m?.idMahasiswa)} title="Edit Data" className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition">
                                            <i className="bi bi-pencil-square text-base leading-none" />
                                        </Link>
                                        <button onClick={() => destroy(m?.idMahasiswa)} title="Hapus Data" className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 hover:text-red-700 transition cursor-pointer">
                                            <i className="bi bi-trash text-base leading-none" />
                                        </button>
                                    </>
                                )}
                            </div>
                        ) },
                    ]}
                />
            </div>
        </AdminLayout>
    );
}
