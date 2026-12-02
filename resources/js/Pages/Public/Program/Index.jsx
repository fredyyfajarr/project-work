import PublicLayout from '../../../Layouts/PublicLayout';
import ProgramCard from '../../../Components/ProgramCard';

const OFFICIAL_PROGRAMS = [
    {
        slug: 'proker-pmb',
        nama: '1. PMB Disabilitas & Inclusive Campus Promotion',
        tag: 'Seleksi & Promosi',
        icon: 'bi-mortarboard-fill',
        deskripsi: 'Sosialisasi inklusi kampus (Reach Disability Campus) serta kunjungan promosi ke SKHN 01 Tangsel, SLB 3 Negeri Jakarta, SKH Serang, dan Pesantren Tahfidz Qur\'an Sam\'an Darus Shudur, didukung seleksi ramah SETARA PMBD.',
        indikator: 'Keterlaksanaan 4 kegiatan promosi sekolah inklusi & seleksi calon mahasiswa baru',
        target: '30 Pendaftar Baru Mahasiswa Disabilitas',
        pic: 'TIM LLD / Ibu Putri & Rizki',
        href: '/program/setara',
    },
    {
        slug: 'proker-beasiswa',
        nama: '2. Layanan Beasiswa Mahasiswa Disabilitas',
        tag: 'Afirmasi Beasiswa',
        icon: 'bi-award-fill',
        deskripsi: 'Penyelenggaraan pelayanan beasiswa berkualitas melalui sinergi Beasiswa ADiK Kemendiktisaintek dan Beasiswa Yayasan Sasmita Jaya secara transparan, pembinaan karya, dan peringatan Hari Disabilitas Indonesia (HDI).',
        indikator: 'Ketersediaan SK Rektor & bukti luaran karya mahasiswa penerima beasiswa',
        target: '48 Mahasiswa Penerima Beasiswa',
        pic: 'TIM LLD / Ibu Putri & Ibu Dwi',
        href: '/program/beasiswa',
    },
    {
        slug: 'proker-orientasi',
        nama: '3. Orientasi Mahasiswa Baru Inklusif',
        tag: 'Bimtek & PKKMB',
        icon: 'bi-person-badge-fill',
        deskripsi: 'Penyelenggaraan bimbingan teknis pengenalan kampus, sistem pembelajaran daring dan luring, serta pendampingan langsung selama pelaksanaan PKKMB agar mahasiswa disabilitas beradaptasi optimal.',
        indikator: 'Keterlaksanaan bimtek kampus & pendampingan penuh PKKMB',
        target: '100% Maba Terlatih & Terdampingi',
        pic: 'Ibu Putri & Tim LLD',
        href: '/program/inklusi',
    },
    {
        slug: 'proker-kerjasama',
        nama: '4. Kerja Sama Mitra (Program LINK)',
        tag: 'Kemitraan Inklusif',
        icon: 'bi-link-45deg',
        deskripsi: 'Peningkatan kolaborasi melalui Program LINK (Layanan Inklusi dan Kolaborasi) bersama mitra strategis: Generasi Gemilang MAKFUFIN, SKHN 01 Tangsel, SKH Jakarta, SKH Serang, dan KONEKSI.',
        indikator: 'Perjanjian Kerja Sama (PKS) & Implementation Agreement (IA)',
        target: 'Minimal 3 PKS & 3 IA Aktif',
        pic: 'Ibu Putri & Tim LLD',
        href: '/program/link',
    },
    {
        slug: 'proker-minat-bakat',
        nama: '5. Layanan Minat Bakat (PELITA - UKMD)',
        tag: 'Prestasi & Talenta',
        icon: 'bi-trophy-fill',
        deskripsi: 'Pengembangan talenta paralimpik dan literasi ilmiah melalui UKMD dan Program PELITA Disabilitas, meliputi keikutsertaan PILMAPRES Disabilitas Nasional, Seminar Serang, serta publikasi opini dan artikel ilmiah.',
        indikator: 'Karya opini media massa nasional, artikel OJS, dan lomba nasional',
        target: '25 Opini Nasional, 8 Artikel OJS, Lolos PILMAPRES Nasional',
        pic: 'Dr. Nani Rusnaeni & Ibu Putri',
        href: '/program/pelita',
    },
    {
        slug: 'proker-fasilitas',
        nama: '6. Inovasi Fasilitas & Aksesibilitas Kampus',
        tag: 'Sarana & Prasarana',
        icon: 'bi-universal-access-circle',
        deskripsi: 'Pengembangan sarana prasarana aksesibel: penyediaan Parkir Khusus Disabilitas, Karpet Anti-Licin untuk jalur landai kursi roda, serta kelas khusus pendampingan mata kuliah bagi mahasiswa yang terkendala.',
        indikator: 'Ketersediaan infrastruktur ramah disabilitas & kelas pendampingan',
        target: 'Standar Fasilitas Kursi Roda & Monitoring IPK Mahasiswa',
        pic: 'Dr. Nani Rusnaeni & Tim LLD',
        href: '/program/inklusi',
    },
    {
        slug: 'proker-lulusan-tracer',
        nama: '7. Kinerja Lulusan & Tracer Study Berkelanjutan',
        tag: 'Karier & Evaluasi KAK',
        icon: 'bi-graph-up-arrow',
        deskripsi: 'Pemantauan berkala IPK sebelum UTS/UAS, bimbingan kelulusan tepat waktu semester 6-8, pelacakan masa tunggu kerja, serta evaluasi kepuasan mitra pengguna (user/employer) lulusan disabilitas UNPAM.',
        indikator: 'Rata-rata IPK lulusan, waktu tunggu karir, dan kesesuaian bidang kerja',
        target: 'IPK ≥ 3.00, Masa Tunggu < 6 Bulan, Kesesuaian Bidang 75%',
        pic: 'TIM LLD',
        href: '/tentang/sejarah',
    },
    {
        slug: 'proker-volunteer',
        nama: '8. Perekrutan & Seleksi Volunteer Inklusif',
        tag: 'Relawan Inklusif',
        icon: 'bi-people-fill',
        deskripsi: 'Penyelenggaraan penerimaan dan seleksi volunteer (mahasiswa dan dosen) dalam pendampingan perkuliahan, mobilitas kampus, pencatatan materi, dan dukungan asesmen mahasiswa disabilitas.',
        indikator: 'Dokumen penerimaan volunteer, seleksi berkas, dan evaluasi berkala',
        target: 'Minimal 10 Volunteer Terseleksi & Tersertifikasi',
        pic: 'Ibu Lilis & Tim LLD',
        href: '/layanan/volunteer',
    },
];

