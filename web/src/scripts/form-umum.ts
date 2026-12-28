// Formulir umum (relawan, kerja sama, kontak): validasi sederhana lalu kirim ke Netlify Forms lewat fetch.
for (const form of document.querySelectorAll<HTMLFormElement>('form.form-netlify')) {
  const umum = form.querySelector<HTMLElement>('.galat-umum')!;
  const sukses = form.querySelector<HTMLElement>('.sukses')!;
  const tombol = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const awal = tombol.textContent;

  const galat = (nama: string, pesan: string) => {
    const e = form.querySelector<HTMLElement>(`[data-galat="${nama}"]`);
    if (e) e.textContent = pesan;
    form.elements.namedItem(nama) instanceof HTMLElement && (form.elements.namedItem(nama) as HTMLElement).setAttribute('aria-invalid', pesan ? 'true' : 'false');
  };

  function periksa(): boolean {
    let ok = true;
    for (const el of form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('[required]')) {
      const nama = el.name;
      let pesan = '';
      if (el instanceof HTMLInputElement && el.type === 'checkbox') pesan = el.checked ? '' : 'Centang persetujuan untuk melanjutkan.';
      else if (!el.value.trim()) pesan = 'Wajib diisi.';
      else if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim())) pesan = 'Isi alamat email yang benar.';
      else if (el.type === 'tel' && !/^(\+?62|0)8[0-9]{7,12}$/.test(el.value.replace(/[\s-]/g, ''))) pesan = 'Isi nomor WhatsApp Indonesia, contoh 0812xxxxxxxx.';
      galat(nama, pesan);
      if (pesan) ok = false;
    }
    return ok;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    umum.hidden = true;
    if (!periksa()) {
      form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    tombol.disabled = true;
    tombol.textContent = 'Mengirim...';
    try {
      const res = await fetch('/', { method: 'POST', body: new FormData(form) });
      if (!res.ok) throw new Error(String(res.status));
      for (const el of [...form.children]) if (el !== sukses) (el as HTMLElement).hidden = true;
      sukses.hidden = false;
      sukses.focus();
    } catch {
      umum.textContent = 'Belum terkirim. Periksa koneksi lalu coba lagi, atau hubungi kami lewat kontak di bagian bawah halaman.';
      umum.hidden = false;
      tombol.disabled = false;
      tombol.textContent = awal;
    }
  });
  form.addEventListener('input', (ev) => {
    const n = (ev.target as HTMLInputElement).name;
    if (n) galat(n, '');
  });
}
