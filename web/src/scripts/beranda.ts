// Gerak beranda: paralaks mengikuti kursor dan kemunculan bagian saat digulir.
const kurangiGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hero = document.getElementById('hero');

if (hero && !kurangiGerak) {
  for (const el of hero.querySelectorAll<HTMLElement>('.melayang')) el.style.setProperty('--l', el.dataset.lapis ?? '1');
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--px', String(((e.clientX - r.left) / r.width - 0.5) * 2));
    hero.style.setProperty('--py', String(((e.clientY - r.top) / r.height - 0.5) * 2));
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.setProperty('--px', '0');
    hero.style.setProperty('--py', '0');
  });
}

if (!kurangiGerak && 'IntersectionObserver' in window) {
  const bagian = [...document.querySelectorAll<HTMLElement>('main > section:not(.hero)')];
  const io = new IntersectionObserver(
    (entri) => {
      for (const e of entri) {
        if (e.isIntersecting) {
          e.target.classList.add('masuk');
          io.unobserve(e.target);
        }
      }
    },
    { threshold: 0.12 },
  );
  for (const s of bagian) {
    s.classList.add('reveal');
    io.observe(s);
  }
}
