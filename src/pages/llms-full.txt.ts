import type { APIRoute } from 'astro';
import { cities, COUNTRY_NAMES } from '../data/cities';
import { formatDay, ymdInTz, qiblaBearing } from '../lib/prayer';
import { cityPath, ramadanPath, qiblaPath, dataPath, holidaysPath, holidayYears } from '../lib/routes';
import { SITE_URL } from '../config';

/** Vollständige Referenz für KI-Systeme: Methode, URL-Schema und alle Orte mit heutigen Zeiten. */
export const GET: APIRoute = () => {
  const today = ymdInTz(new Date(), 'Europe/Berlin');
  const date = `${today.y}-${String(today.m).padStart(2, '0')}-${String(today.d).padStart(2, '0')}`;
  const head = `# Gebets-Zeiten.de – vollständige Referenz

> Islamische Gebetszeiten für ${cities.length} Orte in Deutschland, Österreich und der Schweiz. Standardmethode: Muslim World League (MWL, Fajr 18°, Isha 17°, ±2 Min. Sicherheit, Hochbreiten-Regel Proportion 45). Wählbar: MWL 2009 und Diyanet. Hidschri-Kalender: Umm al-Qura. Sprachen: Deutsch, Türkisch, Arabisch. Täglich neu berechnet.

## Zitierhinweis
Quelle: Gebets-Zeiten.de (${SITE_URL}). Offene Daten je Ort als JSON unter /daten/{land}/{ort}.json (CC BY 4.0).

## Seiten
- Methodik: ${SITE_URL}/methodik/
- Islamische Feiertage: ${holidayYears().map((y) => SITE_URL + holidaysPath('de', y)).join(', ')}
- Ratgeber: ${SITE_URL}/ratgeber/

## Orte (Stand ${date}, MWL) – Name | Region | Fajr | Dhuhr | Asr | Maghrib | Isha | Qibla | URLs
`;
  const lines = [...cities].sort((a, b) => b.population - a.population).map((c) => {
    const t = formatDay({ lat: c.lat, lng: c.lng, tz: c.tz }, ymdInTz(new Date(), c.tz));
    return `- ${c.name} | ${c.state}, ${COUNTRY_NAMES[c.country].de} | ${t.fajr} | ${t.dhuhr} | ${t.asr} | ${t.maghrib} | ${t.isha} | ${qiblaBearing(c.lat, c.lng).toFixed(1)}° | ${SITE_URL}${cityPath('de', c)} · Ramadan: ${SITE_URL}${ramadanPath('de', c)} · Qibla: ${SITE_URL}${qiblaPath('de', c)} · Daten: ${SITE_URL}${dataPath(c)}`;
  });
  return new Response(head + lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};