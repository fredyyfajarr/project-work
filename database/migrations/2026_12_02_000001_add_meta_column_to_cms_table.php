<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (! Schema::hasColumn('cms', 'meta')) {
            Schema::table('cms', function (Blueprint $table) {
                $table->json('meta')->nullable()->after('link_berita');
            });
        }

        $prokerDefaults = [
            'proker-pmb' => [
                'tag' => 'AKSESIBILITAS PMB',
                'indikator' => 'Jumlah sekolah mitra (SLB/SKHN), jumlah pendaftar, laporan kegiatan',
                'target' => 'Minimal 20 Sekolah Mitra & 30 Peserta',
                'pic' => 'Ibu Rini & Tim Promosi',
            ],
            'proker-beasiswa' => [
                'tag' => 'BEASISWA & INKLUSI',
                'indikator' => 'Jumlah mahasiswa penerima beasiswa, dokumen pengajuan, laporan kegiatan',
                'target' => 'Seluruh Maba Disabilitas Terfasilitasi 100%',
                'pic' => 'Tim Kemahasiswaan LLD',
            ],
            'proker-orientasi' => [
                'tag' => 'ORIENTASI INKLUSIF',
                'indikator' => 'Modul orientasi adaptif, laporan keterlibatan mahasiswa baru disabilitas',
                'target' => '100% Maba Disabilitas Terdampingi',
                'pic' => 'Ibu Lilis & Tim Panitia',
            ],
            'proker-kerjasama' => [
                'tag' => 'KOLABORASI EKSTERNAL',
                'indikator' => 'Dokumen PKS/IA aktif, jumlah seminar/pelatihan bersama, evaluasi dampak',
                'target' => 'Minimal 5 Mitra Baru / Tahun',
                'pic' => 'Ketua & Sekretaris LLD',
            ],
            'proker-minat-bakat' => [
                'tag' => 'PRESTASI & UKM',
                'indikator' => 'Jumlah kejuaraan yang diikuti, jumlah karya tulisan terbit',
                'target' => 'Minimal 5 Delegasi Kompetisi Nasional',
                'pic' => 'Pembina UKM & LLD',
            ],
            'proker-fasilitas' => [
                'tag' => 'SARANA AKSESIBILITAS',
                'indikator' => 'Daftar inventaris sarana aksesibel, kelengkapan JBI/Relawan per semester',
                'target' => 'Standar Kampus Ramah Disabilitas',
                'pic' => 'Tim Sarpras & LLD',
            ],
            'proker-lulusan-tracer' => [
                'tag' => 'KARIER & EVALUASI KAK',
                'indikator' => 'Rata-rata IPK lulusan, waktu tunggu karir, dan kesesuaian bidang kerja',
                'target' => 'IPK > 3.00, Masa Tunggu < 6 Bulan, Kesesuaian Bidang 75%',
                'pic' => 'TIM LLD',
            ],
            'proker-volunteer' => [
                'tag' => 'RELAWAN INKLUSIF',
                'indikator' => 'Dokumen penerimaan volunteer, seleksi berkas, dan evaluasi berkala',
                'target' => 'Minimal 10 Volunteer Terseleksi & Tersertifikasi',
                'pic' => 'Ibu Lilis & Tim LLD',
            ],
        ];

        $rows = DB::table('cms')->get();
        foreach ($rows as $row) {
            if (! empty($row->meta)) {
                continue;
            }

            $slug = (string) ($row->menu_slug ?? '');
            $desc = (string) ($row->deskripsi ?? '');
            $updates = [];

            if (isset($prokerDefaults[$slug])) {
                $meta = $prokerDefaults[$slug];

                // Extract Target & PIC if embedded inside legacy deskripsi string
                if (preg_match('/Target\s*:\s*(.+?)(?=\s+PIC\s*:|\s*$)/iu', $desc, $mTarget)) {
                    $extractedTarget = trim(rtrim($mTarget[1], ". \t\n\r\0\x0B"));
                    if ($extractedTarget !== '') {
                        $meta['target'] = $extractedTarget;
                    }
                }
                if (preg_match('/PIC\s*:\s*(.+?)$/iu', $desc, $mPic)) {
                    $extractedPic = trim(rtrim($mPic[1], ". \t\n\r\0\x0B"));
                    if ($extractedPic !== '') {
                        $meta['pic'] = $extractedPic;
                    }
                }

                $cleanDesc = trim(preg_replace('/\s*Target\s*:\s*.*$/isu', '', $desc));
                $updates['deskripsi'] = $cleanDesc !== '' ? $cleanDesc : $desc;
                $updates['meta'] = json_encode($meta, JSON_UNESCAPED_UNICODE);
            } elseif ($slug === 'kontak-lld') {
                $email = 'lld@unpam.ac.id';
                $telepon = '(021) 7412566';

                if (preg_match('/Email\s*:\s*([^\s|]+)/iu', $desc, $mEmail)) {
                    $email = trim($mEmail[1]);
                }
                if (preg_match('/Telp(?:on)?\s*:\s*(.+?)$/iu', $desc, $mTelp)) {
                    $telepon = trim($mTelp[1]);
                }

                $cleanAddress = trim(preg_replace('/\.?\s*Email\s*:.*$/isu', '', $desc));
                $updates['deskripsi'] = $cleanAddress !== ''
                    ? $cleanAddress
                    : 'Kampus Viktor Gd. Viktor Lt. 1, Jl. Raya Puspitek No. 46, Buaran, Serpong, Tangerang Selatan';
                if (empty($row->link_berita)) {
                    $updates['link_berita'] = 'https://linktr.ee/lld_unpam';
                }
                $updates['meta'] = json_encode([
                    'email' => $email,
                    'telepon' => $telepon,
                    'jam_layanan' => 'Senin – Jumat, 08.00 – 16.00 WIB',
                ], JSON_UNESCAPED_UNICODE);
            } elseif ($slug === 'tentang-sambutan') {
                $existingLink = trim((string) ($row->link_berita ?? ''));
                $isUrl = (bool) filter_var($existingLink, FILTER_VALIDATE_URL);
                $namaPejabat = (! $isUrl && $existingLink !== '') ? $existingLink : 'Dr. Nani Rusnaeni, S.E., M.M.';

                $updates['meta'] = json_encode([
                    'nama_pejabat' => $namaPejabat,
                    'jabatan_pejabat' => 'Kepala Lembaga Layanan Disabilitas Universitas Pamulang',
                ], JSON_UNESCAPED_UNICODE);
                if (! $isUrl && $existingLink !== '') {
                    $updates['link_berita'] = null;
                }
            } elseif ($slug === 'beranda-hero') {
                $updates['meta'] = json_encode([
                    'subjudul' => 'UNIVERSITAS PAMULANG',
                    'cta_label' => 'Statistik Lengkap LLD',
                ], JSON_UNESCAPED_UNICODE);
            } elseif ($slug === 'layanan-pmb') {
                $updates['meta'] = json_encode([
                    'informasi_poin' => [
                        'Pendaftaran dilakukan secara online melalui Lembaga Layanan Disabilitas Universitas Pamulang.',
                        'Calon mahasiswa wajib mengisi data diri secara lengkap, jujur, dan benar.',
                        'Informasi yang dikumpulkan akan dijamin kerahasiaannya dan digunakan hanya untuk keperluan akademik serta layanan aksesibilitas.',
                        'Setelah pengisian formulir, calon mahasiswa akan dihubungi oleh tim terkait untuk proses verifikasi atau wawancara kebutuhan khusus.',
                    ],
                    'berkas_wajib' => [
                        'KTP',
                        'Kartu Keluarga (KK)',
                        'Akta Kelahiran',
                        'Ijazah / SKL',
                        'Pas Foto (Background Merah)',
                        'Surat Izin Orang Tua',
                        'Surat Kesanggupan Biaya',
                        'Sertifikat Prestasi (Opsional)',
                        'Surat Keterangan Disabilitas',
                        'Surat Keterangan Kerja (Reguler C)',
                    ],
                    'kontak_nama' => 'Admin LLD UNPAM',
                    'kontak_detail' => '0857-7590-5020 (Rizki) | 0813-8085-7833 (Putri)',
                    'whatsapp_url' => 'https://wa.me/6285775905020',
                ], JSON_UNESCAPED_UNICODE);
            } elseif ($slug === 'layanan-volunteer') {
                $updates['meta'] = json_encode([
                    'syarat' => [
                        'Dosen Universitas Pamulang atau mahasiswa aktif (semester atas)',
                        'Bersedia terlibat aktif dalam kegiatan LLD',
                        'Bersedia mendampingi dan melayani mahasiswa disabilitas',
                    ],
                    'alur' => [
                        'Menghubungi LLD',
                        'Mengisi formulir pendaftaran relawan',
                        'Proses interview oleh LLD',
                        'Mengikuti pelatihan terkait pembelajaran disabilitas',
                        'Selesai & resmi menjadi volunteer',
                    ],
                    'benefit' => [
                        'Sertifikat Pelatihan',
                        'Sertifikat Volunteer',
                        'Pengalaman dalam pendidikan inklusif',
                        'Pengembangan soft skill & empati sosial',
                    ],
                ], JSON_UNESCAPED_UNICODE);
            }

            if ($updates !== []) {
                DB::table('cms')->where('idCms', $row->idCms)->update($updates);
            }
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('cms', 'meta')) {
            Schema::table('cms', function (Blueprint $table) {
                $table->dropColumn('meta');
            });
        }
    }
};
