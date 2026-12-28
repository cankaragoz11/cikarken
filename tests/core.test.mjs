import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../js/core.js';
import { iconFor, USED } from '../js/icons.js';
import { readFileSync } from 'node:fs';

const at = (s) => new Date(s).getTime(); // yerel saat
// 2026-12-28 pazartesi, 2026-12-29 salı
const MON = at('2026-12-28T08:00'), TUE = at('2026-12-29T08:00');
const HOME = { lat: 41.0082, lng: 28.9784 };
const north = (p, m) => ({ lat: p.lat + m / 111195, lng: p.lng });

function sample() {
  const st = C.emptyState();
  const ev = C.makePlace('Ev', 'ev', { ...HOME, leave: [C.makeItem('Ocağı kapat')] });
  const okul = C.makePlace('Okul', 'okul', { ...north(HOME, 2000), bring: [C.makeItem('Çanta', { back: true }), C.makeItem('Beden eşyası', { days: [2], back: true })] });
  const ant = C.makePlace('Antrenman', 'antrenman', { ...north(HOME, 5000), bring: [C.makeItem('Ayakkabı', { back: true }), C.makeItem('Su'), C.makeItem('Havlu', { back: true })] });
  st.always = [C.makeItem('Telefon'), C.makeItem('Anahtar'), C.makeItem('Cüzdan')];
  st.places = [ev, okul, ant]; st.ready = true;
  return { st, ev, okul, ant };
}
const names = (r) => r.items.map((i) => i.name);
const tick = (st, ...n) => { const run = { ...st.run, on: { ...st.run.on } }; for (const x of n) run.on[C.norm(x)] = 1; return { ...st, run }; };
const tickAll = (st) => tick(st, ...names(C.buildRun(st, st.run)));
const go = (st, from, to, t) => ({ ...st, run: C.startRun(from, to, t) });

test('norm ve slug Türkçe harfleri doğru sadeleştirir', () => {
  assert.equal(C.norm('  ŞARJ   Aleti '), 'sarj aleti');
  assert.equal(C.norm('IŞIK'), C.norm('ışık'));
  assert.equal(C.norm('İLAÇ'), 'ilac');
  assert.equal(C.slug('Spor Salonu (Çarşı)'), 'spor-salonu-carsi');
});

test('konum: yarıçap içi eşleşir, dışı eşleşmez', () => {
  const { st, ev } = sample();
  assert.equal(C.matchPlace({ ...north(HOME, 100), acc: 10 }, st.places), ev);
  assert.equal(C.matchPlace({ ...north(HOME, 159), acc: 10 }, st.places), ev);
  assert.equal(C.matchPlace({ ...north(HOME, 200), acc: 10 }, st.places), null);
});
test('konum: ölçüm hatası en çok 200 m tolerans verir, kaba ölçüm yok sayılır', () => {
  const { st, ev } = sample();
  assert.equal(C.matchPlace({ ...north(HOME, 300), acc: 400 }, st.places), ev);
  assert.equal(C.matchPlace({ ...north(HOME, 400), acc: 400 }, st.places), null);
  assert.equal(C.matchPlace({ ...HOME, acc: 900 }, st.places), null);
  assert.equal(C.matchPlace({ ...HOME, acc: NaN }, st.places), null);
});
test('konum: iki yer iç içeyse merkezi yakın olan seçilir', () => {
  const a = C.makePlace('Kampüs', 'okul', { ...HOME, r: 600 }), b = C.makePlace('Salon', 'salon', { ...north(HOME, 300), r: 100 });
  assert.equal(C.matchPlace({ ...north(HOME, 280), acc: 5 }, [a, b]).name, 'Salon');
  assert.equal(C.matchPlace({ ...north(HOME, 50), acc: 5 }, [a, b]).name, 'Kampüs');
});
test('mesafe bilinen değerle uyuşur (İstanbul-Ankara ~350 km)', () => {
  const d = C.distance({ lat: 41.0082, lng: 28.9784 }, { lat: 39.9334, lng: 32.8597 });
  assert.ok(d > 345e3 && d < 355e3, String(d));
});

