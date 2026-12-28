// Sesi latihan: memuat bank soal (public/data/soal.json), memilih soal acak, mengacak urutan jawaban.
// Soal yang sudah pernah dikerjakan disimpan (hash prompt) di peramban agar soal baru didahulukan.
type Soal = [kind: string, bab: string, tingkat: number, tanya: string, opsi: string[], jelas: string];
interface Bank {
  jumlah: number;
  soal: Soal[];
}

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const KUNCI_LIHAT = 'basmalla-soal-terlihat';
const KUNCI_STAT = 'basmalla-soal-statistik';
const KIND: Record<string, string> = {
  bagian: 'Bagian ahli waris', nominal: 'Nominal rupiah', hijab: 'Terhalang atau tidak', kasus: 'Nama kasus', khi: 'Aturan KHI',
  aturan: 'Aturan dasar', benarsalah: 'Benar atau salah', harta: 'Harta yang dibagi', istilah: 'Istilah', konsep: 'Konsep',
};

function hash(s: string): string {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}
const baca = <T,>(k: string, awal: T): T => {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : awal;
  } catch {
    return awal;
  }
};
const simpan = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    // penyimpanan diblokir: latihan tetap jalan tanpa riwayat
  }
};
const kocok = <T,>(a: T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
};
const buat = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, teks?: string) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (teks !== undefined) e.textContent = teks;
  return e;
};

let bank: Soal[] = [];
let terlihat = new Set<string>(baca<string[]>(KUNCI_LIHAT, []));
let stat = baca<{ jawab: number; benar: number }>(KUNCI_STAT, { jawab: 0, benar: 0 });

const setup = $('setup');
const kuis = $('kuis');
const hasil = $('hasil-sesi');
const mulai = $('mulai') as HTMLButtonElement;
const sTingkat = $('s-tingkat') as HTMLSelectElement;
const sBab = $('s-bab') as HTMLSelectElement;
const sJumlah = $('s-jumlah') as HTMLSelectElement;

let sesi: Soal[] = [];
let idx = 0;
let benar = 0;
let batas = 0;
let sudahJawab = false;
const salah: { s: Soal; dipilih: string }[] = [];
const perBab = new Map<string, { n: number; b: number }>();

function kolam(): Soal[] {
  const t = Number(sTingkat.value);
  const b = sBab.value;
  return bank.filter((s) => (t === 0 || s[2] === t) && (!b || s[1] === b));
}

function perbaruiInfo(): void {
  const k = kolam();
  const baru = k.filter((s) => !terlihat.has(hash(s[3]))).length;
  $('s-info').textContent = k.length ? `${k.length} soal cocok dengan pilihanmu, ${baru} di antaranya belum pernah kamu kerjakan.` : 'Tidak ada soal untuk kombinasi ini. Ubah tingkat atau topik.';
  mulai.disabled = k.length === 0;
  $('riwayat').textContent = stat.jawab ? `Total kamu sudah menjawab ${stat.jawab} soal, ${stat.benar} benar (${Math.round((stat.benar / stat.jawab) * 100)}%).` : '';
}

function pilihSoal(n: number): Soal[] {
  const k = kolam();
  const baru = kocok(k.filter((s) => !terlihat.has(hash(s[3]))));
  const lama = kocok(k.filter((s) => terlihat.has(hash(s[3]))));
  const semua = [...baru, ...lama];
  return n > 0 ? semua.slice(0, n) : semua;
}

function mulaiSesi(): void {
  batas = Number(sJumlah.value);
  sesi = pilihSoal(batas);
  idx = 0;
  benar = 0;
  salah.length = 0;
  perBab.clear();
  setup.hidden = true;
  hasil.hidden = true;
  kuis.hidden = false;
  tampil();
}

function tampil(): void {
  const s = sesi[idx];
  if (!s) return selesai();
  sudahJawab = false;
  const total = batas > 0 ? sesi.length : 0;
  $('k-posisi').textContent = total ? `Soal ${idx + 1} dari ${total}` : `Soal ke-${idx + 1}`;
  $('k-skor').textContent = `Benar: ${benar}`;
  ($('k-bar') as HTMLElement).style.width = total ? `${(idx / total) * 100}%` : '0%';
  const babNama = sBab.querySelector<HTMLOptionElement>(`option[value="${s[1]}"]`)?.textContent ?? '';
  $('k-meta').textContent = `${KIND[s[0]] ?? s[0]} · ${['', 'Mudah', 'Sedang', 'Sulit'][s[2]] ?? ''}${babNama ? ` · ${babNama}` : ''}`;
  $('k-tanya').textContent = s[3];
  const opsi = s[4];
  // Soal dua pilihan (Benar/Salah, Ya/Tidak) tetap berurutan wajar; selain itu urutan jawaban diacak.
  const urut = opsi.length === 2 ? (opsi[0] === 'Salah' || opsi[0]?.startsWith('Tidak') ? [opsi[1]!, opsi[0]!] : [...opsi]) : kocok(opsi);
  const wadah = $('k-opsi');
  wadah.replaceChildren();
  for (const o of urut) {
    const b = buat('button', undefined, o);
    b.type = 'button';
    b.addEventListener('click', () => jawab(b, o, s));
    wadah.append(b);
  }
  $('k-umpan').replaceChildren();
  $('k-lanjut').hidden = true;
}

