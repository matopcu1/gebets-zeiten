import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const cities = { berlin: [52.52, 13.405], zuerich: [47.377, 8.541], wien: [48.208, 16.373] };
const H = Number(process.argv[2] ?? -0.833);
let best = [];
for (let t0 = 0; t0 <= 24; t0 += 1) {
  let se = 0, n = 0, res = {};
  for (const [c, [lat, lng]] of Object.entries(cities)) {
    const rows = JSON.parse(fs.readFileSync(`${dir}/${c}-Diyanet.json`, 'utf8'));
    for (const r of rows) {
      const [y, m, d] = r.date.split('-').map(Number);
      const s = sunFor(y, m, d, lat, lng, t0);
      const mine = { sunrise: s.at(H, false), maghrib: s.at(H, true), dhuhr: s.transit, asr: s.asr(1) };
      const wk = { sunrise: 'shuruk', maghrib: 'maghrib', dhuhr: 'dhuhr', asr: 'asr' };
      for (const k of Object.keys(mine)) { const e = (new Date(r[wk[k]].rawInstant).getTime() - mine[k]) / 1000; (res[k] ??= []).push(e); }
    }
  }
  const stat = Object.fromEntries(Object.entries(res).map(([k, a]) => { const mean = a.reduce((p, q) => p + q, 0) / a.length; return [k, [mean, Math.sqrt(a.reduce((p, q) => p + (q - mean) ** 2, 0) / a.length)]]; }));
  console.log(`t0=${String(t0).padStart(2)}h`, Object.entries(stat).map(([k, [m, s]]) => `${k} ${m.toFixed(0)}±${s.toFixed(0)}`).join(' | '));
}
