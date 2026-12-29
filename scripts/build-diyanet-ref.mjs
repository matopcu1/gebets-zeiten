// Baut src/data/diyanet-ref.json aus offiziellen Diyanet-Tabellen und prüft das Modell per Leave-one-out.
// Modell (Sommer, ab 45° N): Dämmerungsanteil = min(eigener Winkelanteil, Interpolation der offiziellen Anteile
// der Referenzstädte nach Breitengrad, gleicher Kalendertag).
import fs from 'node:fs';
import { sunFor } from '../src/lib/solar.ts';
const DIR = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/diyanet-official';
const H = -0.865, DH = 0.5, D0 = 80, D1 = 275; // Tage im Jahr (ca. 21. März – 2. Oktober)
const doy = (m, d) => Math.round((Date.UTC(2027, m - 1, d) - Date.UTC(2027, 0, 1)) / 86400000);
const refs = [];
for (const f of fs.readdirSync(DIR).filter((x) => /^(DE|AT|CH)-/.test(x))) {
  const r = JSON.parse(fs.readFileSync(`${DIR}/${f}`, 'utf8'));
  const F = new Array(D1 - D0 + 1).fill(null), I = new Array(D1 - D0 + 1).fill(null), AF = [...F], AI = [...F];
  for (const [date, off] of Object.entries(r.days)) {
    const [y, m, d] = date.split('-').map(Number);
    const k = doy(m, d); if (y !== 2027 || k < D0 || k > D1) continue;
    const s = sunFor(y, m, d, r.lat, r.lng, DH), p = sunFor(y, m, d - 1, r.lat, r.lng, DH), n = sunFor(y, m, d + 1, r.lat, r.lng, DH);
    const rise = s.at(H, false), set = s.at(H, true), Nm = rise - p.at(H, true), Ne = n.at(H, false) - set;
    const dstOff = (k >= doy(3, 28) && k < doy(10, 31)) ? 2 : 1;
    const loc = (hhmm) => { const [h, mi] = hhmm.split(':').map(Number); return Date.UTC(y, m - 1, d, h, mi) - dstOff * 3600000; };
    let i = loc(off[5]); if (i < set - 3600000) i += 86400000;
    F[k - D0] = +((rise - loc(off[0])) / Nm).toFixed(4);
    I[k - D0] = +((i - set) / Ne).toFixed(4);
    const f18 = s.at(-18, false), i16 = s.at(-16, true);
    AF[k - D0] = f18 ? (rise - f18) / Nm : null; AI[k - D0] = i16 ? (i16 - set) / Ne : null;
  }
  refs.push({ name: r.name, slug: r.slug, cc: r.cc, lat: r.lat, lng: r.lng, F, I, AF, AI, Nm: null });
}
refs.sort((a, b) => a.lat - b.lat);
console.log('refs', refs.length, refs.map((r) => `${r.name}(${r.lat.toFixed(1)})`).join(', '));

function interp(list, lat, k, key) {
  const pts = list.filter((r) => r[key][k] != null);
  if (!pts.length) return null;
  let lo = null, hi = null;
  for (const r of pts) { if (r.lat <= lat && (!lo || r.lat > lo.lat)) lo = r; if (r.lat >= lat && (!hi || r.lat < hi.lat)) hi = r; }
  // Mittelwert der Städte mit ähnlichem Breitengrad (±0.4°) glättet Rauschen
  const near = (c) => { const g = pts.filter((r) => Math.abs(r.lat - c.lat) < 0.4); return { lat: g.reduce((s, r) => s + r.lat, 0) / g.length, v: g.reduce((s, r) => s + r[key][k], 0) / g.length }; };
  if (!lo) return near(hi).v; if (!hi) return near(lo).v;
  const a = near(lo), b = near(hi);
  if (Math.abs(b.lat - a.lat) < 1e-6) return a.v;
  return a.v + (b.v - a.v) * (lat - a.lat) / (b.lat - a.lat);
}

// Leave-one-out
const errs = { F: [], I: [] };
for (const t of refs) {
  if (t.lat < 45) continue;
  const others = refs.filter((r) => r !== t);
  for (let k = 0; k <= D1 - D0; k++) {
    for (const [key, akey] of [['F', 'AF'], ['I', 'AI']]) {
      if (t[key][k] == null) continue;
      const pred = interp(others, t.lat, k, key);
      const ang = t[akey][k] ?? 9;
      const val = Math.min(ang, pred ?? ang);
      // in Minuten (Nachtlänge ~ aus Verhältnis zurückrechnen ist nicht nötig: Fehler im Anteil × ~ 500 Min)
      errs[key].push({ e: (val - t[key][k]) * 500, name: t.name, k });
    }
  }
}
for (const key of ['F', 'I']) {
  const a = errs[key].map((x) => x.e);
  const w1 = a.filter((v) => Math.abs(v) <= 1.5).length / a.length, w3 = a.filter((v) => Math.abs(v) <= 3).length / a.length;
  console.log(key, `n=${a.length}  ≤1,5 Min ${(w1 * 100).toFixed(0)}%  ≤3 Min ${(w3 * 100).toFixed(0)}%  max ${Math.max(...a.map(Math.abs)).toFixed(1)}`);
  const byCity = {};
  errs[key].forEach((x) => (byCity[x.name] ??= []).push(Math.abs(x.e)));
  console.log('  worst cities:', Object.entries(byCity).map(([n, v]) => [n, Math.max(...v)]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, v]) => `${n} ${v.toFixed(1)}`).join(', '));
}

// Export: Mittelwerte je 0,5°-Breitenband (kompakt, ~30 KB)
const bands = new Map();
for (const r of refs.filter((x) => x.lat >= 45)) { const b = Math.round(r.lat * 2) / 2; (bands.get(b) ?? bands.set(b, []).get(b)).push(r); }
const lats = [], F = [], I = [];
for (const [b, list] of [...bands.entries()].sort((a, b) => a[0] - b[0])) {
  lats.push(+(list.reduce((s, r) => s + r.lat, 0) / list.length).toFixed(3));
  const avg = (key) => list[0][key].map((_, k) => { const v = list.map((r) => r[key][k]).filter((x) => x != null); return v.length ? Math.round((v.reduce((s, x) => s + x, 0) / v.length) * 1e4) : 0; });
  F.push(avg('F')); I.push(avg('I'));
}
fs.writeFileSync('src/data/diyanet-ref.json', JSON.stringify({ d0: D0, lats, f: F, i: I }));
console.log('written', fs.statSync('src/data/diyanet-ref.json').size, 'bytes,', lats.length, 'bands');