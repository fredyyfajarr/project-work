# 08 - Deployment, Local Setup & Operations Runbook

## 1. Prasyarat Lingkungan

| Komponen | Versi Minimum / Terverifikasi |
|---|---|
| PHP | `8.3+` (terverifikasi `8.3.30`) dengan ekstensi `pdo_mysql`, `mbstring`, `xml`, `zip`, `gd`, `fileinfo`, `openssl` |
| Composer | `2.x` |
| Node.js & NPM | Node `20+` / `22+`, NPM `10+` |
| Database | MySQL `8.0+` (lokal via DBngin atau Laragon) |

---

## 2. Panduan Setup Lokal (Windows: Laragon / DBngin)

### Langkah 1: Pastikan MySQL Aktif
1. Jalankan **DBngin** (atau **Laragon**) dan pastikan layanan MySQL berjalan pada port `3306`.
2. Pastikan database `lld_project_work` sudah tersedia (atau buat dengan `CREATE DATABASE lld_project_work CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`).

### Langkah 2: Konfigurasi Environment (`.env`)
Salin `.env.example` menjadi `.env` bila belum ada, lalu sesuaikan variabel inti:
```env
APP_NAME="NADI LLD UNPAM"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=lld_project_work
DB_USERNAME=root
DB_PASSWORD=

SESSION_DRIVER=database
SESSION_ENCRYPT=true
SESSION_HTTP_ONLY=true
SESSION_SAME_SITE=lax
```

### Langkah 3: Instalasi Dependensi, Migrasi & Build Aset
```powershell
composer install
npm install
php artisan key:generate
php artisan storage:link
php artisan migrate
npm run build
```

### Langkah 4: Seeding Role, CMS & Sinkronisasi Master Data Excel
```powershell
php artisan db:seed --class=RoleSeeder
php artisan db:seed --class=CmsSeeder
php artisan db:seed --class=MasterDataSyncSeeder
```

### Langkah 5: Menjalankan Server Pengembangan
- Mode build siap demo (disarankan untuk bimbingan):
  ```powershell
  npm run build
  php artisan serve --host=127.0.0.1 --port=8000
  ```
- Mode hot-reload saat coding frontend + backend bersamaan:
  ```powershell
  npm run dev:all
  ```

---

## 3. Panduan Deployment Produksi (Server Kampus / VPS)

1. **Setel `.env` Produksi**:
   - `APP_ENV=production`
   - `APP_DEBUG=false`
   - `APP_URL=https://lld.unpam.ac.id`
   - `SESSION_SECURE_COOKIE=true`
   - `SESSION_ENCRYPT=true`
   - Gunakan kredensial database khusus produksi (bukan `root` tanpa password).
2. **Build & Optimasi Cache Laravel**:
   ```bash
   composer install --no-dev --optimize-autoloader
   npm ci && npm run build
   php artisan migrate --force
   php artisan storage:link
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```
3. **Konfigurasi Web Server (Nginx / Apache)**:
   - Arahkan `DocumentRoot` **hanya** ke direktori `public/` (jangan pernah mengekspos direktori root proyek, `.env`, atau `storage/app/private`).
   - Aktifkan HTTPS (TLS 1.2/1.3) agar header HSTS pada `SecurityHeadersMiddleware` dan cookie `Secure` aktif otomatis.
   - Pastikan direktori `storage/` dan `bootstrap/cache/` dapat ditulis oleh user web server (`www-data` / `nginx`).

---

## 4. Prosedur Operasional (Runbook)

### 4.1 Sinkronisasi Ulang Master Data Excel
Apabila LLD memberikan pembaruan workbook master mahasiswa/alumni terbaru:
1. Lakukan backup database terlebih dahulu (`mysqldump -u root lld_project_work > backup_lld_YYYYMMDD.sql`).
2. Tempatkan workbook pada jalur yang dibaca `MasterDataSyncSeeder` atau gunakan menu **Admin -> Mahasiswa -> Import Excel (Preview -> Commit)** agar anomali data diperiksa sebelum tersimpan.
3. Verifikasi jumlah mahasiswa, status lulus/aktif, dan milestone di `/admin/pemantauan-akademik`.

### 4.2 Prosedur Backup Rutin
- **Database**: Backup harian MySQL (`mysqldump`) disimpan terpisah dari server aplikasi.
- **Berkas Privat**: Backup berkala folder `storage/app/private/` (berisi KTP, KK, KHS, pas foto, surat jadi, dan foto bukti pencairan dana) serta `public/uploads/` (gambar CMS).

### 4.3 Troubleshooting Umum
| Gejala | Penyebab Umum | Solusi Cepat |
|---|---|---|
| `SQLSTATE[HY000] [2002] Connection refused` | Layanan MySQL di DBngin/Laragon belum menyala. | Nyalakan MySQL di DBngin/Laragon, lalu muat ulang halaman. |
| Tampilan perubahan React/CSS tidak muncul | Bundel Vite lama atau cache route/view belum dibersihkan. | Jalankan `npm run build` dan `php artisan optimize:clear`. |
| Berkas privat menampilkan `403 Forbidden` | Akses lintas akun mahasiswa (anti-IDOR) atau role tidak memiliki izin modul. | Pastikan login dengan akun pemilik berkas atau role petugas sesuai matriks RBAC di [05-API-AND-USE-CASES.md](./05-API-AND-USE-CASES.md). |
| `419 Page Expired` saat submit form | Token CSRF kedaluwarsa setelah sesi lama tidak aktif. | Muat ulang halaman (`F5`) dan kirim ulang formulir. |
| PDF ekspor gagal memuat gambar/logo | Ekstensi PHP `gd` belum aktif atau aset logo hilang di `public/assets/`. | Aktifkan `extension=gd` di `php.ini` dan pastikan logo ada di `public/assets/`. |
