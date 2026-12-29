import fs from 'node:fs';
import { Coordinates, CalculationMethod, PrayerTimes, HighLatitudeRule, Rounding } from 'adhan';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const cities = { berlin: [52.52, 13.405], zuerich: [47.377, 8.541], wien: [48.208, 16.373], muenchen: [48.137, 11.575] };
const keys = { fajr: 'fajr', sunrise: 'shuruk', dhuhr: 'dhuhr', asr: 'asr', maghrib: 'maghrib', isha: 'ishaa' };
for (const [c, [lat, lng]] of Object.entries(cities)) {
  const rows = JSON.parse(fs.readFileSync(`${dir}/${c}-Mwl2007.json`, 'utf8'));
  const agg = {};
  for (const r of rows) {
    const [y, mo, d] = r.date.split('-').map(Number);
    if (!(mo === 1 || mo === 3 || mo === 10 || mo === 12) ) continue;
    const co = new Coordinates(lat, lng);
    const p = CalculationMethod.MuslimWorldLeague(); p.rounding = Rounding.None; p.highLatitudeRule = HighLatitudeRule.recommended(co);
    const t = new PrayerTimes(co, new Date(y, mo - 1, d), p);
    const ours = { fajr: t.fajr, sunrise: t.sunrise, dhuhr: t.dhuhr, asr: t.asr, maghrib: t.maghrib, isha: t.isha };
    for (const [k, wk] of Object.entries(keys)) {
      const raw = new Date(r[wk].rawInstant);
      const diff = (raw - ours[k]) / 1000;
      (agg[k] ??= []).push(diff);
    }
  }
  console.log(c, Object.entries(agg).map(([k, a]) => `${k}: avg ${(a.reduce((x, y) => x + y, 0) / a.length).toFixed(0)}s [${Math.min(...a).toFixed(0)}..${Math.max(...a).toFixed(0)}]`).join(' | '));
}
