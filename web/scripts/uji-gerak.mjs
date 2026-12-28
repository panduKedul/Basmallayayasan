// Uji beranda bergerak dan kalender jadwal interaktif.
// Pemakaian: node scripts/uji-gerak.mjs <folder-keluaran> [alamat-dasar]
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
  const ctx = await browser.newContext({ viewport: ukuran, locale: 'id-ID', timezoneId: 'Asia/Jakarta' });
  const page = await ctx.newPage();
  const galat = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && galat.push(m.text()));
  page.on('pageerror', (e) => galat.push(e.message));

  await page.goto(dasar + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(4800);
  cek(`${nama}: bismillah tergambar`, (await page.locator('.tulis-basmalah .tulis').evaluate((e) => getComputedStyle(e).fillOpacity)) === '1');
  cek(`${nama}: 6 lencana melayang`, (await page.locator('.melayang').count()) === 6);
  await page.screenshot({ path: `${keluar}/beranda-${nama}.png` });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(900);
  cek(`${nama}: bagian muncul saat gulir`, (await page.locator('main > section.reveal.masuk').count()) >= 2);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  cek(`${nama}: beranda tanpa scroll horizontal`, sw <= 1);

  await page.goto(dasar + '/jadwal/', { waitUntil: 'networkidle' });
  cek(`${nama}: kalender menampilkan 2 acara`, (await page.locator('.pil').count()) === 2);
  const pil = page.locator('.pil').first();
  if (nama === 'desktop') await pil.hover();
  else await pil.dispatchEvent('click');
  await page.waitForSelector('.kal-pop:not([hidden])');
  cek(`${nama}: popover muncul`, await page.locator('.kal-pop').isVisible());
  cek(`${nama}: tombol Ikut kajian`, (await page.locator('.kal-pop a', { hasText: 'Ikut kajian' }).count()) === 1);
  await page.screenshot({ path: `${keluar}/jadwal-${nama}.png` });
  if (nama === 'desktop') {
    await page.locator('.kal-pop').hover();
    await page.waitForTimeout(500);
    cek(`${nama}: popover bertahan saat kursor di dalamnya`, await page.locator('.kal-pop').isVisible());
  }
  await page.keyboard.press('Escape');
  cek(`${nama}: Esc menutup`, await page.locator('.kal-pop').isHidden());
  await page.locator('#kal-next').dispatchEvent('click');
  cek(`${nama}: bulan berikutnya`, (await page.textContent('#kal-judul')).includes('Februari'));
  const sw2 = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  cek(`${nama}: jadwal tanpa scroll horizontal`, sw2 <= 1);

  cek(`${nama}: tanpa galat konsol`, galat.length === 0);
  if (galat.length) console.log(galat);
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify({ gagal }));
process.exit(gagal.length ? 1 : 0);
