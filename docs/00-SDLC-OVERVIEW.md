# 00 - SDLC Overview: Portal NADI LLD Universitas Pamulang

## 1. Ringkasan Eksekutif

**NADI (Navigasi Akademik dan Dukungan Inklusif)** adalah sistem informasi terpadu dan portal profil kelembagaan milik **Lembaga Layanan Disabilitas (LLD) Universitas Pamulang (UNPAM)**. Platform ini menyatukan tiga kebutuhan inti dalam satu aplikasi **Modular Monolith (Server-Driven SPA)** berbasis **Laravel 13 + Inertia.js v3 + React 19**:

1. **Portal Publik & Company Profile Inklusif**: Informasi kelembagaan, legalitas SK Rektor, 8 program kerja resmi LLD, PMB ramah disabilitas, pendaftaran volunteer, statistik publik non-PII secara real-time, dan pencarian lintas konten CMS.
2. **Portal Layanan Mandiri Mahasiswa & Alumni Disabilitas**: Pengelolaan profil dan berkas identitas (indikator kelengkapan berkas), unggah KHS & perhitungan IPK otomatis per semester, pelacakan tahapan Sempro/Sidang TA/Wisuda, unggah jadwal kuliah, pelaporan luaran prestasi, permohonan surat beserta pengajuan dana, pencatatan penerimaan beasiswa/dana pelatihan, penyampaian aspirasi, dan Tracer Study alumni.
3. **Panel Manajemen & Pengawasan LLD (Multi-Role RBAC)**: Pengelolaan master data mahasiswa/alumni berbasis Tahun-Semester (TS), pemantauan progres Sempro & Tugas Akhir, validasi KHS/Luaran/Pas Foto/Permohonan Surat/Pencairan Dana, Visual CMS Customizer, Template Surat multi-ukuran kertas, serta pelaporan eksekutif CSV/PDF dengan kop resmi LLD UNPAM.

---

## 2. Peta Dokumen SDLC (`docs/`)

Seluruh dokumentasi proyek disusun berurutan mengikuti siklus hidup pengembangan perangkat lunak (SDLC) agar mudah dibaca oleh dosen pembimbing, pengelola LLD UNPAM, dan tim pengembang (Fredy, Salsa, Atika):

| No | Dokumen | Cakupan Utama |
|---|---|---|
| `00` | [00-SDLC-OVERVIEW.md](./00-SDLC-OVERVIEW.md) | Ringkasan proyek, tata kelola SDLC, peran tim, standar kualitas, dan indeks dokumen. |
| `01` | [01-PRD.md](./01-PRD.md) | Product Requirements Document: visi KAK, aktor RBAC, daftar fitur fungsional, revisi bimbingan Dospem, dan kriteria penerimaan. |
| `02` | [02-SEO-GROWTH-STRATEGY.md](./02-SEO-GROWTH-STRATEGY.md) | Strategi SEO portal publik, aksesibilitas inklusif (WCAG 2.2 AA), performa Core Web Vitals, dan adopsi kampus. |
| `03` | [03-CLEAN-ARCHITECTURE.md](./03-CLEAN-ARCHITECTURE.md) | Arsitektur Modular Monolith Laravel 13 + Inertia v3, pemisahan layer (Controller, Request, Service, Support, Model), keamanan & pertahanan berlapis. |
| `04` | [04-DATABASE-DESIGN.md](./04-DATABASE-DESIGN.md) | Entity Relationship Diagram (ERD), kamus 21 model & tabel inti, indeks performa, aturan normalisasi Tahun-Semester (TS), dan migrasi. |
| `05` | [05-API-AND-USE-CASES.md](./05-API-AND-USE-CASES.md) | Kontrak endpoint Inertia/JSON/File Gateway, validasi payload, matriks otorisasi RBAC, dan skenario use case inti. |
| `06` | [06-UI-UX-AND-USER-FLOWS.md](./06-UI-UX-AND-USER-FLOWS.md) | Sistem desain UNPAM LLD, token warna terverifikasi WCAG AA, fitur aksesibilitas disabilitas (TTS, Dikte Suara, Dual Theme), dan alur pengguna. |
| `07` | [07-TESTING-AND-QA.md](./07-TESTING-AND-QA.md) | Strategi pengujian otomatis PHPUnit (47 test, 404 assertions), audit anti-slop, kontras warna, verifikasi browser Desktop/Mobile, dan daftar cek manual. |
| `08` | [08-DEPLOYMENT-AND-RUNBOOK.md](./08-DEPLOYMENT-AND-RUNBOOK.md) | Panduan instalasi lokal (Laragon/DBngin), konfigurasi `.env`, build produksi, sinkronisasi master Excel, backup/recovery, dan troubleshooting. |
| `09` | [09-ROADMAP-AND-BACKLOG.md](./09-ROADMAP-AND-BACKLOG.md) | Status rilis aktual, changelog revisi bimbingan, backlog peningkatan pasca-bimbingan, dan risiko teknis yang dimitigasi. |

