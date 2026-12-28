import { hitungWaris, HEIR_KEYS, type Aturan, type HeirKey } from '../lib/waris/engine';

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
  card.append(wrapTabel);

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

for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-contoh]')) {
  btn.addEventListener('click', () => {
    const c = contoh[btn.dataset.contoh ?? ''];
    if (!c) return;
    sudahHitung = true;
    for (const k of HEIR_KEYS) (document.getElementById(`h-${k}`) as HTMLInputElement).value = String(c.ahli[k] ?? 0);
    tampilkan();
  });
}
