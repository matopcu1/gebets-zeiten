import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
import { cities } from '../src/data/cities.ts';
const DIR = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/diyanet-official';
const MAP = { GRAZ: ['AT', 'graz'], WIEN: ['AT', 'wien'], STUTTGART: ['DE', 'stuttgart'], FRANKFURT: ['DE', 'frankfurt-am-main'], KOLN: ['DE', 'koeln'], DRESDEN: ['DE', 'dresden'], BERLIN: ['DE', 'berlin'], HAMBURG: ['DE', 'hamburg'], KIEL: ['DE', 'kiel'] };
const H = -0.865, DH = 0.5;
for (const [name, [cc, slug]] of Object.entries(MAP)) {
  const c = cities.find((x) => x.country === cc && x.slug === slug);
  const { days } = JSON.parse(fs.readFileSync(`${DIR}/${name}.json`, 'utf8'));
  const out = [];
  for (const date of ['2027-04-20', '2027-05-05', '2027-05-20', '2027-06-05', '2027-06-21', '2027-07-05', '2027-07-20', '2027-08-05', '2027-08-20']) {
    const off = days[date]; const [y, m, d] = date.split('-').map(Number);
    const s = sunFor(y, m, d, c.lat, c.lng, DH), p = sunFor(y, m, d - 1, c.lat, c.lng, DH), n = sunFor(y, m, d + 1, c.lat, c.lng, DH);
    const rise = s.at(H, false), set = s.at(H, true), Nm = rise - p.at(H, true), Ne = n.at(H, false) - set;
    const loc = (hhmm) => { const [h, mi] = hhmm.split(':').map(Number); return Date.UTC(y, m - 1, d, h, mi) - 7200000; };
    let i = loc(off[5]); if (i < set - 3600000) i += 86400000;
    out.push(`${date.slice(5)} F${((rise - loc(off[0])) / 60000).toFixed(0)}/${((rise - loc(off[0])) / Nm).toFixed(3)} I${((i - set) / 60000).toFixed(0)}/${((i - set) / Ne).toFixed(3)}`);
  }
  console.log(name.padEnd(10), c.lat.toFixed(2), out.join(' | '));
}
