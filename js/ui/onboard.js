import * as C from '../core.js';
import { t, lang } from '../i18n.js';
import { h, icon, chips } from './dom.js';
import { KIND_ICON, iconFor } from '../icons.js';
import { kindName, alwaysNames, ALWAYS_ON, presetPlace } from '../presets.js';
import { A } from '../app.js';
import { isIos, isInstalled, installSteps, restoreButton } from './settings.js';

const pick = { kinds: new Set(['ev', 'okul']), always: null, step: 0 };

export function onboardView(step) {
  pick.step = step || 0;
  return pick.step === 0 ? places() : always();
}
function langSwitch() {
  return h('div.lang', null, [['tr', 'Türkçe'], ['en', 'English']].map(([id, label]) => h('button.text-btn', { 'aria-pressed': String(lang() === id), lang: id, onclick: () => { A.set({ lang: id }); pick.always = null; A.applyPrefs(); A.render(); } }, label)));
}
function places() {
  const kinds = C.KINDS.filter((k) => k !== 'diger');
  return h('main.ob', null,
    h('div.ob-top', null, h('div.sign.small', { 'aria-hidden': 'true' }, icon('person-simple-run'), h('span.door')), langSwitch()),
    h('h1', { tabindex: '-1' }, t('obTitle')),
    isIos() && !isInstalled() && h('div.card', null, h('b', null, t('obInstall')), h('p', null, t('obInstallWhy')), installSteps()),
    h('p.lead', null, t('obLead')),
    chips(kinds.map((k) => ({ id: k, label: kindName(k, lang()), icon: KIND_ICON[k] })), (k) => pick.kinds.has(k), (k) => { if (!pick.kinds.delete(k)) pick.kinds.add(k); }, t('obLead')),
    h('div.bar', null,
      h('button.btn.wide', { onclick: () => A.nav('onboard', 1) }, t('obNext')),
      restoreButton('text-btn', t('obRestore')),
      h('small', null, t('obPrivacy'))));
}
function always() {
  const names = alwaysNames(lang());
  pick.always ||= new Set(names.slice(0, ALWAYS_ON));
  return h('main.ob', null,
    h('div.ob-top', null, h('button.icon-btn', { 'aria-label': t('back'), onclick: () => A.back() }, icon('arrow-left'))),
    h('h1', { tabindex: '-1' }, t('obAlways')),
    h('p.lead', null, t('obAlwaysLead')),
    chips(names.map((n) => ({ id: n, label: n, icon: iconFor(n) })), (n) => pick.always.has(n), (n) => { if (!pick.always.delete(n)) pick.always.add(n); }, t('obAlways')),
    h('div.bar', null, h('button.btn.wide', { onclick: () => {
      A.set({
        ready: true, lang: lang(),
        always: names.filter((n) => pick.always.has(n)).map((n) => C.makeItem(n)),
        places: C.KINDS.filter((k) => pick.kinds.has(k)).map((k) => presetPlace(k, lang())),
      });
      A.nav('home', null, { replace: true });
    } }, t('obStart'))));
}
