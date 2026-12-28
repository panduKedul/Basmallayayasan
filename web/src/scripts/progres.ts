// Kemajuan belajar disimpan di peramban pembaca (localStorage), tidak dikirim ke mana pun.
const KUNCI = 'basmalla-selesai';

function baca(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KUNCI) ?? '[]');
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function simpan(daftar: string[]): void {
  try {
    localStorage.setItem(KUNCI, JSON.stringify(daftar));
  } catch {
    // penyimpanan diblokir: kemajuan hanya berlaku di halaman ini
  }
}

let selesai = baca();

function segarkan(): void {
  for (const a of document.querySelectorAll<HTMLElement>('a[data-bab]')) {
    const id = a.dataset.bab ?? '';
    const sudah = selesai.includes(id);
    a.classList.toggle('card-selesai', sudah && a.classList.contains('card'));
    const lama = a.querySelector('.centang');
    if (sudah && !lama) {
      const c = document.createElement('span');
      c.className = 'centang';
      c.textContent = '✓';
      c.setAttribute('aria-label', 'sudah selesai');
      a.append(c);
    } else if (!sudah && lama) lama.remove();
  }

  const total = Number(document.getElementById('progres-total')?.dataset.total ?? 0);
  const bar = document.getElementById('progres-bar');
  const teks = document.getElementById('progres-teks');
  if (total > 0 && bar && teks) {
    const n = selesai.length > total ? total : selesai.length;
    bar.style.width = `${(n / total) * 100}%`;
    teks.textContent = `${n} dari ${total} bab selesai`;
  }

  const tombol = document.getElementById('tandai') as HTMLButtonElement | null;
  if (tombol) {
    const sudah = selesai.includes(tombol.dataset.bab ?? '');
    tombol.textContent = sudah ? 'Sudah selesai (klik untuk batal)' : 'Tandai bab ini selesai';
    tombol.setAttribute('aria-pressed', String(sudah));
  }
}

document.getElementById('tandai')?.addEventListener('click', (e) => {
  const id = (e.currentTarget as HTMLElement).dataset.bab ?? '';
  selesai = selesai.includes(id) ? selesai.filter((x) => x !== id) : [...selesai, id];
  simpan(selesai);
  segarkan();
});

segarkan();
