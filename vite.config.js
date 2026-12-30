import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.jsx',
            refresh: true,
        }),
        react(),
    ],
    build: {
        rollupOptions: {
            output: {
                manualChunks(id) {
                    if (!id.includes('node_modules')) return;
                    if (id.includes('lucide-react') || id.includes('react-icons')) return 'vendor-icons';
                    if (id.includes('sweetalert2') || id.includes('dompurify') || id.includes('libphonenumber-js')) return 'vendor-utils';
                    if (id.includes('react-dom') || id.includes('/react/') || id.includes('@inertiajs')) return 'vendor-framework';
                },
            },
        },
    },
    server: {
        host: '0.0.0.0',
        cors: true,
        hmr: {
            host: 'localhost',
        }
    }
});
