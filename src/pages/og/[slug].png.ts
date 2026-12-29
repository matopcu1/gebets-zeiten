import type { APIRoute, GetStaticPaths } from 'astro';
import { cities, type City } from '../../data/cities';
import { cityImage } from '../../lib/og-image';

export const getStaticPaths: GetStaticPaths = () =>
  cities.filter((c) => c.tier === 'A').map((city) => ({ params: { slug: `${city.country.toLowerCase()}-${city.slug}` }, props: { city } }));

export const GET: APIRoute = async ({ props }) =>
  new Response(await cityImage((props as { city: City }).city), { headers: { 'Content-Type': 'image/png' } });