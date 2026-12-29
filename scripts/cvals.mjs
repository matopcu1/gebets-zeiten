import { sunPosition, julianDay } from '../src/lib/solar.ts';
const RAD = Math.PI / 180;
function cAt(y, m, d, lat, lng, alt, after, hUTC) {
  // iteriere wie in solar.ts
  const jd0 = julianDay(y, m, d, 0);
  let est = 720 - 4 * lng; let c;
  for (let i = 0; i < 4; i++) {
    const { decl, eqt } = sunPosition(jd0 + est / 1440);
    c = (Math.sin(alt * RAD) - Math.sin(lat * RAD) * Math.sin(decl * RAD)) / (Math.cos(lat * RAD) * Math.cos(decl * RAD));
    const h = 4 * Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
    est = 720 - 4 * lng - eqt + (after ? h : -h);
  }
  return c;
}
console.log('hamburg 05-13 fajr valid@waqti: c=', cAt(2026, 5, 13, 53.551, 9.994, -18, false).toFixed(5));
console.log('hamburg 05-14 fajr ALT@waqti  : c=', cAt(2026, 5, 14, 53.551, 9.994, -18, false).toFixed(5));
console.log('berlin 05-17 fajr valid@waqti : c=', cAt(2026, 5, 17, 52.52, 13.405, -18, false).toFixed(5));
console.log('berlin 05-18 fajr ALT@waqti   : c=', cAt(2026, 5, 18, 52.52, 13.405, -18, false).toFixed(5));
console.log('berlin 07-26 fajr ALT@waqti   : c=', cAt(2026, 7, 26, 52.52, 13.405, -18, false).toFixed(5));
console.log('berlin 07-27 fajr valid@waqti : c=', cAt(2026, 7, 27, 52.52, 13.405, -18, false).toFixed(5));
console.log('hamburg 07-30 ALT / 07-31 valid:', cAt(2026, 7, 30, 53.551, 9.994, -18, false).toFixed(5), cAt(2026, 7, 31, 53.551, 9.994, -18, false).toFixed(5));
