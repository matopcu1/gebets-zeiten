// Erzeugt src/data/places.json aus GeoNames (cities15000) für DE, AT, CH.
// Aufruf: node scripts/make-places.mjs <pfad-zu-geonames-ordner>
import fs from 'node:fs';

const dir = process.argv[2];
const rows = fs.readFileSync(`${dir}/cities15000.txt`, 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t'));
const admin = Object.fromEntries(fs.readFileSync(`${dir}/admin1.txt`, 'utf8').split('\n').filter(Boolean).map((l) => { const p = l.split('\t'); return [p[0], p[1]]; }));

// Deutsche Bundesland-/Kantonsnamen (GeoNames liefert teils englische/französische Namen)
const STATE_DE = {
  'DE.01': 'Baden-Württemberg', 'DE.02': 'Bayern', 'DE.03': 'Bremen', 'DE.04': 'Hamburg', 'DE.05': 'Hessen', 'DE.06': 'Niedersachsen',
  'DE.07': 'Nordrhein-Westfalen', 'DE.08': 'Rheinland-Pfalz', 'DE.09': 'Saarland', 'DE.10': 'Schleswig-Holstein', 'DE.11': 'Brandenburg',
  'DE.12': 'Mecklenburg-Vorpommern', 'DE.13': 'Sachsen', 'DE.14': 'Sachsen-Anhalt', 'DE.15': 'Thüringen', 'DE.16': 'Berlin',
  'AT.01': 'Burgenland', 'AT.02': 'Kärnten', 'AT.03': 'Niederösterreich', 'AT.04': 'Oberösterreich', 'AT.05': 'Salzburg', 'AT.06': 'Steiermark',
  'AT.07': 'Tirol', 'AT.08': 'Vorarlberg', 'AT.09': 'Wien',
  'CH.AG': 'Aargau', 'CH.AI': 'Appenzell Innerrhoden', 'CH.AR': 'Appenzell Ausserrhoden', 'CH.BE': 'Bern', 'CH.BL': 'Basel-Landschaft', 'CH.BS': 'Basel-Stadt',
  'CH.FR': 'Freiburg', 'CH.GE': 'Genf', 'CH.GL': 'Glarus', 'CH.GR': 'Graubünden', 'CH.JU': 'Jura', 'CH.LU': 'Luzern', 'CH.NE': 'Neuenburg', 'CH.NW': 'Nidwalden',
  'CH.OW': 'Obwalden', 'CH.SG': 'St. Gallen', 'CH.SH': 'Schaffhausen', 'CH.SO': 'Solothurn', 'CH.SZ': 'Schwyz', 'CH.TG': 'Thurgau', 'CH.TI': 'Tessin',
  'CH.UR': 'Uri', 'CH.VD': 'Waadt', 'CH.VS': 'Wallis', 'CH.ZG': 'Zug', 'CH.ZH': 'Zürich',
};
// ISO 3166-2 für geo.region
const ISO = {
  'DE.01': 'DE-BW', 'DE.02': 'DE-BY', 'DE.03': 'DE-HB', 'DE.04': 'DE-HH', 'DE.05': 'DE-HE', 'DE.06': 'DE-NI', 'DE.07': 'DE-NW', 'DE.08': 'DE-RP', 'DE.09': 'DE-SL',
  'DE.10': 'DE-SH', 'DE.11': 'DE-BB', 'DE.12': 'DE-MV', 'DE.13': 'DE-SN', 'DE.14': 'DE-ST', 'DE.15': 'DE-TH', 'DE.16': 'DE-BE',
  'AT.01': 'AT-1', 'AT.02': 'AT-2', 'AT.03': 'AT-3', 'AT.04': 'AT-4', 'AT.05': 'AT-5', 'AT.06': 'AT-6', 'AT.07': 'AT-7', 'AT.08': 'AT-8', 'AT.09': 'AT-9',
};
// Deutsche Namen für Orte, die GeoNames französisch/italienisch führt
const NAME_DE = { 'Vienna': 'Wien', 'Munich': 'München', 'Nuremberg': 'Nürnberg', 'Geneva': 'Genf', 'Cologne': 'Köln', 'Hanover': 'Hannover', 'Sankt Gallen': 'St. Gallen', 'Offenbach': 'Offenbach am Main', 'Universitäts- und Hansestadt Greifswald': 'Greifswald', 'Hansestadt Stade': 'Stade', 'Hansestadt Salzwedel': 'Salzwedel', 'Brunswick': 'Braunschweig', 'Genève': 'Genf', 'Neuchâtel': 'Neuenburg', 'Biel/Bienne': 'Biel', 'Fribourg': 'Freiburg im Üechtland', 'Sion': 'Sitten', 'Bienne': 'Biel', 'Lucerne': 'Luzern' };
// Türkische Exonyme
const NAME_AR = { 'Köln': 'كولونيا', 'München': 'ميونخ', 'Essen': 'إسن', 'Bremen': 'بريمن', 'Zürich': 'زيورخ', 'Genf': 'جنيف', 'Basel': 'بازل', 'Bern': 'برن', 'Graz': 'غراتس', 'Linz': 'لينتس', 'Salzburg': 'سالزبورغ', 'Innsbruck': 'إنسبروك' };
const NAME_TR = { 'Wien': 'Viyana', 'München': 'Münih', 'Zürich': 'Zürih', 'Genf': 'Cenevre', 'Köln': 'Köln', 'Basel': 'Basel', 'Bern': 'Bern' };

const slugify = (s) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const places = [];
for (const r of rows) {
  const [id, name, ascii, alt, lat, lng, fclass, fcode, cc, , a1, , , , pop, , , tz] = r;
  if (!['DE', 'AT', 'CH'].includes(cc) || fclass !== 'P' || fcode === 'PPLX' || fcode === 'PPLH') continue;
  if (/^Stadt .*\(Kreis/.test(name) || name === 'Wattenscheid') continue; // Stadtteile
  const key = `${cc}.${a1}`;
  const nm = NAME_DE[name] ?? name;
  const ar = (alt || '').split(',').find((x) => /^[\u0621-\u064A\s\-]+$/.test(x.trim()));
  places.push({
    id: +id, name: nm, ascii, lat: +(+lat).toFixed(4), lng: +(+lng).toFixed(4), country: cc,
    state: STATE_DE[key] ?? admin[key] ?? '', stateKey: key, region: ISO[key] ?? `${cc}`,
    population: +pop, tz, ar: NAME_AR[nm] ?? (ar || undefined), tr: NAME_TR[nm],
  });
}
// Slugs: eindeutig pro Land, bei Dopplungen Bundesland anhängen
places.sort((a, b) => b.population - a.population);
const used = new Set();
for (const p of places) {
  let s = slugify(p.name);
  if (used.has(`${p.country}/${s}`)) s = `${s}-${slugify(p.state)}`;
  let n = 2; const base = s;
  while (used.has(`${p.country}/${s}`)) s = `${base}-${n++}`;
  used.add(`${p.country}/${s}`);
  p.slug = s;
  p.stateSlug = slugify(p.state);
}
fs.writeFileSync('src/data/places.json', JSON.stringify(places));
const by = (cc) => places.filter((p) => p.country === cc).length;
console.log('places', places.length, 'DE', by('DE'), 'AT', by('AT'), 'CH', by('CH'), '≥100k', places.filter((p) => p.population >= 100000).length);
console.log(places.slice(0, 5).map((p) => `${p.name}|${p.slug}|${p.state}|${p.ar}|${p.tz}`).join('\n'));
const dup = places.filter((p) => /-[a-z]+-/.test(p.slug) && p.slug.split('-').length > 3).slice(0, 5).map((p) => p.slug);
console.log('sample long slugs', dup);
