import { useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import Modal from '../../../Components/Modal';
import { confirmAction } from '../../../lib/confirm';
import { PAPER_SIZE_OPTIONS, getPaperMeta, printWithPaperSize } from '../../../lib/paperSizes';

export default function Index({ templates = [] }) {
    const list = Array.isArray(templates) ? templates : [];
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [previewTpl, setPreviewTpl] = useState(null);
    const [previewPaperOverride, setPreviewPaperOverride] = useState(null);
    const [previewZoom, setPreviewZoom] = useState(100);

    const form = useForm({
        nama_template: '',
        kode_surat: '',
        perihal: '',
        pejabat_nama: 'Dr. Nani Rusnaeni, S.E., M.M.',
        pejabat_jabatan: 'Kepala Lembaga Layanan Disabilitas',
        pejabat_nip: '0412087501',
        format_nomor: '{nomor}/UNPAM/LLD-{kode}/{bulan}/{tahun}',
        konten_pembuka: '',
        konten_penutup: '',
        syarat_lampiran: '',
        ukuran_kertas: 'A4',
        orientasi: 'portrait',
        urutan: 1,
        status: 'aktif',
    });

    const openCreate = () => {
        setEditing(null);
        form.setData({
            nama_template: '',
            kode_surat: '',
            perihal: '',
            pejabat_nama: 'Dr. Nani Rusnaeni, S.E., M.M.',
            pejabat_jabatan: 'Kepala Lembaga Layanan Disabilitas',
            pejabat_nip: '0412087501',
            format_nomor: '{nomor}/UNPAM/LLD-{kode}/{bulan}/{tahun}',
            konten_pembuka: 'Yang bertanda tangan di bawah ini Kepala Lembaga Layanan Disabilitas (LLD) Universitas Pamulang menerangkan dengan sebenarnya bahwa:',
            konten_penutup: 'Demikian surat keterangan ini kami terbitkan dengan sebenarnya untuk dipergunakan sebagaimana mestinya.',
            syarat_lampiran: '',
            ukuran_kertas: 'A4',
            orientasi: 'portrait',
            urutan: list.length + 1,
            status: 'aktif',
        });
        setModalOpen(true);
    };

    const openEdit = (tpl) => {
        setEditing(tpl);
        form.setData({
            nama_template: tpl.nama_template || '',
            kode_surat: tpl.kode_surat || '',
            perihal: tpl.perihal || '',
            pejabat_nama: tpl.pejabat_nama || '',
            pejabat_jabatan: tpl.pejabat_jabatan || '',
            pejabat_nip: tpl.pejabat_nip || '',
            format_nomor: tpl.format_nomor || '',
            konten_pembuka: tpl.konten_pembuka || '',
            konten_penutup: tpl.konten_penutup || '',
            syarat_lampiran: tpl.syarat_lampiran || '',
            ukuran_kertas: tpl.ukuran_kertas || 'A4',
            orientasi: tpl.orientasi || 'portrait',
            urutan: tpl.urutan || 1,
            status: tpl.status || 'aktif',
        });
        setModalOpen(true);
    };

    const openPreview = (tpl) => {
        setPreviewTpl(tpl);
        setPreviewPaperOverride({
            ukuran_kertas: tpl.ukuran_kertas || 'A4',
            orientasi: tpl.orientasi || 'portrait',
        });
        setPreviewZoom(100);
    };

    const submit = (e) => {
        e.preventDefault();
        if (editing) {
            form.put(`/admin/template-surat/${editing.id}`, {
                onSuccess: () => setModalOpen(false),
            });
        } else {
            form.post('/admin/template-surat', {
                onSuccess: () => setModalOpen(false),
            });
        }
    };

    const hapus = (tpl) => {
        confirmAction({
            title: 'Hapus Template Surat',
            message: `Apakah Anda yakin ingin menghapus template surat "${tpl.nama_template}"?`,
            confirmText: 'Ya, Hapus Template',
            type: 'danger',
            onConfirm: () => router.delete(`/admin/template-surat/${tpl.id}`),
        });
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15';

    return (
        <AdminLayout title="Kelola Template Surat Resmi">
            <PageHeader
                title="Kelola Master Template Surat Resmi"
                subtitle="Atur format, redaksi, kode penomoran, dan pejabat penandatangan surat LLD tanpa perlu hardcode developer."
                actions={[
                    { label: 'Tambah Template Surat', icon: 'bi-plus-lg', onClick: openCreate },
                ]}
            />

            {/* Info Petunjuk Variabel Placeholder */}
            <div className="rounded-2xl border border-blue-200 bg-blue-50/60 p-4 mb-6 text-xs text-blue-900 leading-relaxed flex items-start gap-3">
                <i className="bi bi-info-circle-fill text-blue-600 text-lg shrink-0 mt-0.5" />
                <div>
                    <span className="font-bold">Panduan Variabel Otomatis (Placeholder Dinamis):</span>
                    <p className="mt-1 text-blue-800">
                        Anda dapat menyisipkan tag otomatis ke dalam redaksi surat: <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[11px]">&#123;nomor_surat&#125;</code>, <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[11px]">&#123;nama_mahasiswa&#125;</code>, <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[11px]">&#123;nim&#125;</code>, <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[11px]">&#123;program_studi&#125;</code>, <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[11px]">&#123;ragam_disabilitas&#125;</code>, <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[11px]">&#123;keperluan&#125;</code>, <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-[11px]">&#123;tanggal_surat&#125;</code>.
                    </p>
                </div>
            </div>

            {/* Tabel Template Surat */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <DataTable
                    data={list}
                    searchable={true}
                    searchPlaceholder="Cari nama template, kode surat, atau pejabat..."
                    paginate={true}
                    perPage={10}
                    columns={[
                        {
                            key: 'nama_template',
                            label: 'Template & Kode',
                            render: (it) => (
                                <div>
                                    <div className="font-bold text-slate-800 text-sm">{it.nama_template}</div>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="inline-block px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-mono text-xs font-bold">
                                            {it.kode_surat}
                                        </span>
                                        <span className="text-xs text-slate-500 font-mono">
                                            Format: {it.format_nomor}
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-500 mt-1">
                                        Perihal: <span className="text-slate-700 italic">{it.perihal}</span>
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'pejabat_nama',
                            label: 'Penandatangan',
                            render: (it) => (
                                <div>
                                    <div className="font-semibold text-xs text-slate-800">{it.pejabat_nama}</div>
                                    <div className="text-[11px] text-slate-500">{it.pejabat_jabatan}</div>
                                    {it.pejabat_nip && (
                                        <div className="text-[11px] text-slate-400 font-mono">NIP/NIDN: {it.pejabat_nip}</div>
                                    )}
                                </div>
                            ),
                        },
                        {
                            key: 'syarat_lampiran',
                            label: 'Syarat Lampiran',
                            render: (it) => (
                                <div className="text-xs text-slate-600 max-w-xs">
                                    {it.syarat_lampiran || <span className="text-slate-400 italic">Tidak ada syarat khusus</span>}
                                </div>
                            ),
                        },
                        {
                            key: 'ukuran_kertas',
                            label: 'Kertas & Status',
                            render: (it) => (
                                <div className="space-y-1">
                                    <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                                        <i className="bi bi-aspect-ratio text-[#2196f3]" />
                                        <span>{it.ukuran_kertas || 'A4'} • {(it.orientasi || 'portrait') === 'landscape' ? 'Landscape' : 'Portrait'}</span>
                                    </div>
                                    <div><Badge status={it.status} /></div>
                                </div>
                            ),
                        },
                        {
                            label: 'Aksi',
                            className: 'text-right',
                            render: (it) => (
                                <div className="flex items-center justify-end gap-1.5">
                                    <button
                                        onClick={() => openPreview(it)}
                                        title="Pratinjau Draf Surat"
                                        className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 transition cursor-pointer"
                                    >
                                        <i className="bi bi-eye" /> Preview
                                    </button>
                                    <button
                                        onClick={() => openEdit(it)}
                                        title="Edit Template"
                                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition cursor-pointer"
                                    >
                                        <i className="bi bi-pencil" /> Edit
                                    </button>
                                    <button
                                        onClick={() => hapus(it)}
                                        title="Hapus Template"
                                        className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                                    >
                                        <i className="bi bi-trash" />
                                    </button>
                                </div>
                            ),
                        },
                    ]}
                    emptyTitle="Belum ada template surat yang didaftarkan"
                />
            </div>

            {/* Modal Tambah / Edit Template Surat */}
            <Modal
                open={modalOpen}
                show={modalOpen}
                onClose={() => setModalOpen(false)}
                title={editing ? 'Edit Master Template Surat' : 'Tambah Master Template Surat Baru'}
                maxWidth="2xl"
            >
                    <form onSubmit={submit} className="space-y-4">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Nama Template Surat <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.data.nama_template}
                                    onChange={(e) => form.setData('nama_template', e.target.value)}
                                    placeholder="Contoh: Surat Keterangan Pendampingan Khusus"
                                    required
                                    className={inputClass}
                                />
                                {form.errors.nama_template && <p className="mt-1 text-xs text-rose-500">{form.errors.nama_template}</p>}
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Kode Surat (Singkatan) <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.data.kode_surat}
                                    onChange={(e) => form.setData('kode_surat', e.target.value)}
                                    placeholder="Contoh: SKPK, SREK, SKET"
                                    required
                                    className={inputClass}
                                />
                                {form.errors.kode_surat && <p className="mt-1 text-xs text-rose-500">{form.errors.kode_surat}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Perihal Surat <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={form.data.perihal}
                                onChange={(e) => form.setData('perihal', e.target.value)}
                                placeholder="Contoh: Permohonan Penyesuaian Aksesibilitas Ujian Mahasiswa Disabilitas"
                                required
                                className={inputClass}
                            />
                            {form.errors.perihal && <p className="mt-1 text-xs text-rose-500">{form.errors.perihal}</p>}
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Nama Pejabat <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.data.pejabat_nama}
                                    onChange={(e) => form.setData('pejabat_nama', e.target.value)}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Jabatan Pejabat <span className="text-rose-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={form.data.pejabat_jabatan}
                                    onChange={(e) => form.setData('pejabat_jabatan', e.target.value)}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    NIP / NIDN (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={form.data.pejabat_nip}
                                    onChange={(e) => form.setData('pejabat_nip', e.target.value)}
                                    placeholder="Contoh: 0412087501"
                                    className={inputClass}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Format Nomor Surat Resmi <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={form.data.format_nomor}
                                onChange={(e) => form.setData('format_nomor', e.target.value)}
                                placeholder="{nomor}/UNPAM/LLD-{kode}/{bulan}/{tahun}"
                                required
                                className={`${inputClass} font-mono text-xs`}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Redaksi Pembuka Surat
                            </label>
                            <textarea
                                value={form.data.konten_pembuka}
                                onChange={(e) => form.setData('konten_pembuka', e.target.value)}
                                rows="3"
                                placeholder="Kalimat pembuka sebelum data identitas mahasiswa..."
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Redaksi Penutup Surat
                            </label>
                            <textarea
                                value={form.data.konten_penutup}
                                onChange={(e) => form.setData('konten_penutup', e.target.value)}
                                rows="3"
                                placeholder="Kalimat penutup surat resmi..."
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Persyaratan Lampiran Mahasiswa (Opsional)
                            </label>
                            <input
                                type="text"
                                value={form.data.syarat_lampiran}
                                onChange={(e) => form.setData('syarat_lampiran', e.target.value)}
                                placeholder="Contoh: KTM / Transkrip Nilai / Surat Rekomendasi Prodi"
                                className={inputClass}
                            />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4 rounded-2xl border border-blue-100 bg-blue-50/40 p-3.5">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Ukuran Kertas Cetak <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={form.data.ukuran_kertas}
                                    onChange={(e) => form.setData('ukuran_kertas', e.target.value)}
                                    className={inputClass}
                                >
                                    {PAPER_SIZE_OPTIONS.map((p) => (
                                        <option key={p.code} value={p.code}>
                                            {p.label} ({p.widthMm} × {p.heightMm} mm)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Orientasi Halaman
                                </label>
                                <select
                                    value={form.data.orientasi}
                                    onChange={(e) => form.setData('orientasi', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="portrait">Portrait (Tegak)</option>
                                    <option value="landscape">Landscape (Mendatar)</option>
                                </select>
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Urutan Tampilan
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={form.data.urutan}
                                    onChange={(e) => form.setData('urutan', e.target.value)}
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 mb-1">
                                    Status Template <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={form.data.status}
                                    onChange={(e) => form.setData('status', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="aktif">Aktif (Dapat Dipilih Mahasiswa)</option>
                                    <option value="nonaktif">Nonaktif</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="rounded-xl bg-[#2196f3] hover:bg-[#1976d2] px-5 py-2 text-xs font-bold text-white shadow-md transition disabled:opacity-50 cursor-pointer"
                            >
                                {form.processing ? 'Menyimpan...' : (editing ? 'Simpan Perubahan' : 'Buat Template')}
                            </button>
                        </div>
                    </form>
                </Modal>

            {/* Modal Pratinjau Format Surat Resmi (Live Paper Studio) */}
            {(() => {
                const paperCode = previewPaperOverride?.ukuran_kertas || previewTpl?.ukuran_kertas || 'A4';
                const paperOrient = previewPaperOverride?.orientasi || previewTpl?.orientasi || 'portrait';
                const paperMeta = getPaperMeta(paperCode, paperOrient);

                return (
                    <Modal
                        open={Boolean(previewTpl)}
                        show={Boolean(previewTpl)}
                        onClose={() => setPreviewTpl(null)}
                        title={previewTpl ? `Pratinjau Format ${paperMeta.code}: ${previewTpl.nama_template}` : 'Pratinjau Format Surat'}
                        maxWidth="5xl"
                    >
                        {previewTpl && (
                            <>
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 border border-blue-200/80">
                                            <i className="bi bi-aspect-ratio" />
                                            <span>{paperMeta.label} ({paperMeta.dimensionLabel})</span>
                                        </span>
                                        <select
                                            value={paperCode}
                                            onChange={(e) => setPreviewPaperOverride((prev) => ({ ...(prev || {}), ukuran_kertas: e.target.value }))}
                                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                                            title="Uji perbandingan ukuran kertas"
                                        >
                                            {PAPER_SIZE_OPTIONS.map((p) => (
                                                <option key={p.code} value={p.code}>{p.code} ({p.widthMm}×{p.heightMm})</option>
                                            ))}
                                        </select>
                                        <select
                                            value={paperOrient}
                                            onChange={(e) => setPreviewPaperOverride((prev) => ({ ...(prev || {}), orientasi: e.target.value }))}
                                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700"
                                        >
                                            <option value="portrait">Portrait</option>
                                            <option value="landscape">Landscape</option>
                                        </select>
                                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-semibold">
                                            {[75, 90, 100].map((z) => (
                                                <button
                                                    key={z}
                                                    type="button"
                                                    onClick={() => setPreviewZoom(z)}
                                                    className={`px-2 py-0.5 rounded-md cursor-pointer ${previewZoom === z ? 'bg-[#2196f3] text-white' : 'text-slate-600 hover:bg-slate-100'}`}
                                                >
                                                    {z}%
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => printWithPaperSize(paperCode, paperOrient)}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 px-4 py-1.5 text-xs font-bold text-white transition cursor-pointer"
                                    >
                                        <i className="bi bi-printer-fill" />
                                        <span>Cetak / Print {paperMeta.code}</span>
                                    </button>
                                </div>

                                <div className="bg-slate-100/90 p-3 sm:p-6 rounded-2xl border border-slate-200 overflow-auto max-h-[70vh]">
                                    <div
                                        id="print-area"
                                        style={{
                                            maxWidth: `${paperMeta.previewMaxWidthPx}px`,
                                            aspectRatio: paperMeta.aspectRatio,
                                            transform: `scale(${previewZoom / 100})`,
                                            transformOrigin: 'top center',
                                        }}
                                        className="mx-auto w-full bg-white p-8 sm:p-12 shadow-md border border-slate-300 font-serif text-slate-900 flex flex-col justify-between transition-all duration-200"
                                    >
                                <div className="space-y-6">
                                    {/* Kop Surat Resmi */}
                                    <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
                                        <img src="/assets/Logo UNPAM.png" alt="UNPAM" className="h-16 w-auto object-contain" />
                                        <div className="text-center font-sans">
                                            <h4 className="text-sm font-bold tracking-wider text-slate-900">YAYASAN SASMITA JAYA</h4>
                                            <h3 className="text-base font-black tracking-wide text-blue-900">UNIVERSITAS PAMULANG</h3>
                                            <h5 className="text-xs font-extrabold text-sky-700">LEMBAGA LAYANAN DISABILITAS (LLD)</h5>
                                            <p className="text-[10px] text-slate-600 mt-0.5">
                                                Jl. Surya Kencana No. 1, Pamulang Barat, Tangerang Selatan • Email: lld@unpam.ac.id
                                            </p>
                                        </div>
                                        <img src="/assets/Logo LLD.png" alt="LLD" className="h-16 w-auto object-contain" />
                                    </div>

                                    {/* Judul & Nomor Surat */}
                                    <div className="text-center space-y-1">
                                        <h3 className="text-base font-bold underline tracking-wide uppercase">
                                            {previewTpl.nama_template}
                                        </h3>
                                        <p className="text-xs font-mono text-slate-700">
                                            Nomor: 0042/UNPAM/LLD-{previewTpl.kode_surat}/XI/{new Date().getFullYear()}
                                        </p>
                                    </div>

                                    {/* Konten Pembuka */}
                                    <p className="text-xs leading-relaxed text-justify font-sans">
                                        {previewTpl.konten_pembuka || 'Yang bertanda tangan di bawah ini menerangkan bahwa:'}
                                    </p>

                                    {/* Data Mahasiswa (Contoh Format Simulasi) */}
                                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-sans text-xs space-y-1.5">
                                        <div className="grid grid-cols-12 gap-2">
                                            <span className="col-span-4 text-slate-500">Nama Lengkap</span>
                                            <span className="col-span-8 font-bold text-slate-800">: [NAMA MAHASISWA]</span>
                                        </div>
                                        <div className="grid grid-cols-12 gap-2">
                                            <span className="col-span-4 text-slate-500">Nomor Induk Mahasiswa (NIM)</span>
                                            <span className="col-span-8 font-mono font-semibold text-slate-800">: [NIM MAHASISWA]</span>
                                        </div>
                                        <div className="grid grid-cols-12 gap-2">
                                            <span className="col-span-4 text-slate-500">Program Studi / Fakultas</span>
                                            <span className="col-span-8 text-slate-800">: [PROGRAM STUDI] / Teknik</span>
                                        </div>
                                        <div className="grid grid-cols-12 gap-2">
                                            <span className="col-span-4 text-slate-500">Ragam Kebutuhan Khusus</span>
                                            <span className="col-span-8 text-slate-800">: [RAGAM DISABILITAS]</span>
                                        </div>
                                        <div className="grid grid-cols-12 gap-2">
                                            <span className="col-span-4 text-slate-500">Keperluan Pengajuan</span>
                                            <span className="col-span-8 font-medium text-slate-800">: [KEPERLUAN SURAT DARI MAHASISWA]</span>
                                        </div>
                                    </div>

                                    {/* Konten Penutup */}
                                    <p className="text-xs leading-relaxed text-justify font-sans">
                                        {previewTpl.konten_penutup || 'Demikian surat ini kami sampaikan untuk dipergunakan sebagaimana mestinya.'}
                                    </p>
                                </div>

                                {/* Tanda Tangan Pejabat */}
                                <div className="pt-8 flex justify-end font-sans">
                                    <div className="text-center w-64">
                                        <p className="text-xs text-slate-700">
                                            Tangerang Selatan, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                        </p>
                                        <p className="text-xs font-bold text-slate-800 mt-1">{previewTpl.pejabat_jabatan}</p>
                                        <div className="h-16 flex items-center justify-center">
                                            <span className="text-[10px] text-slate-400 italic">[Tanda Tangan &amp; Cap Digital Resmi LLD]</span>
                                        </div>
                                        <p className="text-xs font-bold underline text-slate-900">{previewTpl.pejabat_nama}</p>
                                        {previewTpl.pejabat_nip && (
                                            <p className="text-[11px] text-slate-600 font-mono">NIDN/NIP: {previewTpl.pejabat_nip}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <button
                                type="button"
                                onClick={() => setPreviewTpl(null)}
                                className="rounded-xl bg-slate-800 hover:bg-slate-900 px-5 py-2 text-xs font-bold text-white transition cursor-pointer"
                            >
                                Tutup Pratinjau
                            </button>
                        </div>
                    </>
                )}
            </Modal>
                );
            })()}
    </AdminLayout>
);
}
