# 03 - Clean Architecture & Security Design

## 1. Gaya Arsitektur Sistem

Portal NADI LLD UNPAM menerapkan arsitektur **Modular Monolith (Server-Driven SPA)** yang memisahkan tanggung jawab lintas lapisan secara tegas di dalam satu repositori terpadu:

- **Server-Driven Routing & Auth**: Laravel 13 menangani seluruh otentikasi sesi, otorisasi RBAC, validasi payload, transaksi database, pembuatan PDF/CSV, dan pengiriman berkas privat.
- **Thin Presentation Layer**: React 19 + Inertia.js v3 menerima props tervalidasi dari controller tanpa membutuhkan lapisan REST API token terpisah untuk UI internal, sehingga permukaan serangan lebih kecil dan sinkronisasi tipe/state lebih konsisten.

```mermaid
flowchart TB
    subgraph Presentation["Presentation Layer (React 19 + Inertia v3)"]
        Layouts["Layouts (PublicLayout, AdminLayout, AuthLayout)"]
        Pages["Pages (Public, Auth, Mahasiswa, Alumni, Admin)"]
        Components["Shared UI (DataTable, Modal, AccessibilityWidget, Voice/TTS, DocumentUploader)"]
    end

    subgraph Edge["HTTP Security Boundary (Middleware)"]
        SecHdr["SecurityHeadersMiddleware"]
        Throttle["Rate Limiter (throttle:6,1 & throttle:5,1)"]
        Auth["Session Auth + CSRF + Spatie Role Middleware"]
        InertiaMW["HandleInertiaRequests (Shared Auth/Flash/Permissions)"]
    end

    subgraph Application["Application Layer (app/Http)"]
        Requests["FormRequests (StoreMahasiswaRequest, StoreLuaranRequest, dll)"]
        Controllers["26 Domain Controllers (Public, Mahasiswa, Alumni, Admin, FileController)"]
    end

    subgraph Domain["Domain Services & Support Layer"]
        Services["7 Services (ImportService, MasterDataImportService, DisabilitasService, CmsContentService, StatistikService, LaporanService, StudentAccountService)"]
        Support["Support Helpers (PrivateStorage, ImportNormalizer, CsvSanitizer)"]
    end

    subgraph Persistence["Persistence & Storage Layer"]
        Models["21 Eloquent Models"]
        DB[("MySQL / SQLite")]
        PrivDisk[("Local Private Disk: storage/app/private")]
        PubDisk[("Public Disk: public/uploads & assets")]
    end

    Presentation --> Edge
    Edge --> Requests
    Requests --> Controllers
    Controllers --> Services
    Controllers --> Support
    Services --> Support
    Services --> Models
    Controllers --> Models
    Models --> DB
    Support --> PrivDisk
    Controllers --> PubDisk
```

---

## 2. Pemisahan Tanggung Jawab per Lapisan

### 2.1 Middleware & Boundary (`app/Http/Middleware/`)
- `SecurityHeadersMiddleware`: Menambahkan header keamanan standar ke setiap respon web:
  - `X-Frame-Options: SAMEORIGIN` (anti-clickjacking)
  - `X-Content-Type-Options: nosniff` (anti-MIME sniffing)
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy` (membatasi fitur browser selain yang dibutuhkan seperti mikrofon lokal untuk dikte suara)
  - `Cross-Origin-Opener-Policy: same-origin` & `Cross-Origin-Resource-Policy: same-origin` serta penghapusan header `X-Powered-By`
  - `Strict-Transport-Security` kondisional saat berjalan di HTTPS.
- `HandleInertiaRequests`: Membagikan data minimal ke frontend (`auth.user`, `auth.roles`, `flash`, badge notifikasi pending) tanpa mengekspos password hash atau field sensitif.
- `RedirectIfAuthenticatedToDashboard`: Mengarahkan pengguna yang sudah login ke portal sesuai role (`mahasiswa` -> `/mahasiswa`, `alumni` -> `/alumni`, role manajemen -> `/admin`).

### 2.2 Validasi Input (`app/Http/Requests/`)
Validasi dipisahkan dari controller menggunakan 9 kelas `FormRequest`:
- `StoreMahasiswaRequest` & `UpdateMahasiswaRequest`: Membatasi nama maks 50 karakter, validasi dropdown disabilitas/hambatan/jalur masuk/bahasa/agama, format Tahun-Semester (TS), dan memblokir kebocoran input orang tua yang tidak sah.
- `StoreLuaranRequest`: Mendukung kategori standar maupun teks kustom dari pilihan `"Lainnya"` (`string`, `max:100`), format TS tahun perolehan, dan validasi berkas bukti.
- `StoreAkademikRequest`, `StoreJadwalRequest`, `StoreAspirasiRequest`, `StoreSuratRequest`, `StoreCmsRequest`, `UpdateProfilRequest`.

### 2.3 Domain Services (`app/Services/`)
Logika bisnis lintas-tabel diletakkan di lapisan service agar dapat digunakan ulang oleh Controller, Seeder, dan Automated Tests:
- `MasterDataImportService`: Sinkronisasi master data dari workbook Excel 23 kolom (Mahasiswa + Pendaftar MABA) dan 17 kolom (Alumni/Sidang) berbasis pemetaan nama header PhpSpreadsheet.
- `ImportService`: Parsing dan pratinjau unggahan Excel dari UI Admin sebelum commit ke database.
- `DisabilitasService`: Normalisasi ragam disabilitas (`Netra`, `Rungu`, `Wicara`, `Daksa`, `Grahita`, `Autis`, `Mental / Psikososial`, `Ganda / Multi`, dll.).
- `StudentAccountService`: Provisioning otomatis akun `user` berbasis NIM dengan sandi awal ter-hash `lld# + 6 digit terakhir NIM` dan sinkronisasi role Spatie (`mahasiswa`/`alumni`).
- `CmsContentService`: Manajemen section CMS terstruktur termasuk kolom JSON `meta` untuk Indikator/Target/PIC program kerja, profil pejabat sambutan, dan informasi kontak.
- `StatistikService`: Agregasi metrik publik non-PII (aktif, lulusan, proker, distribusi disabilitas, grafik prodi/angkatan).
- `LaporanService`: Pengolahan data laporan eksekutif untuk ekspor CSV dan PDF berkop resmi UNPAM.

