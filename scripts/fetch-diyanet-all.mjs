// Lädt offizielle Diyanet-Jahrestabellen für viele Städte in DE/AT/CH (Abgleich über Ortsnamen).
import fs from 'node:fs';
const OUT = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/diyanet-official';
fs.mkdirSync(OUT, { recursive: true });
const places = JSON.parse(fs.readFileSync('src/data/places.json', 'utf8'));
const TR_MONTH = { Ocak: 1, Şubat: 2, Mart: 3, Nisan: 4, Mayıs: 5, Haziran: 6, Temmuz: 7, Ağustos: 8, Eylül: 9, Ekim: 10, Kasım: 11, Aralık: 12 };
const H = { 'User-Agent': 'Mozilla/5.0' };
const get = (u) => fetch(u, { headers: H }).then((r) => r.text());
const norm = (s) => s.toUpperCase().replace(/Ä/g, 'A').replace(/Ö/g, 'O').replace(/Ü/g, 'U').replace(/ß/g, 'SS').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Z]/g, '');
const byName = new Map();
for (const p of places) { const k = `${p.country}:${norm(p.name)}`; if (!byName.has(k)) byName.set(k, p); }
const ALIAS = { MUNIH: 'MUNCHEN', KOLN: 'KOLN', VIYANA: 'WIEN', ZURIH: 'ZURICH', CENEVRE: 'GENF', NURNBERG: 'NURNBERG' };
const countries = { 13: 'DE', 35: 'AT', 49: 'CH' };
const matches = [];
for (const [cid, cc] of Object.entries(countries)) {
  const st = JSON.parse(await get(`https://namazvakitleri.diyanet.gov.tr/tr-TR/home/GetRegList?ChangeType=country&CountryId=${cid}&Culture=tr-TR`)).StateList ?? [];
  for (const s of st) {
    const regs = JSON.parse(await get(`https://namazvakitleri.diyanet.gov.tr/tr-TR/home/GetRegList?ChangeType=state&CountryId=${cid}&Culture=tr-TR&StateId=${s.SehirID}`)).StateRegionList ?? [];
    for (const r of regs) {
      const n = ALIAS[norm(r.IlceAdiEn)] ?? norm(r.IlceAdiEn);
      const p = byName.get(`${cc}:${n}`);
      if (p && p.population >= 40000) matches.push({ id: r.IlceID, name: r.IlceAdiEn, slug: p.slug, cc, lat: p.lat, lng: p.lng, tz: p.tz, pop: p.population });
    }
  }
}
// über Breitengrade streuen: max. 2 Städte pro 0,5°-Band (größte zuerst)
matches.sort((a, b) => b.pop - a.pop);
const band = {}; const pick = [];
for (const m of matches) { const b = Math.round(m.lat * 2); if ((band[b] ?? 0) >= 3) continue; band[b] = (band[b] ?? 0) + 1; pick.push(m); }
console.log('matched', matches.length, 'picked', pick.length);
for (const f of pick) {
  const file = `${OUT}/${f.cc}-${f.slug}.json`;
  if (fs.existsSync(file)) continue;
  const html = await get(`https://namazvakitleri.diyanet.gov.tr/tr-TR/${f.id}`);
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ');
  const re = /(\d{2}) (\S+) (\d{4}) \S+ \d+ \S+ \d{4} (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2})/g;
  const days = {};
  for (const m of text.matchAll(re)) if (TR_MONTH[m[2]]) days[`${m[3]}-${String(TR_MONTH[m[2]]).padStart(2, '0')}-${m[1]}`] = m.slice(4, 10);
  fs.writeFileSync(file, JSON.stringify({ ...f, days }));
  console.log(f.cc, f.name, f.lat, Object.keys(days).length);
  await new Promise((r) => setTimeout(r, 400));
}
