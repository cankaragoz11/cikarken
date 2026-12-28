import * as C from './core.js';
import * as S from './store.js';
import { t, setLang } from './i18n.js';
import { h, icon, toast, closeSheets } from './ui/dom.js';
import { homeView, runView, prepView, doneView } from './ui/exit.js';
import { listsView, placeView, alwaysView } from './ui/lists.js';
import { settingsView, autoView, installView } from './ui/settings.js';
import { onboardView } from './ui/onboard.js';

export const VERSION = '1.2.0';
const VIEWS = { home: homeView, run: runView, prep: prepView, done: doneView, lists: listsView, place: placeView, always: alwaysView, settings: settingsView, auto: autoView, install: installView, onboard: onboardView };
const TABS = [['home', 'navExit', 'person-simple-run'], ['lists', 'navLists', 'list-checks'], ['settings', 'navSettings', 'gear-six']];

export const A = {
  st: null, link: 0, linkMode: false, // linkMode: Safari'de bağlantıdaki kopyayla açıldı
  pos: null, posState: 'off', // off | finding | ok | fail
  manual: undefined, manualWhy: '', // elle ya da bağlantıyla seçilen "neredeyim"
  last: null, resumed: false, guardUntil: 0, installEvt: null,

  set(patch) {
    A.st = { ...A.st, ...patch };
    try { if (A.linkMode) S.saveLink(A.st, A.link); else S.save(A.st); } catch { toast(t('errSave')); }
  },
  setPlace(id, patch) { A.set({ places: A.st.places.map((p) => (p.id === id ? { ...p, ...patch } : p)) }); },
  here(now = Date.now()) { return C.guessFrom({ places: A.st.places, pos: A.pos, trip: A.st.trip, manual: A.manual, now }); },
  nav(v, p = null, { replace = false } = {}) {
    history[replace ? 'replaceState' : 'pushState']({ v, p }, '');
    render(true);
  },
  tab(v) { history.pushState({ v, p: null }, ''); render(true); },
  back() { if (history.state?.root) A.nav('home', null, { replace: true }); else history.back(); },
  render: () => render(false),
  applyPrefs,
  locate,
};