test('neredeyiz: elle seçim > konum > taşıma > ev', () => {
  const { st, ev, okul, ant } = sample();
  const g = (o) => C.guessFrom({ places: st.places, now: MON, ...o });
  assert.deepEqual([g({}).place, g({}).why], [ev, 'home']);
  assert.equal(g({ pos: { ...north(HOME, 2000), acc: 20 } }).place, okul);
  assert.equal(g({ pos: { ...HOME, acc: 20 }, manual: ant.id }).place, ant);
  assert.equal(g({ trip: { at: MON - 3600e3, stops: [ant.id], items: [] } }).place, ant);
  assert.equal(g({ trip: { at: MON - 20 * 3600e3, stops: [ant.id], items: [] } }).place, ev);
});
test('neredeyiz: konum hiçbir yere uymuyorsa ev diye uydurmaz', () => {
  const { st, okul } = sample();
  const pos = { ...north(HOME, 9000), acc: 20 };
  assert.deepEqual(C.guessFrom({ places: st.places, now: MON, pos }), { place: null, why: 'outside' });
  // Son gidilen yerin konumu kayıtlı değilse oradayız varsayımı hâlâ geçerli
  okul.lat = okul.lng = null;
  assert.equal(C.guessFrom({ places: st.places, now: MON, pos, trip: { at: MON - 1000, stops: [okul.id], items: [] } }).place, okul);
});

test('koordinat metni: düz, virgüllü ondalık, Google bağlantısı', () => {
  assert.deepEqual(C.parseCoords('41.0082, 28.9784'), { lat: 41.0082, lng: 28.9784 });
  assert.deepEqual(C.parseCoords('41,0082 28,9784'), { lat: 41.0082, lng: 28.9784 });
  assert.deepEqual(C.parseCoords('https://maps.google.com/?q=41.01%2C29.02'), { lat: 41.01, lng: 29.02 });
  assert.deepEqual(C.parseCoords('https://www.google.com/maps/place/X/@41.1,29.1,17z/data=!3d41.2!4d29.3'), { lat: 41.2, lng: 29.3 });
  assert.deepEqual(C.parseCoords('-33.86, 151.21'), { lat: -33.86, lng: 151.21 });
  assert.equal(C.parseCoords('merhaba'), null);
  assert.equal(C.parseCoords('95.1, 20.2'), null);
  assert.equal(C.parseCoords('%E0%A4%A'), null);
});

test('gün kuralı: salı eşyası yalnız salı', () => {
  const it = C.makeItem('Beden', { days: [2] });
  assert.equal(C.isActive(it, new Date(MON)), false);
  assert.equal(C.isActive(it, new Date(TUE)), true);
  assert.equal(C.isActive(C.makeItem('x'), new Date(MON)), true);
});
test('saat kuralı: başlangıç dahil, bitiş hariç; gece yarısını aşan aralık', () => {
  const it = C.makeItem('Şemsiye', { from: '07:00', to: '09:00' });
  assert.equal(C.isActive(it, new Date(at('2026-12-28T07:00'))), true);
  assert.equal(C.isActive(it, new Date(at('2026-12-28T09:00'))), false);
  const n = C.makeItem('Fener', { days: [2], from: '22:00', to: '02:00' });
  assert.equal(C.isActive(n, new Date(at('2026-12-29T23:00'))), true);
  assert.equal(C.isActive(n, new Date(at('2026-12-30T01:00'))), true, 'çarşamba 01:00 salı gecesidir');
  assert.equal(C.isActive(n, new Date(at('2026-12-29T01:00'))), false, 'salı 01:00 pazartesi gecesidir');
  assert.equal(C.isActive(n, new Date(at('2026-12-29T12:00'))), false);
});

