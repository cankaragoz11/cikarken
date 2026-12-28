// Yerler ve listeler
import * as C from '../core.js';
import { t, count, ruleText, DAYS, DAYS_LONG, lang } from '../i18n.js';
import { h, icon, openSheet, toast, toggle, chips } from './dom.js';
import { iconFor, KIND_ICON } from '../icons.js';
import { suggestions, kindName, presetPlace } from '../presets.js';
import { A } from '../app.js';
import { saveHere } from './exit.js';
import { openMap } from './map.js';

export function listsView() {
  const { st } = A;
  const line = (ic, name, sub, go) => h('button.line', { onclick: go }, icon(ic), h('span', null, h('b', null, name), h('small', null, sub)), icon('caret-right', 'caret'));
  return h('main.page', null,
    h('h1', { tabindex: '-1' }, t('listsTitle')),
    h('div.lines', null, line('repeat', t('alwaysTitle'), `${count(st.always.length)}. ${t('alwaysSub')}`, () => A.nav('always'))),
    h('div.lines', null,
      st.places.map((p) => line(KIND_ICON[p.kind], p.name, `${count(p.bring.length + p.leave.length)}. ${t(C.hasCoords(p) ? 'hasLoc' : 'noLoc')}`, () => A.nav('place', p.id)))),
    h('button.btn.wide', { onclick: addPlaceSheet }, icon('plus'), t('addPlace')));
}

function addPlaceSheet() {
  if (A.st.places.length >= C.LIMITS.places) return toast(t('full'));
  const have = new Set(A.st.places.map((p) => C.norm(p.name)));
  const input = h('input', { type: 'text', maxlength: C.LIMITS.name, 'aria-label': t('placeName'), autocomplete: 'off', enterkeyhint: 'done' });
  let kind = C.KINDS.find((k) => k !== 'diger' && !have.has(C.norm(kindName(k, lang())))) || 'diger', typed = false;
  const fill = () => { if (!typed) input.value = kind === 'diger' ? '' : kindName(kind, lang()); };
  input.addEventListener('input', () => { typed = input.value.trim() !== ''; });
  fill();
  const save = () => {
    const name = C.cleanName(input.value);
    if (!name) { toast(t('nameNeeded')); return input.focus(); }
    const p = presetPlace(kind, lang(), name);
    A.set({ places: [...A.st.places, p] });
    s.close(); A.nav('place', p.id);
  };
  const s = openSheet(t('addPlace'), h('form.stack', { onsubmit: (e) => { e.preventDefault(); save(); } },
    h('p.label', null, t('placeKind')),
    chips(C.KINDS.map((k) => ({ id: k, label: kindName(k, lang()), icon: KIND_ICON[k] })), (k) => k === kind, (k) => { kind = k; fill(); }, t('placeKind')),
    h('label.field', null, h('span', null, t('placeName')), input),
    h('button.btn.wide', { onclick: save }, t('add'))));
}

export function placeView(id) {
  const p = C.placeById(A.st, id);
  const name = h('input.title-input', { type: 'text', value: p.name, maxlength: C.LIMITS.name, 'aria-label': t('placeName'), autocomplete: 'off', enterkeyhint: 'done',
    onchange: (e) => { const v = C.cleanName(e.target.value); if (v) A.setPlace(id, { name: v }); else toast(t('nameNeeded')); e.target.value = C.placeById(A.st, id).name; },
    onkeydown: (e) => { if (e.key === 'Enter') e.target.blur(); } });
  const bring = editor({ place: id, list: 'bring', title: p.kind === 'ev' ? t('bringHome') : t('bringTitle'), empty: t('bringEmpty') });
  const leave = editor({ place: id, list: 'leave', title: t('leaveTitle'), empty: t('leaveEmpty') });
  return h('main.page', null,
    h('header.sub', null, h('button.icon-btn', { 'aria-label': t('back'), onclick: () => A.back() }, icon('arrow-left')), h('h1.vh', { tabindex: '-1' }, p.name), icon(KIND_ICON[p.kind], 'big'), name),
    p.kind === 'ev' ? [leave, bring] : [bring, leave],
    h('section.block', null, h('h2', null, t('placeLoc')), locationBox(id)),
    h('section.block', null, h('h2', null, t('placeKind')),
      chips(C.KINDS.map((k) => ({ id: k, label: kindName(k, lang()), icon: KIND_ICON[k] })), (k) => k === C.placeById(A.st, id).kind, (k) => { A.setPlace(id, { kind: k }); A.render(); }, t('placeKind'))),
    h('button.text-btn.danger', { onclick: () => {
      const before = A.st;
      A.set({ places: A.st.places.filter((x) => x.id !== id), run: null });
      if (A.manual === id) A.manual = undefined;
      A.back();
      toast(t('placeDeleted', { x: p.name }), { label: t('undo'), run: () => { A.set({ places: before.places }); A.render(); } });
    } }, icon('trash'), t('deletePlace')));
}

