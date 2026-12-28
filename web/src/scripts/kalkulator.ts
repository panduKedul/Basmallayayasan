import { hitungWaris, HEIR_KEYS, type Aturan, type HeirKey, type Row } from '../lib/waris/engine';
import { istilah } from '../data/istilah';

const form = document.getElementById('form') as HTMLFormElement;
const hasil = document.getElementById('hasil') as HTMLElement;
const rp = new Intl.NumberFormat('id-ID');

type Ahli = Partial<Record<HeirKey, number>>;

const contoh: Record<string, { ahli: Ahli; aturan?: Aturan; harta?: number }> = {
  anak: { ahli: { istri: 1, anakL: 1, anakP: 1 } },
  gharrawain: { ahli: { suami: 1, ayah: 1, ibu: 1 } },
  aul: { ahli: { suami: 1, saudaraP: 2, ibu: 1 } },
  akdariyah: { ahli: { suami: 1, ibu: 1, kakek: 1, saudaraP: 1 } },
  musyarrakah: { ahli: { suami: 1, ibu: 1, seibuL: 2, saudaraL: 1 } },
  kakek: { ahli: { kakek: 1, ibu: 1, saudaraL: 2 } },
};

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

function angka(id: string): number {
  const v = (document.getElementById(id) as HTMLInputElement).value.trim();
  return v === '' ? 0 : Number(v);
}

function bacaForm() {
  const ahli: Ahli = {};
  for (const k of HEIR_KEYS) {
    const input = document.getElementById(`h-${k}`) as HTMLInputElement | null;
    const v = input && input.value.trim() !== '' ? Number(input.value) : 0;
    if (v !== 0) ahli[k] = v;
  }
  return {
    harta: angka('harta'),
    hutang: angka('hutang'),
    biayaJenazah: angka('biaya'),
    wasiat: angka('wasiat'),
    wasiatWajibah: angka('wajibah'),
    persenHartaBersama: angka('bersama'),
    aturan: (document.getElementById('aturan') as HTMLSelectElement).value as Aturan,
    ahli,
  };
}

function ringkasanVisual(rows: Row[]): HTMLElement {
  const wrap = el('div', 'ringkas');
  const bar = el('div', 'stackbar');
  bar.setAttribute('role', 'img');
  bar.setAttribute('aria-label', 'Perbandingan bagian setiap ahli waris');
  const daftar = el('ul', 'bagi-list');
  rows.forEach((row, i) => {
    const c = `c${i % 8}`;
    const pct = Number((row.share.n * 10000n) / row.share.d) / 100;
    const seg = el('span', `seg ${c}`);
    seg.style.width = `${pct}%`;
    seg.title = `${row.label}: ${row.share.toString()}`;
    bar.append(seg);

    const li = el('li', 'bagi');
    li.append(el('span', `dot ${c}`));
    const isi = el('div', 'bagi-isi');
    const atas = el('div', 'bagi-atas');
    atas.append(el('strong', undefined, row.count > 1 ? `${row.label} (${row.count} orang)` : row.label));
    atas.append(el('span', 'frac', row.share.toString()));
    isi.append(atas);
    const nom = el('div', 'bagi-nom', `Rp${rp.format(row.amount)}`);
    if (row.count > 1) nom.append(el('small', undefined, ` (masing-masing Rp${rp.format(row.amountPerPerson)})`));
    isi.append(nom);
    const why = el('details', 'kenapa');
    why.append(el('summary', undefined, 'Kenapa segini?'));
    why.append(el('p', 'small', row.basis));
    isi.append(why);
    li.append(isi);
    daftar.append(li);
  });
  wrap.append(bar, daftar);
  return wrap;
}

