// Uji SEO statis atas hasil build (web/dist). Jalankan setelah `npm run build`:  npm run seo
// Memeriksa tiap halaman: title, description, canonical, satu h1, lang, Open Graph, Twitter Card, JSON-LD, alt gambar,
// tautan internal tidak patah, judul/deskripsi unik, serta sitemap dan robots.txt.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join, relative } from 'node:path';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const temuan = [];
const salah = (hal, pesan) => temuan.push({ hal, pesan });

function semuaHtml(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) return semuaHtml(p);
    return n.endsWith('.html') ? [p] : [];
  });
}

const halaman = semuaHtml(dist).filter((p) => !p.endsWith('404.html'));
const judul = new Map();
const deskripsi = new Map();
const ambil = (html, re) => html.match(re)?.[1];

for (const file of halaman) {
  const html = readFileSync(file, 'utf8');
  const url = '/' + relative(dist, file).replace(/\\/g, '/').replace(/index\.html$/, '');
  const noindex = /<meta name="robots" content="noindex/.test(html);

  const title = ambil(html, /<title>([^<]*)<\/title>/);
  if (!title) salah(url, 'tanpa <title>');
  else {
    if (!noindex && (title.length < 15 || title.length > 65)) salah(url, `panjang title ${title.length} (ideal 15 sampai 65): "${title}"`);
    if (!noindex) judul.set(title, [...(judul.get(title) ?? []), url]);
  }

  const desc = ambil(html, /<meta name="description" content="([^"]*)"/);
  if (!desc) salah(url, 'tanpa meta description');
  else {
    if (!noindex && (desc.length < 50 || desc.length > 170)) salah(url, `panjang description ${desc.length} (ideal 50 sampai 170)`);
    if (!noindex) deskripsi.set(desc, [...(deskripsi.get(desc) ?? []), url]);
  }

  const kanonik = ambil(html, /<link rel="canonical" href="([^"]*)"/);
  if (!kanonik) salah(url, 'tanpa canonical');
  else if (!kanonik.startsWith('https://') || !kanonik.endsWith(url)) salah(url, `canonical tidak cocok: ${kanonik}`);

  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) salah(url, `jumlah h1 = ${h1} (harus 1)`);
  if (!/<html lang="id"/.test(html)) salah(url, 'html lang bukan id');
  if (!/<meta name="viewport"/.test(html)) salah(url, 'tanpa viewport');
  for (const p of ['og:title', 'og:description', 'og:image', 'og:url', 'og:type']) {
    if (!html.includes(`property="${p}"`)) salah(url, `tanpa ${p}`);
  }
  if (!html.includes('name="twitter:card"')) salah(url, 'tanpa twitter:card');

  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (ld.length === 0) salah(url, 'tanpa JSON-LD');
  for (const m of ld) {
    try {
      JSON.parse(m[1]);
    } catch {
      salah(url, 'JSON-LD tidak valid');
    }
  }

  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(img[0])) salah(url, `gambar tanpa alt: ${img[0].slice(0, 80)}`);
  }

  // Tautan internal tidak boleh patah
  for (const m of html.matchAll(/<a\b[^>]*\bhref="(\/[^"#?]*)/g)) {
    const h = m[1];
    if (h.startsWith('//')) continue;
    const cand = [join(dist, h), join(dist, h, 'index.html'), join(dist, h.replace(/\/$/, '') + '.html')];
    if (!cand.some((c) => existsSync(c) && (statSync(c).isFile() || existsSync(join(c, 'index.html'))))) salah(url, `tautan internal patah: ${h}`);
  }
}

for (const [t, l] of judul) if (l.length > 1) salah(l.join(', '), `title kembar: "${t}"`);
for (const [d, l] of deskripsi) if (l.length > 1) salah(l.join(', '), `description kembar: "${d.slice(0, 60)}..."`);

// robots.txt dan sitemap.xml
const robots = existsSync(join(dist, 'robots.txt')) ? readFileSync(join(dist, 'robots.txt'), 'utf8') : '';
if (!/Sitemap: https:\/\/.+\/sitemap\.xml/.test(robots)) salah('/robots.txt', 'tanpa baris Sitemap');
const sitemap = existsSync(join(dist, 'sitemap.xml')) ? readFileSync(join(dist, 'sitemap.xml'), 'utf8') : '';
if (!sitemap) salah('/sitemap.xml', 'tidak ada');
for (const m of sitemap.matchAll(/<loc>https:\/\/[^/]+([^<]*)<\/loc>/g)) {
  const p = m[1];
  if (!existsSync(join(dist, p, 'index.html'))) salah('/sitemap.xml', `memuat halaman yang tidak ada: ${p}`);
}
if (!existsSync(join(dist, 'og.png'))) salah('/og.png', 'tidak ada');

console.log(`${halaman.length} halaman diperiksa.`);
if (temuan.length) {
  for (const t of temuan) console.log(`GAGAL ${t.hal}: ${t.pesan}`);
  console.log(`${temuan.length} temuan.`);
  process.exit(1);
}
console.log('Semua pemeriksaan SEO lolos.');