function locationBox(id) {
  const box = h('div.stack');
  const draw = () => {
    const p = C.placeById(A.st, id), has = C.hasCoords(p);
    const label = h('span', null, t('radius', { n: p.r }));
    box.replaceChildren(...[
      h('p.hint', null, has ? `${t('hasLoc')}: ${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}` : t('locOptional')),
      h('div.row-btns', null,
        h('button.btn', { onclick: async (e) => { const b = e.currentTarget; b.disabled = true; await saveHere(id); draw(); } }, icon('crosshair-simple'), t('imHere')),
        h('button.btn.quiet', { onclick: () => openMap(p, (pos) => { A.setPlace(id, pos); A.set({ loc: true }); draw(); }) }, icon('map-pin'), t('fromMap'))),
      has && h('label.field', null, label, h('input', { type: 'range', min: C.LIMITS.radiusMin, max: C.LIMITS.radiusMax, step: 50, value: p.r, oninput: (e) => { label.textContent = t('radius', { n: e.target.value }); }, onchange: (e) => A.setPlace(id, { r: Number(e.target.value) }) })),
      has && h('button.text-btn', { onclick: () => { A.setPlace(id, { lat: null, lng: null }); draw(); } }, t('clearLoc')),
    ].filter(Boolean));
  };
  draw();
  return box;
}

export function alwaysView() {
  return h('main.page', null,
    h('header.sub', null, h('button.icon-btn', { 'aria-label': t('back'), onclick: () => A.back() }, icon('arrow-left')), h('h1', { tabindex: '-1' }, t('alwaysTitle'))),
    editor({ place: null, list: 'always', title: t('alwaysSub'), empty: t('alwaysEmpty') }));
}

/** Tek bir listeyi düzenler. Ekleyip çıkarınca yalnız kendini çizer, klavye kapanmaz. */
function editor({ place, list, title, empty }) {
  const get = () => (place ? C.placeById(A.st, place)?.[list] || [] : A.st.always);
  const put = (items) => { if (place) A.setPlace(place, { [list]: items }); else A.set({ always: items }); draw(); };
  const kind = place ? C.placeById(A.st, place).kind : null;
  const rows = h('div.lines'), sug = h('div.chips');
  const input = h('input', { type: 'text', maxlength: C.LIMITS.name, placeholder: t('addItem'), 'aria-label': `${t('addItem')}: ${title}`, autocomplete: 'off', enterkeyhint: 'done' });

  const addItem = (name, back = false) => {
    const n = C.cleanName(name);
    if (!n) return false;
    if (get().some((i) => C.norm(i.name) === C.norm(n))) { toast(t('already')); return false; }
    if (get().length >= C.LIMITS.items) { toast(t('full')); return false; }
    put([...get(), C.makeItem(n, { back })]);
    return true;
  };
  function draw() {
    const items = get();
    rows.replaceChildren(...(items.length ? items.map((it) => {
      const tags = [ruleText(it), it.back && t('tagBack'), it.once && t('tagOnce')].filter(Boolean).join(', ');
      return h('button.line', { onclick: () => itemSheet(it, { list, kind, get, put }) }, icon(iconFor(it.name)), h('span', null, h('b', null, it.name), tags && h('small', null, tags)), icon('pencil-simple', 'caret'));
    }) : [h('p.hint', null, empty)]));
    const have = new Set(items.map((i) => C.norm(i.name)));
    sug.replaceChildren(...suggestions(kind, list, lang()).filter((s) => !have.has(C.norm(s.name))).map((s) => h('button.chip.sug', { onclick: () => addItem(s.name, s.back) }, icon('plus'), s.name)));
  }
  draw();
  return h('section.block', null, h('h2', null, title), rows,
    h('form.adder', { onsubmit: (e) => { e.preventDefault(); if (addItem(input.value)) input.value = ''; input.focus(); } }, input, h('button.icon-btn.solid', { type: 'submit', 'aria-label': t('add') }, icon('plus'))),
    sug);
}