test('çıkış listesi: ev -> antrenman, bölümler ve sıra', () => {
  const { st, ev, ant } = sample();
  const r = C.buildRun(st, C.startRun(ev.id, [ant.id], MON));
  assert.deepEqual(r.sections.map((s) => s.key), ['leave', 'stop', 'always']);
  assert.deepEqual(names(r), ['Ocağı kapat', 'Ayakkabı', 'Su', 'Havlu', 'Telefon', 'Anahtar', 'Cüzdan']);
});
test('çıkış listesi: bugün olmayan madde gizlenir ama bildirilir', () => {
  const { st, ev, okul } = sample();
  const mon = C.buildRun(st, C.startRun(ev.id, [okul.id], MON)), tue = C.buildRun(st, C.startRun(ev.id, [okul.id], TUE));
  assert.ok(!names(mon).includes('Beden eşyası'));
  assert.deepEqual(mon.hidden.map((h) => h.name), ['Beden eşyası']);
  assert.ok(names(tue).includes('Beden eşyası'));
});
test('aynı adlı madde bir kez görünür, geri alma bilgisi kaybolmaz', () => {
  const { st, ev, okul, ant } = sample();
  okul.bring.push(C.makeItem('SU'));
  ant.bring[1].back = true;
  const r = C.buildRun(st, C.startRun(ev.id, [okul.id, ant.id], MON));
  const su = r.items.filter((i) => i.key === 'su');
  assert.equal(su.length, 1); assert.equal(su[0].carry, true);
});

test('dönüş: yalnız götürülenler geri istenir', () => {
  let { st, ev, ant } = sample();
  st = tick(go(st, ev.id, [ant.id], MON), 'Ayakkabı', 'Su', 'Telefon'); // havlu alınmadı
  st = C.finishRun(st, MON + 1000);
  assert.equal(st.run, null);
  const r = C.buildRun(st, C.startRun(ant.id, [ev.id], MON + 2 * 3600e3));
  assert.deepEqual(r.sections[0].items.map((i) => i.name), ['Ayakkabı']);
  assert.equal(r.sections[0].key, 'back');
});
test('dönüş: hiç işaretlemeden çıkıldıysa ya da çıkış kaydı yoksa listenin tamamı hatırlatılır', () => {
  let { st, ev, ant } = sample();
  const fresh = C.buildRun(st, C.startRun(ant.id, [ev.id], MON));
  assert.deepEqual(fresh.sections[0].items.map((i) => i.name), ['Ayakkabı', 'Havlu']);
  st = C.finishRun(go(st, ev.id, [ant.id], MON), MON);
  assert.deepEqual(C.buildRun(st, C.startRun(ant.id, [ev.id], MON + 3600e3)).sections[0].items.map((i) => i.name), ['Ayakkabı', 'Havlu']);
});
test('iki durak: okul çantası antrenmandan çıkarken de hatırlatılır, eve varınca unutulur', () => {
  let { st, ev, okul, ant } = sample();
  st = C.finishRun(tickAll(go(st, ev.id, [okul.id, ant.id], MON)), MON);
  assert.equal(C.guessFrom({ places: st.places, trip: st.trip, now: MON + 1e6 }).place.id, okul.id);
  assert.equal(C.rankDestinations(st, okul.id, MON + 1e6)[0].id, ant.id, 'sıradaki durak önerilir');
  st = C.finishRun(tickAll(go(st, okul.id, [ant.id], MON + 8 * 3600e3)), MON + 8 * 3600e3);
  const r = C.buildRun(st, C.startRun(ant.id, [ev.id], MON + 10 * 3600e3));
  assert.ok(r.sections[0].items.some((i) => i.name === 'Çanta') && r.sections[0].items.some((i) => i.name === 'Ayakkabı'));
  st = C.finishRun(tickAll(go(st, ant.id, [ev.id], MON + 10 * 3600e3)), MON + 10 * 3600e3);
  assert.equal(st.trip, null);
});

