import { usePoll } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import Badge from '../../../Components/Badge';
import DataTable from '../../../Components/DataTable';

export default function Detail({ m = null, mahasiswa = null, akademik = null }) {
    usePoll(3000, {
        preserveScroll: true,
        preserveState: true,
    });

    const mhs = m || mahasiswa || {};
    const rows = Array.isArray(akademik) ? akademik : (Array.isArray(mhs.akademik) ? mhs.akademik : []);
    const kel = mhs.keluarga || {};

    const latest = rows.length > 0 ? rows[rows.length - 1] : null;
    const latestIpk = latest?.ipk != null ? Number(latest.ipk) : null;
    const isBermasalah = latestIpk !== null && latestIpk < 2.75;
    return (
        <AdminLayout title="Detail Monitoring">
            <PageHeader
                title="Detail Monitoring Mahasiswa"
                subtitle="Pantau capaian IPS, perkembangan IPK kumulatif, dan status evaluasi studi mahasiswa."
                actions={[
                    { label: 'Kembali', href: '/admin/monitoring', variant: 'secondary', icon: 'bi-arrow-left' },
                ]}
            />
            <div className="rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                        {mhs.fotoProfil ? (
                            <img
                                src={`/file/privat/profil/${mhs.idMahasiswa}/aktif`}
                                alt={mhs.nama}
                                className="h-14 w-14 shrink-0 rounded-2xl object-cover border-2 border-slate-200 shadow-xs"
                            />
                        ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-2xl font-bold text-white shadow-xs">
                                {String(mhs.nama || '?').slice(0, 1).toUpperCase()}
                            </div>
                        )}
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className="font-bold text-slate-800 text-base">{mhs.nama || '-'}</h4>
                                <Badge status={mhs.status || 'aktif'} />
                            </div>
                            <p className="text-xs text-slate-500 mt-1">
                                NIM: <strong className="text-slate-700 font-mono">{mhs.nim || '-'}</strong> • Program Studi: <strong className="text-slate-700">{mhs.jurusan || '-'}</strong>
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200 shadow-2xs">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        <span>Live Sync Aktif (Otomatis)</span>
                    </div>
                </div>
                {/* Metrik Analisis Akademik Mahasiswa */}
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">IPK Kumulatif</span>
                        <div className="mt-1 text-xl font-black text-blue-600">
                            {latestIpk !== null ? latestIpk.toFixed(2) : '-'}
                        </div>
                        <span className="text-[10px] text-slate-400">Skala 4.00</span>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">IPS Terakhir</span>
                        <div className="mt-1 text-xl font-black text-indigo-600">
                            {latest?.ips != null ? Number(latest.ips).toFixed(2) : '-'}
                        </div>
                        <span className="text-[10px] text-slate-400">Semester {latest?.semester ?? '-'}</span>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Masa Studi</span>
                        <div className="mt-1 text-xl font-black text-slate-800">
                            {rows.length} Smt
                        </div>
                        <span className="text-[10px] text-slate-400">Status: <strong className="text-emerald-600 uppercase">{mhs?.status || 'Aktif'}</strong></span>
                    </div>

                    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Evaluasi Studi</span>
                        <div className="mt-1">
                            {isBermasalah ? (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-200">
                                    <i className="bi bi-exclamation-triangle-fill" /> Perlu Bimbingan
                                </span>
                            ) : (
                                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                                    <i className="bi bi-check-circle-fill" /> Memenuhi Standar
                                </span>
                            )}
                        </div>
                        <span className="text-[10px] text-slate-400 block mt-1">Standar LLD (&ge; 2.75)</span>
                    </div>
                </div>

                {(kel.namaAyah || kel.namaIbu) && (
                    <div className="mt-3 grid gap-2 text-sm md:grid-cols-2">
                        <div className="rounded-xl bg-slate-50 px-4 py-2.5"><span className="text-slate-500">Ayah: </span><strong>{kel.namaAyah || '-'} ({kel.pekerjaanAyah || '-'})</strong></div>
                        <div className="rounded-xl bg-slate-50 px-4 py-2.5"><span className="text-slate-500">Ibu: </span><strong>{kel.namaIbu || '-'} ({kel.pekerjaanIbu || '-'})</strong></div>
                    </div>
                )}

                <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-3">
                        <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                            Riwayat Capaian Semester & Status Analisis
                        </h5>
                        <span className="text-[11px] text-slate-400">
                            <i className="bi bi-info-circle text-blue-500 mr-1" />
                            Status Kondisi dianalisa otomatis berdasarkan batas kelayakan IPK kumulatif 2.75
                        </span>
                    </div>

                    <DataTable
                        data={rows}
                        searchable={false}
                        columns={[
                            {
                                key: 'semester',
                                label: 'Semester',
                                render: (r) => <span className="font-bold text-xs text-slate-800">Semester {r?.semester ?? '-'}</span>,
                            },
                            {
                                key: 'ips',
                                label: 'IPS',
                                render: (r) => <span className="font-semibold text-xs text-slate-700">{r?.ips != null ? Number(r.ips).toFixed(2) : '-'}</span>,
                            },
                            {
                                key: 'ipk',
                                label: 'IPK Kumulatif',
                                render: (r) => (
                                    <span className="font-bold text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                                        {r?.ipk != null ? Number(r.ipk).toFixed(2) : '-'}
                                    </span>
                                ),
                            },
                            {
                                key: 'statusVerifikasi',
                                label: 'Bukti KHS & Verifikasi',
                                render: (r) => {
                                    const status = r?.statusVerifikasi || 'valid';
                                    return (
                                        <div className="flex flex-col gap-1 items-start">
                                            <div className="flex items-center gap-1.5">
                                                {status === 'valid' && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                                                        <i className="bi bi-patch-check-fill text-emerald-600 text-[10px]" /> Terverifikasi
                                                    </span>
                                                )}
                                                {status === 'pending' && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                                                        <i className="bi bi-clock-history text-amber-600 text-[10px]" /> Menunggu ACC
                                                    </span>
                                                )}
                                                {status === 'ditolak' && (
                                                    <span
                                                        className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700 border border-rose-200"
                                                        title={r?.catatanVerifikasi || ''}
                                                    >
                                                        <i className="bi bi-x-circle-fill text-rose-600 text-[10px]" /> Ditolak
                                                    </span>
                                                )}
                                            </div>
                                            {r?.fileKhs && (
                                                <a
                                                    href={`/file/privat/khs/${r.idAkademik}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-[#2196f3] hover:bg-blue-100"
                                                >
                                                    <i className="bi bi-file-earmark-pdf" /> Lihat Berkas KHS
                                                </a>
                                            )}
                                        </div>
                                    );
                                },
                            },
                            {
                                label: 'Kondisi Studi',
                                render: (r) => {
                                    const val = Number(r?.ipk ?? 4);
                                    return val < 2.75 ? (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200">
                                            <i className="bi bi-exclamation-triangle-fill text-[10px]" /> Bermasalah (&lt; 2.75)
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                            <i className="bi bi-check-circle-fill text-[10px]" /> Aman (&ge; 2.75)
                                        </span>
                                    );
                                },
                            },
                        ]}
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
