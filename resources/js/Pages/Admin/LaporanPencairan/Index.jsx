import { useMemo, useState } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Modal from '../../../Components/Modal';
import MahasiswaSelect from '../../../Components/MahasiswaSelect';
import { confirmAction } from '../../../lib/confirm';
import { formatRupiah } from '../../../lib/paperSizes';
import { ANGKATAN_UNPAM } from '../../../lib/indonesiaCities';

export default function Index({
    pencairan = [],
    stats = {},
    rekapPeriode = [],
    periodeList = [],
    mahasiswaOptions = [],
    filters = {},
}) {
    const { auth } = usePage().props;
    const role = auth?.user?.role || 'admin';
    const canMutate = role === 'admin' || role === 'staff';
    const canDelete = role === 'admin';

    const rows = Array.isArray(pencairan) ? pencairan : [];
    const periodeCharts = Array.isArray(rekapPeriode) ? rekapPeriode : [];

    const [search, setSearch] = useState(filters?.search || '');
    const [kategori, setKategori] = useState(filters?.kategori || '');
    const [periode, setPeriode] = useState(filters?.periode || '');
    const [status, setStatus] = useState(filters?.status || '');
    const [createOpen, setCreateOpen] = useState(false);
    const [buktiUrl, setBuktiUrl] = useState(null);
    const [verifyTarget, setVerifyTarget] = useState(null);

    const form = useForm({
        idMahasiswa: '',
        kategori_dana: 'Beasiswa',
        nama_program: 'Beasiswa Sasmita Jaya Group',
        periode: ANGKATAN_UNPAM[0] || '2026/2027 Ganjil',
        tanggal_terima: new Date().toISOString().substring(0, 10),
        nominal: '',
        metode_pencairan: 'Transfer Bank',
        foto_bukti: null,
        catatan: '',
    });

    const verifyForm = useForm({
        status_verifikasi: 'terverifikasi',
        nominal: '',
        tanggal_terima: '',
        catatan: '',
    });

    const filteredRows = useMemo(() => {
        return rows.filter((r) => {
            if (kategori && r.kategori_dana !== kategori) return false;
            if (periode && r.periode !== periode) return false;
            if (status && r.status_verifikasi !== status) return false;
            if (search.trim()) {
                const needle = search.trim().toLowerCase();
                if (
                    !String(r.nama_program || '').toLowerCase().includes(needle) &&
                    !String(r.mahasiswa?.nama || '').toLowerCase().includes(needle) &&
                    !String(r.mahasiswa?.nim || '').toLowerCase().includes(needle)
                ) {
                    return false;
                }
            }
            return true;
        });
    }, [rows, search, kategori, periode, status]);

    const filteredTotal = useMemo(
        () => filteredRows.filter((r) => r.status_verifikasi === 'terverifikasi').reduce((acc, r) => acc + Number(r.nominal || 0), 0),
        [filteredRows]
    );

    const maxChartVal = Math.max(1, ...periodeCharts.map((p) => Number(p.total || 0)));

    const buildQueryParams = () => {
        const params = new URLSearchParams();
        if (kategori) params.set('kategori', kategori);
        if (periode) params.set('periode', periode);
        if (status) params.set('status', status);
        if (search) params.set('search', search);
        const qs = params.toString();
        return qs ? `?${qs}` : '';
    };

    const submitCreate = (e) => {
        e.preventDefault();
        form.post('/admin/laporan-pencairan-uang', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setCreateOpen(false);
                form.reset('nominal', 'foto_bukti', 'catatan');
            },
        });
    };

    const openVerify = (item) => {
        setVerifyTarget(item);
        verifyForm.setData({
            status_verifikasi: item.status_verifikasi || 'terverifikasi',
            nominal: item.nominal || '',
            tanggal_terima: item.tanggal_terima || '',
            catatan: item.catatan || '',
        });
    };

    const submitVerify = (e) => {
        e.preventDefault();
        if (!verifyTarget) return;
        verifyForm.post(`/admin/laporan-pencairan-uang/${verifyTarget.id}/verifikasi`, {
            preserveScroll: true,
            onSuccess: () => setVerifyTarget(null),
        });
    };

    const handleDelete = (item) => {
        confirmAction({
            title: 'Hapus Catatan Pencairan Uang',
            message: `Hapus transaksi pencairan "${item.nama_program}" untuk ${item.mahasiswa?.nama || 'mahasiswa'}?`,
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/admin/laporan-pencairan-uang/${item.id}`),
        });
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#2196f3]';

    return (
        <AdminLayout title="Laporan Pencairan Uang Beasiswa & Dana Pelatihan">
            <PageHeader
                title="Laporan Pencairan Uang (Beasiswa & Dana Pelatihan)"
                subtitle="Pencatatan lengkap tanggal penerimaan, nominal, foto bukti penerimaan dana, serta ekspor laporan resmi admin."
                actions={[
                    ...(canMutate
                        ? [{ label: 'Catat Pencairan Dana', icon: 'bi-plus-lg', onClick: () => setCreateOpen(true), variant: 'primary' }]
                        : []),
                    { label: 'Cetak PDF Resmi', icon: 'bi-file-earmark-pdf-fill', href: `/admin/laporan-pencairan-uang/pdf${buildQueryParams()}`, external: true, variant: 'secondary' },
                    { label: 'Export CSV', icon: 'bi-download', href: `/admin/laporan-pencairan-uang/export${buildQueryParams()}`, external: true, variant: 'secondary' },
                ]}
            />

            {/* KPI Summary Cards (Klik untuk Filter Instan) */}
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-5 mb-6">
                {[
                    { key: 'all', label: 'Total Cair Terverifikasi', val: formatRupiah(stats.totalNominal || 0), sub: `${stats.totalTransaksi || 0} transaksi • ${stats.totalPenerimaUnik || 0} mhs`, icon: 'bi-cash-stack', color: 'text-emerald-700 bg-emerald-50', active: !kategori && !status },
                    { key: 'Beasiswa', label: 'Dana Beasiswa', val: formatRupiah(stats.totalBeasiswa || 0), sub: 'ADiK & Yayasan Sasmita', icon: 'bi-award-fill', color: 'text-blue-700 bg-blue-50', active: kategori === 'Beasiswa' },
                    { key: 'Dana Pelatihan', label: 'Dana Pelatihan', val: formatRupiah(stats.totalPelatihan || 0), sub: 'Sertifikasi, Workshop, JBI', icon: 'bi-tools', color: 'text-indigo-700 bg-indigo-50', active: kategori === 'Dana Pelatihan' },
                    { key: 'Bantuan Lainnya', label: 'Bantuan Lainnya', val: formatRupiah(stats.totalLainnya || 0), sub: 'Lomba & akomodasi khusus', icon: 'bi-wallet2', color: 'text-teal-700 bg-teal-50', active: kategori === 'Bantuan Lainnya' },
                    { key: 'pending', label: 'Menunggu Verifikasi', val: stats.menungguVerifikasi || 0, sub: 'Laporan dari mahasiswa', icon: 'bi-clock-history', color: 'text-amber-700 bg-amber-50', active: status === 'menunggu_verifikasi' },
                ].map((c) => (
                    <button
                        key={c.key}
                        type="button"
                        onClick={() => {
                            if (c.key === 'all') {
                                setKategori('');
                                setStatus('');
                            } else if (c.key === 'pending') {
                                setStatus((s) => (s === 'menunggu_verifikasi' ? '' : 'menunggu_verifikasi'));
                            } else {
                                setKategori((k) => (k === c.key ? '' : c.key));
                            }
                        }}
                        className={`text-left rounded-2xl border bg-white p-4 shadow-xs transition cursor-pointer hover:shadow-md ${
                            c.active ? 'border-[#2196f3] ring-2 ring-[#2196f3]/20' : 'border-slate-200/80'
                        }`}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold text-slate-500 uppercase">{c.label}</span>
                            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm ${c.color}`}>
                                <i className={`bi ${c.icon}`} />
                            </span>
                        </div>
                        <div className="mt-1.5 text-lg font-black text-slate-800 truncate">{c.val}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5 truncate">{c.sub}</div>
                    </button>
                ))}
            </div>

            {/* Grafik Interaktif Per Periode TS */}
            {periodeCharts.length > 0 && (
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs mb-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div>
                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <i className="bi bi-bar-chart-fill text-[#2196f3]" />
                                Distribusi Pencairan Uang per Periode Tahun Semester (TS)
                            </h3>
                            <p className="text-xs text-slate-500">Klik baris periode untuk memfilter transaksi.</p>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600">
                            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-[#2196f3]" /> Beasiswa</span>
                            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-indigo-500" /> Dana Pelatihan</span>
                            <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded bg-emerald-500" /> Lainnya</span>
                        </div>
                    </div>
                    <div className="space-y-3">
                        {periodeCharts.map((p) => {
                            const wB = (p.Beasiswa / maxChartVal) * 100;
                            const wP = (p['Dana Pelatihan'] / maxChartVal) * 100;
                            const wL = (p['Bantuan Lainnya'] / maxChartVal) * 100;
                            return (
                                <div
                                    key={p.periode}
                                    onClick={() => setPeriode((cur) => (cur === p.periode ? '' : p.periode))}
                                    className={`rounded-xl border p-2.5 cursor-pointer transition ${
                                        periode === p.periode ? 'border-[#2196f3] bg-blue-50/40' : 'border-slate-100 hover:bg-slate-50'
                                    }`}
                                >
                                    <div className="flex items-center justify-between text-xs mb-1">
                                        <span className="font-bold text-slate-800">{p.periode} ({p.count} trx)</span>
                                        <span className="font-black text-slate-900">{formatRupiah(p.total)}</span>
                                    </div>
                                    <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden flex">
                                        {wB > 0 && <div className="bg-[#2196f3] h-full" style={{ width: `${wB}%` }} title={`Beasiswa: ${formatRupiah(p.Beasiswa)}`} />}
                                        {wP > 0 && <div className="bg-indigo-500 h-full" style={{ width: `${wP}%` }} title={`Dana Pelatihan: ${formatRupiah(p['Dana Pelatihan'])}`} />}
                                        {wL > 0 && <div className="bg-emerald-500 h-full" style={{ width: `${wL}%` }} title={`Lainnya: ${formatRupiah(p['Bantuan Lainnya'])}`} />}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Tabel Transaksi Pencairan Uang */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-4">
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="lg:col-span-2 relative">
                        <i className="bi bi-search absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Cari nama mahasiswa, NIM, atau nama program..."
                            className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-3 text-xs outline-none focus:border-[#2196f3]"
                        />
                    </div>
                    <select value={kategori} onChange={(e) => setKategori(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
                        <option value="">Semua Kategori Dana</option>
                        <option value="Beasiswa">Beasiswa</option>
                        <option value="Dana Pelatihan">Dana Pelatihan</option>
                        <option value="Bantuan Lainnya">Bantuan Lainnya</option>
                    </select>
                    <select value={periode} onChange={(e) => setPeriode(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs">
                        <option value="">Semua Periode TS</option>
                        {periodeList.map((pr) => <option key={pr} value={pr}>{pr}</option>)}
                    </select>
                    <div className="flex gap-1.5">
                        <select value={status} onChange={(e) => setStatus(e.target.value)} className="flex-1 rounded-xl border border-slate-200 px-2.5 py-2 text-xs">
                            <option value="">Semua Status</option>
                            <option value="terverifikasi">Terverifikasi</option>
                            <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                            <option value="ditolak">Ditolak</option>
                        </select>
                        {(search || kategori || periode || status) && (
                            <button
                                type="button"
                                onClick={() => { setSearch(''); setKategori(''); setPeriode(''); setStatus(''); }}
                                className="rounded-xl bg-slate-100 px-2.5 text-xs font-bold text-slate-600 hover:bg-slate-200 cursor-pointer"
                            >
                                <i className="bi bi-arrow-counterclockwise" />
                            </button>
                        )}
                    </div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 px-1">
                    <span>Menampilkan <strong>{filteredRows.length}</strong> transaksi</span>
                    <span>Total Terverifikasi (Filter): <strong className="text-emerald-700">{formatRupiah(filteredTotal)}</strong></span>
                </div>

                <DataTable
                    data={filteredRows}
                    paginate={true}
                    perPage={15}
                    columns={[
                        {
                            key: 'tanggal_terima',
                            label: 'Tgl Penerimaan',
                            render: (r) => (
                                <div className="whitespace-nowrap text-xs font-bold text-slate-700">
                                    <i className="bi bi-calendar-check text-[#2196f3] mr-1" />
                                    {r.tanggal_terima ? new Date(r.tanggal_terima).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                                </div>
                            ),
                        },
                        {
                            key: 'mahasiswa.nama',
                            label: 'Mahasiswa Penerima',
                            render: (r) => (
                                <div>
                                    <div className="font-bold text-slate-800">{r.mahasiswa?.nama || '-'}</div>
                                    <div className="text-xs text-slate-500 font-mono">{r.mahasiswa?.nim || '-'} • {r.mahasiswa?.jurusan || '-'}</div>
                                </div>
                            ),
                        },
                        {
                            key: 'kategori_dana',
                            label: 'Jenis & Program Dana',
                            render: (r) => (
                                <div className="space-y-1">
                                    <span className={`inline-block rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                                        r.kategori_dana === 'Beasiswa' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                                        r.kategori_dana === 'Dana Pelatihan' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' :
                                        'bg-teal-50 text-teal-700 border border-teal-200'
                                    }`}>
                                        {r.kategori_dana}
                                    </span>
                                    <div className="text-xs font-semibold text-slate-800">{r.nama_program}</div>
                                    <div className="text-[11px] text-slate-500">
                                        {r.periode || '-'} • {r.metode_pencairan}
                                    </div>
                                    {r.catatan && <div className="text-[11px] text-slate-400 italic">{r.catatan}</div>}
                                </div>
                            ),
                        },
                        {
                            key: 'nominal',
                            label: 'Jumlah Diterima',
                            render: (r) => (
                                <div className="font-black text-emerald-700 text-sm whitespace-nowrap">
                                    {formatRupiah(r.nominal)}
                                </div>
                            ),
                        },
                        {
                            key: 'status_verifikasi',
                            label: 'Status & Foto Bukti',
                            render: (r) => (
                                <div className="space-y-1.5">
                                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                        r.status_verifikasi === 'terverifikasi' ? 'bg-emerald-100 text-emerald-800' :
                                        r.status_verifikasi === 'ditolak' ? 'bg-rose-100 text-rose-700' :
                                        'bg-amber-100 text-amber-800'
                                    }`}>
                                        {r.status_verifikasi === 'terverifikasi' ? 'Terverifikasi' : r.status_verifikasi === 'ditolak' ? 'Ditolak' : 'Menunggu Verifikasi'}
                                    </span>
                                    <div>
                                        {r.foto_bukti ? (
                                            <button
                                                type="button"
                                                onClick={() => setBuktiUrl(`/file/privat/pencairan/${r.id}`)}
                                                className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                                            >
                                                <i className="bi bi-image" /> Lihat Foto Bukti
                                            </button>
                                        ) : (
                                            <span className="text-[11px] text-rose-500 font-medium">Belum ada foto bukti</span>
                                        )}
                                    </div>
                                </div>
                            ),
                        },
                        ...(canMutate
                            ? [
                                  {
                                      label: 'Aksi',
                                      className: 'text-right',
                                      render: (r) => (
                                          <div className="flex items-center justify-end gap-1.5">
                                              <button
                                                  type="button"
                                                  onClick={() => openVerify(r)}
                                                  className="rounded-lg bg-slate-800 hover:bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer"
                                              >
                                                  Verifikasi
                                              </button>
                                              {canDelete && (
                                                  <button
                                                      type="button"
                                                      onClick={() => handleDelete(r)}
                                                      className="rounded-lg bg-rose-50 px-2 py-1.5 text-rose-600 hover:bg-rose-100 cursor-pointer"
                                                      title="Hapus"
                                                  >
                                                      <i className="bi bi-trash" />
                                                  </button>
                                              )}
                                          </div>
                                      ),
                                  },
                              ]
                            : []),
                    ]}
                    emptyTitle="Belum ada pencatatan penerimaan beasiswa atau dana pelatihan"
                />
            </div>

            {/* Modal Catat Pencairan Dana Baru */}
            <Modal open={createOpen} show={createOpen} onClose={() => setCreateOpen(false)} title="Catat Pencairan Beasiswa / Dana Pelatihan" maxWidth="xl">
                <form onSubmit={submitCreate} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Mahasiswa Penerima <span className="text-rose-500">*</span></label>
                        <MahasiswaSelect
                            options={mahasiswaOptions}
                            value={form.data.idMahasiswa}
                            onChange={(v) => form.setData('idMahasiswa', v)}
                            placeholder="Cari nama atau NIM mahasiswa..."
                            required
                        />
                        {form.errors.idMahasiswa && <p className="mt-1 text-xs text-rose-500">{form.errors.idMahasiswa}</p>}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori Dana <span className="text-rose-500">*</span></label>
                            <select
                                value={form.data.kategori_dana}
                                onChange={(e) => form.setData('kategori_dana', e.target.value)}
                                className={inputClass}
                            >
                                <option value="Beasiswa">Beasiswa</option>
                                <option value="Dana Pelatihan">Dana Pelatihan</option>
                                <option value="Bantuan Lainnya">Bantuan Lainnya</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Periode (TS)</label>
                            <input
                                list="ts-pencairan-options"
                                value={form.data.periode}
                                onChange={(e) => form.setData('periode', e.target.value)}
                                className={inputClass}
                            />
                            <datalist id="ts-pencairan-options">
                                {ANGKATAN_UNPAM.map((a) => <option key={a} value={a} />)}
                            </datalist>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Program / Keperluan <span className="text-rose-500">*</span></label>
                        <input
                            type="text"
                            required
                            value={form.data.nama_program}
                            onChange={(e) => form.setData('nama_program', e.target.value)}
                            placeholder="Contoh: Pencairan Beasiswa Sasmita Jaya / Pelatihan JBI"
                            className={inputClass}
                        />
                    </div>

                    <div className="grid sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Terima <span className="text-rose-500">*</span></label>
                            <input
                                type="date"
                                required
                                value={form.data.tanggal_terima}
                                onChange={(e) => form.setData('tanggal_terima', e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal (Rp) <span className="text-rose-500">*</span></label>
                            <input
                                type="number"
                                min="1000"
                                required
                                value={form.data.nominal}
                                onChange={(e) => form.setData('nominal', e.target.value)}
                                placeholder="Contoh: 1500000"
                                className={inputClass}
                            />
                            {form.data.nominal > 0 && (
                                <span className="text-[11px] font-bold text-emerald-700 block mt-0.5">{formatRupiah(form.data.nominal)}</span>
                            )}
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Metode Penyerahan</label>
                            <select
                                value={form.data.metode_pencairan}
                                onChange={(e) => form.setData('metode_pencairan', e.target.value)}
                                className={inputClass}
                            >
                                <option value="Transfer Bank">Transfer Bank</option>
                                <option value="Tunai / Penyerahan Langsung">Tunai / Penyerahan Langsung</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Unggah Foto Bukti Uang Diterima</label>
                        <input
                            type="file"
                            accept=".jpg,.jpeg,.png,.webp,.pdf"
                            onChange={(e) => form.setData('foto_bukti', e.target.files[0])}
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-3 file:py-1 file:text-xs file:font-bold file:text-[#2196f3]"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan (Opsional)</label>
                        <textarea
                            rows="2"
                            value={form.data.catatan}
                            onChange={(e) => form.setData('catatan', e.target.value)}
                            className={inputClass}
                        />
                    </div>

                    <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                        <button type="button" onClick={() => setCreateOpen(false)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer">
                            Batal
                        </button>
                        <button type="submit" disabled={form.processing} className="rounded-xl bg-[#2196f3] px-5 py-2 text-xs font-bold text-white hover:bg-[#1976d2] cursor-pointer">
                            {form.processing ? 'Menyimpan...' : 'Simpan Pencairan'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Verifikasi Pencairan Mahasiswa */}
            <Modal open={Boolean(verifyTarget)} show={Boolean(verifyTarget)} onClose={() => setVerifyTarget(null)} title="Verifikasi Penerimaan Dana">
                {verifyTarget && (
                    <form onSubmit={submitVerify} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3 text-xs">
                            <div className="font-bold text-slate-800">{verifyTarget.mahasiswa?.nama} ({verifyTarget.mahasiswa?.nim})</div>
                            <div className="text-slate-600">{verifyTarget.kategori_dana} — {verifyTarget.nama_program}</div>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Status Verifikasi</label>
                                <select
                                    value={verifyForm.data.status_verifikasi}
                                    onChange={(e) => verifyForm.setData('status_verifikasi', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="terverifikasi">Terverifikasi Sah</option>
                                    <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
                                    <option value="ditolak">Ditolak</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">Tanggal Terima</label>
                                <input
                                    type="date"
                                    value={verifyForm.data.tanggal_terima}
                                    onChange={(e) => verifyForm.setData('tanggal_terima', e.target.value)}
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Nominal Diterima (Rp)</label>
                            <input
                                type="number"
                                min="1000"
                                value={verifyForm.data.nominal}
                                onChange={(e) => verifyForm.setData('nominal', e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Verifikator</label>
                            <textarea
                                rows="2"
                                value={verifyForm.data.catatan}
                                onChange={(e) => verifyForm.setData('catatan', e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                            <button type="button" onClick={() => setVerifyTarget(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 cursor-pointer">
                                Batal
                            </button>
                            <button type="submit" disabled={verifyForm.processing} className="rounded-xl bg-[#2196f3] px-5 py-2 text-xs font-bold text-white cursor-pointer">
                                Simpan Verifikasi
                            </button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* Lightbox Preview Foto Bukti */}
            <Modal open={Boolean(buktiUrl)} show={Boolean(buktiUrl)} onClose={() => setBuktiUrl(null)} title="Foto Bukti Penerimaan Uang" maxWidth="2xl">
                {buktiUrl && (
                    <div className="space-y-4">
                        {buktiUrl.toLowerCase().endsWith('.pdf') ? (
                            <iframe src={buktiUrl} className="w-full h-[65vh] rounded-xl border border-slate-200" title="Bukti PDF" />
                        ) : (
                            <img src={buktiUrl} alt="Foto Bukti Penerimaan Uang" className="w-full max-h-[65vh] object-contain rounded-xl border border-slate-200 bg-slate-50" />
                        )}
                        <div className="flex justify-end gap-2">
                            <a href={buktiUrl} target="_blank" rel="noreferrer" className="rounded-xl bg-[#2196f3] px-4 py-2 text-xs font-bold text-white">
                                <i className="bi bi-download mr-1" /> Unduh Bukti
                            </a>
                            <button type="button" onClick={() => setBuktiUrl(null)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600">
                                Tutup
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </AdminLayout>
    );
}
