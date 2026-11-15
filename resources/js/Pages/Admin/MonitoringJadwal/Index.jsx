import { useMemo, useState } from 'react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';

function getFileUrl(r) {
    if (!r?.file_jadwal) return null;
    if (String(r.file_jadwal).startsWith('http')) return r.file_jadwal;
    return `/file/jadwal/${r?.idJadwal || r?.id || ''}`;
}

function getPreviewUrl(r) {
    if (!r?.file_jadwal) return null;
    if (String(r.file_jadwal).startsWith('http')) return r.file_jadwal;
    return `/file/jadwal/${r?.idJadwal || r?.id || ''}/preview`;
}

function formatDateIndo(dateStr) {
    if (!dateStr) return '-';
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        }) + ' WIB';
    } catch {
        return dateStr;
    }
}

export default function Index({
    jadwal = [],
    belumUpload = [],
    stats = {},
    tab = 'terunggah',
    jurusanList = [],
    angkatanList = [],
    filters = {},
}) {
    const allJadwal = Array.isArray(jadwal) ? jadwal : (Array.isArray(jadwal?.data) ? jadwal.data : []);
    const allBelum = Array.isArray(belumUpload) ? belumUpload : (Array.isArray(belumUpload?.data) ? belumUpload.data : []);
    const jurusans = Array.isArray(jurusanList) ? jurusanList : [];
    const angkatans = Array.isArray(angkatanList) ? angkatanList : [];

    // State Modal Detail & Preview Jadwal
    const [selectedJadwal, setSelectedJadwal] = useState(null);

    const [search, setSearch] = useState(filters?.search || '');
    const [semester, setSemester] = useState(filters?.semester || '');
    const [jurusan, setJurusan] = useState(filters?.jurusan || '');
    const [angkatan, setAngkatan] = useState(filters?.angkatan || '');
    const [activeTab, setActiveTab] = useState(tab || 'terunggah');

    const filteredJadwal = useMemo(() => {
        return allJadwal.filter((item) => {
            const needle = search.trim().toLowerCase();
            if (needle) {
                const nama = (item?.mahasiswa?.nama || item?.nama || '').toLowerCase();
                const nim = (item?.mahasiswa?.nim || item?.nim || '').toLowerCase();
                const jur = (item?.mahasiswa?.jurusan || '').toLowerCase();
                const judul = (item?.judul_jadwal || '').toLowerCase();
                const ket = (item?.keterangan || '').toLowerCase();
                if (!nama.includes(needle) && !nim.includes(needle) && !jur.includes(needle) && !judul.includes(needle) && !ket.includes(needle)) {
                    return false;
                }
            }
            if (semester && String(item?.semester) !== String(semester)) return false;
            if (jurusan && (item?.mahasiswa?.jurusan || '') !== jurusan) return false;
            if (angkatan && String(item?.mahasiswa?.angkatan || '') !== String(angkatan)) return false;
            return true;
        });
    }, [allJadwal, search, semester, jurusan, angkatan]);

    const filteredBelum = useMemo(() => {
        return allBelum.filter((m) => {
            const needle = search.trim().toLowerCase();
            if (needle) {
                const nama = (m?.nama || '').toLowerCase();
                const nim = (m?.nim || '').toLowerCase();
                const jur = (m?.jurusan || '').toLowerCase();
                if (!nama.includes(needle) && !nim.includes(needle) && !jur.includes(needle)) {
                    return false;
                }
            }
            if (jurusan && (m?.jurusan || '') !== jurusan) return false;
            if (angkatan && String(m?.angkatan || '') !== String(angkatan)) return false;
            return true;
        });
    }, [allBelum, search, jurusan, angkatan]);

    const handleReset = () => {
        setSearch('');
        setSemester('');
        setJurusan('');
        setAngkatan('');
    };

    const rateKepatuhan = stats?.totalAktif ? Math.round((stats.sudahUpload / stats.totalAktif) * 100) : 0;

    return (
        <AdminLayout title="Monitoring Jadwal & Kepatuhan">
            <PageHeader
                title="Monitoring Jadwal Perkuliahan"
                subtitle="Pantau kepatuhan upload jadwal kuliah per semester, periksa rincian detail jadwal, dan preview dokumen tanpa harus mengunduh."
            />

            {/* Metrik Statistik Kepatuhan (KAK 8.1.2.a & 8.2.2.a) */}
            <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mahasiswa Aktif</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-slate-800">{stats?.totalAktif ?? 0}</span>
                        <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700">Terdaftar</span>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Sudah Unggah</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-emerald-600">{stats?.sudahUpload ?? 0}</span>
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">{rateKepatuhan}% Patuh</span>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Belum Unggah</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-rose-600">{stats?.belumUpload ?? 0}</span>
                        <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">Perlu Diingatkan</span>
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                    <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total File Jadwal</div>
                    <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-2xl font-bold text-indigo-600">{stats?.totalFile ?? 0}</span>
                        <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700">Dokumen</span>
                    </div>
                </div>
            </div>

            {/* Form Filter Sesuai KAK */}
            <div className="mb-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
                <form onSubmit={(e) => e.preventDefault()} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="relative">
                        <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Live search nama / NIM / judul..."
                            className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-7 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                        />
                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                                title="Hapus pencarian"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                <i className="bi bi-x-circle-fill text-xs" />
                            </button>
                        )}
                    </div>
                    <div>
                        <input
                            type="number"
                            min="1"
                            max="14"
                            value={semester}
                            onChange={(e) => setSemester(e.target.value)}
                            placeholder="Semester (1-14)"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none transition focus:border-[#2563eb] focus:ring-2 focus:ring-blue-100"
                        />
                    </div>
                    <div>
                        <select
                            value={jurusan}
                            onChange={(e) => setJurusan(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-[#2563eb]"
                        >
                            <option value="">Semua Program Studi</option>
                            {jurusans.map((j) => <option key={j} value={j}>{j}</option>)}
                        </select>
                    </div>
                    <div>
                        <select
                            value={angkatan}
                            onChange={(e) => setAngkatan(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none transition focus:border-[#2563eb]"
                        >
                            <option value="">Semua Angkatan</option>
                            {angkatans.map((a) => <option key={a} value={a}>Angkatan {a}</option>)}
                        </select>
                    </div>
                    <div className="flex gap-2">
                        {(search || semester || jurusan || angkatan) && (
                            <button
                                type="button"
                                onClick={handleReset}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
                                title="Reset Filter"
                            >
                                <i className="bi bi-arrow-counterclockwise mr-1" />Reset
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Navigasi Tab */}
            <div className="mb-4 flex border-b border-slate-200">
                <button
                    onClick={() => setActiveTab('terunggah')}
                    className={`inline-flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-bold transition cursor-pointer ${activeTab === 'terunggah' ? 'border-[#2563eb] text-[#2563eb]' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    <i className="bi bi-file-earmark-check-fill" />
                    <span>Daftar File Jadwal Terunggah</span>
                    <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-semibold text-[#2563eb]">
                        {filteredJadwal.length}
                    </span>
                </button>
                <button
                    onClick={() => setActiveTab('kepatuhan')}
                    className={`inline-flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-bold transition cursor-pointer ${activeTab === 'kepatuhan' ? 'border-rose-600 text-rose-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                >
                    <i className="bi bi-exclamation-triangle-fill" />
                    <span>Mahasiswa Belum Mengunggah Jadwal</span>
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                        {filteredBelum.length}
                    </span>
                </button>
            </div>

            {/* Konten Tab 1: Jadwal Terunggah (Fitur KAK: Melihat jadwal mahasiswa) */}
            {activeTab === 'terunggah' && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <DataTable
                        searchable={false}
                        paginate={true}
                        perPage={15}
                        data={filteredJadwal}
                        columns={[
                            {
                                key: 'mahasiswa.nama',
                                label: 'Mahasiswa',
                                sortValue: (r) => r?.mahasiswa?.nama || r?.nama || '',
                                render: (r) => (
                                    <div>
                                        <a href={`/admin/mahasiswa/${r?.mahasiswa?.idMahasiswa || r?.idMahasiswa}`} className="font-semibold text-slate-800 hover:text-[#2563eb] transition">
                                            {r?.mahasiswa?.nama || r?.nama || '-'}
                                        </a>
                                        <div className="text-xs text-slate-500">
                                            NIM: {r?.mahasiswa?.nim || r?.nim || '-'} • {r?.mahasiswa?.jurusan || '-'}
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'semester',
                                label: 'Semester',
                                className: 'text-center font-bold text-slate-700',
                                render: (r) => `Smtr ${r?.semester ?? '-'}`,
                            },
                            {
                                key: 'judul_jadwal',
                                label: 'Judul Jadwal',
                                render: (r) => (
                                    <div>
                                        <div className="text-xs font-semibold text-slate-800">{r?.judul_jadwal || `Jadwal Semester ${r?.semester ?? '-'}`}</div>
                                        {r?.keterangan && <p className="text-[11px] text-slate-500 line-clamp-1">{r.keterangan}</p>}
                                    </div>
                                ),
                            },
                            {
                                key: 'created_at',
                                label: 'Tgl Unggah',
                                className: 'text-xs text-slate-500',
                                render: (r) => r?.created_at ? new Date(r.created_at).toLocaleDateString('id-ID') : '-',
                            },
                            {
                                label: 'Aksi & Preview File',
                                sortable: false,
                                className: 'text-right',
                                render: (r) => (
                                    <div className="flex items-center justify-end gap-1.5">
                                        {/* Fitur KAK: Melihat detail jadwal & Preview file tanpa harus download */}
                                        <button
                                            type="button"
                                            onClick={() => setSelectedJadwal(r)}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-2.5 py-1 text-xs font-bold text-[#1976d2] transition hover:bg-sky-100 cursor-pointer"
                                            title="Lihat Detail & Preview File Jadwal (Tanpa Download)"
                                        >
                                            <i className="bi bi-eye-fill text-xs" />
                                            <span>Detail & Preview</span>
                                        </button>

                                        {/* Fitur KAK: Mengunduh file jadwal */}
                                        {getFileUrl(r) && (
                                            <a
                                                href={getFileUrl(r)}
                                                download
                                                title="Unduh Berkas Asli ke Komputer"
                                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                                            >
                                                <i className="bi bi-download text-xs" />
                                                <span>Unduh</span>
                                            </a>
                                        )}
                                    </div>
                                ),
                            },
                        ]}
                        emptyTitle="Belum ada jadwal terunggah"
                        emptyDescription="File jadwal yang diunggah oleh mahasiswa akan tampil di sini."
                    />
                </div>
            )}

            {/* Konten Tab 2: Mahasiswa Belum Unggah (Kepatuhan Jadwal KAK 8.1.2.a) */}
            {activeTab === 'kepatuhan' && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
                    <div className="mb-3 rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs text-amber-800 flex items-center gap-2">
                        <i className="bi bi-info-circle-fill text-amber-600 text-sm" />
                        <span>Daftar berikut menampilkan mahasiswa aktif yang belum memiliki file jadwal kuliah terunggah. Staf LLD dapat menghubungi mahasiswa untuk pendampingan jadwal.</span>
                    </div>

                    <DataTable
                        searchable={false}
                        paginate={true}
                        perPage={15}
                        data={filteredBelum}
                        columns={[
                            {
                                key: 'nama',
                                label: 'Mahasiswa',
                                render: (m) => (
                                    <div>
                                        <a href={`/admin/mahasiswa/${m?.idMahasiswa}`} className="font-semibold text-slate-800 hover:text-[#2563eb] transition">
                                            {m?.nama || '-'}
                                        </a>
                                        <div className="text-xs text-slate-500">
                                            NIM: {m?.nim || '-'} • Angkatan {m?.angkatan || '-'}
                                        </div>
                                    </div>
                                ),
                            },
                            {
                                key: 'jurusan',
                                label: 'Program Studi',
                                render: (m) => m?.jurusan || '-',
                            },
                            {
                                label: 'Semester Aktif',
                                sortValue: (m) => m?.akademikTerbaru?.semester ?? m?.semester ?? null,
                                className: 'text-center font-semibold text-slate-700',
                                render: (m) => `Semester ${m?.akademikTerbaru?.semester ?? m?.semester ?? '-'}`,
                            },
                            {
                                key: 'disabilitas',
                                label: 'Disabilitas',
                                render: (m) => <Badge status={m?.disabilitas || 'Lainnya'} />,
                            },
                            {
                                label: 'Status Jadwal',
                                sortable: false,
                                render: () => (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                                        <i className="bi bi-x-circle-fill text-[10px]" /> Belum Ada Jadwal
                                    </span>
                                ),
                            },
                            {
                                label: 'Kontak / Aksi',
                                sortable: false,
                                className: 'text-right',
                                render: (m) => (
                                    <div className="flex items-center justify-end gap-1.5">
                                        {m?.noHp ? (
                                            <a
                                                href={`https://wa.me/${String(m.noHp).replace(/^0/, '62').replace(/\D/g, '')}?text=Halo%20${encodeURIComponent(m.nama)},%20mohon%20segera%20unggah%20jadwal%20kuliah%20Anda%20di%20Portal%20Mahasiswa%20LLD%20UNPAM.`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                                title="Kirim Pesan WhatsApp"
                                            >
                                                <i className="bi bi-whatsapp" />
                                                <span>WhatsApp</span>
                                            </a>
                                        ) : null}
                                        <a
                                            href={`/admin/mahasiswa/${m?.idMahasiswa}`}
                                            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                        >
                                            Detail
                                        </a>
                                    </div>
                                ),
                            },
                        ]}
                        emptyTitle="Semua mahasiswa patuh!"
                        emptyDescription="Seluruh mahasiswa aktif telah mengunggah jadwal kuliah."
                    />
                </div>
            )}

            {/* Modal Detail Jadwal & Preview File Jadwal Tanpa Download (KAK 8.1.2.a & 8.2.2.a) */}
            {selectedJadwal && (
                <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4">
                    <div
                        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
                        onClick={() => setSelectedJadwal(null)}
                    />
                    <div className="relative w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl z-10 border border-slate-100 max-h-[92vh] flex flex-col">
                        {/* Header Modal */}
                        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-[#2563eb]">
                                    <i className="bi bi-calendar2-range-fill text-xl" />
                                </div>
                                <div>
                                    <h3 className="text-base font-bold text-slate-800">Detail & Preview Jadwal Perkuliahan</h3>
                                    <p className="text-xs text-slate-500">
                                        Melihat berkas jadwal perkuliahan langsung di peramban tanpa harus mengunduh file
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setSelectedJadwal(null)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition cursor-pointer"
                                title="Tutup Modal"
                            >
                                <i className="bi bi-x-lg text-lg leading-none" />
                            </button>
                        </div>

                        {/* Konten Modal Detail Jadwal */}
                        <div className="flex-1 overflow-y-auto py-4 space-y-4">
                            {/* Kartu Profil Mahasiswa Pengunggah */}
                            <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <div className="font-bold text-slate-900 text-sm">
                                            {selectedJadwal?.mahasiswa?.nama || selectedJadwal?.nama || '-'}
                                        </div>
                                        <div className="text-xs text-slate-600 mt-0.5">
                                            NIM: <span className="font-mono font-semibold text-slate-800">{selectedJadwal?.mahasiswa?.nim || selectedJadwal?.nim || '-'}</span> • Program Studi: {selectedJadwal?.mahasiswa?.jurusan || '-'}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-[#2563eb]">
                                            Semester {selectedJadwal?.semester ?? '-'}
                                        </span>
                                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                                            Status: Terunggah
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-3 pt-3 border-t border-slate-200/60 text-xs">
                                    <div>
                                        <span className="text-slate-500">Judul Berkas:</span>
                                        <div className="font-semibold text-slate-800 mt-0.5">
                                            {selectedJadwal?.judul_jadwal || `Jadwal Semester ${selectedJadwal?.semester ?? '-'}`}
                                        </div>
                                    </div>
                                    <div>
                                        <span className="text-slate-500">Waktu Pengunggahan (Tanggal Upload):</span>
                                        <div className="font-semibold text-slate-800 mt-0.5">
                                            {formatDateIndo(selectedJadwal?.created_at)}
                                        </div>
                                    </div>
                                    {selectedJadwal?.updated_at && selectedJadwal?.updated_at !== selectedJadwal?.created_at && (
                                        <div className="col-span-2">
                                            <span className="text-slate-500">Riwayat Perubahan Terakhir:</span>
                                            <div className="font-medium text-amber-700 mt-0.5">
                                                Diperbarui pada: {formatDateIndo(selectedJadwal?.updated_at)}
                                            </div>
                                        </div>
                                    )}
                                    {selectedJadwal?.keterangan && (
                                        <div className="col-span-2">
                                            <span className="text-slate-500">Catatan Khusus dari Mahasiswa:</span>
                                            <p className="mt-1 rounded-xl bg-white p-3 text-slate-700 border border-slate-200/60 italic leading-relaxed">
                                                "{selectedJadwal.keterangan}"
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* PREVIEW VIEWER (Preview File Jadwal Tanpa Mengunduh) */}
                            <div>
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                                        <i className="bi bi-display text-blue-600" />
                                        <span>Preview File Jadwal (Viewer Langsung)</span>
                                    </h4>
                                    <span className="text-[11px] text-slate-400">
                                        {selectedJadwal?.nama_file || String(selectedJadwal?.file_jadwal || '').split('/').pop() || 'Dokumen'}
                                    </span>
                                </div>

                                {getPreviewUrl(selectedJadwal) ? (
                                    <div className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-900/5 shadow-inner">
                                        {/* Jika Gambar: JPG, PNG, WEBP */}
                                        {/\.(jpg|jpeg|png|webp)$/i.test(selectedJadwal.file_jadwal || '') ? (
                                            <div className="p-4 flex items-center justify-center max-h-[460px] overflow-auto">
                                                <img
                                                    src={getPreviewUrl(selectedJadwal)}
                                                    alt="Preview Jadwal Perkuliahan"
                                                    className="max-h-[440px] w-auto object-contain rounded-xl shadow-sm border border-slate-200"
                                                />
                                            </div>
                                        ) : (
                                            /* Jika Dokumen PDF atau format lain: gunakan viewer embedded */
                                            <div className="w-full">
                                                <iframe
                                                    src={getPreviewUrl(selectedJadwal)}
                                                    className="w-full h-[460px] border-0"
                                                    title="Preview Dokumen Jadwal PDF"
                                                />
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-slate-400 text-xs">
                                        File jadwal tidak dapat dipratinjau.
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Footer Modal: Tombol Unduh & Tutup */}
                        <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-2">
                            <div className="text-xs text-slate-500">
                                Butuh file fisik? Gunakan tombol unduh berkas di sebelah kanan.
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setSelectedJadwal(null)}
                                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                                >
                                    Tutup
                                </button>
                                {getFileUrl(selectedJadwal) && (
                                    <a
                                        href={getFileUrl(selectedJadwal)}
                                        download
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563eb] hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white transition shadow-sm"
                                    >
                                        <i className="bi bi-download" />
                                        <span>Unduh File Asli</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
