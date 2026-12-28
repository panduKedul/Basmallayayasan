// @ts-check
import { defineConfig } from 'astro/config';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const induk = process.env.PUBLIC_MODUL === 'induk';

// Satu repositori, dua situs: mode induk (Basmalla Center) memuat beranda + jadwal; mode waris memuat modul waris.
// Halaman yang bukan milik mode itu dibuang dari hasil build.
const hanyaInduk = {
  name: 'pisah-situs',
  hooks: {
    'astro:build:done': ({ dir }) => {
      const buang = induk ? ['materi', 'kalkulator', 'data'] : ['jadwal', 'privasi', 'tentang', 'program', 'publikasi', 'ikut-terlibat', 'kontak'];
      for (const d of buang) rmSync(fileURLToPath(new URL(d, dir)), { recursive: true, force: true });
    },
  },
};

// Situs statis: tanpa server dan tanpa basis data, sehingga tidak ada masukan pengguna yang disimpan.
// Skrip dan gaya dipisah ke berkas luar agar Content-Security-Policy bisa ketat (tanpa 'unsafe-inline').
export default defineConfig({
  site: induk ? 'https://basmallacenter.netlify.app' : 'https://basmallawaris.netlify.app',
  integrations: [hanyaInduk],
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