function tampilkan(): void {
  const r = hitungWaris(bacaForm());
  hasil.replaceChildren();

  if (!r.ok) {
    const box = el('div', 'alert-error');
    box.append(el('strong', undefined, 'Data belum bisa dihitung:'));
    const ul = el('ul');
    for (const e of r.errors) ul.append(el('li', undefined, e));
    box.append(ul);
    hasil.append(box);
    return;
  }

  const card = el('div', 'result-card');

  if (r.kasus.length) {
    const wrap = el('p', 'kasus');
    for (const k of r.kasus) wrap.append(el('span', 'badge', k));
    card.append(wrap);
  }

  card.append(el('h2', undefined, 'Hasil pembagian'));

  const b = r.breakdown;
  const ringkas = el('p', 'small');
  ringkas.textContent =
    `Harta yang dibagi Rp${rp.format(b.warisan)}` +
    (b.hakPasangan > 0n ? ` (setelah hak pasangan Rp${rp.format(b.hakPasangan)}` : ' (') +
    `${b.hakPasangan > 0n ? ', ' : ''}biaya jenazah Rp${rp.format(b.biayaJenazah)}, hutang Rp${rp.format(b.hutang)}, wasiat Rp${rp.format(b.wasiatDipakai)}).`;
  card.append(ringkas);

  card.append(ringkasanVisual(r.rows));

  const detailTabel = el('details', 'more');
  detailTabel.append(el('summary', undefined, 'Lihat tabel lengkap'));
  const wrapTabel = el('div', 'table-wrap');
  const t = el('table');
  const thead = el('thead');
  const hr = el('tr');
  for (const h of ['Ahli waris', 'Jumlah', 'Bagian kelompok', 'Per orang', 'Nominal kelompok', 'Dasar']) hr.append(el('th', undefined, h));
  thead.append(hr);
  t.append(thead);
  const tb = el('tbody');
  for (const row of r.rows) {
    const tr = el('tr');
    tr.append(el('td', undefined, row.label));
    tr.append(el('td', 'num', String(row.count)));
    tr.append(el('td', 'num', row.share.toString()));
    tr.append(el('td', 'num', row.count > 1 ? row.perPerson.toString() : '-'));
    tr.append(el('td', 'num', `Rp${rp.format(row.amount)}`));
    tr.append(el('td', undefined, row.basis));
    tb.append(tr);
  }
  t.append(tb);
  wrapTabel.append(t);
  detailTabel.append(wrapTabel);
  card.append(detailTabel);

  if (r.blocked.length) {
    card.append(el('h3', undefined, 'Tidak mendapat bagian'));
    const ul = el('ul');
    for (const x of r.blocked) ul.append(el('li', undefined, `${x.label}: ${x.reason}.`));
    card.append(ul);
  }

  if (r.steps.length) {
    card.append(el('h3', undefined, 'Langkah hitung'));
    const ol = el('ol', 'langkah');
    for (const s of r.steps) ol.append(el('li', undefined, s));
    card.append(ol);
  }

  const teksSemua = [...r.kasus, ...r.steps, ...r.warnings, ...r.rows.map((x) => x.basis), ...r.blocked.map((x) => x.reason)].join(' ');
  const muncul = istilah.filter((i) => i.cari.test(teksSemua));
  if (muncul.length) {
    const d = el('details', 'more');
    d.append(el('summary', undefined, 'Arti istilah yang muncul'));
    const dl = el('dl', 'istilah');
    for (const i of muncul) {
      dl.append(el('dt', undefined, i.nama));
      dl.append(el('dd', undefined, i.arti));
    }
    d.append(dl);
    card.append(d);
  }

  hasil.append(card);

  if (r.warnings.length) {
    const note = el('div', 'note');
    note.classList.add('note-gap');
    note.append(el('strong', undefined, 'Catatan:'));
    const ul = el('ul');
    for (const w of r.warnings) ul.append(el('li', undefined, w));
    note.append(ul);
    hasil.append(note);
  }
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  sudahHitung = true;
  tampilkan();
  hasil.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});

// Hitung ulang langsung saat isian berubah, supaya hasil selalu cocok dengan formulir.
let sudahHitung = false;
form.addEventListener('input', () => {
  if (sudahHitung) tampilkan();
});

form.addEventListener('reset', () => {
  sudahHitung = false;
  requestAnimationFrame(() => {
    for (const k of HEIR_KEYS) (document.getElementById(`h-${k}`) as HTMLInputElement).value = '0';
    hasil.replaceChildren(el('div', 'result-card result-empty', 'Isi data di sebelah, lalu tekan Hitung.'));
  });
});

// ---------- Pemandu (wizard) untuk pemula ----------
const tabPemandu = document.getElementById('tab-pemandu') as HTMLButtonElement;
const tabLengkap = document.getElementById('tab-lengkap') as HTMLButtonElement;
const panelPemandu = document.getElementById('panel-pemandu') as HTMLElement;
const langkah = [...document.querySelectorAll<HTMLElement>('.wz-step')];
const tombolNext = document.getElementById('wz-next') as HTMLButtonElement;
const tombolBack = document.getElementById('wz-back') as HTMLButtonElement;
const barWz = document.getElementById('wz-bar') as HTMLElement;
const hitungLangkah = document.getElementById('wz-count') as HTMLElement;
let sekarang = 0;

function pilihTab(pemandu: boolean): void {
  tabPemandu.setAttribute('aria-selected', String(pemandu));
  tabLengkap.setAttribute('aria-selected', String(!pemandu));
  panelPemandu.hidden = !pemandu;
  form.hidden = pemandu;
}
tabPemandu.addEventListener('click', () => pilihTab(true));
tabLengkap.addEventListener('click', () => pilihTab(false));

