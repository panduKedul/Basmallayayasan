import { hitungWaris, LABEL, type HeirKey, type Row } from '../lib/waris/engine';

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const rp = new Intl.NumberFormat('id-ID');

const POLA = ['1/2', '1/4', '1/8', '1/3', '1/6', '2/3', '1/12', '1/24', '3/8', '7/8', '5/6', '1/5'];
let benar = 0;
let total = 0;
let runtun = 0;
let jawabanBenar = '';
let sudah = false;

const acak = (n: number) => Math.floor(Math.random() * n);
const peluang = (p: number) => Math.random() < p;

function buatKasus(): { ahli: Partial<Record<HeirKey, number>>; pewaris: 'L' | 'P' } {
  const pewaris = peluang(0.5) ? 'L' : 'P';
  const ahli: Partial<Record<HeirKey, number>> = {};
  if (peluang(0.6)) ahli[pewaris === 'L' ? 'istri' : 'suami'] = 1;
  const anak = peluang(0.55);
  if (anak) {
    if (peluang(0.7)) ahli.anakL = 1 + acak(2);
    if (!ahli.anakL || peluang(0.6)) ahli.anakP = 1 + acak(2);
  }
  if (peluang(0.5)) ahli.ibu = 1;
  if (!anak && peluang(0.4)) ahli.ayah = 1;
  if (!anak && !ahli.ayah && peluang(0.6)) {
    if (peluang(0.5)) ahli.saudaraL = 1 + acak(2);
    if (peluang(0.5)) ahli.saudaraP = 1 + acak(2);
    if (peluang(0.3)) ahli.seibuL = 1;
  }
  return { ahli, pewaris };
}

function baru(): void {
  for (let i = 0; i < 200; i++) {
    const { ahli, pewaris } = buatKasus();
    const r = hitungWaris({ harta: 1_200_000_000, hutang: 0, biayaJenazah: 0, wasiat: 0, persenHartaBersama: 0, aturan: 'syafii-klasik', ahli });
    if (!r.ok) continue;
    const bisa = r.rows.filter((x) => x.key !== 'baitulmal');
    if (Object.keys(ahli).length < 2 || bisa.length < 2) continue;
    tampil(ahli, pewaris, bisa[acak(bisa.length)], r.rows, r.steps);
    return;
  }
}

function tampil(ahli: Partial<Record<HeirKey, number>>, pewaris: 'L' | 'P', target: Row, rows: Row[], steps: string[]): void {
  sudah = false;
  $('soal-pewaris').textContent = `Yang meninggal: ${pewaris === 'L' ? 'seorang laki-laki' : 'seorang perempuan'}. Ahli waris yang masih hidup:`;
  const ul = $('soal-fakta');
  ul.replaceChildren();
  for (const [k, n] of Object.entries(ahli) as [HeirKey, number][]) {
    const li = document.createElement('li');
    li.textContent = `${LABEL[k]}: ${n} orang`;
    ul.append(li);
  }
  $('soal-tanya').textContent = `Berapa bagian seluruh kelompok "${target.label}"${target.count > 1 ? ` (${target.count} orang)` : ''} dari harta?`;

  const benarStr = target.share.toString();
  jawabanBenar = benarStr;
  const pilihan = new Set<string>([benarStr]);
  for (const r of rows) if (pilihan.size < 3 && r !== target) pilihan.add(r.share.toString());
  const sisa = POLA.filter((p) => !pilihan.has(p)).sort(() => Math.random() - 0.5);
  while (pilihan.size < 4 && sisa.length) pilihan.add(sisa.pop() as string);
  const daftar = [...pilihan].sort(() => Math.random() - 0.5);

  const wadah = $('soal-opsi');
  wadah.replaceChildren();
  for (const p of daftar) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = p;
    b.addEventListener('click', () => jawab(b, target, steps));
    wadah.append(b);
  }
  $('soal-umpan').replaceChildren();
  $('soal-lanjut').hidden = true;
}

function jawab(tombol: HTMLButtonElement, target: Row, steps: string[]): void {
  if (sudah) return;
  sudah = true;
  total++;
  const ok = tombol.textContent === jawabanBenar;
  if (ok) {
    benar++;
    runtun++;
  } else runtun = 0;
  for (const b of $('soal-opsi').querySelectorAll('button')) {
    b.disabled = true;
    if (b.textContent === jawabanBenar) b.classList.add('benar');
  }
  if (!ok) tombol.classList.add('salah');

  const u = document.createElement('div');
  u.className = 'umpan';
  const judul = document.createElement('strong');
  judul.textContent = ok ? 'Benar!' : `Belum tepat. Jawaban yang benar: ${jawabanBenar}.`;
  const p = document.createElement('p');
  p.className = 'small';
  p.textContent = `${target.label}: ${target.basis}. Nominal bila harta Rp1.200.000.000: Rp${rp.format(target.amount)}.`;
  u.append(judul, p);
  if (steps.length) {
    const s = document.createElement('p');
    s.className = 'small';
    s.textContent = steps[0];
    u.append(s);
  }
  $('soal-umpan').replaceChildren(u);
  $('soal-lanjut').hidden = false;
  $('skor-benar').textContent = String(benar);
  $('skor-total').textContent = String(total);
  $('skor-runtun').textContent = String(runtun);
}

$('soal-lanjut').addEventListener('click', baru);
baru();
