import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
const cities = { berlin: [52.52, 13.405], zuerich: [47.377, 8.541], wien: [48.208, 16.373], hamburg: [53.551, 9.994] };
const H = -0.865; const DH = 0.5;
for (const [city, [lat, lng]] of Object.entries(cities)) {
  const rows = JSON.parse(fs.readFileSync(`${dir}/${city}-Diyanet.json`, 'utf8'));
  console.log('==', city);
  rows.forEach((r, i) => {
    const [y, m, d] = r.date.split('-').map(Number);
    const s = sunFor(y, m, d, lat, lng, DH), p = sunFor(y, m, d - 1, lat, lng, DH), n = sunFor(y, m, d + 1, lat, lng, DH);
    const Nm = s.at(H, false) - p.at(H, true), Ne = n.at(H, false) - s.at(H, true);
    const fr = (s.at(H, false) - new Date(r.fajr.rawInstant)) / Nm, ir = (new Date(r.ishaa.rawInstant) - s.at(H, true)) / Ne;
    const f18 = s.at(-18, false), i16 = s.at(-16, true);
    const fa = f18 ? (s.at(H, false) - f18) / Nm : null, ia = i16 ? (i16 - s.at(H, true)) / Ne : null;
    const edge = i > 0 && (rows[i - 1].fajr.alternative !== r.fajr.alternative || rows[i - 1].ishaa.alternative !== r.ishaa.alternative);
    if (i % 12 === 0 || edge) console.log(r.date, `N=${(Nm / 60000).toFixed(0)}`, `fajr ${r.fajr.alternative ? 'ALT' : 'ang'} ratio ${fr.toFixed(3)} (angle18 ${fa?.toFixed(3) ?? '-'})`, `isha ${r.ishaa.alternative ? 'ALT' : 'ang'} ratio ${ir.toFixed(3)} (angle16 ${ia?.toFixed(3) ?? '-'})`, edge ? '<-- edge' : '');
  });
}