function itemSheet(item, { list, kind, get, put }) {
  let it = { ...item };
  const patch = (o) => { it = { ...it, ...o }; };
  const name = h('input', { type: 'text', value: it.name, maxlength: C.LIMITS.name, autocomplete: 'off', enterkeyhint: 'done' });
  const from = h('input', { type: 'time', value: it.from, 'aria-label': t('timeFrom') }), to = h('input', { type: 'time', value: it.to, 'aria-label': t('timeTo') });
  const order = [1, 2, 3, 4, 5, 6, 0];
  const days = h('div.days', { role: 'group', 'aria-label': t('itemDays') }, order.map((d) => h('button', { 'aria-pressed': String(it.days.includes(d)), 'aria-label': DAYS_LONG[lang()][d], onclick: (e) => {
    const on = !it.days.includes(d);
    patch({ days: on ? [...it.days, d].sort() : it.days.filter((x) => x !== d) });
    e.currentTarget.setAttribute('aria-pressed', String(on));
  } }, DAYS[lang()][d])));
  let gone = false;
  // Sayfa kapanınca kaydedilir; ayrı bir kaydet adımı yok.
  const commit = () => {
    if (gone) return;
    const n = C.cleanName(name.value) || item.name;
    const dup = get().some((x) => x.id !== it.id && C.norm(x.name) === C.norm(n));
    if (dup) toast(t('already'));
    const timed = from.value && to.value && from.value !== to.value;
    patch({ name: dup ? item.name : n, from: timed ? from.value : '', to: timed ? to.value : '' });
    put(get().map((x) => (x.id === it.id ? it : x)));
  };
  const move = (dir) => {
    const a = [...get()], i = a.findIndex((x) => x.id === it.id), j = i + dir;
    if (j < 0 || j >= a.length) return;
    [a[i], a[j]] = [a[j], a[i]]; put(a);
  };
  const s = openSheet(t('itemTitle'), h('form.stack', { onsubmit: (e) => { e.preventDefault(); s.close(); } },
    h('label.field', null, h('span', null, t('itemName')), name),
    h('div.field', null, h('span', null, t('itemDays')), days, h('small', null, t('everyDay'))),
    h('div.field', null, h('span', null, t('itemTime')), h('div.times', null, from, h('span', { 'aria-hidden': 'true' }, '–'), to)),
    list === 'bring' && kind !== 'ev' && toggle(t('itemBack'), t('itemBackSub'), it.back, (v) => patch({ back: v })),
    list !== 'always' && toggle(t('itemOnce'), t('itemOnceSub'), it.once, (v) => patch({ once: v })),
    h('div.row-btns', null,
      h('button.btn.quiet', { onclick: () => move(-1) }, icon('arrow-up'), t('moveUp')), h('button.btn.quiet', { onclick: () => move(1) }, icon('arrow-down'), t('moveDown'))),
    h('button.btn.wide', { type: 'submit' }, t('done')),
    h('button.text-btn.danger', { onclick: () => {
      gone = true;
      const before = get();
      put(before.filter((x) => x.id !== it.id)); s.close();
      toast(t('itemDeleted', { x: item.name }), { label: t('undo'), run: () => put(before) });
    } }, icon('trash'), t('remove'))), { onclose: commit });
}
