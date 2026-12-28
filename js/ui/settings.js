// Ayarlar, yedek, ana ekrana ekleme ve Kestirmeler anlatımı
import * as C from '../core.js';
import * as S from '../store.js';
import { t, lang, ruleText } from '../i18n.js';
import { h, icon, openSheet, toast, toggle, chips, copyText } from './dom.js';
import { KIND_ICON } from '../icons.js';
import { A, VERSION } from '../app.js';

export const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const isInstalled = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

export function settingsView() {
  const { st } = A;
  const pref = (key, options) => h('section.block', null, h('h2', null, t(key)), chips(options.map(([id, label]) => ({ id, label })), (id) => (key === 'setLang' ? lang() === id : A.st.theme === id), (id) => { A.set(key === 'setLang' ? { lang: id } : { theme: id }); A.applyPrefs(); A.render(); }, t(key)));
  const line = (ic, a, b, go) => h('button.line', { onclick: go }, icon(ic), h('span', null, h('b', null, a), h('small', null, b)), icon('caret-right', 'caret'));
  return h('main.page', null,
    h('h1', { tabindex: '-1' }, t('setTitle')),
    h('div.lines', null,
      line('bell-ringing', t('setAuto'), t('setAutoSub'), () => A.nav('auto')),
      !isInstalled() && line('device-mobile', t('setInstall'), t('setInstallSub'), () => A.nav('install'))),
    toggle(t('setLoc'), t('setLocSub'), st.loc, (v) => { A.set({ loc: v }); if (v) A.locate(); else { A.pos = null; A.posState = 'off'; } }),
    h('section.block', null, h('h2', null, t('setBackup')), h('p.hint', null, t('backupText')),
      h('div.row-btns', null, h('button.btn', { onclick: saveBackup }, icon('download-simple'), t('backupSave')), restoreButton('btn.quiet', t('backupLoad')))),
    pref('setLang', [['tr', 'Türkçe'], ['en', 'English']]),
    pref('setTheme', [['auto', t('thAuto')], ['light', t('thLight')], ['dark', t('thDark')]]),
    h('p.hint.about', null, t('about'), h('br'), t('version', { x: VERSION })),
    h('button.text-btn.danger', { onclick: wipeSheet }, icon('trash'), t('wipe')));
}

