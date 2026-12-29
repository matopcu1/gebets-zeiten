import { PRAYER_KEYS, computeDay, ymdInTz, fmtTime, fmtDateLong, distanceKm } from '../lib/prayer';
import { LOCALE, PRAYER_NAMES, UI, fill, type Lang } from '../i18n/ui';

const app = document.getElementById('geo-app');

if (app) {
  const lang = (app.dataset.lang || 'de') as Lang;
  const ui = UI[lang];
  const locale = LOCALE[lang];
  const names = PRAYER_NAMES[lang];
  const btn = app.querySelector<HTMLButtonElement>('[data-geo-btn]')!;
  const status = app.querySelector<HTMLElement>('[data-geo-status]')!;
  const result = app.querySelector<HTMLElement>('[data-geo-result]')!;
  let cities: { name: string; href: string; lat: number; lng: number }[] = [];
  const loadCities = async () => {
    if (cities.length) return;
    const d: { n: string; h: string; a: number; o: number }[] = await fetch(app.dataset.index!).then((r) => r.json());
    cities = d.map((x) => ({ name: x.n, href: x.h, lat: x.a, lng: x.o }));
  };

  btn.addEventListener('click', () => {
    if (!('geolocation' in navigator)) { status.textContent = ui.geoUnsupported; return; }
    status.textContent = ui.geoLocating;
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        await loadCities();
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const place = { lat: coords.latitude, lng: coords.longitude, tz };
        const today = ymdInTz(new Date(), tz);
        const t = computeDay(place, today);
        const nearest = cities
          .map((c) => ({ ...c, km: distanceKm(coords.latitude, coords.longitude, c.lat, c.lng) }))
          .sort((a, b) => a.km - b.km)[0];

        status.textContent = `${fmtDateLong(today, locale)} · ${coords.latitude.toFixed(3)}°, ${coords.longitude.toFixed(3)}°`;
        result.innerHTML =
          `<ol class="cards">${PRAYER_KEYS.map(
            (k) => `<li class="card${k === 'sunrise' ? ' card-muted' : ''}"><span class="card-name">${names[k][0]}</span><span class="card-sub">${names[k][1]}</span><time class="card-time">${fmtTime(t[k], tz, locale)}</time></li>`,
          ).join('')}</ol>` +
          (nearest
            ? `<p class="muted">${fill(ui.nearest, { link: `<a href="${nearest.href}">${fill(ui.cityLink, { city: nearest.name })}</a>`, km: Math.round(nearest.km) })}</p>`
            : '');
        result.hidden = false;
      },
      () => { status.textContent = ui.geoError; },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  });
}

// ---------- Ortssuche (Tippen) ----------
const input = document.querySelector<HTMLInputElement>('[data-search]');
if (app && input) {
  const list = document.getElementById('city-results')!;
  const none = input.dataset.none || '';
  type Item = { n: string; l: string; s: string; h: string; key: string };
  let items: Item[] | null = null;
  let loading: Promise<Item[]> | null = null;
  let active = -1;
  let shown: Item[] = [];

  const norm = (s: string) =>
    s.toLowerCase().replace(/ß/g, 'ss').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g, '').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();

  const load = () =>
    (loading ??= fetch(app.dataset.index!)
      .then((r) => r.json())
      .then((d: Omit<Item, 'key'>[]) => (items = d.map((x) => ({ ...x, key: `${norm(x.n)}|${norm(x.l)}` })))));

  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

  function close() { list.hidden = true; input!.setAttribute('aria-expanded', 'false'); active = -1; }
  function highlight(i: number) {
    active = i;
    list.querySelectorAll('li').forEach((li, j) => li.classList.toggle('is-active', j === i));
    if (i >= 0) input!.setAttribute('aria-activedescendant', `city-opt-${i}`); else input!.removeAttribute('aria-activedescendant');
  }

  function render(q: string) {
    const n = norm(q);
    if (!n || !items) { close(); return; }
    shown = items
      .map((it) => ({ it, score: it.key.startsWith(n) ? 0 : it.key.includes('|' + n) ? 0 : it.key.includes(' ' + n) ? 1 : it.key.includes(n) ? 2 : 9 }))
      .filter((x) => x.score < 9)
      .sort((a, b) => a.score - b.score || a.it.n.localeCompare(b.it.n))
      .slice(0, 8)
      .map((x) => x.it);
    list.innerHTML = shown.length
      ? shown.map((it, i) => `<li id="city-opt-${i}" role="option"><a href="${it.h}"><strong>${esc(it.n)}</strong><span>${esc(it.s)}</span></a></li>`).join('')
      : `<li class="none" role="option" aria-disabled="true">${esc(none)}</li>`;
    list.hidden = false;
    input!.setAttribute('aria-expanded', 'true');
    highlight(shown.length ? 0 : -1);
  }

  input.addEventListener('focus', () => { void load(); });
  input.addEventListener('input', async () => { await load(); render(input.value); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) render(input.value); else highlight(Math.min(active + 1, shown.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); highlight(Math.max(active - 1, 0)); }
    else if (e.key === 'Enter') { const t = shown[active] ?? shown[0]; if (t && !list.hidden) { e.preventDefault(); location.href = t.h; } }
    else if (e.key === 'Escape') { close(); }
  });
  document.addEventListener('click', (e) => { if (!(e.target as HTMLElement).closest('.search')) close(); });
}