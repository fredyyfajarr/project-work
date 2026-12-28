# 07 - Testing, Security Verification & QA Plan

## 1. Strategi Pengujian Berlapis

Penjaminan mutu Portal NADI LLD UNPAM menggabungkan empat lapis verifikasi terukur sebelum setiap rilis ke branch `main`:
1. **Automated Feature & Unit Tests (PHPUnit 12.5)** pada SQLite in-memory.
2. **Production Asset Build Verification (`npm run build` / Vite 7)**.
3. **Automated Accessibility, Contrast & Anti-Slop Diagnostics** (`contrast-check.py` + scanner sintaks).
4. **Live Browser End-to-End Click-Through (Desktop `1440x900` + Mobile `375x812`, Light & Dark Mode)** serta checklist pengujian manual untuk tim bimbingan (Salsa & Atika).

---

## 2. Hasil Automated Test Suite (`php artisan test`)

Terakhir diverifikasi: **52 tests passed, 672 assertions, 0 failures** (`8.45s`).

| Test Suite (`tests/Feature/`) | Jumlah Test | Cakupan Verifikasi |
|---|---|---|
| `FullRoleAndCrudQaTest.php` | 5 | Pengujian end-to-end seluruh 6 role (`admin`, `ketua`, `staff`, `staff_serang`, `mahasiswa`, `alumni`) + publik, seluruh CRUD & upload file privat, verifikasi `current_password` alumni, Spatie role sync user baru, blokir self-delete admin, proteksi CSV formula injection, batas read-only `ketua`, dan header keamanan `COOP/CORP`. |
| `AkademikRecalculateTest.php` | 5 | Kalkulasi otomatis IPK kumulatif per semester, input mandiri mahasiswa, verifikasi KHS oleh admin, kunci semester terverifikasi & eksklusi KHS ditolak dari IPK, serta bulk upload KHS. |
| `BimbinganRevisionTest.php` | 5 | Template surat multi-ukuran kertas (`A4/F4/Legal/Letter/A5`), kategori luaran mandiri `"Lainnya"`, pemantauan akademik Sempro/TA & rekapitulasi, permohonan surat + validasi nominal dana + bukti penyerahan uang + auto-sync ledger, dan pencairan beasiswa/pelatihan + foto bukti + laporan admin CSV/PDF. |
| `LegalitasAndMasterDataTest.php` | 11 | Akses halaman legalitas & program publik, filter status mahasiswa, cetak biodata & laporan PDF berkop resmi UNPAM, Visual CMS & template surat, validasi nama max 50 karakter & anti-bocor data orang tua, format TS luaran, SK ketentuan Rektor beasiswa, dan penyimpanan CMS `meta` terstruktur. |
| `MasterDataImportAlignmentTest.php` | 3 | `ImportNormalizer` (Title Case, TS, sanitasi HP/NIM, disabilitas Wicara/Grahita/Ganda), sinkronisasi workbook 23 kolom + MABA + 17 kolom alumni (status lulus vs proses revisi/sidang), dan parsing UI import admin. |
| `MilestoneAndSuratTest.php` | 6 | Pengajuan milestone mahasiswa, permohonan surat + multi-lampiran, pembaruan TOEFL & ID Card, verifikasi milestone & surat oleh admin, serta unggah & ACC pas foto mahasiswa. |
| `PasswordResetApprovalTest.php` | 7 | Pengajuan lupa password dengan validasi kecocokan email, persetujuan/penolakan admin, penyelesaian reset token, serta ganti password mandiri mahasiswa & admin. |
| `RbacSecurityTest.php` | 8 | Blokir `403` mahasiswa ke rute admin dan admin ke rute mahasiswa, kepatuhan jadwal, cetak biodata PDF, keberadaan `SecurityHeadersMiddleware`, blokir IDOR pada `/file/privat/...` + penyimpanan disk `local`, serta rate-limiting `429` pada kontak dan reset password. |
| `ExampleTest.php` (Feature + Unit) | 2 | Smoke test respon utama aplikasi & unit baseline. |

---

## 3. Hasil Audit Kontras WCAG AA, Build & Anti-Slop

