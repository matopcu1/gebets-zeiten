import { ramadanFrom, dayRow, fmtDateLong, fmtDayMonth, type Place, type YMD } from './prayer';
import { LOCALE, type Lang } from '../i18n/ui';
import { ramadanPath } from './routes';
import type { City } from '../data/cities';
import { CONTENT, type RamadanInfo } from '../i18n/content';

const toMin = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

const ramCache = new Map<string, ReturnType<typeof ramadanFrom>>();

export function buildRamadan(place: Place, today: YMD, lang: Lang, city: City) {
  const locale = LOCALE[lang];
  const key = `${today.y}-${today.m}-${today.d}`;
  let r = ramCache.get(key);
  if (!r) { r = ramadanFrom(today); ramCache.set(key, r); }
  const rows = r.days.map((d) => dayRow(place, d, locale));
  const lengths = rows.map((x) => toMin(x.times.maghrib) - toMin(x.times.fajr));
  const dur = (min: number) => CONTENT[lang].ramadan.dur(Math.floor(min / 60), min % 60);
  const info: RamadanInfo = {
    year: r.start.y,
    hijriYear: r.hijriYear,
    start: fmtDateLong(r.start, locale),
    end: fmtDateLong(r.end, locale),
    startShort: fmtDayMonth(r.start, locale),
    endShort: fmtDayMonth(r.end, locale),
    endYear: r.end.y,
    first: rows[0].times,
    last: rows[rows.length - 1].times,
    days: rows.length,
    url: ramadanPath(lang, city),
    minDur: dur(Math.min(...lengths)),
    maxDur: dur(Math.max(...lengths)),
  };
  return { r, rows, lengths, dur, info };
}
