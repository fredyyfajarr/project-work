import { router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Pagination from '../../../Components/Pagination';
import Badge from '../../../Components/Badge';
import { ANGKATAN_UNPAM } from '../../../lib/indonesiaCities';

const JENIS_OPTIONS = [
    { value: 'mahasiswa', label: 'Rekap Laporan Data Mahasiswa', desc: 'Profil, program studi, angkatan, jalur masuk, dan ragam disabilitas' },
    { value: 'akademik', label: 'Rekap Laporan Monitoring Akademik', desc: 'Riwayat semester, IPS, IPK kumulatif, dan evaluasi hasil studi' },
    { value: 'monitoring', label: 'Rekap Evaluasi Status Mahasiswa', desc: 'Pemantauan keaktifan studi (Aktif, Lulus, Cuti, Nonaktif)' },
    { value: 'luaran', label: 'Rekap Data Luaran & Prestasi Mahasiswa', desc: 'Publikasi, kompetisi, karya kreatif, dan prestasi kemahasiswaan' },
    { value: 'alumni', label: 'Rekap Laporan Alumni & Tracer Study', desc: 'Penelusuran masa tunggu kerja, instansi, dan status keterserapan lulusan' },
    { value: 'nomor_surat', label: 'Rekap Registrasi Nomor Surat Resmi LLD', desc: 'Arsip penomoran surat keputusan, keterangan, dan surat keluar' },
];

function columnsFor(jenis) {
    if (jenis === 'akademik') {
        return [
            {
                key: 'nama',
                label: 'Nama / NIM',
                render: (r) => (
                    <div>
                        <div className="font-bold text-slate-800">{r?.nama || '-'}</div>
                        <small className="text-slate-500">NIM: {r?.nim || '-'}</small>
                    </div>
                ),
            },
            { key: 'jurusan', label: 'Program Studi', render: (r) => r?.jurusan || '-' },
            {
                label: 'Semester',
                sortValue: (r) => r?.akademikTerbaru?.semester ?? r?.semester ?? null,
                className: 'text-center',
                render: (r) => <span className="font-semibold text-slate-700">Smt {r?.akademikTerbaru?.semester ?? r?.semester ?? '-'}</span>,
            },
            {
                label: 'IPS Terakhir',
                sortValue: (r) => r?.akademikTerbaru?.ips ?? null,
                className: 'text-center',
                render: (r) => <span className="font-medium text-slate-700">{r?.akademikTerbaru?.ips ?? '-'}</span>,
            },
            {
                label: 'IPK Kumulatif',
                sortValue: (r) => r?.akademikTerbaru?.ipk ?? null,
                className: 'text-center',
                render: (r) => <span className="font-bold text-blue-700">{r?.akademikTerbaru?.ipk ?? '-'}</span>,
            },
            {
                label: 'Evaluasi Akademik',
                sortValue: (r) => Number(r?.akademikTerbaru?.ipk || 0),
                render: (r) => {
                    const ipk = Number(r?.akademikTerbaru?.ipk || 0);
                    if (ipk === 0) return <span className="text-xs text-slate-400">Belum Ada Nilai</span>;
                    if (ipk >= 2.75) {
                        return (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                <i className="bi bi-check-circle-fill text-[10px]" /> Memenuhi Standar
                            </span>
                        );
                    }
                    return (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200">
                            <i className="bi bi-exclamation-triangle-fill text-[10px]" /> Perlu Pendampingan
                        </span>
                    );
                },
            },
            { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || 'aktif'} /> },
        ];
    }

    if (jenis === 'monitoring') {
        return [
            {
                key: 'nama',
                label: 'Nama / NIM',
                render: (r) => (
                    <div>
                        <div className="font-bold text-slate-800">{r?.nama || '-'}</div>
                        <small className="text-slate-500">NIM: {r?.nim || '-'}</small>
                    </div>
                ),
            },
            { key: 'jurusan', label: 'Program Studi', render: (r) => r?.jurusan || '-' },
            { key: 'status', label: 'Status Mahasiswa', render: (r) => <Badge status={r?.status || 'aktif'} /> },
            {
                label: 'IPK Terakhir',
                sortValue: (r) => r?.akademikTerbaru?.ipk ?? null,
                className: 'text-center',
                render: (r) => <span className="font-bold text-slate-800">{r?.akademikTerbaru?.ipk ?? '-'}</span>,
            },
            {
                label: 'Kondisi Studi',
                sortValue: (r) => {
                    const ipk = Number(r?.akademikTerbaru?.ipk || 0);
                    if (r?.status === 'lulus') return 'Lulus';
                    if (r?.status === 'cuti') return 'Cuti Akademik';
                    if (ipk > 0 && ipk < 2.75) return 'IPK Di Bawah Target';
                    return 'Perkuliahan Normal';
                },
                render: (r) => {
                    const ipk = Number(r?.akademikTerbaru?.ipk || 0);
                    if (r?.status === 'lulus') return <span className="text-xs font-semibold text-blue-700">Lulus</span>;
                    if (r?.status === 'cuti') return <span className="text-xs font-semibold text-amber-700">Cuti Akademik</span>;
                    if (ipk > 0 && ipk < 2.75) return <span className="text-xs font-semibold text-rose-600">IPK Di Bawah Target</span>;
                    return <span className="text-xs font-semibold text-emerald-600">Perkuliahan Normal</span>;
                },
            },
        ];
    }

    if (jenis === 'luaran') {
        return [
            { key: 'mahasiswa.nim', label: 'NIM', render: (r) => r?.mahasiswa?.nim || '-' },
            { key: 'mahasiswa.nama', label: 'Nama Mahasiswa', render: (r) => <span className="font-semibold text-slate-800">{r?.mahasiswa?.nama || '-'}</span> },
            { key: 'judul', label: 'Judul Luaran / Prestasi' },
            { key: 'jenisLuaran', label: 'Kategori', render: (r) => <span className="text-xs font-medium text-slate-700">{r?.jenisLuaran || '-'}</span> },
            { key: 'tingkat', label: 'Tingkat', render: (r) => r?.tingkat ?? '-' },
            { key: 'tahun', label: 'Tahun Perolehan (TS)', render: (r) => r?.tahun ?? '-' },
            { key: 'status', label: 'Validasi', render: (r) => <Badge status={r?.status || 'pending'} /> },
        ];
    }

    if (jenis === 'alumni') {
        return [
            {
                key: 'nama',
                label: 'Alumni',
                render: (r) => (
                    <div>
                        <div className="font-bold text-slate-800">{r?.nama || '-'}</div>
                        <small className="text-slate-500">NIM: {r?.nim || '-'}</small>
                    </div>
                ),
            },
            { key: 'jurusan', label: 'Program Studi', render: (r) => r?.jurusan || '-' },
            {
                label: 'Tahun Lulus',
                sortValue: (r) => r?.tahunLulus ?? r?.tracerTerbaru?.tahunLulus ?? null,
                render: (r) => <span className="font-medium text-slate-700">{r?.tahunLulus ?? r?.tracerTerbaru?.tahunLulus ?? '-'}</span>,
            },
            {
                label: 'Status Pekerjaan',
                sortValue: (r) => r?.tracerTerbaru?.statusPekerjaan || 'Belum Mengisi',
                render: (r) => {
                    const st = r?.tracerTerbaru?.statusPekerjaan;
                    if (!st) return <span className="text-xs text-slate-400">Belum Mengisi</span>;
                    return <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">{st}</span>;
                },
            },
            {
                key: 'tracerTerbaru.namaInstansi',
                label: 'Instansi / Perusahaan',
                render: (r) => <span className="text-xs text-slate-700 font-medium">{r?.tracerTerbaru?.namaInstansi || '-'}</span>,
            },
            {
                label: 'Masa Tunggu',
                sortValue: (r) => r?.tracerTerbaru?.masaTungguBulan ?? null,
                render: (r) => {
                    const bln = r?.tracerTerbaru?.masaTungguBulan;
                    if (bln === null || bln === undefined) return <span className="text-xs text-slate-400">-</span>;
                    return <span className="text-xs font-semibold text-slate-800">{bln} Bulan</span>;
                },
            },
        ];
    }

    if (jenis === 'nomor_surat') {
        return [
            { key: 'nomorSurat', label: 'Nomor Surat', render: (r) => <span className="font-mono text-xs font-bold text-blue-700">{r?.nomorSurat || '-'}</span> },
            { key: 'jenisSurat', label: 'Jenis', render: (r) => r?.jenisSurat || '-' },
            { key: 'perihal', label: 'Perihal' },
            { key: 'tanggalSurat', label: 'Tanggal', render: (r) => r?.tanggalSurat || '-' },
            { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || '-'} /> },
        ];
    }

    // Default: Rekap Mahasiswa
    return [
        {
            key: 'nama',
            label: 'Nama / NIM',
            render: (r) => (
                <div>
                    <div className="font-bold text-slate-800">{r?.nama || '-'}</div>
                    <small className="text-slate-500">NIM: {r?.nim || '-'}</small>
                </div>
            ),
        },
        { key: 'jurusan', label: 'Program Studi', render: (r) => r?.jurusan || '-' },
        { key: 'angkatan', label: 'Angkatan (TS)', render: (r) => r?.angkatan ?? '-' },
        {
            key: 'jalurMasuk',
            label: 'Jalur Masuk / Beasiswa',
            render: (r) => <span className="text-xs text-slate-700">{r?.jalurMasuk || 'Reguler'}</span>,
        },
        {
            key: 'disabilitas',
            label: 'Ragam Disabilitas',
            render: (r) => (
                <div>
                    <Badge status={r?.disabilitas || 'Lainnya'} />
                    {r?.jenisHambatan && r?.jenisHambatan !== r?.disabilitas && (
                        <div className="text-[11px] text-slate-500 mt-0.5">{r.jenisHambatan}</div>
                    )}
                </div>
            ),
        },
        { key: 'status', label: 'Status', render: (r) => <Badge status={r?.status || 'aktif'} /> },
    ];
}

