/**
 * Hilfsfunktionen rund um Gebetszeiten (Datum/Zeitzone, Formatierung, Hidschri-Kalender).
 * Die eigentliche Berechnung steckt in engine.ts (MWL, MWL 2009, Diyanet).
 * Läuft identisch im Build (Node) und im Browser.
 */
import { finalTimes, type MethodId, type PrayerKey, type Place, type YMD } from './engine';
export { METHODS, METHOD_ORDER, type MethodId, type PrayerKey, type Place, type YMD } from './engine';

export const PRAYER_KEYS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const PRAYER_ORDER: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

const pad = (n: number) => String(n).padStart(2, '0');
export const isoDate = (d: YMD) => `${d.y}-${pad(d.m)}-${pad(d.d)}`;

/** Kalenderdatum in der Zeitzone des Ortes (nicht des Servers/Browsers). */
export function ymdInTz(date: Date, tz: string): YMD {
  const parts = dtf('en-CA', {
    timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

export function addDays(d: YMD, n: number): YMD {
  const dt = new Date(Date.UTC(d.y, d.m - 1, d.d + n));
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() };
}

export function daysInMonth(y: number, m: number) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function computeDay(place: Place, d: YMD, method: MethodId = 'mwl', asrFactor: 1 | 2 = 1): Record<PrayerKey, Date> {
  return finalTimes(place, d, method, asrFactor);
}

const base = { numberingSystem: 'latn' } as const;

/** Intl-Formatter sind teuer – zwischenspeichern */
const dtfCache = new Map<string, Intl.DateTimeFormat>();
const dtf = (locale: string, o: Intl.DateTimeFormatOptions) => {
  const k = locale + JSON.stringify(o);
  let f = dtfCache.get(k);
  if (!f) { f = new Intl.DateTimeFormat(locale, o); dtfCache.set(k, f); }
  return f;
};

export function fmtTime(date: Date, tz: string, locale = 'de-DE') {
  return dtf(locale, { ...base, timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
}

export function formatDay(place: Place, d: YMD, locale = 'de-DE', method: MethodId = 'mwl'): Record<PrayerKey, string> {
  const t = computeDay(place, d, method);
  return Object.fromEntries(PRAYER_KEYS.map((k) => [k, fmtTime(t[k], place.tz, locale)])) as Record<PrayerKey, string>;
}

const utcNoon = (d: YMD) => new Date(Date.UTC(d.y, d.m - 1, d.d, 12));
const fmt = (locale: string, o: Intl.DateTimeFormatOptions, d: YMD) =>
  dtf(locale, { ...base, timeZone: 'UTC', ...o }).format(utcNoon(d));

export const fmtDateLong = (d: YMD, locale = 'de-DE') =>
  fmt(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }, d);
export const fmtDateShort = (d: YMD, locale = 'de-DE') =>
  fmt(locale, { weekday: 'short', day: '2-digit', month: '2-digit' }, d);
export const fmtDayMonth = (d: YMD, locale = 'de-DE') => fmt(locale, { day: 'numeric', month: 'long' }, d);
export const monthLabel = (y: number, m: number, locale = 'de-DE') =>
  fmt(locale, { month: 'long', year: 'numeric' }, { y, m, d: 15 });

export const hijriLong = (d: YMD, locale = 'de-DE') =>
  fmt(locale, { calendar: 'islamic-umalqura', day: 'numeric', month: 'long', year: 'numeric' }, d);
export const hijriShort = (d: YMD, locale = 'de-DE') =>
  fmt(locale, { calendar: 'islamic-umalqura', day: 'numeric', month: 'short' }, d);

export function hijriParts(d: YMD) {
  const parts = dtf('en-u-ca-islamic-umalqura', {
    timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric',
  }).formatToParts(utcNoon(d));
  const get = (t: string) => parseInt(parts.find((p) => p.type === t)!.value, 10);
  return { day: get('day'), month: get('month'), year: get('year') };
}

export interface DayRow { iso: string; ymd: YMD; label: string; hijri: string; times: Record<PrayerKey, string> }

export function dayRow(place: Place, d: YMD, locale = 'de-DE', method: MethodId = 'mwl'): DayRow {
  return { iso: isoDate(d), ymd: d, label: fmtDateShort(d, locale), hijri: hijriShort(d, locale), times: formatDay(place, d, locale, method) };
}

export function monthRows(place: Place, y: number, m: number, locale = 'de-DE', method: MethodId = 'mwl'): DayRow[] {
  return Array.from({ length: daysInMonth(y, m) }, (_, i) => dayRow(place, { y, m, d: i + 1 }, locale, method));
}

/** Indizes der Zeilen, die im eingeklappten Kalender sichtbar sind (heute + 2 Tage). */
export function peekIndexes(rows: DayRow[], todayIso: string, count = 3): Set<number> {
  const idx = rows.findIndex((r) => r.iso === todayIso);
  if (idx < 0) return new Set(rows.slice(0, count).map((_, i) => i));
  const start = Math.max(0, Math.min(idx, rows.length - count));
  return new Set(Array.from({ length: count }, (_, i) => start + i));
}

/** Aktueller oder nächster Ramadan (Umm-al-Qura-Kalender) ab Datum `from`. */
export function ramadanFrom(from: YMD) {
  let cur = from;
  let guard = 0;
  while (hijriParts(cur).month !== 9 && guard++ < 400) cur = addDays(cur, 1);
  while (hijriParts(addDays(cur, -1)).month === 9) cur = addDays(cur, -1);
  const start = cur;
  const days: YMD[] = [];
  while (hijriParts(cur).month === 9) { days.push(cur); cur = addDays(cur, 1); }
  return { start, end: days[days.length - 1], days, hijriYear: hijriParts(start).year };
}

/** Entfernung in km (Haversine). */
export function distanceKm(aLat: number, aLng: number, bLat: number, bLng: number) {
  const r = (x: number) => (x * Math.PI) / 180;
  const dLat = r(bLat - aLat), dLng = r(bLng - aLng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Kaaba, Mekka */
export const KAABA = { lat: 21.4225, lng: 39.8262 };

/** Qibla-Richtung (Grad ab Nord, im Uhrzeigersinn) – Großkreis-Anfangskurs. */
export function qiblaBearing(lat: number, lng: number): number {
  const r = Math.PI / 180;
  const p1 = lat * r, p2 = KAABA.lat * r, dl = (KAABA.lng - lng) * r;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return ((Math.atan2(y, x) / r) + 360) % 360;
}
