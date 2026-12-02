<?php

namespace App\Services;

use App\Models\Cms;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;
use Throwable;

class CmsContentService
{
    private static ?bool $schemaReadyRuntime = null;
    public const SECTIONS = [
        // 1. BERANDA
        'beranda-hero' => [
            'kategori' => 'beranda',
            'nama_menu' => 'Halaman Beranda',
            'default_judul' => 'LEMBAGA LAYANAN DISABILITAS',
            'default_deskripsi' => 'Pusat navigasi akademik dan dukungan inklusif bagi mahasiswa penyandang disabilitas Universitas Pamulang.',
            'default_gambar' => 'assets/BG UNPAM.jpg',
            'allow_link' => false,
            'urutan' => 0,
            'default_meta' => [
                'subjudul' => 'UNIVERSITAS PAMULANG',
                'cta_label' => 'Statistik Lengkap LLD',
            ],
        ],

        // 2. TENTANG
        'tentang-sejarah' => ['kategori' => 'tentang', 'nama_menu' => 'Sejarah LLD', 'default_judul' => 'Sejarah Lembaga Layanan Disabilitas UNPAM', 'default_deskripsi' => 'LLD UNPAM bermula dari Pusat Layanan Disabilitas (PLD) yang didirikan tahun 2017 untuk memfasilitasi mahasiswa berkebutuhan khusus menempuh pendidikan tinggi secara mandiri dan bermartabat.', 'default_gambar' => 'assets/sejarah.png', 'allow_link' => false, 'urutan' => 1],
        'tentang-legalitas' => ['kategori' => 'tentang', 'nama_menu' => 'Legalitas & SK Lembaga', 'default_judul' => 'Landasan Hukum & Legalitas Lembaga', 'default_deskripsi' => 'Dasar hukum kelembagaan LLD berlandaskan SK Rektor Universitas Pamulang serta komitmen undang-undang disabilitas dalam menjamin kesetaraan akses perkuliahan.', 'default_gambar' => 'assets/Logo LLD.png', 'allow_link' => false, 'urutan' => 2],
        'tentang-sambutan' => [
            'kategori' => 'tentang',
            'nama_menu' => 'Sambutan Kepala LLD',
            'default_judul' => 'Sambutan Kepala Lembaga Layanan Disabilitas',
            'default_deskripsi' => 'Selamat datang di portal resmi Lembaga Layanan Disabilitas Universitas Pamulang. Kami bertekad mendampingi talenta mahasiswa disabilitas menuju kemandirian akademik dan prestasi nasional.',
            'default_gambar' => 'assets/kepalaLembaga.jpg',
            'allow_link' => false,
            'urutan' => 3,
            'default_meta' => [
                'nama_pejabat' => 'Dr. Nani Rusnaeni, S.E., M.M.',
                'jabatan_pejabat' => 'Kepala Lembaga Layanan Disabilitas Universitas Pamulang',
            ],
        ],
        'tentang-visi-misi' => ['kategori' => 'tentang', 'nama_menu' => 'Visi & Misi LLD', 'default_judul' => 'Visi & Misi Layanan Inklusif', 'default_deskripsi' => 'Menjadi pusat layanan disabilitas terdepan di tingkat nasional yang humanis, religius, dan berkeadilan bagi seluruh civitas akademika berkebutuhan khusus.', 'default_gambar' => 'assets/BG UNPAM.jpg', 'allow_link' => false, 'urutan' => 4],
        'tentang-struktur' => ['kategori' => 'tentang', 'nama_menu' => 'Struktur Organisasi', 'default_judul' => 'Struktur Organisasi & Tata Kelola LLD', 'default_deskripsi' => 'Susunan pimpinan, staf pendamping akademik, tim juru bahasa isyarat, dan koordinator volunteer kampus Viktor dan kampus Serang.', 'default_gambar' => 'assets/struktur.jpg', 'allow_link' => false, 'urutan' => 5],

        // 3. LUARAN
        'berita-acara' => ['kategori' => 'luaran', 'nama_menu' => 'Berita Acara', 'default_judul' => 'Berita Acara LLD UNPAM', 'default_deskripsi' => 'Dokumentasi kegiatan, informasi, dan berita acara Lembaga Layanan Disabilitas Universitas Pamulang.', 'default_gambar' => 'assets/implementasi1.jpg', 'allow_link' => true, 'urutan' => 6],
        'implementasi-kerja-sama' => ['kategori' => 'luaran', 'nama_menu' => 'Implementasi Kerja Sama', 'default_judul' => 'Implementasi Kerja Sama Mitra', 'default_deskripsi' => 'Universitas Pamulang melalui LLD menjalin kerja sama dengan berbagai institusi dalam penguatan layanan disabilitas yang inklusif.', 'default_gambar' => 'assets/implementasi1.jpg', 'allow_link' => true, 'urutan' => 7],
        'pelatihan-juru-bahasa-isyarat' => ['kategori' => 'luaran', 'nama_menu' => 'Pelatihan Juru Bahasa Isyarat', 'default_judul' => 'Pelatihan Juru Bahasa Isyarat', 'default_deskripsi' => 'Pelatihan Juru Bahasa Isyarat untuk volunteer pendamping mahasiswa Tuli.', 'default_gambar' => 'assets/pelatihan1.jpg', 'allow_link' => true, 'urutan' => 8],

        // 4. LAYANAN
        'layanan-pmb' => [
            'kategori' => 'layanan',
            'nama_menu' => 'PMB Mahasiswa Disabilitas',
            'default_judul' => 'Penerimaan Mahasiswa Baru Ramah Disabilitas',
            'default_deskripsi' => 'Jalur PMB inklusif terpadu dengan asesmen awal kebutuhan khusus, konsultasi program studi ramah disabilitas, dan pendampingan registrasi.',
            'default_gambar' => 'uploads/cms/berita-acara-1781889800-6a357b08bc1d9.jpeg',
            'allow_link' => true,
            'default_link' => 'https://drive.google.com/drive/folders/1LXGtE-b14nrZDJIc1DcQodO65FZ9WlkM?usp=sharing',
            'urutan' => 9,
            'default_meta' => [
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
            ],
        ],
        'layanan-volunteer' => [
            'kategori' => 'layanan',
            'nama_menu' => 'Volunteer LLD',
            'default_judul' => 'Program Volunteer Pendamping Disabilitas',
            'default_deskripsi' => 'Perekrutan mahasiswa sukarelawan untuk pendampingan perkuliahan, mobilitas kampus, notetaking, dan bimbingan peer-group bagi teman disabilitas.',
            'default_gambar' => 'assets/pelatihan1.jpg',
            'allow_link' => true,
            'default_link' => 'https://shorturl.at/5IaZw',
            'urutan' => 10,
            'default_meta' => [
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
            ],
        ],
        'kalender-akademik' => ['kategori' => 'layanan', 'nama_menu' => 'Kalender Akademik', 'default_judul' => 'Semester Genap 2025/2026', 'default_deskripsi' => 'Kalender akademik layanan mahasiswa disabilitas Universitas Pamulang.', 'default_gambar' => 'assets/kalenderakademik.png', 'allow_link' => false, 'urutan' => 11],

        // 5. PROGRAM KERJA (PROKER RESMI LLD)
        'proker-pmb' => [
            'kategori' => 'program',
            'nama_menu' => '1. PMB Disabilitas & Inclusive Promotion',
            'default_judul' => 'PMB Disabilitas & Inclusive Campus Promotion',
            'default_deskripsi' => 'Sosialisasi inklusi kampus (Reach Disability Campus) serta kunjungan promosi ke SKHN 01 Tangsel, SLB 3 Negeri Jakarta, SKH Serang, dan Pesantren Tahfidz Qur\'an Sam\'an Darus Shudur, didukung seleksi ramah SETARA PMBD.',
            'default_gambar' => 'uploads/cms/berita-acara-1781889800-6a357b08bc1d9.jpeg',
            'allow_link' => false,
            'urutan' => 12,
            'default_meta' => [
                'tag' => 'AKSESIBILITAS PMB',
                'indikator' => 'Jumlah sekolah mitra (SLB/SKHN), jumlah pendaftar, laporan kegiatan',
                'target' => 'Minimal 20 Sekolah Mitra & 30 Peserta',
                'pic' => 'Ibu Rini & Tim Promosi',
            ],
        ],
        'proker-beasiswa' => [
            'kategori' => 'program',
            'nama_menu' => '2. Layanan Beasiswa Disabilitas',
            'default_judul' => 'Layanan Beasiswa Mahasiswa Disabilitas',
            'default_deskripsi' => 'Penyelenggaraan pelayanan beasiswa berkualitas melalui sinergi Beasiswa ADiK Kemendiktisaintek dan Beasiswa Yayasan Sasmita Jaya secara transparan, pembinaan karya, dan peringatan HDI.',
            'default_gambar' => 'assets/BG UNPAM.jpg',
            'allow_link' => false,
            'urutan' => 13,
            'default_meta' => [
                'tag' => 'BEASISWA & INKLUSI',
                'indikator' => 'Jumlah mahasiswa penerima beasiswa, dokumen pengajuan, laporan kegiatan',
                'target' => 'Seluruh Maba Disabilitas Terfasilitasi 100%',
                'pic' => 'Tim Kemahasiswaan LLD',
            ],
        ],
        'proker-orientasi' => [
            'kategori' => 'program',
            'nama_menu' => '3. Orientasi Maba Inklusif',
            'default_judul' => 'Orientasi Mahasiswa Baru Inklusif',
            'default_deskripsi' => 'Penyelenggaraan bimbingan teknis pengenalan kampus, sistem pembelajaran daring dan luring, serta pendampingan langsung selama pelaksanaan PKKMB agar mahasiswa disabilitas beradaptasi optimal.',
            'default_gambar' => 'assets/implementasi1.jpg',
            'allow_link' => false,
            'urutan' => 14,
            'default_meta' => [
                'tag' => 'ORIENTASI INKLUSIF',
                'indikator' => 'Modul orientasi adaptif, laporan keterlibatan mahasiswa baru disabilitas',
                'target' => '100% Maba Disabilitas Terdampingi',
                'pic' => 'Ibu Lilis & Tim Panitia',
            ],
        ],
        'proker-kerjasama' => [
            'kategori' => 'program',
            'nama_menu' => '4. Kerja Sama Mitra (Program LINK)',
            'default_judul' => 'Kerja Sama Mitra (Program LINK)',
            'default_deskripsi' => 'Peningkatan kolaborasi melalui Program LINK (Layanan Inklusi dan Kolaborasi) bersama mitra strategis: Generasi Gemilang MAKFUFIN, SKHN 01 Tangsel, SKH Jakarta, SKH Serang, dan KONEKSI.',
            'default_gambar' => 'assets/implementasi1.jpg',
            'allow_link' => false,
            'urutan' => 15,
            'default_meta' => [
                'tag' => 'KOLABORASI EKSTERNAL',
                'indikator' => 'Dokumen PKS/IA aktif, jumlah seminar/pelatihan bersama, evaluasi dampak',
                'target' => 'Minimal 5 Mitra Baru / Tahun',
                'pic' => 'Ketua & Sekretaris LLD',
            ],
        ],
        'proker-minat-bakat' => [
            'kategori' => 'program',
            'nama_menu' => '5. Minat Bakat (PELITA - UKMD)',
            'default_judul' => 'Layanan Minat Bakat (PELITA - UKMD)',
            'default_deskripsi' => 'Pengembangan talenta paralimpik dan literasi ilmiah melalui UKMD dan Program PELITA Disabilitas, meliputi keikutsertaan PILMAPRES Disabilitas Nasional, Seminar Serang, serta publikasi opini dan artikel ilmiah.',
            'default_gambar' => 'assets/pelatihan1.jpg',
            'allow_link' => false,
            'urutan' => 16,
            'default_meta' => [
                'tag' => 'PRESTASI & UKM',
                'indikator' => 'Jumlah kejuaraan yang diikuti, jumlah karya tulisan terbit',
                'target' => 'Minimal 5 Delegasi Kompetisi Nasional',
                'pic' => 'Pembina UKM & LLD',
            ],
        ],
        'proker-fasilitas' => [
            'kategori' => 'program',
            'nama_menu' => '6. Inovasi Fasilitas & Aksesibilitas',
            'default_judul' => 'Inovasi Fasilitas & Aksesibilitas Kampus',
            'default_deskripsi' => 'Pengembangan sarana prasarana aksesibel: penyediaan Parkir Khusus Disabilitas, Karpet Anti-Licin untuk jalur landai kursi roda, serta kelas khusus pendampingan mata kuliah bagi mahasiswa yang terkendala.',
            'default_gambar' => 'assets/BG UNPAM.jpg',
            'allow_link' => false,
            'urutan' => 17,
            'default_meta' => [
                'tag' => 'SARANA AKSESIBILITAS',
                'indikator' => 'Daftar inventaris sarana aksesibel, kelengkapan JBI/Relawan per semester',
                'target' => 'Standar Kampus Ramah Disabilitas',
                'pic' => 'Tim Sarpras & LLD',
            ],
        ],
        'proker-lulusan-tracer' => [
            'kategori' => 'program',
            'nama_menu' => '7. Tracer Study & Kinerja Lulusan',
            'default_judul' => 'Kinerja Lulusan & Tracer Study Berkelanjutan',
            'default_deskripsi' => 'Pemantauan berkala IPK sebelum UTS/UAS, bimbingan kelulusan tepat waktu semester 6-8, pelacakan masa tunggu kerja, serta evaluasi kepuasan mitra pengguna (user/employer) lulusan disabilitas UNPAM.',
            'default_gambar' => 'assets/Logo LLD.png',
            'allow_link' => false,
            'urutan' => 18,
            'default_meta' => [
                'tag' => 'KARIER & EVALUASI KAK',
                'indikator' => 'Rata-rata IPK lulusan, waktu tunggu karir, dan kesesuaian bidang kerja',
                'target' => 'IPK > 3.00, Masa Tunggu < 6 Bulan, Kesesuaian Bidang 75%',
                'pic' => 'TIM LLD',
            ],
        ],
        'proker-volunteer' => [
            'kategori' => 'program',
            'nama_menu' => '8. Perekrutan Volunteer Inklusif',
            'default_judul' => 'Perekrutan & Seleksi Volunteer Inklusif',
            'default_deskripsi' => 'Penyelenggaraan penerimaan dan seleksi volunteer (mahasiswa dan dosen) dalam pendampingan perkuliahan, mobilitas kampus, pencatatan materi, dan dukungan asesmen mahasiswa disabilitas.',
            'default_gambar' => 'assets/pelatihan1.jpg',
            'allow_link' => false,
            'urutan' => 19,
            'default_meta' => [
                'tag' => 'RELAWAN INKLUSIF',
                'indikator' => 'Dokumen penerimaan volunteer, seleksi berkas, dan evaluasi berkala',
                'target' => 'Minimal 10 Volunteer Terseleksi & Tersertifikasi',
                'pic' => 'Ibu Lilis & Tim LLD',
            ],
        ],

        // 6. KONTAK
        'kontak-lld' => [
            'kategori' => 'kontak',
            'nama_menu' => 'Kontak Layanan',
            'default_judul' => 'Lembaga Layanan Disabilitas UNPAM',
            'default_deskripsi' => 'Kampus Viktor Gd. Viktor Lt. 1, Jl. Raya Puspitek No. 46, Buaran, Serpong, Tangerang Selatan',
            'default_gambar' => 'assets/Logo LLD.png',
            'allow_link' => true,
            'default_link' => 'https://linktr.ee/lld_unpam',
            'urutan' => 20,
            'default_meta' => [
                'email' => 'lld@unpam.ac.id',
                'telepon' => '(021) 7412566',
                'jam_layanan' => 'Senin – Jumat, 08.00 – 16.00 WIB',
            ],
        ],
    ];

