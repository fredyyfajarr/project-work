# 06 - UI/UX Design System & User Flows

## 1. Identitas Visual & Prinsip Desain (Anti-Slop Direction)

Portal NADI menggunakan arah desain resmi institusional **Universitas Pamulang & Lembaga Layanan Disabilitas (LLD UNPAM)** dengan target liveliness terukur:
- **Design Read**: Portal akademik & layanan disabilitas institusional Universitas Pamulang.
- **Dials**: `ENERGY 1 (Calm Institutional)` / `RHYTHM 2 (Balanced)` / `MOTION 1 (Hover & Functional States Only)`.
- **Ikonografi Seragam**: Menggunakan satu keluarga ikon (**Bootstrap Icons `1.13`**) di seluruh halaman tanpa emoticon Unicode agar tampilan formal, konsisten, dan ramah pembaca layar (`aria-hidden="true"` pada ikon dekoratif).
- **Tipografi**: `Plus Jakarta Sans` (muat asinkron dengan fallback sans-serif sistem) untuk keterbacaan tinggi pada teks berbahasa Indonesia serta `font-mono` terbatas pada kode angka seperti NIM dan skor IPK.

---

## 2. Token Warna Terverifikasi WCAG 2.2 AA

Seluruh pasangan warna utama telah diukur menggunakan skrip resmi `contrast-check.py` (17/17 pasangan **PASS**, 0 gagal):

| Peran Warna | Foreground | Background | Rasio Kontras | Status WCAG AA |
|---|---|---|---|---|
| Navbar / Tombol Primer | `#FFFFFF` | `#1976d2` (Biru UNPAM) | `4.60:1` | PASS (Normal & Large) |
| Hover Tombol / Header Gelap | `#FFFFFF` | `#1565c0` (Biru UNPAM Tua) | `5.75:1` | PASS (Normal & Large) |
| Tautan Utama (Light) | `#1565c0` | `#FFFFFF` | `5.75:1` | PASS |
| Teks Tubuh Utama (Light) | `#1e293b` (`slate-800`) | `#FFFFFF` | `14.63:1` | PASS |
| Label & Metadata (Light) | `#64748b` (`slate-500`) | `#FFFFFF` | `4.76:1` | PASS |
| Teks Tubuh (Dark Midnight) | `#f1f5f9` (`slate-100`) | `#050d24` | `17.59:1` | PASS |
| Tautan Aksen (Dark Midnight) | `#7dd3fc` (`sky-300`) | `#050d24` | `11.56:1` | PASS |
| Lencana Status Sukses | `#FFFFFF` | `#047857` (`emerald-700`) | `5.48:1` | PASS |
| Lencana Status Peringatan | `#FFFFFF` | `#b45309` (`amber-700`) | `5.02:1` | PASS |
| Lencana Status Bahaya/Merah | `#FFFFFF` | `#be123c` (`rose-700`) | `6.29:1` | PASS |
| Lencana Indikator Berkas Kurang | `#be123c` (`rose-700`) | `#fff1f2` (`rose-50`) | `5.72:1` | PASS |
| Peringatan Sandi Bawaan | `#451a03` (`amber-950`) | `#fffbeb` (`amber-50`) | `14.44:1` | PASS |
| Mode Aksesibilitas Kontras Tinggi | `#FFFF00` | `#000000` | `19.56:1` | PASS (AAA) |

---

## 3. Desain Inklusif & Fitur Aksesibilitas Disabilitas

1. **Skip Link & Landmark Semantik**: Setiap layout (`PublicLayout`, `AdminLayout`) menyediakan tautan *Lewati ke konten utama* (`#main-content`), `<nav>`, `<main id="main-content">`, dan `<footer>`.
2. **Navigasi Keyboard & Fokus**:
   - Base-layer CSS (`resources/css/app.css`) menetapkan `cursor: pointer` pada seluruh kontrol aktif, indikator `:focus-visible` kontras tinggi (`#1565c0` di mode terang, `#93c5fd` di mode gelap), serta `prefers-reduced-motion: reduce`.
   - Seluruh modal (`Modal.jsx`), dropdown navbar, user menu, dan drawer sidebar mobile dapat ditutup dengan tombol `Escape` dan dilengkapi atribut `aria-expanded` / `aria-modal`.
