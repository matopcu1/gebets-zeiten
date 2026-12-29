// IndexNow: nach jedem Deployment alle URLs aus der Sitemap an Suchmaschinen melden.
// Nutzung (erst NACH dem Livegang):  node scripts/indexnow.mjs
// (Wirkt bei Bing, Yandex, Seznam, Naver – Google nutzt IndexNow nicht.)
import fs from 'node:fs';

const HOST = 'gebets-zeiten.de';
const KEY = 'a3f9c1e7b24d4a68b05e9d71c3f2a8e4';
const dir = 'dist';

const xml = fs.readdirSync(dir)
  .filter((f) => /^sitemap-\d+\.xml$/.test(f))
  .map((f) => fs.readFileSync(`${dir}/${f}`, 'utf8'))
  .join('\n');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`${urls.length} URLs gefunden`);

for (let i = 0; i < urls.length; i += 10000) {
  const res = await fetch('https://api.indexnow.org/IndexNow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls.slice(i, i + 10000) }),
  });
  console.log('IndexNow:', res.status, res.statusText);
}
