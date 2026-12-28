// Çıkış akışı: Neredesin -> Nereye -> liste -> çıkabilirsin
import * as C from '../core.js';
import * as S from '../store.js';
import { t, STR, count, lang, ruleText, dayText } from '../i18n.js';
import { h, icon, sign, openSheet, toast, chips } from './dom.js';
import { iconFor, KIND_ICON } from '../icons.js';
import { kindName } from '../presets.js';
import { A, getPosition, locError, paintBar } from '../app.js';

/** Hazır adlı yerlerde doğal cümle ("Okuldasın"), diğerlerinde ek gerektirmeyen kalıp. */
function hereText(p) {
  if (!p) return '';
  return `here_${p.kind}` in STR && p.name === kindName(p.kind, lang()) ? t(`here_${p.kind}`) : t('hereX', { x: p.name });
}
const joinNames = (list, max = 4) => list.slice(0, max).map((i) => i.name).join(', ') + (list.length > max ? ` +${list.length - max}` : '');

export function homeView() {
  const now = Date.now(), { st } = A, g = A.here(now), from = g.place;
  const why = A.posState === 'finding' && g.why !== 'manual' ? 'whyFinding' : { gps: 'whyGps', trip: 'whyTrip', home: A.posState === 'fail' ? 'whyBad' : 'whyHome', manual: A.manualWhy === 'link' ? 'whyLink' : 'whyManual', outside: 'whyOutside', none: 'whyOutside' }[g.why];
  const dests = C.rankDestinations(st, from?.id ?? null, now);
  const start = (to) => {
    if (performance.now() < A.guardUntil) return; // konum yeni geldi, sıra değişti: yanlış dokunuşu engelle
    const r = st.run;
    const same = r && C.isRunLive(r, now) && r.from === (from?.id ?? null) && r.to[0] === to[0];
    if (!same) A.set({ run: C.beginRun(st, from?.id, to, now) });
    A.resumed = false;
    A.nav('run');
  };
  const prep = !A.linkMode && C.livePrep(st, now);
  const preview = (to) => {
    const ready = !A.linkMode && C.prepFor(st, to[0], now);
    if (ready) { const n = C.buildRun(st, ready).items.filter((i) => !ready.on[i.key]).length; return n ? t('prepLeft', { n }) : t('prepAll'); }
    const r = C.buildRun(st, C.startRun(from?.id, to, now));
    const own = r.sections.filter((s) => s.key === 'stop' || s.key === 'back').flatMap((s) => s.items);
    return own.length ? joinNames(own) : count(r.items.length);
  };
  const carried = from && from.kind !== 'ev' && C.isTripLive(st.trip, now) ? st.trip.items : [];

  return h('main.home', null,
    h('div.top', null,
      A.linkMode && h('p.note', null, icon('link'), h('span', null, t('linkMode'))),
      h('button.where', { onclick: pickFrom, 'aria-label': `${from ? hereText(from) : t(g.why === 'none' ? 'hereNone' : 'hereOut')}. ${t('pickHere')}` },
        icon(from ? KIND_ICON[from.kind] : 'map-pin'),
        h('span', null, h('b', null, from ? hereText(from) : t(g.why === 'none' ? 'hereNone' : 'hereOut')), h('small', null, t(why))),
        icon('caret-down', 'caret')),
      !A.linkMode && !st.loc && st.places.some(C.hasCoords) && h('button.text-btn', { onclick: () => { A.set({ loc: true }); A.manual = undefined; A.locate(); } }, icon('crosshair-simple'), t('useLoc')),
      saveSpotCard(from),
    ),
    h('div.ask', null,
      h('h1', { tabindex: '-1' }, t('whereTo')),
      carried.length > 0 && h('p.carry', null, t('carrying', { x: joinNames(carried) })),
      st.places.length === 0 && h('p.carry', null, t('homeEmpty')),
      C.isRunLive(st.run, now) && Object.keys(st.run.on).length > 0 && h('button.text-btn', { onclick: () => A.nav('run') }, icon('arrow-u-down-left'), t('resume', { x: C.placeById(st, st.run.to[0])?.name || t('elsewhere') })),
      !A.linkMode && st.places.length > 0 && h('div.tools', null,
        h('button.text-btn', { onclick: () => quickSheet(dests[0]?.id ?? null) }, icon('note-pencil'), t('quick')),
        st.places.some((p) => p.kind !== 'ev') && h('button.text-btn', { onclick: () => (prep ? A.nav('prep') : prepSheet()) }, icon('backpack'),
          prep ? t('prepOpen', { x: C.placeById(st, prep.to[0]).name, d: dayText(prep.day, now) }) : t('prep'))),
      h('div.dests', null,
        dests.map((p, i) => h(`button.dest${i === 0 ? '.first' : ''}`, { onclick: () => start([p.id]) },
          icon(KIND_ICON[p.kind]), h('span', null, h('b', null, p.name), h('small', null, preview([p.id]))))),
        h('button.dest.other', { onclick: () => start([]) }, icon('map-pin'), h('span', null, h('b', null, t('elsewhere')), h('small', null, t('elsewhereSub')))),
        !A.linkMode && st.places.length === 0 && h('button.dest.other', { onclick: () => A.tab('lists') }, icon('plus'), h('span', null, h('b', null, t('addPlace'))))),
    ));
}

