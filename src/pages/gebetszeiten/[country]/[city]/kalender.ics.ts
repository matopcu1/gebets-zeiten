import type { APIRoute, GetStaticPaths } from 'astro';
import { cities, type City } from '../../../../data/cities';
import { computeDay, ymdInTz, addDays, PRAYER_ORDER } from '../../../../lib/prayer';
import { COUNTRY_SLUG, cityPath } from '../../../../lib/routes';
import { PRAYER_NAMES } from '../../../../i18n/ui';
import { SITE_URL } from '../../../../config';

export const getStaticPaths: GetStaticPaths = () =>
  cities.map((city) => ({ params: { country: COUNTRY_SLUG[city.country].de, city: city.slug }, props: { city } }));

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/** Kalender-Abo: Gebetszeiten der nächsten 30 Tage (MWL) mit Erinnerung 10 Minuten vorher. */
export const GET: APIRoute = ({ props }) => {
  const city = (props as { city: City }).city;
  const place = { lat: city.lat, lng: city.lng, tz: city.tz };
  const today = ymdInTz(new Date(), city.tz);
  const now = stamp(new Date());
  const url = new URL(cityPath('de', city), SITE_URL).href;
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Gebets-Zeiten.de//Gebetszeiten//DE', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    `X-WR-CALNAME:Gebetszeiten ${city.name}`, `X-WR-TIMEZONE:${city.tz}`, 'REFRESH-INTERVAL;VALUE=DURATION:P1D', 'X-PUBLISHED-TTL:P1D',
  ];
  for (let i = 0; i < 30; i++) {
    const d = addDays(today, i);
    const t = computeDay(place, d);
    for (const k of PRAYER_ORDER) {
      const start = t[k];
      lines.push('BEGIN:VEVENT', `UID:${city.id}-${d.y}${d.m}${d.d}-${k}@gebets-zeiten.de`, `DTSTAMP:${now}`,
        `DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + 15 * 60000))}`,
        `SUMMARY:${PRAYER_NAMES.de[k][0]} (${city.name})`, `DESCRIPTION:Gebetszeit nach MWL – ${url}`, `URL:${url}`, 'TRANSP:TRANSPARENT',
        'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${PRAYER_NAMES.de[k][0]} in 10 Minuten`, 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT');
    }
  }
  lines.push('END:VCALENDAR');
  return new Response(lines.join('\r\n'), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};