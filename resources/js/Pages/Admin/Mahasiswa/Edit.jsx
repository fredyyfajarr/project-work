import { Link, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import PageHeader from '../../../Components/PageHeader';
import DocumentUploader from '../../../Components/DocumentUploader';
import DatePicker from '../../../Components/DatePicker';
import { route } from '../../../lib/route';
import {
    KOTA_INDONESIA,
    ANGKATAN_UNPAM,
    PROGRAM_STUDI_UNPAM,
    OPSI_DISABILITAS,
    OPSI_LEVEL_HAMBATAN,
    OPSI_JALUR_MASUK,
    OPSI_KEMAMPUAN_BAHASA,
    OPSI_AGAMA,
    OPSI_KEMAMPUAN_MOBILITAS,
} from '../../../lib/indonesiaCities';

const input = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-950 dark:text-white';

function formatDateForInput(val) {
    if (!val) return '';
    const str = String(val);
    if (str.includes('T')) return str.split('T')[0];
    if (str.includes(' ')) return str.split(' ')[0];
    return str.slice(0, 10);
}

export default function Edit({ m = null, mahasiswa = null }) {
    const mhs = m || mahasiswa || {};
    const kel = mhs.keluarga || {};

    const form = useForm({
        _method: 'PUT',
        nim: mhs.nim || '',
        nama: mhs.nama || '',
        jurusan: mhs.jurusan || '',
        angkatan: mhs.angkatan || '',
        jenisReguler: (mhs.jenisReguler === 'Reguler C' ? 'Reguler CK' : (mhs.jenisReguler || 'Reguler A')),
        disabilitas: mhs.disabilitas || '',
        levelHambatan: mhs.levelHambatan || '',
        kemampuanMobilitas: mhs.kemampuanMobilitas || '',
        kemampuanBahasa: mhs.kemampuanBahasa || '',
        jalurMasuk: mhs.jalurMasuk || '',
        nik: mhs.nik || '',
        jenisKelamin: mhs.jenisKelamin || 'Laki-laki',
        tempatLahir: mhs.tempatLahir || '',
        tanggalLahir: formatDateForInput(mhs.tanggalLahir),
        agama: mhs.agama || '',
        noHp: mhs.noHp || '',
        email: mhs.email || '',
        alamat: mhs.alamat || '',
        status: mhs.status || 'aktif',
        namaAyah: kel.namaAyah || '',
        namaIbu: kel.namaIbu || '',
        pekerjaanAyah: kel.pekerjaanAyah || '',
        pekerjaanIbu: kel.pekerjaanIbu || '',
        noHpAyah: kel.noHpAyah && kel.noHpAyah !== '-' ? kel.noHpAyah : '',
        noHpIbu: kel.noHpIbu && kel.noHpIbu !== '-' ? kel.noHpIbu : '',
        fileKtp: null,
        fileKk: null,
        fileSuratKerja: null,
        fotoProfil: null,
        hapusKtp: false,
        hapusKk: false,
        hapusSuratKerja: false,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('mahasiswa.update', mhs.idMahasiswa), {
            forceFormData: true,
        });
    };

    return (
        <AdminLayout title="Edit Mahasiswa">
            <PageHeader
                title="Edit Mahasiswa"
                subtitle={`${mhs.nama || ''} (${mhs.nim || ''})`}
                actions={[{ label: 'Kembali', href: route('mahasiswa.index'), variant: 'secondary', icon: 'bi-arrow-left' }]}
            />

            <datalist id="daftar-kota">
                {KOTA_INDONESIA.map((kota) => (
                    <option key={kota} value={kota} />
                ))}
            </datalist>

            <datalist id="daftar-angkatan">
                {ANGKATAN_UNPAM.map((angkatan) => (
                    <option key={angkatan} value={angkatan} />
                ))}
            </datalist>

            <form onSubmit={submit} className="rounded-3xl border border-slate-200/80 bg-white p-5 md:p-7 shadow-xs dark:bg-slate-900 dark:border-white/10">
                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4 border-b border-slate-100 dark:border-white/10 pb-2">
                    1. Data Akademik & Identitas Utama
                </h4>
                <div className="grid gap-4 md:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            NIM * <span className="text-[11px] text-slate-400 font-normal">(10-12 digit angka)</span>
                        </label>
                        <input
                            type="text"
                            inputMode="numeric"
                            minLength={10}
                            maxLength={12}
                            value={form.data.nim}
                            onChange={(e) => form.setData('nim', e.target.value.replace(/\D/g, '').slice(0, 12))}
                            required
                            className={input}
                            placeholder="Contoh: 201011400123"
                        />
                        {form.errors.nim && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.nim}</div>}
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Nama Lengkap * <span className="text-[11px] text-slate-400 font-normal">(Maks. 50 karakter, tanpa angka & simbol)</span>
                        </label>
                        <input
                            type="text"
                            maxLength={50}
                            value={form.data.nama}
                            onChange={(e) => form.setData('nama', e.target.value.replace(/[^a-zA-Z\s.,'`-]/g, '').slice(0, 50))}
                            required
                            className={input}
                            placeholder="Nama lengkap sesuai KTP"
                        />
                        {form.errors.nama && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.nama}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Program Studi <span className="text-[11px] text-slate-400 font-normal">(Pilih atau ketik)</span>
                        </label>
                        <input
                            list="daftar-jurusan"
                            value={form.data.jurusan}
                            onChange={(e) => form.setData('jurusan', e.target.value)}
                            className={input}
                            placeholder="Contoh: S1 Teknik Informatika"
                        />
                        <datalist id="daftar-jurusan">
                            {PROGRAM_STUDI_UNPAM.map((prodi) => (
                                <option key={prodi} value={prodi} />
                            ))}
                        </datalist>
                        {form.errors.jurusan && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.jurusan}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Angkatan <span className="text-[11px] text-slate-400 font-normal">(Pilih atau ketik)</span>
                        </label>
                        <input
                            list="daftar-angkatan"
                            value={form.data.angkatan}
                            onChange={(e) => form.setData('angkatan', e.target.value)}
                            className={input}
                            placeholder="Contoh: 2023/2024 Genap"
                        />
                        {form.errors.angkatan && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.angkatan}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Jenis Perkuliahan (Reguler)</label>
                        <select
                            value={form.data.jenisReguler}
                            onChange={(e) => {
                                const val = e.target.value;
                                form.setData((prev) => ({
                                    ...prev,
                                    jenisReguler: val,
                                    ...(!['Reguler CK', 'Reguler CS'].includes(val) ? { fileSuratKerja: null } : {}),
                                }));
                            }}
                            className={input}
                        >
                            <option value="Reguler A">Reguler A (Pagi)</option>
                            <option value="Reguler B">Reguler B (Malam)</option>
                            <option value="Reguler CK">Reguler CK (Karyawan Kamis)</option>
                            <option value="Reguler CS">Reguler CS (Karyawan Sabtu)</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Jenis Disabilitas</label>
                        <select
                            value={form.data.disabilitas}
                            onChange={(e) => form.setData('disabilitas', e.target.value)}
                            className={input}
                        >
                            <option value="">-- Pilih Ragam Disabilitas --</option>
                            {form.data.disabilitas && !OPSI_DISABILITAS.includes(form.data.disabilitas) && (
                                <option value={form.data.disabilitas}>{form.data.disabilitas} (Data Tersimpan)</option>
                            )}
                            {OPSI_DISABILITAS.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        {form.errors.disabilitas && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.disabilitas}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Level Hambatan</label>
                        <select
                            value={form.data.levelHambatan}
                            onChange={(e) => form.setData('levelHambatan', e.target.value)}
                            className={input}
                        >
                            <option value="">-- Pilih Level Hambatan --</option>
                            {form.data.levelHambatan && !OPSI_LEVEL_HAMBATAN.includes(form.data.levelHambatan) && (
                                <option value={form.data.levelHambatan}>{form.data.levelHambatan} (Data Tersimpan)</option>
                            )}
                            {OPSI_LEVEL_HAMBATAN.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        {form.errors.levelHambatan && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.levelHambatan}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Status Mahasiswa</label>
                        <select
                            value={form.data.status}
                            onChange={(e) => form.setData('status', e.target.value)}
                            className={input}
                        >
                            <option value="aktif">Aktif</option>
                            <option value="cuti">Cuti</option>
                            <option value="nonaktif">Nonaktif</option>
                            <option value="lulus">Lulus (Otomatis Menjadi Alumni)</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Jalur Masuk / Beasiswa</label>
                        <select
                            value={form.data.jalurMasuk}
                            onChange={(e) => form.setData('jalurMasuk', e.target.value)}
                            className={input}
                        >
                            <option value="">-- Pilih Jalur Masuk --</option>
                            {form.data.jalurMasuk && !OPSI_JALUR_MASUK.includes(form.data.jalurMasuk) && (
                                <option value={form.data.jalurMasuk}>{form.data.jalurMasuk} (Data Tersimpan)</option>
                            )}
                            {OPSI_JALUR_MASUK.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        {form.errors.jalurMasuk && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.jalurMasuk}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Kemampuan Mobilitas</label>
                        <select
                            value={form.data.kemampuanMobilitas}
                            onChange={(e) => form.setData('kemampuanMobilitas', e.target.value)}
                            className={input}
                        >
                            <option value="">-- Pilih Kemampuan Mobilitas --</option>
                            {form.data.kemampuanMobilitas && !OPSI_KEMAMPUAN_MOBILITAS.includes(form.data.kemampuanMobilitas) && (
                                <option value={form.data.kemampuanMobilitas}>{form.data.kemampuanMobilitas} (Data Tersimpan)</option>
                            )}
                            {OPSI_KEMAMPUAN_MOBILITAS.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        {form.errors.kemampuanMobilitas && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.kemampuanMobilitas}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Kemampuan Bahasa / Komunikasi</label>
                        <select
                            value={form.data.kemampuanBahasa}
                            onChange={(e) => form.setData('kemampuanBahasa', e.target.value)}
                            className={input}
                        >
                            <option value="">-- Pilih Kemampuan Bahasa --</option>
                            {form.data.kemampuanBahasa && !OPSI_KEMAMPUAN_BAHASA.includes(form.data.kemampuanBahasa) && (
                                <option value={form.data.kemampuanBahasa}>{form.data.kemampuanBahasa} (Data Tersimpan)</option>
                            )}
                            {OPSI_KEMAMPUAN_BAHASA.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        {form.errors.kemampuanBahasa && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.kemampuanBahasa}</div>}
                    </div>
                </div>

                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mt-7 mb-4 border-b border-slate-100 dark:border-white/10 pb-2">
                    2. Data Pribadi & Kontak
                </h4>
                <div className="grid gap-4 md:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            NIK KTP <span className="text-[11px] text-slate-400 font-normal">(Maks. 16 digit angka)</span>
                        </label>
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={16}
                            value={form.data.nik}
                            onChange={(e) => form.setData('nik', e.target.value.replace(/\D/g, '').slice(0, 16))}
                            className={input}
                            placeholder="16 digit NIK KTP"
                        />
                        {form.errors.nik && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.nik}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Jenis Kelamin</label>
                        <select
                            value={form.data.jenisKelamin}
                            onChange={(e) => form.setData('jenisKelamin', e.target.value)}
                            className={input}
                        >
                            <option value="Laki-laki">Laki-laki</option>
                            <option value="Perempuan">Perempuan</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Agama</label>
                        <select
                            value={form.data.agama}
                            onChange={(e) => form.setData('agama', e.target.value)}
                            className={input}
                        >
                            <option value="">-- Pilih Agama --</option>
                            {form.data.agama && !OPSI_AGAMA.includes(form.data.agama) && (
                                <option value={form.data.agama}>{form.data.agama} (Data Tersimpan)</option>
                            )}
                            {OPSI_AGAMA.map((opt) => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                        {form.errors.agama && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.agama}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Tempat Lahir <span className="text-[11px] text-slate-400 font-normal">(Pilih kota atau ketik manual jika luar negeri)</span>
                        </label>
                        <input
                            list="daftar-kota"
                            value={form.data.tempatLahir}
                            onChange={(e) => form.setData('tempatLahir', e.target.value)}
                            className={input}
                            placeholder="Pilih kota Indonesia atau ketik luar negeri..."
                        />
                        {form.errors.tempatLahir && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.tempatLahir}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Tanggal Lahir <span className="text-[11px] text-slate-400 font-normal">(dd/mm/yyyy)</span>
                        </label>
                        <DatePicker
                            value={form.data.tanggalLahir}
                            onChange={(val) => form.setData('tanggalLahir', val)}
                            className={input}
                            placeholder="hh/bb/tttt (Contoh: 28/02/2005)"
                        />
                        {form.errors.tanggalLahir && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.tanggalLahir}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            No. HP / WhatsApp <span className="text-[11px] text-slate-400 font-normal">(Angka saja)</span>
                        </label>
                        <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={15}
                            value={form.data.noHp}
                            onChange={(e) => form.setData('noHp', e.target.value.replace(/\D/g, '').slice(0, 15))}
                            className={input}
                            placeholder="08xxxxxxxxxx"
                        />
                        {form.errors.noHp && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.noHp}</div>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Email</label>
                        <input
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            className={input}
                            placeholder="nama@email.com"
                        />
                        {form.errors.email && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.email}</div>}
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Alamat Lengkap</label>
                        <input
                            value={form.data.alamat}
                            onChange={(e) => form.setData('alamat', e.target.value)}
                            className={input}
                            placeholder="Jalan, RT/RW, Kelurahan, Kecamatan, Kota"
                        />
                    </div>
                </div>

                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mt-7 mb-4 border-b border-slate-100 dark:border-white/10 pb-2 flex items-center justify-between">
                    <span>3. Data Orang Tua / Wali Mahasiswa</span>
                    <span className="text-[11px] font-normal text-slate-400 lowercase">(sesuai kartu keluarga)</span>
                </h4>
                <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Nama Ayah <span className="text-[11px] text-slate-400 font-normal">(Maks. 50, huruf saja)</span>
                        </label>
                        <input
                            type="text"
                            maxLength={50}
                            value={form.data.namaAyah}
                            onChange={(e) => form.setData('namaAyah', e.target.value.replace(/[^a-zA-Z\s.,'`-]/g, '').slice(0, 50))}
                            className={input}
                            placeholder="Nama lengkap ayah"
                        />
                        {form.errors.namaAyah && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.namaAyah}</div>}
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Pekerjaan Ayah</label>
                        <input
                            type="text"
                            maxLength={100}
                            value={form.data.pekerjaanAyah}
                            onChange={(e) => form.setData('pekerjaanAyah', e.target.value.replace(/[^a-zA-Z\s.,'`/()-]/g, '').slice(0, 100))}
                            className={input}
                            placeholder="Contoh: Wiraswasta / Karyawan / PNS"
                        />
                        {form.errors.pekerjaanAyah && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.pekerjaanAyah}</div>}
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            No. HP Ayah <span className="text-[11px] text-slate-400 font-normal">(Angka saja, maks 15)</span>
                        </label>
                        <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={15}
                            value={form.data.noHpAyah}
                            onChange={(e) => form.setData('noHpAyah', e.target.value.replace(/\D/g, '').slice(0, 15))}
                            className={input}
                            placeholder="08xxxxxxxxxx"
                        />
                        {form.errors.noHpAyah && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.noHpAyah}</div>}
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Nama Ibu <span className="text-[11px] text-slate-400 font-normal">(Maks. 50, huruf saja)</span>
                        </label>
                        <input
                            type="text"
                            maxLength={50}
                            value={form.data.namaIbu}
                            onChange={(e) => form.setData('namaIbu', e.target.value.replace(/[^a-zA-Z\s.,'`-]/g, '').slice(0, 50))}
                            className={input}
                            placeholder="Nama lengkap ibu"
                        />
                        {form.errors.namaIbu && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.namaIbu}</div>}
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">Pekerjaan Ibu</label>
                        <input
                            type="text"
                            maxLength={100}
                            value={form.data.pekerjaanIbu}
                            onChange={(e) => form.setData('pekerjaanIbu', e.target.value.replace(/[^a-zA-Z\s.,'`/()-]/g, '').slice(0, 100))}
                            className={input}
                            placeholder="Contoh: Ibu Rumah Tangga / Guru / Pedagang"
                        />
                        {form.errors.pekerjaanIbu && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.pekerjaanIbu}</div>}
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            No. HP Ibu <span className="text-[11px] text-slate-400 font-normal">(Angka saja, maks 15)</span>
                        </label>
                        <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={15}
                            value={form.data.noHpIbu}
                            onChange={(e) => form.setData('noHpIbu', e.target.value.replace(/\D/g, '').slice(0, 15))}
                            className={input}
                            placeholder="08xxxxxxxxxx"
                        />
                        {form.errors.noHpIbu && <div className="text-xs text-rose-500 mt-1 font-medium">{form.errors.noHpIbu}</div>}
                    </div>
                </div>

                <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mt-7 mb-4 border-b border-slate-100 dark:border-white/10 pb-2">
                    4. Berkas Identitas (Unggah baru untuk mengganti berkas lama)
                </h4>
                <div className="grid gap-4 md:grid-cols-3">
                    <DocumentUploader
                        label="Scan KTP"
                        name="fileKtp"
                        existingFileUrl={mhs.fileKtp ? `/file/privat/dokumen/${mhs.idMahasiswa}/fileKtp` : null}
                        isDeleting={form.data.hapusKtp}
                        onDeleteToggle={(val) => form.setData('hapusKtp', val)}
                        onChange={(e) => {
                            form.setData('fileKtp', e.target.files[0]);
                            if (form.data.hapusKtp) form.setData('hapusKtp', false);
                        }}
                        error={form.errors.fileKtp}
                    />
                    <DocumentUploader
                        label="Scan Kartu Keluarga (KK)"
                        name="fileKk"
                        existingFileUrl={mhs.fileKk ? `/file/privat/dokumen/${mhs.idMahasiswa}/fileKk` : null}
                        isDeleting={form.data.hapusKk}
                        onDeleteToggle={(val) => form.setData('hapusKk', val)}
                        onChange={(e) => {
                            form.setData('fileKk', e.target.files[0]);
                            if (form.data.hapusKk) form.setData('hapusKk', false);
                        }}
                        error={form.errors.fileKk}
                    />
                    <DocumentUploader
                        label="Surat Kerja / ID Card"
                        name="fileSuratKerja"
                        existingFileUrl={mhs.fileSuratKerja ? `/file/privat/dokumen/${mhs.idMahasiswa}/fileSuratKerja` : null}
                        isDeleting={form.data.hapusSuratKerja}
                        onDeleteToggle={(val) => form.setData('hapusSuratKerja', val)}
                        disabled={!['Reguler CK', 'Reguler CS'].includes(form.data.jenisReguler)}
                        disabledNote="Dinonaktifkan karena mahasiswa memilih perkuliahan non-karyawan (Reguler A/B)."
                        requiredBadge={['Reguler CK', 'Reguler CS'].includes(form.data.jenisReguler) ? '(Wajib Karyawan CK/CS)' : '(Hanya Reguler CK / CS)'}
                        onChange={(e) => {
                            form.setData('fileSuratKerja', e.target.files[0]);
                            if (form.data.hapusSuratKerja) form.setData('hapusSuratKerja', false);
                        }}
                        error={form.errors.fileSuratKerja}
                    />
                </div>

                <div className="mt-7 flex items-center gap-3 border-t border-slate-100 dark:border-white/10 pt-5">
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#2196f3] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1976d2] transition disabled:opacity-50 cursor-pointer"
                    >
                        <i className="bi bi-check-circle-fill text-sm" />
                        <span>{form.processing ? 'Menyimpan...' : 'Update Data Mahasiswa'}</span>
                    </button>
                    <Link
                        href={route('mahasiswa.index')}
                        className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition dark:border-white/10 dark:bg-slate-800 dark:text-slate-200"
                    >
                        Batal
                    </Link>
                </div>
            </form>
        </AdminLayout>
    );
}
