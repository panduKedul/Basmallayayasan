// Uji navbar: submenu desktop, hamburger layar penuh di HP, halaman lembaga, dan formulir umum.
// Pemakaian: node scripts/uji-menu.mjs <folder-keluaran> [alamat-dasar]   (build mode induk)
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

// ---- desktop ----
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'id-ID' });
  const page = await ctx.newPage();
  const galat = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && galat.push(m.text()));
  page.on('pageerror', (e) => galat.push(e.message));
  await page.goto(dasar + '/', { waitUntil: 'networkidle' });
  cek('desktop: hamburger tersembunyi', await page.locator('#burger').isHidden());
  const grup = await page.locator('.menu-utama > ul > li').allTextContents();
  cek(`desktop: menu utama lengkap (${grup.length} grup)`, grup.length === 5);
  cek('desktop: tombol ajakan Daftar Kajian', (await page.locator('.cta-btn').textContent()).includes('Daftar Kajian'));
  cek('desktop: menu donasi dan Masuk belum tampil (sakelar mati)', (await page.locator('header a', { hasText: /^Donasi|Masuk ke akun/ }).count()) === 0);
  await page.locator('.menu-utama li.ada-anak').first().hover();
  await page.waitForTimeout(350);
  cek('desktop: submenu Tentang Kami muncul saat hover', await page.locator('.menu-utama li.ada-anak').first().locator('.sub').isVisible());
  await page.screenshot({ path: `${keluar}/menu-desktop.png` });
  await page.mouse.move(600, 700);
  await page.waitForTimeout(350);
  cek('desktop: submenu menutup saat kursor pergi', await page.locator('.menu-utama li.ada-anak').first().locator('.sub').isHidden());
  await page.locator('.menu-utama li.ada-anak .buka-sub').first().focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  cek('desktop: submenu bisa dibuka dengan papan ketik', await page.locator('.menu-utama li.ada-anak').first().locator('.sub').isVisible());
  await page.keyboard.press('Escape');
  await page.mouse.move(600, 700);
  await page.waitForTimeout(300);
  cek('desktop: Esc menutup submenu', await page.locator('.menu-utama li.ada-anak').first().locator('.sub').isHidden());

  for (const [path, h1] of [['/tentang/', 'Belajar fiqih'], ['/program/', 'Cara belajar'], ['/publikasi/', 'Berita dan artikel'], ['/ikut-terlibat/', 'Ada banyak cara'], ['/kontak/', 'Ada pertanyaan']]) {
    const r = await page.goto(dasar + path, { waitUntil: 'networkidle' });
    cek(`desktop: ${path} terbuka dan berjudul`, r.status() === 200 && (await page.locator('h1').first().textContent()).includes(h1));
  }

  // formulir umum (pengiriman dipalsukan)
  await page.goto(dasar + '/kontak/', { waitUntil: 'networkidle' });
  let isi = '';
  await page.route('**/', async (route) => {
    if (route.request().method() === 'POST') {
      isi = route.request().postData() ?? '';
      await route.fulfill({ status: 200, body: 'ok' });
    } else await route.continue();
  });
  await page.click('form[name="kontak"] button[type="submit"]');
  cek('desktop: formulir kontak menolak isian kosong', (await page.locator('form[name="kontak"] .galat:not(:empty)').count()) >= 4);
  await page.fill('#c-nama', 'Rina');
  await page.fill('#c-email', 'rina@example.com');
  await page.selectOption('#c-topik', 'Kerja sama');
  await page.fill('#c-pesan', 'Halo, ingin bertanya.');
  await page.check('form[name="kontak"] input[name="setuju"]');
  await page.click('form[name="kontak"] button[type="submit"]');
  await page.waitForSelector('form[name="kontak"] .sukses:not([hidden])');
  cek('desktop: formulir kontak terkirim dengan nama formulir benar', isi.includes('name="form-name"') && isi.includes('kontak') && isi.includes('Rina'));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  cek('desktop: tanpa scroll horizontal', sw <= 1);
  cek('desktop: tanpa galat konsol', galat.length === 0);
  if (galat.length) console.log(galat);
  await ctx.close();
}

// ---- HP ----
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, locale: 'id-ID' });
  const page = await ctx.newPage();
  const galat = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && galat.push(m.text()));
  page.on('pageerror', (e) => galat.push(e.message));
  await page.goto(dasar + '/', { waitUntil: 'networkidle' });
  cek('hp: menu desktop tersembunyi, hamburger tampil', (await page.locator('.menu-utama').isHidden()) && (await page.locator('#burger').isVisible()));
  await page.click('#burger');
  await page.waitForSelector('#menu-penuh.terbuka');
  cek('hp: menu layar penuh terbuka', await page.locator('#menu-penuh').isVisible());
  cek('hp: halaman di belakang tidak bisa digulir', (await page.evaluate(() => getComputedStyle(document.documentElement).overflow)) === 'hidden');
  cek('hp: fokus pindah ke tombol Tutup', (await page.evaluate(() => document.activeElement?.id)) === 'mp-tutup');
  await page.locator('#menu-penuh summary', { hasText: 'Tentang Kami' }).click();
  cek('hp: grup bisa dibuka (akordeon)', await page.locator('#menu-penuh a', { hasText: 'Visi dan misi' }).isVisible());
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${keluar}/menu-hp.png` });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  cek('hp: Esc menutup menu', await page.locator('#menu-penuh').isHidden());
  await page.click('#burger');
  await page.waitForSelector('#menu-penuh.terbuka');
  await page.locator('#menu-penuh a', { hasText: 'Hubungi Kami' }).click();
  await page.waitForURL('**/kontak/');
  cek('hp: memilih tautan membuka halaman dan menutup menu', (await page.locator('#menu-penuh').isHidden()) && !(await page.evaluate(() => document.documentElement.classList.contains('menu-terbuka'))));
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  cek('hp: tanpa scroll horizontal', sw <= 1);
  cek('hp: tanpa galat konsol', galat.length === 0);
  if (galat.length) console.log(galat);
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify({ gagal }));
process.exit(gagal.length ? 1 : 0);
