// Prüft alle internen Links in dist/ auf existierende Ziele.
import fs from 'node:fs';
import path from 'node:path';
const root = 'dist';
const files = [];
const walk = (d) => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } };
walk(root);
const exists = (u) => {
  const clean = decodeURIComponent(u.split('#')[0].split('?')[0]);
  if (!clean) return true;
  const p = path.join(root, clean);
  return fs.existsSync(p) && (fs.statSync(p).isFile() || fs.existsSync(path.join(p, 'index.html')));
};
const bad = new Map();
let n = 0;
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8');
  for (const m of h.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    n++;
    const u = m[1];
    if (u.startsWith('//') || u.startsWith('/_astro/')) continue;
    if (!exists(u)) bad.set(u, (bad.get(u) || []).concat(path.relative(root, f)));
  }
}
console.log('html files', files.length, 'links', n, 'broken targets', bad.size);
[...bad.entries()].slice(0, 25).forEach(([u, fs_]) => console.log(u, '<-', fs_.length, 'e.g.', fs_[0]));
