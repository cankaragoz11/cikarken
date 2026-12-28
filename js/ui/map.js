// Harita yalnız istenince yüklenir. Kutucuklar OpenStreetMap'ten, görünen bölge kadar; önceden indirme yok.
import { parseCoords, hasCoords } from '../core.js';
import { t } from '../i18n.js';
import { h, icon, openSheet, toast } from './dom.js';
import { A } from '../app.js';

let ready;
function leaflet() {
  ready ||= new Promise((ok, no) => {
    document.head.append(h('link', { rel: 'stylesheet', href: 'vendor/leaflet/leaflet.css' }), h('script', { src: 'vendor/leaflet/leaflet.js', onload: () => ok(window.L), onerror: no }));
  });
  return ready;
}

export function openMap(place, onPick) {
  const start = hasCoords(place) ? place : A.pos || A.st.places.find(hasCoords) || { lat: 39.1, lng: 35.2, far: true };
  let map, center = { lat: start.lat, lng: start.lng };
  const el = h('div.map', { 'aria-label': t('mapTitle') });
  const off = h('p.map-off', { hidden: true }, t('mapOff'));
  const paste = h('input', { type: 'text', placeholder: t('mapPastePh'), autocomplete: 'off', autocapitalize: 'none', enterkeyhint: 'done' });
  const go = () => {
    if (!paste.value.trim()) return true;
    const c = parseCoords(paste.value);
    if (!c) { toast(t('mapPasteBad')); return false; }
    center = c; map?.setView([c.lat, c.lng], 17); paste.value = '';
    return true;
  };
  const s = openSheet(t('mapTitle'), [
    h('p.hint', null, t('mapHint')),
    h('div.map-box', null, el, off, h('span.pin', { 'aria-hidden': 'true' }, icon('map-pin'))),
    h('form.map-form', { onsubmit: (e) => { e.preventDefault(); go(); } },
      h('label.field', null, h('span', null, t('mapPaste')), paste),
      h('button.btn.wide', { onclick: () => { if (go()) { onPick({ lat: +center.lat.toFixed(6), lng: +center.lng.toFixed(6) }); s.close(); } } }, t('mapPick')),
      h('small', null, t('mapPrivacy'))),
  ], { full: true, onclose: () => map?.remove() });

  leaflet().then((L) => {
    if (!el.isConnected) return;
    map = L.map(el, { zoomControl: false, attributionControl: false }).setView([start.lat, start.lng], start.far ? 5 : 16);
    L.control.zoom({ zoomInTitle: t('zoomIn'), zoomOutTitle: t('zoomOut') }).addTo(map);
    L.control.attribution({ prefix: false }).addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>').addTo(map);
    const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
    tiles.on('tileerror', () => { off.hidden = false; }).on('tileload', () => { off.hidden = true; });
    const ring = L.circle([start.lat, start.lng], { radius: place.r, color: '#00804a', weight: 2, fillOpacity: 0.15, interactive: false }).addTo(map);
    map.on('move', () => { center = map.getCenter().wrap(); ring.setLatLng(map.getCenter()); });
  }).catch(() => { off.hidden = false; });
}
