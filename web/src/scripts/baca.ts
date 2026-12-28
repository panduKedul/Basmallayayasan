// Pengalaman membaca bab materi: mode fokus, mode per bagian (satu bagian per layar), bar kemajuan baca,
// dan "Cek pemahaman" berisi 3 soal acak dari bank soal bab itu. Semua preferensi hanya di peramban.
const $ = (id: string) => document.getElementById(id);
const prose = $('prose');
const kurangiGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;

const baca = (k: string, awal: string) => {
  try {
    return localStorage.getItem(k) ?? awal;
  } catch {
    return awal;
  }
};
const simpan = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    // diabaikan: preferensi hanya berlaku untuk halaman ini
  }
};
const buat = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, teks?: string) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (teks !== undefined) e.textContent = teks;
  return e;
};

if (prose) {
  const html = document.documentElement;
  const bar = $('baca-bar') as HTMLElement;
  const bFokus = $('b-fokus') as HTMLButtonElement;
  const bGulir = $('b-gulir') as HTMLButtonElement;
  const bBagian = $('b-bagian') as HTMLButtonElement;
  const bKeluar = $('b-keluar') as HTMLButtonElement;
  const nav = $('bagian-nav') as HTMLElement;
  const titik = $('bn-titik') as HTMLElement;
  const prev = $('bn-prev') as HTMLButtonElement;
  const next = $('bn-next') as HTMLButtonElement;
  const isiProgres = $('baca-isi') as HTMLElement;
  const cek = $('cek') as HTMLElement;
  const isiBab = $('isi-bab') as HTMLElement;
  bar.hidden = false;

  // ---- kelompokkan isi per bagian (dipisah di setiap judul h2) ----
  const bagian: HTMLElement[] = [];
  let sekarang: HTMLElement | null = null;
  for (const node of [...prose.childNodes]) {
    const judul = node instanceof HTMLElement && node.tagName === 'H2';
    if (judul || !sekarang) {
      sekarang = buat('div', 'bagian');
      sekarang.dataset.judul = judul ? (node as HTMLElement).textContent ?? '' : 'Pengantar';
      bagian.push(sekarang);
      prose.insertBefore(sekarang, node);
    }
    sekarang.append(node);
  }
  const berisi = bagian.filter((b) => b.textContent?.trim());
  for (const b of bagian) if (!berisi.includes(b)) b.remove();

  // daftar isi bab (klik = loncat atau pindah bagian)
  berisi.forEach((b, i) => {
    const li = buat('li');
    const a = buat('button', undefined, b.dataset.judul);
    a.type = 'button';
    a.addEventListener('click', () => {
      if (mode === 'bagian') tampilBagian(i);
      else b.scrollIntoView({ behavior: kurangiGerak ? 'auto' : 'smooth', block: 'start' });
    });
    li.append(a);
    isiBab.append(li);
  });

  // ---- langkah: bagian isi + (cek pemahaman sebagai langkah terakhir) ----
  const jumlahLangkah = berisi.length + 1;
  let mode: 'gulir' | 'bagian' = 'gulir';
  let langkah = 0;

  const awal = document.querySelectorAll<HTMLElement>('[data-hanya="awal"]');
  const akhir = document.querySelectorAll<HTMLElement>('[data-hanya="akhir"]');

  function tampilBagian(i: number, gulir = true): void {
    langkah = Math.max(0, Math.min(jumlahLangkah - 1, i));
    berisi.forEach((b, n) => (b.hidden = n !== langkah));
    for (const e of awal) e.hidden = langkah !== 0;
    for (const e of akhir) e.hidden = langkah !== jumlahLangkah - 1;
    prev.disabled = langkah === 0;
    next.hidden = langkah === jumlahLangkah - 1;
    titik.querySelectorAll('button').forEach((t, n) => {
      t.setAttribute('aria-selected', String(n === langkah));
      t.classList.toggle('lewat', n < langkah);
    });
    isiProgres.style.width = `${((langkah + 1) / jumlahLangkah) * 100}%`;
    const target = berisi[langkah] ?? cek;
    if (!kurangiGerak) {
      target.classList.remove('masuk-bagian');
      void target.offsetWidth;
      target.classList.add('masuk-bagian');
    }
    if (gulir) (document.querySelector('article h1') as HTMLElement)?.scrollIntoView({ behavior: kurangiGerak ? 'auto' : 'smooth', block: 'start' });
  }

  titik.replaceChildren();
  for (let i = 0; i < jumlahLangkah; i++) {
    const t = buat('button');
    t.type = 'button';
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-label', i < berisi.length ? `Bagian ${i + 1}: ${berisi[i]?.dataset.judul}` : 'Cek pemahaman');
    t.addEventListener('click', () => tampilBagian(i));
    titik.append(t);
  }
  prev.addEventListener('click', () => tampilBagian(langkah - 1));
  next.addEventListener('click', () => tampilBagian(langkah + 1));

  function aturMode(m: 'gulir' | 'bagian', gulir = true): void {
    mode = m;
    simpan('basmalla-cara-baca', m);
    bGulir.setAttribute('aria-pressed', String(m === 'gulir'));
    bBagian.setAttribute('aria-pressed', String(m === 'bagian'));
    html.classList.toggle('per-bagian', m === 'bagian');
    nav.hidden = m !== 'bagian';
    if (m === 'bagian') {
      tampilBagian(0, gulir);
    } else {
      for (const b of berisi) b.hidden = false;
      for (const e of awal) e.hidden = false;
      for (const e of akhir) e.hidden = false;
      cek.hidden = false;
      updateProgresGulir();
    }
  }
  bGulir.addEventListener('click', () => aturMode('gulir'));
  bBagian.addEventListener('click', () => aturMode('bagian'));

  // ---- mode fokus ----
  function aturFokus(on: boolean): void {
    html.classList.toggle('fokus', on);
    bFokus.setAttribute('aria-pressed', String(on));
    bKeluar.hidden = !on;
    simpan('basmalla-fokus', on ? '1' : '0');
    if (on && baca('basmalla-cara-baca', 'gulir') === 'gulir' && mode === 'gulir') {
      // fokus paling enak dengan satu bagian per layar; tetap biarkan pembaca memilih sendiri
    }
  }
  bFokus.addEventListener('click', () => aturFokus(!html.classList.contains('fokus')));
  bKeluar.addEventListener('click', () => aturFokus(false));

  document.addEventListener('keydown', (e) => {
    const t = e.target as HTMLElement;
    if (e.key === 'Escape' && html.classList.contains('fokus')) aturFokus(false);
    if (mode !== 'bagian' || ['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') tampilBagian(langkah + 1);
    if (e.key === 'ArrowLeft') tampilBagian(langkah - 1);
  });

  // ---- kemajuan baca saat menggulir ----
  function updateProgresGulir(): void {
    if (mode !== 'gulir') return;
    const art = document.querySelector('article') as HTMLElement;
    const r = art.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    isiProgres.style.width = `${p * 100}%`;
  }
  window.addEventListener('scroll', updateProgresGulir, { passive: true });
  window.addEventListener('resize', updateProgresGulir);

  // ---- cek pemahaman: 3 soal acak dari bab ini ----
  type Soal = [string, string, number, string, string[], string];
  const kocok = <T,>(a: T[]): T[] => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j]!, b[i]!];
    }
    return b;
  };
  const babId = cek.dataset.bab ?? '';
  const isiCek = $('cek-isi') as HTMLElement;
  async function siapkanCek(): Promise<void> {
    try {
      const res = await fetch('/data/soal.json');
      const d = (await res.json()) as { soal: Soal[] };
      const dariBab = kocok(d.soal.filter((s) => s[1] === babId && s[2] <= 2));
      const tambahan = kocok(d.soal.filter((s) => s[1] === babId && s[2] === 3));
      const pilihan = [...dariBab, ...tambahan].slice(0, 3);
      if (pilihan.length === 0) {
        cek.hidden = true;
        return;
      }
      cek.hidden = mode === 'bagian' && langkah !== jumlahLangkah - 1;
      let i = 0;
      let benar = 0;
      const tampil = () => {
        isiCek.replaceChildren();
        const s = pilihan[i];
        if (!s) {
          const ring = buat('div', 'umpan');
          ring.append(buat('strong', undefined, `Skor: ${benar} dari ${pilihan.length}`));
          ring.append(buat('p', 'small', benar === pilihan.length ? 'Sempurna! Bab ini sudah kamu kuasai. Lanjut ke bab berikutnya.' : 'Baca ulang bagian yang masih terasa kurang jelas, lalu coba soal acak lainnya.'));
          const a = buat('a', 'btn btn-ghost btn-sm', 'Latihan lebih banyak untuk bab ini');
          a.href = `/materi/latihan/?bab=${babId}`;
          ring.append(a);
          isiCek.append(ring);
          const tandai = document.getElementById('tandai') as HTMLButtonElement | null;
          if (benar >= 2 && tandai && tandai.getAttribute('aria-pressed') !== 'true') {
            tandai.click();
            ring.append(buat('p', 'small', 'Bab ini otomatis ditandai selesai.'));
          }
          return;
        }
        isiCek.append(buat('p', 'small', `Soal ${i + 1} dari ${pilihan.length}`));
        isiCek.append(buat('p', 'tanya', s[3]));
        const wadah = buat('div', 'opsi');
        const urut = s[4].length === 2 ? (s[4][0] === 'Salah' || s[4][0]?.startsWith('Tidak') ? [s[4][1]!, s[4][0]!] : [...s[4]]) : kocok(s[4]);
        let sudah = false;
        for (const o of urut) {
          const b = buat('button', undefined, o);
          b.type = 'button';
          b.addEventListener('click', () => {
            if (sudah) return;
            sudah = true;
            const ok = o === s[4][0];
            if (ok) benar++;
            for (const x of wadah.querySelectorAll('button')) {
              x.disabled = true;
              if (x.textContent === s[4][0]) x.classList.add('benar');
            }
            if (!ok) b.classList.add('salah');
            const u = buat('div', 'umpan');
            u.append(buat('strong', undefined, ok ? 'Benar!' : `Belum tepat. Jawaban: ${s[4][0]}`));
            u.append(buat('p', 'small', s[5]));
            const lanjut = buat('button', 'btn btn-primary btn-sm', i + 1 >= pilihan.length ? 'Lihat skor' : 'Soal berikutnya');
            lanjut.type = 'button';
            lanjut.addEventListener('click', () => {
              i++;
              tampil();
            });
            isiCek.append(u, lanjut);
          });
          wadah.append(b);
        }
        isiCek.append(wadah);
      };
      tampil();
    } catch {
      cek.hidden = true;
    }
  }

  // ---- awal ----
  aturMode(baca('basmalla-cara-baca', 'gulir') === 'bagian' ? 'bagian' : 'gulir', false);
  if (baca('basmalla-fokus', '0') === '1') aturFokus(true);
  void siapkanCek();
}
