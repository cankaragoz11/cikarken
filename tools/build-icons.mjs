// Phosphor fill simgelerinden tek dosyalık sprite üretir: node tools/build-icons.mjs <phosphor assets/fill klasörü>
import { readFileSync, writeFileSync } from 'node:fs';
import { USED } from '../js/icons.js';
const dir = process.argv[2];
const out = USED.sort().map((n) => {
  const svg = readFileSync(`${dir}/${n}-fill.svg`, 'utf8');
  return `<symbol id="${n}" viewBox="0 0 256 256">${svg.replace(/^.*?<svg[^>]*>|<\/svg>\s*$/gs, '')}</symbol>`;
});
writeFileSync(new URL('../assets/icons.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg">${out.join('\n')}</svg>\n`);
console.log(out.length, 'simge');