    public const URL_MAP = [
        'beranda-hero' => '/',
        'tentang-sejarah' => '/tentang/sejarah',
        'tentang-legalitas' => '/tentang/legalitas',
        'tentang-sambutan' => '/tentang/sambutan',
        'tentang-visi-misi' => '/tentang/visi-misi',
        'tentang-struktur' => '/tentang/struktur',
        'berita-acara' => '/luaran/berita',
        'implementasi-kerja-sama' => '/luaran/kerjasama',
        'pelatihan-juru-bahasa-isyarat' => '/luaran/pelatihan',
        'layanan-pmb' => '/layanan/pmb',
        'layanan-volunteer' => '/layanan/volunteer',
        'kalender-akademik' => '/layanan/kalender',
        'proker-pmb' => '/program',
        'proker-beasiswa' => '/program',
        'proker-orientasi' => '/program',
        'proker-kerjasama' => '/program',
        'proker-minat-bakat' => '/program',
        'proker-fasilitas' => '/program',
        'proker-lulusan-tracer' => '/program',
        'proker-volunteer' => '/program',
        'kontak-lld' => '/kontak',
    ];

    public function urlMap(): array
    {
        return self::URL_MAP;
    }

    public static function urlFor(string $menuSlug): string
    {
        return self::URL_MAP[$menuSlug] ?? '/';
    }

