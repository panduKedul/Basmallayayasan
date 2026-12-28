// Menyaring daftar acara di browser. Tanpa JS, semua acara tetap tampil.
const daftar = document.getElementById('daftar-acara');
const kosong = document.getElementById('kosong');
const chips = Array.from(document.querySelectorAll<HTMLButtonElement>('#saring .chip'));
const kartu = daftar ? Array.from(daftar.querySelectorAll<HTMLElement>('.event')) : [];

function hariIniWib(): string {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return p; // YYYY-MM-DD
}

function terapkan(mode: string): void {
  const hari = hariIniWib();
  const batas = Number(daftar?.dataset.batas ?? 0);
  let tampil = 0;
  for (const el of kartu) {
    const lewat = (el.dataset.tanggal ?? '') < hari;
    let cocok = false;
    if (mode === 'lewat') cocok = lewat;
    else if (lewat) cocok = false;
    else if (mode === 'semua') cocok = true;
    else if (mode === 'daring') cocok = el.dataset.mode === 'daring';
    else cocok = el.dataset.jenis === mode;
    if (cocok && batas > 0 && tampil >= batas) cocok = false;
    el.hidden = !cocok;
    if (cocok) tampil++;
  }
  if (kosong) kosong.hidden = tampil > 0;
}

for (const c of chips) {
  c.addEventListener('click', () => {
    for (const x of chips) x.setAttribute('aria-pressed', String(x === c));
    terapkan(c.dataset.saring ?? 'semua');
  });
}

terapkan('semua');
