import './bootstrap';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { createInertiaApp, router } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { confirmAction, showAlert } from './lib/confirm';

// Anti-Alert Bawaan Browser: Intercept semua window.alert & window.confirm ke Modal Custom
if (typeof window !== 'undefined') {
    window.confirm = (msg) => {
        confirmAction({ message: msg });
        return false;
    };
    window.alert = (msg) => {
        showAlert({ message: msg });
    };
}

// Code splitting: hanya memuat bundle halaman yang dibuka (tidak membundle semua 70+ halaman sekaligus)
const pages = import.meta.glob('./Pages/**/*.jsx');

// Pre-resolve halaman kritis (Login & Auth) di background idle time agar transisi 100% instan
if (typeof window !== 'undefined') {
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1000));
    idle(() => {
        pages['./Pages/Auth/Login.jsx']?.();
    });
}

// Nonaktifkan top loading bar bila visit diset showProgress: false (seperti Live Search)
router.on('start', (event) => {
    if (event.detail?.visit?.showProgress === false) {
        document.documentElement.classList.add('hide-nprogress');
    } else {
        document.documentElement.classList.remove('hide-nprogress');
    }
});

router.on('finish', () => {
    document.documentElement.classList.remove('hide-nprogress');
});

createInertiaApp({
    title: (title) => (title ? `${title} — LLD UNPAM` : 'LLD UNPAM'),
    defaults: {
        prefetch: {
            cacheFor: '60s',
            hoverDelay: 50,
        },
    },
    progress: {
        delay: 180,
        color: '#2563eb',
        showSpinner: false,
    },
    resolve: async (name) => {
        const loader = pages[`./Pages/${name}.jsx`];
        if (!loader) throw new Error(`Inertia page not found: ${name}`);
        return await loader();
    },
    setup({ el, App, props }) {
        createRoot(el).render(<App {...props} />);
    },
});