test('sıfırlama: yeni çıkışta hiçbir işaret kalmaz', () => {
  let { st, ev, ant } = sample();
  st = C.finishRun(tickAll(go(st, ev.id, [ant.id], MON)), MON);
  st = go(st, ev.id, [ant.id], TUE);
  assert.equal(C.missing(st, st.run).length, 7);
});
test('sıfırlama: yarım çıkış 3 saat yaşar, başka yerdeysen biter', () => {
  const { ev, ant } = sample();
  const run = C.startRun(ev.id, [ant.id], MON);
  assert.equal(C.isRunLive(run, MON + 2.9 * 3600e3), true);
  assert.equal(C.isRunLive(run, MON + 3.1 * 3600e3), false);
  assert.equal(C.isRunLive(run, MON + 60e3, ev), true);
  assert.equal(C.isRunLive(run, MON + 60e3, ant), false);
  assert.equal(C.isRunLive(run, MON - 3600e3), false, 'saat geri alındıysa');
  assert.equal(C.isRunLive(null, MON), false);
});
test('bir seferlik madde alınınca silinir, alınmazsa kalır', () => {
  let { st, ev, okul } = sample();
  okul.bring.push(C.makeItem('Kütüphane kitabı', { once: true }), C.makeItem('İzin kağıdı', { once: true }));
  st = C.finishRun(tick(go(st, ev.id, [okul.id], MON), 'Kütüphane kitabı'), MON);
  const left = C.placeById(st, okul.id).bring.map((i) => i.name);
  assert.ok(!left.includes('Kütüphane kitabı') && left.includes('İzin kağıdı'));
});

test('öneri sırası: aynı gün ve saatte gidilen yer öne geçer; dışarıdayken ev', () => {
  const { st, ev, okul, ant } = sample();
  assert.deepEqual(C.rankDestinations(st, ev.id, MON).map((p) => p.name), ['Okul', 'Antrenman']);
  st.history = [{ f: ev.id, t: [ant.id], ts: at('2026-12-22T18:00') }, { f: ev.id, t: [okul.id], ts: at('2026-12-22T08:00') }];
  assert.equal(C.rankDestinations(st, ev.id, at('2026-12-29T18:10'))[0].name, 'Antrenman');
  assert.equal(C.rankDestinations(st, ev.id, TUE)[0].name, 'Okul');
  assert.equal(C.rankDestinations(st, ant.id, MON)[0].name, 'Ev');
});

test('yedek: dışa aktar -> içe aktar aynı listeyi verir', () => {
  const { st, ev, ant } = sample();
  st.run = C.startRun(ev.id, [ant.id], MON);
  const back = C.parseBackup(C.exportBackup(st, MON));
  assert.deepEqual({ ...back, run: null }, { ...st, run: null });
  assert.equal(back.run, null, 'yarım çıkış yedeğe girmez');
});
test('yedek: bozuk, yabancı ve yeni sürüm dosyalar reddedilir', () => {
  assert.throws(() => C.parseBackup('{oops'), /json/);
  assert.throws(() => C.parseBackup('{"a":1}'), /format/);
  assert.throws(() => C.parseBackup('null'), /format/);
  assert.throws(() => C.parseBackup('{"app":"cikarken","v":9,"data":{}}'), /newer/);
  assert.throws(() => C.parseBackup('{"app":"cikarken","v":1,"data":{}}'), /format/);
});
test('temizleme: kötü değerler ayıklanır, sınırlar uygulanır', () => {
  const s = C.sanitize({
    always: [{ name: 'A' }, { name: 'a' }, { name: '' }, null, { name: 'x'.repeat(500) }, { name: 'Saat', from: '25:00', to: '09:00', days: [2, 2, 9, 'x'] }],
    places: [{ id: 'a"b<', name: 'Ev\u202e', kind: '__proto__', lat: 999, lng: 1, r: 1e9 }, { id: 'p', name: 'B', lat: 1, lng: 2 }, { id: 'p', name: 'C' }, { name: ' ' }],
    run: { at: 1, from: 'yok', to: ['p', 'yok'], on: { a: 1 } }, theme: 'neon', lang: 'xx',
  });
  assert.deepEqual(s.always.map((i) => i.name.length), [1, 60, 4]);
  assert.deepEqual(s.always[2].days, [2]); assert.equal(s.always[2].from, '');
  assert.deepEqual(s.places.map((p) => [p.name, p.kind, p.lat, p.r]), [['Ev', 'diger', null, 1000], ['B', 'diger', 1, 150], ['C', 'diger', null, 150]]);
  assert.equal(new Set(s.places.map((p) => p.id)).size, 3);
  assert.deepEqual([s.run.from, s.run.to, s.theme, s.lang], [null, ['p'], 'auto', '']);
});

