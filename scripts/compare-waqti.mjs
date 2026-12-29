import fs from 'node:fs';
import { Coordinates, CalculationMethod, PrayerTimes, HighLatitudeRule } from 'adhan';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const cities = { berlin: [52.52, 13.405, 'Europe/Berlin'], muenchen: [48.137, 11.575, 'Europe/Berlin'], wien: [48.208, 16.373, 'Europe/Vienna'], zuerich: [47.377, 8.541, 'Europe/Zurich'], hamburg: [53.551, 9.994, 'Europe/Berlin'] };
const first = JSON.parse(fs.readFileSync(`${dir}/berlin-Mwl2007.json`, 'utf8'))[0];
console.log('keys', Object.keys(first).join(','));
for (const k of Object.keys(first)) if (first[k] && first[k].local) console.log(k, first[k].local, 'security', first[k].security, 'adj', first[k].adjustment);

const hm = (s) => { const [h, m] = s.slice(11, 16).split(':').map(Number); return h * 60 + m; };
const minsTz = (d, tz) => { const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d); return +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value; };
const names = ['fajr', 'shuruk', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'ishaa', 'isha'].filter(n => first[n]);
console.log('names', names.join());
const map = { fajr: 'fajr', sunrise: ['shuruk', 'sunrise'], dhuhr: 'dhuhr', asr: 'asr', maghrib: 'maghrib', isha: ['ishaa', 'isha'] };

for (const [c, [lat, lng, tz]] of Object.entries(cities)) {
  for (const m of ['Mwl2007', 'Mwl2009', 'Diyanet']) {
    const rows = JSON.parse(fs.readFileSync(`${dir}/${c}-${m}.json`, 'utf8'));
    const stats = {};
    for (const r of rows) {
      const [y, mo, d] = r.date.split('-').map(Number);
      const co = new Coordinates(lat, lng);
      const p = CalculationMethod.MuslimWorldLeague(); p.highLatitudeRule = HighLatitudeRule.recommended(co);
      const t = new PrayerTimes(co, new Date(y, mo - 1, d), p);
      const ours = { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha };
      for (const [k, wk] of Object.entries(map)) {
        const key = [].concat(wk).find(x => r[x]);
        const diff = hm(r[key].local) - minsTz(ours[k], tz);
        (stats[k] ??= []).push(diff);
      }
    }
    const line = Object.entries(stats).map(([k, a]) => { const mean = a.reduce((x, y) => x + y, 0) / a.length; return `${k}: avg ${mean.toFixed(1)} [${Math.min(...a)}..${Math.max(...a)}]`; }).join(' | ');
    console.log(`${c} ${m}: ${line}`);
  }
}
