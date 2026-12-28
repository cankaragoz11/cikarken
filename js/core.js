// Saf mantık: DOM, depolama ve ağ yok. Bütün kurallar burada ve testlerle sınanır.

export const RUN_TTL = 3 * 3600e3; // yarım kalan bir çıkış 3 saat sonra sıfırlanır
export const TRIP_TTL = 18 * 3600e3; // taşınan eşya en fazla 18 saat hatırlanır
export const LIMITS = { places: 40, items: 120, name: 60, history: 100, radiusMin: 50, radiusMax: 1000 };
export const KINDS = ['ev', 'okul', 'is', 'antrenman', 'salon', 'market', 'seyahat', 'kutuphane', 'doktor', 'diger'];

export function uid() {
  const a = crypto.getRandomValues(new Uint8Array(8));
  return Array.from(a, (b) => (b % 36).toString(36)).join('');
}

// ---------- Metin ----------
const FOLD = { ı: 'i', ş: 's', ğ: 'g', ü: 'u', ö: 'o', ç: 'c', â: 'a', î: 'i', û: 'u' };

/** Türkçe duyarlı küçük harf + işaretleri sadeleştirme: "ŞARJ  Aleti" -> "sarj aleti" */
export function norm(s) {
  return String(s ?? '').trim().toLocaleLowerCase('tr').replace(/[ışğüöçâîû]/g, (c) => FOLD[c]).replace(/\s+/g, ' ');
}
export function slug(s) {
  return norm(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}
export function cleanName(s) {
  // eslint-disable-next-line no-control-regex
  return Array.from(String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, LIMITS.name).join('').trim();
}

// ---------- Durum ----------
export function emptyState() {
  return { v: 1, id: uid(), lang: '', theme: 'auto', loc: false, ready: false, always: [], places: [], run: null, prep: null, trip: null, history: [] };
}
export function makeItem(name, extra = {}) {
  return { id: uid(), name: cleanName(name), days: [], from: '', to: '', back: false, once: false, ...extra };
}
export function makePlace(name, kind = 'diger', extra = {}) {
  return { id: uid(), name: cleanName(name), kind, lat: null, lng: null, r: 150, bring: [], leave: [], ...extra };
}
export const placeById = (st, id) => st.places.find((p) => p.id === id) || null;
export const homeOf = (places) => places.find((p) => p.kind === 'ev') || null;
export const hasCoords = (p) => Number.isFinite(p?.lat) && Number.isFinite(p?.lng);

// ---------- Konum ----------
export function distance(a, b) {
  const R = 6371008.8, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Konumu kayıtlı yerlerle eşler. Ölçüm hatası yarıçapa en çok 200 m ekler; 500 m'den kaba ölçüm yok sayılır. */
export function matchPlace(pos, places) {
  if (!pos || !(pos.acc <= 500)) return null;
  let best = null;
  for (const p of places) {
    if (!hasCoords(p)) continue;
    const d = distance(pos, p);
    if (d <= p.r + Math.min(pos.acc, 200) && (!best || d < best.d)) best = { place: p, d };
  }
  return best ? best.place : null;
}

export const isTripLive = (trip, now) => !!trip && now - trip.at < TRIP_TTL && now - trip.at > -300e3;

/** Neredeyiz? why: 'manual' | 'gps' | 'trip' | 'home' | 'outside' | 'none' */
export function guessFrom({ places, pos = null, trip = null, manual, now }) {
  if (manual !== undefined) return { place: places.find((p) => p.id === manual) || null, why: 'manual' };
  const m = matchPlace(pos, places);
  if (m) return { place: m, why: 'gps' };
  // Konum güvenilir ve hiçbir yere uymuyorsa, konumu kayıtlı bir yeri tahmin etmek yanlış olur.
  const located = pos && pos.acc <= 500;
  const allowed = (p) => p && !(located && hasCoords(p));
  if (isTripLive(trip, now)) {
    const p = places.find((x) => x.id === trip.stops[0]);
    if (allowed(p)) return { place: p, why: 'trip' };
    if (!p) return { place: null, why: 'outside' };
  }
  const h = homeOf(places);
  if (allowed(h) && !isTripLive(trip, now)) return { place: h, why: 'home' };
  return { place: null, why: located ? 'outside' : 'none' };
}

/** Koordinat ya da harita bağlantısı metninden konum çıkarır. */
export function parseCoords(text) {
  const s = decodeURIComponentSafe(String(text ?? '')).replace(/−/g, '-');
  const num = '(-?\\d{1,3}(?:[.]\\d+))';
  const m = s.match(new RegExp(`!3d${num}!4d${num}`)) || s.match(new RegExp(`${num}\\s*[,;\\s]\\s*${num}`))
    || s.replace(/(\d),(\d)/g, '$1.$2').match(new RegExp(`${num}\\s*[,;\\s]\\s*${num}`));
  if (!m) return null;
  const lat = Number(m[1]), lng = Number(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
function decodeURIComponentSafe(s) { try { return decodeURIComponent(s); } catch { return s; } }

// ---------- Gün ve saat kuralı ----------
const mins = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

/** days boşsa her gün. Saat aralığı gece yarısını aşabilir (22:00-02:00); o durumda gece kısmı başladığı güne sayılır. */
export function isActive(item, date, dayOnly = false) {
  let day = date.getDay();
  if (!dayOnly && item.from && item.to && item.from !== item.to) {
    const t = date.getHours() * 60 + date.getMinutes(), a = mins(item.from), b = mins(item.to);
    if (a < b) { if (t < a || t >= b) return false; }
    else if (t < b) day = (day + 6) % 7;
    else if (t < a) return false;
  }
  return !item.days.length || item.days.includes(day);
}
export const hasRule = (it) => it.days.length > 0 || !!(it.from && it.to && it.from !== it.to);

// ---------- Çıkış listesi ----------
/**
 * Bir çıkışın maddelerini toplar. Aynı adlı madde bir kez görünür.
 * Bölümler: back (geri al), leave (çıkmadan), stop (gidilen yer), extra (bu seferlik), always.
 */
export function buildRun(st, run) {
  // Hazırlıkta (day dolu) yalnız götürülecekler çıkar; saat kuralına değil o günün kendisine bakılır.
  const prep = !!run.day, now = prep ? new Date(`${run.day}T12:00`) : new Date(run.at), from = placeById(st, run.from), last = lastMissed(st, run);
  const seen = new Map(), sections = [], later = [];
  const add = (key, placeId, list) => {
    const items = [];
    for (const it of list) {
      const k = norm(it.name);
      if (!k) continue;
      if (seen.has(k)) { const s = seen.get(k); s.carry ||= !!it.carry; continue; }
      const row = { key: k, name: it.name, itemId: it.id || null, carry: !!it.carry, missed: last.has(k) };
      seen.set(k, row); items.push(row);
    }
    if (items.length) sections.push({ key, placeId, items });
  };
  const rules = (list, map) => list.filter((it) => {
    if (isActive(it, now, prep)) return true;
    later.push(it); return false;
  }).map(map);

  if (prep) { /* geri al ve çıkmadan bölümleri çıkış anına kalır */ } else if (from) {
    if (from.kind !== 'ev') {
      const live = isTripLive(st.trip, run.at);
      if (live && !st.trip.untracked) add('back', from.id, st.trip.items.map((x) => ({ name: x.name, carry: true })));
      else add('back', from.id, rules(from.bring.filter((i) => i.back), (i) => ({ id: i.id, name: i.name, carry: true })));
    }
    add('leave', from.id, rules(from.leave, (i) => ({ id: i.id, name: i.name })));
  } else if (isTripLive(st.trip, run.at) && !st.trip.untracked) {
    add('back', null, st.trip.items.map((x) => ({ name: x.name, carry: true })));
  }
  for (const id of run.to) {
    const p = placeById(st, id);
    if (p) add('stop', id, rules(p.bring, (i) => ({ id: i.id, name: i.name, carry: i.back })));
  }
  add('extra', null, run.extra.map((name) => ({ name })));
  if (!prep) add('always', null, rules(st.always, (i) => ({ id: i.id, name: i.name })));
  const hidden = later.filter((it) => !seen.has(norm(it.name)));
  return { sections, items: [...seen.values()], hidden };
}

// ---------- Akşamdan hazırlık ----------
export function dayKey(ts, plus = 0) {
  const d = new Date(ts); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + plus);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function startPrep(st, to, day, now) {
  return { from: homeOf(st.places)?.id || null, to: [to], day, at: now, on: {}, extra: [] };
}
/** Hazırlık, hedef günün sonuna kadar durur. */
export const livePrep = (st, now) => (st.prep && placeById(st, st.prep.to[0]) && st.prep.day >= dayKey(now) ? st.prep : null);
/** Bugün bu yere gidiliyorsa akşamki hazırlık, yoksa null. */
export function prepFor(st, to, now) {
  const p = livePrep(st, now);
  return p && p.day === dayKey(now) && p.to[0] === to ? p : null;
}
/** Hedefe dokununca başlayan liste: bugün için hazırlık varsa işaretleriyle gelir. */
export function beginRun(st, from, to, now) {
  const run = startRun(from, to, now), p = prepFor(st, to[0], now);
  return p ? { ...run, to: p.to.filter((id) => id !== from), on: { ...p.on }, extra: [...p.extra] } : run;
}

/** Aynı yolda art arda 3 (6, 9...) kez alınmayan, kuralsız maddeler: listeden çıkarılması önerilir. */
export function neverTaken(st, from, to) {
  const p = placeById(st, to);
  if (!p) return [];
  const trips = st.history.filter((h) => h.f === from && h.t[0] === to).reverse();
  return p.bring.filter((i) => {
    if (i.once || hasRule(i)) return false;
    const end = trips.findIndex((h) => !h.m?.includes(norm(i.name))), n = end < 0 ? trips.length : end;
    return n >= 3 && n % 3 === 0;
  });
}

/** Aynı yerden aynı yere son çıkışta işaretsiz kalanlar. Yarıdan azı işaretlenen çıkışta "m" yazılmaz: liste kullanılmamış demektir. */
function lastMissed(st, run) {
  const h = st.history.filter((x) => x.f === run.from && x.t[0] === run.to[0]).pop();
  return new Set(h?.m || []);
}

/** Akla gelen şeyi bir seferlik ekler; placeId null ise nereye gidilirse gidilsin çıkar. Sonuç: {st, item} ya da {err, rule} */
export function quickAdd(st, name, placeId) {
  const item = makeItem(name, { once: true }), p = placeId ? placeById(st, placeId) : null;
  if (!item.name || (placeId && !p)) return { err: 'name' };
  const list = p ? p.bring : st.always, same = list.find((i) => norm(i.name) === norm(item.name));
  if (same) return { err: 'already', rule: hasRule(same) ? same : null };
  if (list.length >= LIMITS.items) return { err: 'full' };
  // Başa eklenir: listede ve ana ekrandaki önizlemede ilk o görünsün
  return { item, st: p ? { ...st, places: st.places.map((x) => (x.id === p.id ? { ...x, bring: [item, ...x.bring] } : x)) } : { ...st, always: [item, ...st.always] } };
}

export function startRun(from, to, now) {
  return { from: from || null, to: [...to], at: now, on: {}, extra: [] };
}

/** Yarım kalan çıkış sürdürülür mü? Süre dolduysa ya da konum başka bir yeri gösteriyorsa hayır: işaretler sıfırlanır. */
export function isRunLive(run, now, here = null) {
  if (!run) return false;
  const age = now - run.at;
  if (age > RUN_TTL || age < -300e3) return false;
  return !(here && run.from && here.id !== run.from);
}

export function missing(st, run) {
  return buildRun(st, run).items.filter((i) => !run.on[i.key]);
}

/** Çıkışı bitirir: taşınanları not eder, bir seferlikleri siler, geçmişe yazar, işaretleri sıfırlar. Yeni durum döner. */
export function finishRun(st, now) {
  const run = st.run;
  if (!run) return st;
  const { items } = buildRun(st, run);
  const taken = items.filter((i) => run.on[i.key]);
  // Çoğu işaretsizse liste bu sefer kullanılmamış demektir; yazılırsa ertesi gün her satır uyarı olur
  const missed = items.filter((i) => !run.on[i.key]).map((i) => i.key), left = missed.length <= taken.length ? missed : [];
  const goingHome = run.to.length > 0 && placeById(st, run.to[run.to.length - 1])?.kind === 'ev';
  const drop = new Set(taken.map((i) => i.key));
  const sweep = (list) => list.filter((i) => !(i.once && drop.has(norm(i.name)) && isActive(i, new Date(run.at))));
  const involved = new Set([run.from, ...run.to]);
  return {
    ...st,
    always: sweep(st.always),
    places: st.places.map((p) => (involved.has(p.id) ? { ...p, bring: run.to.includes(p.id) ? sweep(p.bring) : p.bring, leave: p.id === run.from ? sweep(p.leave) : p.leave } : p)),
    run: null,
    prep: prepFor(st, run.to[0], now) ? null : st.prep,
    trip: goingHome ? null : { at: now, stops: [...run.to], items: taken.filter((i) => i.carry).map((i) => ({ name: i.name })), untracked: items.length > 0 && taken.length === 0 },
    history: [...st.history, { f: run.from, t: [...run.to], ts: now, ...(left.length ? { m: left } : {}) }].slice(-LIMITS.history),
  };
}

/** Gidilecek yerleri alışkanlığa göre sıralar: aynı gün + aynı saat en ağır, eskiler hafifler. */
export function rankDestinations(st, fromId, now) {
  const d = new Date(now), tod = d.getHours() * 60 + d.getMinutes();
  const home = homeOf(st.places), live = isTripLive(st.trip, now) ? st.trip : null;
  const score = (p) => {
    let s = 0;
    for (const h of st.history) {
      if (h.f !== fromId || !h.t.includes(p.id)) continue;
      const hd = new Date(h.ts);
      let gap = Math.abs(hd.getHours() * 60 + hd.getMinutes() - tod);
      gap = Math.min(gap, 1440 - gap);
      const near = gap <= 90, sameDay = hd.getDay() === d.getDay();
      s += (1 + (near ? 2 : 0) + (sameDay ? 1 : 0) + (near && sameDay ? 3 : 0)) * 0.5 ** ((now - h.ts) / (30 * 864e5));
    }
    if (fromId && home && p.id === home.id) s += 1.5; // evden uzaktayken dönüş üstte
    if (live && live.stops[0] === fromId && live.stops[1] === p.id) s += 50; // söylenmiş sıradaki durak
    if (prepFor(st, p.id, now)) s += 40; // akşamdan hazırlandı
    return s;
  };
  return st.places.filter((p) => p.id !== fromId).map((p, i) => ({ p, i, s: score(p) })).sort((a, b) => b.s - a.s || a.i - b.i).map((x) => x.p);
}

// ---------- Doğrulama, yedek ----------
const isId = (x) => typeof x === 'string' && /^[\w-]{1,24}$/.test(x);
const isTime = (x) => typeof x === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(x);
const arr = (x) => (Array.isArray(x) ? x : []);
const fin = (x) => typeof x === 'number' && Number.isFinite(x);

function cleanItems(raw) {
  const seen = new Set(), out = [];
  for (const r of arr(raw)) {
    const name = cleanName(r?.name), k = norm(name);
    if (!name || seen.has(k)) continue;
    seen.add(k);
    const timed = isTime(r.from) && isTime(r.to) && r.from !== r.to;
    out.push({
      id: isId(r.id) ? r.id : uid(), name,
      days: [...new Set(arr(r.days).filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort(),
      from: timed ? r.from : '', to: timed ? r.to : '', back: r.back === true, once: r.once === true,
    });
    if (out.length >= LIMITS.items) break;
  }
  return out;
}

const marks = (r) => ({
  on: Object.fromEntries(Object.entries(r.on || {}).filter(([k, v]) => k.length <= 120 && v).slice(0, 400).map(([k]) => [k, 1])),
  extra: arr(r.extra).map(cleanName).filter(Boolean).slice(0, 40),
});

/** Dışarıdan gelen her şey (yedek, bağlantı, depolama) buradan geçer; tanınmayan alanlar atılır. */
export function sanitize(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.places) || !Array.isArray(raw.always)) throw new Error('format');
  const ids = new Set(), places = [];
  for (const p of raw.places) {
    const name = cleanName(p?.name);
    if (!name) continue;
    let id = isId(p.id) ? p.id : uid();
    if (ids.has(id)) id = uid();
    ids.add(id);
    const ok = fin(p.lat) && fin(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;
    places.push({
      id, name, kind: KINDS.includes(p.kind) ? p.kind : 'diger',
      lat: ok ? p.lat : null, lng: ok ? p.lng : null,
      r: fin(p.r) ? Math.min(LIMITS.radiusMax, Math.max(LIMITS.radiusMin, Math.round(p.r))) : 150,
      bring: cleanItems(p.bring), leave: cleanItems(p.leave),
    });
    if (places.length >= LIMITS.places) break;
  }
  const known = (x) => ids.has(x);
  const run = raw.run && fin(raw.run.at) ? {
    from: known(raw.run.from) ? raw.run.from : null, to: arr(raw.run.to).filter(known), at: raw.run.at,
    ...marks(raw.run),
  } : null;
  const prepTo = arr(raw.prep?.to).filter(known);
  const prep = raw.prep && fin(raw.prep.at) && /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(raw.prep.day) && prepTo.length ? {
    from: known(raw.prep.from) ? raw.prep.from : null, to: prepTo, day: raw.prep.day, at: raw.prep.at, ...marks(raw.prep),
  } : null;
  const trip = raw.trip && fin(raw.trip.at) ? {
    at: raw.trip.at, stops: arr(raw.trip.stops).filter(known), untracked: raw.trip.untracked === true,
    items: arr(raw.trip.items).map((x) => ({ name: cleanName(x?.name) })).filter((x) => x.name).slice(0, LIMITS.items),
  } : null;
  return {
    v: 1, id: isId(raw.id) ? raw.id : uid(),
    lang: ['tr', 'en'].includes(raw.lang) ? raw.lang : '', theme: ['auto', 'light', 'dark'].includes(raw.theme) ? raw.theme : 'auto',
    loc: raw.loc === true, ready: raw.ready === true || places.length > 0,
    always: cleanItems(raw.always), places, run, prep, trip,
    history: arr(raw.history).filter((h) => h && fin(h.ts)).map((h) => {
      const m = arr(h.m).filter((k) => typeof k === 'string' && k && k.length <= 120).slice(0, LIMITS.items);
      return { f: known(h.f) ? h.f : null, t: arr(h.t).filter(known), ts: h.ts, ...(m.length ? { m } : {}) };
    }).slice(-LIMITS.history),
  };
}

export function exportBackup(st, now = Date.now()) {
  const { run, prep, ...data } = st;
  return JSON.stringify({ app: 'cikarken', v: 1, at: new Date(now).toISOString(), data }, null, 2);
}
export function parseBackup(text) {
  let raw;
  try { raw = JSON.parse(text); } catch { throw new Error('json'); }
  if (raw?.app !== 'cikarken') throw new Error('format');
  if (!(raw.v <= 1)) throw new Error('newer');
  return sanitize(raw.data);
}
export const countItems = (st) => st.always.length + st.places.reduce((n, p) => n + p.bring.length + p.leave.length, 0);

// ---------- Bağlantı (Kestirmeler) ----------
const b64 = (bytes) => btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

const packItem = (i) => (hasRule(i) || i.back || i.once ? [i.name, i.back ? 1 : 0, i.days.join(''), i.from, i.to] : i.name);
const unpackItem = (x) => (typeof x === 'string' ? { name: x } : { name: x?.[0], back: x?.[1] === 1, days: String(x?.[2] ?? '').split('').filter(Boolean).map(Number), from: x?.[3], to: x?.[4] });

/** Listelerin kopyası. Koordinat ve geçmiş bilerek yazılmaz. */
export function encodeLink(st, now = Date.now()) {
  const o = { i: st.id, t: now, l: st.lang, a: st.always.filter((i) => !i.once).map(packItem), p: st.places.map((p) => [p.id, p.name, p.kind, p.bring.filter((i) => !i.once).map(packItem), p.leave.filter((i) => !i.once).map(packItem)]) };
  return b64(new TextEncoder().encode(JSON.stringify(o)));
}
export function decodeLink(s) {
  try {
    const o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(unb64(s)));
    const st = sanitize({ id: o.i, lang: o.l, always: arr(o.a).map(unpackItem), places: arr(o.p).map((p) => ({ id: p[0], name: p[1], kind: p[2], bring: arr(p[3]).map(unpackItem), leave: arr(p[4]).map(unpackItem) })) });
    return { state: st, t: fin(o.t) ? o.t : 0 };
  } catch { return null; }
}
export function buildLink(base, st, fromId, toId, now) {
  const u = new URL(base);
  u.search = ''; u.hash = '';
  const ref = (id) => { const p = placeById(st, id), s = p && slug(p.name); return s && findPlace(st, s)?.id === id ? s : id; };
  if (fromId) u.searchParams.set('cikis', ref(fromId));
  if (toId) u.searchParams.set('git', ref(toId));
  u.hash = 'l=' + encodeLink(st, now);
  return u.href;
}
/** ?cikis=ev -> yer. Sırayla kimlik, ad, tür denenir. */
export function findPlace(st, ref) {
  if (!ref) return null;
  const s = slug(ref);
  return placeById(st, ref) || st.places.find((p) => slug(p.name) === s) || st.places.find((p) => p.kind === s) || null;
}
/**
 * Hangi veriyle açılmalı? iPhone'da Safari ile ana ekrandaki uygulamanın depoları ayrı.
 * Aynı kurulumun verisi varsa o (her zaman en güncel), yoksa bağlantının taşıdığı kopya kullanılır.
 */
export function chooseSource(local, payload, saved) {
  if (!payload || (local?.ready && local.id === payload.state.id)) return { mode: 'local' };
  if (saved && saved.state.id === payload.state.id && saved.t >= payload.t) return { mode: 'link', state: saved.state, t: saved.t };
  // Listeler yenilendi: taşınan eşya ve alışkanlık bilgisi korunur.
  const keep = saved && saved.state.id === payload.state.id ? { run: saved.state.run, trip: saved.state.trip, history: saved.state.history } : {};
  return { mode: 'link', state: sanitize({ ...payload.state, ...keep }), t: payload.t };
}

/** Kestirmeler bildirimi için düz metin. rule(it) gün kuralını yazıya çevirir. */
export function notifyText(st, fromId, toId, { rule, labels }) {
  const show = (l) => l.filter((i) => !i.once).map((i) => (hasRule(i) ? `${i.name} (${rule(i)})` : i.name));
  const from = placeById(st, fromId), lines = [];
  const seen = new Set();
  const line = (label, list) => {
    const out = show(list).filter((n) => !seen.has(norm(n)) && seen.add(norm(n)));
    if (out.length) lines.push(`${label}: ${out.join(', ')}`);
  };
  if (from) {
    if (from.kind !== 'ev') line(labels.back, from.bring.filter((i) => i.back));
    line(labels.leave, from.leave);
  }
  line(labels.always, st.always);
  for (const p of st.places) if (p.id !== fromId && (!toId || p.id === toId)) line(p.name, p.bring);
  return lines.join('\n');
}
