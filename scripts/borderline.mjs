import fs from 'node:fs';
import { sunPosition, julianDay } from '../src/lib/solar.ts';
const dir = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/waqti';
for (const [c, lat] of [['hamburg', 53.551], ['berlin', 52.52]]) {
  const rows = JSON.parse(fs.readFileSync(`${dir}/${c}-Mwl2007.json`, 'utf8'));
  console.log(c);
  rows.forEach((r) => {
    const [y, m, d] = r.date.split('-').map(Number);
    if (!((m === 5 && d >= 8 && d <= 28) || (m === 7 && d >= 20) || (m === 8 && d <= 3))) return;
    const { decl } = sunPosition(julianDay(y, m, d, 0));
    const lowAlt = -(90 - lat) + decl;
    console.log(r.date, 'lowest alt', lowAlt.toFixed(2), 'fajr', r.fajr.local.slice(11), r.fajr.alternative ? 'ALT' : 'ang', '| isha', r.ishaa.local.slice(11), r.ishaa.alternative ? 'ALT' : 'ang');
  });
}
