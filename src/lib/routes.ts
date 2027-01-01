/**
 * Zentrale URL-Struktur – alle Seiten, Links, hreflang und die Sitemap nutzen nur diese Funktionen.
 *
 *  DE  /gebetszeiten/deutschland/berlin/            TR /tr/namaz-vakitleri/almanya/berlin/       AR /ar/mawaqit-al-salat/almania/berlin/
 *      …/ramadan/  …/qibla/  …/freitagsgebet/          …/ramazan-imsakiyesi/ …/kible/ …/cuma-namazi/   …/imsakiyat-ramadan/ …/qibla/ …/salat-al-jumua/
 *      …/januar-2027/                                  …/ocak-2027/                                    …/2027-01/
 *  Länder: /gebetszeiten/deutschland/   Bundesland: /gebetszeiten/deutschland/bundesland/bayern/  (CH: …/schweiz/kanton/zuerich/)
 */
import { LANGS, type Lang } from '../i18n/ui';
import { cities, COUNTRIES, statesOf, type City, type CountryCode, type State } from '../data/cities';
import { ymdInTz, addDays, type YMD } from './prayer';

export const BASE: Record<Lang, string> = { de: '/gebetszeiten', tr: '/tr/namaz-vakitleri', ar: '/ar/mawaqit-al-salat' };
export const COUNTRY_SLUG: Record<CountryCode, Record<Lang, string>> = {
  DE: { de: 'deutschland', tr: 'almanya', ar: 'almania' },
  AT: { de: 'oesterreich', tr: 'avusturya', ar: 'an-nimsa' },
  CH: { de: 'schweiz', tr: 'isvicre', ar: 'swisra' },
};
export const STATE_WORD = (l: Lang, cc: CountryCode) => (l === 'de' ? (cc === 'CH' ? 'kanton' : 'bundesland') : l === 'tr' ? 'eyalet' : 'wilaya');
const SUB = {
  ramadan: { de: 'ramadan', tr: 'ramazan-imsakiyesi', ar: 'imsakiyat-ramadan' },
  qibla: { de: 'qibla', tr: 'kible', ar: 'qibla' },
  jumua: { de: 'freitagsgebet', tr: 'cuma-namazi', ar: 'salat-al-jumua' },
} as const;
const MONTHS: Record<'de' | 'tr', string[]> = {
  de: ['januar', 'februar', 'maerz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'],
  tr: ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'],
};
export const monthSlug = (l: Lang, y: number, m: number) => (l === 'ar' ? `${y}-${String(m).padStart(2, '0')}` : `${MONTHS[l][m - 1]}-${y}`);
export function parseMonthSlug(l: Lang, s: string): { y: number; m: number } | null {
  if (l === 'ar') { const r = s.match(/^(\d{4})-(\d{2})$/); return r ? { y: +r[1], m: +r[2] } : null; }
  const r = s.match(/^([a-z]+)-(\d{4})$/); if (!r) return null;
  const m = MONTHS[l].indexOf(r[1]) + 1; return m ? { y: +r[2], m } : null;
}

