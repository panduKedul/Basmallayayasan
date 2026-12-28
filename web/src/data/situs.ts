// Satu repositori, dua situs Netlify. Mode dipilih lewat variabel lingkungan PUBLIC_MODUL di dasbor Netlify:
//   waris (bawaan) = situs modul Ilmu Waris, induk = halaman induk yayasan berisi kartu modul.
export const MODUL: 'waris' | 'induk' = import.meta.env.PUBLIC_MODUL === 'induk' ? 'induk' : 'waris';
export const URL_WARIS = 'https://basmallawaris.netlify.app';
export const URL_INDUK = 'https://yayasanbasmalla.netlify.app';
