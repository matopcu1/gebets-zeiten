/**
 * Vorschaubild (1200×630) für Social Media / Messenger – wird beim Build erzeugt.
 * Nur Latin-Schrift (Inter), damit es in allen drei Sprachversionen passt.
 */
import fs from 'node:fs';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { PRAYER_KEYS, computeDay, fmtTime, ymdInTz, fmtDateLong, type PrayerKey } from './prayer';
import type { City } from '../data/cities';

const require = createRequire(import.meta.url);
const font = (w: number) => fs.readFileSync(require.resolve(`@fontsource/inter/files/inter-latin-${w}-normal.woff`));
const fonts = [
  { name: 'Inter', data: font(400), weight: 400 as const, style: 'normal' as const },
  { name: 'Inter', data: font(600), weight: 600 as const, style: 'normal' as const },
];

const NAMES: Record<PrayerKey, string> = {
  fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha',
};
const RED = '#d42a3c';

const el = (type: string, style: Record<string, unknown>, children?: unknown) => ({ type, props: { style: { display: 'flex', ...style }, children } });

async function render(tree: unknown): Promise<Uint8Array> {
  const svg = await satori(tree as never, { width: 1200, height: 630, fonts });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

const brand = el('div', { alignItems: 'center', gap: 16, fontSize: 30, fontWeight: 600, color: '#1f1a1b' }, [
  el('div', { width: 44, height: 44, borderRadius: 11, background: RED, alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 28, fontWeight: 600 }, 'G'),
  el('div', {}, [el('span', {}, 'Gebets-Zeiten'), el('span', { color: RED }, '.de')]),
]);

const frame = (inner: unknown[]) =>
  el('div', { boxSizing: 'border-box', width: 1200, height: 630, flexDirection: 'column', justifyContent: 'space-between', padding: '56px 72px', background: 'linear-gradient(160deg,#fdeff0 0%,#fff 60%)', fontFamily: 'Inter', borderTop: `12px solid ${RED}` }, inner);

export async function cityImage(city: City): Promise<Uint8Array> {
  const place = { lat: city.lat, lng: city.lng, tz: city.tz };
  const today = ymdInTz(new Date(), city.tz);
  const t = computeDay(place, today);
  const row = (keys: PrayerKey[]) =>
    el('div', { gap: 16, width: '100%' }, keys.map((k) =>
      el('div', { flexDirection: 'column', flex: 1, minWidth: 0, background: '#fff', border: '2px solid #f1dcde', borderRadius: 20, padding: '20px 22px' }, [
        el('div', { fontSize: 26, color: '#6b6264' }, NAMES[k]),
        el('div', { fontSize: 50, fontWeight: 600, color: '#1f1a1b', marginTop: 4 }, fmtTime(t[k], city.tz)),
      ])));
  return render(frame([
    brand,
    el('div', { flexDirection: 'column', gap: 6 }, [
      el('div', { fontSize: 80, fontWeight: 600, color: '#1f1a1b' }, `Gebetszeiten ${city.name}`),
      el('div', { fontSize: 30, color: '#6b6264' }, `${fmtDateLong(today)} · MWL`),
    ]),
    row(['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']),
  ]));
}

export async function defaultImage(): Promise<Uint8Array> {
  return render(frame([
    brand,
    el('div', { flexDirection: 'column', gap: 14 }, [
      el('div', { fontSize: 92, fontWeight: 600, color: '#1f1a1b' }, 'Gebetszeiten heute'),
      el('div', { fontSize: 38, color: '#6b6264' }, 'Deutschland · Österreich · Schweiz'),
    ]),
    el('div', { gap: 16, fontSize: 30, color: RED, fontWeight: 600 }, PRAYER_KEYS.filter((k) => k !== 'sunrise').map((k) => el('div', { background: '#fdeff0', borderRadius: 999, padding: '10px 26px' }, NAMES[k]))),
  ]));
}
