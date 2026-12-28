import type { APIRoute } from 'astro';
import { MODUL, URL_INDUK, URL_WARIS } from '../data/situs';

export const GET: APIRoute = () => {
  const situs = MODUL === 'induk' ? URL_INDUK : URL_WARIS;
  const isi = ['User-agent: *', 'Allow: /', 'Disallow: /jadwal/daftar/', 'Disallow: /jadwal/terima/', '', `Sitemap: ${situs}/sitemap.xml`, ''].join('\n');
  return new Response(isi, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