/** Çantayı önceden hazırlama: hangi gün, nereye. */
function prepSheet() {
  const now = Date.now(), d8 = new Date(`${C.dayKey(now, 1)}T08:00`).getTime();
  const home = A.st.places.find((p) => p.kind === 'ev')?.id ?? null;
  const places = A.st.places.filter((p) => p.kind !== 'ev');
  let day = C.dayKey(now, 1), to = C.rankDestinations(A.st, home, d8).find((p) => p.kind !== 'ev').id;
  const s = openSheet(t('prep'), h('div.stack', null,
    h('div.field', null, h('span', null, t('prepDay')),
      chips([0, 1, 2, 3, 4, 5, 6].map((n) => C.dayKey(now, n)).map((k) => ({ id: k, label: dayText(k, now, true) })), (k) => k === day, (k) => { day = k; }, t('prepDay'))),
    h('div.field', null, h('span', null, t('whereTo')),
      chips(places.map((p) => ({ id: p.id, label: p.name, icon: KIND_ICON[p.kind] })), (id) => id === to, (id) => { to = id; }, t('whereTo'))),
    h('button.btn.wide', { onclick: () => { A.set({ prep: C.startPrep(A.st, to, day, Date.now()) }); s.close(); A.nav('prep'); } }, t('prepStart'))));
}

/** Akla geldiği an yazılan bir seferlik madde: "yarın okula dilekçe". */
function quickSheet(placeId) {
  let to = placeId;
  const input = h('input', { type: 'text', maxlength: C.LIMITS.name, placeholder: t('addPlaceholder'), 'aria-label': t('quickWhat'), enterkeyhint: 'done', autocomplete: 'off' });
  const save = () => {
    const r = C.quickAdd(A.st, input.value, to);
    if (r.err) { toast(r.err === 'name' ? t('nameNeeded') : r.err === 'full' ? t('full') : r.rule ? t('alreadyRule', { x: ruleText(r.rule) }) : t('already')); return input.focus(); }
    const list = (o) => (o.filter((i) => i.id !== r.item.id));
    A.set(to ? { places: r.st.places } : { always: r.st.always });
    s.close(); A.render();
    toast(t('quickDone', { x: r.item.name }), { label: t('undo'), run: () => {
      A.set({ always: list(A.st.always), places: A.st.places.map((p) => ({ ...p, bring: list(p.bring) })) }); A.render();
    } });
  };
  const s = openSheet(t('quick'), h('form.stack', { onsubmit: (e) => { e.preventDefault(); save(); } },
    h('label.field', null, h('span', null, t('quickWhat')), input),
    h('div.field', null, h('span', null, t('quickWhere')),
      chips([...A.st.places.map((p) => ({ id: p.id, label: p.name, icon: KIND_ICON[p.kind] })), { id: null, label: t('quickAny'), icon: 'map-pin' }], (id) => id === to, (id) => { to = id; }, t('quickWhere'))),
    h('p.hint', null, t('quickHint')),
    h('button.btn.wide', { type: 'submit' }, t('add'))));
  input.focus();
}

