import type { APIRoute } from 'astro';
import { defaultImage } from '../../lib/og-image';

export const GET: APIRoute = async () =>
  new Response(await defaultImage(), { headers: { 'Content-Type': 'image/png' } });
