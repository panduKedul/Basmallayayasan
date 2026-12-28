import type { APIRoute } from 'astro';
import { acara, buatIcsSemua } from '../../lib/jadwal';

export const GET: APIRoute = () =>
  new Response(buatIcsSemua(acara), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
