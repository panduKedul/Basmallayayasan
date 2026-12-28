// Kalender bulanan interaktif. Data berasal dari atribut data-acara (sudah disaring di server).
interface Ac {
  id: string;
  judul: string;
  jenis: 'kajian' | 'seminar' | 'kelas';
  jenisLabel: string;
  biaya: string;
  gratis: boolean;
  deskripsi: string;
  foto: string;
  tanggal: string;
  mulai: string;
  selesai: string;
  tempat: string;
  mode: 'luring' | 'daring';
  pemateri: string;
  daftar: string;
  kal: { google: string; apple: string; outlook: string };
}

interface Libur {
  tanggal: string;
  nama: string;
  jenis: 'nasional' | 'cuti';
  agama?: string;
}

const kal = document.getElementById('kal');
const grid = document.getElementById('kal-grid') as HTMLElement;
const judul = document.getElementById('kal-judul') as HTMLElement;
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const HARI = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

const p2 = (n: number) => String(n).padStart(2, '0');
const iso = (y: number, m: number, d: number) => `${y}-${p2(m + 1)}-${p2(d)}`;
const hariIniWib = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

if (kal && grid) {
  let semua: Ac[] = [];
  try {
    semua = JSON.parse(kal.dataset.acara ?? '[]') as Ac[];
  } catch {
    semua = [];
  }
  let libur: Libur[] = [];
  try {
    libur = JSON.parse(kal.dataset.libur ?? '[]') as Libur[];
  } catch {
    libur = [];
  }
  const ringkas = kal.dataset.ringkas === '1';
  const dasar = kal.dataset.dasar ?? '';
  const hariIni = hariIniWib();
  const pertama = semua.find((a) => a.tanggal >= hariIni) ?? semua[0];
  const awal = (pertama?.tanggal ?? hariIni).split('-').map(Number) as [number, number, number];
  let tahun = awal[0];
  let bulan = awal[1] - 1;

  const pop = el('div', 'kal-pop');
  pop.hidden = true;
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', 'Ringkasan acara');
  document.body.append(pop);
  let pemicu: HTMLElement | null = null;
  let timer = 0;

  const tutup = () => {
    pop.hidden = true;
    pemicu?.setAttribute('aria-expanded', 'false');
    pemicu = null;
  };
  const jadwalTutup = () => {
    clearTimeout(timer);
    timer = window.setTimeout(tutup, 280);
  };
  const batalTutup = () => clearTimeout(timer);

  function isiPop(a: Ac): void {
    pop.replaceChildren();
    const x = el('button', 'tutup', '×');
    x.type = 'button';
    x.setAttribute('aria-label', 'Tutup');
    x.addEventListener('click', tutup);

    // Banner: foto bila ada, bila tidak banner bawaan bermotif (templat).
    let banner: HTMLElement;
    if (a.foto) {
      const img = el('img', 'banner pop-banner');
      img.src = a.foto;
      img.alt = a.judul;
      img.width = 1200;
      img.height = 675;
      img.loading = 'lazy';
      banner = img;
    } else {
      banner = el('div', 'banner banner-kosong pop-banner', a.jenisLabel);
    }

    const badge = el('p', 'pop-badge');
    badge.append(
      el('span', 'badge badge-green', a.jenisLabel),
      document.createTextNode(' '),
      el('span', 'badge badge-green', a.mode === 'daring' ? 'Daring' : 'Tatap muka'),
      document.createTextNode(' '),
      el('span', a.gratis ? 'badge badge-gratis' : 'badge badge-bayar', a.biaya),
    );
    const [y, m, d] = a.tanggal.split('-').map(Number) as [number, number, number];
    const dow = HARI[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
    const isi = el('div', 'pop-isi');
    isi.append(badge, el('h3', undefined, a.judul));
    if (a.deskripsi) isi.append(el('p', 'pop-desk', a.deskripsi));
    isi.append(el('p', undefined, `${dow}, ${d} ${BULAN[m - 1]} ${y}, ${a.mulai.replace(':', '.')} sampai ${a.selesai.replace(':', '.')} WIB`));
    isi.append(el('p', undefined, a.tempat));
    isi.append(el('p', undefined, `Pemateri: ${a.pemateri}`));

    const aksi = el('div', 'actions');
    const daftar = el('a', 'btn btn-primary btn-sm', 'Daftar');
    daftar.href = a.daftar;
    aksi.append(daftar);
    const detail = el('a', 'btn btn-ghost btn-sm', 'Detail');
    detail.href = `${dasar}#a-${a.id}`;
    if (!dasar) {
      detail.addEventListener('click', () => {
        tutup();
        sorot(a.id);
      });
    }
    aksi.append(detail);

    const menu = el('details', 'tambah-kal');
    menu.append(el('summary', 'btn btn-ghost btn-sm', 'Tambah ke kalender'));
    const daftarMenu = el('div', 'tambah-menu');
    const tambah = (teks: string, href: string, baru: boolean) => {
      const l = el('a', undefined, teks);
      l.href = href;
      if (baru) {
        l.target = '_blank';
        l.rel = 'noopener noreferrer';
      }
      daftarMenu.append(l);
    };
    tambah('Google Calendar', a.kal.google, true);
    tambah('Apple Calendar (iPhone, Mac)', a.kal.apple, false);
    tambah('Outlook', a.kal.outlook, true);
    menu.append(daftarMenu);

    isi.append(aksi, menu);
    pop.append(x, banner, isi);
  }

  function sorot(id: string): void {
    const t = document.getElementById(`a-${id}`);
    if (!t) return;
    t.hidden = false;
    t.classList.add('sorot');
    t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => t.classList.remove('sorot'), 2200);
  }

  function buka(tombol: HTMLElement, a: Ac): void {
    batalTutup();
    if (pemicu && pemicu !== tombol) pemicu.setAttribute('aria-expanded', 'false');
    pemicu = tombol;
    tombol.setAttribute('aria-expanded', 'true');
    isiPop(a);
    pop.hidden = false;
    const r = tombol.getBoundingClientRect();
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    let left = r.left + r.width / 2 - w / 2;
    left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
    let top = r.bottom + 8;
    if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 8);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  pop.addEventListener('pointerenter', batalTutup);
  pop.addEventListener('pointerleave', jadwalTutup);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !pop.hidden) {
      const t = pemicu;
      tutup();
      t?.focus();
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (!pop.hidden && !pop.contains(e.target as Node) && !(e.target as HTMLElement).closest('.pil')) tutup();
  });
  window.addEventListener('scroll', () => !pop.hidden && window.innerWidth >= 720 && tutup(), { passive: true });

  function gambar(): void {
    tutup();
    judul.textContent = `${BULAN[bulan]} ${tahun}`;
    grid.replaceChildren();
    const pertamaHari = (new Date(Date.UTC(tahun, bulan, 1)).getUTCDay() + 6) % 7; // Senin = 0
    const jumlah = new Date(Date.UTC(tahun, bulan + 1, 0)).getUTCDate();
    const sebelumnya = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
    const total = Math.ceil((pertamaHari + jumlah) / 7) * 7;
    for (let i = 0; i < total; i++) {
      let y = tahun, m = bulan, d = i - pertamaHari + 1, luar = false;
      if (d < 1) {
        d = sebelumnya + d;
        m = bulan - 1;
        luar = true;
      } else if (d > jumlah) {
        d -= jumlah;
        m = bulan + 1;
        luar = true;
      }
      if (m < 0) { m = 11; y--; }
      if (m > 11) { m = 0; y++; }
      const tgl = iso(y, m, d);
      const sel = el('div', `kal-sel${luar ? ' luar' : ''}${tgl === hariIni ? ' hari-ini' : ''}${i % 7 === 6 ? ' minggu' : ''}`);
      sel.append(el('span', 'no', String(d)));
      for (const h of libur.filter((x) => x.tanggal === tgl)) {
        sel.classList.add(h.jenis === 'cuti' ? 'cuti' : 'libur');
        const lb = el('span', `lib-nama ${h.jenis}`, h.nama);
        lb.title = `${h.jenis === 'cuti' ? 'Cuti bersama' : 'Libur nasional'}: ${h.nama}`;
        sel.append(lb);
      }
      for (const a of semua.filter((x) => x.tanggal === tgl)) {
        const b = el('button', `pil ${a.jenis}`);
        b.type = 'button';
        b.setAttribute('aria-haspopup', 'dialog');
        b.setAttribute('aria-expanded', 'false');
        b.setAttribute('aria-label', `${a.judul}, ${d} ${BULAN[m]}, ${a.mulai.replace(':', '.')} WIB`);
        b.append(el('span', 'pil-teks', `${a.mulai.replace(':', '.')} ${a.judul}`));
        b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && buka(b, a));
        b.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && jadwalTutup());
        b.addEventListener('click', () => (pemicu === b && !pop.hidden ? tutup() : buka(b, a)));
        sel.append(b);
      }
      grid.append(sel);
    }
  }

  const geser = (n: number) => {
    bulan += n;
    if (bulan < 0) { bulan = 11; tahun--; }
    if (bulan > 11) { bulan = 0; tahun++; }
    gambar();
  };
  document.getElementById('kal-prev')?.addEventListener('click', () => geser(-1));
  document.getElementById('kal-next')?.addEventListener('click', () => geser(1));
  document.getElementById('kal-hariini')?.addEventListener('click', () => {
    const [y, m] = hariIni.split('-').map(Number) as [number, number];
    tahun = y;
    bulan = m - 1;
    gambar();
  });
  gambar();
}
