import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Profil({ user = {}, mahasiswa = {} }) {
    const u = user || {};
    const m = mahasiswa || {};

    const [avatarPreview, setAvatarPreview] = useState(
        m?.fotoProfil && m?.idMahasiswa ? `/file/privat/profil/${m.idMahasiswa}/aktif` : null
    );

    const form = useForm({
        email: m?.email || u?.email || '',
        noHp: m?.noHp || '',
        alamat: m?.alamat || '',
        current_password: '',
        password: '',
        password_confirmation: '',
        fotoProfil: null,
    });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            form.setData('fotoProfil', file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        form.post('/alumni/profil', {
            forceFormData: true,
            onSuccess: () => form.reset('current_password', 'password', 'password_confirmation'),
        });
    };

    const inputClass = 'w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-950 dark:text-white';

    return (
        <AdminLayout title="Profil Alumni">
            <div className="mx-auto max-w-3xl space-y-6">
                <form onSubmit={submit} className="rounded-2xl border border-slate-200/80 bg-white p-6 md:p-8 shadow-xs dark:bg-slate-900 dark:border-white/10">
                    <div className="border-b border-slate-100 dark:border-white/10 pb-4">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Pengaturan Profil & Akun Alumni</h2>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            Perbarui informasi kontak, foto profil, dan kata sandi akun alumni Anda.
                        </p>
                    </div>

                    {/* Data Identitas Utama (Read-Only per KAK) */}
                    <div className="mt-6 space-y-4">
                        <div>
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                                Data Identitas Akademik Kelulusan (Terkunci / Read-Only)
                            </div>
                            <div className="grid gap-3.5 sm:grid-cols-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 border border-slate-100 dark:border-white/10 text-xs">
                                <div>
                                    <span className="text-slate-400 block">Nama Lengkap</span>
                                    <span className="font-bold text-slate-800 dark:text-white text-sm">{m?.nama || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block">NIM Alumni</span>
                                    <span className="font-bold text-slate-800 dark:text-white text-sm">{m?.nim || u?.username || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block">Program Studi</span>
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">{m?.jurusan || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block">Tahun Masuk (Angkatan)</span>
                                    <span className="font-semibold text-slate-700 dark:text-slate-300">{m?.angkatan || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block">Tahun Kelulusan</span>
                                    <span className="font-semibold text-[#1976d2] dark:text-sky-400">{m?.tahunLulus || '-'}</span>
                                </div>
                                <div>
                                    <span className="text-slate-400 block">Jenis Disabilitas</span>
                                    <span className="font-semibold text-blue-600 dark:text-sky-300">{m?.disabilitas || '-'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Foto Profil */}
                        <div className="pt-2">
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block mb-2">Foto Profil Alumni</label>
                            <div className="flex items-center gap-4">
                                <div className="h-16 w-16 rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0">
                                    {avatarPreview ? (
                                        <img src={avatarPreview} alt="Avatar" className="h-full w-full object-cover" />
                                    ) : (
                                        <i className="bi bi-person-fill text-3xl text-slate-400" />
                                    )}
                                </div>
                                <div>
                                    <input
                                        type="file"
                                        accept="image/png, image/jpeg, image/jpg"
                                        onChange={handleFileChange}
                                        className="text-xs file:mr-2 file:rounded-xl file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1976d2] hover:file:bg-blue-100 dark:file:bg-sky-500/20 dark:file:text-sky-300"
                                    />
                                    <p className="mt-1 text-[11px] text-slate-400">Format: JPG, JPEG, PNG (Maks 2MB)</p>
                                </div>
                            </div>
                            {form.errors.fotoProfil && <p className="mt-1 text-xs text-rose-500">{form.errors.fotoProfil}</p>}
                        </div>

                        {/* Kontak */}
                        <div className="grid gap-4 sm:grid-cols-2 pt-2">
                            <div>
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Email Aktif</label>
                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                    className={`mt-1.5 ${inputClass}`}
                                    placeholder="nama@email.com"
                                />
                                {form.errors.email && <p className="mt-1 text-xs text-rose-500">{form.errors.email}</p>}
                            </div>

                            <div>
                                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Nomor Telepon / WhatsApp</label>
                                <input
                                    type="text"
                                    inputMode="tel"
                                    maxLength={15}
                                    value={form.data.noHp}
                                    onChange={(e) => form.setData('noHp', e.target.value.replace(/\D/g, '').slice(0, 15))}
                                    className={`mt-1.5 ${inputClass}`}
                                    placeholder="081234567890"
                                />
                                {form.errors.noHp && <p className="mt-1 text-xs text-rose-500">{form.errors.noHp}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Alamat Domisili</label>
                            <textarea
                                rows="3"
                                value={form.data.alamat}
                                onChange={(e) => form.setData('alamat', e.target.value)}
                                className={`mt-1.5 ${inputClass}`}
                                placeholder="Alamat lengkap tempat tinggal saat ini..."
                            />
                            {form.errors.alamat && <p className="mt-1 text-xs text-rose-500">{form.errors.alamat}</p>}
                        </div>

                        <div className="border-t border-slate-100 dark:border-white/10 pt-4 mt-6">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
                                Ganti Password Akun (Kosongkan jika tidak ingin mengubah)
                            </h4>
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password Saat Ini</label>
                                    <input
                                        type="password"
                                        value={form.data.current_password}
                                        onChange={(e) => form.setData('current_password', e.target.value)}
                                        placeholder="Wajib jika ganti password"
                                        className={`mt-1.5 ${inputClass}`}
                                    />
                                    {form.errors.current_password && <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">{form.errors.current_password}</p>}
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Password Baru</label>
                                    <input
                                        type="password"
                                        value={form.data.password}
                                        onChange={(e) => form.setData('password', e.target.value)}
                                        placeholder="Minimal 8 karakter"
                                        className={`mt-1.5 ${inputClass}`}
                                    />
                                    {form.errors.password && <p className="mt-1 text-xs text-rose-700 dark:text-rose-400">{form.errors.password}</p>}
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">Konfirmasi Password Baru</label>
                                    <input
                                        type="password"
                                        value={form.data.password_confirmation}
                                        onChange={(e) => form.setData('password_confirmation', e.target.value)}
                                        placeholder="Ulangi password baru"
                                        className={`mt-1.5 ${inputClass}`}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-white/10">
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1976d2] px-6 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#1565c0] transition disabled:opacity-50 cursor-pointer"
                            >
                                <i className="bi bi-save" />
                                <span>{form.processing ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
