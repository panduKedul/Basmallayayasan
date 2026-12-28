// Kontak dan media sosial Basmalla Center. Isi nilai kosong ('') yang belum ada; footer menampilkan
// "Segera diumumkan" untuk kontak kosong dan menonaktifkan ikon media sosial yang tautannya masih kosong.
export const kontak = {
  namaPic: 'Admin Basmalla Center',
  peran: 'Layanan peserta dan kerja sama',
  email: '',
  whatsapp: '', // format internasional tanpa +, contoh: 6281234567890
  telepon: '',
  alamat: '',
  jam: '',
};

export type Sosial = 'instagram' | 'youtube' | 'facebook' | 'tiktok' | 'whatsapp' | 'telegram';

export const sosial: { id: Sosial; nama: string; url: string }[] = [
  { id: 'instagram', nama: 'Instagram', url: '' },
  { id: 'youtube', nama: 'YouTube', url: '' },
  { id: 'facebook', nama: 'Facebook', url: '' },
  { id: 'tiktok', nama: 'TikTok', url: '' },
  { id: 'telegram', nama: 'Telegram', url: '' },
];

/** Tautan WhatsApp resmi (wa.me) dari nomor di atas, atau kosong bila belum diisi. */
export const tautanWa = kontak.whatsapp ? `https://wa.me/${kontak.whatsapp.replace(/\D/g, '')}` : '';
