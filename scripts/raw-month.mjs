import fs from 'node:fs';
import { rawDay } from '../src/lib/engine.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const [c, lat, lng, tz] = ['berlin', 52.52, 13.405, 'Europe/Berlin'];
const data = JSON.parse(fs.readFileSync(`${dir}/${c}-Diyanet.json`, 'utf8'));
const keys = { asr: 'asr', maghrib: 'maghrib', isha: 'ishaa', sunrise: 'shuruk' };
const byMonth = {};
for (const r of data) {
  const [y, m, d] = r.date.split('-').map(Number);
  const mine = rawDay({ lat, lng, tz }, { y, m, d }, 'diyanet');
  for (const [k, wk] of Object.entries(keys)) {
    if (k === 'isha' && (r.ishaa.alternative || mine.highLat.isha)) continue;
    ((byMonth[k] ??= {})[m] ??= []).push((new Date(r[wk].rawInstant).getTime() - mine.times[k]) / 1000);
  }
}
for (const [k, mm] of Object.entries(byMonth)) console.log(k.padEnd(8), Object.entries(mm).map(([m, a]) => `${m}:${(a.reduce((p, q) => p + q, 0) / a.length).toFixed(0)}`).join(' '));
