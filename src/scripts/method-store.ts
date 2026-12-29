import type { MethodId } from '../lib/engine';

const KEY = 'gz-method';
const VALID: MethodId[] = ['mwl', 'mwl2009', 'diyanet'];

export const getMethod = (): MethodId => {
  try {
    const v = localStorage.getItem(KEY) as MethodId | null;
    if (v && VALID.includes(v)) return v;
  } catch { /* privater Modus o. Ä. */ }
  return 'mwl';
};

const saveMethod = (m: MethodId) => { try { localStorage.setItem(KEY, m); } catch { /* ignorieren */ } };

/** Initialisiert die Methodenauswahl; ruft onChange sofort (falls gespeicherte Methode ≠ MWL) und bei jeder Änderung auf. */
export function initMethodPicker(lat: number, onChange: (m: MethodId) => void): MethodId {
  const root = document.getElementById('method-picker');
  let current = getMethod();
  if (!root) return current;
  const desc: Record<MethodId, string> = JSON.parse(root.dataset.desc || '{}');
  const descEl = root.querySelector<HTMLElement>('[data-method-desc]')!;
  const noteEl = root.querySelector<HTMLElement>('[data-method-note]')!;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-method]')];

  const paint = () => {
    buttons.forEach((b) => {
      const on = b.dataset.method === current;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-checked', String(on));
    });
    descEl.textContent = desc[current] ?? '';
    noteEl.hidden = !(current === 'diyanet' && lat >= 45);
  };

  buttons.forEach((b) => b.addEventListener('click', () => {
    const m = b.dataset.method as MethodId;
    if (m === current) return;
    current = m;
    saveMethod(m);
    paint();
    onChange(m);
  }));

  paint();
  if (current !== 'mwl') onChange(current);
  return current;
}