3. **Pusat Aksesibilitas Mengambang (`Alt + A`)**:
   - Pilihan tema **Light Academic** dan **Dark Midnight**.
   - Pembesaran ukuran teks (`100%`, `+15%`, `+30%`, `+45%`).
   - Filter warna disabilitas (**Standar**, **Kontras Tinggi**, **Monokrom**, **Invert Layar**).
   - Bantuan baca (**Spasi Teks**, **Font Disleksia**, **Sorot Tautan**, **Kursor Besar**).
   - **Suara Layar (Text-to-Speech)** untuk membacakan halaman atau teks yang disorot.
4. **Dikte Suara (`VoiceInputButton`)**: Membantu mahasiswa dengan hambatan motorik/penglihatan mengisi formulir luaran, aspirasi, dan permohonan surat dengan suara (animasi indikator hanya aktif saat mikrofon merekam dan menghormati `motion-reduce:animate-none`).

---

## 4. Perubahan Tata Letak Utama (Hasil Revisi & Anti-Slop)

- **Dashboard Mahasiswa & Alumni**: Mengganti banner gradasi biru horizontal dengan **kartu profil formal UNPAM** (latar putih/gelap bersih, aksen atas tipis `#1976d2`, dan grid metadata terstruktur 4 kolom untuk NIM, Program Studi, Angkatan TS, dan Ragam Disabilitas).
- **Profil Mahasiswa**: Bagian berkas identitas (`KTP`, `KK`, `ID Card`, `Surat Kerja`) memakai kode warna tegas: **merah** (`border-rose-300 bg-rose-50/80`) untuk berkas yang belum diunggah dan **hijau** (`border-emerald-300`) untuk berkas lengkap, disertai kotak panduan kata sandi bawaan `lld# + 6 digit terakhir NIM`.
- **Visual CMS Admin**: Bagian yang memiliki poin terstruktur (Program Kerja dengan **Indikator, Target, PIC**; Kontak; Sambutan; Volunteer; PMB) dipisahkan menjadi form input masing-masing di kolom editor agar admin tidak bingung menyusun konten.
- **Responsivitas Mobile (`375px`)**: Seluruh grid 3 hingga 5 kolom otomatis runtuh menjadi 1-2 kolom di layar ponsel, tabel dibungkus `overflow-x-auto`, target tombol utama >= `44px x 44px`, dan tinggi kontainer memakai `dvh` agar tidak terpotong oleh address bar browser mobile.

---

## 5. Peta Alur Pengguna Utama (User Flows)

```mermaid
flowchart TD
    Start["Pengguna Membuka Portal NADI"] --> RoleCheck{"Sudah Login?"}
    RoleCheck -- "Belum" --> Public["Portal Publik (Beranda, Statistik, Program, PMB, Kontak)"]
    Public --> Login["Halaman Login (/login)"]
    Login --> AuthOK{"Role Akun?"}

    AuthOK -- "mahasiswa" --> MhsDash["Dashboard Mahasiswa (/mahasiswa)"]
    MhsDash --> MhsProfil["Profil & Berkas (Indikator Merah/Hijau + Info Sandi)"]
    MhsDash --> MhsAkad["Akademik & KHS (Auto-IPK + EWS)"]
    MhsDash --> MhsMil["Tahapan Sempro / Sidang TA / Wisuda"]
    MhsDash --> MhsLuar["Kelola Luaran (Kategori Preset / Lainnya)"]
    MhsDash --> MhsSurat["Permohonan Surat & Pengajuan Nominal Dana"]
    MhsDash --> MhsBea["Beasiswa & Catat Pencairan Dana + Foto Bukti"]

    AuthOK -- "alumni" --> AlmDash["Dashboard Alumni (/alumni)"]
    AlmDash --> Tracer["Pengisian Tracer Study & Permohonan Surat"]

    AuthOK -- "admin / staff / staff_serang / ketua" --> AdmDash["Dashboard Manajemen (/admin)"]
    AdmDash --> AdmPantau["Pemantauan Akademik (Rekap Sempro & TA)"]
    AdmDash --> AdmSurat["Validasi Surat, Nominal Dana & Template Multi-Kertas"]
    AdmDash --> AdmCair["Laporan Pencairan Uang (Verifikasi, CSV, PDF)"]
    AdmDash --> AdmCms["Visual CMS Terstruktur & Legalitas SK"]
```
