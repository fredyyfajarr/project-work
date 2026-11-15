import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: ['resources/css/app.css', 'resources/js/app.jsx'],
            refresh: true,
        }),
        tailwindcss(),
        react(),
    ],
    build: {
        rollupOptions: {
            output: {
                manualChunks: {
                    vendor: ['react', 'react-dom', '@inertiajs/react', 'axios'],
                },
            },
        },
    },
    server: {
        host: '127.0.0.1',
        port: 5173,
        hmr: {
            host: '127.0.0.1',
        },
        warmup: {
            clientFiles: [
                './resources/js/app.jsx',
                './resources/js/Layouts/AdminLayout.jsx',
                './resources/js/Layouts/PublicLayout.jsx',
                './resources/js/Layouts/AuthLayout.jsx',
                './resources/js/Pages/Auth/Login.jsx',
                './resources/js/Components/DataTable.jsx',
            ],
        },
        watch: {
            ignored: ['**/storage/framework/views/**'],
        },
    },
});
