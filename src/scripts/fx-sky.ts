/**
 * Interaktiver Tag-Simulator (Vorschau-Design).
 * Himmel, Sonne/Mond, Sterne und eine Silhouette mit Moschee – die Sonne lässt sich
 * mit Maus/Finger durch den ganzen Tag ziehen; Gebetsmarker springen per Klick.
 */

type K = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
const KEYS: K[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const MIN = 60000, H = 3600000, DAY = 86400000;

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, f: number): RGB => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// Himmelsfarben: [oben, unten, Dunkelheit 0..1]
const SKY: Record<string, [RGB, RGB, number]> = {
  night: [hex('#0d1333'), hex('#2b2f66'), 1],
  predawn: [hex('#1b2156'), hex('#6a4f8f'), 0.8],
  dawn: [hex('#4a5aa8'), hex('#f6a487'), 0.4],
  morning: [hex('#8ec4f2'), hex('#ffe2c6'), 0.08],
  day: [hex('#5aa9f2'), hex('#d4ebff'), 0],
  afternoon: [hex('#73b2ee'), hex('#ffe8cc'), 0],
  golden: [hex('#f0a35a'), hex('#ffd99e'), 0.1],
  sunset: [hex('#d24f5e'), hex('#ffb066'), 0.3],
  dusk: [hex('#3f3577'), hex('#d0707c'), 0.65],
};

/** kleiner, reproduzierbarer Zufall */
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const SKY_TXT = {
  de: { hint: '⟵ Sonne ziehen – reise durch den Tag ⟶', time: (n: string) => `${n}-Zeit`, now: 'jetzt', btn: '● Jetzt' },
  tr: { hint: '⟵ Güneşi sürükle – gün boyunca gez ⟶', time: (n: string) => `${n} vakti`, now: 'şimdi', btn: '● Şimdi' },
  ar: { hint: '⟵ اسحب الشمس – تنقّل عبر اليوم ⟶', time: (n: string) => `وقت ${n}`, now: 'الآن', btn: '● الآن' },
};

