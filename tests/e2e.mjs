// Gerçek tarayıcıda (Chromium, telefon boyutu, sahte konum) uçtan uca deneme: npm run e2e
import { chromium } from 'playwright-core';
import { mkdirSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { serve } from '../tools/serve.mjs';

// Parça parça koşmak için: node tests/e2e.mjs 1/3
const [part, parts] = (process.argv[2] || '1/1').split('/').map(Number);
let stepNo = 0;
const PORT = 4178 + part, BASE = `http://localhost:${PORT}/`, OUT = 'docs/ekran';
mkdirSync(OUT, { recursive: true });
const srv = await serve(PORT);
const browser = await chromium.launch();
const results = [];
const HOME = { latitude: 41.0082, longitude: 28.9784, accuracy: 15 };
const at = (m) => ({ ...HOME, latitude: HOME.latitude + m / 111195 });

async function open({ w = 390, h = 844, dark = false, lang = 'tr-TR', geo = HOME, grant = true, state, url = '', ua, block = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: lang, timezoneId: 'Europe/Istanbul',
    colorScheme: dark ? 'dark' : 'light', geolocation: geo, permissions: [...(grant ? ['geolocation'] : []), 'clipboard-read', 'clipboard-write'], userAgent: ua, serviceWorkers: block ? 'block' : 'allow', acceptDownloads: true,
  });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  // Testler OSM sunucusuna gerçek istek atmasın: kutucuklar taklit edilir
  await ctx.route('https://tile.openstreetmap.org/**', (r) => r.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"><path fill="#e8e4d8" d="M0 0h256v256H0z"/><path stroke="#fff" stroke-width="14" d="M0 90h256M120 0v256"/></svg>' }));
  if (state) await ctx.addInitScript((s) => { if (!localStorage.getItem('cikarken')) localStorage.setItem('cikarken', s); }, JSON.stringify(state));
  await page.goto(BASE + url);
  await page.waitForSelector('#app main');
  await page.evaluate(() => document.fonts.ready);
  return { ctx, page, errors, st: () => page.evaluate(() => JSON.parse(localStorage.getItem('cikarken'))), shot: async (n, full = false) => { await page.waitForTimeout(350); await page.screenshot({ path: `${OUT}/${n}.png`, fullPage: full }); } };
}
/** Taşma, küçük dokunma alanı, adsız düğme ve 4.5:1 altı yazı karşıtlığı denetimi */
async function audit(page, where) {
  const bad = await page.evaluate(() => {
    const out = [], root = document.querySelector('dialog[open]') || document.body;
    if (document.documentElement.scrollWidth > innerWidth + 1) out.push(`yatay taşma ${document.documentElement.scrollWidth}`);
    for (const el of root.querySelectorAll('button,a,input:not(.vh)')) {
      const r = el.getBoundingClientRect(); if (!r.width || el.closest('.leaflet-control-attribution')) continue;
      if (r.height < 43 && el.type !== 'checkbox') out.push(`küçük ${r.width | 0}x${r.height | 0} ${el.className} ${el.textContent.slice(0, 20)}`);
      if (r.right > innerWidth + 1 || r.left < -1) out.push(`dışarıda ${el.textContent.slice(0, 20)}`);
      if (el.tagName === 'BUTTON' && !(el.textContent.trim() || el.getAttribute('aria-label'))) out.push('adsız düğme');
      if (el.scrollWidth > el.clientWidth + 2 && el.tagName === 'BUTTON') out.push(`yazı sığmadı ${el.textContent.slice(0, 20)}`);
    }
    const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
    const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      const n = walk.currentNode, el = n.parentElement;
      if (!n.textContent.trim() || !el.getClientRects().length || el.closest('.vh,.leaflet-container,[aria-hidden=true],noscript,option')) continue;
      let b = el, bg; while (b) { const c = rgb(getComputedStyle(b).backgroundColor); if (c[3] > 250) { bg = c; break; } b = b.parentElement; }
      bg ||= rgb(getComputedStyle(document.documentElement).backgroundColor);
      const a = lum(rgb(getComputedStyle(el).color)), z = lum(bg), k = (Math.max(a, z) + 0.05) / (Math.min(a, z) + 0.05);
      if (k < 4.5) out.push(`karşıtlık ${k.toFixed(2)} "${n.textContent.trim().slice(0, 24)}"`);
    }
    return [...new Set(out)];
  });
  assert.deepEqual(bad, [], where);
}
async function step(name, fn) {
  if (stepNo++ % parts !== part - 1) return;
  try { await fn(); results.push(['GEÇTİ', name]); console.log('GEÇTİ ', name); } catch (e) { results.push(['KALDI', name, String(e.message).slice(0, 900)]); console.log('KALDI ', name, '\n   ', String(e.message).slice(0, 900)); }
}
const it = (name, o = {}) => ({ id: Math.random().toString(36).slice(2, 10), name, days: [], from: '', to: '', back: false, once: false, ...o });
const seed = (o = {}) => ({ v: 1, id: 'test1234', lang: 'tr', theme: 'auto', loc: true, ready: true, run: null, trip: null, history: [],
  always: ['Telefon', 'Anahtar', 'Cüzdan'].map((n) => it(n)),
  places: [
    { id: 'ev1', name: 'Ev', kind: 'ev', lat: HOME.latitude, lng: HOME.longitude, r: 150, bring: [], leave: [it('Ocağı kapat')] },
    { id: 'okul1', name: 'Okul', kind: 'okul', lat: at(2000).latitude, lng: HOME.longitude, r: 200, bring: [it('Çanta', { back: true }), it('Öğrenci kartı'), it('Beden eşyası', { days: [2], back: true })], leave: [] },
    { id: 'ant1', name: 'Antrenman', kind: 'antrenman', lat: at(5000).latitude, lng: HOME.longitude, r: 150, bring: [it('Spor ayakkabısı', { back: true }), it('Su', { back: true }), it('Havlu', { back: true })], leave: [] },
  ], ...o });
