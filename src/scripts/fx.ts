/**
 * VORSCHAU „Neues Design“ – Effekte, Animationen, 3D.
 * Alles hängt an <html class="fx">. Ohne diese Klasse ändert sich nichts.
 * Ein-/Ausschalten: Knopf unten links oder URL ?fx=1 / ?fx=0.
 */

const KEY = 'gz-fx';
const html = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;

/* ---------- Umschalter ---------- */
function addToggle() {
  const on = html.classList.contains('fx');
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'fx-toggle no-print';
  b.innerHTML = `<span class="fx-dot" aria-hidden="true"></span><span class="fx-long">Neues Design </span>Vorschau: <strong>${on ? 'An' : 'Aus'}</strong>`;
  b.addEventListener('click', () => {
    try { localStorage.setItem(KEY, on ? '0' : '1'); } catch { /* */ }
    location.reload();
  });
  document.body.appendChild(b);
}

/* ---------- Helfer ---------- */
const timeOf = (root: ParentNode, k: string): number | null => {
  const el = root.querySelector<HTMLTimeElement>(`.card time[data-time="${k}"]`);
  const v = el?.getAttribute('datetime');
  return v ? new Date(v).getTime() : null;
};
const H = 3600000;

/* ---------- Heute-Box: Tageszeit-Farbe + interaktiver Tag-Simulator ---------- */
async function enhanceToday() {
  const today = document.querySelector<HTMLElement>('.today');
  if (!today) return;
  const setPhase = () => {
    const now = Date.now();
    const t = Object.fromEntries(['fajr', 'sunrise', 'asr', 'maghrib', 'isha'].map((k) => [k, timeOf(today, k)])) as Record<string, number>;
    if (Object.values(t).some((v) => v == null)) return;
    let phase = 'day';
    if (now < t.fajr || now >= t.isha) phase = 'night';
    else if (now < t.sunrise) phase = 'dawn';
    else if (now < t.sunrise + H) phase = 'morning';
    else if (now < t.asr) phase = 'day';
    else if (now < t.maghrib - 0.5 * H) phase = 'afternoon';
    else if (now < t.maghrib + 0.33 * H) phase = 'sunset';
    else phase = 'dusk';
    today.dataset.phase = phase;
  };
  setPhase();
  setInterval(setPhase, 60000);
  const { mountSky } = await import('./fx-sky');
  mountSky(today);
}

/* ---------- Qibla: 3D-Globus + Kompass ---------- */
function enhanceQibla() {
  const sec = document.getElementById('qibla');
  if (!sec) return;
  const lat = Number(sec.dataset.lat), lng = Number(sec.dataset.lng), bearing = Number(sec.dataset.bearing);
  import('./fx-compass').then(({ mountCompass }) => mountCompass(sec.querySelector('[data-compass]')!, bearing));
  const globeEl = sec.querySelector<HTMLElement>('[data-globe]')!;
  const io = new IntersectionObserver(async ([en]) => {
    if (!en.isIntersecting) return;
    io.disconnect();
    const { mountGlobe } = await import('./fx-globe');
    mountGlobe(globeEl, { lat, lng, label: sec.dataset.name! }, { lat: 21.4225, lng: 39.8262, label: sec.dataset.mecca! });
  }, { rootMargin: '200px' });
  io.observe(globeEl);
}
/* ---------- 3D-Neigung der Karten ---------- */
function tilt(selector: string, max = 10) {
  if (!finePointer || reduced) return;
  document.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(x - 0.5) * max}deg`);
      el.style.setProperty('--rx', `${(0.5 - y) * max}deg`);
      el.style.setProperty('--mx', `${x * 100}%`);
      el.style.setProperty('--my', `${y * 100}%`);
      el.classList.add('is-tilting');
    });
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.classList.remove('is-tilting');
    });
  });
}

/* ---------- Einblenden beim Scrollen ---------- */
function reveal() {
  const items = document.querySelectorAll<HTMLElement>('main article > *:not(.page-head), main > section:not(.hero), .cta, .faq details');
  if (reduced || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach((el, i) => {
    if (el.getBoundingClientRect().top < innerHeight) return; // sichtbarer Bereich: nicht verstecken
    el.classList.add('reveal');
    el.style.setProperty('--d', `${(i % 4) * 60}ms`);
    io.observe(el);
  });
}

/* ---------- Startseite: schwebender 3D-Halbmond ---------- */
function heroOrb() {
  const hero = document.querySelector<HTMLElement>('.hero');
  if (!hero) return;
  const orb = document.createElement('div');
  orb.className = 'fx-orb';
  orb.setAttribute('aria-hidden', 'true');
  orb.innerHTML = `
    <div class="fx-orb-inner">
      <svg viewBox="0 0 200 200">
        <defs>
          <linearGradient id="fxMoonG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffe7a8"/><stop offset="100%" stop-color="#e8a33a"/></linearGradient>
          <radialGradient id="fxHalo"><stop offset="0%" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="100%" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>
        </defs>
        <circle cx="100" cy="100" r="96" fill="url(#fxHalo)"/>
        <path d="M128 40a62 62 0 1 0 32 112A52 52 0 1 1 128 40Z" fill="url(#fxMoonG)"/>
        <path d="m150 62 4 9 10 1-7.5 6.5 2.2 9.8-8.7-5-8.7 5 2.2-9.8L136 72l10-1Z" fill="#d42a3c"/>
      </svg>
      <i></i><i></i><i></i><i></i><i></i>
    </div>`;
  hero.prepend(orb);
  if (!finePointer || reduced) return;
  addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    orb.style.setProperty('--px', `${x * 24}deg`);
    orb.style.setProperty('--py', `${-y * 18}deg`);
  });
}

/* ---------- Start ---------- */
function init() {
  addToggle();
  if (!html.classList.contains('fx')) return;
  enhanceToday();
  tilt('.today .card', 12);
  tilt('.geo-box', 4);
  reveal();
  heroOrb();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
