import { defineConfig } from 'vite';

export default defineConfig({
    base: './',
    publicDir: false,
    build: {
        cssMinify: false,
        outDir: 'dist',
        emptyOutDir: true,
    },
});
