// Phosphor simgelerinden tek dosyalık sprite üretir: node tools/build-icons.mjs <@phosphor-icons/core/assets>
import { readFileSync, writeFileSync } from 'node:fs';
import { USED } from '../js/icons.js';
const dir = process.argv[2];
const BOLD = ['plus', 'x']; // dolgulu hali kutu içinde geliyor
// Phosphor havlusu kitaba benziyor: askıda havlu elle çizildi
const OWN = { towel: '<path fill-rule="evenodd" d="M20 40h216a10 10 0 0 1 0 20h-28v148a12 12 0 0 1-12 12H60a12 12 0 0 1-12-12V60H20a10 10 0 0 1 0-20ZM48 156v14h160v-14ZM48 182v12h160v-12Z"/>' };
const out = USED.sort().map((n) => {
  const w = BOLD.includes(n) ? 'bold' : 'fill';
  const svg = OWN[n] || readFileSync(`${dir}/${w}/${n}-${w}.svg`, 'utf8');
  return `<symbol id="${n}" viewBox="0 0 256 256">${svg.replace(/^.*?<svg[^>]*>|<\/svg>\s*$/gs, '')}</symbol>`;
});
writeFileSync(new URL('../assets/icons.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg">${out.join('\n')}</svg>\n`);
console.log(out.length, 'simge');
