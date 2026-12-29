import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const city = process.argv[2] ?? 'berlin';
const [lat, lng] = { berlin: [52.52, 13.405], zuerich: [47.377, 8.541], wien: [48.208, 16.373], muenchen: [48.137, 11.575], hamburg: [53.551, 9.994] }[city];
const rows = JSON.parse(fs.readFileSync(`${dir}/${city}-Diyanet.json`, 'utf8'));
const H = -0.865; const DH = 0.5;
const alt = rows.filter(r => r.fajr.alternative);
const altI = rows.filter(r => r.ishaa.alternative);
console.log('alt fajr days', alt.length, alt[0]?.date, alt.at(-1)?.date, '| alt isha days', altI.length, altI[0]?.date, altI.at(-1)?.date);
const night = (y, m, d, la) => { const p = sunFor(y, m, d - 1, la, lng, DH), s = sunFor(y, m, d, la, lng, DH), n = sunFor(y, m, d + 1, la, lng, DH); return { prevSet: p.at(H, true), rise: s.at(H, false), set: s.at(H, true), nextRise: n.at(H, false), s }; };
function fit(label, dayRows, key, isFajr) {
  let best = null;
  for (let refLat = 10; refLat <= 52; refLat += 1) for (let ang = 10; ang <= 20; ang += 0.5) {
    const errs = [];
    for (const r of dayRows) {
      const [y, m, d] = r.date.split('-').map(Number);
      const L = night(y, m, d, lat), R = night(y, m, d, refLat);
      const a = isFajr ? R.s.at(-ang, false) : R.s.at(-ang, true);
      if (a == null) { errs.push(999); continue; }
      const ratio = isFajr ? (R.rise - a) / (R.rise - R.prevSet) : (a - R.set) / (R.nextRise - R.set);
      const mine = isFajr ? L.rise - ratio * (L.rise - L.prevSet) : L.set + ratio * (L.nextRise - L.set);
      errs.push((new Date(r[key].rawInstant).getTime() - mine) / 60000);
    }
    const rms = Math.sqrt(errs.reduce((p, q) => p + q * q, 0) / errs.length);
    if (!best || rms < best.rms) best = { rms, refLat, ang, mean: errs.reduce((p, q) => p + q, 0) / errs.length };
  }
  console.log(label, best);
}
fit('fajr', alt, 'fajr', true);
fit('isha', altI, 'ishaa', false);