test('bağlantı: listeler gidip gelir, koordinat ve geçmiş sızmaz', () => {
  const { st, ev, okul } = sample();
  st.history = [{ f: ev.id, t: [okul.id], ts: MON }];
  const url = new URL(C.buildLink('https://ornek.app/cikarken/?x=1#y', st, ev.id, okul.id, MON));
  assert.equal(url.search, '?cikis=ev&git=okul');
  const raw = Buffer.from(url.hash.slice(3), 'base64url').toString();
  assert.ok(!raw.includes('41.0') && !raw.includes('28.9'));
  const got = C.decodeLink(url.hash.slice(3));
  assert.equal(got.t, MON); assert.equal(got.state.id, st.id);
  assert.deepEqual(got.state.places.map((p) => [p.id, p.name, p.lat, p.bring.map((i) => [i.name, i.back, i.days])]), st.places.map((p) => [p.id, p.name, null, p.bring.map((i) => [i.name, i.back, i.days])]));
  assert.equal(C.findPlace(got.state, 'ev').id, ev.id);
  assert.equal(C.decodeLink('bozuk!!'), null); assert.equal(C.decodeLink(''), null);
});
test('bağlantı: aynı adlı iki yer karışmaz', () => {
  const { st } = sample();
  const b = C.makePlace('Okul', 'okul'); st.places.push(b);
  assert.equal(new URL(C.buildLink('https://a.b/', st, b.id)).searchParams.get('cikis'), b.id);
  assert.equal(C.findPlace(st, 'yok'), null); assert.equal(C.findPlace(st, 'antrenman').kind, 'antrenman');
});
test('açılış kaynağı: kendi verisi > yeni bağlantı > eski kopya', () => {
  const { st, ev, ant } = sample();
  const p = C.decodeLink(C.encodeLink(st, 100));
  assert.equal(C.chooseSource(st, null).mode, 'local');
  assert.equal(C.chooseSource(st, p).mode, 'local');
  assert.equal(C.chooseSource(C.emptyState(), p).mode, 'link');
  const saved = { state: C.sanitize({ ...p.state, trip: { at: MON, stops: [ant.id], items: [{ name: 'Havlu' }] } }), t: 100 };
  assert.equal(C.chooseSource(C.emptyState(), p, saved).state, saved.state);
  st.always.push(C.makeItem('Şemsiye'));
  const newer = C.chooseSource(C.emptyState(), C.decodeLink(C.encodeLink(st, 200)), saved);
  assert.ok(newer.state.always.some((i) => i.name === 'Şemsiye'));
  assert.equal(newer.state.trip.items[0].name, 'Havlu');
  assert.ok(ev);
});

