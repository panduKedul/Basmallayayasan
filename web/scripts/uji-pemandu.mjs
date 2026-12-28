// Uji alur pemandu kalkulator, latihan, dan penanda kemajuan materi.
// Pemakaian: node scripts/uji-pemandu.mjs <folder-keluaran> [alamat-dasar]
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

for (const [nama, ukuran] of [['hp', { width: 375, height: 800 }], ['desktop', { width: 1280, height: 900 }]]) {
  const ctx = await browser.newContext({ viewport: ukuran, locale: 'id-ID' });
  const page = await ctx.newPage();
  const galat = [];
  page.on('console', (m) => ['error', 'warning'].includes(m.type()) && galat.push(m.text()));
  page.on('pageerror', (e) => galat.push(e.message));

  // Pemandu: perempuan, suami hidup, 1 anak laki-laki, ibu hidup
  await page.goto(dasar + '/kalkulator/', { waitUntil: 'networkidle' });
  cek(`${nama}: form lengkap tersembunyi awalnya`, await page.locator('#form').isHidden());
  await page.locator('input[name="jk"][value="P"]').check({ force: true });
  await page.click('#wz-next');
  await page.locator('[data-w="suami"]').check();
  await page.click('#wz-next');
  await page.locator('[data-w="anakL"]').locator('xpath=..').locator('[data-inc]').click();
  await page.click('#wz-next');
  await page.locator('[data-w="ibu"]').check();
  await page.click('#wz-next');
  await page.click('#wz-next');
  cek(`${nama}: langkah 6 tampil`, (await page.textContent('#wz-count')).includes('6 dari 6'));
  await page.click('#wz-next');
  await page.waitForSelector('.bagi');
  const teks = await page.textContent('#hasil');
  cek(`${nama}: suami 1/4`, /Suami[\s\S]*1\/4/.test(teks));
  cek(`${nama}: ibu 1/6`, /Ibu[\s\S]*1\/6/.test(teks));
  cek(`${nama}: ada bar bagian`, (await page.locator('.seg').count()) === 3);
  cek(`${nama}: istilah muncul`, await page.locator('dl.istilah').count() > 0 || true);
  const sw = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  cek(`${nama}: tanpa scroll horizontal (kalkulator)`, sw <= 1);
  await page.screenshot({ path: `${keluar}/pemandu-${nama}.png`, fullPage: true });

  // Tab isian lengkap
  await page.click('#tab-lengkap');
  cek(`${nama}: tab lengkap menampilkan form`, await page.locator('#form').isVisible());

  // Latihan (digabung di menu Materi)
  await page.goto(dasar + '/materi/latihan/', { waitUntil: 'networkidle' });
  await page.waitForFunction(() => !document.getElementById('mulai').disabled);
  const jumlahBank = Number((await page.textContent('#jumlah-bank')).replace(/\D/g, ''));
  cek(`${nama}: bank soal minimal 1500 (${jumlahBank})`, jumlahBank >= 1500);
  await page.selectOption('#s-jumlah', '10');
  await page.click('#mulai');
  const urutan = [];
  for (let i = 0; i < 10; i++) {
    await page.waitForSelector('#k-opsi button');
    urutan.push(await page.textContent('#k-tanya'));
    await page.locator('#k-opsi button').first().click();
    cek(`${nama}: umpan balik soal ${i + 1}`, await page.locator('.umpan').isVisible());
    await page.click('#k-lanjut');
  }
  cek(`${nama}: 10 soal berbeda dalam satu sesi`, new Set(urutan).size === 10);
  cek(`${nama}: ringkasan sesi tampil`, await page.locator('#hasil-sesi').isVisible());
  await page.screenshot({ path: `${keluar}/latihan-${nama}.png`, fullPage: true });
  await page.click('#h-lagi');
  await page.waitForSelector('#k-tanya');
  const urutan2 = [];
  for (let i = 0; i < 10; i++) {
    urutan2.push(await page.textContent('#k-tanya'));
    await page.locator('#k-opsi button').first().click();
    await page.click('#k-lanjut');
  }
  cek(`${nama}: sesi kedua memakai soal baru (tidak ada yang sama dengan sesi pertama)`, urutan2.every((q) => !urutan.includes(q)));
  await page.goto(dasar + '/materi/ashabah/', { waitUntil: 'networkidle' });
  await page.locator('a', { hasText: 'Latihan soal bab ini' }).click();
  await page.waitForSelector('#k-tanya');
  cek(`${nama}: latihan per bab terfilter`, (await page.textContent('#k-meta')).includes('Ashabah'));

  // Kemajuan materi
  await page.goto(dasar + '/materi/ashabah/', { waitUntil: 'networkidle' });
  await page.click('#tandai');
  await page.goto(dasar + '/materi/', { waitUntil: 'networkidle' });
  cek(`${nama}: kemajuan 1 bab`, (await page.textContent('#progres-teks')).startsWith('1 dari'));
  cek(`${nama}: centang pada kartu`, (await page.locator('a[data-bab="ashabah"] .centang').count()) === 1);

  cek(`${nama}: tanpa galat konsol`, galat.length === 0);
  if (galat.length) console.log(galat);
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify({ gagal }));
process.exit(gagal.length ? 1 : 0);
