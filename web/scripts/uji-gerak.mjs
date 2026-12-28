// Uji beranda bergerak dan kalender jadwal interaktif.
// Pemakaian: UJI_MODUL=waris|induk node scripts/uji-gerak.mjs <folder-keluaran> [alamat-dasar]
// (sesuaikan dengan PUBLIC_MODUL saat build: waris = modul waris, induk = Basmalla Center)
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const keluar = process.argv[2];
const dasar = process.argv[3] ?? 'http://localhost:4321';
const mode = process.env.UJI_MODUL ?? 'waris';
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
  const lebarOk = async (label) => cek(`${nama}: ${label} tanpa scroll horizontal`, (await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 1);

  await page.goto(dasar + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(4800);
  cek(`${nama}: bismillah tergambar`, (await page.locator('.tulis-basmalah .tulis').evaluate((e) => getComputedStyle(e).fillOpacity)) === '1');
  await page.screenshot({ path: `${keluar}/beranda-${mode}-${nama}.png` });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(900);
  cek(`${nama}: bagian muncul saat gulir`, (await page.locator('main > section.reveal.masuk').count()) >= 2);
  await lebarOk('beranda');

  if (mode === 'waris') {
    cek(`${nama}: 6 lencana melayang`, (await page.locator('.melayang').count()) === 6);
    const brand = await page.locator('header a.brand').getAttribute('href');
    cek(`${nama}: logo menuju domain utama`, brand.startsWith('https://') && !brand.includes('basmallawaris'));
    cek(`${nama}: menu Jadwal disembunyikan di situs modul`, (await page.locator('.menu-utama a', { hasText: 'Jadwal' }).count()) === 0);
    cek(`${nama}: kalender ringkas satu bulan di beranda`, (await page.locator('.kal-ringkas').count()) === 1 && (await page.locator('#kal-next').count()) === 0);
    cek(`${nama}: tombol menuju kalender lengkap`, ((await page.locator('.kal-ringkas a', { hasText: 'Kalender lengkap' }).getAttribute('href')) ?? '').endsWith('/jadwal/'));
    const pilW = page.locator('.kal-ringkas .pil').first();
    await pilW.scrollIntoViewIfNeeded();
    if (nama === 'desktop') await pilW.hover();
    else await pilW.dispatchEvent('click');
    await page.waitForSelector('.kal-pop:not([hidden])');
    const det = await page.locator('.kal-pop a', { hasText: 'Detail' }).getAttribute('href');
    cek(`${nama}: Detail menuju Basmalla Center`, det.startsWith('https://') && det.includes('/jadwal/#a-'));
    await page.screenshot({ path: `${keluar}/waris-kalender-${nama}.png` });
  } else {
    cek(`${nama}: menu Modul disembunyikan`, (await page.locator('.menu-utama a', { hasText: /^Modul$/ }).count()) === 0);
    cek(`${nama}: kartu modul tampil`, (await page.locator('#modul .card').count()) === 2);
    cek(`${nama}: kajian terdekat di beranda induk`, (await page.locator('#daftar-acara .event').count()) >= 1);

    await page.goto(dasar + '/jadwal/', { waitUntil: 'networkidle' });
    cek(`${nama}: kalender menampilkan 2 acara`, (await page.locator('.pil').count()) === 2);
    cek(`${nama}: libur nasional Januari 2027 ditandai`, (await page.locator('.kal-sel.libur').count()) === 2);
    if (nama === 'desktop') cek(`${nama}: nama libur terlihat`, (await page.locator('.lib-nama').first().textContent()).includes('Tahun Baru'));
    const pil = page.locator('.pil').first();
    if (nama === 'desktop') await pil.hover();
    else await pil.dispatchEvent('click');
    await page.waitForSelector('.kal-pop:not([hidden])');
    cek(`${nama}: popover muncul`, await page.locator('.kal-pop').isVisible());
    cek(`${nama}: tombol Daftar mengarah ke formulir acara`, ((await page.locator('.kal-pop a', { hasText: 'Daftar' }).getAttribute('href')) ?? '').endsWith('/jadwal/daftar/contoh-kajian-dasar/'));
    cek(`${nama}: banner bawaan di popover`, (await page.locator('.kal-pop .pop-banner').count()) === 1);
    await page.locator('.kal-pop summary').dispatchEvent('click');
    cek(`${nama}: menu kalender tanpa unduh .ics`, (await page.locator('.kal-pop .tambah-menu a', { hasText: '.ics' }).count()) === 0 && (await page.locator('.kal-pop .tambah-menu a').count()) === 3);
    const google = await page.locator('.kal-pop a', { hasText: 'Google Calendar' }).getAttribute('href');
    cek(`${nama}: tautan Google Calendar terisi (17 Jan 2027 09.00 WIB = 02.00 UTC)`, google.startsWith('https://calendar.google.com/calendar/render?action=TEMPLATE') && google.includes('dates=20270117T020000Z%2F20270117T040000Z'));
    const apple = await page.locator('.kal-pop a', { hasText: 'Apple Calendar' }).getAttribute('href');
    cek(`${nama}: tautan Apple Calendar webcal`, apple.startsWith('webcal://') && apple.endsWith('contoh-kajian-dasar.ics'));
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
    cek(`${nama}: Imlek 2027 ditandai libur dan cuti`, (await page.locator('.kal-sel.libur, .kal-sel.cuti').count()) === 2);
    await lebarOk('jadwal');

    const ics = await (await ctx.request.get(dasar + '/jadwal/semua.ics')).text();
    cek(`${nama}: langganan semua.ics memuat 2 acara`, (ics.match(/BEGIN:VEVENT/g) ?? []).length === 2 && ics.includes('DTSTART:20270117T020000Z'));
  }

  cek(`${nama}: tanpa galat konsol`, galat.length === 0);
  if (galat.length) console.log(galat);
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify({ gagal }));
process.exit(gagal.length ? 1 : 0);
