// Membuat public/og.png (1200x630) untuk pratinjau tautan di WhatsApp, Facebook, dan lain-lain.
// Memakai bentuk vektor di src/data/vektor.json (tanpa font), jadi hasilnya sama di semua mesin.
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const v = JSON.parse(readFileSync(new URL('../src/data/vektor.json', import.meta.url), 'utf8'));
const lebar = (b) => b[2] - b[0];
const skala = (b, w) => w / lebar(b);

const bas = v.basmalah, nama1 = v.basmalla, nama2 = v.center;
const sB = skala(bas.bounds, 640);
const sN = skala(nama1.bounds, 520);

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f2ea"/><stop offset="1" stop-color="#fbf3d5"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <g transform="translate(900 315)" fill="none" stroke="#2f6b4f" stroke-opacity="0.35" stroke-width="3">
    <rect x="-150" y="-150" width="300" height="300"/><rect x="-150" y="-150" width="300" height="300" transform="rotate(45)"/>
    <circle r="150"/><circle r="92"/><circle r="34"/>
  </g>
  <circle cx="1010" cy="170" r="34" fill="#e9c766"/>
  <g transform="translate(80 150) scale(${sB}) translate(${-bas.bounds[0]} ${-bas.bounds[1]})" fill="#2f6b4f"><path d="${bas.d}"/></g>
  <g transform="translate(80 330) scale(${sN}) translate(${-nama1.bounds[0]} ${-nama1.bounds[1]})" fill="#1f2a24"><path d="${nama1.d}"/></g>
  <g transform="translate(80 470) scale(${sN}) translate(${-nama2.bounds[0]} ${-nama2.bounds[1]})" fill="#2f6b4f"><path d="${nama2.d}"/></g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(fileURLToPath(new URL('../public/og.png', import.meta.url)));
console.log('public/og.png dibuat');
