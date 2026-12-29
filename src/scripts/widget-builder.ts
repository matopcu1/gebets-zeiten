/** Widget-Generator: Stadt suchen, Optionen wählen, Einbettungscode erzeugen. */
const root = document.getElementById('widget-builder');
if (root) {
  const SITE = location.origin.includes('localhost') ? location.origin : 'https://gebets-zeiten.de';
  const $ = <T extends Element>(s: string) => root.querySelector<T>(s)!;
  const input = $<HTMLInputElement>('[data-wb-city]');
  const list = $<HTMLUListElement>('[data-wb-results]');
  const langSel = $<HTMLSelectElement>('[data-wb-lang]');
  const methodSel = $<HTMLSelectElement>('[data-wb-method]');
  const code = $<HTMLTextAreaElement>('[data-wb-code]');
  const frame = $<HTMLIFrameElement>('[data-wb-frame]');
  type C = { n: string; s: string; h: string; k: string };
  let all: C[] = [];
  let sel: C | null = null;
  const norm = (s: string) => s.toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  const load = async (lang: string) => { all = await fetch(`/cities-${lang}.json`).then((r) => r.json()); };

  const update = () => {
    if (!sel) return;
    const lang = langSel.value;
    const cur = all.find((c) => c.k === sel!.k) ?? sel;
    const src = `${SITE}/embed/?c=${encodeURIComponent(cur.k)}&l=${lang}&m=${methodSel.value}`;
    frame.src = src;
    const label = lang === 'tr' ? `${cur.n} namaz vakitleri` : lang === 'ar' ? `مواقيت الصلاة في ${cur.n}` : `Gebetszeiten ${cur.n}`;
    code.value = `<iframe src="${src}" title="${label}" loading="lazy" style="width:100%;max-width:360px;height:330px;border:0"></iframe>\n<p style="font:12px sans-serif;margin:4px 0"><a href="${SITE}${cur.h}">${label}</a> – Gebets-Zeiten.de</p>`;
  };

  input.addEventListener('input', async () => {
    if (!all.length) await load(langSel.value);
    const q = norm(input.value.trim());
    if (!q) { list.hidden = true; return; }
    const hits = all.filter((c) => norm(c.n).startsWith(q)).slice(0, 8);
    list.innerHTML = hits.map((c, i) => `<li><a href="#" data-i="${i}"><strong>${c.n}</strong><span>${c.s}</span></a></li>`).join('');
    list.hidden = !hits.length;
    list.querySelectorAll<HTMLAnchorElement>('a').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault(); sel = hits[+a.dataset.i!]; input.value = sel.n; list.hidden = true; update();
    }));
  });
  langSel.addEventListener('change', async () => { await load(langSel.value); update(); });
  methodSel.addEventListener('change', update);
  $<HTMLButtonElement>('[data-wb-copy]').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(code.value); (e.target as HTMLButtonElement).textContent = 'Kopiert ✓'; } catch { code.select(); }
  });

  load('de').then(() => { sel = all.find((c) => c.k === 'DE/berlin') ?? all[0]; input.value = sel.n; update(); });
}
