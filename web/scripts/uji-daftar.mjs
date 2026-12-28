// Uji formulir pendaftaran acara (build mode induk). Pengiriman ke Netlify dipalsukan lewat intersepsi permintaan.
// Pemakaian: node scripts/uji-daftar.mjs <folder-keluaran> [alamat-dasar]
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

  // Halaman jadwal: tanpa label "Contoh", tanpa unduh .ics, ada tombol Daftar
  await page.goto(dasar + '/jadwal/', { waitUntil: 'networkidle' });
  const teksJadwal = await page.textContent('main');
  cek(`${nama}: label "Contoh, ganti dengan jadwal resmi" tidak ada`, !teksJadwal.includes('ganti dengan jadwal resmi'));
  cek(`${nama}: tidak ada "Unduh .ics"`, !/Unduh\s*(berkas)?\s*\.ics/i.test(teksJadwal));
  cek(`${nama}: tiap acara punya tombol Daftar`, (await page.locator('.event a', { hasText: /^Daftar$/ }).count()) === 2);
  cek(`${nama}: badge Gratis dan berbayar`, (await page.locator('.event .badge-gratis').count()) === 1 && (await page.locator('.event .badge-bayar').count()) === 1);

  // Acara gratis: tanpa kolom bukti
  await page.goto(dasar + '/jadwal/daftar/contoh-kajian-dasar/', { waitUntil: 'networkidle' });
  cek(`${nama}: acara gratis tanpa kolom bukti pembayaran`, (await page.locator('#f-bukti').count()) === 0);
  cek(`${nama}: nama formulir per acara`, (await page.locator('form[data-netlify="true"]').getAttribute('name')) === 'daftar-contoh-kajian-dasar');

  // Acara berbayar
  await page.goto(dasar + '/jadwal/daftar/contoh-seminar-keluarga/', { waitUntil: 'networkidle' });
  cek(`${nama}: acara berbayar punya kolom bukti pembayaran`, (await page.locator('#f-bukti').count()) === 1);
  await page.click('#kirim');
  cek(`${nama}: validasi menolak formulir kosong`, (await page.locator('.galat:not(:empty)').count()) >= 5);

  let isiKiriman = '';
  await page.route('**/', async (route) => {
    if (route.request().method() === 'POST') {
      isiKiriman = route.request().postData() ?? '';
      await route.fulfill({ status: 200, body: 'ok' });
    } else await route.continue();
  });
  await page.fill('#f-nama', 'Siti Aisyah');
  await page.fill('#f-email', 'siti@example.com');
  await page.fill('#f-wa', '081234567890');
  await page.fill('#f-kota', 'Jakarta');
  await page.selectOption('#f-status', 'Mahasiswa');
  await page.check('input[name="setuju"]');
  await page.screenshot({ path: `${keluar}/daftar-${nama}.png`, fullPage: true });
  await page.click('#kirim');
  await page.waitForSelector('#sukses:not([hidden])');
  cek(`${nama}: pesan sukses tampil`, (await page.textContent('#sukses-nama')) === 'Siti Aisyah');
  cek(`${nama}: kiriman memuat form-name per acara`, isiKiriman.includes('daftar-contoh-seminar-keluarga') && isiKiriman.includes('Siti Aisyah') && isiKiriman.includes('name="whatsapp"'));
  const lebar = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  cek(`${nama}: tanpa scroll horizontal`, lebar <= 1);

  // Kegagalan jaringan: pesan galat, tombol aktif lagi
  await page.goto(dasar + '/jadwal/daftar/contoh-kajian-dasar/', { waitUntil: 'networkidle' });
  await page.route('**/', (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, body: 'x' }) : route.continue()));
  await page.fill('#f-nama', 'Budi Santoso');
  await page.fill('#f-email', 'budi@example.com');
  await page.fill('#f-wa', '+6281234567890');
  await page.fill('#f-kota', 'Bandung');
  await page.selectOption('#f-status', 'Karyawan');
  await page.check('input[name="setuju"]');
  await page.click('#kirim');
  await page.waitForSelector('#galat-umum:not([hidden])');
  cek(`${nama}: galat server ditampilkan dan bisa dicoba lagi`, await page.locator('#kirim').isEnabled());

  cek(`${nama}: tanpa galat konsol tak terduga`, galat.filter((g) => !g.includes('500')).length === 0);
  if (galat.length) console.log(galat);
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify({ gagal }));
process.exit(gagal.length ? 1 : 0);
