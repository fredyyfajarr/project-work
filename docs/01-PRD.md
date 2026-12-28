# 01 - Product Requirements Document (PRD): Portal NADI LLD UNPAM

## 1. Latar Belakang & Tujuan Produk

Lembaga Layanan Disabilitas (LLD) Universitas Pamulang sebelumnya mengelola data mahasiswa disabilitas, progres akademik, beasiswa, luaran prestasi, dan surat-menyurat secara terpisah melalui lembar kerja Excel dan proses manual. Kondisi tersebut menimbulkan risiko ketidaksinkronan data, kebocoran berkas pribadi mahasiswa, kesulitan pemantauan progres kelulusan (Sempro/TA), serta kurangnya informasi layanan publik yang aksesibel.

**Tujuan Portal NADI**:
1. Menyediakan pusat data mahasiswa dan alumni disabilitas yang akurat berbasis **Tahun-Semester (TS)** (format `YYYY/(YYYY+1) Ganjil|Genap`).
2. Mempermudah mahasiswa disabilitas mengajukan layanan akademik, luaran, jadwal, surat, dan pelaporan dana secara mandiri dengan alat bantu aksesibilitas bawaan.
3. Memberikan dasbor pengawasan real-time kepada Admin, Kabid Viktor, Kabid Serang, dan Kepala Lembaga (Ketua) untuk intervensi dini (Early Warning System IPK < 2.75) dan pelaporan resmi.

---

## 2. Aktor Pengguna & Matriks Hak Akses (RBAC)

Sesuai KAK (`KAK FIX SEMPRO.pdf` Bab 5 & Bab 8) serta revisi panduan KAK:

| Peran (`role`) | Deskripsi Aktor | Ruang Lingkup Akses Utama |
|---|---|---|
| **Publik (Guest)** | Calon mahasiswa, orang tua, mitra, masyarakat umum | Portal publik (`/`, `/tentang/*`, `/luaran/*`, `/layanan/*`, `/program/*`, `/statistik`, `/kontak`, `/search`). Tidak dapat melihat PII mahasiswa. |
| **Mahasiswa (`mahasiswa`)** | Mahasiswa disabilitas aktif UNPAM | Prefix `/mahasiswa/*`: Dashboard, Profil & Berkas, Kelola Akademik (KHS/IPS/IPK), Tahapan (Sempro/Sidang/Wisuda), Kelola Luaran, Kelola Jadwal, Beasiswa & Pencairan Dana, Permohonan Surat, Aspirasi. |
| **Alumni (`alumni`)** | Lulusan disabilitas yang telah wisuda/menerima ijazah | Prefix `/alumni/*`: Dashboard Alumni, Tracer Study karier, Profil, Riwayat Akademik, Permohonan Surat, Aspirasi. |
| **Admin (`admin`)** | Staf pengelola pusat LLD UNPAM | Akses penuh `/admin/*`: CRUD Mahasiswa & Import Excel, Kelola Akademik & Verifikasi KHS, Pemantauan Akademik (update inline), Validasi Luaran, Beasiswa, Laporan Pencairan Uang, Permohonan Surat, Template Surat, Monitoring Jadwal & Aspirasi, Laporan Eksekutif, Kelola User & Reset Password, Visual CMS & Legalitas SK. |
| **Staff / Kabid Viktor (`staff`)** | Koordinator LLD Kampus Viktor | Read-only Mahasiswa, Monitoring Akademik/Jadwal/Aspirasi (dapat menanggapi aspirasi), Pemantauan Akademik (view/export), Validasi Luaran, Kelola Beasiswa & Pencairan Dana, Data Alumni & Tracer, Laporan. |
| **Staff Serang (`staff_serang`)** | Koordinator LLD Kampus Serang | Read-only Mahasiswa, Data Alumni & Tracer, Monitoring Akademik/Jadwal/Aspirasi, Pemantauan Akademik (view/export), Validasi Luaran, Laporan. Tidak memiliki akses ke Beasiswa maupun Laporan Pencairan Uang. |
| **Ketua / Kepala Lembaga (`ketua`)** | Kepala LLD UNPAM | Executive read-only: Dashboard eksekutif, Mahasiswa (read-only + cetak biodata), Data Alumni & Tracer, Monitoring Akademik/Jadwal/Aspirasi, Pemantauan Akademik, Laporan Pencairan Uang (view/CSV/PDF), Laporan Eksekutif. |

---

## 3. Kebutuhan Fungsional Inti (Sesuai KAK)

### 3.1 Portal Publik & CMS Terstruktur
- **Beranda Dinamis**: Hero dari CMS, 4 kartu statistik live dari `/statistik/data` (Mahasiswa Aktif, Lulusan, Program Kerja, Jenis Disabilitas), Berita Acara terbaru, lokasi 4 kampus UNPAM (Pusat, Viktor, Witana Harja, Serang), dan form pesan ke pengelola (rate-limited).
- **Halaman Profil & Legalitas**: Sejarah, Sambutan Kepala LLD, Visi & Misi, Struktur Organisasi, dan daftar dokumen SK Rektor/Regulasi PDF (`/tentang/legalitas`).
- **8 Program Kerja Resmi LLD**: Menampilkan deskripsi serta field terstruktur **Indikator, Target, dan PIC** yang dikelola terpisah pada form Visual CMS Admin (`/admin/cms`) agar admin tidak mencampur teks bebas.
- **Layanan & Luaran Publik**: PMB Disabilitas, Volunteer LLD, Kalender Akademik, Berita Acara, Implementasi Kerja Sama, Pelatihan Juru Bahasa Isyarat, dan halaman Statistik Lengkap (`/statistik`).

