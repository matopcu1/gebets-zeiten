import type { APIRoute } from 'astro';
import { LANGS, type Lang } from '../../../i18n/ui';
import { cities, cityName, type City } from '../../../data/cities';
import { cityPath } from '../../../lib/routes';

export function getStaticPaths() {
  return LANGS.flatMap((lang) =>
    cities.map((city) => ({
      params: { lang, slug: `${city.country.toLowerCase()}-${city.slug}` },
      props: { lang, city },
    })),
  );
}

const APP_TEXT: Record<Lang, (name: string) => { name: string; description: string }> = {
  de: (n) => ({
    name: `Gebetszeiten ${n}`,
    description: `Gebetszeiten heute für ${n} nach MWL, MWL 2009 und Diyanet`,
  }),
  tr: (n) => ({
    name: `${n} Namaz Vakitleri`,
    description: `${n} için bugünkü namaz vakitleri (MWL, MWL 2009, Diyanet)`,
  }),
  ar: (n) => ({
    name: `مواقيت الصلاة في ${n}`,
    description: `مواقيت الصلاة اليوم في ${n} (MWL، Diyanet)`,
  }),
};

export const GET: APIRoute = ({ props }) => {
  const { lang, city } = props as { lang: Lang; city: City };
  const name = cityName(city, lang);
  const url = cityPath(lang, city);
  const text = APP_TEXT[lang](name);
  const body = {
    id: url,
    name: text.name,
    short_name: name,
    description: text.description,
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
