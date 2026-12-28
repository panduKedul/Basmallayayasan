import data from '../data/jadwal.json';

export interface Acara {
  id: string;
  judul: string;
  jenis: 'kajian' | 'seminar';
  tanggal: string; // YYYY-MM-DD
  mulai: string; // HH:MM, waktu Indonesia Barat (WIB)
  selesai: string;
  tempat: string;
  mode: 'luring' | 'daring';
  pemateri: string;
  daftar: string; // tautan pendaftaran https, boleh kosong
  contoh?: boolean;
}

export const acara: Acara[] = (data as Acara[]).slice().sort((a, b) => (a.tanggal + a.mulai).localeCompare(b.tanggal + b.mulai));

const bulanPendek = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const bulanPanjang = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const hari = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function pecahTanggal(iso: string) {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return { y, m, d, bulanPendek: bulanPendek[m - 1]!, bulanPanjang: bulanPanjang[m - 1]!, hari: hari[dow]! };
}

/** Tautan pendaftaran hanya diterima bila berskema https. */
export function tautanAman(u: string): string | null {
  try {
    const url = new URL(u);
    return url.protocol === 'https:' ? url.href : null;
  } catch {
    return null;
  }
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

function utc(iso: string, jam: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const [hh, mm] = jam.split(':').map(Number) as [number, number];
  const t = new Date(Date.UTC(y, m - 1, d, hh - 7, mm)); // WIB = UTC+7
  const p = (n: number) => String(n).padStart(2, '0');
  return `${t.getUTCFullYear()}${p(t.getUTCMonth() + 1)}${p(t.getUTCDate())}T${p(t.getUTCHours())}${p(t.getUTCMinutes())}00Z`;
}

export function buatIcs(a: Acara): string {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Yayasan Basmalla//Jadwal//ID',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${a.id}@basmalla`,
    `DTSTAMP:${utc(a.tanggal, '00:00')}`,
    `DTSTART:${utc(a.tanggal, a.mulai)}`,
    `DTEND:${utc(a.tanggal, a.selesai)}`,
    `SUMMARY:${esc(a.judul)}`,
    `LOCATION:${esc(a.tempat)}`,
    `DESCRIPTION:${esc(`Pemateri: ${a.pemateri}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}
