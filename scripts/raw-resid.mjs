import fs from 'node:fs';
import { rawDay } from '../src/lib/engine.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const cities = { berlin: [52.52, 13.405, 'Europe/Berlin'], zuerich: [47.377, 8.541, 'Europe/Zurich'], wien: [48.208, 16.373, 'Europe/Vienna'], muenchen: [48.137, 11.575, 'Europe/Berlin'], hamburg: [53.551, 9.994, 'Europe/Berlin'] };
const keys = { fajr: 'fajr', sunrise: 'shuruk', dhuhr: 'dhuhr', asr: 'asr', maghrib: 'maghrib', isha: 'ishaa' };
const method = process.argv[2] ?? 'diyanet', wm = { mwl: 'Mwl2007', mwl2009: 'Mwl2009', diyanet: 'Diyanet' }[method];
for (const [c, [lat, lng, tz]] of Object.entries(cities)) {
  const data = JSON.parse(fs.readFileSync(`${dir}/${c}-${wm}.json`, 'utf8'));
  const agg = {};
  for (const r of data) {
    const [y, m, d] = r.date.split('-').map(Number);
    const mine = rawDay({ lat, lng, tz }, { y, m, d }, method);
    for (const [k, wk] of Object.entries(keys)) {
      if ((k === 'fajr' && (r.fajr.alternative || mine.highLat.fajr)) || (k === 'isha' && (r.ishaa.alternative || mine.highLat.isha))) continue;
      (agg[k] ??= []).push((new Date(r[wk].rawInstant).getTime() - mine.times[k]) / 1000);
    }
  }
  console.log(c.padEnd(9), Object.entries(agg).map(([k, a]) => { const mean = a.reduce((p, q) => p + q, 0) / a.length; const sd = Math.sqrt(a.reduce((p, q) => p + (q - mean) ** 2, 0) / a.length); return `${k} ${mean.toFixed(0)}s±${sd.toFixed(0)}`; }).join(' | '));
}
