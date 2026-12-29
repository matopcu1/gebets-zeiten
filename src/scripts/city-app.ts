import {
  PRAYER_KEYS, PRAYER_ORDER, computeDay, ymdInTz, addDays, isoDate, fmtTime,
  fmtDateLong, hijriLong, monthRows, monthLabel, peekIndexes, type PrayerKey, type YMD,
} from '../lib/prayer';
import type { MethodId } from '../lib/engine';
import { LOCALE, PRAYER_NAMES, UI, fill, type Lang } from '../i18n/ui';
import { initMethodPicker } from './method-store';

const pad = (n: number) => String(n).padStart(2, '0');
const root = document.getElementById('prayer-app');

if (root) {
  const lang = (root.dataset.lang || 'de') as Lang;
  const locale = LOCALE[lang];
  const names = PRAYER_NAMES[lang];
  const place = { lat: Number(root.dataset.lat), lng: Number(root.dataset.lng), tz: root.dataset.tz! };
  let method: MethodId = 'mwl';
  let today: YMD = ymdInTz(new Date(), place.tz);
  let times = computeDay(place, today, method);
  const countdownEl = root.querySelector<HTMLElement>('[data-countdown]')!;

  const table = document.getElementById('month-table') as HTMLTableElement | null;
  let monthY = today.y;
  let monthM = today.m;

  /** Alle zeitabhängigen Anzeigen (heute, morgen, Fließtext, FAQ) aktualisieren. */
  function renderToday() {
    document.querySelectorAll<HTMLElement>('[data-time]').forEach((el) => {
      const k = el.dataset.time as PrayerKey;
      el.textContent = fmtTime(times[k], place.tz, locale);
      el.setAttribute('datetime', times[k].toISOString());
    });
    const tm = computeDay(place, addDays(today, 1), method);
    document.querySelectorAll<HTMLElement>('[data-tomorrow]').forEach((el) => {
      el.textContent = fmtTime(tm[el.dataset.tomorrow as PrayerKey], place.tz, locale);
    });
    document.querySelectorAll('[data-today-label]').forEach((el) => (el.textContent = fmtDateLong(today, locale)));
    document.querySelectorAll('[data-hijri]').forEach((el) => (el.textContent = hijriLong(today, locale)));
  }

  const renderMonth = () => {
    if (!table) return;
    const rows = monthRows(place, monthY, monthM, locale, method);
    const todayIso = isoDate(today);
    const peek = peekIndexes(rows, todayIso);
    table.tBodies[0].innerHTML = rows
      .map((r, i) => {
        const cls = [r.iso === todayIso ? 'is-today' : '', peek.has(i) ? 'peek' : ''].filter(Boolean).join(' ');
        return `<tr${cls ? ` class="${cls}"` : ''}><th scope="row">${r.label}</th><td>${r.hijri}</td>${PRAYER_KEYS.map((k) => `<td>${r.times[k]}</td>`).join('')}</tr>`;
      })
      .join('');
    document.querySelectorAll('[data-month-label]').forEach((el) => (el.textContent = monthLabel(monthY, monthM, locale)));
  };

  function tick() {
    const now = new Date();
    const cur = ymdInTz(now, place.tz);
    if (isoDate(cur) !== isoDate(today)) {
      today = cur;
      times = computeDay(place, today, method);
      renderToday();
      monthY = today.y; monthM = today.m; renderMonth();
    }
    let nextKey: PrayerKey = 'fajr';
    let nextTime: Date | null = null;
    for (const k of PRAYER_ORDER) {
      if (times[k] > now) { nextKey = k; nextTime = times[k]; break; }
    }
    if (!nextTime) nextTime = computeDay(place, addDays(today, 1), method).fajr;

    root!.querySelectorAll<HTMLElement>('.card').forEach((c) => c.classList.toggle('is-next', c.dataset.key === nextKey));
    const diff = Math.max(0, Math.floor((nextTime.getTime() - now.getTime()) / 1000));
    countdownEl.textContent = fill(UI[lang].countdown, {
      name: names[nextKey][0],
      time: fmtTime(nextTime, place.tz, locale),
      cd: `${pad(Math.floor(diff / 3600))}:${pad(Math.floor((diff % 3600) / 60))}:${pad(diff % 60)}`,
    });
  }

  // Methodenauswahl (gespeicherte Methode wird sofort angewendet)
  initMethodPicker(place.lat, (m) => {
    method = m;
    times = computeDay(place, today, method);
    renderToday();
    renderMonth();
    tick();
  });

  // Build-Tag ≠ heute (Seite aus dem Cache) → neu rendern
  if (isoDate(today) !== root.dataset.date) { renderToday(); renderMonth(); }

  tick();
  setInterval(tick, 1000);

  // Monatskalender: einklappen/aufklappen + Monatsnavigation
  const section = document.getElementById('month');
  const toggle = document.querySelector<HTMLButtonElement>('[data-month-toggle]');
  if (section && table && toggle) {
    const toggleLabel = toggle.querySelector('[data-toggle-label]')!;
    const setCollapsed = (collapsed: boolean) => {
      section.classList.toggle('is-collapsed', collapsed);
      toggle.setAttribute('aria-expanded', String(!collapsed));
      toggleLabel.textContent = collapsed ? toggle.dataset.show! : toggle.dataset.hide!;
    };

    toggle.addEventListener('click', () => {
      const collapsed = !section.classList.contains('is-collapsed');
      setCollapsed(collapsed);
      if (collapsed) section.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });

    const shift = (n: number) => {
      monthM += n;
      if (monthM < 1) { monthM = 12; monthY--; }
      if (monthM > 12) { monthM = 1; monthY++; }
      renderMonth();
      // anderer Monat → ganz anzeigen; aktueller Monat → eingeklappt lassen
      if (monthY !== today.y || monthM !== today.m) setCollapsed(false);
    };
    document.querySelector('[data-month-prev]')?.addEventListener('click', () => shift(-1));
    document.querySelector('[data-month-next]')?.addEventListener('click', () => shift(1));
    document.querySelector('[data-month-today]')?.addEventListener('click', () => {
      monthY = today.y; monthM = today.m; renderMonth();
    });
  }
}
