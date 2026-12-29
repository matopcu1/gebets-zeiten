import type { APIRoute, GetStaticPaths } from 'astro';
import { allPages } from '../lib/routes';
import { SITE_URL } from '../config';
import { CHUNK } from './sitemap-index.xml';

export const getStaticPaths: GetStaticPaths = () =>
  Array.from({ length: Math.ceil(allPages().length / CHUNK) }, (_, i) => ({ params: { n: String(i) } }));

const esc = (s: string) => s.replace(/&/g, '&amp;');
/** Sitemap mit hreflang-Verweisen (xhtml:link) für alle Sprachversionen. */
export const GET: APIRoute = ({ params }) => {
  const i = Number(params.n);
  const now = new Date().toISOString().slice(0, 10);
  const pages = allPages().slice(i * CHUNK, (i + 1) * CHUNK);
  const urls = pages.map((p) => {
    const links = p.alternates
      ? Object.entries(p.alternates).map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${esc(SITE_URL + u)}"/>`).join('') +
        `<xhtml:link rel="alternate" hreflang="x-default" href="${esc(SITE_URL + p.alternates.de)}"/>`
      : '';
    return `<url><loc>${esc(SITE_URL + p.path)}</loc><lastmod>${now}</lastmod><changefreq>${p.changefreq}</changefreq><priority>${p.priority.toFixed(1)}</priority>${links}</url>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};