export function mountSky(today: HTMLElement) {
  const tz = today.dataset.tz || 'Europe/Berlin';
  const L = SKY_TXT[(today.dataset.lang as 'de' | 'tr' | 'ar') || 'de'] ?? SKY_TXT.de;
  const wrap = document.createElement('div');
  wrap.className = 'fx-sky';
  wrap.innerHTML = `
    <canvas tabindex="0" role="slider" aria-label="Tageszeit simulieren – Sonne ziehen" aria-valuemin="0" aria-valuemax="1439"></canvas>
    <div class="fx-sky-read"><strong data-sky-time>--:--</strong><span data-sky-label></span></div>
    <button type="button" class="fx-sky-now" data-sky-now hidden>${L.btn}</button>
    <div class="fx-sky-marks" data-sky-marks></div>
    <div class="fx-sky-hint" data-sky-hint>${L.hint}</div>`;
  const next = today.querySelector('.next');
  (next ?? today.firstElementChild)!.after(wrap);

  const canvas = wrap.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const timeEl = wrap.querySelector<HTMLElement>('[data-sky-time]')!;
  const labelEl = wrap.querySelector<HTMLElement>('[data-sky-label]')!;
  const nowBtn = wrap.querySelector<HTMLButtonElement>('[data-sky-now]')!;
  const marksEl = wrap.querySelector<HTMLElement>('[data-sky-marks]')!;
  const hint = wrap.querySelector<HTMLElement>('[data-sky-hint]')!;

  const minutesOfDay = (ms: number) => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(ms));
    const g = (t: string) => +p.find((x) => x.type === t)!.value;
    return g('hour') * 60 + g('minute') + g('second') / 60;
  };
  const fmt = (ms: number) => new Date(ms).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit', timeZone: tz });

  // Zeiten aus den Karten lesen (reagiert auf Methodenwechsel)
  let T = {} as Record<K, number>;
  let names = {} as Record<K, string>;
  let dayStart = 0;
  const readTimes = () => {
    KEYS.forEach((k) => {
      const el = today.querySelector<HTMLTimeElement>(`.card time[data-time="${k}"]`);
      T[k] = new Date(el!.getAttribute('datetime')!).getTime();
      names[k] = el!.closest('.card')!.querySelector('.card-name')!.textContent!.trim();
    });
    const now = Date.now();
    dayStart = now - minutesOfDay(now) * MIN;
    // Zeiten auf den heutigen Kalendertag legen
    KEYS.forEach((k) => { while (T[k] < dayStart) T[k] += DAY; while (T[k] >= dayStart + DAY) T[k] -= DAY; });
    renderMarks();
  };

  // Simulationszustand
  let live = true;
  let simT = Date.now();
  let anim: { from: number; to: number; start: number } | null = null;
  const tNow = () => (live ? Date.now() : simT);

  const keyframes = (): [number, string][] => [
    [dayStart, 'night'],
    [T.fajr, 'predawn'],
    [T.sunrise - 20 * MIN, 'dawn'],
    [T.sunrise + 25 * MIN, 'morning'],
    [T.sunrise + 100 * MIN, 'day'],
    [T.asr, 'afternoon'],
    [T.maghrib - 45 * MIN, 'golden'],
    [T.maghrib, 'sunset'],
    [T.maghrib + 35 * MIN, 'dusk'],
    [T.isha, 'night'],
    [dayStart + DAY, 'night'],
  ];
  const skyAt = (t: number) => {
    const kf = keyframes();
    for (let i = 0; i < kf.length - 1; i++) {
      const [a, ka] = kf[i], [b, kb] = kf[i + 1];
      if (t >= a && t <= b) {
        const f = b === a ? 0 : (t - a) / (b - a);
        const A = SKY[ka], B = SKY[kb];
        return { top: mix(A[0], B[0], f), bottom: mix(A[1], B[1], f), dark: A[2] + (B[2] - A[2]) * f };
      }
    }
    const N = SKY.night;
    return { top: N[0], bottom: N[1], dark: 1 };
  };
  const periodAt = (t: number): K => {
    let cur: K = 'isha';
    for (const k of KEYS) if (t >= T[k]) cur = k;
    return t < T.fajr ? 'isha' : cur;
  };

  // Größe
  let W = 0, Hh = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.clientWidth; Hh = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = Hh * dpr;
    buildScene();
    renderMarks();
  };

  // Szene (Sterne, Gebäude) einmal erzeugen
  let stars: { x: number; y: number; r: number; p: number }[] = [];
  let buildings: { x: number; w: number; h: number; win: [number, number, number][] }[] = [];
  const buildScene = () => {
    const r = rng(7);
    stars = Array.from({ length: 140 }, () => ({ x: r(), y: r() * 0.72, r: r() * 1.2 + 0.3, p: r() * 6.28 }));
    buildings = [];
    let x = -0.01;
    while (x < 1.02) {
      const w = 0.03 + r() * 0.05;
      const h = 0.08 + r() * 0.16;
      const win: [number, number, number][] = [];
      const cols = Math.max(1, Math.floor((w * W) / 9)), rows = Math.max(1, Math.floor((h * Hh) / 11));
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if (r() > 0.45) win.push([i / cols, j / rows, r()]);
      if (!(x > 0.55 && x < 0.72)) buildings.push({ x, w, h, win });
      x += w + r() * 0.012;
    }
  };

  const drawMosque = (cx: number, base: number, s: number, col: string, dark: number) => {
    ctx.fillStyle = col;
    // Hauptbau
    ctx.fillRect(cx - 46 * s, base - 34 * s, 92 * s, 34 * s);
    // Kuppel
    ctx.beginPath(); ctx.ellipse(cx, base - 34 * s, 34 * s, 36 * s, 0, Math.PI, 0); ctx.fill();
    ctx.fillRect(cx - 1.5 * s, base - 82 * s, 3 * s, 14 * s);
    // Halbmond auf der Kuppel
    ctx.beginPath(); ctx.arc(cx, base - 86 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(cx + 2.5 * s, base - 87 * s, 4.2 * s, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    // Minarette
    for (const dx of [-68, 68]) {
      const mx = cx + dx * s;
      ctx.fillRect(mx - 4 * s, base - 96 * s, 8 * s, 96 * s);
      ctx.fillRect(mx - 6.5 * s, base - 70 * s, 13 * s, 4 * s);
      ctx.beginPath(); ctx.moveTo(mx - 5 * s, base - 96 * s); ctx.lineTo(mx, base - 116 * s); ctx.lineTo(mx + 5 * s, base - 96 * s); ctx.fill();
    }
    // Fenster/Bögen leuchten nachts
    if (dark > 0.35) {
      ctx.fillStyle = `rgba(255,214,130,${(dark - 0.35) * 1.2})`;
      for (let i = -2; i <= 2; i++) {
        const wx = cx + i * 16 * s;
        ctx.beginPath(); ctx.moveTo(wx - 4 * s, base - 4 * s); ctx.lineTo(wx - 4 * s, base - 18 * s);
        ctx.arc(wx, base - 18 * s, 4 * s, Math.PI, 0); ctx.lineTo(wx + 4 * s, base - 4 * s); ctx.fill();
      }
      for (const dx of [-68, 68]) { ctx.beginPath(); ctx.arc(cx + dx * s, base - 76 * s, 2.2 * s, 0, Math.PI * 2); ctx.fill(); }
    }
  };

  let last = 0;
  const draw = (ts: number) => {
    if (anim) {
      const k = Math.min(1, (ts - anim.start) / 900);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      simT = anim.from + (anim.to - anim.from) * e;
      if (k >= 1) anim = null;
    }
    const t = tNow();
    const sky = skyAt(t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const horizon = Hh * 0.78;

    // Himmel
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, css(sky.top)); g.addColorStop(1, css(sky.bottom));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);

    // Sterne
    if (sky.dark > 0.3) {
      const a = (sky.dark - 0.3) / 0.7;
      for (const s of stars) {
        const tw = 0.55 + 0.45 * Math.sin(ts / 700 + s.p);
        ctx.fillStyle = `rgba(255,255,255,${a * tw})`;
        ctx.beginPath(); ctx.arc(s.x * W, s.y * horizon, s.r, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Sonne / Mond an der Zeitposition
    const x = ((t - dayStart) / DAY) * W;
    const isDay = t >= T.sunrise && t < T.maghrib;
    const arcH = horizon * 0.78;
    let f: number;
    if (isDay) f = (t - T.sunrise) / (T.maghrib - T.sunrise);
    else if (t >= T.maghrib) f = (t - T.maghrib) / (T.sunrise + DAY - T.maghrib);
    else f = (t - (T.maghrib - DAY)) / (T.sunrise - (T.maghrib - DAY));
    const y = horizon - Math.sin(Math.PI * Math.min(1, Math.max(0, f))) * arcH + 6;
    if (isDay) {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 70);
      glow.addColorStop(0, 'rgba(255,244,200,0.95)'); glow.addColorStop(0.25, 'rgba(255,200,90,0.55)'); glow.addColorStop(1, 'rgba(255,170,80,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 70, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
    } else {
      const glow = ctx.createRadialGradient(x, y, 2, x, y, 46);
      glow.addColorStop(0, 'rgba(220,225,255,0.5)'); glow.addColorStop(1, 'rgba(200,205,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f3f1ff'; ctx.beginPath(); ctx.arc(x, y, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = css(skyAt(t).top); ctx.beginPath(); ctx.arc(x + 5, y - 3, 10.5, 0, Math.PI * 2); ctx.fill();
    }

    // Stadt-Silhouette
    const bodyCol = mix(hex('#5b5f8f'), hex('#090b1c'), sky.dark);
    const col = css(bodyCol);
    for (const b of buildings) {
      const bx = b.x * W, bw = b.w * W, bh = b.h * Hh;
      ctx.fillStyle = col; ctx.fillRect(bx, horizon - bh, bw, bh + Hh);
      if (sky.dark > 0.4) {
        for (const [wx, wy, p] of b.win) {
          const on = 0.6 + 0.4 * Math.sin(ts / 2400 + p * 40);
          ctx.fillStyle = `rgba(255,210,120,${(sky.dark - 0.4) * 1.4 * on * (p > 0.25 ? 1 : 0)})`;
          ctx.fillRect(bx + 3 + wx * (bw - 6), horizon - bh + 4 + wy * (bh - 6), 3, 4);
        }
      }
    }
    drawMosque(W * 0.635, horizon, Math.min(1, Hh / 230), col, sky.dark);
    ctx.fillStyle = col; ctx.fillRect(0, horizon, W, Hh - horizon);

    // Zeitlinie unten
    ctx.fillStyle = `rgba(255,255,255,${0.12 + sky.dark * 0.1})`;
    ctx.fillRect(0, Hh - 3, W, 3);
    ctx.fillStyle = '#d42a3c';
    ctx.fillRect(0, Hh - 3, x, 3);

    // Anzeige
    const p = periodAt(t);
    timeEl.textContent = fmt(t);
    labelEl.textContent = `${p === 'sunrise' ? names.sunrise : L.time(names[p])}${live ? ` · ${L.now}` : ''}`;
    wrap.classList.toggle('is-dark', sky.dark > 0.45);
    canvas.setAttribute('aria-valuenow', String(Math.round(minutesOfDay(t))));
    canvas.setAttribute('aria-valuetext', `${fmt(t)} – ${names[p]}`);
    today.querySelectorAll<HTMLElement>('.card').forEach((c) => c.classList.toggle('fx-sim-on', !live && c.dataset.key === p));
  };

  const loop = (ts: number) => {
    if (visible && ts - last > 30) { last = ts; draw(ts); }
    requestAnimationFrame(loop);
  };

  // Marker
  function renderMarks() {
    if (!W || !dayStart) return;
    marksEl.innerHTML = KEYS.map((k, i) => {
      const left = ((T[k] - dayStart) / DAY) * 100;
      return `<button type="button" class="fx-mark ${i % 2 ? 'lo' : 'hi'}" style="left:${left}%" data-k="${k}" title="${names[k]} ${fmt(T[k])}"><i></i><span>${names[k]}<b>${fmt(T[k])}</b></span></button>`;
    }).join('');
  }
  marksEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-k]');
    if (!b) return;
    goTo(T[b.dataset.k as K] + 60000);
  });

  const goTo = (to: number) => {
    const from = tNow();
    live = false; nowBtn.hidden = false; hideHint();
    anim = { from, to, start: performance.now() };
  };
  nowBtn.addEventListener('click', () => {
    goTo(Date.now());
    setTimeout(() => { live = true; nowBtn.hidden = true; }, 950);
  });
  const hideHint = () => hint.classList.add('gone');

  // Ziehen
  let dragging = false;
  const setFromX = (clientX: number) => {
    const r = canvas.getBoundingClientRect();
    const fx = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    anim = null; live = false; nowBtn.hidden = false; hideHint();
    simT = dayStart + fx * DAY;
  };
  canvas.addEventListener('pointerdown', (e) => { dragging = true; canvas.setPointerCapture(e.pointerId); setFromX(e.clientX); wrap.classList.add('is-drag'); });
  canvas.addEventListener('pointermove', (e) => { if (dragging) setFromX(e.clientX); });
  const end = () => { dragging = false; wrap.classList.remove('is-drag'); };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('keydown', (e) => {
    const step = e.shiftKey ? 60 * MIN : 10 * MIN;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      live = false; nowBtn.hidden = false; hideHint();
      simT = Math.min(dayStart + DAY - 1, Math.max(dayStart, tNow() + (e.key === 'ArrowRight' ? step : -step)));
    }
  });

  // Sichtbarkeit / Größe / Zeitenänderungen
  let visible = true;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(wrap);
  new ResizeObserver(resize).observe(canvas);
  new MutationObserver(readTimes).observe(today.querySelector('.cards')!, { subtree: true, attributes: true, attributeFilter: ['datetime'] });

  readTimes();
  resize();
  requestAnimationFrame(loop);
}