    public function definitions(): array
    {
        return self::SECTIONS;
    }

    public function definition(string $menuSlug): ?array
    {
        return self::SECTIONS[$menuSlug] ?? null;
    }

    public function ensureDefaults(): void
    {
        if (! $this->tableReady()) {
            return;
        }

        $existingSlugs = Cms::pluck('menu_slug')->flip();
        $inserted = false;

        foreach (self::SECTIONS as $menuSlug => $section) {
            if (! isset($existingSlugs[$menuSlug])) {
                Cms::create([
                    'slug' => $menuSlug.'-1', 'menu_slug' => $menuSlug, 'kategori' => $section['kategori'],
                    'nama_menu' => $section['nama_menu'], 'judul' => $section['default_judul'],
                    'deskripsi' => $section['default_deskripsi'], 'gambar' => $section['default_gambar'],
                    'link_berita' => $section['default_link'] ?? null,
                    'meta' => $section['default_meta'] ?? null,
                    'urutan' => 1, 'status' => 'aktif', 'tanggalUpdate' => now(),
                ]);
                $inserted = true;
            }
        }

        // Pastikan tentang-visi-misi memiliki entri khusus untuk VISI dan entri khusus untuk MISI
        $visiMisiItems = Cms::where('menu_slug', 'tentang-visi-misi')->get();
        if ($visiMisiItems->count() === 1) {
            $first = $visiMisiItems->first();
            if ($first && ! str_contains(strtolower($first->judul), 'visi')) {
                $first->update(['judul' => 'Visi Lembaga (VISI)']);
                $inserted = true;
            } elseif ($first && str_contains(strtolower($first->judul), 'visi & misi')) {
                $first->update(['judul' => 'Visi Lembaga (VISI)']);
                $inserted = true;
            }

            if (! Cms::where('menu_slug', 'tentang-visi-misi')->where('judul', 'like', '%MISI%')->exists()) {
                Cms::create([
                    'slug' => 'tentang-visi-misi-misi',
                    'menu_slug' => 'tentang-visi-misi',
                    'kategori' => 'tentang',
                    'nama_menu' => 'Visi & Misi LLD',
                    'judul' => 'Misi Lembaga (MISI)',
                    'deskripsi' => "1. Menyelenggarakan pembelajaran keilmuan dan keterampilan, riset beriring pengabdian pada masyarakat yang berkualitas dengan mempertimbangkan daya jangkau semua kalangan.\n2. Melakukan kerja sama lintas lembaga, menunjang sinergilitas dan motivasi kompetitif kajian dan implementasi Tri Dharma Perguruan Tinggi.\n3. Mengintensifkan studi nilai-nilai dan norma-norma religiusitas terkait ketuhanan, peribadatan, akhlak mulia, keilmuan, dan kehidupan yang hasilnya diintegrasikan ke dalam mata kuliah secara relevan.\n4. Menciptakan lulusan profesional dalam kompetensinya, berjiwa mandiri dan berakhlak mulia yang dilandasi nilai dan norma keimanan dan ketakwaan kepada Tuhan Yang Maha Esa.",
                    'gambar' => 'assets/BG UNPAM.jpg',
                    'link_berita' => null,
                    'urutan' => 2,
                    'status' => 'aktif',
                    'tanggalUpdate' => now(),
                ]);
                $inserted = true;
            }
        }

        if ($inserted) {
            $this->clearCache();
        }
    }

