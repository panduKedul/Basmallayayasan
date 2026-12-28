// @ts-check
import { defineConfig } from 'astro/config';

// Situs statis: tanpa server dan tanpa basis data, sehingga tidak ada masukan pengguna yang disimpan.
// Skrip dan gaya dipisah ke berkas luar agar Content-Security-Policy bisa ketat (tanpa 'unsafe-inline').
export default defineConfig({
  site: 'https://yayasanbasmalla.netlify.app',
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
