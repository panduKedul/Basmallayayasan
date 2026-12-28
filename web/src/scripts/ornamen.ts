// Membuat bintang/berlian dekoratif. Posisi, ukuran, dan jeda animasi diacak lewat properti CSS (aman untuk CSP).
const wadah = document.getElementById('orn-bintang');
if (wadah && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const jumlah = innerWidth < 720 ? 22 : 44;
  for (let i = 0; i < jumlah; i++) {
    const b = document.createElement('i');
    b.className = Math.random() < 0.22 ? 'bt besar' : 'bt';
    b.style.setProperty('--x', `${Math.random() * 100}%`);
    b.style.setProperty('--y', `${Math.random() * 100}%`);
    b.style.setProperty('--u', `${(1.5 + Math.random() * 2.5).toFixed(1)}px`);
    b.style.setProperty('--d', `${(Math.random() * -9).toFixed(1)}s`);
    b.style.setProperty('--t', `${(4 + Math.random() * 6).toFixed(1)}s`);
    wadah.append(b);
  }
}
