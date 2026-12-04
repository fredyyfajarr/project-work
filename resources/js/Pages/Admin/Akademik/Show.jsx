import { useState } from 'react';
import { Link, router, useForm, usePoll } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Modal from '../../../Components/Modal';
import { route } from '../../../lib/route';
import { confirmAction } from '../../../lib/confirm';

export default function Show({ mahasiswa = {}, riwayat = [], akademik = null }) {
    usePoll(3000, {
        preserveScroll: true,
        preserveState: true,
    });

    const m = mahasiswa || {};
    const rows = Array.isArray(riwayat) ? riwayat : (Array.isArray(akademik) ? akademik : []);
    const form = useForm({ idMahasiswa: m.idMahasiswa || '', semester: '', ips: '', ipk: '' });
    const [editItem, setEditItem] = useState(null);
    const editForm = useForm({ idMahasiswa: m.idMahasiswa || '', semester: '', ips: '', ipk: '' });

    // Verifikasi KHS
    const [verifItem, setVerifItem] = useState(null);
    const verifForm = useForm({ status: 'valid', catatan: '' });

    // Hitung proyeksi IPK kumulatif live (Σ IPS / Jumlah Semester Ditempuh)
    const calculateProjectedIpk = (newSemester, newIps) => {
        const ipsVal = parseFloat(newIps);
        if (isNaN(ipsVal) || ipsVal < 0 || ipsVal > 4) return null;

        const currentOther = rows.filter((r) => String(r.semester) !== String(newSemester));
        const allIps = [...currentOther.map((r) => parseFloat(r.ips)).filter((v) => !isNaN(v)), ipsVal];
        if (allIps.length === 0) return ipsVal.toFixed(2);

        const sum = allIps.reduce((acc, val) => acc + val, 0);
        return (sum / allIps.length).toFixed(2);
    };

    const previewIpk = calculateProjectedIpk(form.data.semester, form.data.ips);

    const calculateEditProjectedIpk = (newSemester, newIps) => {
        const ipsVal = parseFloat(newIps);
        if (isNaN(ipsVal) || ipsVal < 0 || ipsVal > 4) return null;

        const otherList = rows.filter((r) => r.idAkademik !== editItem?.idAkademik && String(r.semester) !== String(newSemester));
        const allIps = [...otherList.map((r) => parseFloat(r.ips)).filter((v) => !isNaN(v)), ipsVal];
        if (allIps.length === 0) return ipsVal.toFixed(2);

        const sum = allIps.reduce((acc, val) => acc + val, 0);
        return (sum / allIps.length).toFixed(2);
    };

    const editPreviewIpk = calculateEditProjectedIpk(editForm.data.semester, editForm.data.ips);

    const submit = (e) => {
        e.preventDefault();
        form.transform((data) => ({
            ...data,
            ipk: previewIpk || data.ips,
        })).post(route('akademik.store'), {
            onSuccess: () => form.reset('semester', 'ips', 'ipk'),
        });
    };

    const startEdit = (r) => {
        setEditItem(r);
        editForm.setData({
            idMahasiswa: m.idMahasiswa || '',
            semester: r?.semester ?? '',
            ips: r?.ips ?? '',
            ipk: r?.ipk ?? '',
        });
    };

    const submitEdit = (e) => {
        e.preventDefault();
        if (!editItem) return;
        editForm.transform((data) => ({
            ...data,
            ipk: editPreviewIpk || data.ips,
        })).put(`/admin/akademik/${editItem.idAkademik}`, {
            onSuccess: () => setEditItem(null),
        });
    };

    const hapus = (id) => {
        confirmAction({
            title: 'Hapus Data Akademik',
            message: 'Apakah Anda yakin ingin menghapus data akademik semester ini? Seluruh IPK kumulatif akan dihitung ulang secara otomatis.',
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/admin/akademik/${id}`),
        });
    };

    const openVerifikasi = (r, defaultStatus = 'valid') => {
        setVerifItem(r);
        verifForm.setData({
            status: defaultStatus || r.statusVerifikasi || 'valid',
            catatan: r.catatanVerifikasi || '',
        });
    };

    const submitVerifikasi = (e) => {
        e.preventDefault();
        if (!verifItem) return;
        verifForm.post(route('akademik.verifikasi', verifItem.idAkademik), {
            preserveScroll: true,
            onSuccess: () => setVerifItem(null),
        });
    };

    const quickApprove = (r) => {
        confirmAction({
            title: 'Setujui Bukti KHS',
            message: `Setujui berkas KHS Semester ${r.semester} untuk mahasiswa ${m.nama} sebagai data valid?`,
            confirmText: 'Ya, Setujui',
            type: 'primary',
            onConfirm: () => {
                router.post(route('akademik.verifikasi', r.idAkademik), {
                    status: 'valid',
                    catatan: null,
                }, { preserveScroll: true });
            },
        });
    };

    return (
        <AdminLayout title="Kelola Akademik">
            <PageHeader
                title="Kelola Akademik"
                subtitle="Riwayat akademik mahasiswa per semester. Perhitungan IPK kumulatif dikalkulasi secara otomatis oleh sistem."
                actions={[{ label: 'Kembali', href: route('akademik.index'), variant: 'secondary' }]}
            />
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 shadow-sm">
                <div className="flex items-center gap-3.5">
                    {m.fotoProfil ? (
                        <img
                            src={`/file/privat/profil/${m.idMahasiswa}/aktif`}
                            alt={m.nama}
                            className="h-14 w-14 shrink-0 rounded-2xl object-cover border-2 border-slate-200 shadow-xs"
                        />
                    ) : (
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-2xl font-bold text-white shadow-xs">
                            {String(m.nama || '?').slice(0, 1).toUpperCase()}
                        </div>
                    )}
                    <div>
                        <h4 className="font-bold text-slate-800 text-base">{m.nama || '-'}</h4>
                        <p className="text-xs text-slate-500 mt-1">
                            NIM: <strong className="text-slate-700 font-mono">{m.nim || '-'}</strong> • Program Studi: <strong className="text-slate-700">{m.jurusan || '-'}</strong>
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

            <form onSubmit={submit} className="mb-4 rounded-3xl bg-white p-4 shadow-sm">
                <div className="flex items-center justify-between">
                    <h5 className="font-bold">Tambah Data Akademik</h5>
                    <span className="text-xs text-slate-400">
                        <i className="bi bi-info-circle text-blue-500 mr-1" />
                        IPK otomatis dihitung: total IPS dibagi jumlah semester
                    </span>
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-4">
                    <div>
                        <label className="text-sm font-semibold">Semester</label>
                        <input
                            type="number"
                            min="1"
                            max="14"
                            placeholder="Contoh: 1"
                            value={form.data.semester}
                            onChange={(e) => form.setData('semester', e.target.value)}
                            required
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#2563eb]"
                        />
                    </div>
                    <div>
                        <label className="text-sm font-semibold">IPS (Indeks Prestasi Semester)</label>
                        <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="4"
                            placeholder="0.00 - 4.00"
                            value={form.data.ips}
                            onChange={(e) => form.setData('ips', e.target.value)}
                            required
                            className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#2563eb]"
                        />
                    </div>
                    <div>
                        <div className="flex items-center justify-between">
                            <label className="text-sm font-semibold text-slate-700">IPK Kumulatif</label>
                            <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                                Otomatis Sistem
                            </span>
                        </div>
                        <div className="relative mt-1">
                            <input
                                type="text"
                                readOnly
                                disabled
                                value={previewIpk ? `${previewIpk} (Prediksi Otomatis)` : 'Otomatis dihitung sistem'}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-bold text-blue-700 cursor-not-allowed select-none"
                            />
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                                <i className="bi bi-calculator text-blue-500 mr-1" />
                                Σ IPS / Smt
                            </div>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-400">
                            Tidak perlu input manual. Dihitung kumulatif dari seluruh semester.
                        </p>
                    </div>
                    <div className="flex items-end pb-4">
                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 cursor-pointer transition disabled:opacity-50"
                        >
                            + Tambah
                        </button>
                    </div>
                </div>
            </form>

            <div className="rounded-3xl bg-white p-4 shadow-sm">
                <DataTable
                    perPage={10}
                    data={rows}
                    columns={[
                        { key: 'semester', label: 'Semester', render: (r) => `Semester ${r?.semester ?? '-'}` },
                        { key: 'ips', label: 'IPS', render: (r) => Number(r?.ips ?? 0).toFixed(2) },
                        {
                            key: 'ipk',
                            label: 'IPK Kumulatif',
                            render: (r) => (
                                <span className="inline-flex items-center gap-1 font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg text-xs">
                                    <i className="bi bi-check2-circle text-[11px]" />
                                    {Number(r?.ipk ?? 0).toFixed(2)}
                                </span>
                            ),
                        },
                        {
                            key: 'statusVerifikasi',
                            label: 'Verifikasi KHS',
                            render: (r) => {
                                const status = r?.statusVerifikasi || 'valid';
                                return (
                                    <div className="flex flex-col gap-1.5 items-start">
                                        <div className="flex items-center gap-2">
                                            {status === 'valid' && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
                                                    <i className="bi bi-patch-check-fill text-emerald-600 text-[10px]" /> Terverifikasi
                                                </span>
                                            )}
                                            {status === 'pending' && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200">
                                                    <i className="bi bi-clock-history text-amber-600 text-[10px]" /> Menunggu ACC
                                                </span>
                                            )}
                                            {status === 'ditolak' && (
                                                <span
                                                    className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 border border-rose-200"
                                                    title={r?.catatanVerifikasi || ''}
                                                >
                                                    <i className="bi bi-x-circle-fill text-rose-600 text-[10px]" /> Ditolak
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            {r?.fileKhs && (
                                                <a
                                                    href={`/file/privat/khs/${r.idAkademik}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2 py-0.5 text-xs font-semibold text-[#2196f3] hover:bg-blue-100"
                                                >
                                                    <i className="bi bi-file-earmark-pdf" /> Lihat KHS
                                                </a>
                                            )}
                                            {status === 'pending' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => quickApprove(r)}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2 py-0.5 text-xs font-bold text-white transition cursor-pointer"
                                                        title="Setujui Bukti KHS"
                                                    >
                                                        <i className="bi bi-check-lg" /> ACC
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => openVerifikasi(r, 'ditolak')}
                                                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2 py-0.5 text-xs font-bold transition cursor-pointer"
                                                        title="Tolak Bukti KHS"
                                                    >
                                                        <i className="bi bi-x-lg" /> Tolak
                                                    </button>
                                                </>
                                            )}
                                            {status !== 'pending' && (
                                                <button
                                                    type="button"
                                                    onClick={() => openVerifikasi(r)}
                                                    className="text-[11px] text-slate-500 hover:text-slate-800 underline cursor-pointer"
                                                >
                                                    Ubah Status
                                                </button>
                                            )}
                                        </div>

                                        {r?.catatanVerifikasi && (
                                            <p className="text-[11px] text-slate-500 line-clamp-1 max-w-[200px]" title={r.catatanVerifikasi}>
                                                Catatan: {r.catatanVerifikasi}
                                            </p>
                                        )}
                                    </div>
                                );
                            },
                        },
                        {
                            label: 'Aksi',
                            render: (r) => (
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => startEdit(r)}
                                        title="Edit Nilai Semester"
                                        className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 hover:text-amber-700 transition cursor-pointer"
                                    >
                                        <i className="bi bi-pencil-square text-base leading-none" />
                                    </button>
                                    <button
                                        onClick={() => hapus(r?.idAkademik)}
                                        title="Hapus Data Semester Ini"
                                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
                                    >
                                        <i className="bi bi-trash text-base leading-none" />
                                    </button>
                                </div>
                            ),
                        },
                    ]}
                />
                <Link href={route('akademik.index')} className="mt-3 inline-block text-sm text-[#2563eb] hover:underline">
                    ← Kembali ke daftar
                </Link>
            </div>

            {/* Modal Edit Nilai */}
            {editItem && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                            <div>
                                <h4 className="font-bold text-slate-800">Edit Data Akademik</h4>
                                <p className="text-xs text-slate-400">Semester {editItem.semester} - {m.nama}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setEditItem(null)}
                                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 cursor-pointer"
                            >
                                <i className="bi bi-x-lg text-lg" />
                            </button>
                        </div>
                        <form onSubmit={submitEdit} className="mt-4 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Semester</label>
                                <input
                                    type="number"
                                    min="1"
                                    max="14"
                                    value={editForm.data.semester}
                                    onChange={(e) => editForm.setData('semester', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#2563eb]"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">IPS (Indeks Prestasi Semester)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max="4"
                                    value={editForm.data.ips}
                                    onChange={(e) => editForm.setData('ips', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#2563eb]"
                                />
                            </div>
                            <div>
                                <div className="flex items-center justify-between mb-1">
                                    <label className="block text-sm font-semibold text-slate-700">IPK Kumulatif</label>
                                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                                        Sinkronisasi Otomatis
                                    </span>
                                </div>
                                <div className="relative">
                                    <input
                                        type="text"
                                        readOnly
                                        disabled
                                        value={editPreviewIpk ? `${editPreviewIpk} (Prediksi Otomatis)` : (editItem?.ipk ? `${Number(editItem.ipk).toFixed(2)} (Saat ini)` : 'Otomatis dihitung')}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-bold text-blue-700 cursor-not-allowed select-none"
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                                        <i className="bi bi-calculator text-blue-500 mr-1" />
                                        Σ IPS / Smt
                                    </div>
                                </div>
                                <p className="mt-1 text-[11px] text-slate-400">
                                    Saat disimpan, seluruh nilai IPK semester mahasiswa ini akan dihitung ulang secara otomatis.
                                </p>
                            </div>
                            <div className="flex items-center justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setEditItem(null)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={editForm.processing}
                                    className="rounded-xl bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer"
                                >
                                    {editForm.processing ? 'Menyimpan...' : 'Simpan Perubahan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Verifikasi Bukti KHS */}
            {verifItem && (
                <Modal show={true} onClose={() => setVerifItem(null)} title="Verifikasi Bukti KHS Mahasiswa">
                    <form onSubmit={submitVerifikasi} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/70 text-xs">
                            <div className="font-bold text-slate-800 text-sm">{m?.nama}</div>
                            <div className="text-slate-500 mt-0.5">
                                NIM: <span className="font-mono font-semibold">{m?.nim}</span> • Semester: <strong>{verifItem.semester}</strong> • IPS: <strong>{Number(verifItem.ips).toFixed(2)}</strong>
                            </div>
                            {verifItem.fileKhs ? (
                                <div className="mt-2.5 pt-2 border-t border-slate-200 flex items-center justify-between">
                                    <span className="text-slate-600 font-medium">Berkas Bukti KHS Terunggah:</span>
                                    <a
                                        href={`/file/privat/khs/${verifItem.idAkademik}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#2196f3] hover:bg-blue-100"
                                    >
                                        <i className="bi bi-box-arrow-up-right" /> Buka Lembar KHS
                                    </a>
                                </div>
                            ) : (
                                <div className="mt-2 text-slate-400 italic">
                                    Mahasiswa belum mengunggah file bukti KHS.
                                </div>
                            )}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Status Verifikasi *</label>
                            <select
                                value={verifForm.data.status}
                                onChange={(e) => verifForm.setData('status', e.target.value)}
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#2196f3]"
                            >
                                <option value="valid">Valid / Disetujui (Nilai KHS Sesuai)</option>
                                <option value="ditolak">Ditolak / Tidak Sesuai (Perlu Diperbaiki)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Catatan Verifikasi Admin {verifForm.data.status === 'ditolak' && <span className="text-rose-500">*</span>}
                            </label>
                            <textarea
                                value={verifForm.data.catatan}
                                onChange={(e) => verifForm.setData('catatan', e.target.value)}
                                rows="3"
                                placeholder={verifForm.data.status === 'ditolak' ? 'Tuliskan alasan penolakan (misal: lembar KHS buram atau IPS tidak cocok dengan portal MyUNPAM)...' : 'Catatan opsional untuk mahasiswa...'}
                                required={verifForm.data.status === 'ditolak'}
                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-[#2196f3]"
                            />
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setVerifItem(null)}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={verifForm.processing}
                                className={`rounded-xl px-4 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50 ${
                                    verifForm.data.status === 'ditolak' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-emerald-600 hover:bg-emerald-700'
                                }`}
                            >
                                {verifForm.processing ? 'Menyimpan...' : 'Simpan Status Verifikasi'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </AdminLayout>
    );
}
