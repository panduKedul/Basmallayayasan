// @ts-check
import { defineConfig } from 'astro/config';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const induk = process.env.PUBLIC_MODUL === 'induk';

// Mode induk: hanya beranda yang diterbitkan. Halaman modul dibuang dari hasil build (modul hidup di situsnya sendiri).
const hanyaInduk = {
  name: 'hanya-induk',
  hooks: {
    'astro:build:done': ({ dir }) => {
      if (!induk) return;
      for (const d of ['materi', 'jadwal', 'kalkulator', 'latihan']) rmSync(fileURLToPath(new URL(d, dir)), { recursive: true, force: true });
    },
  },
};

// Situs statis: tanpa server dan tanpa basis data, sehingga tidak ada masukan pengguna yang disimpan.
// Skrip dan gaya dipisah ke berkas luar agar Content-Security-Policy bisa ketat (tanpa 'unsafe-inline').
export default defineConfig({
  site: induk ? 'https://yayasanbasmalla.netlify.app' : 'https://basmallawaris.netlify.app',
  integrations: [hanyaInduk],
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