- **Production Build**: `npm run build` sukses tanpa error (`737 modules transformed`, `public/build/manifest.json` ter-generate).
- **WCAG AA Contrast (`contrast-check.py`)**: **17/17 pasangan warna PASS (`0 FAIL`)** pada Light Academic, Dark Midnight, badge status, kotak peringatan, dan Mode Kontras Tinggi (`19.56:1`).
- **Anti-Slop Codebase Scan (Post-Edit)**:
  - Em dash (`—`) di teks pengguna: **0** (hanya tersisa 2 baris logika kode fungsional: pembanding sel kosong di `DataTable.jsx:62` dan regex pembersih Excel di `ImportNormalizer.php:270`).
  - Emoticon Unicode: **0**.
  - Animasi loop dekoratif (`animate-pulse/ping/bounce`): **0** (hanya tersisa 5 indikator aktif saat TTS berbicara / mikrofon merekam, seluruhnya memiliki `motion-reduce:animate-none`).
  - `outline-none` tanpa pengganti fokus: **0**.
  - Grid kaku 3-5 kolom tanpa collapse mobile: **0**.
  - Komentar banner ALL-CAPS / pemisah `=====`: **0**.
  - Buzzword AI & CTA generik: **0**.

---

## 4. Checklist Pengujian Manual Pra-Bimbingan (Tim Salsa & Atika)

Gunakan daftar cek berikut pada server lokal (`http://127.0.0.1:8000`) sebelum presentasi bimbingan:

1. **Template Surat Multi-Ukuran Kertas**:
   - Login Admin -> **Template Surat** -> buat/ubah template memilih `F4` atau `Legal` dan orientasi `portrait`/`landscape` -> klik pratinjau/cetak dan pastikan dimensi halaman mengikuti pilihan.
2. **Kelola Luaran Kategori `"Lainnya"`**:
   - Login Mahasiswa -> **Kelola Luaran** -> pilih kategori `"Lainnya"` -> ketik kategori sendiri -> unggah bukti -> simpan -> cek di Admin **Validasi Luaran** bahwa kategori kustom tampil dan dapat difilter.
3. **Pemantauan Akademik (Sempro & TA)**:
   - Login Admin -> **Pemantauan Akademik** -> cek kartu rekap jumlah Sudah/Proses/Belum Sempro & TA -> ubah status progres 1 mahasiswa secara inline -> klik **Export CSV**.
4. **Permohonan Surat & Pengajuan Dana**:
   - Login Mahasiswa -> **Permohonan Surat** -> cek tanggal pengajuan otomatis -> centang pengajuan dana & isi nominal -> simpan.
   - Login Admin -> **Permohonan Surat** -> setujui surat & isi nominal disetujui -> unggah bukti penyerahan uang -> simpan -> cek kembali di akun Mahasiswa (nominal disetujui & bukti tampil) dan di Admin **Laporan Pencairan Uang** (otomatis tercatat).
5. **Profil Mahasiswa (Indikator Berkas & Info Sandi)**:
   - Login Mahasiswa -> **Profil** -> pastikan berkas yang belum diunggah tampil dengan kotak **merah** dan berkas yang sudah ada tampil **hijau** -> pastikan panduan sandi bawaan `lld# + 6 digit terakhir NIM` mudah dibaca.
6. **Beasiswa & Laporan Pencairan Uang**:
   - Login Mahasiswa -> **Kelola Beasiswa** -> catat penerimaan Beasiswa/Dana Pelatihan + unggah foto bukti.
   - Login Admin -> **Laporan Pencairan Uang** -> verifikasi bukti foto -> cek rekap nominal -> unduh **CSV** dan **PDF**.
7. **Keamanan & Aksesibilitas**:
   - Coba akses URL `/admin` saat login sebagai mahasiswa -> wajib ditolak (`403`).
   - Coba buka tautan `/file/privat/...` milik mahasiswa lain -> wajib ditolak (`403`).
   - Tekan `Alt + A` untuk membuka Pusat Aksesibilitas, uji Dark Midnight & Kontras Tinggi, dan uji tampilan di ukuran layar HP (`375px`).

---

## 5. Log Verifikasi Live Browser (R-35)

Verifikasi browser langsung pada `http://127.0.0.1:8000` telah selesai dijalankan untuk portal publik (`1440x900`, `768x900`, `375x812`) dan seluruh 6 role (`admin`, `ketua`, `staff_viktor`, `staff_serang`, `mahasiswa`, `alumni`) dengan hasil **0 console errors** dan **0 horizontal overflow**. Detail lengkap dan 4 blok Full Delivery Gate tercatat di [anti-slop/audit-001-2026-12-28.md](../anti-slop/audit-001-2026-12-28.md).