function applyPrefs() {
  const l = A.st.lang || ((navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en');
  setLang(l);
  document.documentElement.lang = l;
  if (A.st.theme === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = A.st.theme;
  const dark = A.st.theme === 'dark' || (A.st.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}
/** Durum çubuğu ekranın üst rengine uyar. */
export function paintBar() {
  document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.body).backgroundColor;
}

/** Telefondan bir kez konum ister. Arka planda izleme yok. */
export function getPosition(fresh = false) {
  return new Promise((ok, no) => {
    if (!window.isSecureContext) return no(new Error('https'));
    if (!navigator.geolocation) return no(new Error('fail'));
    navigator.geolocation.getCurrentPosition(
      (p) => ok({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      (e) => no(new Error(e.code === 1 ? 'denied' : 'fail')),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: fresh ? 0 : 30000 },
    );
  });
}
export const locError = (e) => t({ https: 'locNeedsHttps', denied: 'locDenied' }[e.message] || 'locFail');

async function locate() {
  if (!A.st.loc || A.linkMode || !A.st.places.some(C.hasCoords)) return;
  const was = A.here().place?.id;
  A.posState = 'finding'; A.render();
  try { A.pos = await getPosition(); A.posState = 'ok'; } catch { A.pos = null; A.posState = 'fail'; }
  const v = history.state?.v;
  if (v === 'run' && A.resumed && !C.isRunLive(A.st.run, Date.now(), C.matchPlace(A.pos, A.st.places))) {
    A.set({ run: null }); // başka yerdeyiz: eski işaretler geçersiz
    return A.nav('home', null, { replace: true });
  }
  if (v === 'home') {
    // Yer değiştiyse düğmelerin sırası da değişir; o an inen parmak yanlış yeri açmasın
    if (A.here().place?.id !== was) A.guardUntil = performance.now() + 300;
    A.render();
  }
}

function render(moved) {
  let { v, p } = history.state || { v: 'home' };
  if (!A.st.ready && !['onboard', 'install'].includes(v)) v = 'onboard';
  if (v === 'run' && !A.st.run) v = 'home';
  if (v === 'prep' && !C.livePrep(A.st, Date.now())) v = 'home';
  if (v === 'done' && !A.last) v = 'home';
  if (v === 'place' && !C.placeById(A.st, p)) v = 'lists';
  if (A.linkMode && !['home', 'run', 'done'].includes(v)) v = 'home';
  if (moved) closeSheets();
  const app = document.getElementById('app');
  document.body.dataset.view = v;
  document.body.classList.remove('allgo');
  const y = scrollY;
  app.replaceChildren(VIEWS[v](p));
  const nav = document.getElementById('nav');
  const tabbed = !A.linkMode && ['home', 'lists', 'settings'].includes(v);
  nav.hidden = !tabbed;
  nav.replaceChildren(...(tabbed ? TABS.map(([id, key, ic]) => h('button', { 'aria-current': id === v ? 'page' : null, onclick: () => id !== v && A.tab(id) }, icon(ic), h('span', null, t(key)))) : []));
  nav.setAttribute('aria-label', t('appName'));
  if (moved) { scrollTo(0, 0); app.querySelector('h1')?.focus({ preventScroll: true }); } else scrollTo(0, y);
  document.title = t('appName');
  paintBar();
}

function boot() {
  const q = new URLSearchParams(location.search), hash = new URLSearchParams(location.hash.slice(1));
  const local = S.load(), payload = hash.has('l') ? C.decodeLink(hash.get('l')) : null;
  const src = C.chooseSource(local, payload, S.loadLink());
  if (src.mode === 'link') { A.linkMode = true; A.link = src.t; A.st = src.state; } else A.st = local || C.emptyState();
  A.set({});
  applyPrefs();

  const now = Date.now();
  const from = C.findPlace(A.st, q.get('cikis')), to = C.findPlace(A.st, q.get('git'));
  if (A.st.run && !C.isRunLive(A.st.run, now)) A.set({ run: null });
  if (from) {
    A.manual = from.id; A.manualWhy = 'link';
    if (A.st.run && A.st.run.from !== from.id) A.set({ run: null });
    if (to && to !== from && !A.st.run) A.set({ run: C.startRun(from.id, [to.id], now) });
  }
  history.replaceState({ v: 'home', p: null, root: true }, '');
  if (A.st.ready && A.st.run) { A.resumed = !from; A.nav('run'); } else render(false);
  locate();

  addEventListener('popstate', () => render(true));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { applyPrefs(); paintBar(); });
  addEventListener('storage', (e) => { if (!A.linkMode && S.isMainKey(e.key)) { A.st = S.load() || C.emptyState(); applyPrefs(); render(false); } });
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); A.installEvt = e; });

  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (Date.now() - hiddenAt < 5 * 60e3) return;
    // Bir süre sonra dönüldü: yer tahmini ve süresi geçmiş liste tazelenir.
    A.manual = undefined; A.pos = null; A.resumed = true;
    if (A.st.run && !C.isRunLive(A.st.run, Date.now())) A.set({ run: null });
    if (['home', 'run', 'done'].includes(history.state?.v)) { if (!A.st.run) A.nav('home', null, { replace: true }); else render(false); }
    locate();
  });
  navigator.storage?.persist?.().catch(() => {});
  registerWorker();
}

function registerWorker() {
  if (!('serviceWorker' in navigator)) return;
  let asked = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (asked) location.reload(); });
  navigator.serviceWorker.register('sw.js').then((reg) => {
    const offer = (w) => toast(t('updateReady'), { label: t('reload'), run: () => { asked = true; w.postMessage('hemen'); } });
    if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) offer(w); });
    });
  }).catch(() => {});
}

boot();
