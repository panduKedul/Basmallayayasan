// Uji pengalaman membaca bab: mode fokus, per bagian, bar kemajuan, cek pemahaman.
// Pemakaian: node scripts/uji-baca.mjs <folder-keluaran> [alamat-dasar]   (build mode waris)
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const keluar = process.argv[2];
const dasar = process.argv[3] ?? 'http://localhost:4321';
mkdirSync(keluar, { recursive: true });
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const gagal = [];
const cek = (nama, ok) => {
  if (!ok) gagal.push(nama);
  console.log(ok ? 'OK  ' : 'GAGAL', nama);
};

for (const [nama, ukuran] of [['desktop', { width: 1280, height: 900 }], ['hp', { width: 375, height: 800 }]]) {
  const ctx = await browser.newContext({ viewport: ukuran, locale: 'id-ID' });
  const page = await ctx.newPage();
  const galat = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && galat.push(m.text()));
  page.on('pageerror', (e) => galat.push(e.message));
  const url = dasar + '/materi/hijab-penghalang-bagian/';

  await page.goto(url, { waitUntil: 'networkidle' });
  cek(`${nama}: bilah baca dan ringkasan tampil`, (await page.locator('#baca-bar').isVisible()) && (await page.locator('.intisari').isVisible()));
  const chip = await page.locator('#isi-bab button').count();
  cek(`${nama}: daftar isi bab (${chip} bagian)`, chip >= 3);
  cek(`${nama}: judul bagian bernomor`, (await page.locator('.prose .bagian').count()) >= 3);

  // bar kemajuan saat menggulir
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await page.waitForTimeout(300);
  const lebar = await page.locator('#baca-isi').evaluate((e) => parseFloat(e.style.width));
  cek(`${nama}: bar kemajuan bergerak saat gulir (${lebar.toFixed(0)}%)`, lebar > 10 && lebar < 100);
  await page.evaluate(() => window.scrollTo(0, 0));

  // mode per bagian
  await page.click('#b-bagian');
  cek(`${nama}: hanya satu bagian tampil`, (await page.locator('.prose .bagian:not([hidden])').count()) === 1);
  cek(`${nama}: navigasi bagian tampil`, await page.locator('#bagian-nav').isVisible());
  cek(`${nama}: tombol Sebelumnya nonaktif di awal`, await page.locator('#bn-prev').isDisabled());
  await page.screenshot({ path: `${keluar}/baca-bagian-${nama}.png` });
  const total = await page.locator('#bn-titik button').count();
  for (let i = 0; i < total - 1; i++) await page.locator('#bn-next').click();
  cek(`${nama}: langkah terakhir menampilkan cek pemahaman`, await page.locator('#cek').isVisible());
  cek(`${nama}: tombol Berikutnya hilang di akhir`, await page.locator('#bn-next').isHidden());
  await page.waitForSelector('#cek-isi button');
  for (let i = 0; i < 3; i++) {
    await page.locator('#cek-isi .opsi button').first().click();
    await page.locator('#cek-isi > button').click();
  }
  cek(`${nama}: skor cek pemahaman tampil`, (await page.locator('#cek-isi').textContent()).includes('Skor:'));
  await page.screenshot({ path: `${keluar}/baca-cek-${nama}.png` });

  // pilihan cara baca bertahan setelah muat ulang
  await page.reload({ waitUntil: 'networkidle' });
  cek(`${nama}: mode per bagian diingat`, (await page.locator('#b-bagian').getAttribute('aria-pressed')) === 'true');
  await page.click('#b-gulir');
  cek(`${nama}: kembali ke gulir menampilkan semua bagian`, (await page.locator('.prose .bagian[hidden]').count()) === 0);

  // mode fokus
  await page.click('#b-fokus');
  cek(`${nama}: mode fokus menyembunyikan header dan footer`, (await page.locator('.site-header').isHidden()) && (await page.locator('.site-footer').isHidden()));
  await page.screenshot({ path: `${keluar}/baca-fokus-${nama}.png` });
  await page.keyboard.press('Escape');
  cek(`${nama}: Esc keluar dari mode fokus`, await page.locator('.site-header').isVisible());

  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  cek(`${nama}: tanpa scroll horizontal`, sw <= 1);
  cek(`${nama}: tanpa galat konsol`, galat.length === 0);
  if (galat.length) console.log(galat);
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify({ gagal }));
process.exit(gagal.length ? 1 : 0);
