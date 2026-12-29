// Erzeugt die Seiten-Routen für alle drei Sprachen.
import fs from 'node:fs';
import path from 'node:path';

const LANGS = {
  de: { dir: 'src/pages/gebetszeiten', ram: 'ramadan', qibla: 'qibla', jumua: 'freitagsgebet', states: [['bundesland', ['DE', 'AT']], ['kanton', ['CH']]] },
  tr: { dir: 'src/pages/tr/namaz-vakitleri', ram: 'ramazan-imsakiyesi', qibla: 'kible', jumua: 'cuma-namazi', states: [['eyalet', ['DE', 'AT', 'CH']]] },
  ar: { dir: 'src/pages/ar/mawaqit-al-salat', ram: 'imsakiyat-ramadan', qibla: 'qibla', jumua: 'salat-al-jumua', states: [['wilaya', ['DE', 'AT', 'CH']]] },
};

const rel = (from, to) => path.relative(path.dirname(from), to).replace(/\\/g, '/');
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };

for (const [lang, L] of Object.entries(LANGS)) {
  fs.rmSync(L.dir, { recursive: true, force: true });
  const cityRoute = (file, comp, extra = '') => {
    const imp = (p) => rel(file, p);
    write(file, `---
import ${comp} from '${imp(`src/components/${comp}.astro`)}';
import { cities, type City } from '${imp('src/data/cities.ts')}';
import { COUNTRY_SLUG } from '${imp('src/lib/routes.ts')}';
export function getStaticPaths() {
  return cities${extra}.map((city) => ({ params: { country: COUNTRY_SLUG[city.country].${lang}, city: city.slug }, props: { city } }));
}
const { city } = Astro.props as { city: City };
---
<${comp} city={city} lang="${lang}" />
`);
  };
  cityRoute(`${L.dir}/[country]/[city]/index.astro`, 'CityPage');
  cityRoute(`${L.dir}/[country]/[city]/${L.ram}.astro`, 'RamadanPage');
  cityRoute(`${L.dir}/[country]/[city]/${L.qibla}.astro`, 'QiblaPage');
  cityRoute(`${L.dir}/[country]/[city]/${L.jumua}.astro`, 'JumuaPage', ".filter((c) => c.tier === 'A')");

  // Monate
  let f = `${L.dir}/[country]/[city]/[month].astro`;
  write(f, `---
import MonthPage from '${rel(f, 'src/components/MonthPage.astro')}';
import { cities, type City } from '${rel(f, 'src/data/cities.ts')}';
import { COUNTRY_SLUG, monthList, monthSlug } from '${rel(f, 'src/lib/routes.ts')}';
export function getStaticPaths() {
  const months = monthList();
  return cities.filter((c) => c.tier === 'A').flatMap((city) => months.map(({ y, m }) => ({
    params: { country: COUNTRY_SLUG[city.country].${lang}, city: city.slug, month: monthSlug('${lang}', y, m) }, props: { city, y, m },
  })));
}
const { city, y, m } = Astro.props as { city: City; y: number; m: number };
---
<MonthPage city={city} lang="${lang}" y={y} m={m} />
`);

  // Land
  f = `${L.dir}/[country]/index.astro`;
  write(f, `---
import CountryPage from '${rel(f, 'src/components/CountryPage.astro')}';
import { COUNTRIES, type CountryCode } from '${rel(f, 'src/data/cities.ts')}';
import { COUNTRY_SLUG } from '${rel(f, 'src/lib/routes.ts')}';
export function getStaticPaths() {
  return COUNTRIES.map((cc) => ({ params: { country: COUNTRY_SLUG[cc].${lang} }, props: { cc } }));
}
const { cc } = Astro.props as { cc: CountryCode };
---
<CountryPage lang="${lang}" country={cc} />
`);

  // Bundesländer
  for (const [word, ccs] of L.states) {
    f = `${L.dir}/[country]/${word}/[state].astro`;
    write(f, `---
import StatePage from '${rel(f, 'src/components/StatePage.astro')}';
import { statesOf, type State, type CountryCode } from '${rel(f, 'src/data/cities.ts')}';
import { COUNTRY_SLUG } from '${rel(f, 'src/lib/routes.ts')}';
export function getStaticPaths() {
  return (${JSON.stringify(ccs)} as CountryCode[]).flatMap((cc) => statesOf(cc).map((s) => ({ params: { country: COUNTRY_SLUG[cc].${lang}, state: s.slug }, props: { state: s } })));
}
const { state } = Astro.props as { state: State };
---
<StatePage lang="${lang}" state={state} />
`);
  }
}

// Feiertage
const HOL = { de: 'src/pages/islamische-feiertage', tr: 'src/pages/tr/dini-gunler', ar: 'src/pages/ar/al-munasabat' };
for (const [lang, dir] of Object.entries(HOL)) {
  fs.rmSync(dir, { recursive: true, force: true });
  const f = `${dir}/[year].astro`;
  write(f, `---
import HolidaysPage from '${rel(f, 'src/components/HolidaysPage.astro')}';
import { holidayYears } from '${rel(f, 'src/lib/routes.ts')}';
export function getStaticPaths() { return holidayYears().map((y) => ({ params: { year: String(y) }, props: { year: y } })); }
const { year } = Astro.props as { year: number };
---
<HolidaysPage lang="${lang}" year={year} />
`);
}
console.log('routes written');