### 3.2 Manajemen Data Mahasiswa & Alumni
- **Validasi Master Mahasiswa**: Nama maksimal **50 karakter**, format **Tahun-Semester (TS)**, pilihan dropdown terstandar untuk **Jenis Disabilitas, Level Hambatan, Jalur Masuk, Kemampuan Bahasa, dan Agama**.
- **Privasi Data Orang Tua**: Informasi orang tua/keluarga tersimpan terpisah pada tabel `keluarga` dan tidak bocor ke endpoint publik maupun ke form/tampilan yang tidak berwenang.
- **Definisi Status Lulus**: Mahasiswa berstatus `lulus` apabila sudah menerima ijazah/wisuda; mahasiswa pada tahap `Proses Revisi` atau `Sidang Skripsi` tetap berstatus `aktif` dengan progres `milestone_akademik` yang tercatat akurat.
- **Impor Excel Berbasis Header**: Mendukung workbook 23 kolom (`Template Mahasiswa` + `Sheet1` Pendaftar) dan 17 kolom (`Alumni`), normalisasi Title Case nama depan, normalisasi nomor HP/NIM, koreksi anomali NIM, dan penonaktifan baris mengundurkan diri tanpa menghapus integritas data.

### 3.3 Akademik, Early Warning System (EWS) & Jadwal
- **Rekalkulasi IPK Otomatis**: Setiap entri IPS semester yang valid/terverifikasi otomatis menghitung ulang IPK kumulatif.
- **Verifikasi BAAK/Admin & Kunci Semester**: KHS terverifikasi dikunci agar tidak diubah sepihak; KHS ditolak tidak masuk hitungan IPK.
- **Early Warning System (EWS)**: Mahasiswa dengan IPK < 2.75 mendapat sorotan peringatan dini untuk pendampingan tutor volunteer.
- **Monitoring Kepatuhan Jadwal**: Mahasiswa mengunggah jadwal per semester; admin dapat memantau kepatuhan dan melakukan pratinjau langsung tanpa mengunduh file.

---

## 4. Kebutuhan Tambahan dari 6 Revisi Bimbingan Terbaru (Dospem)

| # | Modul | Kebutuhan Spesifik | Kriteria Penerimaan (Acceptance Criteria) |
|---|---|---|---|
| 1 | **Template Surat** | Menyediakan pilihan ukuran kertas selain A4. | Admin dapat memilih `A4`, `F4`, `Legal`, `Letter`, atau `A5` beserta orientasi `portrait`/`landscape`. Pratinjau cetak menyesuaikan dimensi kertas (`@page`). |
| 2 | **Kelola Luaran** | Menambahkan opsi kategori `"Lainnya"` agar mahasiswa bisa mengetik kategori sendiri. | Memilih `"Lainnya"` memunculkan input teks mandiri (mendukung dikte suara), tersimpan di kolom `jenisLuaran` (maks 100 karakter), dan ikut muncul pada filter admin. |
| 3 | **Admin: Pemantauan Akademik** | Menu khusus pemantauan status sudah/belum Sempro & Tugas Akhir beserta rekapitulasi. | Menu `/admin/pemantauan-akademik` menyajikan kartu rekap (Sudah/Proses/Belum Sempro & TA, Tingkat Akhir Belum Sempro), rekap per Prodi & Angkatan, update inline oleh admin, dan ekspor CSV. |
| 4 | **Mahasiswa: Permohonan Surat** | Tanggal pengajuan, pengajuan nominal dana, validasi admin, nominal disetujui, dan bukti penyerahan uang. | Mahasiswa dapat mengisi nominal dana; admin memvalidasi status dana, mengisi nominal disetujui, dan mengunggah bukti penyerahan uang. Dana disetujui otomatis masuk ledger `pencairan_dana`. |
| 5 | **Profil Mahasiswa** | Indikator warna kelengkapan berkas (merah jika belum unggah) dan kejelasan info kata sandi bawaan. | Berkas belum diunggah ditandai kartu merah (`border-rose-300`), berkas lengkap berwarna hijau (`border-emerald-300`). Kotak panduan menjelaskan pola `lld# + 6 digit terakhir NIM` disertai contoh NIM aktif mahasiswa. |
| 6 | **Beasiswa & Dana Pelatihan** | Mencatat setiap penerimaan uang, tanggal, nominal, unggah foto bukti, dan menu laporan pencairan uang khusus admin. | Mahasiswa & admin dapat mencatat penerimaan Beasiswa/Dana Pelatihan beserta foto bukti; menu `/admin/laporan-pencairan-uang` menyediakan rekap total per kategori/periode, verifikasi, ekspor CSV, dan ekspor PDF A4 Landscape. |

---

## 5. Kebutuhan Non-Fungsional

- **Keamanan**: Anti-IDOR pada seluruh file privat, `SecurityHeadersMiddleware`, rate-limiting pada login/kontak/reset password, enkripsi session, dan validasi MIME/ukuran unggahan (maks 5 MB dokumen, 3 MB pas foto).
- **Aksesibilitas (WCAG 2.2 AA)**: Kontras teks minimal `4.5:1` (terverifikasi `17/17` pasangan warna), navigasi keyboard penuh (`Tab`, `Enter`, `Escape`, `:focus-visible`), skip link ke `<main>`, dukungan `prefers-reduced-motion`, widget aksesibilitas (`Alt+A`), Text-to-Speech, dan Voice Input.
- **Responsivitas Mobile**: Tanpa horizontal overflow di viewport `375px`, target sentuh tombol utama minimal `44px x 44px`, dan penggunaan unit tinggi dinamis `dvh`.
- **Ketentuan Login**: Informasi login/kredensial default tidak ditampilkan secara terbuka di halaman login publik demi keamanan akun.
