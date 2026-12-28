// Menu: submenu desktop (hover, fokus, klik) dan menu layar penuh di HP (hamburger).
const burger = document.getElementById('burger') as HTMLButtonElement | null;
const panel = document.getElementById('menu-penuh') as HTMLElement | null;
const tutup = document.getElementById('mp-tutup') as HTMLButtonElement | null;

if (burger && panel && tutup) {
  const fokusan = () => [...panel.querySelectorAll<HTMLElement>('a[href], button, summary')].filter((e) => !e.closest('details:not([open]) ul'));
  let terakhir: HTMLElement | null = null;

  const buka = () => {
    terakhir = document.activeElement as HTMLElement | null;
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add('terbuka'));
    burger.setAttribute('aria-expanded', 'true');
    burger.classList.add('x');
    document.documentElement.classList.add('menu-terbuka');
    tutup.focus();
  };
  const tutupMenu = () => {
    panel.classList.remove('terbuka');
    burger.setAttribute('aria-expanded', 'false');
    burger.classList.remove('x');
    document.documentElement.classList.remove('menu-terbuka');
    const selesai = () => {
      panel.hidden = true;
    };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) selesai();
    else setTimeout(selesai, 260);
    terakhir?.focus();
  };

  burger.addEventListener('click', () => (panel.hidden ? buka() : tutupMenu()));
  tutup.addEventListener('click', tutupMenu);
  panel.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) {
      // tautan ke bagian halaman yang sama: tutup menu supaya halaman terlihat
      document.documentElement.classList.remove('menu-terbuka');
      panel.hidden = true;
      panel.classList.remove('terbuka');
      burger.setAttribute('aria-expanded', 'false');
      burger.classList.remove('x');
    }
  });
  panel.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab') return;
    const f = fokusan();
    const awal = f[0];
    const akhir = f[f.length - 1];
    if (!awal || !akhir) return;
    if (e.shiftKey && document.activeElement === awal) {
      e.preventDefault();
      akhir.focus();
    } else if (!e.shiftKey && document.activeElement === akhir) {
      e.preventDefault();
      awal.focus();
    }
  });
  // Layar melebar: menu layar penuh tidak relevan lagi.
  matchMedia('(min-width: 960px)').addEventListener('change', (e) => {
    if (e.matches && !panel.hidden) tutupMenu();
  });
}

// Submenu desktop: hover/fokus ditangani CSS; tombol panah untuk layar sentuh dan pembaca layar.
const grup = [...document.querySelectorAll<HTMLElement>('.menu-utama li.ada-anak')];
const tutupSemua = (kecuali?: HTMLElement) => {
  for (const li of grup) {
    if (li === kecuali) continue;
    li.classList.remove('terbuka');
    li.querySelector('.buka-sub')?.setAttribute('aria-expanded', 'false');
  }
};
for (const li of grup) {
  const tombol = li.querySelector<HTMLButtonElement>('.buka-sub');
  tombol?.addEventListener('click', (e) => {
    e.stopPropagation();
    const buka = !li.classList.contains('terbuka');
    tutupSemua(li);
    li.classList.toggle('terbuka', buka);
    tombol.setAttribute('aria-expanded', String(buka));
  });
  li.addEventListener('mouseenter', () => tutupSemua(li));
  // Papan ketik (pola disclosure): Enter pada tombol panah membuka submenu, Esc menutup dan mengembalikan fokus ke tombol.
  li.addEventListener('focusout', (e) => {
    if (li.contains(e.relatedTarget as Node | null)) return;
    li.classList.remove('terbuka');
    tombol?.setAttribute('aria-expanded', 'false');
  });
}
document.addEventListener('click', () => tutupSemua());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const terbuka = grup.find((li) => li.classList.contains('terbuka'));
    tutupSemua();
    terbuka?.querySelector<HTMLElement>('.buka-sub')?.focus();
    if (panel && !panel.hidden) burger?.click();
  }
});
