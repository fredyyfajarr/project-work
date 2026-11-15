import { useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import Modal from '../../../Components/Modal';

export default function Index({ permohonan = [], templates = [], filters = {}, stats = {} }) {
    const data = Array.isArray(permohonan) ? permohonan : (Array.isArray(permohonan?.data) ? permohonan.data : []);
    const templateList = Array.isArray(templates) ? templates : [];
    const [selected, setSelected] = useState(null);
    const [previewItem, setPreviewItem] = useState(null);

    const form = useForm({
        status: 'diproses',
        catatan_admin: '',
        file_surat_jadi: null,
    });

    const openModal = (item) => {
        setSelected(item);
        form.setData({
            status: item.status || 'diproses',
            catatan_admin: item.catatan_admin || '',
            file_surat_jadi: null,
        });
    };

    const submitStatus = (e) => {
        e.preventDefault();
        if (!selected) return;
        form.post(`/admin/permohonan-surat/${selected.id}/status`, {
            preserveScroll: true,
            forceFormData: true,
            onSuccess: () => setSelected(null),
        });
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15';

    return (
        <AdminLayout title="Kelola Permohonan Surat Mahasiswa">
            <PageHeader
                title="Kelola Permohonan Surat Mahasiswa"
                subtitle="Daftar pengajuan surat keterangan dan rekomendasi dari mahasiswa disabilitas ke LLD."
                actions={[
                    { label: 'Kelola Template Surat', icon: 'bi-file-earmark-diff', href: '/admin/template-surat' },
                ]}
            />

            {/* Metrik Statistik */}
            <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 mb-6">
                {[
                    { label: 'Total Permohonan', val: stats.total || 0, icon: 'bi-envelope-paper', color: 'text-blue-600 bg-blue-50' },
                    { label: 'Menunggu (Diajukan)', val: stats.diajukan || 0, icon: 'bi-clock-history', color: 'text-amber-600 bg-amber-50' },
                    { label: 'Sedang Diproses', val: stats.diproses || 0, icon: 'bi-gear-wide-connected', color: 'text-indigo-600 bg-indigo-50' },
                    { label: 'Selesai Terbit', val: stats.selesai || 0, icon: 'bi-check-circle-fill', color: 'text-emerald-600 bg-emerald-50' },
                ].map((s) => (
                    <div key={s.label} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs flex items-center gap-3">
                        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl ${s.color}`}>
                            <i className={`bi ${s.icon}`} />
                        </div>
                        <div>
                            <div className="text-xs font-semibold text-slate-500">{s.label}</div>
                            <div className="text-xl font-black text-slate-800">{s.val}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Tabel Data Permohonan */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
                <DataTable
                    data={data}
                    searchable={true}
                    searchPlaceholder="Cari surat, mahasiswa, atau NIM..."
                    paginate={true}
                    perPage={15}
                    columns={[
                        {
                            key: 'mahasiswa.nama',
                            label: 'Mahasiswa',
                            render: (it) => (
                                <div>
                                    <div className="font-bold text-slate-800">{it?.mahasiswa?.nama || '-'}</div>
                                    <div className="text-xs text-slate-500">
                                        NIM: <span className="font-mono font-semibold">{it?.mahasiswa?.nim || '-'}</span> • {it?.mahasiswa?.jurusan || '-'}
                                    </div>
                                    <div className="text-[11px] text-sky-600 font-medium mt-0.5">
                                        {it?.mahasiswa?.disabilitas || it?.mahasiswa?.jenisHambatan || '-'}
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'jenis_surat',
                            label: 'Jenis & Keperluan Surat',
                            render: (it) => (
                                <div>
                                    <div className="font-bold text-slate-800 text-sm">{it?.jenis_surat}</div>
                                    <div className="text-xs text-slate-600 mt-1 line-clamp-2 max-w-xs">{it?.keperluan}</div>
                                    <div className="text-[11px] text-slate-400 mt-1">
                                        Diajukan: {it?.created_at ? new Date(it.created_at).toLocaleDateString('id-ID') : '-'}
                                    </div>
                                </div>
                            ),
                        },
                        {
                            key: 'status',
                            label: 'Status',
                            render: (it) => <Badge status={it?.status || 'diajukan'} />,
                        },
                        {
                            label: 'Berkas & Aksi',
                            className: 'text-right',
                            render: (it) => {
                                const lampiranList = Array.isArray(it?.lampiran_list) && it.lampiran_list.length > 0
                                    ? it.lampiran_list
                                    : (it?.file_lampiran ? [it.file_lampiran] : []);

                                return (
                                    <div className="flex items-center justify-end flex-wrap gap-1.5">
                                        {lampiranList.map((f, idx) => (
                                            <a
                                                key={idx}
                                                href={`/storage/${f}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title={`Lampiran Mahasiswa ${lampiranList.length > 1 ? '#' + (idx + 1) : ''}`}
                                                className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                                            >
                                                <i className="bi bi-paperclip" /> {lampiranList.length > 1 ? `Lampiran ${idx + 1}` : 'Lampiran'}
                                            </a>
                                        ))}
                                        {it?.file_surat_jadi && (
                                            <a
                                                href={`/storage/${it.file_surat_jadi}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title="Surat Terbit"
                                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                            >
                                                <i className="bi bi-file-earmark-check" /> Surat Jadi
                                            </a>
                                        )}
                                        {it?.file_surat_selesai && !it?.file_surat_jadi && (
                                            <a
                                                href={`/storage/${it.file_surat_selesai}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                title="Surat Selesai"
                                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                                            >
                                                <i className="bi bi-file-earmark-check" /> Surat Selesai
                                            </a>
                                        )}
                                    <button
                                        onClick={() => setPreviewItem(it)}
                                        title="Generate & Pratinjau Surat Resmi"
                                        className="inline-flex items-center gap-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 px-2.5 py-1.5 text-xs font-bold transition shadow-xs cursor-pointer"
                                    >
                                        <i className="bi bi-file-earmark-text" /> Draf
                                    </button>
                                    <button
                                        onClick={() => openModal(it)}
                                        className="inline-flex items-center gap-1 rounded-xl bg-slate-800 hover:bg-slate-900 px-3 py-1.5 text-xs font-bold text-white transition shadow-xs cursor-pointer"
                                    >
                                        <i className="bi bi-pencil-square" /> Proses
                                    </button>
                                    </div>
                                );
                            },
                        },
                    ]}
                    emptyTitle="Belum ada permohonan surat masuk"
                />
            </div>

            {/* Modal Proses Surat */}
            <Modal
                open={Boolean(selected)}
                show={Boolean(selected)}
                onClose={() => setSelected(null)}
                title="Proses Permohonan Surat"
            >
                {selected && (
                    <form onSubmit={submitStatus} className="space-y-4">
                        <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100 text-xs">
                            <div className="font-bold text-slate-800">{selected?.mahasiswa?.nama} ({selected?.mahasiswa?.nim})</div>
                            <div className="text-slate-600 mt-1">Jenis: <strong>{selected?.jenis_surat}</strong></div>
                            <div className="text-slate-500 mt-0.5">Keperluan: {selected?.keperluan}</div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Status Permohonan</label>
                            <select
                                value={form.data.status}
                                onChange={(e) => form.setData('status', e.target.value)}
                                className={inputClass}
                            >
                                <option value="diajukan">Diajukan</option>
                                <option value="diproses">Diproses (Sedang Dibuatkan)</option>
                                <option value="selesai">Selesai (Surat Siap Diunduh)</option>
                                <option value="ditolak">Ditolak</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">
                                Unggah File Surat Jadi (PDF / Scan Resmi)
                            </label>
                            <input
                                type="file"
                                accept=".pdf,.jpg,.jpeg,.png"
                                onChange={(e) => form.setData('file_surat_jadi', e.target.files[0])}
                                className="w-full rounded-xl border border-slate-200 px-2 py-2 text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-blue-50 file:px-2 file:py-1 file:text-xs file:font-semibold file:text-[#2196f3] hover:file:bg-blue-100"
                            />
                            {form.errors.file_surat_jadi && <p className="mt-1 text-xs text-rose-500">{form.errors.file_surat_jadi}</p>}
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1">Catatan Admin / No. Surat</label>
                            <textarea
                                value={form.data.catatan_admin}
                                onChange={(e) => form.setData('catatan_admin', e.target.value)}
                                rows="3"
                                placeholder="Nomor surat resmi, keterangan pengambilan, atau alasan penolakan"
                                className={inputClass}
                            />
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                            <button
                                type="button"
                                onClick={() => setPreviewItem(selected)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 px-3.5 py-2 text-xs font-bold transition border border-sky-200 cursor-pointer"
                            >
                                <i className="bi bi-file-earmark-text-fill text-sky-600" />
                                <span>Generate Draf Surat</span>
                            </button>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setSelected(null)}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-xl bg-[#2196f3] px-5 py-2 text-xs font-bold text-white hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                                >
                                    Simpan Perubahan
                                </button>
                            </div>
                        </div>
                    </form>
                )}
            </Modal>

            {/* Modal Draf Surat Resmi Otomatis */}
            {(() => {
                const matchedTpl = previewItem ? (templateList.find((t) => t.nama_template === previewItem.jenis_surat) || templateList[0] || {}) : {};
                const mhs = previewItem?.mahasiswa || {};
                const now = new Date();
                const romawi = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][now.getMonth()];
                const nomorSimulasi = `00${previewItem?.id || 1}/UNPAM/LLD-${matchedTpl.kode_surat || 'KET'}/${romawi}/${now.getFullYear()}`;

                return (
                    <Modal
                        open={Boolean(previewItem)}
                        show={Boolean(previewItem)}
                        onClose={() => setPreviewItem(null)}
                        title={previewItem ? `Draf Surat Resmi A4: ${previewItem.jenis_surat}` : 'Draf Surat Resmi A4'}
                        maxWidth="4xl"
                    >
                        {previewItem && (
                            <>
                                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 border border-blue-200/80">
                                        <i className="bi bi-aspect-ratio" />
                                        <span>Standar Kertas A4 (210 × 297 mm)</span>
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 px-4 py-1.5 text-xs font-bold text-white transition cursor-pointer"
                                    >
                                        <i className="bi bi-printer-fill" />
                                        <span>Cetak Surat A4</span>
                                    </button>
                                </div>

                                <div className="bg-slate-100/90 p-3 sm:p-6 rounded-2xl border border-slate-200 overflow-x-auto">
                                    <div
                                        id="print-area"
                                        className="mx-auto w-full max-w-[794px] aspect-[210/297] bg-white p-8 sm:p-12 shadow-md border border-slate-300 font-serif text-slate-900 flex flex-col justify-between"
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
                                                    {previewItem.jenis_surat}
                                                </h3>
                                                <p className="text-xs font-mono text-slate-700">
                                                    Nomor: {nomorSimulasi}
                                                </p>
                                            </div>

                                            {/* Konten Pembuka Dinamis */}
                                            <p className="text-xs leading-relaxed text-justify font-sans">
                                                {matchedTpl.konten_pembuka || 'Yang bertanda tangan di bawah ini Kepala Lembaga Layanan Disabilitas Universitas Pamulang menerangkan bahwa:'}
                                            </p>

                                            {/* Identitas Mahasiswa Terisi Otomatis */}
                                            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-sans text-xs space-y-1.5">
                                                <div className="grid grid-cols-12 gap-2">
                                                    <span className="col-span-4 text-slate-500">Nama Lengkap</span>
                                                    <span className="col-span-8 font-bold text-slate-800">: {mhs.nama || '-'}</span>
                                                </div>
                                                <div className="grid grid-cols-12 gap-2">
                                                    <span className="col-span-4 text-slate-500">Nomor Induk Mahasiswa (NIM)</span>
                                                    <span className="col-span-8 font-mono font-semibold text-slate-800">: {mhs.nim || '-'}</span>
                                                </div>
                                                <div className="grid grid-cols-12 gap-2">
                                                    <span className="col-span-4 text-slate-500">Program Studi / Jalur</span>
                                                    <span className="col-span-8 text-slate-800">: {mhs.jurusan || '-'} ({mhs.jalurMasuk || 'Reguler'})</span>
                                                </div>
                                                <div className="grid grid-cols-12 gap-2">
                                                    <span className="col-span-4 text-slate-500">Ragam Disabilitas</span>
                                                    <span className="col-span-8 text-slate-800">: {mhs.disabilitas || mhs.jenisHambatan || '-'}</span>
                                                </div>
                                                <div className="grid grid-cols-12 gap-2">
                                                    <span className="col-span-4 text-slate-500">Keperluan Surat</span>
                                                    <span className="col-span-8 font-medium text-slate-800">: {previewItem.keperluan || '-'}</span>
                                                </div>
                                            </div>

                                            {/* Konten Penutup Dinamis */}
                                            <p className="text-xs leading-relaxed text-justify font-sans">
                                                {matchedTpl.konten_penutup || 'Demikian surat ini kami sampaikan dengan sebenarnya untuk dipergunakan sebagaimana mestinya.'}
                                            </p>
                                        </div>

                                        {/* Tanda Tangan Pejabat Resmi */}
                                        <div className="pt-8 flex justify-end font-sans">
                                            <div className="text-center w-64">
                                                <p className="text-xs text-slate-700">
                                                    Tangerang Selatan, {now.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                </p>
                                                <p className="text-xs font-bold text-slate-800 mt-1">
                                                    {matchedTpl.pejabat_jabatan || 'Kepala Lembaga Layanan Disabilitas'}
                                                </p>
                                                <div className="h-16 flex items-center justify-center">
                                                    <span className="text-[10px] text-slate-400 italic">[Tanda Tangan &amp; Cap Digital Resmi LLD]</span>
                                                </div>
                                                <p className="text-xs font-bold underline text-slate-900">
                                                    {matchedTpl.pejabat_nama || 'Dr. Nani Rusnaeni, S.E., M.M.'}
                                                </p>
                                                {matchedTpl.pejabat_nip && (
                                                    <p className="text-[11px] text-slate-600 font-mono">NIDN/NIP: {matchedTpl.pejabat_nip}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Action Bar */}
                                <div className="flex items-center justify-between pt-4">
                                    <span className="text-xs text-slate-500">
                                        Template: <strong className="text-slate-700">{matchedTpl.nama_template || 'Default'}</strong>
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => window.print()}
                                            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 px-4 py-2 text-xs font-bold text-white transition cursor-pointer"
                                        >
                                            <i className="bi bi-printer-fill" />
                                            <span>Cetak Surat A4 (Print)</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setPreviewItem(null)}
                                            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                                        >
                                            Tutup
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </Modal>
                );
    })()}
</AdminLayout>
    );
}
