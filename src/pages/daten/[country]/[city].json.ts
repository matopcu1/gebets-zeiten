import type { APIRoute, GetStaticPaths } from 'astro';
import { cities, type City } from '../../../data/cities';
import { formatDay, ymdInTz, addDays, isoDate, qiblaBearing } from '../../../lib/prayer';
import { COUNTRY_SLUG, cityPath } from '../../../lib/routes';
import { SITE_URL } from '../../../config';

export const getStaticPaths: GetStaticPaths = () =>
  cities.map((city) => ({ params: { country: COUNTRY_SLUG[city.country].de, city: city.slug }, props: { city } }));

/** Offene Daten: Gebetszeiten der nächsten 30 Tage (MWL & Diyanet) als JSON. Lizenz: CC BY 4.0, Quelle Gebets-Zeiten.de */
export const GET: APIRoute = ({ props }) => {
  const c = (props as { city: City }).city;
  const place = { lat: c.lat, lng: c.lng, tz: c.tz };
  const today = ymdInTz(new Date(), c.tz);
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = addDays(today, i);
    return { date: isoDate(d), mwl: formatDay(place, d, 'de-DE', 'mwl'), diyanet: formatDay(place, d, 'de-DE', 'diyanet') };
  });
  const body = {
    source: 'Gebets-Zeiten.de', url: new URL(cityPath('de', c), SITE_URL).href, license: 'CC BY 4.0', generated: new Date().toISOString(),
    place: { name: c.name, state: c.state, country: c.country, lat: c.lat, lng: c.lng, timezone: c.tz, geonamesId: c.id },
    method: { mwl: 'Muslim World League: Fajr 18°, Isha 17°', diyanet: 'Diyanet: Fajr 18°, Isha 16°, Temkin' },
    qibla: { bearing: +qiblaBearing(c.lat, c.lng).toFixed(2) },
    days,
  };
  return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};