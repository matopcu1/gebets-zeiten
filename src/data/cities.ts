/**
 * Ortsdatenbank (DE, AT, CH) – erzeugt aus GeoNames (cities15000) via scripts/make-places.mjs.
 * Später erweiterbar auf alle Orte (cities500 / allCountries) – kleine Orte werden dann über
 * `indexable` vorerst von der Indexierung ausgenommen (Schutz vor dünnen Seiten).
 */
import raw from './places.json';
import type { Lang } from '../i18n/ui';
import { distanceKm } from '../lib/prayer';

export type CountryCode = 'DE' | 'AT' | 'CH';
export interface City {
  id: number;
  slug: string;
  name: string;
  names?: Partial<Record<Lang, string>>;
  state: string;
  stateSlug: string;
  country: CountryCode;
  regionCode: string;
  lat: number;
  lng: number;
  tz: string;
  population: number;
  /** A = große Städte (≥ 100.000 Einwohner): zusätzliche Monats- und Freitagsseiten, eigenes Vorschaubild */
  tier: 'A' | 'B';
  /** false = noindex + nicht in der Sitemap (für sehr kleine Orte ohne genug eigenen Inhalt) */
  indexable: boolean;
}

interface RawPlace {
  id: number; name: string; lat: number; lng: number; country: CountryCode; state: string; stateSlug: string;
  region: string; population: number; tz: string; ar?: string; tr?: string; slug: string;
}

export const cities: City[] = (raw as RawPlace[]).map((p) => ({
  id: p.id,
  slug: p.slug,
  name: p.name,
  names: { ...(p.ar ? { ar: p.ar } : {}), ...(p.tr ? { tr: p.tr } : {}) },
  state: p.state,
  stateSlug: p.stateSlug,
  country: p.country,
  regionCode: p.region,
  lat: p.lat,
  lng: p.lng,
  tz: p.tz,
  population: p.population,
  tier: p.population >= 100000 ? 'A' : 'B',
  indexable: p.population >= 10000,
}));

export const COUNTRY_NAMES: Record<CountryCode, Record<Lang, string>> = {
  DE: { de: 'Deutschland', tr: 'Almanya', ar: 'ألمانيا' },
  AT: { de: 'Österreich', tr: 'Avusturya', ar: 'النمسا' },
  CH: { de: 'Schweiz', tr: 'İsviçre', ar: 'سويسرا' },
};
export const COUNTRIES: CountryCode[] = ['DE', 'AT', 'CH'];

export const cityName = (c: City, l: Lang) => c.names?.[l] ?? c.name;
export const getCity = (country: CountryCode, slug: string) => cities.find((c) => c.country === country && c.slug === slug);
export const citiesIn = (country: CountryCode) => cities.filter((c) => c.country === country);

export interface State { country: CountryCode; name: string; slug: string; cities: City[]; population: number }
export function statesOf(country: CountryCode): State[] {
  const map = new Map<string, State>();
  for (const c of citiesIn(country)) {
    const s = map.get(c.stateSlug) ?? { country, name: c.state, slug: c.stateSlug, cities: [], population: 0 };
    s.cities.push(c); s.population += c.population;
    map.set(c.stateSlug, s);
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'de'));
}

/** Nächstgelegene Orte (für interne Verlinkung) */
export function nearby(c: City, n = 8): (City & { km: number })[] {
  return cities
    .filter((o) => o.id !== c.id)
    .map((o) => ({ ...o, km: distanceKm(c.lat, c.lng, o.lat, o.lng) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n);
}

export const topCities = (n = 20) => [...cities].sort((a, b) => b.population - a.population).slice(0, n);
