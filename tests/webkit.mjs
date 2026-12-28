// Safari'nin motoru WebKit ile kısa deneme (gerçek iPhone yerine geçmez).
// Önce: npx playwright-core install webkit   Sonra: node tests/webkit.mjs
import { webkit, devices } from 'playwright-core';
import assert from 'node:assert/strict';
import { serve } from '../tools/serve.mjs';

const srv = await serve(4181), browser = await webkit.launch(), errors = [];
try {
  const ctx = await browser.newContext({ ...devices['iPhone 13'], locale: 'tr-TR', geolocation: { latitude: 41.0082, longitude: 28.9784, accuracy: 15 }, permissions: ['geolocation'] });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  // Playwright ekran görüntüsü alırken sayfaya stil ekler; WebKit bunu CSP hatası olarak yazar, bizim kodumuz değil
  let shooting = false;
  const shot = async (n) => { shooting = true; await page.screenshot({ path: `docs/ekran/${n}.png` }); await page.waitForTimeout(200); shooting = false; };
  page.on('console', (m) => m.type() === 'error' && !shooting && !m.text().includes('interactive-widget') && errors.push(m.text()));
  await page.goto('http://localhost:4181/');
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
  assert.deepEqual(errors, []);
  console.log('WebKit denemesi geçti');
} finally { await browser.close(); srv.close(); }
