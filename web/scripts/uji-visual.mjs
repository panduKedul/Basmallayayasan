// Uji visual dan perilaku dasar memakai Chrome yang sudah terpasang (tanpa mengunduh browser).
// Pemakaian: node scripts/uji-visual.mjs <folder-keluaran> [alamat-dasar]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const keluar = process.argv[2];
const dasar = process.argv[3] ?? 'http://127.0.0.1:4321';
if (!keluar) throw new Error('Folder keluaran wajib diisi');
mkdirSync(keluar, { recursive: true });

const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const laporan = [];
const mode = process.env.UJI_MODUL ?? 'waris'; // waris | induk (sesuai PUBLIC_MODUL saat build)
const halamanWaris = [
  ['beranda', '/'],
  ['materi', '/materi/'],
  ['bab-ashabah', '/materi/ashabah/'],
  ['bab-furudh', '/materi/bagian-pasti-furudh/'],
  ['kalkulator', '/kalkulator/'],
  ['latihan', '/materi/latihan/'],
];
const halaman = mode === 'induk' ? [['beranda', '/'], ['jadwal', '/jadwal/'], ['tentang', '/tentang/'], ['program', '/program/'], ['publikasi', '/publikasi/'], ['ikut-terlibat', '/ikut-terlibat/'], ['kontak', '/kontak/']] : halamanWaris;
const layar = [
  ['hp', { width: 375, height: 800 }],
  ['desktop', { width: 1280, height: 900 }],
];

for (const tema of ['light', 'dark']) {
  for (const [namaLayar, ukuran] of layar) {
    const ctx = await browser.newContext({ viewport: ukuran, colorScheme: tema, locale: 'id-ID', timezoneId: 'Asia/Jakarta' });
    for (const [nama, path] of halaman) {
      const page = await ctx.newPage();
      const masalah = [];
      page.on('console', (m) => {
        if (['error', 'warning'].includes(m.type())) masalah.push(`${m.type()}: ${m.text()}`);
      });
      page.on('pageerror', (e) => masalah.push(`pageerror: ${e.message}`));
      page.on('requestfailed', (r) => masalah.push(`requestfailed: ${r.url()}`));
      await page.goto(dasar + path, { waitUntil: 'networkidle' });
      const lebar = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
      if (lebar.sw > lebar.cw + 1) masalah.push(`scroll horizontal: scrollWidth ${lebar.sw} > ${lebar.cw}`);
      await page.screenshot({ path: `${keluar}/${nama}-${namaLayar}-${tema}.png`, fullPage: true });
      laporan.push({ halaman: nama, layar: namaLayar, tema, masalah });
      await page.close();
    }
    await ctx.close();
  }
}

if (mode === 'induk') {
  await browser.close();
  const bermasalahInduk = laporan.filter((l) => l.masalah && l.masalah.length);
  console.log(JSON.stringify({ total: laporan.length, bermasalah: bermasalahInduk }, null, 1));
  process.exit(bermasalahInduk.length ? 1 : 0);
}

// Uji kalkulator
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'id-ID' });
const page = await ctx.newPage();
const err = [];
page.on('console', (m) => m.type() === 'error' && err.push(m.text()));
page.on('pageerror', (e) => err.push(e.message));
await page.goto(dasar + '/kalkulator/', { waitUntil: 'networkidle' });
await page.click('#tab-lengkap');
await page.click('[data-contoh="akdariyah"]');
await page.waitForSelector('#hasil .bagi');
const teks = await page.textContent('#hasil');
laporan.push({ uji: 'akdariyah', ok: /8\/27/.test(teks) && /4\/27/.test(teks) && /Akdariyah/.test(teks) });
await page.screenshot({ path: `${keluar}/kalkulator-akdariyah.png`, fullPage: true });

await page.fill('#h-suami', '1');
await page.fill('#h-istri', '1');
await page.click('button[type=submit]');
await page.waitForSelector('.alert-error');
laporan.push({ uji: 'suami+istri ditolak', ok: true });

// Masukan jahat tidak boleh dieksekusi sebagai HTML
await page.fill('#h-suami', '0');
await page.fill('#h-istri', '0');
await page.evaluate(() => {
  document.getElementById('harta').value = '<img src=x onerror=window.__xss=1>';
});
await page.click('button[type=submit]');
await page.waitForTimeout(300);
laporan.push({
  uji: 'xss harta',
  ok: (await page.evaluate(() => window.__xss)) === undefined && (await page.locator('#hasil img').count()) === 0,
});

// Tema
await page.goto(dasar + '/', { waitUntil: 'networkidle' });
await page.click('#tema');
const tema1 = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
await page.reload({ waitUntil: 'networkidle' });
const tema2 = await page.evaluate(() => document.documentElement.getAttribute('data-tema'));
laporan.push({ uji: 'tema tersimpan', ok: tema1 !== null && tema1 === tema2, nilai: tema1 });
laporan.push({ uji: 'galat kalkulator', ok: err.length === 0, err });

await browser.close();
const bermasalah = laporan.filter((l) => (l.masalah && l.masalah.length) || l.ok === false);
console.log(JSON.stringify({ total: laporan.length, bermasalah }, null, 1));
