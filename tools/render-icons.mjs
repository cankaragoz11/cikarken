// icon.svg -> PNG. Chromium (playwright-core) kullanır: node tools/render-icons.mjs
import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const svg = readFileSync(new URL('../assets/icons/icon.svg', import.meta.url), 'utf8');
const square = svg.replace(' rx="96"', '');
const safe = square.replace('<g fill="#fff">', '<g fill="#fff" transform="translate(66 66) scale(.742)">');
const b = await chromium.launch();
const page = await b.newPage();
for (const [name, size, src] of [['icon-192', 192, svg], ['icon-512', 512, svg], ['icon-maskable-512', 512, safe], ['apple-touch-icon', 180, square]]) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${src}`);
  await page.screenshot({ path: `assets/icons/${name}.png`, omitBackground: true });
}
await b.close();
