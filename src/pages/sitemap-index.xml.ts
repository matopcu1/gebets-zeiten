import type { APIRoute } from 'astro';
import { allPages } from '../lib/routes';
import { SITE_URL } from '../config';

export const CHUNK = 5000;
/** Sitemap-Index – verweist auf die einzelnen Sitemap-Dateien (je max. 5.000 Seiten). */
export const GET: APIRoute = () => {
  const n = Math.ceil(allPages().length / CHUNK);
  const now = new Date().toISOString();
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${Array.from({ length: n }, (_, i) => `<sitemap><loc>${SITE_URL}/sitemap-${i}.xml</loc><lastmod>${now}</lastmod></sitemap>`).join('\n')}\n</sitemapindex>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};