// Unabhängige Prüfung: andere Städte + anderes Jahr (2027) als bei der Kalibrierung.
// Aufruf: npx tsx scripts/validate-2027.mjs
import fs from 'node:fs';
import { finalTimes } from '../src/lib/engine.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti2027';
const cities = { koeln: [50.9333, 6.95, 'Europe/Berlin'], stuttgart: [48.7823, 9.177, 'Europe/Berlin'], dresden: [51.0509, 13.7383, 'Europe/Berlin'], kiel: [54.3213, 10.1349, 'Europe/Berlin'], graz: [47.0667, 15.45, 'Europe/Vienna'], genf: [46.2022, 6.1457, 'Europe/Zurich'], berlin: [52.52, 13.405, 'Europe/Berlin'] };
const keys = { fajr: 'fajr', sunrise: 'shuruk', dhuhr: 'dhuhr', asr: 'asr', maghrib: 'maghrib', isha: 'ishaa' };
const hm = (ms, tz) => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)); return +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value; };
const wm = (s) => { const [h, m] = s.slice(11, 16).split(':').map(Number); return h * 60 + m; };
const worst = [];
for (const method of ['mwl', 'mwl2009', 'diyanet']) {
  const W = { mwl: 'Mwl2007', mwl2009: 'Mwl2009', diyanet: 'Diyanet' }[method];
  const summary = {};
  for (const [c, [lat, lng, tz]] of Object.entries(cities)) {
    const f = `${dir}/${c}-${W}.json`;
    if (!fs.existsSync(f)) continue;
    const rows = JSON.parse(fs.readFileSync(f, 'utf8'));
    for (const r of rows) {
      const [y, m, d] = r.date.split('-').map(Number);
      const t = finalTimes({ lat, lng, tz }, { y, m, d }, method);
      const summer = (r.fajr.alternative || r.ishaa.alternative);
      for (const [k, wk] of Object.entries(keys)) {
        let diff = hm(t[k].getTime(), tz) - wm(r[wk].local);
        if (Math.abs(diff) > 600) diff -= Math.sign(diff) * 1440;
        const bucket = method === 'diyanet' && summer && (k === 'fajr' || k === 'isha') ? 'summerApprox' : 'regular';
        ((summary[bucket] ??= {})[k] ??= []).push(diff);
        if (bucket === 'regular' && Math.abs(diff) >= 2) worst.push(`${method} ${c} ${r.date} ${k}: ours ${String(Math.floor(hm(t[k].getTime(), tz) / 60)).padStart(2, '0')}:${String(hm(t[k].getTime(), tz) % 60).padStart(2, '0')} ref ${r[wk].local.slice(11, 16)} (${diff > 0 ? '+' : ''}${diff})`);
      }
    }
  }
  console.log(`\n== ${method.toUpperCase()}`);
  for (const [b, ks] of Object.entries(summary)) {
    console.log(` [${b}]`);
    for (const [k, a] of Object.entries(ks)) {
      const ex = a.filter(v => v === 0).length / a.length * 100, w1 = a.filter(v => Math.abs(v) <= 1).length / a.length * 100;
      console.log(`   ${k.padEnd(8)} exakt ${ex.toFixed(1).padStart(5)}%  ±1 Min ${w1.toFixed(1).padStart(5)}%  max ${Math.max(...a.map(Math.abs))} Min  (n=${a.length})`);
    }
  }
}
console.log(`\nAbweichungen >= 2 Min (regulär): ${worst.length}`);
console.log(worst.slice(0, 30).join('\n'));
