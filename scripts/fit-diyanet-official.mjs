// Fit: Diyanet-Sommerregel aus offiziellen Tabellen. Modell: offiziell = min(Winkelanteil, Alt-Anteil(lat, Nacht)).
import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
import { cities } from '../src/data/cities.ts';
const DIR = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/diyanet-official';
const MAP = { BERLIN: ['DE', 'berlin'], HAMBURG: ['DE', 'hamburg'], FRANKFURT: ['DE', 'frankfurt-am-main'], KOLN: ['DE', 'koeln'], DRESDEN: ['DE', 'dresden'], KIEL: ['DE', 'kiel'], STUTTGART: ['DE', 'stuttgart'], GRAZ: ['AT', 'graz'], WIEN: ['AT', 'wien'] };
const H = -0.865, DH = 0.5;
const rowsF = [], rowsI = [];
for (const [name, [cc, slug]] of Object.entries(MAP)) {
  const c = cities.find((x) => x.country === cc && x.slug === slug);
  const { days } = JSON.parse(fs.readFileSync(`${DIR}/${name}.json`, 'utf8'));
  for (const [date, off] of Object.entries(days)) {
    const [y, m, d] = date.split('-').map(Number);
    if (m < 4 || m > 9) continue;
    const s = sunFor(y, m, d, c.lat, c.lng, DH), p = sunFor(y, m, d - 1, c.lat, c.lng, DH), n = sunFor(y, m, d + 1, c.lat, c.lng, DH);
    const rise = s.at(H, false), set = s.at(H, true), Nm = rise - p.at(H, true), Ne = n.at(H, false) - set;
    // lokale Zeit des Ortes → UTC
    const loc = (hhmm) => { const [h, mi] = hhmm.split(':').map(Number); const dst = 2 * 3600000; return Date.UTC(y, m - 1, d, h, mi) - dst; };
    const f = loc(off[0]); let i = loc(off[5]); if (i < set - 3600000) i += 86400000;
    const f18 = s.at(-18, false), i16 = s.at(-16, true);
    const rf = (rise - f) / Nm, ri = (i - set) / Ne;
    const af = f18 ? (rise - f18) / Nm : 9, ai = i16 ? (i16 - set) / Ne : 9;
    if (rf < af - 0.003) rowsF.push({ name, date, lat: c.lat, N: Nm / 60000, r: rf, nightMin: Nm / 60000, decl: s.decl });
    if (ri < ai - 0.003) rowsI.push({ name, date, lat: c.lat, N: Ne / 60000, r: ri, nightMin: Ne / 60000, decl: s.decl });
  }
}
// kleinste Quadrate
function fit(rows, feats) {
  const X = rows.map(feats), y = rows.map((r) => r.r), k = X[0].length;
  const A = Array.from({ length: k }, () => new Array(k).fill(0)), b = new Array(k).fill(0);
  X.forEach((x, n) => { for (let i = 0; i < k; i++) { b[i] += x[i] * y[n]; for (let j = 0; j < k; j++) A[i][j] += x[i] * x[j]; } });
  for (let i = 0; i < k; i++) { let p = i; for (let r = i + 1; r < k; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = 0; r < k; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c < k; c++) A[r][c] -= f * A[i][c]; b[r] -= f * b[i]; } }
  const w = b.map((v, i) => v / A[i][i]);
  const errMin = rows.map((r, n) => (X[n].reduce((s, v, i) => s + v * w[i], 0) - r.r) * r.nightMin);
  const max = Math.max(...errMin.map(Math.abs)), rms = Math.sqrt(errMin.reduce((s, e) => s + e * e, 0) / errMin.length);
  return { w, max, rms, within1: errMin.filter((e) => Math.abs(e) <= 1).length / errMin.length };
}
const F = {
  lin: (r) => [1, r.lat, r.N],
  inter: (r) => [1, r.lat, r.N, r.lat * r.N],
  quad: (r) => [1, r.lat, r.N, r.lat * r.N, r.N * r.N, r.lat * r.lat],
  decl: (r) => [1, r.lat, r.decl, r.lat * r.decl, r.decl * r.decl, r.lat * r.lat],
  decl3: (r) => [1, r.lat, r.decl, r.lat * r.decl, r.decl * r.decl, r.lat * r.lat, r.N, r.lat * r.decl * r.decl],
};
console.log('rows fajr', rowsF.length, 'isha', rowsI.length);
for (const [k, f] of Object.entries(F)) {
  const a = fit(rowsF, f), b = fit(rowsI, f);
  console.log(k.padEnd(6), `fajr max ${a.max.toFixed(1)} rms ${a.rms.toFixed(2)} ±1 ${(a.within1 * 100).toFixed(0)}%`, `| isha max ${b.max.toFixed(1)} rms ${b.rms.toFixed(2)} ±1 ${(b.within1 * 100).toFixed(0)}%`);
  if (k === process.argv[2]) console.log(JSON.stringify({ fajr: a.w, isha: b.w }));
}
