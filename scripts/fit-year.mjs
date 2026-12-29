import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const city = process.argv[2] ?? 'berlin', method = process.argv[3] ?? 'Mwl2009';
const [lat, lng] = { berlin: [52.52, 13.405], zuerich: [47.377, 8.541], wien: [48.208, 16.373], muenchen: [48.137, 11.575], hamburg: [53.551, 9.994] }[city];
const rows = JSON.parse(fs.readFileSync(`${dir}/${city}-${method}.json`, 'utf8'));
const H = -1;
const info = (y, m, d) => { const s = sunFor(y, m, d, lat, lng), p = sunFor(y, m, d - 1, lat, lng), n = sunFor(y, m, d + 1, lat, lng);
  const prevSet = p.at(H, true), rise = s.at(H, false), set = s.at(H, true), nextRise = n.at(H, false);
  const f = s.at(-18, false), i = s.at(-17, true);
  return { prevSet, rise, set, nextRise, f, i, nightMorning: rise - prevSet, nightEvening: nextRise - set }; };
const implF = [], implI = [], validF = [], validI = [];
for (const r of rows) {
  const [y, m, d] = r.date.split('-').map(Number); const x = info(y, m, d);
  const wf = new Date(r.fajr.rawInstant).getTime(), wi = new Date(r.ishaa.rawInstant).getTime();
  if (x.f) validF.push((x.rise - x.f) / x.nightMorning); else implF.push((x.rise - wf) / x.nightMorning);
  if (x.i) validI.push((x.i - x.set) / x.nightEvening); else implI.push((wi - x.set) / x.nightEvening);
}
const avg = (a) => a.reduce((p, q) => p + q, 0) / a.length;
const sd = (a) => Math.sqrt(avg(a.map(v => (v - avg(a)) ** 2)));
const f = (a) => a.length ? `n=${a.length} mean ${avg(a).toFixed(4)} sd ${sd(a).toFixed(4)} min ${Math.min(...a).toFixed(4)} max ${Math.max(...a).toFixed(4)}` : 'n=0';
console.log(city, method);
console.log(' implied fajr ratio on alt days:', f(implF));
console.log(' mean ratio of valid days (fajr):', f(validF));
console.log(' implied isha ratio on alt days:', f(implI));
console.log(' mean ratio of valid days (isha):', f(validI));
console.log(' 18/60=0.3000  17/60=0.2833');