---

## 3. Siklus Hidup Pengembangan (SDLC Workflow)

```mermaid
flowchart LR
    P1["1. Analisis KAK & Revisi Dospem"] --> P2["2. Desain Arsitektur & ERD"]
    P2 --> P3["3. Implementasi Slice Vertikal"]
    P3 --> P4["4. Verifikasi Otomatis (PHPUnit + Build)"]
    P4 --> P5["5. Audit UI/Aksesibilitas & Live QA"]
    P5 --> P6["6. Rilis Git & Serah Terima Tim"]
    P6 -.->|"Feedback Bimbingan / LLD"| P1
```

### Prinsip Eksekusi Proyek
- **Selaras KAK & Revisi Bimbingan**: Setiap modul merujuk langsung pada `KAK FIX SEMPRO.pdf`, `PANDUAN_PENYESUAIAN_DAN_REVISI_KAK_PORTAL_NADI.pdf`, dan 6 poin revisi bimbingan terbaru.
- **Security & Privacy First**: Seluruh data pribadi (KTP, KK, KHS, rekening, pas foto, bukti transfer) diisolasi di `storage/app/private` melalui gerbang anti-IDOR `/file/privat/...`.
- **Inklusif Secara Default**: Dirancang khusus untuk mahasiswa dengan ragam disabilitas (Netra, Rungu, Wicara, Daksa, Grahita, Mental/Psikososial, Autis, Ganda/Multi) melalui WCAG AA contrast, navigasi keyboard penuh, Text-to-Speech, dan Voice Input.
- **Anti-Slop Quality Gate**: Bebas teks boilerplate/em dash, bebas data statistik fiktif, bebas animasi loop dekoratif, dan terverifikasi pada Desktop serta Mobile (`375px`).

---

## 4. Stack Teknologi Terverifikasi

| Lapisan | Teknologi & Versi Aktual |
|---|---|
| Runtime Backend | PHP `8.3` (`^8.3`), Laravel Framework `13.x` (`^13.0`) |
| Autentikasi & RBAC | Laravel Session Auth, Laravel Sanctum, Spatie Laravel Permission |
| Frontend Bridge | Inertia.js v3 (`@inertiajs/react ^3.7.0`, `inertiajs/inertia-laravel`), Tightenco Ziggy |
| UI & Styling | React `19.3`, Vite `7.0`, Tailwind CSS `4.0`, Bootstrap Icons `1.13` |
| Ekspor & Impor | DomPDF (`barryvdh/laravel-dompdf`), Maatwebsite Excel / PhpSpreadsheet |
| Database | MySQL 8 (Lokal via DBngin/Laragon & Produksi), SQLite (In-Memory Testing) |
| Pengujian | PHPUnit `12.5` (`52 tests, 672 assertions`), Laravel Pint `1.27` |

---

## 5. Tata Kelola Repositori & Serah Terima Tim

- **Branch Utama**: `main` pada repositori proyek (`c:\project\PROJECT_WORK`).
- **Pembagian Peran Tim**:
  - **Tech Lead / Arsitektur & Backend-Frontend Core**: Implementasi fitur revisi, security hardening, sinkronisasi master data Excel, dan pengujian otomatis.
  - **Tim Bimbingan & QA Operasional (Salsa & Atika)**: Pengujian end-to-end berbasis checklist manual, validasi alur permohonan surat, verifikasi data mahasiswa/alumni bersama LLD UNPAM, dan dokumentasi presentasi bimbingan.
- **Definisi Selesai (Definition of Done)**:
  1. `npm run build` selesai tanpa error.
  2. `php artisan test` lulus 100% (`0 failures`).
  3. Seluruh kontras warna utama lolos WCAG AA (`>= 4.5:1` teks normal) via `contrast-check.py`.
  4. Pengujian interaktif browser Desktop & Mobile (`375px`) lolos tanpa console error dan tanpa horizontal overflow.