test('simgeler: adından doğru simge, hepsi sprite içinde', () => {
  const want = { 'Ev anahtarı': 'key', Telefon: 'device-mobile', 'Şarj aleti': 'plug-charging', 'Ocağı kapat': 'oven', 'Işığı kapat': 'lightbulb', 'Pencereyi kapat': 'squares-four', Su: 'drop', 'Spor ayakkabısı': 'sneaker', 'Beden eşyası': 't-shirt', 'Alışveriş listesi': 'note-pencil', 'Banka kartı': 'credit-card', 'Öğrenci kartı': 'identification-card', 'Student card': 'identification-card', Water: 'drop', Keys: 'key', Supermen: 'tag', 'Kapıyı kilitle': 'lock-key' };
  for (const [k, v] of Object.entries(want)) assert.equal(iconFor(k), v, k);
  const svg = readFileSync(new URL('../assets/icons.svg', import.meta.url), 'utf8');
  for (const n of USED) assert.ok(svg.includes(`id="${n}"`), n);
});

test('geçen sefer işaretsiz kalan: aynı yolda görünür, işaretlenince kalkar, liste hiç kullanılmadıysa yazılmaz', () => {
  let { st, ev, okul, ant } = sample();
  const missed = (s, to, now) => C.buildRun(s, C.startRun(ev.id, [to], now)).items.filter((i) => i.missed).map((i) => i.name);
  const leave = (s, to, now, on) => C.finishRun({ ...s, run: { ...C.startRun(ev.id, [to], now), on } }, now);
  const all = Object.fromEntries(C.buildRun(st, C.startRun(ev.id, [ant.id], MON)).items.map((i) => [i.key, 1]));
  const { havlu, ...noTowel } = all;
  assert.equal(havlu, 1);
  st = leave(st, ant.id, MON, noTowel);
  assert.deepEqual(missed(st, ant.id, TUE), ['Havlu']);
  assert.deepEqual(missed(st, okul.id, TUE), [], 'başka yolda çıkmaz');
  assert.deepEqual(missed(C.sanitize(JSON.parse(JSON.stringify(st))), ant.id, TUE), ['Havlu'], 'kayıttan geri gelir');
  assert.deepEqual(missed(leave(st, ant.id, TUE, all), ant.id, TUE + 1000), []);
  assert.deepEqual(missed(leave(st, ant.id, TUE, {}), ant.id, TUE + 1000), []);
  assert.deepEqual(missed(leave(st, ant.id, TUE, { su: 1, telefon: 1 }), ant.id, TUE + 1000), [], 'yarıdan azı işaretliyse yazılmaz');
});
test('geçmişteki bozuk "m" alanı zararsız', () => {
  const { st, ev, ant } = sample();
  const s = C.sanitize({ ...st, history: [{ f: ev.id, t: [ant.id], ts: MON, m: [1, null, 'su', 'x'.repeat(200)] }, { f: ev.id, t: [ant.id], ts: MON, m: 'su' }] });
  assert.deepEqual(s.history.map((h) => h.m), [['su'], undefined]);
});
test('aklıma geldi: bir seferlik eklenir, başta çıkar, alınınca silinir, alınmazsa kalır', () => {
  const { st, ev, okul } = sample();
  const r = C.quickAdd(st, '  Dilekçe ', okul.id);
  assert.equal(C.placeById(r.st, okul.id).bring[0].name, 'Dilekçe');
  const run = C.startRun(ev.id, [okul.id], MON), has = (s) => C.placeById(s, okul.id).bring.some((i) => i.name === 'Dilekçe');
  assert.equal(has(C.finishRun({ ...r.st, run: { ...run, on: { dilekce: 1 } } }, MON)), false);
  assert.equal(has(C.finishRun({ ...r.st, run: { ...run, on: { telefon: 1 } } }, MON)), true);
  const any = C.quickAdd(st, 'Şemsiye', null);
  assert.ok(C.buildRun(any.st, C.startRun(ev.id, [], MON)).items.some((i) => i.name === 'Şemsiye'));
  assert.equal(C.quickAdd(st, ' ', okul.id).err, 'name');
  assert.equal(C.quickAdd(st, 'x', 'yok').err, 'name');
  assert.deepEqual([C.quickAdd(st, 'ÇANTA', okul.id).err, C.quickAdd(st, 'çanta', okul.id).rule], ['already', null]);
  assert.equal(C.quickAdd(st, 'beden eşyası', okul.id).rule.name, 'Beden eşyası');
});