export default function Index({ jenis = null, jenisList = [], jurusan = [], data = null, filters = {} }) {
    const { auth } = usePage().props;
    const role = auth?.user?.role;

    // Filter opsi laporan sesuai hak akses KAK (8.1 Admin, 8.2 Ketua, 8.3 Kabid Serang, 8.4 Kabid Viktor)
    const filteredOptions = JENIS_OPTIONS.filter((opt) => {
        if (role === 'staff_serang') {
            return ['mahasiswa', 'akademik', 'monitoring', 'luaran'].includes(opt.value);
        }
        if (role === 'staff') {
            return ['akademik', 'monitoring', 'luaran', 'alumni', 'mahasiswa'].includes(opt.value);
        }
        if (role === 'ketua') {
            return ['mahasiswa', 'akademik', 'monitoring', 'luaran', 'alumni'].includes(opt.value);
        }
        return true;
    });

    const paginator = data && typeof data === 'object' ? data : null;
    const rows = paginator && Array.isArray(paginator.data) ? paginator.data : [];
    const jurusanList = Array.isArray(jurusan) ? jurusan : [];

    const f = useForm({
        jenis: filters?.jenis || jenis || filteredOptions[0]?.value || 'mahasiswa',
        jurusan: filters?.jurusan || '',
        disabilitas: filters?.disabilitas || '',
        status: filters?.status || '',
        kondisi_ipk: filters?.kondisi_ipk || '',
        tahun: filters?.tahun || '',
        angkatan: filters?.angkatan || '',
        status_pekerjaan: filters?.status_pekerjaan || '',
    });

    const activeJenis = f.data.jenis || filteredOptions[0]?.value || 'mahasiswa';
    const activeMeta = filteredOptions.find((opt) => opt.value === activeJenis) || filteredOptions[0];

    // Buat URL export bersih tanpa param kosong
    const cleanParams = Object.fromEntries(Object.entries(f.data).filter(([, v]) => v !== ''));
    const queryString = new URLSearchParams(cleanParams).toString();
    const exportExcelUrl = `/admin/laporan/export?${queryString}${queryString ? '&' : ''}format=excel`;
    const exportPdfUrl = `/admin/laporan/export?${queryString}${queryString ? '&' : ''}format=pdf`;

    return (
        <AdminLayout title="Kelola Laporan & Rekapitulasi">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-800 md:text-2xl">Kelola Laporan & Rekapitulasi</h2>
                    <p className="text-sm text-slate-500">
                        Pusat pencetakan dan ekspor data resmi LLD UNPAM (Mahasiswa, Akademik, Luaran, Alumni, dan Surat).
                    </p>
                </div>

                {/* Tombol Ekspor Native Browser (PDF & Excel) */}
                <div className="flex items-center gap-2">
                    <a
                        href={exportPdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-rose-700 active:scale-95"
                        title="Unduh laporan dalam format dokumen PDF resmi"
                    >
                        <i className="bi bi-file-earmark-pdf-fill" />
                        <span>Export PDF</span>
                    </a>
                    <a
                        href={exportExcelUrl}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95"
                        title="Unduh laporan dalam format spreadsheet CSV/Excel"
                    >
                        <i className="bi bi-file-earmark-excel-fill" />
                        <span>Export Excel</span>
                    </a>
                </div>
            </div>

            {/* Filter Laporan Terstruktur */}
            <div className="mb-6 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        f.get('/admin/laporan');
                    }}
                    className="space-y-4"
                >
                    {/* Pilih Jenis Laporan Utama */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                            Pilih Kategori Laporan
                        </label>
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {filteredOptions.map((opt) => {
                                const selected = activeJenis === opt.value;
                                return (
                                    <button
                                        type="button"
                                        key={opt.value}
                                        onClick={() => {
                                            f.setData('jenis', opt.value);
                                            router.get('/admin/laporan', { jenis: opt.value }, { preserveScroll: true });
                                        }}
                                        className={`flex flex-col text-left p-3.5 rounded-2xl border transition cursor-pointer ${
                                            selected
                                                ? 'border-[#2196f3] bg-blue-50/70 shadow-sm ring-2 ring-blue-200'
                                                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between w-full">
                                            <span className={`text-sm font-bold ${selected ? 'text-[#1976d2]' : 'text-slate-800'}`}>
                                                {opt.label}
                                            </span>
                                            {selected && <i className="bi bi-check-circle-fill text-blue-600 text-sm" />}
                                        </div>
                                        <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                                            {opt.desc}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Filter Kontekstual Sesuai Jenis yang Dipilih */}
                    <div className="pt-3 border-t border-slate-100">
                        <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                            Filter Parameter Laporan
                        </label>
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                            {/* Filter Program Studi (Berlaku untuk Mahasiswa, Akademik, Monitoring, Alumni) */}
                            {['mahasiswa', 'akademik', 'monitoring', 'alumni'].includes(activeJenis) && (
                                <div>
                                    <small className="text-slate-500 text-xs font-medium block mb-1">Program Studi</small>
                                    <select
                                        value={f.data.jurusan}
                                        onChange={(e) => f.setData('jurusan', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Semua Program Studi</option>
                                        {jurusanList.map((j) => (
                                            <option key={j} value={j}>{j}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Filter Disabilitas (Khusus Mahasiswa) */}
                            {activeJenis === 'mahasiswa' && (
                                <div>
                                    <small className="text-slate-500 text-xs font-medium block mb-1">Ragam Disabilitas</small>
                                    <select
                                        value={f.data.disabilitas}
                                        onChange={(e) => f.setData('disabilitas', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Semua Disabilitas</option>
                                        {['Netra', 'Rungu', 'Daksa', 'Grahita', 'Lainnya'].map((d) => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Filter Kondisi IPK (Khusus Akademik & Monitoring) */}
                            {['akademik', 'monitoring'].includes(activeJenis) && (
                                <div>
                                    <small className="text-slate-500 text-xs font-medium block mb-1">Kondisi IPK</small>
                                    <select
                                        value={f.data.kondisi_ipk}
                                        onChange={(e) => f.setData('kondisi_ipk', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Semua Kondisi IPK</option>
                                        <option value="aman">Aman (&gt;= 2.75)</option>
                                        <option value="bermasalah">Perlu Pendampingan (&lt; 2.75)</option>
                                    </select>
                                </div>
                            )}

                            {/* Filter Status Mahasiswa (Khusus Mahasiswa & Monitoring) */}
                            {['mahasiswa', 'monitoring'].includes(activeJenis) && (
                                <div>
                                    <small className="text-slate-500 text-xs font-medium block mb-1">Status Mahasiswa</small>
                                    <select
                                        value={f.data.status}
                                        onChange={(e) => f.setData('status', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Semua Status</option>
                                        <option value="aktif">Aktif</option>
                                        <option value="lulus">Lulus (Alumni)</option>
                                        <option value="cuti">Cuti</option>
                                        <option value="nonaktif">Nonaktif</option>
                                    </select>
                                </div>
                            )}

                            {/* Filter Status Luaran (Khusus Luaran) */}
                            {activeJenis === 'luaran' && (
                                <div>
                                    <small className="text-slate-500 text-xs font-medium block mb-1">Status Validasi</small>
                                    <select
                                        value={f.data.status}
                                        onChange={(e) => f.setData('status', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Semua Status</option>
                                        <option value="pending">Pending (Menunggu)</option>
                                        <option value="diterima">Diterima / Disetujui</option>
                                        <option value="ditolak">Ditolak</option>
                                    </select>
                                </div>
                            )}

                            {/* Filter Status Bekerja (Khusus Alumni) */}
                            {activeJenis === 'alumni' && (
                                <div>
                                    <small className="text-slate-500 text-xs font-medium block mb-1">Status Keterserapan Kerja</small>
                                    <select
                                        value={f.data.status_pekerjaan}
                                        onChange={(e) => f.setData('status_pekerjaan', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Semua Status Kerja</option>
                                        <option value="Bekerja">Bekerja</option>
                                        <option value="Wirausaha">Wirausaha</option>
                                        <option value="Melanjutkan Studi">Melanjutkan Studi</option>
                                        <option value="Belum Bekerja">Belum Bekerja</option>
                                    </select>
                                </div>
                            )}

                            {/* Filter Angkatan TS (Khusus Mahasiswa) */}
                            {activeJenis === 'mahasiswa' && (
                                <div>
                                    <small className="text-slate-500 text-xs font-medium block mb-1">Angkatan (TS)</small>
                                    <select
                                        value={f.data.angkatan}
                                        onChange={(e) => f.setData('angkatan', e.target.value)}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Semua Tahun Semester</option>
                                        {ANGKATAN_UNPAM.map((ts) => (
                                            <option key={ts} value={ts}>{ts}</option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {/* Filter Tahun / TS (Khusus Nomor Surat & Luaran) */}
                            {['nomor_surat', 'luaran'].includes(activeJenis) && (
                                <div>
                                    <small className="text-slate-500 text-xs font-medium block mb-1">
                                        {activeJenis === 'luaran' ? 'Tahun Perolehan (TS)' : 'Tahun Dokumen'}
                                    </small>
                                    <input
                                        type={activeJenis === 'luaran' ? 'text' : 'number'}
                                        list={activeJenis === 'luaran' ? 'daftar-ts-laporan' : undefined}
                                        value={f.data.tahun}
                                        onChange={(e) => f.setData('tahun', e.target.value)}
                                        placeholder={activeJenis === 'luaran' ? 'Contoh: 2024/2025 Ganjil' : 'Contoh: 2026'}
                                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    {activeJenis === 'luaran' && (
                                        <datalist id="daftar-ts-laporan">
                                            {ANGKATAN_UNPAM.map((ts) => (
                                                <option key={ts} value={ts} />
                                            ))}
                                        </datalist>
                                    )}
                                </div>
                            )}

                            <div className="flex items-end">
                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-[#2563eb] px-5 py-2 text-sm font-bold text-white shadow-sm hover:bg-blue-700 transition"
                                >
                                    <i className="bi bi-filter mr-1.5" />
                                    Tampilkan Laporan
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            {/* Tabel Data Rekapitulasi */}
            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                        <h4 className="font-bold text-slate-800 text-base">{activeMeta.label}</h4>
                        <small className="text-slate-500">{activeMeta.desc}</small>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        Total Terdata: {paginator?.total ?? rows.length} Baris
                    </span>
                </div>

                {!jenis ? (
                    <p className="py-12 text-center text-sm text-slate-500">
                        Silakan pilih kategori laporan dan tekan tombol <strong>Tampilkan Laporan</strong>.
                    </p>
                ) : (
                    <>
                        <DataTable
                            searchable={false}
                            paginate={false}
                            data={rows}
                            columns={columnsFor(activeJenis)}
                            emptyTitle="Tidak ada data laporan"
                            emptyDescription="Tidak ada catatan data yang sesuai dengan parameter filter yang Anda pilih."
                        />
                        <Pagination paginator={paginator} />
                    </>
                )}
            </div>
        </AdminLayout>
    );
}
