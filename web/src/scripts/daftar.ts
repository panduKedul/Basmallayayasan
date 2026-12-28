// Formulir pendaftaran acara. Dikirim ke Netlify Forms (satu formulir per acara) lewat fetch;
// tanpa JavaScript formulir tetap terkirim lewat POST biasa ke /jadwal/terima/.
const form = document.getElementById('form-daftar') as HTMLFormElement | null;

if (form) {
  const kirim = document.getElementById('kirim') as HTMLButtonElement;
  const umum = document.getElementById('galat-umum') as HTMLElement;
  const sukses = document.getElementById('sukses') as HTMLElement;
  const MAKS_BERKAS = 5 * 1024 * 1024;

  const field = (n: string) => form.elements.namedItem(n) as HTMLInputElement | HTMLSelectElement | null;
  const tampilGalat = (nama: string, pesan: string) => {
    const e = form.querySelector<HTMLElement>(`[data-galat="${nama}"]`);
    if (e) e.textContent = pesan;
    field(nama)?.setAttribute('aria-invalid', pesan ? 'true' : 'false');
  };

  function periksa(): boolean {
    let ok = true;
    const aturan: [string, (v: string) => string][] = [
      ['nama', (v) => (v.trim().length < 3 ? 'Isi nama lengkap (minimal 3 huruf).' : '')],
      ['email', (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Isi alamat email yang benar.')],
      ['whatsapp', (v) => (/^(\+?62|0)8[0-9]{7,12}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Isi nomor WhatsApp Indonesia, contoh 0812xxxxxxxx.')],
      ['kota', (v) => (v.trim().length < 2 ? 'Isi kota domisili.' : '')],
      ['status', (v) => (v === '' ? 'Pilih salah satu.' : '')],
    ];
    for (const [nama, cek] of aturan) {
      const pesan = cek(field(nama)?.value ?? '');
      tampilGalat(nama, pesan);
      if (pesan) ok = false;
    }
    const setuju = field('setuju') as HTMLInputElement;
    tampilGalat('setuju', setuju.checked ? '' : 'Centang persetujuan untuk melanjutkan.');
    if (!setuju.checked) ok = false;

    const bukti = field('bukti') as HTMLInputElement | null;
    if (bukti) {
      const f = bukti.files?.[0];
      const pesan = f && f.size > MAKS_BERKAS ? 'Berkas lebih dari 5 MB.' : '';
      tampilGalat('bukti', pesan);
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
    kirim.disabled = true;
    const teksAwal = kirim.textContent;
    kirim.textContent = 'Mengirim...';
    try {
      const res = await fetch('/', { method: 'POST', body: new FormData(form) });
      if (!res.ok) throw new Error(String(res.status));
      form.hidden = true;
      (document.getElementById('sukses-nama') as HTMLElement).textContent = (field('nama') as HTMLInputElement).value.trim();
      sukses.hidden = false;
      sukses.focus();
      sukses.scrollIntoView({ block: 'center' });
    } catch {
      umum.textContent = 'Pendaftaran belum terkirim. Periksa koneksi lalu coba lagi, atau hubungi panitia lewat kontak di bagian bawah halaman.';
      umum.hidden = false;
      kirim.disabled = false;
      kirim.textContent = teksAwal;
    }
  });

  form.addEventListener('input', (e) => {
    const n = (e.target as HTMLInputElement).name;
    if (n) tampilGalat(n, '');
  });
}
