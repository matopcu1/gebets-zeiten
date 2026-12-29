import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
import { cities } from '../src/data/cities.ts';
const DIR = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/diyanet-official';
const MAP = { BERLIN: ['DE', 'berlin'], HAMBURG: ['DE', 'hamburg'], KIEL: ['DE', 'kiel'], KOLN: ['DE', 'koeln'], STUTTGART: ['DE', 'stuttgart'], WIEN: ['AT', 'wien'], GRAZ: ['AT', 'graz'] };
const name = process.argv[2] || 'BERLIN';
const [cc, slug] = MAP[name];
const c = cities.find((x) => x.country === cc && x.slug === slug);
const { days } = JSON.parse(fs.readFileSync(`${DIR}/${name}.json`, 'utf8'));
const toUTC = (date, hhmm) => { // lokale Zeit -> UTC-ms
  const [y, m, d] = date.split('-').map(Number); const [h, mi] = hhmm.split(':').map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const off = new Date(guess).toLocaleString('en-US', { timeZone: c.tz, hour12: false, hour: '2-digit' });
  const lh = +off % 24; let diff = lh - new Date(guess).getUTCHours(); if (diff < -12) diff += 24; if (diff > 12) diff -= 24;
  return guess - diff * 3600000;
};
const H = -0.865, DH = 0.5;
console.log('date       nightM  fajrGap  ratioF   ang18ratio | nightE  ishaGap ratioI  ang16ratio');
for (const [date, off] of Object.entries(days)) {
  const [y, m, d] = date.split('-').map(Number);
  if (m < 4 || m > 9 || d % 4) continue;
  const s = sunFor(y, m, d, c.lat, c.lng, DH), p = sunFor(y, m, d - 1, c.lat, c.lng, DH), n = sunFor(y, m, d + 1, c.lat, c.lng, DH);
  const rise = s.at(H, false), set = s.at(H, true), prevSet = p.at(H, true), nextRise = n.at(H, false);
  const Nm = rise - prevSet, Ne = nextRise - set;
  const f = toUTC(date, off[0]), i = toUTC(date, off[5]);
  let fi = i; if (fi < set) fi += 86400000;
  const f18 = s.at(-18, false), i16 = s.at(-16, true);
  console.log(`${date}  ${(Nm / 60000).toFixed(0).padStart(4)}  ${((rise - f) / 60000).toFixed(0).padStart(6)}  ${((rise - f) / Nm).toFixed(3)}  ${f18 ? ((rise - f18) / Nm).toFixed(3) : '  -  '}    | ${(Ne / 60000).toFixed(0).padStart(4)}  ${((fi - set) / 60000).toFixed(0).padStart(6)}  ${((fi - set) / Ne).toFixed(3)}  ${i16 ? ((i16 - set) / Ne).toFixed(3) : '  -  '}`);
}
