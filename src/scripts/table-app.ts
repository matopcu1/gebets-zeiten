/**
 * Zeit-Tabellen (Ramadan, Monat, Freitag) bei Methodenwechsel neu berechnen.
 * Tabelle: <table data-times-table data-lat data-lng data-tz data-lang [data-dur="{h} Std. {m} Min."]>
 * Zeilen:  <tr data-ymd="2027-1-31">, Zellen: <td data-c="fajr|sunrise|dhuhr|asr|maghrib|isha|dur">
 */
import { computeDay, fmtTime, type PrayerKey } from '../lib/prayer';
import type { MethodId } from '../lib/engine';
import { LOCALE, type Lang } from '../i18n/ui';
import { initMethodPicker } from './method-store';

const tables = [...document.querySelectorAll<HTMLTableElement>('table[data-times-table]')];
if (tables.length) {
  const first = tables[0];
  const lat = Number(first.dataset.lat);
  const keys: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const minsOf = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

  const render = (method: MethodId) => {
    for (const table of tables) {
      const place = { lat: Number(table.dataset.lat), lng: Number(table.dataset.lng), tz: table.dataset.tz! };
      const locale = LOCALE[(table.dataset.lang || 'de') as Lang];
      const durTpl = table.dataset.dur;
      table.querySelectorAll<HTMLTableRowElement>('tbody tr[data-ymd]').forEach((tr) => {
        const [y, m, d] = tr.dataset.ymd!.split('-').map(Number);
        const t = computeDay(place, { y, m, d }, method);
        const s = {} as Record<PrayerKey, string>;
        keys.forEach((k) => {
          s[k] = fmtTime(t[k], place.tz, locale);
          const td = tr.querySelector<HTMLElement>(`[data-c="${k}"]`);
          if (td) td.textContent = s[k];
        });
        const dur = tr.querySelector<HTMLElement>('[data-c="dur"]');
        if (dur && durTpl) {
          const len = minsOf(s.maghrib) - minsOf(s.fajr);
          dur.textContent = durTpl.replace('{h}', String(Math.floor(len / 60))).replace('{m}', String(len % 60));
        }
      });
    }
  };
  initMethodPicker(lat, render);
}
