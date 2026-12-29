import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const city = process.argv[2] ?? 'berlin', method = process.argv[3] ?? 'Mwl2007', refLat = Number(process.argv[4] ?? 45);
const coords = { berlin: [52.52, 13.405], zuerich: [47.377, 8.541], wien: [48.208, 16.373], muenchen: [48.137, 11.575], hamburg: [53.551, 9.994] }[city];
const rows = JSON.parse(fs.readFileSync(`${dir}/${city}-${method}.json`, 'utf8'));
const night = (y, m, d, lat, lng, h = -1) => { const s = sunFor(y, m, d, lat, lng), n = sunFor(y, m, d + 1, lat, lng); return { set: s.at(h, true), rise: s.at(h, false), nextRise: n.at(h, false), s }; };
let n = 0, errF = [], errI = [];
for (const r of rows) {
  const [y, m, d] = r.date.split('-').map(Number);
  const [lat, lng] = coords;
  const L = night(y, m, d, lat, lng);
  const R = night(y, m, d, refLat, lng);
  const nightL = L.nextRise - L.set, nightR = R.nextRise - R.set;
  const rf = (R.rise - R.s.at(-18, false)) / nightR;     // Fajr-Anteil bei Referenzbreite
  const ri = (R.s.at(-17, true) - R.set) / nightR;       // Isha-Anteil
  const wf = new Date(r.fajr.rawInstant).getTime(), wi = new Date(r.ishaa.rawInstant).getTime();
  if (r.fajr.alternative) { const mine = L.rise - rf * nightL; errF.push((wf - mine) / 60000); }
  if (r.ishaa.alternative) { const mine = L.set + ri * nightL; errI.push((wi - mine) / 60000); }
  n++;
}
const st = (a) => a.length ? `n=${a.length} avg ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)} min [${Math.min(...a).toFixed(1)}..${Math.max(...a).toFixed(1)}]` : 'none';
console.log(city, method, 'refLat', refLat, '\n fajr alt err:', st(errF), '\n isha alt err:', st(errI));
