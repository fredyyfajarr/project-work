# 05 - API Contract & Core Use Cases

## 1. Konvensi Protokol Aplikasi

Portal NADI menggunakan arsitektur **Inertia.js v3 over Laravel Web Routes**:
- Permintaan navigasi biasa mengembalikan dokumen HTML shell (`app.blade.php`) yang langsung menyisipkan props halaman awal.
- Permintaan SPA dari client (`X-Inertia: true`) mengembalikan JSON `{ component, props, url, version }`.
- Endpoint mutasi (`POST`, `PUT`, `DELETE`) menggunakan proteksi **CSRF token** dan **cookie sesi terenkripsi**, mengembalikan `302 Redirect` disertai session flash `success` atau `error` (atau `422 Unprocessable Entity` pada kegagalan validasi).
- Endpoint khusus non-Inertia mencakup JSON agregat publik (`/statistik/data`), stream berkas privat anti-IDOR (`/file/privat/...`, `/file/jadwal/...`), serta ekspor file CSV dan PDF.

### Standar Kode Status HTTP
| Kode | Makna Operasional |
|---|---|
| `200 OK` | Halaman Inertia/HTML, payload JSON `/statistik/data`, stream berkas privat, atau unduhan CSV/PDF. |
| `302 Found` | Redirect setelah mutasi berhasil, gagal logika bisnis, atau pengguna belum autentikasi diarahkan ke `/login`. |
| `403 Forbidden` | Pelanggaran RBAC Spatie atau percobaan IDOR berkas privat mahasiswa lain. |
| `404 Not Found` | Resource/dokumen tidak ditemukan atau parameter `{type}`/`{field}` file privat tidak valid. |
| `422 Unprocessable Entity` | Validasi payload gagal (mis. nama > 50 karakter, ukuran file > 5 MB, nominal di luar rentang). |
| `429 Too Many Requests` | Melewati batas rate-limiting (`throttle:6,1` atau `throttle:5,1`). |

---

## 2. Daftar Kontrak Endpoint per Domain

### 2.1 Portal Publik & Autentikasi
| Method & Endpoint | Akses | Fungsi & Validasi |
|---|---|---|
| `GET /` | Publik | Beranda dinamis (CMS hero, statistik publik, berita acara, 4 lokasi kampus, form kontak). |
| `GET /tentang/{sejarah\|legalitas\|sambutan\|visi-misi\|struktur}` | Publik | Profil kelembagaan & dokumen PDF SK Legalitas aktif. |
| `GET /luaran/{berita\|kerjasama\|pelatihan}` | Publik | Dokumentasi berita acara, kerja sama mitra, dan pelatihan JBI. |
| `GET /layanan/{pmb\|volunteer\|kalender}` | Publik | Informasi PMB disabilitas, rekrutmen volunteer, dan kalender akademik. |
| `GET /program` & `/program/{inklusi\|setara\|beasiswa\|pelita\|link}` | Publik | Daftar 8 program kerja (Indikator, Target, PIC) dan halaman detail program. |
| `GET /statistik` & `GET /statistik/data` | Publik | Halaman statistik lengkap dan endpoint JSON live agregat non-PII. |
| `GET /search?q=...` | Publik | Pencarian lintas halaman statis dan konten CMS. |
| `POST /kontak` | Publik (`throttle:6,1`) | Kirim pesan ke pengelola (`nama` max:100, `email` valid, `pesan` max:1000). |
| `POST /login` | Guest (`throttle:6,1`) | Autentikasi sesi berbasis `username` (atau NIM) & `password`. |
| `POST /forgot-password` & `POST /reset-password` | Guest (`throttle:5,1`) | Pengajuan reset sandi (menunggu ACC admin) dan penyimpanan sandi baru via token valid. |
| `POST /logout` | `auth` | Mengakhiri sesi dan regenerasi token CSRF. |

