import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const cities = { berlin: [52.52, 13.405], zuerich: [47.377, 8.541], wien: [48.208, 16.373], muenchen: [48.137, 11.575], hamburg: [53.551, 9.994] };
const wk = { fajr: 'fajr', sunrise: 'shuruk', dhuhr: 'dhuhr', asr: 'asr', maghrib: 'maghrib', isha: 'ishaa' };
const HOR = Number(process.argv[2] ?? -0.833);
for (const [c, [lat, lng]] of Object.entries(cities)) {
  const rows = JSON.parse(fs.readFileSync(`${dir}/${c}-Mwl2007.json`, 'utf8'));
  const agg = {};
  for (const r of rows) {
    const [y, mo, d] = r.date.split('-').map(Number);
    if (![12, 1, 11, 2].includes(mo)) continue;
    const s = sunFor(y, mo, d, lat, lng);
    const ours = { fajr: s.at(-18, false), sunrise: s.at(HOR, false), dhuhr: s.transit, asr: s.asr(1), maghrib: s.at(HOR, true), isha: s.at(-17, true) };
    for (const [k, key] of Object.entries(wk)) {
      const diff = (new Date(r[key].rawInstant).getTime() - ours[k]) / 1000;
      (agg[k] ??= []).push(diff);
    }
  }
  console.log(c.padEnd(9), Object.entries(agg).map(([k, a]) => `${k} ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(0)}s[${Math.min(...a).toFixed(0)}..${Math.max(...a).toFixed(0)}]`).join(' | '));
}
