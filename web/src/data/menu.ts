// Struktur menu untuk kedua situs. Satu sumber untuk navbar desktop dan menu layar penuh di HP.
import { MODUL, URL_INDUK, URL_WARIS } from './situs';
import { fitur } from './fitur';

export interface Tautan {
  label: string;
  href: string;
  ket?: string;
}
export interface Grup {
  id: string;
  label: string;
  /** Jika ada, grup juga bisa diklik langsung ke halaman ini. */
  href?: string;
  anak?: Tautan[];
}
export interface Menu {
  grup: Grup[];
  cta: Tautan;
  masuk?: Tautan;
}

const center: Menu = {
  grup: [
    {
      id: 'tentang',
      label: 'Tentang Kami',
      href: '/tentang/',
      anak: [
        { label: 'Kisah kami', href: '/tentang/#kisah', ket: 'Dari mana kami mulai' },
        { label: 'Visi dan misi', href: '/tentang/#visi-misi', ket: 'Arah dan tujuan' },
        { label: 'Nilai kami', href: '/tentang/#nilai', ket: 'Pegangan dalam belajar' },
        { label: 'Pengurus dan ustadz', href: '/tentang/#pengurus', ket: 'Siapa di balik Basmalla Center' },
        { label: 'Mitra', href: '/tentang/#mitra', ket: 'Lembaga yang bekerja sama' },
      ],
    },
    {
      id: 'program',
      label: 'Program',
      href: '/program/',
      anak: [
        { label: 'Kajian dan seminar', href: '/jadwal/', ket: 'Kalender dan pendaftaran' },
        { label: 'Ilmu Waris', href: URL_WARIS, ket: 'Materi, latihan, dan kalkulator' },
        { label: 'Semua program', href: '/program/', ket: 'Yang ada dan yang akan datang' },
      ],
    },
    { id: 'publikasi', label: 'Publikasi', href: '/publikasi/' },
    {
      id: 'terlibat',
      label: 'Ikut Terlibat',
      href: '/ikut-terlibat/',
      anak: [
        { label: 'Daftar kajian', href: '/jadwal/', ket: 'Pilih acara dan daftar' },
        { label: 'Jadi pengajar atau relawan', href: '/ikut-terlibat/#relawan', ket: 'Bantu menyelenggarakan kajian' },
        { label: 'Kerja sama', href: '/ikut-terlibat/#kerja-sama', ket: 'Untuk sekolah, kampus, dan lembaga' },
        ...(fitur.donasi ? [{ label: 'Donasi, infaq, dan wakaf', href: '/donasi/', ket: 'Dukung program kami' }] : []),
      ],
    },
    { id: 'kontak', label: 'Hubungi Kami', href: '/kontak/' },
  ],
  cta: fitur.donasi ? { label: 'Donasi', href: '/donasi/' } : { label: 'Daftar Kajian', href: '/jadwal/' },
  masuk: fitur.masuk ? { label: 'Masuk ke akun', href: '/masuk/' } : undefined,
};

const waris: Menu = {
  grup: [
    { id: 'beranda', label: 'Beranda', href: '/' },
    { id: 'materi', label: 'Materi & Latihan', href: '/materi/' },
    { id: 'kalkulator', label: 'Kalkulator', href: '/kalkulator/' },
    {
      id: 'center',
      label: 'Basmalla Center',
      href: URL_INDUK,
      anak: [
        { label: 'Tentang Kami', href: `${URL_INDUK}/tentang/` },
        { label: 'Program', href: `${URL_INDUK}/program/` },
        { label: 'Hubungi Kami', href: `${URL_INDUK}/kontak/` },
      ],
    },
  ],
  cta: { label: 'Hitung waris', href: '/kalkulator/' },
};

export const menu: Menu = MODUL === 'induk' ? center : waris;