async function saveBackup() {
  const d = new Date(), stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const file = new File([C.exportBackup(A.st)], `cikarken-yedek-${stamp}.json`, { type: 'application/json' });
  if (isIos() && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); toast(t('backupShared')); } catch (e) { if (e.name !== 'AbortError') download(file); }
    return;
  }
  download(file);
}
function download(file) {
  const url = URL.createObjectURL(file), a = h('a', { href: url, download: file.name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  toast(t('backupShared'));
}
export function restoreButton(cls, label) {
  const input = h('input.vh', { type: 'file', accept: '.json,application/json', tabindex: '-1', 'aria-hidden': 'true', onchange: async () => {
    const f = input.files[0]; input.value = '';
    if (!f) return;
    let next;
    try { if (f.size > 3e6) throw new Error('format'); next = C.parseBackup(await f.text()); } catch (e) { return toast(t({ json: 'errJson', newer: 'errNewer' }[e.message] || 'errFormat')); }
    const s = openSheet(t('restoreTitle'), h('div.stack', null, h('p', null, t('restoreText', { p: next.places.length, n: C.countItems(next) })),
      h('button.btn.wide', { onclick: () => {
        const before = A.st;
        A.set({ ...next, ready: true }); A.manual = undefined; A.applyPrefs(); s.close(); A.nav('home', null, { replace: true });
        toast(t('restored'), before.ready ? { label: t('undo'), run: () => { A.set(before); A.applyPrefs(); A.render(); } } : null);
      } }, t('restoreDo')),
      h('button.btn.wide.quiet', { onclick: () => s.close() }, t('cancel'))));
  } });
  return h('span.file', null, h(`button.${cls}`, { onclick: () => input.click() }, icon('upload-simple'), label), input);
}
function wipeSheet() {
  const s = openSheet(t('wipeTitle'), h('div.stack', null, h('p', null, t('wipeText')),
    h('button.btn.wide.danger', { onclick: () => { S.wipe(); location.replace(location.pathname); } }, t('wipe')),
    h('button.btn.wide.quiet', { onclick: () => s.close() }, t('cancel'))));
}

const sub = (title) => h('header.sub', null, h('button.icon-btn', { 'aria-label': t('back'), onclick: () => A.back() }, icon('arrow-left')), h('h1', { tabindex: '-1' }, title));

export function installSteps() {
  return h('ol.steps.tight', null, ['ins1', 'ins2', 'ins3', 'ins4'].map((k) => h('li', null, t(k))));
}
export function installView() {
  return h('main.page', null, sub(t('insTitle')),
    isInstalled() ? h('p.lead', null, t('insDone')) : [
      !isIos() && h('p.lead', null, t('insAndroid')),
      !isIos() && A.installEvt && h('button.btn.wide', { onclick: () => A.installEvt.prompt() }, t('insBtn')),
      h('section.block', null, h('h2', null, 'iPhone'), installSteps()),
    ]);
}

const auto = { from: null, to: '', how: 'notify', ios: '27' };

export function autoView() {
  const { st } = A;
  if (!st.places.length) return h('main.page', null, sub(t('auTitle')), h('p.lead', null, t('auNoPlace')), h('button.btn.wide', { onclick: () => A.tab('lists') }, t('addPlace')));
  const from = C.placeById(st, auto.from) || C.homeOf(st.places) || st.places[0];
  auto.from = from.id;
  if (auto.to === from.id || !C.placeById(st, auto.to)) auto.to = '';
  const notify = auto.how === 'notify';
  const text = notify
    ? C.notifyText(st, from.id, auto.to, { rule: ruleText, labels: { back: t('secBack'), leave: t('secLeave'), always: t('secAlways') } })
    : C.buildLink(location.href, st, from.id, auto.to || null, Date.now());
  const toLabel = notify ? t('auWhich') : t('auTo');
  const pick = (k) => (v) => { auto[k] = v; A.render(); };
  const steps27 = [['s27a', mNew], ['s27b', mTrigger], ['sLoc', mLoc], [notify ? 'sNotify' : 'sOpen', mAction], ['s27z', mLocked]];
  const steps26 = [['s26a', mTab], ['s26b', mTrigger], ['sLoc', mLoc], ['s26z', mAsk], [notify ? 'sNotify' : 'sOpen', mAction], ['s26done', () => null]];
  const ctx = { from, notify, text };

  return h('main.page.auto', null, sub(t('auTitle')),
    h('p.lead', null, t('auLead')),
    h('section.block', null, h('h2', null, t('auPlace')), chips(st.places.map((p) => ({ id: p.id, label: p.name, icon: KIND_ICON[p.kind] })), (id) => id === from.id, pick('from'), t('auPlace'))),
    h('section.block', null, h('h2', null, t('auHow')),
      h('div.options', { role: 'radiogroup', 'aria-label': t('auHow') }, [['notify', 'auNotify', 'auNotifySub', 'bell-ringing'], ['open', 'auOpen', 'auOpenSub', 'link']].map(([id, a, b, ic]) => h('button.option', { role: 'radio', 'aria-checked': String(auto.how === id), onclick: () => pick('how')(id) }, icon(ic), h('span', null, h('b', null, t(a)), h('small', null, t(b))))))),
    h('section.block', null, h('h2', null, toLabel), chips([{ id: '', label: notify ? t('auAll') : t('auAsk') }, ...st.places.filter((p) => p.id !== from.id).map((p) => ({ id: p.id, label: p.name }))], (id) => id === auto.to, pick('to'), toLabel)),
    h('section.block', null, h('h2', null, t(notify ? 'auText' : 'auLink')),
      h('pre.copybox', { tabindex: '0' }, text),
      h('div.row-btns', null, h('button.btn', { onclick: () => copyText(text) }, icon('copy'), t(notify ? 'auCopyText' : 'auCopyLink')),
        !notify && h('a.btn.quiet', { href: text, target: '_blank', rel: 'noopener' }, t('auTry')))),
    h('section.block', null, h('h2', null, t('auSteps')),
      chips([{ id: '27', label: t('ios27') }, { id: '26', label: t('ios26') }], (id) => id === auto.ios, pick('ios'), t('auIos')),
      h('ol.steps', null, (auto.ios === '27' ? steps27 : steps26).map(([k, draw]) => h('li', null, h('p', null, t(k, { x: from.name })), draw(ctx))))),
    h('section.block', null, h('h2', null, t('auNotes')), h('ul.notes', null, ['auN1', 'auN2', 'auN3'].map((k) => h('li', null, t(k))))));
}

// Temsili küçük çizimler: hangi düğmeye bakılacağını gösterir, ekran okuyucudan gizlidir.
const mock = (...rows) => h('div.mock', { 'aria-hidden': 'true' }, rows);
const mRow = (label, { hit, ic, val, sw } = {}) => h(`div.m-row${hit ? '.hit' : ''}`, null, ic && icon(ic), h('span', null, label), val && h('em', null, val), sw !== undefined && h(`i.m-sw${sw ? '.on' : ''}`));
const mNew = () => mock(h('div.m-head', null, t('mNew'), h('b.hit', null, icon('plus'))));
const mTab = () => mock(h('div.m-head', null, t('mAuto'), h('b.hit', null, icon('plus'))));
const mTrigger = () => mock(mRow(t('mTime'), { ic: 'clock' }), mRow(t('mArrive'), { ic: 'map-pin' }), mRow(t('mLeave'), { ic: 'person-simple-run', hit: true }));
const mLoc = ({ from }) => mock(h('div.m-map', null, h('span.m-ring'), icon('map-pin')), mRow(t('placeLoc'), { val: from.name, hit: true }), mRow(t('mAny'), { ic: 'check-fat' }));
const mAction = ({ notify, text }) => mock(mRow(t(notify ? 'mNotify' : 'mOpen'), { ic: notify ? 'bell-ringing' : 'link' }), h('div.m-text.hit', null, text.slice(0, 64) + (text.length > 64 ? '…' : '')));
const mLocked = () => mock(h('div.m-head', null, t('mPrivacy')), mRow(t('mLocked'), { sw: true, hit: true }));
const mAsk = () => mock(mRow(t('mAsk'), { sw: false, hit: true }));
