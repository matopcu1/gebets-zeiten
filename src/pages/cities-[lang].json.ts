import type { APIRoute, GetStaticPaths } from 'astro';
import { cities, cityName, COUNTRY_NAMES } from '../data/cities';
import { cityPath } from '../lib/routes';
import { LANGS, type Lang } from '../i18n/ui';

export const getStaticPaths: GetStaticPaths = () => LANGS.map((lang) => ({ params: { lang } }));

/** Ortsindex für Suche, Widget und Lieblingsstadt (n = Name, l = lat. Name, s = Region, h = Link, k = Schlüssel) */
export const GET: APIRoute = ({ params }) => {
  const lang = params.lang as Lang;
  const data = cities.map((c) => ({
    n: cityName(c, lang), l: c.name, s: `${c.state}, ${COUNTRY_NAMES[c.country][lang]}`, h: cityPath(lang, c),
    k: `${c.country}/${c.slug}`, a: c.lat, o: c.lng, z: c.tz, p: c.population,
  }));
  return new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};