/**
 * Gebetszeiten-Engine: MWL (2007), MWL 2009 und Diyanet.
 *
 * Die Parameter (Winkel, Sicherheitsminuten, Rundung, Regeln für hohe Breiten) wurden gegen
 * die Referenzzeiten von waqti.app (Jahreslisten Berlin, Hamburg, München, Wien, Zürich 2026)
 * kalibriert – siehe scripts/validate.mjs.
 */
import { sunFor, type Sun } from './solar';
import DIYANET_REF from '../data/diyanet-ref.json';

export type MethodId = 'mwl' | 'mwl2009' | 'diyanet';
export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export interface Place { lat: number; lng: number; tz: string }
export interface YMD { y: number; m: number; d: number }

export interface MethodDef {
  id: MethodId;
  name: string;
  fajrAngle: number;
  ishaAngle: number;
  /** Sicherheitsminuten (Temkin/Ihtiyat) je Gebet */
  security: Record<PrayerKey, number>;
  highLat: 'proportion45' | 'yearAverage' | 'diyanet';
  /** Sonnenhöhe (°) für Sonnenaufgang / Sonnenuntergang */
  horizon: number;
  /** conservative: Fajr/Sonnenaufgang ab-, übrige aufrunden; nearest: kaufmännisch */
  rounding: 'conservative' | 'nearest';
  /** Tabellenverfahren: Deklination des Tages wird zu dieser UTC-Stunde festgehalten (undefined = exakt am Ereigniszeitpunkt) */
  declHourUTC?: number;
  dhuhrOffsetS: number;
  asrOffsetS: number;
}

export const METHODS: Record<MethodId, MethodDef> = {
  mwl: {
    id: 'mwl', name: 'MWL', fajrAngle: 18, ishaAngle: 17,
    security: { fajr: -2, sunrise: -2, dhuhr: 2, asr: 2, maghrib: 2, isha: 2 },
    highLat: 'proportion45', horizon: -1.0, rounding: 'conservative',
    dhuhrOffsetS: 86, asrOffsetS: 36,
  },
  mwl2009: {
    id: 'mwl2009', name: 'MWL 2009', fajrAngle: 18, ishaAngle: 17,
    security: { fajr: -2, sunrise: -2, dhuhr: 2, asr: 2, maghrib: 2, isha: 2 },
    highLat: 'yearAverage', horizon: -1.0, rounding: 'conservative',
    dhuhrOffsetS: 86, asrOffsetS: 36,
  },
  diyanet: {
    id: 'diyanet', name: 'Diyanet', fajrAngle: 18, ishaAngle: 16,
    security: { fajr: 0, sunrise: -7, dhuhr: 4, asr: 4, maghrib: 7, isha: 0 },
    highLat: 'diyanet', horizon: -0.865, rounding: 'nearest',
    declHourUTC: 0.5, dhuhrOffsetS: 66, asrOffsetS: 8,
  },
};
export const METHOD_ORDER: MethodId[] = ['mwl', 'mwl2009', 'diyanet'];

const REF_LAT = 45;
const MIN = 60000;

export interface RawDay {
  /** UTC-ms ohne Sicherheitsminuten */
  times: Record<PrayerKey, number>;
  /** true, wenn Fajr/Isha nicht über den Winkel, sondern über die Hochbreiten-Regel bestimmt wurden */
  highLat: { fajr: boolean; isha: boolean };
}