function jawab(tombol: HTMLButtonElement, dipilih: string, s: Soal): void {
  if (sudahJawab) return;
  sudahJawab = true;
  const ok = dipilih === s[4][0];
  const rekap = perBab.get(s[1]) ?? { n: 0, b: 0 };
  rekap.n++;
  if (ok) rekap.b++;
  perBab.set(s[1], rekap);
  if (ok) benar++;
  else salah.push({ s, dipilih });
  for (const b of $('k-opsi').querySelectorAll('button')) {
    b.disabled = true;
    if (b.textContent === s[4][0]) b.classList.add('benar');
  }
  if (!ok) tombol.classList.add('salah');

  terlihat.add(hash(s[3]));
  simpan(KUNCI_LIHAT, [...terlihat].slice(-4000));
  stat = { jawab: stat.jawab + 1, benar: stat.benar + (ok ? 1 : 0) };
  simpan(KUNCI_STAT, stat);

  const u = buat('div', 'umpan');
  u.append(buat('strong', undefined, ok ? 'Benar!' : `Belum tepat. Jawaban yang benar: ${s[4][0]}`));
  u.append(buat('p', 'small', s[5]));
  $('k-umpan').replaceChildren(u);
  $('k-skor').textContent = `Benar: ${benar}`;
  const terakhir = batas > 0 && idx + 1 >= sesi.length;
  const lanjut = $('k-lanjut');
  lanjut.textContent = terakhir ? 'Lihat hasil' : 'Soal berikutnya';
  lanjut.hidden = false;
  lanjut.focus();
}

function selesai(): void {
  const jawab = [...perBab.values()].reduce((a, x) => a + x.n, 0);
  kuis.hidden = true;
  hasil.hidden = false;
  $('h-benar').textContent = String(benar);
  $('h-total').textContent = String(jawab);
  const persen = jawab ? Math.round((benar / jawab) * 100) : 0;
  $('h-persen').textContent = String(persen);
  $('h-pesan').textContent = !jawab ? 'Belum ada soal yang dijawab.' : persen >= 80 ? 'Mantap, pemahamanmu sudah kuat. Coba tingkat yang lebih sulit.' : persen >= 50 ? 'Sudah baik. Ulangi materi pada topik yang masih salah, lalu coba lagi.' : 'Tidak apa-apa. Baca ulang materinya pelan-pelan, lalu coba sesi baru.';

  const lemah = [...perBab.entries()].filter(([, v]) => v.b < v.n).sort((x, y) => x[1].b / x[1].n - y[1].b / y[1].n).slice(0, 3);
  const wl = $('h-lemah');
  wl.replaceChildren();
  if (lemah.length) {
    wl.append(buat('p', undefined, 'Topik yang perlu diulang:'));
    const ul = buat('ul');
    for (const [b, v] of lemah) {
      const li = buat('li');
      const a = buat('a', undefined, sBab.querySelector<HTMLOptionElement>(`option[value="${b}"]`)?.textContent ?? b);
      a.href = `/materi/${b}/`;
      li.append(a, document.createTextNode(` (benar ${v.b} dari ${v.n})`));
      ul.append(li);
    }
    wl.append(ul);
  }
  const wrap = $('h-salah-wrap');
  const daftar = $('h-salah');
  daftar.replaceChildren();
  wrap.hidden = salah.length === 0;
  for (const { s, dipilih } of salah) {
    const k = buat('div', 'tinjau');
    k.append(buat('p', undefined, s[3]));
    k.append(buat('p', 'small', `Jawabanmu: ${dipilih}`));
    k.append(buat('p', 'small', `Jawaban benar: ${s[4][0]}`));
    k.append(buat('p', 'small', s[5]));
    daftar.append(k);
  }
  perbaruiInfo();
}

$('k-lanjut').addEventListener('click', () => {
  idx++;
  if (batas > 0 && idx >= sesi.length) return selesai();
  if (batas === 0 && idx >= sesi.length) sesi.push(...pilihSoal(50));
  tampil();
});
$('k-selesai').addEventListener('click', selesai);
$('h-lagi').addEventListener('click', mulaiSesi);
$('h-ubah').addEventListener('click', () => {
  hasil.hidden = true;
  setup.hidden = false;
  perbaruiInfo();
});
mulai.addEventListener('click', mulaiSesi);
for (const e of [sTingkat, sBab, sJumlah]) e.addEventListener('change', perbaruiInfo);

async function muat(): Promise<void> {
  $('jumlah-bank').textContent = 'Memuat';
  try {
    const res = await fetch('/data/soal.json');
    if (!res.ok) throw new Error(String(res.status));
    const d = (await res.json()) as Bank;
    bank = d.soal;
    $('jumlah-bank').textContent = `${d.jumlah.toLocaleString('id-ID')}`;
    const bab = new URLSearchParams(location.search).get('bab');
    if (bab && sBab.querySelector(`option[value="${bab}"]`)) {
      sBab.value = bab;
      perbaruiInfo();
      if (kolam().length) mulaiSesi();
      return;
    }
    perbaruiInfo();
  } catch {
    $('jumlah-bank').textContent = 'Soal';
    $('s-info').textContent = 'Bank soal belum bisa dimuat. Periksa koneksi lalu muat ulang halaman.';
  }
}
void muat();
