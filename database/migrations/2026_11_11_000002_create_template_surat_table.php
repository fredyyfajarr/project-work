<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('template_surat', function (Blueprint $table) {
            $table->id();
            $table->string('nama_template', 150);
            $table->string('kode_surat', 30);
            $table->string('perihal', 200);
            $table->string('pejabat_nama', 150)->default('Dr. Nani Rusnaeni, S.E., M.M.');
            $table->string('pejabat_jabatan', 150)->default('Kepala Lembaga Layanan Disabilitas');
            $table->string('pejabat_nip', 50)->nullable()->default('0412087501');
            $table->string('format_nomor', 150)->default('{nomor}/UNPAM/LLD-{kode}/{bulan}/{tahun}');
            $table->text('konten_pembuka')->nullable();
            $table->text('konten_penutup')->nullable();
            $table->string('syarat_lampiran', 255)->nullable();
            $table->integer('urutan')->default(1);
            $table->enum('status', ['aktif', 'nonaktif'])->default('aktif');
            $table->timestamps();
        });

        // Seed 5 template surat resmi LLD UNPAM
        DB::table('template_surat')->insert([
            [
                'nama_template' => 'Surat Keterangan Aktif Mahasiswa Disabilitas',
                'kode_surat' => 'SKET',
                'perihal' => 'Surat Keterangan Mahasiswa Aktif Disabilitas',
                'pejabat_nama' => 'Dr. Nani Rusnaeni, S.E., M.M.',
                'pejabat_jabatan' => 'Kepala Lembaga Layanan Disabilitas',
                'pejabat_nip' => '0412087501',
                'format_nomor' => '{nomor}/UNPAM/LLD-KET/{bulan}/{tahun}',
                'konten_pembuka' => 'Yang bertanda tangan di bawah ini Kepala Lembaga Layanan Disabilitas (LLD) Universitas Pamulang menerangkan dengan sebenarnya bahwa:',
                'konten_penutup' => 'Demikian surat keterangan ini dibuat dengan sebenarnya dan diberikan kepada yang bersangkutan untuk dapat dipergunakan sebagaimana mestinya.',
                'syarat_lampiran' => 'KTM / Bukti Registrasi Semester Berjalan',
                'urutan' => 1,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama_template' => 'Surat Rekomendasi Beasiswa',
                'kode_surat' => 'SREK',
                'perihal' => 'Surat Rekomendasi Beasiswa Afirmasi / Prestasi Inklusif',
                'pejabat_nama' => 'Dr. Nani Rusnaeni, S.E., M.M.',
                'pejabat_jabatan' => 'Kepala Lembaga Layanan Disabilitas',
                'pejabat_nip' => '0412087501',
                'format_nomor' => '{nomor}/UNPAM/LLD-REK/{bulan}/{tahun}',
                'konten_pembuka' => 'Kepala Lembaga Layanan Disabilitas (LLD) Universitas Pamulang dengan ini memberikan rekomendasi penuh kepada mahasiswa di bawah ini:',
                'konten_penutup' => 'Berdasarkan rekam jejak akademik, kedisiplinan, dan keaktifan yang bersangkutan, LLD Universitas Pamulang merekomendasikan mahasiswa tersebut untuk diikutsertakan dalam program beasiswa.',
                'syarat_lampiran' => 'KHS / Transkrip Nilai Terakhir & Bukti Prestasi',
                'urutan' => 2,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama_template' => 'Surat Pengantar Sidang / Sempro',
                'kode_surat' => 'SPENG',
                'perihal' => 'Surat Pengantar Asesmen & Fasilitasi Sidang Skripsi/Sempro',
                'pejabat_nama' => 'Dr. Nani Rusnaeni, S.E., M.M.',
                'pejabat_jabatan' => 'Kepala Lembaga Layanan Disabilitas',
                'pejabat_nip' => '0412087501',
                'format_nomor' => '{nomor}/UNPAM/LLD-PENG/{bulan}/{tahun}',
                'konten_pembuka' => 'Sehubungan dengan pelaksanaan ujian seminar proposal / sidang skripsi mahasiswa berkebutuhan khusus, Kepala LLD UNPAM menerangkan:',
                'konten_penutup' => 'Mohon bantuan dan kerja sama pihak Program Studi serta Dewan Penguji untuk memberikan penyesuaian fasilitas (waktu tambahan/pendamping JBI/ruang aksesibel) sesuai ragam kebutuhan khusus mahasiswa.',
                'syarat_lampiran' => 'Bukti ACC Judul / Pengajuan Sidang dari Program Studi',
                'urutan' => 3,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama_template' => 'Surat Keterangan Pendampingan Khusus',
                'kode_surat' => 'SKPK',
                'perihal' => 'Surat Keterangan Hak Aksesibilitas & Pendampingan Khusus Perkuliahan',
                'pejabat_nama' => 'Dr. Nani Rusnaeni, S.E., M.M.',
                'pejabat_jabatan' => 'Kepala Lembaga Layanan Disabilitas',
                'pejabat_nip' => '0412087501',
                'format_nomor' => '{nomor}/UNPAM/LLD-KPK/{bulan}/{tahun}',
                'konten_pembuka' => 'Lembaga Layanan Disabilitas (LLD) Universitas Pamulang menerangkan bahwa mahasiswa di bawah ini memerlukan layanan pendampingan dan penyesuaian akses perkuliahan:',
                'konten_penutup' => 'Diharapkan kepada seluruh dosen pengampu mata kuliah agar memfasilitasi kebutuhan aksesibilitas pembelajaran (bahan ajar adaptif, asistensi relawan, tempat duduk ramah mobilitas).',
                'syarat_lampiran' => 'KRS Semester Berjalan & Asesmen Hambatan',
                'urutan' => 4,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'nama_template' => 'Surat Izin Perkuliahan / Dispensasi',
                'kode_surat' => 'SIZIN',
                'perihal' => 'Surat Dispensasi / Izin Perkuliahan Resmi LLD',
                'pejabat_nama' => 'Dr. Nani Rusnaeni, S.E., M.M.',
                'pejabat_jabatan' => 'Kepala Lembaga Layanan Disabilitas',
                'pejabat_nip' => '0412087501',
                'format_nomor' => '{nomor}/UNPAM/LLD-IZIN/{bulan}/{tahun}',
                'konten_pembuka' => 'Kepala Lembaga Layanan Disabilitas Universitas Pamulang memberikan dispensasi perkuliahan kepada mahasiswa berikut:',
                'konten_penutup' => 'Dispensasi ini diberikan sehubungan dengan partisipasi aktif dalam kegiatan/tugas resmi kelembagaan atau kondisi kesehatan yang terdokumentasi.',
                'syarat_lampiran' => 'Surat Tugas / Surat Keterangan Dokter Terkait',
                'urutan' => 5,
                'status' => 'aktif',
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('template_surat');
    }
};
