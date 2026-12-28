import { useState, useMemo, useEffect } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '../../../Layouts/AdminLayout';
import DataTable from '../../../Components/DataTable';
import Badge from '../../../Components/Badge';
import Modal from '../../../Components/Modal';
import { confirmAction } from '../../../lib/confirm';

const CMS_ARRAY_KEYS = ['informasi_poin', 'berkas_wajib', 'syarat', 'alur', 'benefit'];

function buildSectionMeta(def = {}, itemMeta = null) {
    const base = def?.default_meta || {};
    const src = itemMeta && typeof itemMeta === 'object' ? itemMeta : {};
    const merged = { ...base, ...src };

    CMS_ARRAY_KEYS.forEach((key) => {
        if (Array.isArray(src[key]) && src[key].length > 0) {
            merged[key] = src[key].map((v) => String(v ?? ''));
        } else if (Array.isArray(base[key])) {
            merged[key] = [...base[key]];
        }
    });

    return merged;
}

function PointListEditor({ label, items = [], onChange, placeholder = 'Tulis poin...', addLabel = 'Tambah Poin', helperText = null }) {
    const rows = Array.isArray(items) && items.length > 0 ? items : [''];

    const updateItem = (idx, value) => {
        const next = [...rows];
        next[idx] = value;
        onChange(next);
    };

    const addItem = () => {
        onChange([...rows, '']);
    };

    const removeItem = (idx) => {
        if (rows.length <= 1) {
            onChange(['']);
            return;
        }
        onChange(rows.filter((_, i) => i !== idx));
    };

    return (
        <div className="space-y-2 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-slate-950/50">
            <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200">{label}</label>
                <button
                    type="button"
                    onClick={addItem}
                    className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#1976d2] hover:bg-blue-100 transition cursor-pointer dark:bg-sky-500/20 dark:text-sky-300 dark:hover:bg-sky-500/30"
                >
                    <i className="bi bi-plus-lg" />
                    <span>{addLabel}</span>
                </button>
            </div>
            {helperText && (
                <p className="text-[10px] text-slate-500 dark:text-slate-400">{helperText}</p>
            )}
            <div className="space-y-2">
                {rows.map((val, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-500 dark:bg-slate-900 dark:border-white/10 dark:text-slate-300">
                            {idx + 1}
                        </span>
                        <input
                            type="text"
                            value={val}
                            onChange={(e) => updateItem(idx, e.target.value)}
                            placeholder={placeholder}
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                        />
                        <button
                            type="button"
                            onClick={() => removeItem(idx)}
                            title="Hapus poin"
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer dark:border-white/10 dark:bg-slate-900 dark:hover:bg-rose-500/20 dark:hover:text-rose-400"
                        >
                            <i className="bi bi-trash3 text-xs" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

// Peta Struktur Halaman & Layout Website LLD
const WEBSITE_PAGES = [
    {
        id: 'home',
        title: 'Halaman Beranda',
        path: '/',
        icon: 'bi-house-door-fill',
        badge: 'Beranda Utama',
        description: 'Tampilan utama website LLD yang pertama kali diakses oleh publik & civitas akademika.',
        sections: [
            {
                slug: 'beranda-hero',
                type: 'hero',
                typeName: 'Hero Banner Utama',
                typeIcon: 'bi-window-fullscreen',
                badge: 'Banner Atas',
                description: 'Judul besar, deskripsi pengantar inklusi kampus, background foto gedung, dan tombol ajakan aksi.',
                publicPath: '/',
            },
        ],
    },
    {
        id: 'tentang',
        title: 'Halaman Tentang LLD',
        path: '/tentang/sejarah',
        icon: 'bi-info-circle-fill',
        badge: 'Profil Lembaga',
        description: 'Sejarah, legalitas SK rektor, sambutan kepala lembaga, visi misi, dan struktur organisasi.',
        sections: [
            {
                slug: 'tentang-sejarah',
                type: 'history',
                typeName: 'Sejarah LLD UNPAM',
                typeIcon: 'bi-hourglass-split',
                badge: 'Sejarah & Kilas Balik',
                description: 'Kilas balik pendirian Pusat Layanan Disabilitas (PLD) 2017 hingga transformasi menjadi LLD.',
                publicPath: '/tentang/sejarah',
            },
            {
                slug: 'tentang-legalitas',
                type: 'legal',
                typeName: 'Legalitas & SK Lembaga',
                typeIcon: 'bi-shield-check',
                badge: 'Landasan Hukum',
                description: 'Pernyataan komitmen legalitas resmi dan landasan hukum SK Rektor penyelenggaraan kampus inklusif.',
                publicPath: '/tentang/legalitas',
            },
            {
                slug: 'tentang-sambutan',
                type: 'speech',
                typeName: 'Sambutan Kepala Lembaga',
                typeIcon: 'bi-person-video3',
                badge: 'Sambutan Pimpinan',
                description: 'Amanat dan pesan sambutan resmi Kepala Lembaga Layanan Disabilitas UNPAM.',
                publicPath: '/tentang/sambutan',
            },
            {
                slug: 'tentang-visi-misi',
                type: 'vision',
                typeName: 'Visi & Misi LLD',
                typeIcon: 'bi-compass-fill',
                badge: 'Arah Kebijakan',
                description: 'Visi luhur, misi strategis, dan tujuan pokok pendampingan mahasiswa disabilitas UNPAM.',
                publicPath: '/tentang/visi-misi',
            },
            {
                slug: 'tentang-struktur',
                type: 'organization',
                typeName: 'Struktur Organisasi',
                typeIcon: 'bi-diagram-3-fill',
                badge: 'Bagan & SDM',
                description: 'Susunan tata kelola organisasi, pembina, kabid Viktor, staf pendamping, dan koordinator volunteer.',
                publicPath: '/tentang/struktur',
            },
        ],
    },
    {
        id: 'luaran',
        title: 'Halaman Luaran Publik',
        path: '/luaran/berita',
        icon: 'bi-newspaper',
        badge: 'Publikasi',
        description: 'Dokumentasi resmi kegiatan, perjanjian kerja sama mitra, dan pelatihan relawan.',
        sections: [
            {
                slug: 'berita-acara',
                type: 'news',
                typeName: 'Berita Acara Kegiatan',
                typeIcon: 'bi-journal-richtext',
                badge: 'Berita & Acara',
                description: 'Liputan dan publikasi berita resmi LLD dengan foto dokumentasi & link berita.',
                publicPath: '/luaran/berita',
            },
            {
                slug: 'implementasi-kerja-sama',
                type: 'partnership',
                typeName: 'Implementasi Kerja Sama Mitra',
                typeIcon: 'bi-link-45deg',
                badge: 'Kemitraan PKS',
                description: 'Informasi perjanjian kerja sama (PKS) dan implementasi kesepakatan mitra inklusif.',
                publicPath: '/luaran/kerjasama',
            },
            {
                slug: 'pelatihan-juru-bahasa-isyarat',
                type: 'training',
                typeName: 'Pelatihan JBI Relawan',
                typeIcon: 'bi-translate',
                badge: 'Pelatihan JBI',
                description: 'Dokumentasi workshop pelatihan Juru Bahasa Isyarat bagi volunteer mahasiswa Tuli.',
                publicPath: '/luaran/pelatihan',
            },
        ],
    },
    {
        id: 'layanan',
        title: 'Halaman Layanan Inklusif',
        path: '/layanan/pmb',
        icon: 'bi-mortarboard-fill',
        badge: 'Layanan Mhs',
        description: 'Pusat layanan akademik, penerimaan mahasiswa baru disabilitas terpadu, dan relawan.',
        sections: [
            {
                slug: 'layanan-pmb',
                type: 'service',
                typeName: 'PMB Mahasiswa Disabilitas',
                typeIcon: 'bi-person-check-fill',
                badge: 'Penerimaan Maba',
                description: 'Informasi alur seleksi penerimaan maba disabilitas ramah asesmen dan konsultasi prodi.',
                publicPath: '/layanan/pmb',
            },
            {
                slug: 'layanan-volunteer',
                type: 'volunteer',
                typeName: 'Volunteer Pendamping',
                typeIcon: 'bi-people-fill',
                badge: 'Relawan Inklusif',
                description: 'Program perekrutan dan pembekalan volunteer pendamping mobilitas serta perkuliahan.',
                publicPath: '/layanan/volunteer',
            },
            {
                slug: 'kalender-akademik',
                type: 'calendar',
                typeName: 'Kalender Akademik Disabilitas',
                typeIcon: 'bi-calendar-event-fill',
                badge: 'Jadwal Semester',
                description: 'Agenda perkuliahan semester ganjil/genap dan berkas kalender akademik resmi.',
                publicPath: '/layanan/kalender',
            },
        ],
    },
    {
        id: 'program',
        title: 'Halaman Program Kerja (Proker)',
        path: '/program',
        icon: 'bi-trophy-fill',
        badge: 'Proker LLD',
        description: '8 Program kerja strategis resmi LLD yang disahkan Kepala Lembaga dan disinkronkan ke kartu program publik.',
        sections: [
            {
                slug: 'proker-pmb',
                type: 'program',
                typeName: '1. PMB Disabilitas & Inclusive Promotion',
                typeIcon: 'bi-mortarboard-fill',
                badge: 'Proker 1',
                description: 'Promosi inklusi kampus ke SLB/SKHN dan seleksi ramah SETARA PMBD.',
                publicPath: '/program',
            },
            {
                slug: 'proker-beasiswa',
                type: 'program',
                typeName: '2. Layanan Beasiswa Mahasiswa Disabilitas',
                typeIcon: 'bi-award-fill',
                badge: 'Proker 2',
                description: 'Pelayanan beasiswa ADiK Kemendikbud & Yayasan Sasmita Jaya, serta peringatan HDI.',
                publicPath: '/program',
            },
            {
                slug: 'proker-orientasi',
                type: 'program',
                typeName: '3. Orientasi Mahasiswa Baru Inklusif',
                typeIcon: 'bi-person-badge-fill',
                badge: 'Proker 3',
                description: 'Bimtek pengenalan kampus dan pendampingan maba disabilitas selama PKKMB.',
                publicPath: '/program',
            },
            {
                slug: 'proker-kerjasama',
                type: 'program',
                typeName: '4. Kerja Sama Mitra (Program LINK)',
                typeIcon: 'bi-link-45deg',
                badge: 'Proker 4',
                description: 'Kolaborasi mitra strategis MAKFUFIN, SKH Tangsel/Serang, dan PKS inklusif.',
                publicPath: '/program',
            },
            {
                slug: 'proker-minat-bakat',
                type: 'program',
                typeName: '5. Minat Bakat (PELITA - UKMD)',
                typeIcon: 'bi-stars',
                badge: 'Proker 5',
                description: 'Pengembangan paralimpik, klinik literasi ilmiah, opini nasional, dan PILMAPRES.',
                publicPath: '/program',
            },
            {
                slug: 'proker-fasilitas',
                type: 'program',
                typeName: '6. Inovasi Fasilitas & Aksesibilitas Kampus',
                typeIcon: 'bi-universal-access-circle',
                badge: 'Proker 6',
                description: 'Parkir khusus disabilitas, karpet anti-licin kursi roda, dan kelas asistif.',
                publicPath: '/program',
            },
            {
                slug: 'proker-lulusan-tracer',
                type: 'program',
                typeName: '7. Kinerja Lulusan & Tracer Study',
                typeIcon: 'bi-graph-up-arrow',
                badge: 'Proker 7',
                description: 'Pemantauan IPK sebelum ujian, bimbingan kelulusan tepat waktu, dan tracer study.',
                publicPath: '/program',
            },
            {
                slug: 'proker-volunteer',
                type: 'program',
                typeName: '8. Perekrutan & Seleksi Volunteer Inklusif',
                typeIcon: 'bi-people-fill',
                badge: 'Proker 8',
                description: 'Perekrutan, seleksi dokumen, dan sertifikasi volunteer pendamping mahasiswa disabilitas.',
                publicPath: '/program',
            },
        ],
    },
    {
        id: 'kontak',
        title: 'Halaman Kontak & Lokasi',
        path: '/kontak',
        icon: 'bi-geo-alt-fill',
        badge: 'Sekretariat',
        description: 'Informasi alamat kantor LLD, email, nomor telepon, dan jam pelayanan sekretariat.',
        sections: [
            {
                slug: 'kontak-lld',
                type: 'contact',
                typeName: 'Kantor & Kontak Resmi LLD',
                typeIcon: 'bi-telephone-inbound-fill',
                badge: 'Lokasi Viktor',
                description: 'Alamat kantor Kampus Viktor Lt. 1, kontak narahubung, email resmi, dan media sosial.',
                publicPath: '/kontak',
            },
        ],
    },
];

export default function Index({ items = {}, definitions = {}, urlMap = {}, legalitasDokumen = [] }) {
    const defs = definitions && typeof definitions === 'object' ? definitions : {};
    const grouped = items && typeof items === 'object' ? items : {};
    const legalitasList = Array.isArray(legalitasDokumen) ? legalitasDokumen : [];

    const [legalitasModalOpen, setLegalitasModalOpen] = useState(false);
    const [editingLegalitas, setEditingLegalitas] = useState(null);

    const legalitasForm = useForm({
        judul: '',
        nomor: '',
        tanggal: '',
        penerbit: 'Rektor Universitas Pamulang',
        ringkasan: '',
        kategori: 'SK Rektor LLD',
        badge: 'Terbaru & Berlaku',
        urutan: 1,
        status: 'aktif',
        file: null,
    });

    const openCreateLegalitas = () => {
        setEditingLegalitas(null);
        legalitasForm.setData({
            judul: '',
            nomor: '',
            tanggal: `Tahun ${new Date().getFullYear()}`,
            penerbit: 'Rektor Universitas Pamulang',
            ringkasan: '',
            kategori: 'SK Rektor LLD',
            badge: 'Terbaru & Berlaku',
            urutan: legalitasList.length + 1,
            status: 'aktif',
            file: null,
        });
        setLegalitasModalOpen(true);
    };

    const openEditLegalitas = (doc) => {
        setEditingLegalitas(doc);
        legalitasForm.setData({
            judul: doc.judul || '',
            nomor: doc.nomor || '',
            tanggal: doc.tanggal || '',
            penerbit: doc.penerbit || 'Rektor Universitas Pamulang',
            ringkasan: doc.ringkasan || '',
            kategori: doc.kategori || 'SK Rektor LLD',
            badge: doc.badge || '',
            urutan: doc.urutan ?? 1,
            status: doc.status || 'aktif',
            file: null,
        });
        setLegalitasModalOpen(true);
    };

    const submitLegalitas = (e) => {
        e.preventDefault();
        if (editingLegalitas) {
            legalitasForm.post(`/admin/legalitas-dokumen/${editingLegalitas.id}`, {
                forceFormData: true,
                onSuccess: () => setLegalitasModalOpen(false),
            });
        } else {
            legalitasForm.post('/admin/legalitas-dokumen', {
                forceFormData: true,
                onSuccess: () => setLegalitasModalOpen(false),
            });
        }
    };

    const hapusLegalitas = (doc) => {
        confirmAction({
            title: 'Hapus Dokumen SK Legalitas',
            message: `Apakah Anda yakin ingin menghapus dokumen SK "${doc.judul}"? Dokumen ini akan hilang dari halaman publik /tentang/legalitas.`,
            confirmText: 'Ya, Hapus Dokumen',
            type: 'danger',
            onConfirm: () => router.delete(`/admin/legalitas-dokumen/${doc.id}`),
        });
    };

    // Flatten all CMS rows for table view
    const allRows = useMemo(() => {
        return Object.entries(grouped).flatMap(([slug, arr]) =>
            (Array.isArray(arr) ? arr : []).map((it) => ({
                ...(it || {}),
                _menu: slug,
                nama_menu: defs[slug]?.nama_menu || slug,
                kategori: defs[slug]?.kategori || 'umum',
                public_url: urlMap[slug] || '/',
            }))
        );
    }, [grouped, defs, urlMap]);

    // Active Selected Page in Layout Hierarchy
    const [selectedPageId, setSelectedPageId] = useState('home');

    // Find current active page object
    const activePage = useMemo(() => {
        return WEBSITE_PAGES.find((p) => p.id === selectedPageId) || WEBSITE_PAGES[0];
    }, [selectedPageId]);

    // Active Selected Section Slug within active page
    const [selectedSlug, setSelectedSlug] = useState('beranda-hero');

    // Sync selectedSlug when switching active page
    useEffect(() => {
        if (!activePage.sections.some((s) => s.slug === selectedSlug)) {
            setSelectedSlug(activePage.sections[0]?.slug || 'beranda-hero');
        }
    }, [activePage, selectedSlug]);

    // Active Section Definition and Metadata
    const activeSectionMeta = useMemo(() => {
        for (const p of WEBSITE_PAGES) {
            const found = p.sections.find((s) => s.slug === selectedSlug);
            if (found) return { ...found, pageTitle: p.title, pagePath: p.path };
        }
        return {
            slug: selectedSlug,
            type: 'general',
            typeName: defs[selectedSlug]?.nama_menu || selectedSlug,
            typeIcon: 'bi-layout-text-window',
            pageTitle: 'Halaman Website',
            pagePath: urlMap[selectedSlug] || '/',
            description: defs[selectedSlug]?.default_deskripsi || '',
        };
    }, [selectedSlug, defs, urlMap]);

    // Items registered under current active section slug
    const currentSlugItems = useMemo(() => {
        const arr = grouped[selectedSlug];
        return Array.isArray(arr) ? arr : [];
    }, [grouped, selectedSlug]);

    // Currently editing item (null for new item mode)
    const [editingItem, setEditingItem] = useState(null);

    // View Mode: 'builder' (WordPress Visual Builder) vs 'table' (Raw Master List)
    const [viewMode, setViewMode] = useState('builder');

    // Device Preview Mode in Canvas: 'desktop' | 'tablet' | 'mobile'
    const [deviceMode, setDeviceMode] = useState('desktop');

    // Form setup with Inertia useForm
    const form = useForm({
        _method: 'POST',
        menu_slug: selectedSlug,
        judul: '',
        deskripsi: '',
        link_berita: '',
        meta: {},
        urutan: 1,
        status: 'aktif',
        gambar: null,
    });

    const setMetaField = (key, value) => {
        form.setData('meta', {
            ...(form.data.meta || {}),
            [key]: value,
        });
    };

    // Image preview state (file object URL or existing asset path)
    const [imagePreview, setImagePreview] = useState(null);

    const activeDef = defs[selectedSlug] || {};
    const activeUrl = activeSectionMeta.publicPath || urlMap[selectedSlug] || '/';
    const allowLink = activeDef.allow_link || false;

    // Load initial item into form when selected slug changes
    useEffect(() => {
        const itemToLoad = currentSlugItems[0] || null;
        loadItemIntoForm(itemToLoad);
    }, [selectedSlug, currentSlugItems]);

    const loadItemIntoForm = (item) => {
        const slugForDef = item?.menu_slug || selectedSlug;
        const itemDef = defs[slugForDef] || activeDef;
        if (item) {
            setEditingItem(item);
            form.setData({
                _method: 'PUT',
                menu_slug: slugForDef,
                judul: item.judul || '',
                deskripsi: item.deskripsi || '',
                link_berita: item.link_berita || itemDef.default_link || '',
                meta: buildSectionMeta(itemDef, item.meta),
                urutan: item.urutan ?? 1,
                status: item.status || 'aktif',
                gambar: null,
            });
            setImagePreview(
                item.gambar
                    ? (item.gambar.startsWith('http') || item.gambar.startsWith('/') ? item.gambar : `/${item.gambar}`)
                    : null
            );
        } else {
            setEditingItem(null);
            form.setData({
                _method: 'POST',
                menu_slug: selectedSlug,
                judul: itemDef.default_judul || '',
                deskripsi: itemDef.default_deskripsi || '',
                link_berita: itemDef.default_link || '',
                meta: buildSectionMeta(itemDef, null),
                urutan: (currentSlugItems.length || 0) + 1,
                status: 'aktif',
                gambar: null,
            });
            setImagePreview(itemDef.default_gambar ? `/${itemDef.default_gambar}` : null);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            form.setData('gambar', file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const submit = (e) => {
        e.preventDefault();
        const id = editingItem?.idCms || editingItem?.id;
        if (id) {
            form.post(`/admin/cms/${id}`, {
                forceFormData: true,
                onSuccess: () => form.reset('gambar'),
            });
        } else {
            form.post('/admin/cms', {
                forceFormData: true,
                onSuccess: () => form.reset('gambar'),
            });
        }
    };

    const hapus = (id) => {
        confirmAction({
            title: 'Hapus Konten CMS',
            message: 'Apakah Anda yakin ingin menghapus konten ini dari website company profile?',
            confirmText: 'Ya, Hapus',
            type: 'danger',
            onConfirm: () => router.delete(`/admin/cms/${id}`),
        });
    };

    // Helper to select a section from anywhere (table or tree)
    const selectSection = (pageId, sectionSlug) => {
        setSelectedPageId(pageId);
        setSelectedSlug(sectionSlug);
        setViewMode('builder');
    };

    return (
        <AdminLayout title="Visual Layout Builder & CMS">
            {/* 1. Header Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider bg-blue-50 text-[#1976d2] border border-blue-100 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                            <i className="bi bi-layers-half text-xs" />
                            <span>Visual Layout Builder</span>
                        </span>
                        <span className="text-xs text-slate-400 font-medium hidden sm:inline">•</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                            Pemetaan Tata Letak Halaman Company Profile LLD
                        </span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                        Peta Layout &amp; Pengelola Konten Web
                    </h1>
                </div>

                <div className="flex items-center gap-2.5 self-start md:self-auto">
                    {/* Buka Halaman Publik Link */}
                    <a
                        href={activeUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition dark:border-white/10 dark:bg-slate-900 dark:text-slate-200"
                        title="Buka Halaman Publik pada Tab Baru"
                    >
                        <i className="bi bi-box-arrow-up-right text-xs" />
                        <span>Kunjungi Halaman Asli</span>
                    </a>

                    {/* Mode Toggle: Visual Builder vs Database Table */}
                    <div className="flex items-center rounded-xl bg-slate-100 p-1 border border-slate-200 dark:bg-slate-800 dark:border-white/10">
                        <button
                            type="button"
                            onClick={() => setViewMode('builder')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                viewMode === 'builder'
                                    ? 'bg-white text-[#1976d2] shadow-xs dark:bg-slate-900 dark:text-sky-400'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                            }`}
                        >
                            <i className="bi bi-palette2 text-xs" />
                            <span>Visual Builder</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('table')}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                viewMode === 'table'
                                    ? 'bg-white text-[#1976d2] shadow-xs dark:bg-slate-900 dark:text-sky-400'
                                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                            }`}
                        >
                            <i className="bi bi-table text-xs" />
                            <span>Tabel Data</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mode tabel data */}
            {viewMode === 'table' && (
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-3 mb-4">
                        <div>
                            <h3 className="text-base font-bold text-slate-800 dark:text-white">Daftar Seluruh Konten CMS</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Total {allRows.length} entri konten company profile terdaftar</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setViewMode('builder');
                                loadItemIntoForm(null);
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2196f3] text-white text-xs font-bold hover:bg-[#1976d2] shadow-xs transition cursor-pointer"
                        >
                            <i className="bi bi-plus-circle-fill" />
                            <span>Tambah Konten Baru</span>
                        </button>
                    </div>

                    <DataTable
                        data={allRows}
                        columns={[
                            {
                                label: 'Section / Menu',
                                render: (r) => (
                                    <div>
                                        <span className="font-bold text-slate-800 dark:text-white block">{r.nama_menu}</span>
                                        <span className="text-[11px] font-mono text-slate-400">{r.menu_slug}</span>
                                    </div>
                                ),
                            },
                            {
                                key: 'judul',
                                label: 'Judul Konten',
                                render: (r) => (
                                    <div className="max-w-xs">
                                        <span className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">{r.judul}</span>
                                        <span className="text-[11px] text-slate-500 line-clamp-1">{r.deskripsi}</span>
                                    </div>
                                ),
                            },
                            {
                                key: 'kategori',
                                label: 'Kategori',
                                render: (r) => (
                                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300">
                                        {r.kategori}
                                    </span>
                                ),
                            },
                            { key: 'urutan', label: 'Urutan', render: (r) => r.urutan ?? '-' },
                            { key: 'status', label: 'Status', render: (r) => <Badge status={r.status || 'aktif'} /> },
                            {
                                label: 'Aksi',
                                render: (r) => (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const foundPage = WEBSITE_PAGES.find((p) =>
                                                    p.sections.some((s) => s.slug === r.menu_slug)
                                                );
                                                selectSection(foundPage?.id || 'home', r.menu_slug);
                                                loadItemIntoForm(r);
                                            }}
                                            title="Edit di Visual Layout Builder"
                                            className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 transition cursor-pointer dark:hover:bg-sky-500/20"
                                        >
                                            <i className="bi bi-pencil-square text-base" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => hapus(r.idCms || r.id)}
                                            title="Hapus Konten"
                                            className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 transition cursor-pointer dark:hover:bg-rose-500/20"
                                        >
                                            <i className="bi bi-trash text-base" />
                                        </button>
                                    </div>
                                ),
                            },
                        ]}
                        emptyTitle="Belum ada konten CMS"
                    />
                </div>
            )}

            {/* Mode visual builder */}
            {viewMode === 'builder' && (
                <div className="space-y-6">
                    {/* 2. Visual Sitemap Hierarchy Bar (Peta Navigasi Halaman) */}
                    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-white/10 dark:bg-slate-900">
                        <div className="flex items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-100 dark:border-white/10">
                            <div className="flex items-center gap-2">
                                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-100 text-[#1976d2] font-black text-xs dark:bg-sky-500/20 dark:text-sky-300">
                                    1
                                </span>
                                <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-white">
                                    Peta Struktur Halaman Website (Pilih Halaman Target)
                                </span>
                            </div>
                            <span className="text-xs text-slate-400 font-medium">
                                {WEBSITE_PAGES.length} Halaman Publik Terhubung
                            </span>
                        </div>

                        {/* Visual Page Cards */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                            {WEBSITE_PAGES.map((page) => {
                                const isPageActive = selectedPageId === page.id;
                                const sectionCount = page.sections.length;

                                return (
                                    <button
                                        key={page.id}
                                        type="button"
                                        onClick={() => {
                                            setSelectedPageId(page.id);
                                            setSelectedSlug(page.sections[0]?.slug || 'beranda-hero');
                                        }}
                                        className={`group relative text-left p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                                            isPageActive
                                                ? 'border-[#2196f3] bg-gradient-to-br from-blue-50/90 to-sky-50/50 shadow-sm ring-2 ring-[#2196f3]/20 dark:from-sky-500/20 dark:to-slate-800/80 dark:border-sky-400/60 dark:ring-sky-500/20'
                                                : 'border-slate-200/80 bg-white hover:border-slate-300 hover:bg-slate-50/80 dark:border-white/10 dark:bg-slate-800/60 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2 mb-2">
                                            <div
                                                className={`flex h-9 w-9 items-center justify-center rounded-xl text-base transition ${
                                                    isPageActive
                                                        ? 'bg-[#2196f3] text-white shadow-xs'
                                                        : 'bg-slate-100 text-slate-600 group-hover:bg-blue-50 group-hover:text-[#1976d2] dark:bg-slate-700 dark:text-slate-300'
                                                }`}
                                            >
                                                <i className={`bi ${page.icon}`} />
                                            </div>
                                            <span
                                                className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                                    isPageActive
                                                        ? 'bg-[#1976d2] text-white'
                                                        : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                                                }`}
                                            >
                                                {sectionCount} Blok
                                            </span>
                                        </div>

                                        <h4
                                            className={`text-xs font-bold truncate ${
                                                isPageActive
                                                    ? 'text-[#1976d2] dark:text-sky-300'
                                                    : 'text-slate-800 dark:text-white'
                                            }`}
                                        >
                                            {page.title}
                                        </h4>
                                        <span className="text-[10px] font-mono text-slate-400 block truncate mt-0.5">
                                            {page.path}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* 3. Visual Layout Builder: 3-Panel Split Screen */}
                    <div className="grid lg:grid-cols-12 gap-6 items-start">
                        {/* PANEL 1: Peta Tata Letak Blok pada Halaman Terpilih (3 Cols) */}
                        <div className="lg:col-span-3 space-y-4">
                            <div className="rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs dark:border-white/10 dark:bg-slate-900 sticky top-24">
                                <div className="flex items-center justify-between gap-2 mb-3 pb-2.5 border-b border-slate-100 dark:border-white/10">
                                    <div className="flex items-center gap-1.5">
                                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-blue-100 text-[#1976d2] font-black text-[11px] dark:bg-sky-500/20 dark:text-sky-300">
                                            2
                                        </span>
                                        <span className="text-xs font-bold text-slate-800 dark:text-white">
                                            Daftar Blok / Section
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-semibold text-slate-400">
                                        {activePage.title}
                                    </span>
                                </div>

                                <p className="text-[11px] text-slate-500 dark:text-slate-400 mb-3 leading-relaxed">
                                    Klik salah satu blok layout di bawah untuk mengubah konten &amp; melihat sorotan live preview di sebelah kanan:
                                </p>

                                {/* Visual Wireframe Section Blocks */}
                                <div className="space-y-2.5">
                                    {activePage.sections.map((section, sIdx) => {
                                        const isSelected = selectedSlug === section.slug;
                                        const count = (grouped[section.slug] || []).length;

                                        return (
                                            <div
                                                key={section.slug}
                                                onClick={() => setSelectedSlug(section.slug)}
                                                className={`group p-3 rounded-2xl border transition-all duration-200 cursor-pointer ${
                                                    isSelected
                                                        ? 'border-[#2196f3] bg-gradient-to-r from-blue-50/90 to-sky-50/40 shadow-xs ring-2 ring-[#2196f3]/15 dark:from-sky-500/20 dark:to-slate-800/90 dark:border-sky-400/60 dark:ring-sky-500/20'
                                                        : 'border-slate-100 bg-slate-50/70 hover:border-slate-200 hover:bg-slate-100/70 dark:border-white/5 dark:bg-slate-800/40 dark:hover:bg-slate-800'
                                                }`}
                                            >
                                                <div className="flex items-center justify-between gap-2 mb-1.5">
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                                                        <i className={`bi ${section.typeIcon} ${isSelected ? 'text-[#2196f3] dark:text-sky-400' : 'text-slate-500'}`} />
                                                        <span>{section.typeName}</span>
                                                    </span>
                                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                                                        isSelected
                                                            ? 'bg-[#2196f3] text-white'
                                                            : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                                                    }`}>
                                                        {section.badge}
                                                    </span>
                                                </div>

                                                <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-2">
                                                    {section.description}
                                                </p>

                                                <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-white/5 text-[10px] text-slate-400">
                                                    <span>Terdaftar: <strong className="text-slate-700 dark:text-slate-200">{count} Konten</strong></span>
                                                    {isSelected && (
                                                        <span className="font-bold text-[#1976d2] dark:text-sky-400 flex items-center gap-1">
                                                            <i className="bi bi-pencil-fill text-[9px]" />
                                                            <span>Sedang Diedit</span>
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Mini Visual Wireframe Scheme */}
                                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/10">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                                        Skema Wireframe Layout:
                                    </span>
                                    <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-2.5 dark:border-white/10 dark:bg-slate-800/40 text-[10px] space-y-1 text-slate-500">
                                        <div className="bg-slate-200 dark:bg-slate-700 px-2 py-1 rounded text-center font-mono">
                                            Top Navbar LLD (Header)
                                        </div>
                                        {activePage.sections.map((s) => (
                                            <div
                                                key={`wire-${s.slug}`}
                                                className={`px-2 py-1.5 rounded text-center font-bold text-[10px] transition ${
                                                    s.slug === selectedSlug
                                                        ? 'bg-[#2196f3] text-white shadow-2xs'
                                                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800'
                                                }`}
                                            >
                                                {s.typeName} {s.slug === selectedSlug && <i className="bi bi-star-fill text-[9px] ml-1" />}
                                            </div>
                                        ))}
                                        <div className="bg-slate-200 dark:bg-slate-700 px-2 py-1 rounded text-center font-mono text-[9px]">
                                            Footer &amp; Hak Cipta UNPAM
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* PANEL 2: Form Inspector & Pengaturan Konten (4 Cols) */}
                        <div className="lg:col-span-4 space-y-4">
                            <div className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-xs dark:border-white/10 dark:bg-slate-900">
                                {/* Header Breadcrumb Inspector */}
                                <div className="mb-4 pb-3 border-b border-slate-100 dark:border-white/10">
                                    <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                                        <span>Website LLD</span>
                                        <span>›</span>
                                        <span>{activePage.title}</span>
                                        <span>›</span>
                                        <span className="font-bold text-[#1976d2] dark:text-sky-400 truncate">{activeSectionMeta.typeName}</span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2">
                                        <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                                            Pengaturan Konten
                                        </h3>
                                        {editingItem ? (
                                            <button
                                                type="button"
                                                onClick={() => loadItemIntoForm(null)}
                                                className="px-2.5 py-1 rounded-xl text-xs font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 transition cursor-pointer dark:bg-slate-800 dark:text-slate-300"
                                                title="Buat Konten Baru pada Section Ini"
                                            >
                                                <i className="bi bi-plus-lg mr-1" />
                                                <span>Tambah Baru</span>
                                            </button>
                                        ) : null}
                                    </div>
                                    <span className="text-[11px] text-slate-500 block mt-0.5">
                                        Target URL: <code className="text-[#1976d2] font-semibold dark:text-sky-400">{activeUrl}</code>
                                    </span>
                                </div>

                                {/* Info Khusus Visi & Misi Terpisah */}
                                {selectedSlug === 'tentang-visi-misi' && (
                                    <div className="mb-4 p-3.5 rounded-2xl bg-sky-50/80 border border-sky-200/80 text-[11px] text-sky-900 dark:bg-sky-500/15 dark:border-sky-400/30 dark:text-sky-200 space-y-1">
                                        <div className="flex items-center gap-1.5 font-bold">
                                            <i className="bi bi-info-circle-fill text-[#1976d2]" />
                                            <span>Pengaturan Visi &amp; Misi Dinamis</span>
                                        </div>
                                        <p className="text-[10px] text-sky-800 dark:text-sky-300 leading-relaxed">
                                            Bagian ini memiliki 2 entri: <strong>Visi Lembaga</strong> dan <strong>Misi Lembaga</strong>. Klik salah satu entri di bawah (daftar entri) untuk memilih mana yang ingin diedit. Pada entri <strong>Misi</strong>, tiap poin memiliki baris input tersendiri.
                                        </p>
                                    </div>
                                )}

                                {/* Form Input Konten */}
                                <form onSubmit={submit} className="space-y-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            {activeSectionMeta.type === 'program'
                                                ? 'Nama Program Kerja *'
                                                : activeSectionMeta.type === 'contact'
                                                ? 'Nama Lembaga / Judul Kontak *'
                                                : activeSectionMeta.type === 'hero'
                                                ? 'Judul Utama (Headline) *'
                                                : 'Judul Bagian / Konten *'}
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.judul}
                                            onChange={(e) => form.setData('judul', e.target.value)}
                                            placeholder="Tuliskan judul konten..."
                                            required
                                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                        />
                                        {form.errors.judul && <div className="text-xs text-rose-500 mt-1">{form.errors.judul}</div>}
                                    </div>

                                    {/* Field Khusus Hero Beranda */}
                                    {activeSectionMeta.type === 'hero' && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-slate-950/50">
                                            <div>
                                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Subjudul Instansi
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.data.meta?.subjudul || ''}
                                                    onChange={(e) => setMetaField('subjudul', e.target.value)}
                                                    placeholder="UNIVERSITAS PAMULANG"
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Teks Tombol Utama (CTA)
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.data.meta?.cta_label || ''}
                                                    onChange={(e) => setMetaField('cta_label', e.target.value)}
                                                    placeholder="Statistik Lengkap LLD"
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Field Khusus Sambutan Kepala LLD */}
                                    {selectedSlug === 'tentang-sambutan' && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-slate-950/50">
                                            <div>
                                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Nama Kepala Lembaga
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.data.meta?.nama_pejabat || ''}
                                                    onChange={(e) => setMetaField('nama_pejabat', e.target.value)}
                                                    placeholder="Dr. Nani Rusnaeni, S.E., M.M."
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Jabatan Pejabat
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.data.meta?.jabatan_pejabat || ''}
                                                    onChange={(e) => setMetaField('jabatan_pejabat', e.target.value)}
                                                    placeholder="Kepala Lembaga Layanan Disabilitas"
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Field Deskripsi atau Poin Misi Terpisah */}
                                    {selectedSlug === 'tentang-visi-misi' &&
                                    ((form.data.judul || '').toLowerCase().includes('misi') || Number(form.data.urutan) === 2) ? (
                                        <PointListEditor
                                            label="Poin-Poin Misi Lembaga"
                                            items={
                                                form.data.deskripsi
                                                    ? form.data.deskripsi
                                                          .split('\n')
                                                          .map((l) => l.replace(/^\s*(\d+[\.\)]\s*|[-*•]\s*)/, ''))
                                                    : ['']
                                            }
                                            onChange={(nextRows) => form.setData('deskripsi', nextRows.join('\n'))}
                                            placeholder="Tuliskan satu butir misi..."
                                            addLabel="Tambah Poin Misi"
                                            helperText="Setiap poin disusun terpisah agar admin lebih mudah menambah, mengubah, atau menghapus butir misi."
                                        />
                                    ) : (
                                        <div>
                                            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                {activeSectionMeta.type === 'program'
                                                    ? 'Deskripsi Program Kerja'
                                                    : activeSectionMeta.type === 'contact'
                                                    ? 'Alamat Sekretariat Utama'
                                                    : selectedSlug === 'tentang-visi-misi'
                                                    ? 'Pernyataan Visi Lembaga'
                                                    : 'Deskripsi / Teks Konten'}
                                            </label>
                                            <textarea
                                                rows={4}
                                                value={form.data.deskripsi}
                                                onChange={(e) => form.setData('deskripsi', e.target.value)}
                                                placeholder={
                                                    activeSectionMeta.type === 'program'
                                                        ? 'Jelaskan ruang lingkup dan pelaksanaan program (tanpa mencampur Target/PIC/Indikator)...'
                                                        : 'Tuliskan isi paragraf konten di sini...'
                                                }
                                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-950 dark:text-white leading-relaxed"
                                            />
                                            <div className="flex justify-between items-center text-[10px] text-slate-400 mt-0.5">
                                                <span>Pratinjau di samping ter-update otomatis saat Anda mengetik.</span>
                                                <span>{form.data.deskripsi.length} Karakter</span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Field Khusus Program Kerja: Tag, Indikator, Target, PIC */}
                                    {activeSectionMeta.type === 'program' && (
                                        <div className="space-y-3 rounded-2xl border border-blue-200/80 bg-blue-50/50 p-3.5 dark:border-sky-400/20 dark:bg-sky-500/10">
                                            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1976d2] dark:text-sky-300">
                                                <i className="bi bi-sliders2-vertical" />
                                                <span>Komponen Terstruktur Program Kerja</span>
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Label / Tag Kategori
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.data.meta?.tag || ''}
                                                    onChange={(e) => setMetaField('tag', e.target.value)}
                                                    placeholder="Contoh: AKSESIBILITAS PMB"
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs uppercase outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Indikator Keberhasilan
                                                </label>
                                                <textarea
                                                    rows={2}
                                                    value={form.data.meta?.indikator || ''}
                                                    onChange={(e) => setMetaField('indikator', e.target.value)}
                                                    placeholder="Contoh: Jumlah sekolah mitra (SLB/SKHN), jumlah pendaftar, laporan kegiatan"
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                />
                                            </div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                        Target Capaian
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={form.data.meta?.target || ''}
                                                        onChange={(e) => setMetaField('target', e.target.value)}
                                                        placeholder="Contoh: Minimal 10 Volunteer"
                                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                        Penanggung Jawab (PIC)
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={form.data.meta?.pic || ''}
                                                        onChange={(e) => setMetaField('pic', e.target.value)}
                                                        placeholder="Contoh: Ibu Lilis & Tim LLD"
                                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Field Khusus Kontak Layanan */}
                                    {activeSectionMeta.type === 'contact' && (
                                        <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-slate-950/50">
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                <div>
                                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                        Email Resmi
                                                    </label>
                                                    <input
                                                        type="email"
                                                        value={form.data.meta?.email || ''}
                                                        onChange={(e) => setMetaField('email', e.target.value)}
                                                        placeholder="lld@unpam.ac.id"
                                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                    />
                                                    {form.errors['meta.email'] && (
                                                        <div className="text-xs text-rose-500 mt-1">{form.errors['meta.email']}</div>
                                                    )}
                                                </div>
                                                <div>
                                                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                        Telepon / WhatsApp
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={form.data.meta?.telepon || ''}
                                                        onChange={(e) => setMetaField('telepon', e.target.value)}
                                                        placeholder="(021) 7412566"
                                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                    Jam Operasional Layanan
                                                </label>
                                                <input
                                                    type="text"
                                                    value={form.data.meta?.jam_layanan || ''}
                                                    onChange={(e) => setMetaField('jam_layanan', e.target.value)}
                                                    placeholder="Senin – Jumat, 08.00 – 16.00 WIB"
                                                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Field Khusus Layanan PMB Disabilitas */}
                                    {selectedSlug === 'layanan-pmb' && (
                                        <div className="space-y-3">
                                            <PointListEditor
                                                label="Poin Informasi Pendaftaran"
                                                items={form.data.meta?.informasi_poin || ['']}
                                                onChange={(next) => setMetaField('informasi_poin', next)}
                                                placeholder="Tuliskan poin alur/ketentuan PMB..."
                                                addLabel="Tambah Informasi"
                                            />
                                            <PointListEditor
                                                label="Daftar Berkas yang Harus Disiapkan"
                                                items={form.data.meta?.berkas_wajib || ['']}
                                                onChange={(next) => setMetaField('berkas_wajib', next)}
                                                placeholder="Contoh: Surat Keterangan Disabilitas"
                                                addLabel="Tambah Berkas"
                                            />
                                            <div className="space-y-2.5 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-3.5 dark:border-white/10 dark:bg-slate-950/50">
                                                <span className="block text-xs font-bold text-slate-700 dark:text-slate-200">
                                                    Pusat Bantuan PMB
                                                </span>
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                            Nama Pengelola
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={form.data.meta?.kontak_nama || ''}
                                                            onChange={(e) => setMetaField('kontak_nama', e.target.value)}
                                                            placeholder="Admin LLD UNPAM"
                                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                            Nomor &amp; Nama Narahubung
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={form.data.meta?.kontak_detail || ''}
                                                            onChange={(e) => setMetaField('kontak_detail', e.target.value)}
                                                            placeholder="0857-7590-5020 (Rizki) | ..."
                                                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                                        URL WhatsApp Bantuan
                                                    </label>
                                                    <input
                                                        type="url"
                                                        value={form.data.meta?.whatsapp_url || ''}
                                                        onChange={(e) => setMetaField('whatsapp_url', e.target.value)}
                                                        placeholder="https://wa.me/6285775905020"
                                                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-900 dark:text-white"
                                                    />
                                                    {form.errors['meta.whatsapp_url'] && (
                                                        <div className="text-xs text-rose-500 mt-1">{form.errors['meta.whatsapp_url']}</div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Field Khusus Layanan Volunteer */}
                                    {selectedSlug === 'layanan-volunteer' && (
                                        <div className="space-y-3">
                                            <PointListEditor
                                                label="Syarat Menjadi Volunteer"
                                                items={form.data.meta?.syarat || ['']}
                                                onChange={(next) => setMetaField('syarat', next)}
                                                placeholder="Tuliskan syarat volunteer..."
                                                addLabel="Tambah Syarat"
                                            />
                                            <PointListEditor
                                                label="Alur Pendaftaran Volunteer"
                                                items={form.data.meta?.alur || ['']}
                                                onChange={(next) => setMetaField('alur', next)}
                                                placeholder="Tuliskan tahapan pendaftaran..."
                                                addLabel="Tambah Langkah"
                                            />
                                            <PointListEditor
                                                label="Benefit Volunteer"
                                                items={form.data.meta?.benefit || ['']}
                                                onChange={(next) => setMetaField('benefit', next)}
                                                placeholder="Contoh: Sertifikat Volunteer"
                                                addLabel="Tambah Benefit"
                                            />
                                        </div>
                                    )}

                                    {allowLink && (
                                        <div>
                                            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                {selectedSlug === 'kontak-lld'
                                                    ? 'URL Linktree Resmi'
                                                    : selectedSlug === 'layanan-pmb'
                                                    ? 'URL Unduh Format Surat (Google Drive)'
                                                    : selectedSlug === 'layanan-volunteer'
                                                    ? 'URL Formulir Pendaftaran Volunteer'
                                                    : 'Link Berita / URL Eksternal (Opsional)'}
                                            </label>
                                            <input
                                                type="url"
                                                value={form.data.link_berita}
                                                onChange={(e) => form.setData('link_berita', e.target.value)}
                                                placeholder={
                                                    selectedSlug === 'kontak-lld'
                                                        ? 'https://linktr.ee/lld_unpam'
                                                        : 'https://unpam.ac.id/...'
                                                }
                                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] focus:ring-2 focus:ring-[#2196f3]/15 dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                            />
                                            {form.errors.link_berita && (
                                                <div className="text-xs text-rose-500 mt-1">{form.errors.link_berita}</div>
                                            )}
                                        </div>
                                    )}

                                    {/* Gambar / Banner Section */}
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                            Gambar Ilustrasi / Banner
                                        </label>
                                        <div className="flex items-center gap-3">
                                            {imagePreview ? (
                                                <div className="relative h-16 w-24 shrink-0 rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100">
                                                    <img
                                                        src={imagePreview}
                                                        alt="Pratinjau"
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                            ) : (
                                                <div className="flex h-16 w-24 shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400 text-xs dark:border-white/10 dark:bg-slate-800">
                                                    No Img
                                                </div>
                                            )}

                                            <div className="flex-1">
                                                <input
                                                    type="file"
                                                    accept=".jpg,.jpeg,.png,.webp"
                                                    onChange={handleFileChange}
                                                    className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-blue-50 file:text-[#1976d2] hover:file:bg-blue-100 cursor-pointer"
                                                />
                                                <span className="text-[10px] text-slate-400 block mt-1">
                                                    Format: JPG, PNG, WEBP (Maks. 4 MB)
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 pt-1">
                                        <div>
                                            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                Urutan Tampil
                                            </label>
                                            <input
                                                type="number"
                                                min={1}
                                                value={form.data.urutan}
                                                onChange={(e) => form.setData('urutan', e.target.value)}
                                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                Status Publikasi
                                            </label>
                                            <select
                                                value={form.data.status}
                                                onChange={(e) => form.setData('status', e.target.value)}
                                                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                            >
                                                <option value="aktif">Aktif (Tayang)</option>
                                                <option value="nonaktif">Nonaktif (Draf)</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center gap-2">
                                        <button
                                            type="submit"
                                            disabled={form.processing}
                                            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2196f3] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1976d2] shadow-xs transition disabled:opacity-50 cursor-pointer"
                                        >
                                            <i className="bi bi-cloud-arrow-up-fill text-sm" />
                                            <span>{editingItem ? 'Simpan Perubahan' : 'Terbitkan Konten Baru'}</span>
                                        </button>

                                        {editingItem && (
                                            <button
                                                type="button"
                                                onClick={() => loadItemIntoForm(editingItem)}
                                                className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition dark:border-white/10 dark:bg-slate-800 dark:text-slate-300 cursor-pointer"
                                                title="Reset ke Nilai Semula"
                                            >
                                                Reset
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>

                            {/* Daftar Entri pada Section Ini */}
                            <div className="rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs dark:border-white/10 dark:bg-slate-900">
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                                        Entri pada Blok Ini ({currentSlugItems.length})
                                    </h4>
                                    <span className="text-[10px] text-slate-400">Klik entri untuk mengedit</span>
                                </div>

                                <div className="space-y-2">
                                    {currentSlugItems.map((item, idx) => {
                                        const isCurrent = editingItem?.idCms === item.idCms;
                                        const thumb = item.gambar
                                            ? item.gambar.startsWith('/')
                                                ? item.gambar
                                                : `/${item.gambar}`
                                            : null;

                                        return (
                                            <div
                                                key={item.idCms || idx}
                                                onClick={() => loadItemIntoForm(item)}
                                                className={`group flex items-center justify-between gap-3 p-2.5 rounded-2xl border transition cursor-pointer ${
                                                    isCurrent
                                                        ? 'border-[#2196f3] bg-blue-50/60 dark:bg-sky-500/15 dark:border-sky-400/50'
                                                        : 'border-slate-100 bg-slate-50 hover:border-slate-200 hover:bg-slate-100/80 dark:border-white/5 dark:bg-slate-800/40 dark:hover:bg-slate-800'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    {thumb ? (
                                                        <img src={thumb} alt="" className="h-9 w-11 rounded-lg object-cover border border-slate-200 dark:border-white/10" />
                                                    ) : (
                                                        <div className="h-9 w-11 rounded-lg bg-slate-200 flex items-center justify-center text-slate-400 text-xs">
                                                            <i className="bi bi-image" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <h5 className="text-xs font-bold text-slate-800 dark:text-white truncate">
                                                            {item.judul || 'Tanpa Judul'}
                                                        </h5>
                                                        <span className="text-[10px] text-slate-500 block">
                                                            Urutan: {item.urutan ?? 1} • {item.status || 'aktif'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                                                    <button
                                                        type="button"
                                                        onClick={() => loadItemIntoForm(item)}
                                                        className="p-1 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                                                        title="Edit di Visual Editor"
                                                    >
                                                        <i className="bi bi-pencil" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => hapus(item.idCms || item.id)}
                                                        className="p-1 text-rose-600 hover:bg-rose-100 rounded-lg transition"
                                                        title="Hapus Konten"
                                                    >
                                                        <i className="bi bi-trash" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}

                                    {currentSlugItems.length === 0 && (
                                        <div className="p-3.5 rounded-2xl border border-dashed border-slate-200 text-center text-xs text-slate-400 dark:border-white/10">
                                            Belum ada konten kustom. Sistem sedang memakai konten default bawaan.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* PANEL 3: Live Preview Canvas (5 Cols) */}
                        <div className="lg:col-span-5">
                            <div className="rounded-3xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-xs dark:border-white/10 dark:bg-slate-900 sticky top-24">
                                {/* Browser Simulator Window Header */}
                                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200/80 dark:border-white/10">
                                    <div className="flex items-center gap-1.5">
                                        <div className="h-3 w-3 rounded-full bg-rose-400" />
                                        <div className="h-3 w-3 rounded-full bg-amber-400" />
                                        <div className="h-3 w-3 rounded-full bg-emerald-400" />
                                    </div>

                                    {/* Mockup URL Address Bar */}
                                    <div className="flex-1 max-w-xs mx-auto flex items-center justify-center gap-1.5 px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-mono text-slate-600 dark:bg-slate-800 dark:border-white/10 dark:text-slate-300">
                                        <i className="bi bi-lock-fill text-emerald-500 text-[10px]" />
                                        <span className="truncate">https://lld.unpam.ac.id{activeUrl}</span>
                                    </div>

                                    {/* Responsive Device Switcher */}
                                    <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 border border-slate-200 dark:bg-slate-800 dark:border-white/10">
                                        <button
                                            type="button"
                                            onClick={() => setDeviceMode('desktop')}
                                            className={`p-1.5 rounded text-xs transition cursor-pointer ${
                                                deviceMode === 'desktop' ? 'bg-white text-[#1976d2] shadow-2xs dark:bg-slate-900 dark:text-sky-400' : 'text-slate-500'
                                            }`}
                                            title="Tampilan Layar Desktop"
                                        >
                                            <i className="bi bi-display" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeviceMode('tablet')}
                                            className={`p-1.5 rounded text-xs transition cursor-pointer ${
                                                deviceMode === 'tablet' ? 'bg-white text-[#1976d2] shadow-2xs dark:bg-slate-900 dark:text-sky-400' : 'text-slate-500'
                                            }`}
                                            title="Tampilan Tablet"
                                        >
                                            <i className="bi bi-tablet" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeviceMode('mobile')}
                                            className={`p-1.5 rounded text-xs transition cursor-pointer ${
                                                deviceMode === 'mobile' ? 'bg-white text-[#1976d2] shadow-2xs dark:bg-slate-900 dark:text-sky-400' : 'text-slate-500'
                                            }`}
                                            title="Tampilan Mobile"
                                        >
                                            <i className="bi bi-phone" />
                                        </button>
                                    </div>
                                </div>

                                <div className="mb-3 px-3 py-1.5 rounded-xl bg-blue-50/80 border border-blue-200/70 text-[11px] font-bold text-[#1565c0] flex items-center justify-between dark:bg-sky-500/15 dark:border-sky-400/30 dark:text-sky-300">
                                    <span className="flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-emerald-600" aria-hidden="true" />
                                        <span>Sorotan Blok: <strong>{activeSectionMeta.typeName}</strong></span>
                                    </span>
                                    <span className="text-[10px] font-mono text-slate-600 dark:text-slate-300 uppercase">{activePage.title}</span>
                                </div>

                                {/* Canvas Viewport Container */}
                                <div className="bg-slate-100 dark:bg-slate-950 p-3 sm:p-4 rounded-2xl border border-slate-200/80 dark:border-white/10 flex justify-center min-h-[460px] overflow-hidden">
                                    <div
                                        className={`transition-all duration-300 w-full ${
                                            deviceMode === 'desktop'
                                                ? 'max-w-full'
                                                : deviceMode === 'tablet'
                                                ? 'max-w-[420px]'
                                                : 'max-w-[320px]'
                                        }`}
                                    >
                                        {/* Mockup Website Card */}
                                        <div className="rounded-2xl bg-white shadow-md border-2 border-[#2196f3] ring-4 ring-[#2196f3]/15 overflow-hidden dark:bg-slate-900 dark:border-sky-400/70 dark:ring-sky-500/20">
                                            {/* Top Mini Brand Bar */}
                                            <div className="bg-gradient-to-r from-[#1e88e5] to-[#2196f3] px-3 py-1.5 flex items-center justify-between text-white">
                                                <div className="flex items-center gap-1.5">
                                                    <img src="/assets/Logo LLD.png" alt="" className="h-4 w-4 object-contain" />
                                                    <span className="text-[10px] font-extrabold tracking-tight">LLD UNPAM</span>
                                                </div>
                                                <span className="px-2 py-0.2 rounded-full text-[8.5px] font-bold bg-white/20 uppercase">
                                                    {activeSectionMeta.badge}
                                                </span>
                                            </div>

                                            {/* Pratinjau visual berdasarkan tipe section */}
                                            {activeSectionMeta.type === 'hero' ? (
                                                /* Pratinjau hero banner */
                                                <div className="relative p-5 sm:p-6 text-white overflow-hidden bg-slate-900">
                                                    {imagePreview && (
                                                        <img
                                                            src={imagePreview}
                                                            alt="Hero"
                                                            className="absolute inset-0 h-full w-full object-cover opacity-35"
                                                        />
                                                    )}
                                                    <div className="relative z-10 space-y-2.5">
                                                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-500/30 border border-blue-400/40 text-[9px] font-bold uppercase tracking-wider text-sky-200">
                                                            {form.data.meta?.subjudul || 'UNIVERSITAS PAMULANG'}
                                                        </span>
                                                        <h2 className="text-lg sm:text-xl font-black leading-tight text-white">
                                                            {form.data.judul || 'Judul Hero Beranda'}
                                                        </h2>
                                                        <p className="text-xs text-white/90 leading-relaxed text-justify line-clamp-4">
                                                            {form.data.deskripsi || 'Mewujudkan lingkungan akademik Universitas Pamulang yang inklusif, ramah, dan setara bagi seluruh mahasiswa disabilitas.'}
                                                        </p>
                                                        <div className="pt-1.5 flex items-center gap-2">
                                                            <span className="px-3 py-1.5 rounded-lg bg-[#2196f3] text-white text-[10px] font-bold shadow-xs">
                                                                {form.data.meta?.cta_label || 'Statistik Lengkap LLD'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : activeSectionMeta.type === 'program' ? (
                                                /* Pratinjau kartu program kerja */
                                                <div className="p-4 bg-slate-50 dark:bg-slate-900/60">
                                                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-slate-900">
                                                        <div className="flex items-center justify-between gap-2 mb-2.5">
                                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1976d2] dark:bg-sky-500/20 dark:text-sky-300">
                                                                <i className={`bi ${activeSectionMeta.typeIcon} text-sm`} />
                                                            </div>
                                                            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300">
                                                                {form.data.meta?.tag || activeSectionMeta.badge}
                                                            </span>
                                                        </div>

                                                        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white mb-1.5 leading-snug">
                                                            {form.data.judul || 'Judul Program Inisiatif'}
                                                        </h3>

                                                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed text-justify line-clamp-3 mb-3">
                                                            {form.data.deskripsi || 'Deskripsi pelaksanaan program kerja disabilitas...'}
                                                        </p>

                                                        {imagePreview && (
                                                            <div className="mb-3 rounded-lg overflow-hidden h-24 border border-slate-200 dark:border-white/10">
                                                                <img src={imagePreview} alt="Ilustrasi" className="h-full w-full object-cover" />
                                                            </div>
                                                        )}

                                                        <div className="rounded-lg bg-blue-50/60 p-2.5 border border-blue-100 text-[10px] dark:bg-slate-800 dark:border-white/5 space-y-1.5">
                                                            <div className="flex items-start gap-1.5">
                                                                <span className="font-bold text-slate-500 uppercase w-16 shrink-0">Indikator</span>
                                                                <span className="font-medium text-slate-800 dark:text-slate-200 line-clamp-2">
                                                                    {form.data.meta?.indikator || 'Keterlaksanaan program secara terukur'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-start gap-1.5">
                                                                <span className="font-bold text-slate-500 uppercase w-16 shrink-0">Target</span>
                                                                <span className="font-bold text-[#1976d2] dark:text-sky-300">
                                                                    {form.data.meta?.target || '-'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-start gap-1.5">
                                                                <span className="font-bold text-slate-500 uppercase w-16 shrink-0">PIC</span>
                                                                <span className="font-semibold text-slate-700 dark:text-slate-300">
                                                                    {form.data.meta?.pic || '-'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : activeSectionMeta.type === 'contact' ? (
                                                /* Pratinjau kontak dan lokasi */
                                                <div className="p-4 bg-slate-50 dark:bg-slate-900/60">
                                                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-slate-900">
                                                        <div className="flex items-center gap-2.5 mb-2.5">
                                                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1976d2] dark:bg-sky-500/20 dark:text-sky-300">
                                                                <i className="bi bi-geo-alt-fill text-base" />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                                                                    {form.data.judul || 'Lembaga Layanan Disabilitas UNPAM'}
                                                                </h3>
                                                                <span className="text-[10px] text-slate-500">Sekretariat Layanan Inklusif</span>
                                                            </div>
                                                        </div>

                                                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                                                            {form.data.deskripsi || 'Kampus Viktor Gd. Viktor Lt. 1, Jl. Raya Puspitek No. 46, Buaran, Serpong, Tangerang Selatan'}
                                                        </p>

                                                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                                                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-white/5">
                                                                <span className="text-[9px] text-slate-400 block">Email Resmi</span>
                                                                <span className="font-semibold text-slate-700 dark:text-slate-300 truncate block">
                                                                    {form.data.meta?.email || 'lld@unpam.ac.id'}
                                                                </span>
                                                            </div>
                                                            <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 dark:bg-slate-800 dark:border-white/5">
                                                                <span className="text-[9px] text-slate-400 block">Telepon</span>
                                                                <span className="font-semibold text-slate-700 dark:text-slate-300 truncate block">
                                                                    {form.data.meta?.telepon || '(021) 7412566'}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        {(form.data.meta?.jam_layanan || form.data.link_berita) && (
                                                            <div className="mt-2 pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[10px] text-slate-500">
                                                                <span>{form.data.meta?.jam_layanan || ''}</span>
                                                                {form.data.link_berita && (
                                                                    <span className="font-bold text-[#1976d2]">Linktree Aktif</span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ) : selectedSlug === 'tentang-sambutan' ? (
                                                /* 3B. SAMBUTAN KEPALA LLD MOCKUP */
                                                <div className="p-4 bg-slate-50 dark:bg-slate-900/60">
                                                    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-slate-900 space-y-3">
                                                        <div className="flex items-center gap-3">
                                                            {imagePreview && (
                                                                <img src={imagePreview} alt="" className="h-14 w-14 rounded-xl object-cover border border-slate-200 shrink-0" />
                                                            )}
                                                            <div>
                                                                <h3 className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                                                                    {form.data.judul || 'Sambutan Kepala LLD'}
                                                                </h3>
                                                                <p className="text-[11px] font-bold text-[#1976d2] dark:text-sky-300 mt-0.5">
                                                                    {form.data.meta?.nama_pejabat || 'Dr. Nani Rusnaeni, S.E., M.M.'}
                                                                </p>
                                                                <p className="text-[9.5px] text-slate-500">
                                                                    {form.data.meta?.jabatan_pejabat || 'Kepala Lembaga Layanan Disabilitas'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed text-justify line-clamp-4">
                                                            {form.data.deskripsi || 'Teks sambutan Kepala LLD...'}
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : selectedSlug === 'layanan-pmb' ? (
                                                /* 3C. LAYANAN PMB MOCKUP */
                                                <div className="p-4 bg-slate-50 dark:bg-slate-900/60 space-y-2.5">
                                                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-white/10 dark:bg-slate-900 space-y-2">
                                                        <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">
                                                            {form.data.judul || 'PMB Mahasiswa Disabilitas'}
                                                        </h3>
                                                        <p className="text-[10.5px] text-slate-600 dark:text-slate-300 line-clamp-2">
                                                            {form.data.deskripsi}
                                                        </p>
                                                        <div className="rounded-lg bg-slate-50 p-2 border border-slate-100 dark:bg-slate-800 dark:border-white/5 space-y-1">
                                                            <span className="text-[9px] font-bold uppercase text-slate-400">
                                                                Informasi Pendaftaran ({(form.data.meta?.informasi_poin || []).filter(Boolean).length} poin)
                                                            </span>
                                                            {(form.data.meta?.informasi_poin || []).filter(Boolean).slice(0, 3).map((pt, i) => (
                                                                <p key={i} className="text-[9.5px] text-slate-600 dark:text-slate-300 truncate">• {pt}</p>
                                                            ))}
                                                        </div>
                                                        <div className="flex items-center justify-between text-[9.5px] text-slate-500">
                                                            <span>Berkas Wajib: <strong>{(form.data.meta?.berkas_wajib || []).filter(Boolean).length} item</strong></span>
                                                            <span className="font-bold text-emerald-600">{form.data.meta?.kontak_nama || 'Admin LLD'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : selectedSlug === 'layanan-volunteer' ? (
                                                /* 3D. LAYANAN VOLUNTEER MOCKUP */
                                                <div className="p-4 bg-slate-50 dark:bg-slate-900/60 space-y-2.5">
                                                    <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-white/10 dark:bg-slate-900 space-y-2">
                                                        <h3 className="text-xs font-extrabold text-slate-900 dark:text-white">
                                                            {form.data.judul || 'Volunteer LLD UNPAM'}
                                                        </h3>
                                                        <p className="text-[10.5px] text-slate-600 dark:text-slate-300 line-clamp-2">
                                                            {form.data.deskripsi}
                                                        </p>
                                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-center text-[9px]">
                                                            <div className="rounded-lg bg-blue-50/70 p-2 dark:bg-slate-800">
                                                                <span className="font-bold text-[#1976d2] block text-xs">{(form.data.meta?.syarat || []).filter(Boolean).length}</span>
                                                                <span className="text-slate-500">Syarat</span>
                                                            </div>
                                                            <div className="rounded-lg bg-blue-50/70 p-2 dark:bg-slate-800">
                                                                <span className="font-bold text-[#1976d2] block text-xs">{(form.data.meta?.alur || []).filter(Boolean).length}</span>
                                                                <span className="text-slate-500">Alur</span>
                                                            </div>
                                                            <div className="rounded-lg bg-blue-50/70 p-2 dark:bg-slate-800">
                                                                <span className="font-bold text-[#1976d2] block text-xs">{(form.data.meta?.benefit || []).filter(Boolean).length}</span>
                                                                <span className="text-slate-500">Benefit</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : activeSectionMeta.type === 'vision' || selectedSlug === 'tentang-visi-misi' ? (
                                                /* Pratinjau kartu ganda visi dan misi */
                                                (() => {
                                                    const isEditingMisi = (form.data.judul || '').toLowerCase().includes('misi') || form.data.urutan === 2;
                                                    const visiEntry = currentSlugItems.find((it) => (it.judul || '').toLowerCase().includes('visi')) || currentSlugItems[0];
                                                    const misiEntry = currentSlugItems.find((it) => (it.judul || '').toLowerCase().includes('misi')) || currentSlugItems[1];

                                                    const liveVisi = isEditingMisi ? (visiEntry?.deskripsi || 'Menjadi pusat layanan disabilitas yang bermutu, berbasis teknologi, untuk menciptakan lulusan yang mandiri dan unggul.') : (form.data.deskripsi || 'Menjadi pusat layanan disabilitas yang bermutu...');
                                                    const rawMisi = isEditingMisi ? (form.data.deskripsi || '') : (misiEntry?.deskripsi || '');
                                                    const liveMisiPoints = rawMisi
                                                        ? rawMisi.split('\n').map((l) => l.replace(/^\s*(\d+[\.\)]\s*|[-*•]\s*)/, '').trim()).filter((l) => l.length > 0)
                                                        : [
                                                              'Menyelenggarakan pembelajaran keilmuan dan keterampilan berkualitas',
                                                              'Melakukan kerja sama lintas lembaga menunjang sinergilitas',
                                                              'Mengintensifkan studi nilai-nilai religiusitas humanis',
                                                              'Menciptakan lulusan profesional mandiri dan berakhlak mulia',
                                                          ];

                                                    return (
                                                        <div className="p-3 bg-slate-50 dark:bg-slate-900/60 space-y-2.5">
                                                            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 text-xs">
                                                                {/* Visi Mini Card */}
                                                                <div className={`md:col-span-5 rounded-xl p-3 text-white flex flex-col justify-between transition-all ${
                                                                    !isEditingMisi ? 'bg-gradient-to-br from-[#1e88e5] to-[#2196f3] ring-2 ring-blue-400 shadow-xs' : 'bg-slate-700 opacity-90'
                                                                }`}>
                                                                    <div>
                                                                        <div className="flex items-center gap-1.5 mb-1.5">
                                                                            <i className="bi bi-eye-fill text-xs" />
                                                                            <span className="font-black text-[11px]">VISI</span>
                                                                            {!isEditingMisi && <span className="ml-auto text-[7.5px] bg-white/20 px-1 py-0.2 rounded font-bold">Aktif Diedit</span>}
                                                                        </div>
                                                                        <p className="text-[9.5px] leading-relaxed line-clamp-4 font-normal">
                                                                            {liveVisi}
                                                                        </p>
                                                                    </div>
                                                                    <div className="mt-2 pt-1.5 border-t border-white/20 text-[7.5px] font-bold tracking-wider uppercase opacity-80">
                                                                        Mandiri • Unggul • Humanis
                                                                    </div>
                                                                </div>

                                                                {/* Misi Mini Card */}
                                                                <div className={`md:col-span-7 rounded-xl bg-white p-3 border transition-all dark:bg-slate-900 ${
                                                                    isEditingMisi ? 'border-[#2196f3] ring-2 ring-[#2196f3]/30 shadow-xs dark:border-sky-400' : 'border-slate-200 dark:border-white/10'
                                                                }`}>
                                                                    <div className="flex items-center gap-1.5 mb-1.5">
                                                                        <i className="bi bi-bullseye text-[#1976d2] text-xs dark:text-sky-400" />
                                                                        <span className="font-black text-[11px] text-slate-800 dark:text-white">MISI</span>
                                                                        {isEditingMisi && <span className="ml-auto text-[7.5px] bg-blue-100 text-[#1976d2] px-1 py-0.2 rounded font-bold dark:bg-sky-500/20 dark:text-sky-300">Aktif Diedit</span>}
                                                                    </div>
                                                                    <ul className="space-y-1 text-[9px] text-slate-600 dark:text-slate-300">
                                                                        {liveMisiPoints.slice(0, 4).map((pt, i) => (
                                                                            <li key={i} className="flex items-start gap-1.5">
                                                                                <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#1976d2] text-[7.5px] font-bold border border-blue-200 mt-0.5">
                                                                                    {i + 1}
                                                                                </span>
                                                                                <span className="line-clamp-2 leading-tight">{pt}</span>
                                                                            </li>
                                                                        ))}
                                                                        {liveMisiPoints.length > 4 && (
                                                                            <li className="text-[8px] text-slate-400 font-semibold italic">
                                                                                +{liveMisiPoints.length - 4} butir lainnya...
                                                                            </li>
                                                                        )}
                                                                    </ul>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })()
                                            ) : (
                                                /* Pratinjau berita dan konten umum */
                                                <div className="p-4 bg-slate-50 dark:bg-slate-900/60">
                                                    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs dark:border-white/10 dark:bg-slate-900">
                                                        {imagePreview && (
                                                            <div className="h-32 w-full bg-slate-100 overflow-hidden relative">
                                                                <img src={imagePreview} alt="" className="h-full w-full object-cover" />
                                                                <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-bold bg-white/90 text-slate-800 shadow-xs">
                                                                    {activeSectionMeta.badge}
                                                                </span>
                                                            </div>
                                                        )}

                                                        <div className="p-3.5">
                                                            <span className="text-[9px] font-semibold text-slate-400 block mb-1">
                                                                Publikasi Terverifikasi • Urutan #{form.data.urutan}
                                                            </span>
                                                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-snug mb-1.5 line-clamp-2">
                                                                {form.data.judul || 'Judul Konten Berita / Informasi'}
                                                            </h3>
                                                            <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed text-justify line-clamp-3 mb-3">
                                                                {form.data.deskripsi || 'Isi kutipan pengumuman, berita acara, atau kegiatan layanan disabilitas...'}
                                                            </p>

                                                            {form.data.link_berita && (
                                                                <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px] font-bold text-[#1976d2] dark:text-sky-400">
                                                                    <span>Baca Selengkapnya</span>
                                                                    <i className="bi bi-arrow-right text-[10px]" />
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* Preview Live Status Footer */}
                                            <div className="bg-slate-50 dark:bg-slate-800 px-3 py-1.5 border-t border-slate-200/60 dark:border-white/5 flex items-center justify-between text-[10px] text-slate-400">
                                                <span>Preview Layout Real-time</span>
                                                <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                    <span>Tersinkronisasi</span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dokumen legalitas SK Rektor dan regulasi dinamis */}
                    {selectedSlug === 'tentang-legalitas' && (
                        <div className="mt-8 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-slate-900">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-white/10 mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-50 text-[#1976d2] border border-blue-100 dark:bg-sky-500/20 dark:border-sky-400/30 dark:text-sky-300">
                                        <i className="bi bi-file-earmark-pdf-fill text-2xl" />
                                    </div>
                                    <div>
                                        <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                            Daftar Dokumen SK Legalitas Resmi (PDF)
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            Kelola dokumen SK Rektor, regulasi, dan landasan hukum yang tampil di halaman <code className="text-[#1976d2] font-semibold dark:text-sky-400">/tentang/legalitas</code>.
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={openCreateLegalitas}
                                    className="inline-flex items-center gap-2 rounded-xl bg-[#2196f3] hover:bg-[#1976d2] px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 transition cursor-pointer"
                                >
                                    <i className="bi bi-plus-lg" />
                                    <span>Unggah Dokumen SK Baru</span>
                                </button>
                            </div>

                            <DataTable
                                data={legalitasList}
                                searchable={true}
                                searchPlaceholder="Cari judul SK, nomor, atau penerbit..."
                                paginate={true}
                                perPage={10}
                                columns={[
                                    {
                                        label: 'Dokumen SK & Nomor',
                                        render: (doc) => (
                                            <div className="max-w-md">
                                                <div className="font-bold text-slate-800 dark:text-white text-xs sm:text-sm line-clamp-2">{doc.judul}</div>
                                                <div className="text-xs font-mono text-slate-500 mt-1">Nomor: {doc.nomor || '-'}</div>
                                                <div className="text-[11px] text-slate-400 mt-0.5">Penetapan: {doc.tanggal} ({doc.penerbit})</div>
                                            </div>
                                        ),
                                    },
                                    {
                                        label: 'Kategori & Badge',
                                        render: (doc) => (
                                            <div>
                                                <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-[#1976d2] border border-blue-100 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-400/30">
                                                    {doc.kategori || 'SK Rektor'}
                                                </span>
                                                {doc.badge && (
                                                    <div className="mt-1">
                                                        <span className="inline-block px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800/40 dark:text-emerald-300">
                                                            {doc.badge}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        ),
                                    },
                                    {
                                        label: 'Ringkasan',
                                        render: (doc) => (
                                            <div className="text-xs text-slate-600 dark:text-slate-300 max-w-xs line-clamp-2">
                                                {doc.ringkasan || '-'}
                                            </div>
                                        ),
                                    },
                                    {
                                        label: 'Status',
                                        render: (doc) => <Badge status={doc.status} />,
                                    },
                                    {
                                        label: 'Aksi',
                                        className: 'text-right',
                                        render: (doc) => (
                                            <div className="flex items-center justify-end gap-1.5">
                                                <a
                                                    href={doc.file}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    title="Lihat Berkas PDF"
                                                    className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2.5 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-100 transition"
                                                >
                                                    <i className="bi bi-file-earmark-pdf" /> PDF
                                                </a>
                                                <button
                                                    type="button"
                                                    onClick={() => openEditLegalitas(doc)}
                                                    title="Edit Dokumen SK"
                                                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition cursor-pointer dark:bg-slate-800 dark:text-slate-300"
                                                >
                                                    <i className="bi bi-pencil" /> Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => hapusLegalitas(doc)}
                                                    title="Hapus Dokumen SK"
                                                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                                                >
                                                    <i className="bi bi-trash" />
                                                </button>
                                            </div>
                                        ),
                                    },
                                ]}
                                emptyTitle="Belum ada dokumen SK yang diunggah"
                            />
                        </div>
                    )}
                </div>
            )}

            {/* Modal unggah atau edit dokumen SK legalitas */}
            <Modal
                open={legalitasModalOpen}
                show={legalitasModalOpen}
                onClose={() => setLegalitasModalOpen(false)}
                title={editingLegalitas ? 'Edit Dokumen SK Legalitas' : 'Unggah Dokumen SK Legalitas Baru (PDF)'}
                maxWidth="2xl"
            >
                {legalitasModalOpen && (
                    <form onSubmit={submitLegalitas} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                Judul Dokumen SK / Regulasi <span className="text-rose-500">*</span>
                            </label>
                            <input
                                type="text"
                                value={legalitasForm.data.judul}
                                onChange={(e) => legalitasForm.setData('judul', e.target.value)}
                                placeholder="Contoh: Surat Keputusan Rektor tentang Tata Kelola LLD UNPAM"
                                required
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                            />
                            {legalitasForm.errors.judul && <p className="mt-1 text-xs text-rose-500">{legalitasForm.errors.judul}</p>}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Nomor SK / Regulasi
                                </label>
                                <input
                                    type="text"
                                    value={legalitasForm.data.nomor}
                                    onChange={(e) => legalitasForm.setData('nomor', e.target.value)}
                                    placeholder="Contoh: Nomor 507/A/O/UNIVERSITAS PAMULANG/VIII/2017"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white font-mono"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Tanggal / Tahun Penetapan
                                </label>
                                <input
                                    type="text"
                                    value={legalitasForm.data.tanggal}
                                    onChange={(e) => legalitasForm.setData('tanggal', e.target.value)}
                                    placeholder="Contoh: Tahun 2024 atau 1 Agustus 2017"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="grid sm:grid-cols-3 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Penerbit SK
                                </label>
                                <input
                                    type="text"
                                    value={legalitasForm.data.penerbit}
                                    onChange={(e) => legalitasForm.setData('penerbit', e.target.value)}
                                    placeholder="Rektor Universitas Pamulang"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Kategori Dokumen
                                </label>
                                <input
                                    type="text"
                                    value={legalitasForm.data.kategori}
                                    onChange={(e) => legalitasForm.setData('kategori', e.target.value)}
                                    placeholder="SK Rektor LLD / Peraturan Rektor"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Badge Teks (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={legalitasForm.data.badge}
                                    onChange={(e) => legalitasForm.setData('badge', e.target.value)}
                                    placeholder="Terbaru & Berlaku"
                                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                Ringkasan Isi SK
                            </label>
                            <textarea
                                rows={3}
                                value={legalitasForm.data.ringkasan}
                                onChange={(e) => legalitasForm.setData('ringkasan', e.target.value)}
                                placeholder="Jelaskan ringkasan atau poin penting dari SK ini..."
                                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white leading-relaxed"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                Berkas Dokumen PDF {editingLegalitas ? '(Opsional jika tidak diganti)' : <span className="text-rose-500">*</span>}
                            </label>
                            <input
                                type="file"
                                accept=".pdf"
                                onChange={(e) => legalitasForm.setData('file', e.target.files?.[0])}
                                className="w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-semibold file:bg-blue-50 file:text-[#1976d2] hover:file:bg-blue-100 cursor-pointer"
                            />
                            <span className="text-[10px] text-slate-400 block mt-1">
                                Format wajib PDF (Ukuran maksimal 20 MB).
                            </span>
                            {legalitasForm.errors.file && <p className="mt-1 text-xs text-rose-500">{legalitasForm.errors.file}</p>}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Urutan Tampil
                                </label>
                                <input
                                    type="number"
                                    min={1}
                                    value={legalitasForm.data.urutan}
                                    onChange={(e) => legalitasForm.setData('urutan', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                                    Status Publikasi
                                </label>
                                <select
                                    value={legalitasForm.data.status}
                                    onChange={(e) => legalitasForm.setData('status', e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none transition focus:border-[#2196f3] dark:border-white/10 dark:bg-slate-950 dark:text-white"
                                >
                                    <option value="aktif">Aktif (Tampil di Website)</option>
                                    <option value="nonaktif">Nonaktif</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-white/10">
                            <button
                                type="button"
                                onClick={() => setLegalitasModalOpen(false)}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer dark:border-white/10 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={legalitasForm.processing}
                                className="rounded-xl bg-[#2196f3] hover:bg-[#1976d2] px-5 py-2 text-xs font-bold text-white shadow-md transition disabled:opacity-50 cursor-pointer"
                            >
                                {legalitasForm.processing ? 'Menyimpan...' : (editingLegalitas ? 'Simpan Perubahan' : 'Unggah Dokumen SK')}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>
        </AdminLayout>
    );
}
