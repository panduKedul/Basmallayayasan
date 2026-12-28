import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { MODUL, URL_INDUK, URL_WARIS } from '../data/situs';

export const GET: APIRoute = async () => {
  const situs = MODUL === 'induk' ? URL_INDUK : URL_WARIS;
  const jalur = MODUL === 'induk' ? ['/', '/tentang/', '/program/', '/publikasi/', '/ikut-terlibat/', '/jadwal/', '/kontak/', '/privasi/'] : ['/', '/materi/', '/materi/latihan/', '/kalkulator/'];
  if (MODUL === 'waris') for (const m of await getCollection('materi')) jalur.push(`/materi/${m.id}/`);
  const isi =
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    jalur.map((j) => `  <url><loc>${situs}${j}</loc></url>`).join('\n') +
    '\n</urlset>\n';
  return new Response(isi, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
