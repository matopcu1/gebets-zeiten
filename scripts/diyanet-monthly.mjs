// Analyse: offizielle Diyanet-Zeiten vs. unsere Diyanet-Berechnung, je Monat.
import fs from 'node:fs';
import { finalTimes } from '../src/lib/engine.ts';
import { cities } from '../src/data/cities.ts';
const DIR = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/diyanet-official';
const MAP = { BERLIN: ['DE', 'berlin'], HAMBURG: ['DE', 'hamburg'], FRANKFURT: ['DE', 'frankfurt-am-main'], KOLN: ['DE', 'koeln'], DRESDEN: ['DE', 'dresden'], KIEL: ['DE', 'kiel'], STUTTGART: ['DE', 'stuttgart'], GRAZ: ['AT', 'graz'], WIEN: ['AT', 'wien'] };
const keys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const mins = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const hm = (d, tz) => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d); return +p.find((x) => x.type === 'hour').value * 60 + +p.find((x) => x.type === 'minute').value; };
const tot = Object.fromEntries(keys.map((k) => [k, []]));
for (const [name, [cc, slug]] of Object.entries(MAP)) {
  const f = `${DIR}/${name}.json`; if (!fs.existsSync(f)) continue;
  const { days } = JSON.parse(fs.readFileSync(f, 'utf8'));
  const c = cities.find((x) => x.country === cc && x.slug === slug);
  const byM = {};
  for (const [date, off] of Object.entries(days)) {
    const [y, m, d] = date.split('-').map(Number);
    const t = finalTimes({ lat: c.lat, lng: c.lng, tz: c.tz }, { y, m, d }, 'diyanet');
    keys.forEach((k, i) => {
      let diff = hm(t[k], c.tz) - mins(off[i]); if (Math.abs(diff) > 600) diff -= Math.sign(diff) * 1440;
      ((byM[k] ??= {})[`${y}-${m}`] ??= []).push(diff); tot[k].push(diff);
    });
  }
  console.log(`\n${name} (${c.lat}, ${c.lng})`);
  for (const k of ['fajr', 'isha', 'maghrib', 'sunrise']) console.log(' ', k.padEnd(8), Object.entries(byM[k]).map(([mo, a]) => `${mo.slice(2)}:${(a.reduce((p, q) => p + q, 0) / a.length).toFixed(1)}`).join(' '));
}
console.log('\nGESAMT');
for (const k of keys) { const a = tot[k]; console.log(' ', k.padEnd(8), `exakt ${(a.filter((v) => !v).length / a.length * 100).toFixed(0)}%  ±1 ${(a.filter((v) => Math.abs(v) <= 1).length / a.length * 100).toFixed(0)}%  max ${Math.max(...a.map(Math.abs))}`); }