const names = (p) => p.locator('.item .name').allTextContents();
const errorsOk = (errors) => assert.deepEqual(errors, []);

try {
  await step('İlk açılış: yer seç, her zaman listesi, çıkış ekranı', async () => {
    const { ctx, page, errors, shot, st } = await open();
    await shot('01-ilk-acilis'); await audit(page, 'onboard');
    await page.getByRole('button', { name: 'Antrenman' }).tap();
    await page.getByRole('button', { name: 'Devam' }).tap();
    await shot('02-her-zaman'); await audit(page, 'always');
    await page.getByRole('button', { name: 'Başla' }).tap();
    await page.getByRole('heading', { name: 'Nereye?' }).waitFor();
    await shot('03-nereye-ilk'); await audit(page, 'home');
    const s = await st();
    assert.deepEqual(s.places.map((p) => p.name), ['Ev', 'Okul', 'Antrenman']); assert.equal(s.always.length, 3);
    await page.getByRole('button', { name: 'Buradayım, kaydet' }).tap();
    await page.getByText('Konumundan bulundu').waitFor();
    assert.ok(Math.abs((await st()).places[0].lat - HOME.latitude) < 1e-6);
    errorsOk(errors); await ctx.close();
  });
  await step('Konum: evdeyken ev, okuldayken okul, uzaktayken kayıtsız', async () => {
    for (const [geo, text] of [[HOME, 'Evdesin'], [at(2000), 'Okuldasın'], [at(9000), 'Kayıtlı bir yerde değilsin']]) {
      const { ctx, page, errors } = await open({ state: seed(), geo });
      await page.locator('.where b', { hasText: text }).waitFor({ timeout: 4000 });
      errorsOk(errors); await ctx.close();
    }
  });
  await step('Konum izni yok: uygulama tam çalışır, elle yer seçilir', async () => {
    const { ctx, page, errors } = await open({ state: seed(), grant: false });
    await page.getByText('Konum alınamadı, tahmin edildi').waitFor();
    await page.locator('.where').tap(); await audit(page, 'pick');
    await page.locator('dialog').getByRole('button', { name: 'Okul' }).tap();
    await page.locator('.where b', { hasText: 'Okuldasın' }).waitFor();
    errorsOk(errors); await ctx.close();
  });
  await step('Çıkış: dokunarak işaretle, hepsi bitince kendiliğinden yeşil levha', async () => {
    const { ctx, page, errors, shot, st } = await open({ state: seed() });
    await page.getByText('Konumundan bulundu').waitFor(); await page.waitForTimeout(350);
    await shot('04-nereye'); await audit(page, 'home');
    await page.locator('.dest', { hasText: 'Antrenman' }).tap();
    assert.deepEqual(await names(page), ['Ocağı kapat', 'Spor ayakkabısı', 'Su', 'Havlu', 'Telefon', 'Anahtar', 'Cüzdan']);
    for (const n of ['Ocağı kapat', 'Spor ayakkabısı', 'Su']) await page.getByRole('checkbox', { name: n }).tap();
    assert.equal(await page.locator('.count').textContent(), '4 kaldı');
    await shot('05-liste'); await audit(page, 'run');
    for (const n of ['Havlu', 'Telefon', 'Anahtar', 'Cüzdan']) await page.getByRole('checkbox', { name: n }).tap();
    await page.waitForTimeout(250); await page.screenshot({ path: `${OUT}/06-hepsi-tamam.png` }); await audit(page, 'allgo');
    await page.getByRole('heading', { name: 'Çıkabilirsin.' }).waitFor();
    await page.waitForTimeout(500); await shot('07-cikabilirsin'); await audit(page, 'done');
    const s = await st(); assert.equal(s.run, null); assert.deepEqual(s.trip.items.map((i) => i.name), ['Spor ayakkabısı', 'Su', 'Havlu']);
    await page.getByRole('button', { name: 'Listeye dön' }).tap();
    await page.waitForTimeout(1200);
    assert.equal(await page.locator('.item[aria-checked=true]').count(), 7, 'geri dönünce kendiliğinden kapanmaz');
    errorsOk(errors); await ctx.close();
  });
  await step('Kaydırarak işaretleme: gerçek dokunma olaylarıyla tek hareket', async () => {
    const { ctx, page, errors } = await open({ state: seed() });
    await page.getByText('Konumundan bulundu').waitFor(); await page.waitForTimeout(350);
    await page.locator('.dest', { hasText: 'Antrenman' }).tap();
    const wells = page.locator('.well'), a = await wells.first().boundingBox(), z = await wells.last().boundingBox();
    const cdp = await ctx.newCDPSession(page), x = a.x + a.width / 2, y0 = a.y + a.height / 2, y1 = Math.min(z.y + z.height / 2, 740);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
    for (let i = 1; i <= 6; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / 6 }] });
    await page.waitForFunction(() => document.querySelectorAll('.item[aria-checked=true]').length === 7, null, { timeout: 2000 });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.getByRole('heading', { name: 'Çıkabilirsin.' }).waitFor();
    errorsOk(errors); await ctx.close();
  });
  await step('Dönüş: antrenmandan çıkarken götürülenler listede; eksikle çıkınca uyarır', async () => {
    const { ctx, page, errors, shot } = await open({ state: seed({ trip: { at: Date.now() - 2 * 3600e3, stops: ['ant1'], items: [{ name: 'Spor ayakkabısı' }, { name: 'Havlu' }], untracked: false } }), geo: at(5000) });
    await page.locator('.where b', { hasText: 'Antrenmandasın' }).waitFor(); await page.waitForTimeout(350);
    assert.equal(await page.locator('.dest.first b').textContent(), 'Ev');
    await shot('08-donus'); await audit(page, 'home-return');
    await page.locator('.dest.first').tap();
    assert.deepEqual((await names(page)).slice(0, 2), ['Spor ayakkabısı', 'Havlu']);
    assert.equal(await page.locator('.items h2').first().textContent(), 'Geri al');
    for (const n of ['Spor ayakkabısı', 'Telefon', 'Anahtar', 'Cüzdan']) await page.getByRole('checkbox', { name: n }).tap();
    await page.getByRole('button', { name: '1 eksikle çık' }).tap();
    await page.getByRole('heading', { name: 'Bunlar kaldı' }).waitFor();
    await shot('09-eksik'); await audit(page, 'done-missing');
    errorsOk(errors); await ctx.close();
  });
  await step('Gün kuralı: beden eşyası salı var, pazartesi yok', async () => {
    for (const [iso, has] of [['2026-12-29T08:00:00+03:00', true], ['2026-12-28T08:00:00+03:00', false]]) {
      const { ctx, page } = await open({ state: seed({ loc: false }) });
      await page.clock.setFixedTime(new Date(iso)); await page.reload(); await page.waitForSelector('.dest');
      await page.locator('.dest', { hasText: 'Okul' }).tap(); await page.waitForSelector('.item');
      assert.equal((await names(page)).includes('Beden eşyası'), has, iso);
      if (!has) assert.ok((await page.locator('.hidden-note').textContent()).includes('Beden eşyası'));
      await ctx.close();
    }
  });
  await step('Sıfırlama: yarım liste yeniden açılınca sürer, 3 saat sonra ya da başka yerde sıfırlanır', async () => {
    const run = (min) => ({ from: 'ev1', to: ['ant1'], at: Date.now() - min * 60e3, on: { su: 1 }, extra: [] });
    let o = await open({ state: seed({ run: run(10) }) });
    assert.equal(await o.page.locator('.item[aria-checked=true]').count(), 1); await o.ctx.close();
    o = await open({ state: seed({ run: run(190) }) });
    await o.page.getByRole('heading', { name: 'Nereye?' }).waitFor(); await o.ctx.close();
    o = await open({ state: seed({ run: run(10) }), geo: at(5000) });
    await o.page.locator('.where b', { hasText: 'Antrenmandasın' }).waitFor(); assert.equal((await o.st()).run, null); await o.ctx.close();
  });
  await step('İkinci durak ve bu seferlik madde', async () => {
    const { ctx, page, errors, st } = await open({ state: seed() });
    await page.getByText('Konumundan bulundu').waitFor(); await page.waitForTimeout(350);
    await page.locator('.dest', { hasText: 'Okul' }).tap();
    await page.getByRole('button', { name: 'Sonra Antrenman' }).tap();
    assert.ok((await names(page)).includes('Havlu'));
    await page.getByRole('button', { name: 'Bir şey ekle' }).tap(); await audit(page, 'add');
    await page.locator('dialog input').fill('telefon'); await page.locator('dialog').getByRole('button', { name: 'Bu seferlik' }).tap();
    await page.locator('dialog #toast', { hasText: 'Bu zaten listede' }).waitFor();
    await page.locator('dialog input').fill('Kütüphane <b>kitabı</b>');
    await page.locator('dialog').getByRole('button', { name: 'Bu seferlik' }).tap();
    assert.ok((await names(page)).includes('Kütüphane <b>kitabı</b>'));
    assert.ok(!(await st()).places[1].bring.some((i) => i.name.includes('Kütüphane')));
    errorsOk(errors); await ctx.close();
  });
  await step('Aklıma geldi: bir seferlik ekle, geri al, kurallı maddeyi söyle', async () => {
    const { ctx, page, errors, shot, st } = await open({ state: seed() });
    await page.getByText('Konumundan bulundu').waitFor(); await page.waitForTimeout(350);
    const quick = page.getByRole('button', { name: 'Aklıma geldi' }), dlg = page.locator('dialog');
    await quick.tap(); await dlg.getByRole('button', { name: 'Okul' }).tap();
    await shot('26-aklima-geldi'); await audit(page, 'quick');
    await dlg.locator('input').fill('beden eşyası'); await dlg.getByRole('button', { name: 'Ekle', exact: true }).tap();
    await dlg.locator('#toast', { hasText: 'yalnız şu zaman çıkıyor: Sal' }).waitFor();
    await dlg.locator('input').fill('Dilekçe'); await dlg.locator('input').press('Enter');
    await page.locator('#toast', { hasText: 'Eklendi: Dilekçe' }).waitFor();
    assert.ok((await page.locator('.dest', { hasText: 'Okul' }).textContent()).includes('Dilekçe'));
    await page.locator('#toast button').tap();
    assert.ok(!(await st()).places[1].bring.some((i) => i.name === 'Dilekçe'));
    await quick.tap(); await dlg.getByRole('button', { name: 'Fark etmez' }).tap();
    await dlg.locator('input').fill('Şemsiye'); await dlg.getByRole('button', { name: 'Ekle', exact: true }).tap();
    assert.equal((await st()).always[0].name, 'Şemsiye');
    errorsOk(errors); await ctx.close();
  });
  await step('Önceden hazırla: akşam işaretle, sabah işaretli gelsin', async () => {
    const { ctx, page, errors, shot, st } = await open({ state: seed({ loc: false }) });
    await page.clock.setFixedTime(new Date('2026-12-28T21:00:00+03:00')); await page.reload(); await page.waitForSelector('.dest');
    await page.getByRole('button', { name: 'Önceden hazırla' }).tap();
    const dlg = page.locator('dialog');
    await dlg.getByRole('button', { name: 'Okul' }).tap(); await shot('28-hazirla'); await audit(page, 'prep sheet');
    await dlg.getByRole('button', { name: 'Listeyi aç' }).tap();
    await page.waitForSelector('.item');
    assert.deepEqual(await names(page), ['Çanta', 'Öğrenci kartı', 'Beden eşyası']);
    for (const n of ['Çanta', 'Beden eşyası']) await page.getByRole('checkbox', { name: n }).tap();
    await shot('29-hazirlik'); await audit(page, 'prep');
    await page.getByRole('button', { name: '1 tanesi sonraya kalsın' }).tap();
    await page.getByRole('button', { name: 'Hazırlık: Okul, yarın' }).waitFor(); await audit(page, 'home prep');
    assert.equal((await st()).run, null);
    await page.clock.setFixedTime(new Date('2026-12-29T07:30:00+03:00')); await page.reload(); await page.waitForSelector('.dest');
    assert.equal(await page.locator('.dest.first').textContent(), 'OkulÖnceden hazırlandı, 1 kaldı'); await shot('30-sabah');
    await page.locator('.dest.first').tap(); await page.waitForSelector('.item');
    assert.equal(await page.locator('.item[aria-checked=true]').count(), 2);
    assert.ok((await names(page)).includes('Telefon'));
    await page.goBack(); await page.getByRole('button', { name: 'Hazırlık: Okul, bugün' }).tap();
    await page.getByRole('button', { name: 'Hazırlığı sil' }).tap(); await page.getByRole('button', { name: 'Geri al' }).tap();
    assert.ok((await st()).prep.on.canta);
    errorsOk(errors); await ctx.close();
  });
  await step('Üç kez alınmayan madde listeden çıkarılabilir', async () => {
    const old = [2, 1].map((d) => ({ f: 'ev1', t: ['ant1'], ts: Date.now() - d * 864e5, m: ['havlu'] }));
    const { ctx, page, errors, shot, st } = await open({ state: seed({ history: old }) });
    await page.getByText('Konumundan bulundu').waitFor(); await page.waitForTimeout(350);
    await page.locator('.dest', { hasText: 'Antrenman' }).tap();
    for (const n of ['Ocağı kapat', 'Spor ayakkabısı', 'Su', 'Telefon', 'Anahtar', 'Cüzdan']) await page.getByRole('checkbox', { name: n }).tap();
    await page.getByRole('button', { name: '1 eksikle çık' }).tap();
    const drop = page.getByRole('button', { name: 'Listeden çıkar: Havlu' });
    await drop.waitFor(); await shot('31-gerekiyor-mu'); await audit(page, 'unused');
    await drop.tap(); assert.equal((await st()).places[2].bring.length, 2); assert.equal(await drop.count(), 0);
    await page.locator('#toast button').tap(); assert.equal((await st()).places[2].bring.length, 3);
    errorsOk(errors); await ctx.close();
  });
  await step('Geçen sefer işaretsiz kalan listede yazar', async () => {
    const { ctx, page, errors, shot } = await open({ state: seed({ history: [{ f: 'ev1', t: ['ant1'], ts: Date.now() - 864e5, m: ['havlu'] }] }) });
    await page.getByText('Konumundan bulundu').waitFor(); await page.waitForTimeout(350);
    await page.locator('.dest', { hasText: 'Antrenman' }).tap();
    assert.equal(await page.locator('.item small').count(), 1);
    assert.ok((await page.locator('.item', { hasText: 'Havlu' }).textContent()).includes('Geçen sefer işaretsiz kaldı'));
    await shot('27-gecen-sefer'); await audit(page, 'missed');
    await page.getByRole('checkbox', { name: 'Havlu' }).tap(); await page.waitForTimeout(250); await audit(page, 'missed on');
    errorsOk(errors); await ctx.close();
  });
  await step('Listeler: yer ekle, madde ekle, gün kuralı ver, sil ve geri al', async () => {
    const { ctx, page, errors, shot, st } = await open({ state: seed() });
    await page.locator('#nav').getByText('Listeler').tap();
    await shot('10-listeler'); await audit(page, 'lists');
    await page.getByRole('button', { name: 'Yer ekle' }).tap(); await shot('11-yer-ekle'); await audit(page, 'addplace');
    await page.locator('dialog').getByRole('button', { name: 'Kütüphane' }).tap();
    await page.locator('dialog').getByRole('button', { name: 'Ekle', exact: true }).tap();
    await page.locator('.title-input').waitFor();
    const adder = page.locator('.adder').first();
    await adder.locator('input').fill('Şemsiye'); await adder.locator('input').press('Enter');
    await page.getByRole('button', { name: /^Şemsiye/ }).tap();
    await page.getByRole('button', { name: 'Salı' }).tap();
    await page.getByLabel('Başlangıç').fill('07:00'); await page.getByLabel('Bitiş').fill('09:30');
    await shot('12-madde-ayari'); await audit(page, 'item');
    await page.locator('dialog').getByRole('button', { name: 'Tamam' }).tap();
    let lib = (await st()).places.at(-1), sem = lib.bring.find((i) => i.name === 'Şemsiye');
    assert.deepEqual([lib.name, sem.days, sem.from, sem.to], ['Kütüphane', [2], '07:00', '09:30']);
    await shot('13-yer', true); await audit(page, 'place');
    await page.getByRole('button', { name: 'Bu yeri sil' }).tap();
    assert.equal((await st()).places.length, 3);
    await page.getByRole('button', { name: 'Geri al' }).tap();
    assert.equal((await st()).places.length, 4);
    errorsOk(errors); await ctx.close();
  });
  await step('Harita: kaydırıp seç, koordinat yapıştır, atıf görünür', async () => {
    const { ctx, page, errors, shot, st } = await open({ state: seed() });
    await page.locator('#nav').getByText('Listeler').tap(); await page.locator('.line', { hasText: 'Okul' }).tap();
    await page.getByRole('button', { name: 'Haritadan seç' }).tap();
    await page.locator('.leaflet-tile-loaded').first().waitFor();
    assert.ok(await page.locator('.leaflet-control-attribution a', { hasText: 'OpenStreetMap' }).isVisible());
    await shot('14-harita'); await audit(page, 'map');
    const b = await page.locator('.map').boundingBox();
    await page.mouse.move(b.x + 150, b.y + 150); await page.mouse.down(); await page.mouse.move(b.x + 80, b.y + 60, { steps: 5 }); await page.mouse.up();
    const before = (await st()).places[1].lat;
    await page.getByRole('button', { name: 'Burayı seç' }).tap();
    assert.notEqual((await st()).places[1].lat, before);
    await page.getByRole('button', { name: 'Haritadan seç' }).tap();
    await page.getByPlaceholder('41.0082, 28.9784').fill('40.123456, 29.654321'); await page.getByRole('button', { name: 'Burayı seç' }).tap();
    assert.deepEqual([(await st()).places[1].lat, (await st()).places[1].lng], [40.123456, 29.654321]);
    errorsOk(errors); await ctx.close();
  });
  await step('Yedek: indir, her şeyi sil, geri yükle; bozuk dosya reddedilir', async () => {
    const { ctx, page, errors, shot, st } = await open();
    await page.getByRole('button', { name: 'Devam' }).tap(); await page.getByRole('button', { name: 'Başla' }).tap();
    const orig = await st();
    await page.locator('#nav').getByText('Ayarlar').tap(); await shot('15-ayarlar', true); await audit(page, 'settings');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Yedek al' }).tap()]);
    const path = await dl.path(), text = readFileSync(path, 'utf8');
    assert.match(dl.suggestedFilename(), /^cikarken-yedek-\d{4}-\d\d-\d\d\.json$/);
    await page.getByRole('button', { name: 'Her şeyi sil' }).tap(); await audit(page, 'wipe');
    await page.locator('dialog').getByRole('button', { name: 'Her şeyi sil' }).tap();
    await page.getByRole('heading', { name: 'Kapıda bir bak' }).waitFor();
    await page.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"a":1}') });
    await page.getByText('Bu dosya bu uygulamanın yedeği değil.').waitFor();
    await page.locator('input[type=file]').setInputFiles({ name: 'y.json', mimeType: 'application/json', buffer: Buffer.from(text) });
    await page.locator('dialog').getByRole('button', { name: 'Yükle' }).tap();
    await page.getByRole('heading', { name: 'Nereye?' }).waitFor();
    assert.deepEqual((await st()).places, orig.places);
    errorsOk(errors); await ctx.close();
  });
  await step('Kestirmeler: metin ve bağlantı; bağlantı boş Safari deposunda da listeyi açar', async () => {
    const { ctx, page, errors, shot } = await open({ state: seed() });
    await page.locator('#nav').getByText('Ayarlar').tap(); await page.getByRole('button', { name: /Çıkınca kendiliğinden/ }).tap();
    await shot('16-kestirmeler', true); await audit(page, 'auto');
    await page.getByRole('button', { name: 'Metni kopyala' }).tap();
    assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r/g, ''), 'Çıkmadan: Ocağı kapat\nHer zaman: Telefon, Anahtar, Cüzdan\nOkul: Çanta, Öğrenci kartı, Beden eşyası (Sal)\nAntrenman: Spor ayakkabısı, Su, Havlu');
    await page.getByRole('radio', { name: /Listeyi aç/ }).tap(); await page.getByRole('button', { name: 'iOS 26 ve öncesi' }).tap(); await audit(page, 'auto2');
    await page.getByRole('button', { name: 'Bağlantıyı kopyala' }).tap();
    const url = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(url.startsWith(BASE + '?cikis=ev#l='));
    errorsOk(errors); await ctx.close();
    const s = await open({ url: url.slice(BASE.length), grant: false }); // başka depo = Safari
    await s.page.getByText('Bağlantıdan açıldı').waitFor(); await s.shot('17-baglantidan'); await audit(s.page, 'link');
    assert.equal(await s.page.locator('#nav').isHidden(), true);
    await s.page.locator('.dest', { hasText: 'Antrenman' }).tap();
    assert.equal((await names(s.page)).length, 7);
    assert.equal(await s.st(), null, 'asıl depoya yazmaz');
    errorsOk(s.errors); await s.ctx.close();
    const d = await open({ state: seed(), url: '?cikis=ev&git=antrenman' }); // doğrudan liste
    assert.equal(await d.page.locator('h1').textContent(), 'Antrenman'); await d.ctx.close();
  });
  await step('Çevrimdışı: ilk açılıştan sonra internetsiz açılır', async () => {
    const { ctx, page, errors } = await open({ state: seed() });
    await page.evaluate(() => navigator.serviceWorker.ready); await page.waitForTimeout(300);
    await page.reload(); await page.waitForFunction(() => navigator.serviceWorker.controller);
    await ctx.setOffline(true);
    await page.goto(BASE + '?cikis=ev'); await page.locator('.dest', { hasText: 'Okul' }).tap();
    assert.ok((await names(page)).length > 3);
    assert.ok(await page.evaluate(async () => (await document.fonts.load('700 16px Overpass', 'Çğış')).length === 2));
    errorsOk(errors); await ctx.close();
  });
  await step('iPhone tarayıcısı: önce ana ekrana ekle uyarısı', async () => {
    const { ctx, page, shot } = await open({ ua: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1' });
    await page.getByText('Önce ana ekrana ekle').waitFor(); await shot('18-iphone-ilk', true); await audit(page, 'ios'); await ctx.close();
  });
  await step('Boyutlar: 320, 360 ve 430 px; koyu tema; İngilizce; uzun adlar', async () => {
    const long = seed({ lang: 'en', always: [it('Phone'), it('A really long thing name that someone typed in a hurry'), it('Keys')] });
    long.places[1].name = 'Mustafa Kemal Atatürk Anadolu Lisesi'; long.places[0].name = 'Home'; long.places[2].name = 'Practice';
    for (const [w, h] of [[320, 568], [360, 740], [430, 932]]) {
      const { ctx, page, errors, shot } = await open({ w, h, dark: true, state: w === 430 ? seed() : long, lang: w === 430 ? 'tr-TR' : 'en-US' });
      await page.locator('.where small').filter({ hasText: /Konumundan|Found/ }).waitFor(); await page.waitForTimeout(350);
      await shot(`19-koyu-${w}-nereye`); await audit(page, `home ${w}`);
      await page.locator('.dest', { hasText: /Atatürk|Okul/ }).tap();
      await page.locator('.item').nth(1).tap(); await page.waitForTimeout(200);
      await shot(`20-koyu-${w}-liste`); await audit(page, `run ${w}`);
      await page.goBack();
      for (const tab of [1, 2]) { await page.locator('#nav button').nth(tab).tap(); await audit(page, `tab ${tab} ${w}`); }
      await page.locator('.line').first().tap(); await audit(page, `auto ${w}`); await page.goBack();
      await page.locator('#nav button').nth(1).tap(); await page.locator('.line').nth(2).tap(); await page.waitForTimeout(200); await audit(page, `place ${w}`);
      await page.locator('.block .line').first().tap(); await page.waitForTimeout(350); await audit(page, `item ${w}`);
      if (w === 320) await shot('21-koyu-320-madde');
      errorsOk(errors); await ctx.close();
    }
  });
  await step('Klavye ve az hareket: Tab ve Boşluk ile liste biter', async () => {
    const { ctx, page } = await open({ state: seed({ loc: false }) });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('.dest.first').focus(); await page.keyboard.press('Enter');
    await page.locator('.item').first().focus();
    const n = await page.locator('.item').count();
    for (let i = 0; i < n; i++) { await page.keyboard.press('Space'); await page.keyboard.press('Tab'); }
    await page.getByRole('heading', { name: 'Çıkabilirsin.' }).waitFor();
    assert.equal(await page.evaluate(() => document.activeElement.tagName), 'H1'); await ctx.close();
  });
} finally {
  await browser.close(); srv.close();
}
const fail = results.filter((r) => r[0] === 'KALDI').length;
console.log(`\n${results.length - fail}/${results.length} senaryo geçti`);
process.exitCode = fail ? 1 : 0;
