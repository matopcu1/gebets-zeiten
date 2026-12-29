// Endprüfung Diyanet: unsere Zeiten vs. OFFIZIELLE Diyanet-Tabellen (alle 52 Städte, 369 Tage, alle 6 Zeiten).
import fs from 'node:fs';
import { finalTimes } from '../src/lib/engine.ts';
const DIR = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/diyanet-official';
const keys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const mins = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const hm = (d, tz) => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d); return +p.find((x) => x.type === 'hour').value * 60 + +p.find((x) => x.type === 'minute').value; };
const all = Object.fromEntries(keys.map((k) => [k, []]));
const summer = { fajr: [], isha: [] };
const perCity = [];
for (const f of fs.readdirSync(DIR).filter((x) => /^(DE|AT|CH)-/.test(x))) {
  const r = JSON.parse(fs.readFileSync(`${DIR}/${f}`, 'utf8'));
  let worst = 0;
  for (const [date, off] of Object.entries(r.days)) {
    const [y, m, d] = date.split('-').map(Number);
    const t = finalTimes({ lat: r.lat, lng: r.lng, tz: r.tz }, { y, m, d }, 'diyanet');
    keys.forEach((k, i) => {
      let e = hm(t[k], r.tz) - mins(off[i]); if (Math.abs(e) > 600) e -= Math.sign(e) * 1440;
      all[k].push(e); worst = Math.max(worst, Math.abs(e));
      if ((k === 'fajr' || k === 'isha') && m >= 5 && m <= 8) summer[k].push(e);
    });
  }
  perCity.push([r.name, worst]);
}
const st = (a) => `exakt ${(a.filter((v) => !v).length / a.length * 100).toFixed(1)}%  ±1 ${(a.filter((v) => Math.abs(v) <= 1).length / a.length * 100).toFixed(1)}%  ±2 ${(a.filter((v) => Math.abs(v) <= 2).length / a.length * 100).toFixed(1)}%  max ${Math.max(...a.map(Math.abs))}  (n=${a.length})`;
console.log('Diyanet vs. offizielle Tabellen (52 Städte × 369 Tage)');
for (const k of keys) console.log(' ', k.padEnd(8), st(all[k]));
console.log('Nur Sommer (Mai–Aug):');
for (const k of ['fajr', 'isha']) console.log(' ', k.padEnd(8), st(summer[k]));
console.log('Größte Abweichung je Stadt (Top 8):', perCity.sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, w]) => `${n} ${w}`).join(', '));