test('önceden hazırlık: yalnız götürülecekler ve o günün kuralı; o gün işaretli başlar, çıkınca biter', () => {
  const { st, ev, okul, ant } = sample();
  const eve = at('2026-12-28T21:00');
  okul.bring.push(C.makeItem('Kahvaltılık', { from: '07:00', to: '09:00' }));
  st.prep = { ...C.startPrep(st, okul.id, C.dayKey(eve, 1), eve), on: { canta: 1 }, extra: ['Dilekçe'] };
  assert.equal(st.prep.day, '2026-12-29');
  assert.deepEqual(C.buildRun(st, st.prep).items.map((i) => i.name), ['Çanta', 'Beden eşyası', 'Kahvaltılık', 'Dilekçe']);
  const s = C.sanitize(JSON.parse(JSON.stringify(st)));
  assert.deepEqual(s.prep, st.prep);
  assert.deepEqual(C.beginRun(s, ev.id, [okul.id], eve).on, {}, 'akşam başka bir çıkışta kullanılmaz');
  assert.deepEqual(C.beginRun(s, ev.id, [ant.id], TUE).on, {});
  const run = C.beginRun(s, ev.id, [okul.id], TUE);
  assert.deepEqual([run.on, run.extra], [{ canta: 1 }, ['Dilekçe']]);
  assert.equal(C.rankDestinations(s, ev.id, TUE)[0].id, okul.id);
  assert.equal(C.finishRun({ ...s, run: C.startRun(ev.id, [ant.id], TUE) }, TUE).prep, s.prep, 'başka yere gidince durur');
  assert.equal(C.finishRun({ ...s, run }, TUE).prep, null);
  assert.equal(C.livePrep(s, at('2026-12-29T23:59')), s.prep);
  assert.equal(C.livePrep(s, at('2026-12-30T00:01')), null);
  assert.equal(C.livePrep({ ...s, places: s.places.filter((p) => p.id !== okul.id) }, TUE), null, 'yer silindiyse yok');
});
test('bozuk hazırlık kaydı atılır, gün hesabı ay ve yıl sonunu aşar', () => {
  const { st, okul } = sample();
  for (const prep of [{}, 'x', { at: 1, to: [okul.id], day: '2026-13-01' }, { at: 1, to: ['yok'], day: '2026-12-29' }, { at: 1, to: okul.id, day: '2026-12-29' }]) assert.equal(C.sanitize({ ...st, prep }).prep, null);
  assert.equal(C.dayKey(at('2026-12-31T23:30'), 1), '2027-01-01');
});
test('hiç alınmayan: art arda 3 çıkışta önerilir, 4te susar, kurallı ve bir seferlik sayılmaz', () => {
  const { st, ev, ant } = sample();
  const h = (n, m = ['havlu', 'su']) => Array.from({ length: n }, (_, i) => ({ f: ev.id, t: [ant.id], ts: MON + i, m }));
  const names = (history) => C.neverTaken({ ...st, history }, ev.id, ant.id).map((i) => i.name);
  assert.deepEqual(names(h(2)), []);
  assert.deepEqual(names(h(3)), ['Su', 'Havlu']);
  assert.deepEqual(names(h(4)), []);
  assert.deepEqual(names([...h(3), ...h(1, ['su'])]), []);
  ant.bring[1].days = [1]; ant.bring[2].once = true;
  assert.deepEqual(names(h(3)), []);
  assert.deepEqual(C.neverTaken(st, ev.id, undefined), []);
});
