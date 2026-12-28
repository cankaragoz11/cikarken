import { t } from '../i18n.js';

/** h('button.big', {onclick}, 'metin'). Metinler her zaman düz yazı olarak eklenir. */
export function h(sel, props, ...kids) {
  const [tag, ...cls] = sel.split('.');
  const el = document.createElement(tag);
  if (cls.length) el.className = cls.join(' ');
  if (tag === 'button') el.type = 'button';
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'disabled') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
function add(el, kids) {
  for (const k of kids) {
    if (Array.isArray(k)) add(el, k);
    else if (k !== null && k !== undefined && k !== false) el.append(k);
  }
}
const SVG = 'http://www.w3.org/2000/svg';
export function icon(name, cls = '') {
  const s = document.createElementNS(SVG, 'svg'), u = document.createElementNS(SVG, 'use');
  s.setAttribute('class', `ic ${cls}`); s.setAttribute('aria-hidden', 'true'); s.setAttribute('viewBox', '0 0 256 256');
  u.setAttribute('href', `assets/icons.svg#${name}`);
  s.append(u);
  return s;
}

/** Çıkış levhası: koşan kişi kapıdan geçer. Kapının içinde kalan kısım zemin rengiyle çizilir. */
export function sign(cls = '') {
  const mk = (n, at, ...kids) => { const e = document.createElementNS(SVG, n); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); e.append(...kids); return e; };
  const run = (c) => mk('use', { href: 'assets/icons.svg#person-simple-run', x: 40, y: 0, width: 256, height: 256, class: `runner ${c}` });
  return mk('svg', { class: `sign ${cls}`, viewBox: '60 0 290 256', 'aria-hidden': 'true' },
    run(''), mk('rect', { x: 216, y: 6, width: 130, height: 250 }),
    mk('svg', { x: 216, y: 6, width: 130, height: 250, viewBox: '216 6 130 250' }, run('cut')));
}

export function openSheet(title, body, { full = false, onclose } = {}) {
  const d = h(`dialog.sheet${full ? '.full' : ''}`, { 'aria-label': title });
  let ended = false;
  const end = () => {
    if (ended) return;
    ended = true;
    const box = document.getElementById('toast');
    if (d.contains(box)) document.body.append(box);
    d.remove(); onclose?.();
  };
  const close = () => { if (d.open) d.close(); end(); }; // 'close' olayını beklemeden kaydet
  d.append(
    h('div.sheet-head', null, h('h2', null, title), h('button.icon-btn', { 'aria-label': t('close'), onclick: close }, icon('x'))),
    h('div.sheet-body', null, body),
  );
  d.addEventListener('click', (e) => { if (e.target === d) close(); });
  d.addEventListener('close', end);
  document.body.append(d);
  d.showModal();
  return { el: d, close };
}
export const closeSheets = () => document.querySelectorAll('dialog[open]').forEach((d) => d.close());

let timer;
export function toast(msg, action) {
  const box = document.getElementById('toast');
  clearTimeout(timer);
  const top = document.querySelector('dialog[open]') || document.body; // açık pencerenin arkasında kalmasın
  if (box.parentElement !== top) top.append(box);
  box.replaceChildren(h('span', null, msg), action ? h('button', { onclick: () => { box.replaceChildren(); action.run(); } }, action.label) : '');
  timer = setTimeout(() => box.replaceChildren(), action ? 7000 : 3200);
}
export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); } catch {
    // https olmayan adreste pano kapalıdır; eski yol
    const a = h('textarea', { readonly: true }); a.value = text;
    (document.querySelector('dialog[open]') || document.body).append(a); a.select();
    document.execCommand('copy'); a.remove();
  }
  toast(t('copied'));
}
export function toggle(label, sub, checked, onchange) {
  return h('label.toggle', null, h('span', null, h('b', null, label), sub && h('small', null, sub)), h('input', { type: 'checkbox', role: 'switch', checked, onchange: (e) => onchange(e.target.checked) }));
}
export function chips(options, isOn, pick, label) {
  const box = h('div.chips', { role: 'group', 'aria-label': label });
  const draw = () => box.replaceChildren(...options.map((o) => h('button.chip', { 'aria-pressed': String(isOn(o.id)), onclick: () => { const i = options.indexOf(o); pick(o.id); draw(); box.children[i]?.focus({ preventScroll: true }); } }, o.icon && icon(o.icon), o.label)));
  draw();
  return box;
}
