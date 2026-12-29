// Prüft, ob die Zeiten im gebauten HTML exakt der Berechnung entsprechen (Stichprobe über alle Seitentypen).
// Aufruf: npx tsx scripts/check-site-times.mjs
import fs from 'node:fs';
import { cities } from '../src/data/cities.ts';
import { formatDay, ymdInTz, monthRows } from '../src/lib/prayer.ts';
import { cityPath, monthPath, monthList } from '../src/lib/routes.ts';

const sample = [...cities].sort(() => 0.5 - Math.random()).slice(0, 60).concat(cities.filter((c) => ['berlin', 'wien', 'zuerich', 'muenchen', 'hamburg'].includes(c.slug)));
let checked = 0, bad = [];
for (const c of sample) {
  const f = `dist${cityPath('de', c)}index.html`;
  const html = fs.readFileSync(f, 'utf8');
  const buildDate = html.match(/data-date="(\d{4})-(\d{2})-(\d{2})"/);
  const d = { y: +buildDate[1], m: +buildDate[2], d: +buildDate[3] };
  const t = formatDay({ lat: c.lat, lng: c.lng, tz: c.tz }, d, 'de-DE');
  for (const k of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
    const m = html.match(new RegExp(`class="card-time" data-time="${k}"[^>]*>([0-9:]+)<`));
    checked++;
    if (!m || m[1] !== t[k]) bad.push(`${c.slug} ${k}: html ${m?.[1]} engine ${t[k]}`);
  }
  // Monatsseite (Tier A)
  if (c.tier === 'A') {
    const { y, m } = monthList()[1];
    const mh = fs.readFileSync(`dist${monthPath('de', c, y, m)}index.html`, 'utf8');
    const rows = monthRows({ lat: c.lat, lng: c.lng, tz: c.tz }, y, m, 'de-DE');
    const r15 = rows[14];
    const rowHtml = mh.match(new RegExp(`data-ymd="${y}-${m}-15">(.*?)</tr>`))[1];
    const cells = [...rowHtml.matchAll(/data-c="(\w+)">([0-9:]+)</g)].map((x) => [x[1], x[2]]);
    for (const [k, v] of cells) { checked++; if (r15.times[k] !== v) bad.push(`${c.slug} month ${k}: ${v} vs ${r15.times[k]}`); }
  }
  // Zeitzone
  if (c.country === 'AT' && c.tz !== 'Europe/Vienna') bad.push(`${c.slug} tz ${c.tz}`);
  if (c.country === 'CH' && c.tz !== 'Europe/Zurich') bad.push(`${c.slug} tz ${c.tz}`);
}
const tzs = [...new Set(cities.map((c) => `${c.country}:${c.tz}`))];
console.log('Zeitzonen in Daten:', tzs.join(', '));
console.log(`Geprüfte Werte: ${checked}, Abweichungen: ${bad.length}`);
console.log(bad.slice(0, 20).join('\n'));