export const home = (l: Lang) => (l === 'de' ? '/' : `/${l}/`);
export const countryPath = (l: Lang, cc: CountryCode) => `${BASE[l]}/${COUNTRY_SLUG[cc][l]}/`;
export const statePath = (l: Lang, s: Pick<State, 'country' | 'slug'>) => `${countryPath(l, s.country)}${STATE_WORD(l, s.country)}/${s.slug}/`;
export const cityPath = (l: Lang, c: Pick<City, 'country' | 'slug'>) => `${countryPath(l, c.country)}${c.slug}/`;
export const ramadanPath = (l: Lang, c: Pick<City, 'country' | 'slug'>) => `${cityPath(l, c)}${SUB.ramadan[l]}/`;
export const qiblaPath = (l: Lang, c: Pick<City, 'country' | 'slug'>) => `${cityPath(l, c)}${SUB.qibla[l]}/`;
export const jumuaPath = (l: Lang, c: Pick<City, 'country' | 'slug'>) => `${cityPath(l, c)}${SUB.jumua[l]}/`;
export const monthPath = (l: Lang, c: Pick<City, 'country' | 'slug'>, y: number, m: number) => `${cityPath(l, c)}${monthSlug(l, y, m)}/`;
export const icsPath = (c: Pick<City, 'country' | 'slug'>) => `${cityPath('de', c)}kalender.ics`;
export const dataPath = (c: Pick<City, 'country' | 'slug'>) => `/daten/${COUNTRY_SLUG[c.country].de}/${c.slug}.json`;
export const holidaysPath = (l: Lang, y: number) => ({ de: `/islamische-feiertage/${y}/`, tr: `/tr/dini-gunler/${y}/`, ar: `/ar/al-munasabat/${y}/` })[l];
export const ogPath = (c: City) => (c.tier === 'A' ? `/og/${c.country.toLowerCase()}-${c.slug}.png` : '/og/default.png');
export const defaultManifestPath = (l: Lang) => (l === 'de' ? '/manifest.webmanifest' : `/manifests/${l}.webmanifest`);
export const manifestPath = (l: Lang, c: Pick<City, 'country' | 'slug'>) => `/manifests/${l}/${c.country.toLowerCase()}-${c.slug}.webmanifest`;

export const countryFromSlug = (l: Lang, s: string) => COUNTRIES.find((cc) => COUNTRY_SLUG[cc][l] === s);

/** Monate mit eigener Seite: aktueller Monat + 11 folgende */
export function monthList(from: YMD = ymdInTz(new Date(), 'Europe/Berlin')): { y: number; m: number }[] {
  return Array.from({ length: 12 }, (_, i) => { const m0 = from.m - 1 + i; return { y: from.y + Math.floor(m0 / 12), m: (m0 % 12) + 1 }; });
}
export const holidayYears = () => { const y = ymdInTz(new Date(), 'Europe/Berlin').y; return [y, y + 1]; };

/* ---------- hreflang-Gruppen ---------- */
export const alt = (fn: (l: Lang) => string) => Object.fromEntries(LANGS.map((l) => [l, fn(l)])) as Record<Lang, string>;

/* ---------- Alle Seiten (für Sitemap) ---------- */
export interface PageEntry { path: string; alternates?: Record<Lang, string>; priority: number; changefreq: 'daily' | 'weekly' | 'monthly' }
export function allPages(): PageEntry[] {
  const out: PageEntry[] = [];
  const add = (fn: (l: Lang) => string, priority: number, changefreq: PageEntry['changefreq'] = 'daily') => {
    const a = alt(fn);
    LANGS.forEach((l) => out.push({ path: a[l], alternates: a, priority, changefreq }));
  };
  add(home, 1.0);
  for (const cc of COUNTRIES) {
    add((l) => countryPath(l, cc), 0.9);
    for (const s of statesOf(cc)) add((l) => statePath(l, s), 0.7);
  }
  for (const c of cities) {
    if (!c.indexable) continue;
    const big = c.tier === 'A';
    add((l) => cityPath(l, c), big ? 0.9 : 0.7);
    add((l) => ramadanPath(l, c), big ? 0.7 : 0.5, 'weekly');
    add((l) => qiblaPath(l, c), big ? 0.6 : 0.4, 'monthly');
    if (big) {
      add((l) => jumuaPath(l, c), 0.5, 'weekly');
      for (const { y, m } of monthList()) add((l) => monthPath(l, c, y, m), 0.5, 'weekly');
    }
  }
  for (const y of holidayYears()) add((l) => holidaysPath(l, y), 0.8, 'weekly');
  for (const p of ['/methodik/', '/ueber-uns/', '/widget/', '/ratgeber/', ...GUIDES.map((g) => `/ratgeber/${g}/`)]) out.push({ path: p, priority: 0.5, changefreq: 'monthly' });
  return out;
}
export const GUIDES = ['mwl-oder-diyanet', 'isha-im-sommer', 'qibla-bestimmen', 'gebetszeiten-erklaert'];

export { addDays };
