/**
 * Eigene Sonnenstands-Berechnung (NOAA/Meeus, Genauigkeit ≈ ±10 s).
 * Keine Abhängigkeiten – läuft im Build (Node) und im Browser identisch.
 */
const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const sin = (d: number) => Math.sin(d * RAD);
const cos = (d: number) => Math.cos(d * RAD);

/** Julianisches Datum für UTC-Mitternacht des Kalendertags + Stunden. */
export function julianDay(y: number, m: number, d: number, hoursUTC = 0): number {
  if (m <= 2) { y -= 1; m += 12; }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5 + hoursUTC / 24;
}

/** Deklination (°) und Zeitgleichung (Minuten) zum Julianischen Datum. */
export function sunPosition(jd: number): { decl: number; eqt: number } {
  const T = (jd - 2451545) / 36525;
  const L0 = (((280.46646 + T * (36000.76983 + T * 0.0003032)) % 360) + 360) % 360;
  const M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
  const e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
  const C = sin(M) * (1.914602 - T * (0.004817 + 0.000014 * T)) + sin(2 * M) * (0.019993 - 0.000101 * T) + sin(3 * M) * 0.000289;
  const trueLong = L0 + C;
  const omega = 125.04 - 1934.136 * T;
  const lambda = trueLong - 0.00569 - 0.00478 * sin(omega);
  const eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
  const eps = eps0 + 0.00256 * cos(omega);
  const decl = Math.asin(sin(eps) * sin(lambda)) * DEG;
  const y = Math.tan((eps / 2) * RAD) ** 2;
  const eqt = 4 * DEG * (y * sin(2 * L0) - 2 * e * sin(M) + 4 * e * y * sin(M) * cos(2 * L0) - 0.5 * y * y * sin(4 * L0) - 1.25 * e * e * sin(2 * M));
  return { decl, eqt };
}

export interface Sun {
  /** Sonnenhöchststand (UTC-ms) */
  transit: number;
  /** Zeitpunkt (UTC-ms), an dem die Sonne die Höhe `alt` (°) erreicht; null wenn nie. */
  at(alt: number, afterTransit: boolean): number | null;
  /** Asr-Zeitpunkt für Schattenfaktor 1 (Standard) oder 2 (Hanafi). */
  asr(factor: 1 | 2): number | null;
  /** Dauer (ms) vom Sonnenuntergang bis Sonnenaufgang am Folgetag ist beim Aufrufer zu bilden. */
  decl: number;
}

const MS_MIN = 60000;

/**
 * @param fixedHourUTC wenn gesetzt, wird die Deklination für den ganzen Tag zu dieser UTC-Stunde
 *        festgehalten (einfachere Tabellenverfahren, z. B. Diyanet); sonst wird am Ereigniszeitpunkt gerechnet.
 */
export function sunFor(y: number, m: number, d: number, lat: number, lng: number, fixedHourUTC?: number): Sun {
  const dayStart = Date.UTC(y, m - 1, d);
  const jd0 = julianDay(y, m, d, 0);

  const fixedDecl = fixedHourUTC == null ? null : sunPosition(jd0 + fixedHourUTC / 24).decl;
  const pos = (estMin: number) => {
    const p = sunPosition(jd0 + estMin / 1440);
    return fixedDecl == null ? p : { decl: fixedDecl, eqt: p.eqt };
  };

  // Transit (iterativ)
  let tMin = 720 - 4 * lng; // Minuten seit UTC-Mitternacht
  for (let i = 0; i < 3; i++) {
    const { eqt } = pos(tMin);
    tMin = 720 - 4 * lng - eqt;
  }
  const noon = pos(tMin);

  /** Stundenwinkel in Minuten; clamp=true begrenzt auf den gültigen Bereich (für Zwischenschritte). */
  const hourAngleMin = (alt: number, decl: number, clamp: boolean): number | null => {
    const c = (sin(alt) - sin(lat) * sin(decl)) / (cos(lat) * cos(decl));
    if (c < -1 || c > 1) return clamp ? 4 * Math.acos(Math.max(-1, Math.min(1, c))) * DEG : null;
    return 4 * Math.acos(c) * DEG;
  };

  const at = (alt: number, after: boolean): number | null => {
    let est = tMin;
    for (let i = 0; i < 5; i++) {
      const { decl, eqt } = pos(est);
      const h = hourAngleMin(alt, decl, i < 4);
      if (h === null) return null;
      est = 720 - 4 * lng - eqt + (after ? h : -h);
    }
    return dayStart + est * MS_MIN;
  };

  return {
    transit: dayStart + tMin * MS_MIN,
    decl: noon.decl,
    at,
    asr(factor) {
      const alt = Math.atan(1 / (factor + Math.tan(Math.abs(lat - noon.decl) * RAD))) * DEG;
      return at(alt, true);
    },
  };
}
