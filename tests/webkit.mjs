// Safari'nin motoru WebKit ile kısa deneme (gerçek iPhone yerine geçmez).
// Önce: npx playwright-core install webkit   Sonra: node tests/webkit.mjs
import { webkit, devices } from 'playwright-core';
import assert from 'node:assert/strict';
import { serve } from '../tools/serve.mjs';

const srv = await serve(4185), browser = await webkit.launch(), errors = [];
try {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'tr-TR', geolocation: { latitude: 41.0082, longitude: 28.9784, accuracy: 15 }, permissions: ['geolocation'] });
  const page = await ctx.newPage(); page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => errors.push(String(e)));
  // Playwright ekran görüntüsü alırken sayfaya stil ekler; WebKit bunu CSP hatası olarak yazar, bizim kodumuz değil
  let shooting = false;
  const shot = async (n) => { shooting = true; await page.screenshot({ path: `docs/ekran/${n}.png` }); await page.waitForTimeout(200); shooting = false; };
  page.on('console', (m) => m.type() === 'error' && !shooting && !m.text().includes('interactive-widget') && errors.push(m.text()));
  await page.goto('http://localhost:4185/');
  await page.getByText('Önce ana ekrana ekle').waitFor();
  await page.getByRole('button', { name: 'Antrenman' }).tap();
  await page.getByRole('button', { name: 'Devam' }).tap(); await page.getByRole('button', { name: 'Başla' }).tap();
  await page.getByRole('button', { name: 'Buradayım, kaydet' }).tap(); await page.getByText('Konumundan bulundu').waitFor();
  await page.waitForTimeout(400); await shot('22-webkit-nereye');
  await page.locator('.dest', { hasText: 'Antrenman' }).tap();
  const w = page.locator('.well'), n = await w.count(), a = await w.first().boundingBox(), z = await w.nth(3).boundingBox();
  await page.mouse.move(a.x + 30, a.y + 20); await page.mouse.down(); await page.mouse.move(z.x + 30, z.y + 20, { steps: 4 }); await page.mouse.up();
  await page.waitForFunction(() => document.querySelectorAll('.item[aria-checked=true]').length === 4);
  await page.waitForTimeout(300);
  await shot('23-webkit-liste');
  for (let i = 4; i < n; i++) await page.locator('.item').nth(i).tap();
  await page.getByRole('heading', { name: 'Çıkabilirsin.' }).waitFor();
  await page.waitForTimeout(700); await shot('24-webkit-cikabilirsin');
  await page.getByRole('button', { name: 'Tamam' }).tap();
  await page.locator('#nav').getByText('Listeler').tap(); await page.locator('.line', { hasText: 'Okul' }).tap();
  await page.locator('.block .line').first().tap(); await page.getByRole('button', { name: 'Salı' }).tap();
  await page.waitForTimeout(400); await shot('25-webkit-madde');
  await page.locator('dialog').getByRole('button', { name: 'Tamam' }).tap();
  await page.getByText('Sal, geri al').waitFor();
  await page.getByRole('button', { name: 'Geri', exact: true }).tap(); await page.locator('#nav').getByText('Çıkış').tap();

  // Aklıma geldi: ekle, önizlemede görünsün
  const dlg = page.locator('dialog');
  await page.getByRole('button', { name: 'Aklıma geldi' }).tap();
  await dlg.getByRole('button', { name: 'Okul' }).tap(); await dlg.locator('input').fill('Dilekçe');
  await page.waitForTimeout(400); await shot('32-webkit-aklima-geldi');
  await dlg.getByRole('button', { name: 'Ekle', exact: true }).tap();
  await page.locator('.dest', { hasText: 'Dilekçe' }).waitFor();

  // Önceden hazırla: akşam işaretle, sayfa ertesi sabah yeniden açılsın
  await page.clock.setFixedTime(new Date('2026-12-28T21:00:00+03:00')); await page.reload();
  await page.getByRole('button', { name: 'Önceden hazırla' }).tap();
  await dlg.getByRole('button', { name: 'Okul' }).tap(); await page.waitForTimeout(400); await shot('33-webkit-hazirla');
  await dlg.getByRole('button', { name: 'Listeyi aç' }).tap();
  await page.getByRole('checkbox', { name: 'Dilekçe' }).tap();
  await page.locator('.go').tap(); await page.getByRole('button', { name: 'Hazırlık: Okul, yarın' }).waitFor();
  await page.clock.setFixedTime(new Date('2026-12-29T07:30:00+03:00')); await page.reload();
  await page.locator('.dest.first', { hasText: 'Önceden hazırlandı' }).waitFor();
  await page.waitForTimeout(400); await shot('34-webkit-sabah');
  await page.locator('.dest.first').tap(); await page.locator('.item').first().waitFor();
  assert.deepEqual(await page.locator('.item[aria-checked=true] .name').allTextContents(), ['Dilekçe']);
  for (const n of ['Ocağı kapat', 'Çanta', 'Kitap ve defter', 'Su', 'Telefon', 'Anahtar']) await page.getByRole('checkbox', { name: n }).tap();
  await page.locator('.go').tap();
  await page.getByRole('heading', { name: 'Bunlar kaldı' }).waitFor(); await page.waitForTimeout(300); await shot('35-webkit-kaldi');
  await page.getByRole('button', { name: 'Tamam' }).tap();
  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('cikarken')));
  assert.equal(st.prep, null); assert.ok(!st.places.find((p) => p.name === 'Okul').bring.some((i) => i.name === 'Dilekçe'), 'alınan not silinir');

  // Aynı yere ikinci gidiş: geçen sefer kalanlar yazar; hiçbir ekran yana taşmaz
  await page.locator('.where').tap(); await dlg.getByRole('button', { name: 'Ev' }).tap();
  await page.locator('.dest', { hasText: 'Okul' }).tap();
  await page.locator('.item small').first().waitFor();
  assert.deepEqual(await page.locator('.item:has(small) .name').allTextContents(), ['Kalem', 'Cüzdan']);
  await page.waitForTimeout(300); await shot('36-webkit-gecen-sefer');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'yana taşma');
  assert.deepEqual(errors, []);
  console.log('WebKit denemesi geçti');
} finally { await browser.close(); srv.close(); }