function jk(): 'L' | 'P' {
  return (document.querySelector<HTMLInputElement>('input[name="jk"]:checked')?.value as 'L' | 'P') ?? 'L';
}

function ada(k: string): boolean {
  const e = document.querySelector<HTMLInputElement>(`[data-w="${k}"]`);
  if (!e) return false;
  return e.type === 'checkbox' ? e.checked : Number(e.value) > 0;
}

function tampilLangkah(i: number): void {
  sekarang = Math.max(0, Math.min(langkah.length - 1, i));
  langkah.forEach((l, n) => (l.hidden = n !== sekarang));
  for (const g of document.querySelectorAll<HTMLElement>('[data-jk]')) g.hidden = g.dataset.jk !== jk();
  tombolBack.hidden = sekarang === 0;
  tombolNext.textContent = sekarang === langkah.length - 1 ? 'Hitung pembagian' : 'Lanjut';
  hitungLangkah.textContent = `Langkah ${sekarang + 1} dari ${langkah.length}`;
  barWz.style.width = `${((sekarang + 1) / langkah.length) * 100}%`;
  const wb = document.getElementById('w-bersama-wrap');
  if (wb) wb.hidden = !(jk() === 'P' ? ada('suami') : ada('istri'));
}

function salinKeForm(): void {
  for (const k of HEIR_KEYS) {
    const e = document.querySelector<HTMLInputElement>(`[data-w="${k}"]`);
    let v = 0;
    if (e) v = e.type === 'checkbox' ? (e.checked ? 1 : 0) : Math.max(0, Math.trunc(Number(e.value) || 0));
    // pewaris laki-laki tidak punya suami; pewaris perempuan tidak punya istri
    if ((k === 'suami' && jk() === 'L') || (k === 'istri' && jk() === 'P')) v = 0;
    (document.getElementById(`h-${k}`) as HTMLInputElement).value = String(v);
  }
  const set = (id: string, v: string) => ((document.getElementById(id) as HTMLInputElement).value = v);
  set('harta', (document.getElementById('w-harta') as HTMLInputElement).value || '0');
  set('biaya', (document.getElementById('w-biaya') as HTMLInputElement).value || '0');
  set('hutang', (document.getElementById('w-hutang') as HTMLInputElement).value || '0');
  set('aturan', (document.getElementById('w-aturan') as HTMLSelectElement).value);
  const adaPasangan = jk() === 'P' ? ada('suami') : ada('istri');
  set('bersama', adaPasangan && (document.getElementById('w-bersama') as HTMLInputElement).checked ? '50' : '0');
}

function hitungDariPemandu(): void {
  salinKeForm();
  sudahHitung = true;
  tampilkan();
}

tombolNext.addEventListener('click', () => {
  if (sekarang < langkah.length - 1) {
    tampilLangkah(sekarang + 1);
    panelPemandu.scrollIntoView({ block: 'nearest' });
    return;
  }
  hitungDariPemandu();
  hasil.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
});
tombolBack.addEventListener('click', () => tampilLangkah(sekarang - 1));

panelPemandu.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest('button');
  if (!t || !(t.hasAttribute('data-inc') || t.hasAttribute('data-dec'))) return;
  const inp = t.parentElement?.querySelector<HTMLInputElement>('input[type="number"]');
  if (!inp) return;
  const max = Number(inp.max || 50);
  const baru = (Number(inp.value) || 0) + (t.hasAttribute('data-inc') ? 1 : -1);
  inp.value = String(Math.max(0, Math.min(max, baru)));
  if (sudahHitung) hitungDariPemandu();
});
panelPemandu.addEventListener('input', () => {
  const h = document.getElementById('w-harta') as HTMLInputElement;
  const teks = document.getElementById('w-harta-teks');
  if (teks) teks.textContent = `Rp${rp.format(Math.max(0, Math.trunc(Number(h.value) || 0)))}`;
  if (sudahHitung) hitungDariPemandu();
});
panelPemandu.addEventListener('change', (e) => {
  if ((e.target as HTMLInputElement).name === 'jk') tampilLangkah(sekarang);
});

tampilLangkah(0);

for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-contoh]')) {
  btn.addEventListener('click', () => {
    const c = contoh[btn.dataset.contoh ?? ''];
    if (!c) return;
    sudahHitung = true;
    for (const k of HEIR_KEYS) (document.getElementById(`h-${k}`) as HTMLInputElement).value = String(c.ahli[k] ?? 0);
    tampilkan();
  });
}
