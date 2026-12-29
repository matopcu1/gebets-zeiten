// Validierung der Engine gegen Waqti-Referenzdaten (Jahr 2026).
// Aufruf: npx tsx scripts/validate.mjs [round|floor|ceil] [methode fajr|isha]
import fs from 'node:fs';
import { rawDay, METHODS, roundMinute } from '../src/lib/engine.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const cities = { berlin: [52.52, 13.405, 'Europe/Berlin'], zuerich: [47.377, 8.541, 'Europe/Zurich'], wien: [48.208, 16.373, 'Europe/Vienna'], muenchen: [48.137, 11.575, 'Europe/Berlin'], hamburg: [53.551, 9.994, 'Europe/Berlin'] };
const keys = { fajr: 'fajr', sunrise: 'shuruk', dhuhr: 'dhuhr', asr: 'asr', maghrib: 'maghrib', isha: 'ishaa' };
const rnd = { round: Math.round, floor: Math.floor, ceil: Math.ceil }[process.argv[2] ?? 'round'];
const [listMethod, listKey] = [process.argv[3], process.argv[4]];
const minsTz = (ms, tz) => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms)); return +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value; };
const wmin = (s) => { const [h, m] = s.slice(11, 16).split(':').map(Number); return h * 60 + m; };
const bad = [];
for (const method of ['mwl', 'mwl2009', 'diyanet']) {
  const wm = { mwl: 'Mwl2007', mwl2009: 'Mwl2009', diyanet: 'Diyanet' }[method];
  const stat = { normal: {}, hl: {} };
  for (const [c, [lat, lng, tz]] of Object.entries(cities)) {
    const data = JSON.parse(fs.readFileSync(`${dir}/${c}-${wm}.json`, 'utf8'));
    for (const r of data) {
      const [y, m, d] = r.date.split('-').map(Number);
      const mine = rawDay({ lat, lng, tz }, { y, m, d }, method);
      for (const [k, wk] of Object.entries(keys)) {
        const wAlt = (k === 'fajr' && r.fajr.alternative) || (k === 'isha' && r.ishaa.alternative);
        const isHl = wAlt || mine.highLat[k];
        const final = roundMinute(mine.times[k] + METHODS[method].security[k] * 60000, k, METHODS[method].rounding);
        let dd = minsTz(final, tz) - wmin(r[wk].local);
        if (Math.abs(dd) > 600) dd -= Math.sign(dd) * 1440;
        ((isHl ? stat.hl : stat.normal)[k] ??= []).push(dd);
        if (method === listMethod && k === listKey && isHl && Math.abs(dd) > 3) bad.push(`${c} ${r.date} diff ${dd} waqtiAlt=${wAlt} mineAlt=${mine.highLat[k]}`);
      }
    }
  }
  const fmt = (b) => Object.entries(b).map(([k, a]) => {
    const ex = a.filter(v => v === 0).length / a.length, w1 = a.filter(v => Math.abs(v) <= 1).length / a.length;
    return `${k}: exact ${(ex * 100).toFixed(0)}% ±1 ${(w1 * 100).toFixed(0)}% max ${Math.max(...a.map(Math.abs))} mean ${(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2)} n=${a.length}`;
  }).join('\n   ');
  console.log(`== ${method}\n normal:\n   ${fmt(stat.normal)}\n highlat:\n   ${fmt(stat.hl)}`);
}
if (bad.length) console.log(bad.slice(0, 40).join('\n'), '\ntotal', bad.length);