/** Konumu olmayan yerde duruyorsa bir kez kaydetmeyi önerir. */
function saveSpotCard(from) {
  if (A.linkMode || !from || C.hasCoords(from) || S.flag('konum-' + from.id) || !window.isSecureContext || !navigator.geolocation) return null;
  const card = h('div.card', null,
    h('b', null, t('saveHomeTitle', { x: from.name })), h('p', null, t('saveHomeText')),
    h('div.row-btns', null,
      h('button.btn', { onclick: async (e) => {
        e.currentTarget.disabled = true;
        const ok = await saveHere(from.id);
        if (!ok) S.setFlag('konum-' + from.id);
        A.render();
      } }, icon('crosshair-simple'), t('saveHere')),
      h('button.text-btn', { onclick: () => { S.setFlag('konum-' + from.id); card.remove(); } }, t('skip'))));
  return card;
}

/** Bulunulan noktayı yere kaydeder. Kaba ölçüm kaydedilmez. */
export async function saveHere(id) {
  let pos;
  try { pos = await getPosition(true); } catch (e) { toast(locError(e)); return false; }
  const n = Math.round(pos.acc);
  if (pos.acc > 300) { toast(t('locRough', { n })); return false; }
  const p = C.placeById(A.st, id);
  A.setPlace(id, { lat: pos.lat, lng: pos.lng, r: Math.max(p.r, Math.ceil(pos.acc / 50) * 50) });
  A.set({ loc: true });
  A.pos = pos; A.posState = 'ok';
  toast(t('locSaved', { n }));
  return true;
}

function pickFrom() {
  const pick = (id) => { A.manual = id; A.manualWhy = 'manual'; s.close(); A.render(); };
  const s = openSheet(t('pickHere'), h('div.pick', null,
    A.st.places.map((p) => h('button.line', { onclick: () => pick(p.id) }, icon(KIND_ICON[p.kind]), h('span', null, p.name))),
    h('button.line', { onclick: () => pick(null) }, icon('map-pin'), h('span', null, t('somewhereElse'))),
    A.st.loc && !A.linkMode && h('button.line', { onclick: () => { A.manual = undefined; s.close(); A.locate(); } }, icon('crosshair-simple'), h('span', null, t('useLoc')))));
}

const secTitle = (s) => (s.key === 'stop' ? C.placeById(A.st, s.placeId)?.name : t({ back: 'secBack', leave: 'secLeave', extra: 'secExtra', always: 'secAlways' }[s.key]));

export const runView = () => listView('run');
export const prepView = () => listView('prep');