### 2.4 Support Utilities (`app/Support/`)
- `PrivateStorage`: Abstraksi penyimpanan dan penghapusan berkas sensitif ke disk `local` (`storage/app/private`) dengan pencegahan path traversal.
- `ImportNormalizer`: Sanitasi kanonikal untuk Title Case nama depan, pembersihan karakter NBSP (`\u{00A0}`), normalisasi NIM, format nomor HP, format TS (`YYYY/(YYYY+1) Ganjil|Genap`), serta deteksi status lulus vs proses revisi/sidang.
- `CsvSanitizer`: Netralisasi formula injection (`=`, `+`, `-`, `@`, tab, CR) pada seluruh ekspor CSV (`Alumni`, `Beasiswa`, `Laporan`, `Pemantauan Akademik`, `Laporan Pencairan Uang`).

---

## 3. Arsitektur Keamanan & Pertahanan Berlapis (Defense-in-Depth)

| Ancaman | Mekanisme Pertahanan | Lokasi Implementasi |
|---|---|---|
| **IDOR Berkas Pribadi (KTP, KK, KHS, Bukti Dana)** | Seluruh berkas sensitif disimpan di disk `local` (tidak dapat diakses via `/storage/...`). Akses wajib lewat `FileController::privat()` yang memverifikasi kepemilikan `idMahasiswa` atau role petugas yang berhak. | `app/Support/PrivateStorage.php`, `app/Http/Controllers/FileController.php` |
| **Path Traversal** | Penolakan jalur `..` dan validasi whitelist tipe & nama field (`dokumen`, `profil`, `khs`, `surat`, `pencairan`, `beasiswa`, `milestone`, `luaran`). | `FileController.php`, `PrivateStorage.php` |
| **Privilege Escalation** | Proteksi rute berlapis memakai middleware Spatie `role:...` di `routes/web.php` serta pemisahan ketat prefix `/mahasiswa/*`, `/alumni/*`, dan `/admin/*`. | `routes/web.php`, `tests/Feature/RbacSecurityTest.php` |
| **Brute Force & Spam** | Rate limiting `throttle:6,1` pada `POST /login` & `POST /kontak`; `throttle:5,1` pada `POST /forgot-password` & `POST /reset-password`. | `routes/web.php` |
| **CSRF & Session Hijacking** | Token CSRF Laravel aktif untuk semua mutasi, cookie sesi `HttpOnly`, `SameSite=lax`, dan opsi enkripsi session (`SESSION_ENCRYPT=true`). | `config/session.php`, `.env` |
| **XSS & MIME Sniffing** | Escaping bawaan React JSX, sanitasi HTML di tampilan berita (`stripTags`), dan header `X-Content-Type-Options: nosniff` pada respon web & stream file. | `SecurityHeadersMiddleware.php`, `FileController.php` |
| **Kebocoran Data Keuangan Ganda** | Pola Single Ledger: `pencairan_dana` menerima input mahasiswa, input langsung admin, dan auto-sync dari `permohonan_surat` via `updateOrCreate(['idPermohonanSurat' => $surat->id])`. | `PermohonanSuratController.php`, `PencairanDanaController.php` |

---

## 4. Arsitektur Frontend (`resources/js/`)

```text
resources/js/
  app.jsx                  # Entry point Inertia v3 + judul halaman "<Title> | LLD UNPAM"
  Layouts/
    PublicLayout.jsx       # Navbar inklusif, skip link, dropdown Escape-ready, footer
    AdminLayout.jsx        # Sidebar RBAC dinamis, topbar, modal ganti sandi, drawer mobile
    AuthLayout.jsx         # Split layout login/reset dengan hero <img> fetchPriority="high"
  Components/
    AccessibilityWidget.jsx # Pusat Aksesibilitas Alt+A (tema, ukuran teks, kontras, TTS)
    DataTable.jsx          # Tabel data responsif dengan pencarian, sort, dan pagination
    Modal.jsx              # Dialog aksesibel (role="dialog", aria-modal, Escape close)
    KategoriLuaranField.jsx # Selector kategori luaran + input mandiri "Lainnya"
    DocumentUploader.jsx   # Komponen unggah berkas dengan validasi dan status
    MahasiswaSelect.jsx    # Combobox pencarian mahasiswa untuk form admin
    TextToSpeechButton.jsx # Pembaca teks halaman/bagian via Web Speech API
    VoiceInputButton.jsx   # Dikte suara untuk membantu pengisian formulir
  lib/
    route.js               # Helper named route fallback sinkron dengan Ziggy/Laravel
    paperSizes.js          # Dimensi & aturan CSS @page untuk A4, F4, Legal, Letter, A5
    indonesiaCities.js     # Master dropdown wilayah, prodi, angkatan TS, jalur, luaran
  Pages/
    Public/                # Halaman company profile & statistik
    Auth/                  # Login, Forgot Password, Reset Password
    Mahasiswa/             # 10 halaman portal layanan mandiri mahasiswa
    Alumni/                # 6 halaman portal alumni & tracer study
    Admin/                 # 18 modul panel manajemen LLD
```