### 2.2 Portal Layanan Mandiri Mahasiswa (`/mahasiswa/*`, role: `mahasiswa`)
| Method & Endpoint | Payload / Validasi Kunci | Hasil & Efek Samping |
|---|---|---|
| `GET /mahasiswa` | Dashboard ringkasan IPK, EWS, luaran, milestone, jadwal, dan surat | Props dashboard milik `idMahasiswa` sesi aktif. |
| `GET /mahasiswa/profil` & `POST /mahasiswa/profil` | `UpdateProfilRequest` (biodata & orang tua) | Menyimpan pembaruan profil. |
| `POST /mahasiswa/dokumen` & `DELETE /mahasiswa/dokumen/{field}` | `fileKtp`, `fileKk`, `fileSuratKerja`, `fileIdCard` (`pdf,jpg,jpeg,png`, max 5MB) | Disimpan ke `PrivateStorage` (`storage/app/private`). |
| `POST /mahasiswa/foto-profil` | `fotoProfil` (`jpg,jpeg,png`, max 3MB) | Disimpan ke `fotoProfilPending`, `fotoProfilStatus = pending` (menunggu ACC Admin). |
| `POST /mahasiswa/ganti-password` | `current_password`, `password` (min:8, confirmed) | Memperbarui hash sandi pengguna. |
| `POST /mahasiswa/akademik` & `/akademik/bulk` | `semester`, `ips` (`0..4`), `fileKhs` (`pdf,jpg,jpeg,png`, max 5MB) | Rekalkulasi IPK kumulatif otomatis; terkunci setelah `terverifikasi`. |
| `POST /mahasiswa/milestone` | `jenis` (`sempro\|sidang_skripsi\|wisuda`), `tanggal_pelaksanaan`, `berkas_bukti` | Mencatat pengajuan tahapan akhir mahasiswa. |
| `POST /mahasiswa/luaran` | `judul` (max:150), `jenisLuaran` (preset atau teks bebas `"Lainnya"`, max:100), `tingkat`, `tahun` (TS), `fileBukti` | Status awal `pending` menunggu validasi admin/staff. |
| `POST /mahasiswa/jadwal` | `semester`, `tahun_akademik`, `file_jadwal`, `keterangan` | Unggah jadwal kuliah untuk monitoring kepatuhan. |
| `POST /mahasiswa/surat` | `jenis_surat`, `keperluan`, `tanggal_pengajuan`, `mengajukan_dana` (bool), `nominal_diajukan` (`1000..500000000`), `keterangan_dana`, `files_lampiran[]` (maks 5 file) | Status surat `diajukan`; status dana `menunggu_validasi` jika mengajukan dana. |
| `POST /mahasiswa/beasiswa` | `namaBank`, `noRekening`, `atasNama`, `nikKtp`, `fileBukuTabungan` | Mencatat/memperbarui data rekening beasiswa. |
| `POST /mahasiswa/pencairan-dana` | `kategori_dana` (`Beasiswa\|Dana Pelatihan\|Bantuan Lainnya`), `nama_program`, `periode`, `tanggal_terima`, `nominal`, `metode_pencairan`, `foto_bukti` (wajib, max 5MB) | Tercatat di `pencairan_dana` dengan `status_verifikasi = menunggu_verifikasi`. |
| `POST /mahasiswa/aspirasi` | `kategori`, `isi` | Tercatat di `aspirasi` dengan status `diajukan`. |

### 2.3 Panel Manajemen & Pengawasan (`/admin/*`)
| Modul & Endpoint | Role Diizinkan | Operasi Utama |
|---|---|---|
| `GET /admin` | `admin\|ketua\|staff\|staff_serang` | Dashboard eksekutif, statistik mahasiswa/disabilitas, rata IPK (tampil `Belum Ada Data` bila kosong), aktivitas terbaru. |
| `GET /admin/mahasiswa` & CRUD | View: semua manajemen; Mutasi/Import/ACC Foto: `admin` | Daftar mahasiswa, filter status/prodi/disabilitas, preview & import Excel 23 kolom, cetak biodata PDF, ACC/tolak pas foto. |
| `GET /admin/alumni` & `/export` | `admin\|ketua\|staff\|staff_serang` | Data lulusan wisuda dan ekspor rekap Tracer Study. |
| `GET /admin/pemantauan-akademik` & `/export` | View/Export: semua manajemen; Update inline `POST /{idMahasiswa}/progres`: `admin` | Pemantauan status Sempro, Sidang TA, Wisuda, rekap global/prodi/angkatan, mahasiswa tingkat akhir belum Sempro, dan ekspor CSV. |
| `GET /admin/monitoring/*` | `admin\|ketua\|staff\|staff_serang` | Monitoring akademik (semua, lulus, terlambat, bermasalah/EWS, per status, detail mahasiswa). |
| `GET /admin/monitoring-jadwal` & `/monitoring-aspirasi` | View: semua manajemen; Tanggapi aspirasi: `admin\|staff\|staff_serang` (`ketua` read-only) | Kepatuhan unggah jadwal (live preview viewer) & tindak lanjut aspirasi (`POST .../tanggapi`). |
| `GET /admin/milestone` & `POST /{id}/status` | View: semua manajemen; Update status: `admin` | Pemantauan dan validasi tahapan Sempro, Sidang Skripsi, dan Wisuda. |
| `GET /admin/permohonan-surat` & `POST /{id}/status` | `admin` | Validasi surat, unggah surat jadi, validasi nominal dana disetujui, unggah bukti penyerahan uang, serta auto-sync ke `pencairan_dana`. |
| `GET /admin/template-surat` & CRUD | `admin` | Kelola template surat resmi beserta `ukuran_kertas` (`A4\|F4\|Legal\|Letter\|A5`) dan `orientasi` (`portrait\|landscape`). |
| `GET /admin/beasiswa` & CRUD/Verifikasi | `admin\|staff` | Verifikasi rekening beasiswa, lampiran SK ketentuan Rektor, sinkronisasi master, dan ekspor data. |
| `GET /admin/laporan-pencairan-uang` (`/export`, `/pdf`) | View/CSV/PDF: `admin\|ketua\|staff`; Tambah/Verifikasi: `admin\|staff`; Hapus: `admin` | Rekap penerimaan Beasiswa & Dana Pelatihan, verifikasi bukti foto mahasiswa, input pencairan langsung, ekspor CSV dan PDF A4 Landscape. |
| `GET /admin/luaran` & `POST /validasi/{id}/{status}` | View/Validasi: `admin\|staff\|staff_serang`; CRUD/Import: `admin` | Filter kategori dinamis (termasuk kategori mandiri `"Lainnya"`), validasi prestasi. |
| `GET /admin/akademik` & `/verifikasi`, `/cms`, `/legalitas-dokumen`, `/users`, `/reset-requests` | `admin` | Kelola nilai & verifikasi KHS, Visual CMS (form terstruktur Indikator/Target/PIC), dokumen SK legalitas, kelola akun, dan persetujuan reset password. |

