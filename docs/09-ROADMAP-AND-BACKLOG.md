# 09 - Roadmap, Release History & Backlog

## 1. Status Rilis Saat Ini (Baseline Pra-Bimbingan)

Seluruh kebutuhan inti dari **KAK (`KAK FIX SEMPRO.pdf`)**, **Panduan Penyesuaian KAK**, **revisi tahap awal**, **6 poin revisi bimbingan terakhir**, **sinkronisasi 2 workbook Excel terbaru**, serta **audit & remediasi menyeluruh anti-slop + WCAG AA** telah selesai diimplementasikan dan terverifikasi pada branch `main`.

### Matriks Pencapaian Milestone
| Fase | Cakupan Utama | Status |
|---|---|---|
| **Fase 1: Migrasi Core ke Laravel + Inertia + React** | Portal publik, autentikasi + RBAC Spatie 6 role, portal mahasiswa, portal alumni, panel manajemen LLD, rekalkulasi IPK otomatis, EWS, monitoring jadwal & aspirasi. | Selesai |
| **Fase 2: Revisi KAK & Penguatan Data TS** | Penghapusan info login terbuka, format Tahun-Semester (TS), nama maks 50 karakter, dropdown standar (disabilitas, hambatan, jalur masuk, bahasa, agama), isolasi data orang tua, SK ketentuan Rektor beasiswa, Visual CMS dengan form terstruktur (Indikator/Target/PIC), perbaikan typo & legalitas PDF. | Selesai |
| **Fase 3: Security Hardening & Upgrade Laravel 13** | Upgrade ke Laravel 13 + PHP 8.3 + Inertia v3 + React 19, migrasi berkas PII ke `storage/app/private` dengan gerbang anti-IDOR `/file/privat/...`, `SecurityHeadersMiddleware`, rate-limiting login/kontak/reset password, renovasi kartu profil mahasiswa. | Selesai |
| **Fase 4: 6 Revisi Bimbingan Terbaru & Sinkronisasi Excel** | Template surat multi-ukuran kertas (`A4/F4/Legal/Letter/A5`), kategori luaran mandiri `"Lainnya"`, menu Admin Pemantauan Akademik (Sempro & TA + rekap + CSV), Permohonan Surat + pengajuan/validasi nominal dana + bukti penyerahan uang, indikator warna berkas profil & panduan sandi bawaan, ledger Pencairan Dana Beasiswa/Pelatihan + foto bukti + laporan admin CSV/PDF, serta importer header-aware untuk 159 data mahasiswa & alumni terbaru. | Selesai |
| **Fase 5: Audit Anti-Slop, WCAG AA & Dokumentasi SDLC** | Penghapusan seluruh em dash & animasi dekoratif, peningkatan kontras ke 17/17 PASS WCAG AA (`contrast-check.py`), aksesibilitas keyboard/skip link/focus ring/`prefers-reduced-motion`, responsivitas mobile `375px`, penyelarasan sidebar KAK untuk `staff` & `staff_serang`, pembersihan komentar kode, dan penyusunan 10 dokumen SDLC (`docs/00` s.d. `docs/09`). | Selesai |

---

## 2. Backlog Peningkatan Pasca-Bimbingan (Prioritas Terurut)

Item berikut merupakan pengembangan lanjutan yang tidak menghambat bimbingan saat ini, disiapkan untuk tahap operasional produksi LLD UNPAM:

### Prioritas Tinggi (Pra-Produksi Domain Kampus)
1. **Notifikasi Email / WhatsApp Gateway Resmi**: Mengirim notifikasi otomatis ke mahasiswa saat status permohonan surat, verifikasi KHS, ACC pas foto, atau pencairan dana berubah.
2. **Audit Log Ekspor & Retensi**: Penambahan halaman filter log `aktivitas` per aktor/rentang tanggal dan ekspor log audit untuk kebutuhan akreditasi.
3. **Konfigurasi SEO Produksi**: Penambahan meta Open Graph dinamis, `sitemap.xml` otomatis, dan JSON-LD `EducationalOrganization` setelah domain produksi aktif.

### Prioritas Menengah (Pengayaan Fungsional)
4. **Pembuatan Nomor Surat Otomatis dari Template**: Sinkronisasi counter `nomorsurat` langsung saat admin mengesahkan permohonan surat berbasis `template_surat`.
5. **Integrasi SSO / Feeder Akademik UNPAM (Opsional)**: Apabila pihak IT UNPAM menyediakan endpoint resmi MyUNPAM/BAAK, proses verifikasi KHS dan status wisuda dapat disinkronkan secara otomatis.
6. **Dashboard Grafik Tren Multi-Tahun**: Perbandingan tren jumlah mahasiswa disabilitas, rata-rata IPK, dan serapan kerja alumni (Tracer Study) lintas 3-5 tahun ajaran.

### Prioritas Rendah (Pemeliharaan & Observabilitas)
7. **Automated CI Pipeline (GitHub Actions)**: Menjalankan `php artisan test`, `npm run build`, dan `laravel/pint --test` otomatis pada setiap pull request.
8. **Skrip Backup Terjadwal**: Cron job harian untuk `mysqldump` dan arsip terenkripsi `storage/app/private`.

---

## 3. Daftar Risiko Teknis & Mitigasi Aktif

| Risiko | Dampak | Mitigasi yang Sudah Aktif |
|---|---|---|
| Perubahan susunan kolom pada file Excel kiriman LLD di masa depan | Data impor bergeser atau gagal tersimpan | `MasterDataImportService` & `ImportService` kini memakai pemetaan **berbasis nama header** (`PhpSpreadsheet`) dan `ImportNormalizer` dengan preview sebelum commit. |
| Mahasiswa lupa sandi bawaan atau belum mengganti sandi default | Risiko akses tidak sah ke akun mahasiswa | Profil menampilkan panduan sandi bawaan yang jelas disertai anjuran ganti sandi segera; lupa sandi melalui mekanisme persetujuan Admin LLD (`password_reset_requests`) yang di-rate-limit. |
| Kebocoran berkas KTP/KK/Rekening/Bukti Transfer | Pelanggaran privasi data sensitif mahasiswa | Seluruh berkas disimpan di luar `public/` (`storage/app/private`) dan dilindungi pemeriksaan kepemilikan + RBAC di `FileController::privat()` serta teruji oleh `RbacSecurityTest`. |
| Kendala aksesibilitas pengguna disabilitas netra/motorik/low-vision | Mahasiswa kesulitan menggunakan portal | Kontras terverifikasi 17/17 PASS WCAG AA, navigasi keyboard penuh, Pusat Aksesibilitas `Alt + A` (Kontras Tinggi, Zoom +45%, Font Disleksia, TTS), dan Dikte Suara. |