    public function items(string $menuSlug, bool $onlyActive = true)
    {
        $definition = $this->definition($menuSlug);

        if (! $definition) {
            return collect();
        }

        if (! $this->tableReady()) {
            return collect([$this->fallbackItem($menuSlug, $definition)]);
        }

        try {
            if ($onlyActive && ! app()->runningUnitTests()) {
                $grouped = Cache::remember('cms.active_grouped', 3600, function () {
                    return Cms::where('status', 'aktif')
                        ->orderBy('urutan')
                        ->orderByDesc('idCms')
                        ->get()
                        ->groupBy('menu_slug');
                });
                $rows = $grouped->get($menuSlug, collect());
            } else {
                $query = Cms::where('menu_slug', $menuSlug)->orderBy('urutan')->orderByDesc('idCms');
                if ($onlyActive) {
                    $query->where('status', 'aktif');
                }
                $rows = $query->get();
            }
        } catch (Throwable) {
            return collect();
        }

        return $rows->isEmpty() && $onlyActive ? collect([$this->fallbackItem($menuSlug, $definition)]) : $rows;
    }

    public function firstItem(string $menuSlug): array
    {
        $first = $this->items($menuSlug)->first();

        return $first instanceof Cms ? $first->toArray() : (is_array($first) ? $first : []);
    }