### 2.4 Gerbang Berkas Privat (`GET /file/privat/{type}/{id}/{field?}`)
Seluruh akses memerlukan middleware `auth, verified` dan pemeriksaan kepemilikan anti-IDOR:
- `dokumen` (`fileKtp|fileKk|fileSuratKerja|fileIdCard|fileSertifikatToefl`): Pemilik atau petugas manajemen.
- `profil` (`aktif` untuk pemilik/manajemen; `pending` khusus pemilik/`admin`).
- `khs`, `milestone`, `aspirasi`: Pemilik atau petugas manajemen.
- `surat` (`jadi|selesai|bukti-dana|lampiran-{n}` dengan validasi integer ketat): Pemilik atau `admin`.
- `pencairan`: Pemilik atau `admin|ketua|staff`.
- `beasiswa` (`sk_rektor|buku_tabungan`): Pemilik atau `admin|staff`.
- `luaran`: Pemilik atau `admin|ketua|staff|staff_serang`.

---

## 3. Alur Use Case Inti (Sequence Diagram)

### Use Case A: Permohonan Surat dengan Pengajuan Dana hingga Masuk Laporan Pencairan Uang

```mermaid
sequenceDiagram
    actor Mhs as Mahasiswa Disabilitas
    participant Portal as Portal Mahasiswa (/mahasiswa/surat)
    participant Admin as Admin LLD (/admin/permohonan-surat)
    participant Storage as PrivateStorage (local disk)
    participant DB as MySQL (permohonan_surat & pencairan_dana)

    Mhs->>Portal: Ajukan surat + nominal_diajukan + lampiran
    Portal->>Storage: Simpan lampiran pendukung ke storage/app/private
    Portal->>DB: Insert permohonan_surat (status=diajukan, status_dana=menunggu_validasi)
    Admin->>DB: Tinjau pengajuan surat & nominal diajukan
    Admin->>Storage: Unggah file_surat_jadi & bukti_penyerahan_uang
    Admin->>DB: Update status=selesai, status_dana=disetujui, nominal_disetujui
    Admin->>DB: Auto-upsert pencairan_dana (idPermohonanSurat = surat.id, status=terverifikasi)
    Mhs->>Portal: Unduh surat jadi & lihat nominal disetujui + bukti penyerahan via /file/privat/surat/...
```

### Use Case B: Pencatatan Pencairan Beasiswa/Pelatihan & Laporan Keuangan Admin

```mermaid
sequenceDiagram
    actor Mhs as Mahasiswa
    participant Beasiswa as Portal Beasiswa (/mahasiswa/pencairan-dana)
    participant Admin as Admin / Staff Viktor (/admin/laporan-pencairan-uang)
    participant Ketua as Kepala LLD (ketua)

    Mhs->>Beasiswa: Input kategori, tanggal_terima, nominal, unggah foto_bukti
    Beasiswa-->>Admin: Masuk antrean (status_verifikasi=menunggu_verifikasi)
    Admin->>Admin: Cek foto_bukti via /file/privat/pencairan/{id} & klik Verifikasi Sah
    Ketua->>Admin: Buka /admin/laporan-pencairan-uang & unduh Rekap CSV / PDF A4 Landscape
```
