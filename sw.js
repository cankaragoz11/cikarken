// Çevrimdışı çalışma. VERSION ve FILES `npm run sw` ile yazılır.
const VERSION = 'd77bd686ca20';
const FILES = [
  'assets/fonts/overpass-latin-ext.woff2',
  'assets/fonts/overpass-latin.woff2',
  'assets/icons.svg',
  'assets/icons/apple-touch-icon.png',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png',
  'assets/icons/icon.svg',
  'css/app.css',
  'index.html',
  'js/app.js',
  'js/core.js',
  'js/i18n.js',
  'js/icons.js',
  'js/presets.js',
  'js/store.js',
  'js/ui/dom.js',
  'js/ui/exit.js',
  'js/ui/lists.js',
  'js/ui/map.js',
  'js/ui/onboard.js',
  'js/ui/settings.js',
  'manifest.webmanifest',
  'vendor/leaflet/leaflet.css',
  'vendor/leaflet/leaflet.js'
];
const CACHE = `cikarken-${VERSION}`;

self.addEventListener('install', (e) => {
  // cache: 'reload' eski HTTP önbelleğinden yarım sürüm alınmasını önler
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('cikarken-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'hemen') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const { request } = e, url = new URL(request.url);
  // Harita kutucuklarına dokunulmaz: tarayıcının kendi önbelleği OSM kurallarına uyar
  if (request.method !== 'GET' || url.origin !== location.origin) return;
  const key = request.mode === 'navigate' ? 'index.html' : request;
  e.respondWith(caches.open(CACHE).then((c) => c.match(key, { ignoreSearch: true })).then((hit) => hit || fetch(request)));
});