/** slot: 'run' şimdi çıkılan liste, 'prep' önceden hazırlanan çanta */
function listView(slot) {
  const prep = slot === 'prep', run = () => A.st[slot], put = (r) => A.set({ [slot]: r });
  const built = C.buildRun(A.st, run()), total = built.items.length;
  const dest = C.placeById(A.st, run().to[0]);
  const rows = new Map();
  let auto = 0, painting = null, clickBlock = 0, touched = false; // touched: listeye dönünce kendiliğinden kapanmasın

  const setOn = (key, on) => {
    const r = run(); if (!r || !!r.on[key] === on) return;
    const next = { ...r.on }; if (on) next[key] = 1; else delete next[key];
    A.resumed = false; touched = true;
    put({ ...r, on: next });
    navigator.vibrate?.(8);
    paint();
  };
  const leftNow = () => built.items.filter((i) => !run().on[i.key]);

  const row = (it) => {
    const el = h('button.item', { role: 'checkbox', 'data-key': it.key, onclick: (e) => {
      // Halkaya dokunuş pointerdown'da işlendi; ardından gelen tıklama ikinci kez çevirmesin
      if ((e.detail > 0 && e.target.closest('.well')) || performance.now() < clickBlock) return;
      setOn(it.key, !run().on[it.key]);
    } },
      icon(iconFor(it.name)), h('span.text', null, h('span.name', null, it.name), it.missed && h('small', null, t('missedLast'))), h('span.well', null, icon('check-fat')));
    rows.set(it.key, el);
    return el;
  };
  const counter = h('p.count', { role: 'status' });
  const goBtn = h('button.go', { onclick: finish });
  const list = h('div.items', null,
    built.sections.map((s) => h('section', { 'aria-label': secTitle(s) }, h('h2', null, secTitle(s)), s.items.map(row))),
    total === 0 && h('div.empty', null, h('b', null, t('runEmpty')), h('p', null, t('runEmptyHint'))),
    built.hidden.length > 0 && h('p.hidden-note', null, icon('clock'), h('span', null, t(prep ? 'hiddenThatDay' : 'hiddenToday', { x: joinNames(built.hidden, 6) }))));

  function paint() {
    if (!run()) return;
    const n = leftNow().length;
    for (const [k, el] of rows) el.setAttribute('aria-checked', String(!!run().on[k]));
    counter.textContent = total ? (n ? t('left', { n }) : t('allSet')) : '';
    goBtn.replaceChildren(icon(prep ? 'backpack' : 'person-simple-run'), h('span', null, prep ? (n ? t('prepRest', { n }) : t('prepDone')) : n ? t('goMissing', { n }) : t('go')));
    goBtn.classList.toggle('ready', n === 0);
    document.body.classList.toggle('allgo', n === 0 && total > 0);
    paintBar();
    clearTimeout(auto);
    if (n === 0 && total > 0 && touched && !painting) auto = setTimeout(() => { if (main.isConnected && run() && leftNow().length === 0) finish(); }, 700);
  }

  // Parmağı halkaların üstünden kaydırarak işaretleme
  list.addEventListener('pointerdown', (e) => {
    const well = e.target.closest?.('.well'); if (!well || e.button > 0) return;
    const key = well.closest('.item').dataset.key;
    painting = { on: !run().on[key], x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    clearTimeout(auto);
    well.releasePointerCapture?.(e.pointerId);
    setOn(key, painting.on);
    clickBlock = Infinity;
  });
  const move = (e) => {
    if (!painting || e.pointerId !== painting.id) return;
    // Hızlı kaydırmada aradaki satırlar atlanmasın diye yol boyunca bakılır
    const steps = Math.max(1, Math.ceil(Math.abs(e.clientY - painting.y) / 20));
    for (let i = 1; i <= steps; i++) {
      const y = painting.y + ((e.clientY - painting.y) * i) / steps;
      const el = document.elementFromPoint(painting.x, y)?.closest?.('.item');
      if (el && rows.has(el.dataset.key) && !!run()?.on[el.dataset.key] !== painting.on) { painting.moved = true; setOn(el.dataset.key, painting.on); }
    }
    painting.y = e.clientY;
    const bar = main.querySelector('.bar').getBoundingClientRect().top;
    if (e.clientY > bar - 50) scrollBy(0, 14); else if (e.clientY < 60) scrollBy(0, -14);
  };
  const up = (e) => {
    if (!painting || e.pointerId !== painting.id) return;
    if (e.type === 'pointerup') move(e); // son noktayı da say
    if (painting.moved) { S.setFlag('kaydir'); if (!prep) tip?.remove(); }
    painting = null; clickBlock = performance.now() + 50;
    paint();
  };
  list.addEventListener('pointermove', move);
  list.addEventListener('pointerup', up);
  list.addEventListener('pointercancel', up);

  function finish() {
    clearTimeout(auto);
    if (prep) { A.back(); return toast(t('prepSaved', { x: dest.name, d: dayText(run().day, Date.now()) })); }
    const before = A.st, now = Date.now(), left = leftNow().map((i) => i.name);
    const toId = run().to[run().to.length - 1];
    A.set(C.finishRun(before, now));
    A.last = { before, left, place: C.placeById(A.st, toId), at: now, unused: A.linkMode ? [] : C.neverTaken(A.st, before.run.from, before.run.to[0]), dest: before.run.to[0], carry: A.st.trip?.items.map((i) => i.name) || [] };
    A.manual = undefined;
    A.nav('done', null, { replace: true });
  }

  const others = dest?.kind === 'ev' ? [] : C.rankDestinations(A.st, run().from, run().at).filter((p) => p.kind !== 'ev' && p.id !== run().to[0]);
  const stops = others.map((p) => {
    const on = run().to.includes(p.id);
    return h('button.chip', { 'aria-pressed': String(on), onclick: () => { put({ ...run(), to: on ? run().to.filter((x) => x !== p.id) : [...run().to, p.id] }); A.render(); } }, icon(on ? 'x' : KIND_ICON[p.kind]), t('addStop', { x: p.name }));
  });
  const tip = prep ? h('p.tip', null, t('prepHint', { d: dayText(run().day, Date.now(), true), x: dest.name })) : !S.flag('kaydir') && total > 3 ? h('p.tip', null, t('slideTip')) : null;

  const main = h('main.run', null,
    h('header', null,
      h('button.icon-btn', { 'aria-label': t('back'), onclick: () => A.back() }, icon('arrow-left')),
      h('div', null, h(`h1${(dest?.name.length || 0) > 16 ? '.long' : ''}`, { tabindex: '-1' }, dest ? dest.name : t('elsewhere')), counter)),
    tip, list,
    h('div.more', null, stops, h('button.chip', { onclick: () => addSheet(dest, slot) }, icon('plus'), t('addExtra')),
      prep && h('button.chip', { onclick: () => { const old = run(); put(null); A.back(); toast(t('prepGone'), { label: t('undo'), run: () => { put(old); A.render(); } }); } }, icon('trash'), t('prepDrop'))),
    h('div.bar', null, goBtn));
  queueMicrotask(paint);
  return main;
}

function addSheet(dest, slot) {
  const input = h('input', { type: 'text', maxlength: C.LIMITS.name, placeholder: t('addPlaceholder'), 'aria-label': t('addTitle'), enterkeyhint: 'done', autocomplete: 'off' });
  const save = (keep) => {
    const name = C.cleanName(input.value);
    if (!name) return input.focus();
    const run = A.st[slot];
    if (C.buildRun(A.st, run).items.some((i) => i.key === C.norm(name))) { toast(t('already')); return; }
    if (keep) {
      // Kural yüzünden gizli duran aynı adlı madde varsa ikinci kez eklenmez, bu seferlik gösterilir
      const list = dest ? dest.bring : A.st.always;
      if (list.some((i) => C.norm(i.name) === C.norm(name))) A.set({ [slot]: { ...run, extra: [...run.extra, name] } });
      else if (dest) A.setPlace(dest.id, { bring: [...dest.bring, C.makeItem(name)] });
      else A.set({ always: [...A.st.always, C.makeItem(name)] });
    } else A.set({ [slot]: { ...run, extra: [...run.extra, name] } });
    s.close(); A.render();
  };
  const s = openSheet(t('addTitle'), h('form.stack', { onsubmit: (e) => { e.preventDefault(); save(false); } }, input,
    h('button.btn.wide', { onclick: () => save(false) }, t('addOnce')),
    !A.linkMode && h('button.btn.wide.quiet', { onclick: () => save(true) }, t('addKeep', { x: dest ? dest.name : t('alwaysTitle') }))));
  input.focus();
}

export function doneView() {
  const { left, place, at, carry, before, unused, dest } = A.last;
  const ok = left.length === 0;
  const time = new Date(at).toLocaleTimeString(lang(), { hour: '2-digit', minute: '2-digit' });
  return h(`main.done${ok ? '.ok' : ''}`, null,
    sign(),
    h('h1', { tabindex: '-1' }, ok ? t('goodToGo') : t('leftBehind')),
    ok ? h('p.meta', null, [place?.name, time].filter(Boolean).join(', ')) : h('ul.left', null, left.map((n) => h('li', null, icon(iconFor(n)), n))),
    place && place.kind !== 'ev' && carry.length > 0 && h('div.later', null, h('b', null, t('takeBack', { x: place.name })), h('p', null, carry.join(', ')), h('small', null, t('takeBackHint'))),
    unused.length > 0 && h('div.later', null, h('b', null, t('unusedTitle')), h('small', null, t('unusedText')),
      unused.map((i) => h('button.text-btn', { onclick: () => {
        A.setPlace(dest, { bring: C.placeById(A.st, dest).bring.filter((x) => x.id !== i.id) });
        A.last.unused = A.last.unused.filter((x) => x.id !== i.id);
        A.render();
        toast(t('itemDeleted', { x: i.name }), { label: t('undo'), run: () => { const p = C.placeById(A.st, dest); if (p) A.setPlace(dest, { bring: [...p.bring, i] }); } });
      } }, icon('trash'), t('unusedDrop', { x: i.name })))),
    h('div.bar', null,
      h('button.btn.wide', { onclick: () => { A.last = null; A.back(); } }, t('done')),
      h('button.text-btn', { onclick: () => { A.set(before); A.last = null; A.nav('run', null, { replace: true }); } }, icon('arrow-counter-clockwise'), t('backToList'))));
}
