// Depolama: localStorage. Her kayıtta bir önceki sağlam kopya da tutulur.
import { sanitize } from './core.js';

const MAIN = 'cikarken', PREV = 'cikarken.onceki', LINK = 'cikarken.baglanti', FLAGS = 'cikarken.ipucu';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };

export function load() {
  for (const k of [MAIN, PREV]) {
    try { const raw = read(k); if (raw) return sanitize(raw); } catch { /* bozuk kayıt: öncekine bak */ }
  }
  return null;
}
export function save(st) {
  const old = localStorage.getItem(MAIN);
  const next = JSON.stringify(st);
  if (old === next) return;
  localStorage.setItem(MAIN, next);
  if (old) try { localStorage.setItem(PREV, old); } catch { /* yer yoksa yalnız güncel kopya */ }
}
export function loadLink() {
  const raw = read(LINK);
  try { return raw ? { state: sanitize(raw.state), t: Number(raw.t) || 0 } : null; } catch { return null; }
}
export const saveLink = (state, t) => localStorage.setItem(LINK, JSON.stringify({ state, t }));
export const wipe = () => { for (const k of [MAIN, PREV, LINK, FLAGS]) localStorage.removeItem(k); };
export const isMainKey = (k) => k === MAIN || k === null;

export const flag = (k) => !!read(FLAGS)?.[k];
export const setFlag = (k) => { try { localStorage.setItem(FLAGS, JSON.stringify({ ...read(FLAGS), [k]: 1 })); } catch { /* önemli değil */ } };
