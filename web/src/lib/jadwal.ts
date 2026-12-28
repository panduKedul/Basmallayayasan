import data from '../data/jadwal.json';
import { URL_INDUK } from '../data/situs';

export interface Acara {
  id: string;
  judul: string;
  jenis: 'kajian' | 'seminar' | 'kelas';
  tanggal: string; // YYYY-MM-DD
  mulai: string; // HH:MM, waktu Indonesia Barat (WIB)
  selesai: string;
  tempat: string;
  mode: 'luring' | 'daring';
  pemateri: string;
  deskripsi?: string;
  /** Biaya per peserta dalam rupiah; 0 = gratis. */
  biaya: number;
  /** Batas peserta; 0 = tanpa batas. */
  kuota: number;
  /** Jalur banner, mis. /foto/kajian-waris.webp (hasil `npm run foto`); kosong = banner bawaan. */
  foto: string;
  contoh?: boolean;
}

export const acara: Acara[] = (data as Acara[]).slice().sort((a, b) => (a.tanggal + a.mulai).localeCompare(b.tanggal + b.mulai));

const bulanPendek = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const bulanPanjang = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const hari = ['Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export const labelJenis: Record<Acara['jenis'], string> = { kajian: 'Kajian', seminar: 'Seminar', kelas: 'Kelas' };

export function labelBiaya(a: Pick<Acara, 'biaya'>): string {
  return a.biaya > 0 ? `Rp${a.biaya.toLocaleString('id-ID')}` : 'Gratis';
}

/** Alamat halaman pendaftaran acara (berformulir, tanpa layanan pihak ketiga). */
export const tautanDaftar = (id: string) => `/jadwal/daftar/${id}/`;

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

export function utc(iso: string, jam: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const [hh, mm] = jam.split(':').map(Number) as [number, number];
  const t = new Date(Date.UTC(y, m - 1, d, hh - 7, mm)); // WIB = UTC+7
  const p = (n: number) => String(n).padStart(2, '0');
  return `${t.getUTCFullYear()}${p(t.getUTCMonth() + 1)}${p(t.getUTCDate())}T${p(t.getUTCHours())}${p(t.getUTCMinutes())}00Z`;
}

function blokAcara(a: Acara): string[] {
  return [
    'BEGIN:VEVENT',
    `UID:${a.id}@basmalla`,
    `DTSTAMP:${utc(a.tanggal, '00:00')}`,
    `DTSTART:${utc(a.tanggal, a.mulai)}`,
    `DTEND:${utc(a.tanggal, a.selesai)}`,
    `SUMMARY:${esc(a.judul)}`,
    `LOCATION:${esc(a.tempat)}`,
    `DESCRIPTION:${esc(`Pemateri: ${a.pemateri}\nInfo: ${URL_INDUK}/jadwal/`)}`,
    'END:VEVENT',
  ];
}

function bungkusIcs(isi: string[], nama: string): string {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Basmalla Center//Jadwal//ID', 'CALSCALE:GREGORIAN', `X-WR-CALNAME:${esc(nama)}`, 'X-WR-TIMEZONE:Asia/Jakarta', ...isi, 'END:VCALENDAR'].join('\r\n') + '\r\n';
}

export function buatIcs(a: Acara): string {
  return bungkusIcs(blokAcara(a), a.judul);
}

/** Satu berkas berisi semua acara, untuk langganan kalender (Google/Apple). */
export function buatIcsSemua(daftar: Acara[]): string {
  return bungkusIcs(daftar.flatMap(blokAcara), 'Jadwal Kajian Basmalla Center');
}

const hostInduk = URL_INDUK.replace(/^https:\/\//, '');

/** Tautan tambah-ke-kalender. Google membuka formulir acara yang sudah terisi; Apple/Outlook memakai berkas .ics. */
export function tautanKalender(a: Acara) {
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: a.judul,
    dates: `${utc(a.tanggal, a.mulai)}/${utc(a.tanggal, a.selesai)}`,
    details: `Pemateri: ${a.pemateri}\nInfo: ${URL_INDUK}/jadwal/`,
    location: a.tempat,
    ctz: 'Asia/Jakarta',
  });
  const ics = `${URL_INDUK}/jadwal/${a.id}.ics`;
  return {
    google: `https://calendar.google.com/calendar/render?${q.toString()}`,
    apple: `webcal://${hostInduk}/jadwal/${a.id}.ics`,
    outlook: `https://outlook.live.com/calendar/0/deeplink/compose?${new URLSearchParams({ path: '/calendar/action/compose', rru: 'addevent', subject: a.judul, startdt: `${a.tanggal}T${a.mulai}:00+07:00`, enddt: `${a.tanggal}T${a.selesai}:00+07:00`, location: a.tempat, body: `Pemateri: ${a.pemateri}` }).toString()}`,
    ics: `/jadwal/${a.id}.ics`,
    icsAbsolut: ics,
  };
}

export const langgananSemua = {
  google: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(`webcal://${hostInduk}/jadwal/semua.ics`)}`,
  apple: `webcal://${hostInduk}/jadwal/semua.ics`,
  ics: '/jadwal/semua.ics',
};
