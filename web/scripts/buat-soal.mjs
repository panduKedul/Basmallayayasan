// Membuat bank soal latihan: public/data/soal.json
// Jawaban soal hitungan DIHASILKAN oleh mesin waris yang sama dengan kalkulator (diuji 38 kasus), bukan diketik tangan,
// jadi benar menurut aturan kalkulator. Soal konsep ditulis tangan dari materi dan wajib ditinjau ustadz.
// Pemakaian: npm run soal   (hasilnya tetap karena memakai benih acak tetap)
import { createServer } from 'vite';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const akar = fileURLToPath(new URL('..', import.meta.url));
const vite = await createServer({ root: akar, logLevel: 'silent', server: { middlewareMode: true }, appType: 'custom' });
const { hitungWaris, HEIR_KEYS } = await vite.ssrLoadModule('/src/lib/waris/engine.ts');
const { istilah } = await vite.ssrLoadModule('/src/data/istilah.ts');

// ---------- utilitas ----------
let benih = 20261228;
const acak = () => {
  benih |= 0;
  benih = (benih + 0x6d2b79f5) | 0;
  let t = Math.imul(benih ^ (benih >>> 15), 1 | benih);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pilih = (a) => a[Math.floor(acak() * a.length)];
const kocok = (a) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
const peluang = (p) => acak() < p;
const rp = (n) => 'Rp' + Number(n).toLocaleString('id-ID');

const NAMA = {
  suami: 'suami', istri: 'istri', anakL: 'anak laki-laki', anakP: 'anak perempuan',
  cucuL: 'cucu laki-laki (dari anak laki-laki)', cucuP: 'cucu perempuan (dari anak laki-laki)',
  cucuLdariP: 'cucu laki-laki (dari anak perempuan)', cucuPdariP: 'cucu perempuan (dari anak perempuan)',
  ayah: 'ayah', ibu: 'ibu', kakek: 'kakek (ayah dari ayah)', nenekIbu: 'nenek (ibu dari ibu)', nenekAyah: 'nenek (ibu dari ayah)',
  saudaraL: 'saudara laki-laki kandung', saudaraP: 'saudari kandung', seayahL: 'saudara laki-laki seayah', seayahP: 'saudari seayah',
  seibuL: 'saudara laki-laki seibu', seibuP: 'saudari seibu', keponakanL: 'keponakan laki-laki (anak saudara kandung)',
  keponakanSeayahL: 'keponakan laki-laki (anak saudara seayah)', pamanKandung: 'paman kandung', pamanSeayah: 'paman seayah',
  sepupuKandung: 'sepupu laki-laki (anak paman kandung)', sepupuSeayah: 'sepupu laki-laki (anak paman seayah)',
};
const fakta = (ahli) =>
  Object.entries(ahli)
    .filter(([, n]) => n > 0)
    .map(([k, n]) => (n > 1 ? `${n} ${NAMA[k]}` : `1 ${NAMA[k]}`))
    .join(', ');
const adaDi = (ahli, ...ks) => ks.some((k) => (ahli[k] ?? 0) > 0);

const ATURAN = { 'syafii-klasik': "Syafi'i klasik", 'syafii-khi': "Syafi'i dengan KHI" };
const hit = (ahli, aturan = 'syafii-klasik', extra = {}) => {
  const r = hitungWaris({ harta: 1_200_000_000, hutang: 0, biayaJenazah: 0, wasiat: 0, persenHartaBersama: 0, aturan, ahli, ...extra });
  return r.ok ? r : null;
};

const bank = [];
const terlihat = new Set();
const bagiSemua = new Set(); // semua pecahan yang pernah muncul, untuk pengecoh
const tambah = (k, bab, t, tanya, opsi, jelas) => {
  const kunci = tanya + '|' + opsi[0];
  if (terlihat.has(kunci)) return false;
  if (new Set(opsi).size !== opsi.length) return false;
  terlihat.add(kunci);
  bank.push([k, bab, t, tanya, opsi, jelas]);
  return true;
};

const nilaiFrac = (s) => {
  const [a, b] = s.split('/');
  return b ? Number(a) / Number(b) : Number(a);
};

// ---------- kasus acak ----------
function kasusAcak() {
  const a = {};
  const wanita = peluang(0.5);
  if (peluang(0.55)) a[wanita ? 'suami' : 'istri'] = wanita ? 1 : 1 + (peluang(0.15) ? 1 : 0);
  const anak = peluang(0.5);
  if (anak) {
    if (peluang(0.6)) a.anakL = 1 + (peluang(0.35) ? 1 : 0);
    if (!a.anakL || peluang(0.6)) a.anakP = 1 + (peluang(0.35) ? 1 : 0);
  } else if (peluang(0.12)) {
    a.cucuL = 1;
    if (peluang(0.5)) a.cucuP = 1;
  }
  if (peluang(0.5)) a.ibu = 1;
  if (peluang(0.35)) a.ayah = 1;
  if (!a.ayah && !adaDi(a, 'anakL', 'cucuL') && peluang(0.12)) a.kakek = 1;
  if (!a.ibu && peluang(0.1)) a[pilih(['nenekIbu', 'nenekAyah'])] = 1;
  if (!anak && !a.ayah) {
    if (peluang(0.45)) a.saudaraL = 1 + (peluang(0.4) ? 1 : 0);
    if (peluang(0.45)) a.saudaraP = 1 + (peluang(0.4) ? 1 : 0);
    if (peluang(0.2)) a[pilih(['seayahL', 'seayahP'])] = 1;
    if (peluang(0.2)) a[pilih(['seibuL', 'seibuP'])] = 1 + (peluang(0.4) ? 1 : 0);
  }
  if (!anak && !a.ayah && !a.kakek && !adaDi(a, 'saudaraL', 'saudaraP', 'seayahL', 'seayahP') && peluang(0.12)) a[pilih(['keponakanL', 'pamanKandung', 'sepupuKandung'])] = 1;
  if (a.suami && a.istri) delete a.istri;
  return a;
}

function babDari(r, ahli, aturan) {
  const kasus = r.kasus.join(' ');
  if (/KHI|pengganti/.test(kasus) || aturan === 'syafii-khi') return 'waris-di-indonesia-khi';
  if (/Gharrawain|Akdariyah|Musyarrakah/.test(kasus)) return 'gharrawain-musyarrakah-akdariyah';
  if (/Kakek bersama/.test(kasus)) return 'kakek-bersama-saudara';
  if (/'Aul|Radd/.test(kasus)) return 'aul-dan-radd';
  if (r.blocked.length) return 'hijab-penghalang-bagian';
  if (adaDi(ahli, 'keponakanL', 'pamanKandung', 'sepupuKandung')) return 'ashabah';
  if (r.rows.some((x) => /shabah/.test(x.basis))) return 'ashabah';
  return 'bagian-pasti-furudh';
}
const tingkatDari = (r, ahli) => {
  const jenis = Object.keys(ahli).length;
  if (r.kasus.length) return 3;
  return jenis <= 2 ? 1 : jenis <= 3 ? 2 : 3;
};
const namaKelompok = (row) => (row.count > 1 ? `seluruh ${NAMA[row.key] ?? row.label} (${row.count} orang)` : (NAMA[row.key] ?? row.label));

const UMUM = ['1/2', '1/3', '1/4', '1/6', '1/8', '1/12', '1/24', '2/3', '3/4', '3/8', '5/6', '7/8', '1/9', '2/9', '4/9', '1/5', '5/12', '7/12', '1/18'];
function pengecohFrac(benar, jumlah = 3, dekat = []) {
  // Bila jawaban berupa pecahan lazim, pengecoh juga pecahan lazim (plus bagian lain pada kasus yang sama).
  const sumber = UMUM.includes(benar) ? new Set([...UMUM, ...dekat]) : new Set([...bagiSemua, ...UMUM]);
  const v = nilaiFrac(benar);
  const kandidat = [...sumber].filter((x) => x !== benar).sort((x, y) => Math.abs(nilaiFrac(x) - v) - Math.abs(nilaiFrac(y) - v));
  return kocok(kandidat.slice(0, 8)).slice(0, jumlah);
}

// ---------- kumpulkan kasus ----------
const kasusList = [];
const kunciKasus = new Set();
for (let i = 0; i < 9000 && kasusList.length < 1500; i++) {
  const ahli = kasusAcak();
  if (Object.keys(ahli).length < 2) continue;
  const aturan = peluang(0.28) ? 'syafii-khi' : 'syafii-klasik';
  const kk = JSON.stringify(ahli) + aturan;
  if (kunciKasus.has(kk)) continue;
  const r = hit(ahli, aturan);
  if (!r) continue;
  kunciKasus.add(kk);
  kasusList.push({ ahli, aturan, r });
  for (const row of r.rows) bagiSemua.add(row.share.toString());
}
for (const s of ['1/2', '1/3', '1/4', '1/6', '1/8', '1/12', '1/24', '2/3', '3/4', '3/8', '5/6', '7/8', '1/9', '2/9', '4/9', '1/5', '5/12', '7/12', '1/18']) bagiSemua.add(s);

// ---------- A. bagian ahli waris ----------
let nA = 0;
for (const { ahli, aturan, r } of kasusList) {
  const baris = r.rows.filter((x) => x.key !== 'baitulmal');
  if (!baris.length) continue;
  const target = pilih(baris);
  const benar = target.share.toString();
  const opsi = [benar, ...pengecohFrac(benar, 3, baris.map((x) => x.share.toString()))];
  if (opsi.length < 4) continue;
  const bab = babDari(r, ahli, aturan);
  const jelas = `${namaKelompok(target)}: ${target.basis}. Bagian ${benar}.` + (r.kasus.length ? ` Kasus: ${r.kasus.join(', ')}.` : '');
  if (tambah('bagian', bab, tingkatDari(r, ahli), `Seseorang wafat meninggalkan: ${fakta(ahli)}. Menurut ${ATURAN[aturan]}, berapa bagian ${namaKelompok(target)} dari seluruh harta warisan?`, opsi, jelas)) nA++;
}

// ---------- B. nominal rupiah ----------
const gcdB = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
const lcmB = (a, b) => (a / gcdB(a, b)) * b;
let nB = 0;
for (const { ahli, aturan, r } of kasusList) {
  if (nB > 520) break;
  const baris = r.rows.filter((x) => x.key !== 'baitulmal');
  if (!baris.length) continue;
  let kpk = 1;
  for (const x of r.rows) kpk = lcmB(kpk, Number(x.share.d) * x.count);
  const langkah = lcmB(kpk, 1_000_000);
  if (langkah > 4_000_000_000) continue;
  const ks = [];
  for (let k = Math.ceil(300_000_000 / langkah); k * langkah <= 6_000_000_000 && ks.length < 12; k++) ks.push(k);
  if (!ks.length) continue;
  const harta = langkah * pilih(ks);
  const rr = hit(ahli, aturan, { harta });
  if (!rr) continue;
  const target = pilih(rr.rows.filter((x) => x.key !== 'baitulmal'));
  const perOrang = target.count > 1 && peluang(0.5);
  const benarN = perOrang ? target.amountPerPerson : target.amount;
  const benarS = rp(benarN);
  const kandidat = new Set();
  for (const s of bagiSemua) {
    const [a, b] = s.split('/').map(Number);
    const v = b ? (harta * a) / b : harta;
    const x = perOrang ? v / target.count : v;
    if (Number.isInteger(x) && x > 0 && rp(x) !== benarS) kandidat.add(x);
  }
  const dekat = [...kandidat].sort((p, q) => Math.abs(p - Number(benarN)) - Math.abs(q - Number(benarN))).slice(0, 8);
  const opsi = [benarS, ...kocok(dekat).slice(0, 3).map(rp)];
  if (opsi.length < 4) continue;
  const bab = babDari(rr, ahli, aturan);
  const tanya = `Harta warisan ${rp(harta)} (sudah bersih dari hutang dan biaya). Ahli waris yang masih hidup: ${fakta(ahli)}. Menurut ${ATURAN[aturan]}, berapa rupiah yang diterima ${perOrang ? `masing-masing ${NAMA[target.key] ?? target.label}` : namaKelompok(target)}?`;
  const jelas = `Bagian ${namaKelompok(target)} = ${target.share.toString()} x ${rp(harta)} = ${rp(target.amount)}` + (perOrang ? `, dibagi ${target.count} orang = ${rp(target.amountPerPerson)} per orang.` : '.');
  if (tambah('nominal', bab, Math.max(2, tingkatDari(rr, ahli)), tanya, opsi, jelas)) nB++;
}

// ---------- C. terhalang atau tidak ----------
let nC = 0;
const OPSI_YA = 'Ya, mendapat bagian';
const OPSI_TIDAK = 'Tidak, terhalang (mahjub)';
for (const { ahli, aturan, r } of kasusList) {
  if (nC > 330) break;
  const dapat = r.rows.filter((x) => x.key !== 'baitulmal').map((x) => x.key);
  const halang = r.blocked.map((b) => b.key);
  const daftar = [];
  for (const k of halang) daftar.push([k, false]);
  for (const k of dapat) daftar.push([k, true]);
  if (!halang.length) continue;
  const [k, dapatBagian] = pilih(r.blocked.length && peluang(0.55) ? daftar.filter((d) => !d[1]) : daftar);
  const alasan = r.blocked.find((b) => b.key === k)?.reason ?? '';
  const row = r.rows.find((x) => x.key === k);
  const opsi = dapatBagian ? [OPSI_YA, OPSI_TIDAK] : [OPSI_TIDAK, OPSI_YA];
  const jelas = dapatBagian ? `${NAMA[k]} tetap mendapat bagian ${row?.share.toString()} (${row?.basis}).` : `${NAMA[k]}: ${alasan}.`;
  if (tambah('hijab', 'hijab-penghalang-bagian', Math.max(2, tingkatDari(r, ahli)), `Seseorang wafat meninggalkan: ${fakta(ahli)}. Menurut ${ATURAN[aturan]}, apakah ${NAMA[k]} mendapat bagian?`, opsi, jelas)) nC++;
}

// ---------- D. nama kasus khusus ----------
let nD = 0;
const NAMA_KASUS = ['Gharrawain', "'Aul", 'Radd', 'Akdariyah', 'Musyarrakah (Himariyah)', 'Kakek bersama saudara', 'Tidak ada kasus khusus'];
for (const { ahli, aturan, r } of kasusList) {
  if (nD > 140) break;
  const nama = r.kasus.find((k) => NAMA_KASUS.some((n) => k.startsWith(n.split(' ')[0].replace('(', ''))));
  let benar = nama ? NAMA_KASUS.find((n) => nama.startsWith(n.split(' ')[0])) : r.kasus.length === 0 ? 'Tidak ada kasus khusus' : null;
  if (!benar) continue;
  const lain = kocok(NAMA_KASUS.filter((n) => n !== benar)).slice(0, 3);
  const jelas = benar === 'Tidak ada kasus khusus' ? 'Bagian pasti dan ashabah dibagi dengan cara biasa, tanpa kasus khusus.' : `Kasus ini dikenal sebagai ${benar}. ${r.steps.find((s) => s.toLowerCase().includes(benar.split(' ')[0].toLowerCase().replace("'", ''))) ?? r.steps[0] ?? ''}`;
  if (tambah('kasus', benar === "'Aul" || benar === 'Radd' ? 'aul-dan-radd' : benar.startsWith('Kakek') ? 'kakek-bersama-saudara' : benar.startsWith('Tidak') ? 'bagian-pasti-furudh' : 'gharrawain-musyarrakah-akdariyah', 3, `Ahli waris yang masih hidup: ${fakta(ahli)}. Menurut ${ATURAN[aturan]}, kasus ini termasuk...`, [benar, ...lain], jelas)) nD++;
}

// ---------- E. selisih klasik dan KHI ----------
let nE = 0;
for (const { ahli, r } of kasusList.filter((k) => k.aturan === 'syafii-klasik')) {
  if (nE > 170) break;
  const k2 = hit(ahli, 'syafii-khi');
  if (!k2) continue;
  const beda = r.rows.filter((x) => x.key !== 'baitulmal').filter((x) => k2.rows.find((y) => y.key === x.key)?.share.toString() !== x.share.toString());
  if (!beda.length) continue;
  const row = pilih(beda);
  const khi = k2.rows.find((y) => y.key === row.key);
  const klasik = row.share.toString();
  const benar = khi.share.toString();
  bagiSemua.add(benar);
  const opsi = [benar, klasik, ...pengecohFrac(benar, 4).filter((x) => x !== klasik)].slice(0, 4);
  if (opsi.length < 4) continue;
  const jelas = `Menurut ${ATURAN['syafii-khi']}, ${namaKelompok(khi)} mendapat ${benar}. Menurut Syafi'i klasik ${klasik}.`;
  if (tambah('khi', 'waris-di-indonesia-khi', 3, `Seseorang wafat meninggalkan: ${fakta(ahli)}. Menurut aturan Syafi'i dengan KHI (Pasal 177, 185, 193), berapa bagian ${namaKelompok(row)}?`, opsi, jelas)) nE++;
}
// ahli waris pengganti (Pasal 185)
for (let i = 0; i < 80; i++) {
  const a = { [pilih(['anakL', 'anakP'])]: 1 };
  const garisL = peluang(0.5);
  if (garisL) { a.cucuL = 1 + (peluang(0.5) ? 1 : 0); if (peluang(0.5)) a.cucuP = 1; } else { a.cucuLdariP = 1; if (peluang(0.5)) a.cucuPdariP = 1; }
  if (peluang(0.4)) a[peluang(0.5) ? 'suami' : 'istri'] = 1;
  if (a.suami && a.istri) delete a.istri;
  const r = hit(a, 'syafii-khi');
  const r0 = hit(a, 'syafii-klasik');
  if (!r || !r0) continue;
  const row = pilih(r.rows.filter((x) => ['cucuL', 'cucuP', 'cucuLdariP', 'cucuPdariP'].includes(x.key)));
  if (!row) continue;
  const benar = row.share.toString();
  bagiSemua.add(benar);
  const opsi = [benar, ...pengecohFrac(benar)];
  if (opsi.length < 4) continue;
  tambah('khi', 'waris-di-indonesia-khi', 3, `Seseorang wafat meninggalkan: ${fakta(a)}. Menurut KHI Pasal 185 (ahli waris pengganti), berapa bagian ${namaKelompok(row)}?`, opsi, `${namaKelompok(row)} menggantikan orang tuanya yang wafat lebih dulu dan mendapat ${benar}. ${row.basis}.`);
}

// ---------- F. aturan dasar (tabel) dengan variasi konteks ----------
const SPEC = [
  ['suami', 'pewaris tidak meninggalkan keturunan', { suami: 1, ayah: 1 }],
  ['suami', 'pewaris meninggalkan anak', { suami: 1, anakL: 1 }],
  ['istri', 'pewaris tidak meninggalkan keturunan', { istri: 1, ayah: 1 }],
  ['istri', 'pewaris meninggalkan anak', { istri: 1, anakL: 1 }],
  ['ibu', 'pewaris meninggalkan anak', { ibu: 1, anakL: 1 }],
  ['ibu', 'pewaris meninggalkan dua saudara atau lebih', { ibu: 1, ayah: 1, saudaraL: 2 }],
  ['ibu', 'pewaris tidak punya anak dan hanya satu saudara', { ibu: 1, ayah: 1, saudaraL: 1 }],
  ['ibu', 'pewaris tidak punya anak maupun saudara', { ibu: 1, ayah: 1 }],
  ['ayah', 'pewaris meninggalkan anak laki-laki', { ayah: 1, anakL: 1 }],
  ['anakP', 'hanya satu anak perempuan dan tanpa anak laki-laki', { anakP: 1, ibu: 1 }],
  ['anakP', 'dua anak perempuan atau lebih tanpa anak laki-laki', { anakP: 2, ibu: 1 }],
  ['cucuP', 'bersama satu anak perempuan dan tanpa anak laki-laki', { cucuP: 1, anakP: 1, ayah: 1 }],
  ['cucuP', 'satu cucu perempuan (dari anak laki-laki), tanpa anak', { cucuP: 1, ibu: 1 }],
  ['saudaraP', 'satu saudari kandung, tanpa anak, ayah, dan saudara laki-laki', { saudaraP: 1, ibu: 1 }],
  ['saudaraP', 'dua saudari kandung atau lebih, tanpa anak dan ayah', { saudaraP: 2, ibu: 1 }],
  ['seibuL', 'satu saudara seibu', { seibuL: 1, saudaraL: 1 }],
  ['seibuL', 'dua saudara seibu atau lebih (dibagi sama rata)', { seibuL: 2, ibu: 1 }],
  ['seibuP', 'satu saudari seibu', { seibuP: 1, saudaraL: 1 }],
  ['nenekIbu', 'seorang nenek tanpa ibu', { nenekIbu: 1, anakL: 1 }],
  ['nenekAyah', 'seorang nenek dari pihak ayah, tanpa ayah dan ibu', { nenekAyah: 1, anakL: 1 }],
  ['seayahP', 'satu saudari seayah, tanpa saudara kandung dan anak', { seayahP: 1, ibu: 1 }],
  ['seayahP', 'bersama satu saudari kandung (penyempurna 2/3)', { seayahP: 1, saudaraP: 1, ibu: 1 }],
];
const PENAMBAH = ['istri', 'suami', 'ibu', 'ayah', 'nenekIbu', 'seibuL', 'seibuP', 'saudaraL', 'saudaraP', 'anakL', 'anakP', 'kakek'];
let nF = 0, nF2 = 0;
for (const [kunci, kondisi, dasar] of SPEC) {
  const r0 = hit(dasar);
  const awal = r0?.rows.find((x) => x.key === kunci);
  if (!awal) continue;
  const benar = awal.share.toString();
  bagiSemua.add(benar);
  // varian konteks: tambahkan ahli waris lain selama bagian target tidak berubah
  const varian = [dasar];
  for (let i = 0; i < 90 && varian.length < 14; i++) {
    const a = { ...dasar };
    const t = pilih(PENAMBAH);
    if (a[t] || t === kunci) continue;
    a[t] = 1;
    if (a.suami && a.istri) continue;
    const r = hit(a);
    if (r && r.rows.find((x) => x.key === kunci)?.share.toString() === benar && !varian.some((v) => JSON.stringify(v) === JSON.stringify(a))) varian.push(a);
  }
  for (const a of varian) {
    const opsi = [benar, ...pengecohFrac(benar)];
    if (opsi.length < 4) continue;
    const dg = a === dasar ? '' : ` Ahli waris lain yang hidup: ${fakta(Object.fromEntries(Object.entries(a).filter(([k]) => !(k in dasar))))}.`;
    const bab = ['saudaraP', 'seibuL', 'seibuP', 'seayahP', 'nenekIbu', 'nenekAyah'].includes(kunci) || ['ayah', 'ibu', 'suami', 'istri', 'anakP', 'cucuP'].includes(kunci) ? 'bagian-pasti-furudh' : 'bagian-pasti-furudh';
    if (tambah('aturan', bab, 1, `Menurut mazhab Syafi'i, berapa bagian pasti ${NAMA[kunci]} bila ${kondisi}?${dg}`, opsi, `Ketentuan dasar: ${NAMA[kunci]} mendapat ${benar} bila ${kondisi}.`)) nF++;
  }
  // benar atau salah
  const salah = pengecohFrac(benar, 3);
  const BS = ['Benar', 'Salah'];
  if (tambah('benarsalah', 'bagian-pasti-furudh', 1, `Benar atau salah: ${NAMA[kunci]} mendapat ${benar} bila ${kondisi}.`, BS, `Benar. ${NAMA[kunci]} mendapat ${benar} bila ${kondisi}.`)) nF2++;
  for (const s of salah) {
    if (tambah('benarsalah', 'bagian-pasti-furudh', 1, `Benar atau salah: ${NAMA[kunci]} mendapat ${s} bila ${kondisi}.`, [BS[1], BS[0]], `Salah. Bagian yang benar adalah ${benar}.`)) nF2++;
  }
}

// ---------- G. harta bersih untuk dibagi ----------
let nG = 0;
for (let i = 0; i < 2500 && nG < 260; i++) {
  const harta = pilih([600, 720, 900, 1000, 1200, 1500, 1800, 2400, 3000, 3600, 4000, 4500, 6000]) * 1_000_000;
  const hutang = pilih([0, 0, 20, 50, 80, 100, 150, 200, 300]) * 1_000_000;
  const biaya = pilih([0, 5, 10, 15, 20, 25, 30]) * 1_000_000;
  const wasiat = pilih([0, 0, 50, 100, 150, 200, 300, 500, 800]) * 1_000_000;
  const adaPasangan = peluang(0.4);
  const persen = adaPasangan && peluang(0.6) ? 50 : 0;
  const ahli = { anakL: 1, ...(adaPasangan ? { istri: 1 } : {}) };
  const r = hit(ahli, 'syafii-klasik', { harta, hutang, biayaJenazah: biaya, wasiat, persenHartaBersama: persen });
  if (!r) continue;
  const b = r.breakdown;
  const benar = Number(b.warisan);
  const salah = new Set();
  const hk = Number(b.hakPasangan);
  const sisa1 = harta - hk - biaya - hutang; // tanpa batas wasiat
  salah.add(sisa1 - wasiat); // wasiat tidak dibatasi 1/3
  salah.add(harta - hk - hutang - wasiat); // lupa biaya jenazah
  salah.add(harta - biaya - hutang - Number(b.wasiatDipakai)); // lupa hak pasangan
  salah.add(harta - hk - biaya - Number(b.wasiatDipakai)); // lupa hutang
  salah.add(harta - hk - biaya - hutang); // lupa wasiat
  salah.add(Math.round(benar * 0.9));
  const s = [...salah].filter((x) => x > 0 && x !== benar);
  if (s.length < 3) continue;
  const opsi = [rp(benar), ...kocok(s).slice(0, 3).map(rp)];
  const uraian = [`Harta ${rp(harta)}`, persen ? `pasangan berhak ${persen}% harta bersama` : null, biaya ? `biaya jenazah ${rp(biaya)}` : null, hutang ? `hutang ${rp(hutang)}` : null, wasiat ? `wasiat ${rp(wasiat)}` : null].filter(Boolean).join(', ');
  const jelas = `Urutan: hak pasangan atas harta bersama${persen ? ` (${rp(hk)})` : ''}, biaya jenazah, hutang, wasiat (maksimal 1/3 dari sisa; dipakai ${rp(b.wasiatDipakai)}), baru dibagi. Harta yang dibagi ${rp(benar)}.`;
  if (tambah('harta', 'hak-atas-harta-sebelum-dibagi', wasiat > 0 ? 3 : 2, `${uraian}.${wasiat ? ' Wasiat untuk bukan ahli waris.' : ''} Ahli waris: ${fakta(ahli)}. Berapa harta yang dibagikan sebagai warisan?`, opsi, jelas)) nG++;
}

// ---------- H. istilah dan konsep (ditulis tangan) ----------
let nH = 0;
for (const i of istilah) {
  const lain = kocok(istilah.filter((x) => x !== i)).slice(0, 3);
  if (tambah('istilah', 'daftar-ahli-waris', 1, `Apa arti istilah "${i.nama}"?`, [i.arti, ...lain.map((x) => x.arti)], `${i.nama}: ${i.arti}`)) nH++;
  if (tambah('istilah', 'daftar-ahli-waris', 1, `Istilah apa yang cocok untuk penjelasan ini: ${i.arti}`, [i.nama, ...lain.map((x) => x.nama)], `Jawaban: ${i.nama}.`)) nH++;
}
const KONSEP = [
  ['rukun-syarat-dan-sebab', 'Berikut ini yang termasuk tiga rukun waris adalah...', ['Pewaris, ahli waris, dan harta warisan', 'Pewaris, saksi, dan wasiat', 'Ahli waris, hakim, dan hutang', 'Harta, hutang, dan wasiat'], 'Rukun waris: pewaris (yang meninggal), ahli waris, dan harta warisan.'],
  ['rukun-syarat-dan-sebab', 'Syarat mewarisi yang benar adalah...', ['Ahli waris masih hidup saat pewaris wafat dan tidak ada penghalang', 'Ahli waris tinggal serumah dengan pewaris', 'Ahli waris sudah menikah', 'Ahli waris berusia dewasa'], 'Syarat: matinya pewaris, hidupnya ahli waris saat itu, dan tidak adanya penghalang waris.'],
  ['rukun-syarat-dan-sebab', 'Berikut ini yang bukan sebab seseorang mewarisi adalah...', ['Tinggal serumah', 'Hubungan nasab (kekerabatan)', 'Pernikahan yang sah', "Wala' (memerdekakan budak)"], "Sebab mewarisi: nasab, pernikahan yang sah, dan wala'. Tinggal serumah bukan sebab."],
  ['rukun-syarat-dan-sebab', 'Hubungan pernikahan sebagai sebab waris berlaku antara...', ['Suami dan istri dalam pernikahan yang sah', 'Sepasang kekasih', 'Atasan dan bawahan', 'Tetangga'], 'Pernikahan yang sah menjadikan suami dan istri saling mewarisi.'],
  ['penghalang-waris', 'Manakah yang termasuk penghalang waris?', ['Membunuh pewaris', 'Tinggal jauh dari pewaris', 'Miskin', 'Belum menikah'], 'Penghalang waris: pembunuhan terhadap pewaris, perbedaan agama, dan perbudakan.'],
  ['penghalang-waris', 'Perbedaan agama antara pewaris dan ahli waris menurut jumhur ulama...', ['Menghalangi hak waris', 'Tidak berpengaruh', 'Menambah bagian', 'Hanya berpengaruh pada anak'], 'Perbedaan agama termasuk penghalang waris.'],
  ['penghalang-waris', 'Ahli waris yang membunuh pewaris secara tidak hak pada umumnya...', ['Terhalang dari warisan pewaris itu', 'Mendapat bagian lebih besar', 'Mendapat setengah bagian', 'Tetap mendapat bagian penuh'], 'Pembunuhan adalah penghalang waris.'],
  ['penghalang-waris', 'Berikut ini yang bukan penghalang waris adalah...', ['Kemiskinan', 'Perbedaan agama', 'Pembunuhan', 'Perbudakan'], 'Kemiskinan bukan penghalang waris.'],
  ['hak-atas-harta-sebelum-dibagi', 'Urutan hak atas harta pewaris sebelum dibagi sebagai warisan adalah...', ['Biaya perawatan jenazah, hutang, wasiat, lalu pembagian waris', 'Wasiat, hutang, biaya jenazah, waris', 'Waris, hutang, wasiat', 'Hutang, waris, biaya jenazah, wasiat'], 'Urutan: biaya perawatan jenazah, pelunasan hutang, wasiat (maksimal 1/3), lalu waris.'],
  ['hak-atas-harta-sebelum-dibagi', 'Batas maksimal wasiat kepada bukan ahli waris adalah...', ['1/3 dari harta setelah biaya dan hutang', '1/2 dari harta', 'Seluruh harta', '1/4 dari harta'], 'Wasiat dibatasi paling banyak 1/3; kelebihannya perlu persetujuan ahli waris.'],
  ['hak-atas-harta-sebelum-dibagi', 'Wasiat untuk ahli waris pada dasarnya...', ['Tidak berlaku kecuali disetujui ahli waris lain', 'Selalu sah', 'Wajib dilaksanakan', 'Boleh melebihi 1/3 tanpa syarat'], 'Wasiat untuk ahli waris perlu persetujuan ahli waris lainnya.'],
  ['hak-atas-harta-sebelum-dibagi', 'Hutang pewaris dibayar dari...', ['Harta pewaris sebelum dibagi', 'Bagian anak saja', 'Hanya dari bagian istri', 'Tidak perlu dibayar'], 'Hutang dilunasi dari harta pewaris sebelum pembagian waris.'],
  ['pengertian-dan-dalil', 'Ayat yang memuat bagian anak dan orang tua dalam waris adalah...', ['QS An-Nisa ayat 11', 'QS Al-Baqarah ayat 1', 'QS Al-Ikhlas', 'QS Yasin ayat 1'], 'QS An-Nisa ayat 11 memuat bagian anak dan orang tua.'],
  ['pengertian-dan-dalil', 'Ayat yang memuat bagian suami dan istri adalah...', ['QS An-Nisa ayat 12', 'QS Al-Fatihah', 'QS Al-Kautsar', 'QS Al-Ikhlas'], 'QS An-Nisa ayat 12 memuat bagian suami dan istri serta saudara seibu.'],
  ['pengertian-dan-dalil', 'Ayat penutup surat An-Nisa (ayat 176) membahas...', ['Kalalah, yaitu waris saudara kandung dan seayah', 'Hukum shalat', 'Hukum puasa', 'Kisah para nabi'], 'QS An-Nisa ayat 176 membahas kalalah.'],
  ['pengertian-dan-dalil', 'Ilmu yang membahas pembagian harta waris disebut...', ['Faraidh', 'Fiqih muamalah', 'Ushul fiqih', 'Tasawuf'], 'Ilmu faraidh adalah ilmu pembagian warisan.'],
  ['daftar-ahli-waris', 'Berikut ini yang termasuk ashabul furudh adalah...', ['Ahli waris yang bagiannya telah ditentukan Al-Qur\'an', 'Ahli waris yang menerima seluruh sisa', 'Kerabat jauh tanpa bagian', 'Orang yang menerima wasiat'], 'Ashabul furudh adalah ahli waris dengan bagian pasti.'],
  ['daftar-ahli-waris', 'Bagian pasti yang disebut dalam Al-Qur\'an berjumlah enam, yaitu...', ['1/2, 1/4, 1/8, 2/3, 1/3, dan 1/6', '1/2, 1/3, 1/5, 1/7, 1/9, 1/10', '1/2, 1/4, 1/5, 2/5, 1/3, 1/6', '1/2, 3/4, 1/8, 2/3, 1/5, 1/6'], 'Enam bagian pasti: 1/2, 1/4, 1/8, 2/3, 1/3, 1/6.'],
  ['daftar-ahli-waris', 'Anak laki-laki dalam waris pada dasarnya berkedudukan sebagai...', ['Ashabah (penerima sisa)', 'Pemilik bagian 1/6 saja', 'Terhalang oleh ayah', 'Penerima wasiat'], 'Anak laki-laki adalah ashabah bin-nafsi.'],
  ['hijab-penghalang-bagian', 'Lima ahli waris yang tidak pernah terkena hirman (terhalang seluruhnya) adalah...', ['Suami atau istri, ayah, ibu, anak laki-laki, anak perempuan', 'Kakek, nenek, saudara, paman, sepupu', 'Cucu, kakek, nenek, saudara seibu, paman', 'Saudara kandung, ibu, cucu, paman, keponakan'], 'Suami atau istri, ayah, ibu, anak laki-laki, dan anak perempuan tidak pernah terhalang sepenuhnya.'],
  ['hijab-penghalang-bagian', 'Hijab nuqshan artinya...', ['Bagian ahli waris berkurang karena ada ahli waris lain', 'Ahli waris tidak mendapat apa pun', 'Ahli waris mendapat tambahan', 'Ahli waris menerima wasiat'], 'Hijab nuqshan mengurangi bagian; hijab hirman menghapus bagian.'],
  ['hijab-penghalang-bagian', 'Hijab hirman artinya...', ['Ahli waris tidak mendapat bagian sama sekali', 'Bagian berkurang sedikit', 'Bagian bertambah', 'Ahli waris diganti orang lain'], 'Hirman: terhalang seluruhnya.'],
  ['asal-masalah-dan-langkah-hitung', 'Asal masalah dalam faraidh adalah...', ['Bilangan penyebut bersama (KPK) dari semua bagian pasti', 'Jumlah ahli waris', 'Nilai total harta', 'Jumlah anak'], 'Asal masalah adalah KPK dari penyebut bagian-bagian pasti.'],
  ['aul-dan-radd', "'Aul terjadi bila...", ['Jumlah bagian pasti lebih dari 1', 'Jumlah bagian pasti kurang dari 1', 'Tidak ada ahli waris', 'Harta kurang dari hutang'], "'Aul: jumlah bagian melebihi asal masalah sehingga penyebut dinaikkan."],
  ['aul-dan-radd', 'Radd terjadi bila...', ['Ada sisa harta dan tidak ada ashabah', 'Jumlah bagian melebihi 1', 'Hutang lebih besar dari harta', 'Ada dua ahli waris'], 'Radd mengembalikan sisa kepada ahli waris pemilik bagian pasti.'],
  ['aul-dan-radd', 'Menurut Syafi\'i klasik, sisa harta yang tidak ada penerimanya...', ['Diserahkan ke Baitul Mal', 'Dikembalikan ke semua ahli waris', 'Diberikan kepada suami atau istri saja', 'Dibakar'], "Syafi'i klasik: sisa ke Baitul Mal (tanpa radd)."],
  ['aul-dan-radd', 'Pada aturan KHI Pasal 193, radd tidak diberikan kepada...', ['Suami atau istri', 'Anak perempuan', 'Ibu', 'Ayah'], 'Radd KHI diberikan kepada ahli waris kecuali suami atau istri.'],
  ['gharrawain-musyarrakah-akdariyah', 'Gharrawain adalah kasus dengan ahli waris...', ['Suami atau istri, ayah, dan ibu', 'Anak dan cucu', 'Kakek dan nenek saja', 'Saudara seibu dan paman'], 'Gharrawain: pasangan, ayah, dan ibu; ibu mendapat 1/3 dari sisa.'],
  ['gharrawain-musyarrakah-akdariyah', 'Pada gharrawain, ibu mendapat...', ['1/3 dari sisa setelah bagian pasangan', '1/3 dari seluruh harta', '1/6 dari seluruh harta', '1/2 dari seluruh harta'], 'Ibu mendapat sepertiga sisa setelah bagian suami atau istri.'],
  ['gharrawain-musyarrakah-akdariyah', 'Kasus akdariyah melibatkan ahli waris...', ['Suami, ibu, kakek, dan satu saudari', 'Istri, anak, dan cucu', 'Ayah dan ibu saja', 'Paman dan sepupu'], 'Akdariyah: suami, ibu, kakek, dan saudari kandung atau seayah.'],
  ['kakek-bersama-saudara', 'Kakek bersama saudara menurut Zaid bin Tsabit memilih bagian yang...', ['Paling menguntungkan kakek dari beberapa pilihan', 'Paling kecil', 'Selalu 1/6', 'Selalu seluruh sisa'], 'Kakek mengambil yang terbaik di antara muqasamah, 1/3 sisa, dan 1/6 harta.'],
  ['dzawil-arham-dan-kasus-khusus', 'Dzawil arham adalah...', ['Kerabat jauh yang bukan ashabul furudh maupun ashabah', 'Anak kandung', 'Suami dan istri', 'Penerima wasiat'], 'Dzawil arham: kerabat yang tidak termasuk penerima bagian pasti maupun ashabah.'],
  ['waris-di-indonesia-khi', 'Aturan KHI yang membahas ahli waris pengganti adalah...', ['Pasal 185', 'Pasal 1', 'Pasal 100', 'Pasal 300'], 'KHI Pasal 185 mengatur ahli waris pengganti.'],
  ['waris-di-indonesia-khi', 'KHI Pasal 209 mengatur...', ['Wasiat wajibah untuk anak atau orang tua angkat (maksimal 1/3)', 'Bagian suami', 'Hak asuh anak', 'Zakat'], 'Pasal 209 KHI: wasiat wajibah bagi anak angkat atau orang tua angkat.'],
  ['waris-di-indonesia-khi', 'Perkara waris orang Islam di Indonesia diadili di...', ['Pengadilan Agama', 'Pengadilan Pajak', 'Pengadilan Militer', 'Kantor pos'], 'Perkara waris orang Islam menjadi kewenangan Pengadilan Agama.'],
];
for (const [bab, q, o, j] of KONSEP) if (tambah('konsep', bab, 1, q, o, j)) nH++;

// ---------- keluaran ----------
// Batasi jumlah per jenis agar berkas tidak terlalu besar dan jenis soal seimbang.
const BATAS = { bagian: 820, nominal: 440 };
const cacah = {};
const dipakai = kocok(bank).filter((b) => {
  cacah[b[0]] = (cacah[b[0]] ?? 0) + 1;
  return cacah[b[0]] <= (BATAS[b[0]] ?? 9999);
});
const acakUrut = dipakai;
const hasil = acakUrut.map((b) => b);
const sebar = {};
for (const b of hasil) sebar[b[0]] = (sebar[b[0]] ?? 0) + 1;
const tujuan = fileURLToPath(new URL('../public/data/soal.json', import.meta.url));
mkdirSync(dirname(tujuan), { recursive: true });
writeFileSync(tujuan, JSON.stringify({ v: 1, jumlah: hasil.length, soal: hasil }));
console.log(`Bank soal: ${hasil.length} soal`, sebar);
console.log(`ukuran berkas ~${(JSON.stringify({ soal: hasil }).length / 1024).toFixed(0)} KB`);
await vite.close();
