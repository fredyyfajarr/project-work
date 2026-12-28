# 04 - Database Design & Data Governance

## 1. Ikhtisar Skema Database

Database NADI LLD UNPAM dikelola melalui **42 file migrasi Laravel** (`database/migrations/`) dan direpresentasikan oleh **21 Eloquent Model** (`app/Models/`). Mesin utama adalah **MySQL 8** (`lld_project_work`) untuk lingkungan lokal/produksi dan **SQLite in-memory** untuk pengujian otomatis PHPUnit.

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    MAHASISWA ||--o| USER : "memiliki akun (idMahasiswa)"
    MAHASISWA ||--o| KELUARGA : "data orang tua"
    MAHASISWA ||--o{ AKADEMIK : "riwayat IPS/IPK & KHS"
    MAHASISWA ||--o{ MILESTONE_AKADEMIK : "progres sempro/TA/wisuda"
    MAHASISWA ||--o{ LUARAN : "prestasi & karya"
    MAHASISWA ||--o{ JADWAL_MAHASISWA : "berkas jadwal kuliah"
    MAHASISWA ||--o{ ASPIRASI : "masukan & keluhan"
    MAHASISWA ||--o{ BEASISWA : "rekening & SK rektor"
    MAHASISWA ||--o{ PERMOHONAN_SURAT : "pengajuan surat & dana"
    MAHASISWA ||--o{ PENCAIRAN_DANA : "riwayat penerimaan uang"
    MAHASISWA ||--o{ TRACER_STUDY : "karier alumni"
    BEASISWA ||--o{ PENCAIRAN_DANA : "tautan opsional (idBeasiswa)"
    PERMOHONAN_SURAT ||--o| PENCAIRAN_DANA : "sinkron otomatis (idPermohonanSurat)"
    TEMPLATE_SURAT ||--o{ PERMOHONAN_SURAT : "acuan jenis & ukuran kertas"
    USER ||--o{ AKTIVITAS : "jejak audit"
    USER ||--o{ PASSWORD_RESET_REQUESTS : "permohonan reset"
    USER ||--o{ IMPORT_LOGS : "riwayat import Excel"

    MAHASISWA {
        int idMahasiswa PK
        string nim UK
        string nama "max 50 karakter"
        string jurusan
        string angkatan "Format TS: YYYY/(YYYY+1) Ganjil|Genap"
        string disabilitas
        string levelHambatan
        string jalurMasuk
        string kemampuanBahasa
        string agama
        string status "aktif|lulus|cuti|nonaktif|keluar"
        string fotoProfilStatus "none|pending|approved|rejected"
    }

    USER {
        int idUser PK
        string username UK
        string email
        string password
        string role "admin|ketua|staff|staff_serang|mahasiswa|alumni"
        int idMahasiswa FK
    }

    AKADEMIK {
        int idAkademik PK
        int idMahasiswa FK
        int semester
        decimal ips
        decimal ipk
        string fileKhs
        string statusVerifikasi "pending|terverifikasi|ditolak"
    }

    MILESTONE_AKADEMIK {
        bigint id PK
        int idMahasiswa FK
        enum jenis "sempro|sidang_skripsi|wisuda"
        date tanggal_daftar
        date tanggal_pelaksanaan
        enum status "terdaftar|diproses|selesai|ditolak"
        string berkas_bukti
    }

    TEMPLATE_SURAT {
        bigint id PK
        string nama_template
        string kode_surat
        string ukuran_kertas "A4|F4|Legal|Letter|A5"
        string orientasi "portrait|landscape"
        string status "aktif|nonaktif"
    }

    PERMOHONAN_SURAT {
        bigint id PK
        int idMahasiswa FK
        string jenis_surat
        date tanggal_pengajuan
        bool mengajukan_dana
        bigint nominal_diajukan
        string status_dana "tidak_ada|menunggu_validasi|disetujui|ditolak"
        bigint nominal_disetujui
        date tanggal_penyerahan_uang
        string bukti_penyerahan_uang
        string status "diajukan|diproses|selesai|ditolak"
    }

    PENCAIRAN_DANA {
        bigint id PK
        int idMahasiswa FK
        bigint idBeasiswa FK
        bigint idPermohonanSurat FK
        string kategori_dana "Beasiswa|Dana Pelatihan|Bantuan Lainnya"
        string nama_program
        string periode
        date tanggal_terima
        bigint nominal
        string foto_bukti
        string status_verifikasi "menunggu_verifikasi|terverifikasi|ditolak"
    }
```

---

## 3. Kamus Tabel & Model Domain

### 3.1 Identitas & Autentikasi
| Tabel | Model | Peran & Kolom Kunci |
|---|---|---|
| `mahasiswa` | `Mahasiswa` | Master identitas mahasiswa/alumni: `idMahasiswa` (PK), `nim` (UK), `nama` (max 50), `jurusan`, `angkatan` (TS), `reguler`, `disabilitas`, `levelHambatan`, `jalurMasuk`, `kemampuanBahasa`, `agama`, `status`, berkas privat (`fileKtp`, `fileKk`, `fileSuratKerja`, `fileIdCard`, `fileSertifikatToefl`, `fotoProfil`, `fotoProfilPending`, `fotoProfilStatus`), skor TOEFL. |
| `keluarga` | `Keluarga` | Data orang tua terisolasi (`idMahasiswa` FK): nama/pekerjaan/kontak ayah & ibu. Tidak dipaparkan ke publik. |
| `user` | `User` | Akun login aplikasi (`idUser` PK, `username` UK, `email`, `password`, `role`, `idMahasiswa` nullable FK). Terhubung ke tabel RBAC Spatie (`roles`, `permissions`, `model_has_roles`). |
| `password_reset_requests` | `PasswordResetRequest` | Antrean persetujuan reset sandi berbasis validasi Admin LLD (`username`, `email`, `token`, `status`, `approved_by`). |

### 3.2 Akademik, Progres Kelulusan & Kegiatan
| Tabel | Model | Peran & Kolom Kunci |
|---|---|---|
| `akademik` | `Akademik` | Nilai IPS & IPK per semester (`idMahasiswa`, `semester`, `ips`, `ipk`, `fileKhs`, `statusVerifikasi`, `catatanVerifikasi`, `verified_by`). |
| `milestone_akademik` | `MilestoneAkademik` | Progres tahapan akhir (`sempro`, `sidang_skripsi`, `wisuda`), tanggal daftar/pelaksanaan, status, `berkas_bukti`, `catatan`, `catatan_admin`. Menjadi sumber utama menu Pemantauan Akademik. |
| `luaran` | `Luaran` | Prestasi akademik/non-akademik mahasiswa (`judul`, `jenisLuaran` menerima preset & teks bebas dari `"Lainnya"`, `tingkat`, `tahun` format TS, `status`, `fileBukti`). |
| `jadwal_mahasiswa` | `JadwalMahasiswa` | Unggahan berkas jadwal kuliah mahasiswa per semester (`semester`, `tahun_akademik`, `file_jadwal`, `keterangan`). |
| `aspirasi` | `Aspirasi` | Aspirasi dan kendala layanan mahasiswa (`kategori`, `isi`, `status`, `tanggapan`, `ditanggapi_oleh`). |
| `tracer_study` | `TracerStudy` | Data karier alumni (status bekerja/wirausaha/studi lanjut, instansi, waktu tunggu kerja, kesesuaian bidang). |

### 3.3 Surat Menyurat & Keuangan (Beasiswa / Dana Pelatihan)
| Tabel | Model | Peran & Kolom Kunci |
|---|---|---|
| `template_surat` | `TemplateSurat` | Master format surat LLD beserta kolom revisi `ukuran_kertas` (`A4`, `F4`, `Legal`, `Letter`, `A5`) dan `orientasi` (`portrait`, `landscape`). |
| `permohonan_surat` | `PermohonanSurat` | Pengajuan surat mahasiswa dengan `tanggal_pengajuan`, lampiran jamak (`lampiran_pendukung` JSON), `file_surat_jadi`, serta modul dana (`mengajukan_dana`, `nominal_diajukan`, `keterangan_dana`, `status_dana`, `nominal_disetujui`, `tanggal_penyerahan_uang`, `bukti_penyerahan_uang`, `catatan_dana_admin`). |
| `nomorsurat` | `NomorSurat` | Pencatatan penomoran surat keluar LLD secara kronologis. |
| `beasiswa` | `Beasiswa` | Data rekening, jenis beasiswa, dokumen buku tabungan, `nomorSkRektor`, dan berkas SK ketentuan penerimaan beasiswa dari Rektor (`fileSkRektor`). |
| `pencairan_dana` | `PencairanDana` | Ledger terpusat pencairan Beasiswa, Dana Pelatihan, dan Bantuan Lainnya (`idMahasiswa`, `idBeasiswa`, `idPermohonanSurat`, `kategori_dana`, `nama_program`, `periode`, `tanggal_terima`, `nominal`, `metode_pencairan`, `foto_bukti`, `status_verifikasi`, `dicatat_oleh`). |

### 3.4 Konten Publik, Audit & Pendukung
| Tabel | Model | Peran & Kolom Kunci |
|---|---|---|
| `cms` | `Cms` | Konten dinamis halaman publik dengan kolom `slug`, `judul`, `deskripsi`, `gambar`, `link_berita`, `urutan`, `status`, dan kolom JSON `meta` untuk form terstruktur (Indikator/Target/PIC proker, sambutan, kontak, volunteer, PMB). |
| `legalitas_dokumen` | `LegalitasDokumen` | Daftar dokumen SK Rektor dan regulasi resmi (PDF) yang tayang di `/tentang/legalitas`. |
| `aktivitas` | `Aktivitas` | Log audit tindakan pengguna/admin (`user_id`, `aktivitas`, timestamps). |
| `import_logs` | `ImportLog` | Catatan riwayat eksekusi impor Excel (`nama_file`, jumlah berhasil/gagal, `user_id`). |
| `nilai`, `uploads` | `Nilai`, `Upload` | Tabel warisan/pendukung kompatibilitas migrasi data dari sistem native lama. |

---

## 4. Indeks Performa & Aturan Tata Kelola Data

1. **Indeks Performa (`2026_11_12_000001_add_performance_indexes.php`)**:
   - Menambahkan indeks komposit dan indeks filter pada kolom yang sering di-query (`mahasiswa.status`, `mahasiswa.jurusan`, `mahasiswa.angkatan`, `akademik.idMahasiswa + semester`, `luaran.status`, `aspirasi.status`, `beasiswa.status`, `permohonan_surat.status`, `milestone_akademik.idMahasiswa + jenis`, `pencairan_dana.tanggal_terima + kategori_dana`).
2. **Standarisasi Tahun-Semester (TS)**:
   - Kolom `mahasiswa.angkatan` dan `luaran.tahun` menggunakan string TS format `YYYY/(YYYY+1) Ganjil` atau `YYYY/(YYYY+1) Genap` (diperlebar lewat migrasi `2026_10_29_042154` dan `2026_11_11_000003`).
3. **Hasil Sinkronisasi Master Excel Aktual (Database Lokal `lld_project_work`)**:
   - **159 Mahasiswa** (termasuk 130 aktif, 28 lulus yang sudah wisuda/terima ijazah, 1 nonaktif, akun Fredy `231011400245` dipertahankan).
   - **113 catatan `milestone_akademik`** dan **28 catatan `tracer_study`** hasil pemetaan otomatis dari workbook terbaru.
   - Anomali sumber Excel (NIM tertukar `Siti Solihat` dikoreksi ke `211010700189`, 2 MABA `Sheet1` digabung, 1 pendaftar `MENGUNDURKAN DIRI` tanpa NIM dilewati, seluruh nama depan dinormalisasi Title Case).
