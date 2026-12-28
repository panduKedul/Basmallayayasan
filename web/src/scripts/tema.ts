const root = document.documentElement;
const tombol = document.getElementById('tema');

function aktif(): 'gelap' | 'terang' {
  const t = root.getAttribute('data-tema');
  if (t === 'gelap' || t === 'terang') return t;
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang';
}

tombol?.addEventListener('click', () => {
  const baru = aktif() === 'gelap' ? 'terang' : 'gelap';
  root.setAttribute('data-tema', baru);
  try {
    localStorage.setItem('tema', baru);
  } catch {
    // penyimpanan diblokir: tema tetap berlaku untuk halaman ini
  }
});