    public function sectionsByCategory(string $category): array
    {
        $sections = array_filter(self::SECTIONS, fn ($s) => $s['kategori'] === $category);
        uasort($sections, fn ($a, $b) => ($a['urutan'] ?? 0) <=> ($b['urutan'] ?? 0));

        return $sections;
    }

    public function tableReady(): bool
    {
        if (! app()->runningUnitTests() && self::$schemaReadyRuntime === true) {
            return true;
        }

        try {
            if (! app()->runningUnitTests()) {
                $ready = Cache::remember('cms.schema_ready', 86400, function () {
                    return Schema::hasTable('cms')
                        && Schema::hasColumn('cms', 'slug')
                        && Schema::hasColumn('cms', 'menu_slug')
                        && Schema::hasColumn('cms', 'gambar');
                });
                if ($ready) {
                    self::$schemaReadyRuntime = true;
                }

                return (bool) $ready;
            }

            return Schema::hasTable('cms')
                && Schema::hasColumn('cms', 'slug')
                && Schema::hasColumn('cms', 'menu_slug')
                && Schema::hasColumn('cms', 'gambar');
        } catch (Throwable) {
            return false;
        }
    }

    public function clearCache(): void
    {
        self::$schemaReadyRuntime = null;
        Cache::forget('cms.active_grouped');
        Cache::forget('cms.schema_ready');
    }

