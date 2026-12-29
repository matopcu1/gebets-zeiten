// Erzeugt public/globe-dots.json: gleichmäßig verteilte Punkte auf Landflächen (für den 3D-Globus).
// Einmalig: node scripts/make-globe-dots.mjs
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { feature } from 'topojson-client';
import { geoContains } from 'd3-geo';

const require = createRequire(import.meta.url);
const topo = JSON.parse(fs.readFileSync(require.resolve('world-atlas/land-110m.json'), 'utf8'));
const land = feature(topo, topo.objects.land);

const N = 16000;
const out = [];
const golden = Math.PI * (3 - Math.sqrt(5));
for (let i = 0; i < N; i++) {
  const y = 1 - (i / (N - 1)) * 2;
  const r = Math.sqrt(1 - y * y);
  const th = golden * i;
  const lat = (Math.asin(y) * 180) / Math.PI;
  const lng = ((Math.atan2(Math.sin(th) * r, Math.cos(th) * r) * 180) / Math.PI);
  if (lat < -60) continue; // Antarktis weglassen
  if (geoContains(land, [lng, lat])) out.push(Math.round(lat * 10) / 10, Math.round(lng * 10) / 10);
}
fs.writeFileSync('public/globe-dots.json', JSON.stringify(out));
console.log('dots:', out.length / 2, 'bytes:', fs.statSync('public/globe-dots.json').size);
