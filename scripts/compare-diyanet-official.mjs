// Vergleich mit den OFFIZIELLEN Diyanet-Zeiten (namazvakitleri.diyanet.gov.tr), Monatsansicht.
// Aufruf: npx tsx scripts/compare-diyanet-official.mjs
import { finalTimes } from '../src/lib/engine.ts';
const CITIES = [
  { name: 'Berlin', id: 11002, lat: 52.52, lng: 13.405 },
  { name: 'Hamburg', id: 11012, lat: 53.5507, lng: 9.993 },
  { name: 'Leinfelden-Echterdingen', id: 10848, lat: 48.6928, lng: 9.1428 },
];
const TR_MONTH = { Ocak: 1, Şubat: 2, Mart: 3, Nisan: 4, Mayıs: 5, Haziran: 6, Temmuz: 7, Ağustos: 8, Eylül: 9, Ekim: 10, Kasım: 11, Aralık: 12 };
const keys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
const fmt = (d) => new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
const mins = (s) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };
for (const c of CITIES) {
  const html = await fetch(`https://namazvakitleri.diyanet.gov.tr/tr-TR/${c.id}`, { headers: { 'User-Agent': 'Mozilla/5.0' } }).then((r) => r.text());
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#\d+;/g, (m) => String.fromCharCode(+m.slice(2, -1))).replace(/\s+/g, ' ');
  const re = /(\d{2}) (\S+) (\d{4}) \S+ \d+ \S+ \d{4} (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2})/g;
  const seen = new Set();
  const diffs = Object.fromEntries(keys.map((k) => [k, []]));
  const lines = [];
  for (const m of text.matchAll(re)) {
    const date = `${m[3]}-${TR_MONTH[m[2]]}-${m[1]}`;
    if (seen.has(date) || !TR_MONTH[m[2]]) continue; seen.add(date);
    const ours = finalTimes({ lat: c.lat, lng: c.lng, tz: 'Europe/Berlin' }, { y: +m[3], m: TR_MONTH[m[2]], d: +m[1] }, 'diyanet');
    const off = m.slice(4, 10);
    keys.forEach((k, i) => diffs[k].push(mins(fmt(ours[k])) - mins(off[i])));
    if (lines.length < 3) lines.push(`  ${date}  offiziell ${off.join(' ')}  |  wir ${keys.map((k) => fmt(ours[k])).join(' ')}`);
  }
  console.log(`\n== ${c.name} (${seen.size} Tage, offizielle Diyanet-Tabelle)`);
  console.log(lines.join('\n'));
  for (const k of keys) {
    const a = diffs[k];
    console.log(`   ${k.padEnd(8)} exakt ${(a.filter((v) => v === 0).length / a.length * 100).toFixed(0).padStart(3)}%  ±1 ${(a.filter((v) => Math.abs(v) <= 1).length / a.length * 100).toFixed(0).padStart(3)}%  max ${Math.max(...a.map(Math.abs))}  mittel ${(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2)}`);
  }
}
