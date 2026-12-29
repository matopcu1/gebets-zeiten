/**
 * Qibla-Kompass: Scheibe mit der Maus/dem Finger drehen; auf dem Handy über den echten Kompass (Geräteausrichtung).
 * Zeigt der Pfeil nach oben, ist die Richtung gefunden (Farbe + kurzes Vibrieren).
 */
export function mountCompass(root: HTMLElement, bearing: number) {
  const dial = root.querySelector<HTMLElement>('[data-dial]')!;
  const status = root.querySelector<HTMLElement>('[data-compass-status]')!;
  const startBtn = root.querySelector<HTMLButtonElement>('[data-compass-start]')!;
  const msgAligned = root.dataset.aligned || 'Ausgerichtet ✓';
  const msgTurn = root.dataset.turn || 'Drehe weiter …';
  const msgNoSensor = root.dataset.nosensor || 'Kein Kompass-Sensor gefunden.';

  // Scheibe ist so gedreht, dass Norden oben ist; der Pfeil zeigt auf `bearing`.
  let heading = 0; // Blickrichtung (Grad); Scheibe dreht sich um -heading
  let wasAligned = false;
  const paint = () => {
    dial.style.setProperty('--rot', `${-heading}deg`);
    const off = ((bearing - heading) % 360 + 540) % 360 - 180; // Abweichung des Pfeils von oben
    const aligned = Math.abs(off) < 4;
    root.classList.toggle('is-aligned', aligned);
    status.textContent = aligned ? msgAligned : `${msgTurn} ${off > 0 ? '↻' : '↺'} ${Math.abs(Math.round(off))}°`;
    if (aligned && !wasAligned && 'vibrate' in navigator) navigator.vibrate?.(60);
    wasAligned = aligned;
  };

  // Ziehen (Maus/Finger) dreht die Scheibe
  let drag = false, lastAng = 0;
  const angleAt = (e: PointerEvent) => {
    const r = dial.getBoundingClientRect();
    return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI;
  };
  dial.addEventListener('pointerdown', (e) => { drag = true; lastAng = angleAt(e); dial.setPointerCapture(e.pointerId); root.classList.add('is-drag'); });
  dial.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const a = angleAt(e);
    let d = a - lastAng; if (d > 180) d -= 360; if (d < -180) d += 360;
    heading = (heading - d + 360) % 360; lastAng = a; paint();
  });
  const up = () => { drag = false; root.classList.remove('is-drag'); };
  dial.addEventListener('pointerup', up); dial.addEventListener('pointercancel', up);
  dial.style.touchAction = 'none';

  // Echter Kompass (Handy)
  const onOrient = (e: DeviceOrientationEvent & { webkitCompassHeading?: number }) => {
    let h: number | null = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading;
    else if (e.absolute && typeof e.alpha === 'number') h = 360 - e.alpha;
    if (h == null) return;
    heading = h; paint();
  };
  const hasSensor = 'DeviceOrientationEvent' in window && matchMedia('(pointer: coarse)').matches;
  if (!hasSensor) startBtn.hidden = true;
  startBtn.addEventListener('click', async () => {
    try {
      const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
      if (typeof DOE.requestPermission === 'function') {
        const res = await DOE.requestPermission();
        if (res !== 'granted') { status.textContent = msgNoSensor; return; }
      }
      window.addEventListener('deviceorientationabsolute' as 'deviceorientation', onOrient as EventListener, true);
      window.addEventListener('deviceorientation', onOrient as EventListener, true);
      startBtn.hidden = true;
      root.classList.add('is-live');
    } catch { status.textContent = msgNoSensor; }
  });

  heading = 0;
  paint();
}