export default function Index({ prokerCms = {} }) {
    const programs = OFFICIAL_PROGRAMS.map((prog) => {
        const item = prokerCms?.[prog.slug];
        if (!item) return prog;
        const meta = item.meta || {};
        return {
            ...prog,
            nama: item.judul || prog.nama,
            tag: meta.tag || prog.tag,
            deskripsi: item.deskripsi || prog.deskripsi,
            indikator: meta.indikator || prog.indikator,
            target: meta.target || prog.target,
            pic: meta.pic || prog.pic,
            gambar: item.gambar || prog.gambar,
        };
    });

    return (
        <PublicLayout>
            <section className="relative min-h-screen pt-28 pb-20 px-4 sm:px-8 bg-[#eef5fb] dark:bg-[#050d24] transition-colors duration-300">
                <div className="container mx-auto max-w-6xl">
                    <div className="text-center mb-12">
                        <span className="inline-block px-3.5 py-1 rounded-full bg-[#e3f2fd] border border-[#bbdefb] text-xs font-bold uppercase tracking-wider text-[#1976d2] mb-2 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                            Semester Ganjil 2026/2027
                        </span>
                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight uppercase">
                            PROGRAM KERJA RESMI LLD
                        </h1>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-medium max-w-2xl mx-auto">
                            8 bidang program kerja komprehensif Lembaga Layanan Disabilitas Universitas Pamulang yang disahkan Kepala LLD dan disinkronkan langsung dengan CMS Admin.
                        </p>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                        {programs.map((prog) => (
                            <ProgramCard key={prog.slug} program={prog} />
                        ))}
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
