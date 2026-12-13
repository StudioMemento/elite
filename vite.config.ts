import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwind from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig(({ mode }) => {
  // Link previews need absolute URLs: set VITE_SITE_URL in .env.local before go-live.
  const site = (loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL ?? '').replace(/\/+$/, '');
  return {
    plugins: [react(), tailwind(), { name: 'site-url', transformIndexHtml: (html: string) => html.replaceAll('__SITE_URL__', site) }],
    resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
    build: { rollupOptions: { output: { manualChunks: { motion: ["framer-motion"], react:["react","react-dom"] } }, input: { home: 'index.html', carta: 'carta/index.html' } } }
  };
});
