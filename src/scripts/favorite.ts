/** Lieblingsstadt speichern (Stadtseite) und anzeigen (Startseite). */
import { computeDay, fmtTime, ymdInTz, PRAYER_ORDER } from '../lib/prayer';
import { getMethod } from './method-store';

const KEY = 'gz-fav';
interface Fav { n: string; h: string; lat: number; lng: number; tz: string }
const read = (): Fav | null => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };

// Stadtseite: Knopf
const btn = document.querySelector<HTMLButtonElement>('[data-fav]');
if (btn) {
  const me: Fav = JSON.parse(btn.dataset.fav!);
  const paint = () => {
    const on = read()?.h === me.h;
    btn.textContent = on ? btn.dataset.labelSaved! : btn.dataset.labelSave!;
    btn.classList.toggle('is-on', on);
  };
  btn.addEventListener('click', () => {
    try {
      if (read()?.h === me.h) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify(me));
    } catch { /* */ }
    paint();
  });
  paint();
}

// Startseite: Box „Deine Stadt“
const box = document.querySelector<HTMLElement>('[data-fav-box]');
if (box) {
  const f = read();
  if (f) {
    const t = computeDay({ lat: f.lat, lng: f.lng, tz: f.tz }, ymdInTz(new Date(), f.tz), getMethod());
    const names = JSON.parse(box.dataset.names || '{}');
    box.querySelector('[data-fav-name]')!.textContent = f.n;
    box.querySelector<HTMLAnchorElement>('[data-fav-link]')!.href = f.h;
    box.querySelector('[data-fav-times]')!.innerHTML = PRAYER_ORDER.map((k) => `<span><b>${names[k] ?? k}</b> ${fmtTime(t[k], f.tz)}</span>`).join('');
    box.hidden = false;
  }
}