    public function makeUniqueSlug(string $menuSlug, string $judul, ?int $ignoreId = null): string
    {
        $base = Str::slug($menuSlug.'-'.$judul) ?: $menuSlug.'-'.time();
        $slug = $base;
        $counter = 2;

        while (Cms::where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('idCms', '!=', $ignoreId))->exists()) {
            $slug = $base.'-'.$counter++;
        }

        return $slug;
    }

    public function normalizeMeta(string $menuSlug, ?array $meta): ?array
    {
        if (! is_array($meta) || $meta === []) {
            return $this->definition($menuSlug)['default_meta'] ?? null;
        }

        $arrayKeys = ['informasi_poin', 'berkas_wajib', 'syarat', 'alur', 'benefit'];
        $cleaned = [];

        foreach ($meta as $key => $value) {
            if (in_array($key, $arrayKeys, true) || is_array($value)) {
                $list = array_values(array_filter(
                    array_map(fn ($item) => trim((string) $item), (array) $value),
                    fn ($item) => $item !== ''
                ));
                $cleaned[$key] = $list;
            } else {
                $str = trim((string) $value);
                if ($str !== '') {
                    $cleaned[$key] = $str;
                }
            }
        }

        return $cleaned === [] ? null : $cleaned;
    }

    private function fallbackItem(string $menuSlug, array $definition): array
    {
        return array_merge($definition, [
            'idCms' => 0, 'slug' => $menuSlug.'-1', 'menu_slug' => $menuSlug,
            'judul' => $definition['default_judul'], 'deskripsi' => $definition['default_deskripsi'],
            'gambar' => $definition['default_gambar'],
            'link_berita' => $definition['default_link'] ?? null,
            'meta' => $definition['default_meta'] ?? null,
            'status' => 'aktif',
        ]);
    }
}
