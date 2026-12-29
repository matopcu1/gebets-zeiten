// Lädt die offiziellen Diyanet-Jahrestabellen und speichert sie als JSON.
import fs from 'node:fs';
const OUT = 'C:/Users/mtopc/.gemini/antigravity/brain/85b8540d-a771-4fc9-bc5d-0efe7f7c53c1/scratch/diyanet-official';
fs.mkdirSync(OUT, { recursive: true });
const TR_MONTH = { Ocak: 1, Şubat: 2, Mart: 3, Nisan: 4, Mayıs: 5, Haziran: 6, Temmuz: 7, Ağustos: 8, Eylül: 9, Ekim: 10, Kasım: 11, Aralık: 12 };
const H = { 'User-Agent': 'Mozilla/5.0' };
const get = (u) => fetch(u, { headers: H }).then((r) => r.text());

// Städte über die Diyanet-Auswahl suchen (Land 13 = Almanya, Avusturya/İsviçre separat)
async function regions(countryId, stateId) {
  const j = JSON.parse(await get(`https://namazvakitleri.diyanet.gov.tr/tr-TR/home/GetRegList?ChangeType=state&CountryId=${countryId}&Culture=tr-TR&StateId=${stateId}`));
  return j.StateRegionList ?? [];
}
async function states(countryId) {
  const j = JSON.parse(await get(`https://namazvakitleri.diyanet.gov.tr/tr-TR/home/GetRegList?ChangeType=country&CountryId=${countryId}&Culture=tr-TR`));
  return j.StateList ?? [];
}
const wanted = process.argv.slice(2); // z. B. MUNIH KOLN
const countries = { 13: 'DE', 35: 'AT', 41: 'CH' };
const found = [];
for (const [cid, cc] of Object.entries(countries)) {
  let st = [];
  try { st = await states(cid); } catch { console.log('no states for', cid); }
  for (const s of st) {
    const regs = await regions(cid, s.SehirID);
    for (const r of regs) if (wanted.includes(r.IlceAdiEn)) found.push({ cc, name: r.IlceAdiEn, id: r.IlceID });
  }
  console.log(cc, 'states', st.length, st.slice(0, 3).map((x) => x.SehirAdiEn).join(','));
}
for (const f of found) {
  const html = await get(`https://namazvakitleri.diyanet.gov.tr/tr-TR/${f.id}`);
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/\s+/g, ' ');
  const re = /(\d{2}) (\S+) (\d{4}) \S+ \d+ \S+ \d{4} (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2}) (\d{2}:\d{2})/g;
  const days = {};
  for (const m of text.matchAll(re)) if (TR_MONTH[m[2]]) days[`${m[3]}-${String(TR_MONTH[m[2]]).padStart(2, '0')}-${m[1]}`] = m.slice(4, 10);
  fs.writeFileSync(`${OUT}/${f.name}.json`, JSON.stringify({ ...f, days }));
  console.log(f.name, f.id, Object.keys(days).length, 'days');
}
