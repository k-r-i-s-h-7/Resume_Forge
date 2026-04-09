import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    build: {
        outDir: 'dist',
        sourcemap: false, // No source maps in production
        chunkSizeWarningLimit: 600, // Warn if any chunk exceeds 600KB
        rollupOptions: {
            output: {
                // Split heavy vendor libraries into separate cacheable chunks
                manualChunks: {
                    // React core — changes rarely, cached aggressively
                    'vendor-react': ['react', 'react-dom', 'react-router-dom'],
                    // Supabase — large SDK, isolated
                    'vendor-supabase': ['@supabase/supabase-js'],
                    // Animation — framer-motion is large, isolate it
                    'vendor-motion': ['framer-motion'],
                    // Charts — recharts + dependencies
                    'vendor-charts': ['recharts'],
                    // Radix UI — all primitives together
                    'vendor-radix': [
                        '@radix-ui/react-accordion', '@radix-ui/react-alert-dialog',
                        '@radix-ui/react-avatar', '@radix-ui/react-checkbox',
                        '@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu',
                        '@radix-ui/react-label', '@radix-ui/react-popover',
                        '@radix-ui/react-progress', '@radix-ui/react-select',
                        '@radix-ui/react-separator', '@radix-ui/react-slider',
                        '@radix-ui/react-slot', '@radix-ui/react-switch',
                        '@radix-ui/react-tabs', '@radix-ui/react-tooltip',
                    ],
                    // UI utilities
                    'vendor-ui': ['clsx', 'tailwind-merge', 'class-variance-authority', 'lucide-react'],
                },
            },
        },
    },
});
