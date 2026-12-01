import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

import { devHeaders, previewHeaders } from './security-headers.ts';

// Giữ cookie same-origin: mọi /api đi qua proxy tới FastAPI.
const proxy = { '/api': { target: 'http://127.0.0.1:8000', changeOrigin: false } };

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { port: 5173, headers: devHeaders, proxy },
  preview: { port: 4173, headers: previewHeaders, proxy },
  build: {
    target: 'es2022',
    sourcemap: false,
    assetsInlineLimit: 0, // không nhúng data: URI => CSP font-src/img-src chặt
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
