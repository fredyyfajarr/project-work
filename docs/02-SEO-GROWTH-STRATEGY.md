# 02 - SEO, Accessibility & Institutional Growth Strategy

## 1. Tujuan Strategi Visibilitas Portal Publik

Portal publik LLD UNPAM (`lld.unpam.ac.id`) melayani calon mahasiswa penyandang disabilitas, orang tua, sekolah mitra (SLB/SKHN), volunteer, serta asesor akreditasi kampus. Strategi pertumbuhan difokuskan pada **keterjangkauan pencarian organik (SEO)**, **kepatuhan aksesibilitas digital (WCAG 2.2 AA)**, dan **kecepatan muat halaman (Core Web Vitals)**.

---

## 2. Fondasi Technical SEO yang Sudah Diterapkan

| Aspek SEO | Implementasi Aktual di Codebase |
|---|---|
| **Struktur URL Bersih & Semantik** | URL deskriptif berbasis kata kunci layanan: `/tentang/sejarah`, `/tentang/legalitas`, `/layanan/pmb`, `/layanan/volunteer`, `/program`, `/statistik`, `/luaran/berita`, `/kontak`. |
| **Redirect Legacy 301/302 (Anti-404)** | 18 route redirect di `routes/web.php` memetakan URL PHP lama (`/view/*.php`, `/index.php`) ke rute Laravel baru agar tautan lama dari dokumen/Google tidak menghasilkan error `404`. |
| **Hierarki Judul & Heading** | Setiap halaman publik memiliki `<title>` unik format `<Nama Halaman> | LLD UNPAM` (via `app.jsx` + `PageController.php`) dan tepat satu tag `<h1>` per dokumen (`Public/Home.jsx`, `AuthLayout.jsx`, halaman publik lainnya). |
| **Bahasa & Viewport Standar** | `resources/views/app.blade.php` menetapkan `<html lang="id">` dan `<meta name="viewport" content="width=device-width, initial-scale=1">` tanpa mengunci pinch-zoom pengguna. |
| **Pencarian Internal Lintas CMS** | `SearchController` (`/search?q=...`) mengindeks halaman statis dan konten dinamis tabel `cms` secara relevan. |
| **Akses Crawler** | `public/robots.txt` tersedia; seluruh endpoint privat (`/admin/*`, `/mahasiswa/*`, `/alumni/*`, `/file/privat/*`) diproteksi autentikasi sehingga tidak terindeks mesin pencari. |

---

## 3. Optimasi Core Web Vitals & Performa Muat

1. **Largest Contentful Paint (LCP)**:
   - Gambar hero di `Public/Home.jsx` dan `AuthLayout.jsx` menggunakan elemen HTML `<img>` asli dengan atribut `fetchPriority="high"` (bukan CSS `background-image`), sehingga browser langsung memprioritaskan pemuatan gambar utama sejak HTML diterima.
2. **Cumulative Layout Shift (CLS)**:
   - Logo instansi (Yayasan Sasmita Jaya, UNPAM, LLD) dan ikon pada navbar/beranda mencantumkan atribut dimensi intrinsik (`width` dan `height`).
   - Gambar kartu berita di bawah lipatan layar (`below-the-fold`) menggunakan `loading="lazy"`.
3. **Render-Blocking Prevention**:
   - Font `Plus Jakarta Sans` di `app.blade.php` menggunakan `preconnect` + pola asinkron `media="print" onload="this.media='all'"` dengan `<noscript>` fallback.
   - Bundling Vite 7 memecah kode per halaman Inertia (`code splitting`) sehingga pengunjung publik tidak mengunduh bundel halaman admin.

---

## 4. Strategi Konten & Pertumbuhan Inklusif (Berbasis KAK LLD)

### Pilar Konten Publik
1. **PMB Ramah Disabilitas (`/layanan/pmb`)**: Menjawab pencarian organik terkait *kuliah disabilitas UNPAM*, *beasiswa ADIK disabilitas*, dan *jalur SETARA PMBD*.
2. **Transparansi Data Statistik (`/statistik`)**: Menyajikan agregat real-time jumlah mahasiswa aktif, lulusan, program kerja, dan sebaran ragam disabilitas tanpa membocorkan data pribadi (PII), meningkatkan kepercayaan calon pendaftar dan asesor akreditasi.
3. **Dokumentasi Berita & Kerja Sama (`/luaran/berita`, `/luaran/kerjasama`, `/luaran/pelatihan`)**: Dikelola langsung lewat Visual CMS (`/admin/cms`) oleh tim LLD tanpa perlu ubah kode.
4. **Rekrutmen Volunteer Inklusif (`/layanan/volunteer`)**: Informasi syarat, alur, dan manfaat terstruktur agar mahasiswa/dosen UNPAM mudah bergabung sebagai pendamping.

### Diferensiator Pertumbuhan: Aksesibilitas sebagai Nilai Jual
- **Dual Theme (Light Academic & Dark Midnight)** dengan kontras teruji `17/17 PASS` WCAG AA.
- **Pusat Aksesibilitas (`Alt + A`)**: Zoom teks hingga `+45%`, mode Kontras Tinggi (`19.56:1`), Monokrom, Spasi Teks, Font Ramah Disleksia, Sorot Tautan, Kursor Besar, dan pembaca layar **Text-to-Speech (TTS)** berbahasa Indonesia.

---

## 5. Rencana Penguatan SEO Tahap Lanjut (Pasca-Deploy Domain Produksi)

Saat aplikasi sudah terpasang pada domain resmi `https://lld.unpam.ac.id`:
1. Tambahkan meta tag `<meta name="description">`, Open Graph (`og:title`, `og:description`, `og:image`), dan `rel="canonical"` dinamis per halaman di `app.blade.php` / Inertia `<Head>`.
2. Bangun generator `sitemap.xml` otomatis untuk seluruh halaman publik dan entri berita aktif.
3. Pasang structured data JSON-LD (`EducationalOrganization` / `CollegeOrUniversity`) untuk identitas resmi LLD Universitas Pamulang.
4. Daftarkan domain ke Google Search Console untuk memantau indeksasi halaman PMB, Beasiswa, dan Berita Acara.