const shift = (d: YMD, n: number): YMD => {
  const t = new Date(Date.UTC(d.y, d.m - 1, d.d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
};

interface Night { prevSet: number; rise: number; set: number; nextRise: number; sun: Sun }
function night(d: YMD, lat: number, lng: number, horizon: number, dh?: number): Night {
  const sun = sunFor(d.y, d.m, d.d, lat, lng, dh);
  const p = shift(d, -1), n = shift(d, 1);
  return {
    prevSet: sunFor(p.y, p.m, p.d, lat, lng, dh).at(horizon, true)!,
    rise: sun.at(horizon, false)!,
    set: sun.at(horizon, true)!,
    nextRise: sunFor(n.y, n.m, n.d, lat, lng, dh).at(horizon, false)!,
    sun,
  };
}

/** Dämmerungsanteil an der Nacht (Fajr: Nacht davor, Isha: Nacht danach); null, wenn der Winkel nicht erreicht wird. */
function ratios(d: YMD, lat: number, lng: number, fajrAngle: number, ishaAngle: number, horizon: number, dh?: number) {
  const N = night(d, lat, lng, horizon, dh);
  const f = N.sun.at(-fajrAngle, false);
  const i = N.sun.at(-ishaAngle, true);
  return {
    N,
    fajr: f == null ? null : (N.rise - f) / (N.rise - N.prevSet),
    isha: i == null ? null : (i - N.set) / (N.nextRise - N.set),
    fajrTime: f,
    ishaTime: i,
  };
}

const yearAvgCache = new Map<string, { fajr: number; isha: number }>();
function yearAverage(lat: number, lng: number, year: number, fa: number, ia: number, horizon: number, dh?: number) {
  const key = `${lat.toFixed(3)}|${lng.toFixed(3)}|${year}|${fa}|${ia}|${horizon}|${dh}`;
  let v = yearAvgCache.get(key);
  if (v) return v;
  let sf = 0, nf = 0, si = 0, ni = 0;
  for (let k = 0; k < 365; k++) {
    const dt = new Date(Date.UTC(year, 0, 1 + k));
    const r = ratios({ y: year, m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }, lat, lng, fa, ia, horizon, dh);
    if (r.fajr != null) { sf += r.fajr; nf++; }
    if (r.isha != null) { si += r.isha; ni++; }
  }
  v = { fajr: nf ? sf / nf : 0.18, isha: ni ? si / ni : 0.17 };
  yearAvgCache.set(key, v);
  return v;
}

/**
 * Diyanet im Sommer (ab 45° N): Die offiziellen Diyanet-Tabellen verwenden dann einen kleineren Dämmerungsanteil
 * als der 18°/16°-Winkel. Wir interpolieren diesen Anteil aus den offiziellen Jahrestabellen von 52 Referenzstädten
 * (DE/AT/CH, nach Breitengrad gemittelt, src/data/diyanet-ref.json, erzeugt mit scripts/build-diyanet-ref.mjs)
 * und nehmen das Minimum aus eigenem Winkelanteil und Referenzanteil.
 */
const REF = DIYANET_REF as { d0: number; lats: number[]; f: number[][]; i: number[][] };
const dayOfYear = (d: YMD) => Math.round((Date.UTC(2027, d.m - 1, d.d) - Date.UTC(2027, 0, 1)) / 86400000);
function diyanetRefRatio(lat: number, d: YMD, key: 'f' | 'i'): number | null {
  const k = dayOfYear(d) - REF.d0;
  if (k < 0 || k >= REF.f[0].length) return null;
  const pts: [number, number][] = [];
  REF.lats.forEach((la, j) => { const v = REF[key][j][k]; if (v) pts.push([la, v / 1e4]); });
  if (!pts.length) return null;
  if (lat <= pts[0][0]) return pts[0][1];
  if (lat >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
  for (let j = 0; j < pts.length - 1; j++) {
    const [a, va] = pts[j], [b, vb] = pts[j + 1];
    if (lat >= a && lat <= b) return va + (vb - va) * (lat - a) / (b - a);
  }
  return null;
}

export function rawDay(place: Place, d: YMD, method: MethodId, asrFactor: 1 | 2 = 1): RawDay {
  const M = METHODS[method];
  const { lat, lng } = place;
  const r = ratios(d, lat, lng, M.fajrAngle, M.ishaAngle, M.horizon, M.declHourUTC);
  const N = r.N;
  const morning = N.rise - N.prevSet;
  const evening = N.nextRise - N.set;

  let fajr = r.fajrTime, isha = r.ishaTime;
  const hl = { fajr: false, isha: false };

  if (M.highLat === 'proportion45') {
    if (fajr == null || isha == null) {
      const R = ratios(d, REF_LAT, lng, M.fajrAngle, M.ishaAngle, M.horizon, M.declHourUTC);
      if (fajr == null) { fajr = N.rise - R.fajr! * morning; hl.fajr = true; }
      if (isha == null) { isha = N.set + R.isha! * evening; hl.isha = true; }
    }
  } else if (M.highLat === 'yearAverage') {
    const avg = yearAverage(lat, lng, d.y, M.fajrAngle, M.ishaAngle, M.horizon, M.declHourUTC);
    if (fajr == null) { fajr = N.rise - avg.fajr * morning; hl.fajr = true; }
    if (isha == null) { isha = N.set + avg.isha * evening; hl.isha = true; }
  } else if (lat >= 45) {
    const rf = diyanetRefRatio(lat, d, 'f'), ri = diyanetRefRatio(lat, d, 'i');
    if (rf != null && (r.fajr == null || rf < r.fajr - 0.002)) { fajr = N.rise - rf * morning; hl.fajr = true; }
    if (ri != null && (r.isha == null || ri < r.isha - 0.002)) { isha = N.set + ri * evening; hl.isha = true; }
    // außerhalb der Referenztage, falls der Winkel nicht erreicht wird: Siebtel der Nacht
    if (fajr == null) { fajr = N.rise - morning / 7; hl.fajr = true; }
    if (isha == null) { isha = N.set + evening / 7; hl.isha = true; }
  }

  // kleine Kalibrierung der Winkelzeiten (Waqti-Referenz)
  if (!hl.fajr && fajr != null) fajr -= 8000;
  if (!hl.isha && isha != null) isha += 7000;

  return {
    times: {
      fajr: fajr!,
      sunrise: N.rise,
      dhuhr: N.sun.transit + M.dhuhrOffsetS * 1000,
      asr: N.sun.asr(asrFactor)! + M.asrOffsetS * 1000,
      maghrib: N.set,
      isha: isha!,
    },
    highLat: hl,
  };
}

/** Fajr und Sonnenaufgang werden abgerundet, alle übrigen Zeiten aufgerundet (vorsichtige Rundung). */
export function roundMinute(ms: number, k: PrayerKey, mode: MethodDef['rounding'] = 'conservative'): number {
  const q = ms / MIN;
  if (mode === 'nearest') return Math.round(q) * MIN;
  return (k === 'fajr' || k === 'sunrise' ? Math.floor(q) : Math.ceil(q)) * MIN;
}

/** Endgültige Zeiten inkl. Sicherheitsminuten, auf ganze Minuten gerundet. */
export function finalTimes(place: Place, d: YMD, method: MethodId, asrFactor: 1 | 2 = 1): Record<PrayerKey, Date> {
  const { times } = rawDay(place, d, method, asrFactor);
  const sec = METHODS[method].security;
  const out = {} as Record<PrayerKey, Date>;
  (Object.keys(times) as PrayerKey[]).forEach((k) => {
    out[k] = new Date(roundMinute(times[k] + sec[k] * MIN, k, METHODS[method].rounding));
  });
  return out;
}
