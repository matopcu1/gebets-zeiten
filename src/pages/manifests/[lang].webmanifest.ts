import type { APIRoute } from 'astro';
import { home } from '../../lib/routes';

const META = {
  tr: {
    name: 'Gebets-Zeit.de – Namaz Vakitleri',
    short_name: 'Namaz Vakitleri',
    description: 'Almanya, Avusturya ve İsviçre için namaz vakitleri',
  },
  ar: {
    name: 'Gebets-Zeit.de – مواقيت الصلاة',
    short_name: 'مواقيت الصلاة',
    description: 'مواقيت الصلاة لألمانيا والنمسا وسويسرا',
  },
} as const;

export function getStaticPaths() {
  return [{ params: { lang: 'tr' } }, { params: { lang: 'ar' } }];
}

export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as 'tr' | 'ar';
  const m = META[lang];
  const url = home(lang);
  const body = {
    id: url,
    name: m.name,
    short_name: m.short_name,
    description: m.description,
    start_url: url,
    scope: '/',
    display: 'standalone',
    background_color: '#fcfaf9',
    theme_color: '#d42a3c',
    lang,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
  return new Response(JSON.stringify(body), {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
