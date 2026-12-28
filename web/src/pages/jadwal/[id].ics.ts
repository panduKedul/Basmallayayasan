import type { APIRoute } from 'astro';
import { acara, buatIcs } from '../../lib/jadwal';

export function getStaticPaths() {
  return acara.map((a) => ({ params: { id: a.id }, props: { a } }));
}

export const GET: APIRoute = ({ props }) => {
  const a = props.a as (typeof acara)[number];
  return new Response(buatIcs(a), {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
