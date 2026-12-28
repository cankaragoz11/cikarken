// sw.js içindeki dosya listesini ve sürüm özetini yeniler. Dosya değişince: npm run sw
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const walk = (d) => readdirSync(new URL(d, root), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}${e.name}/`) : [d + e.name]));
export function shell() {
  const files = ['index.html', 'manifest.webmanifest', ...['css/', 'js/', 'assets/', 'vendor/'].flatMap(walk)].filter((f) => !/\.txt$|LICENSE$/.test(f)).sort();
  const hash = createHash('sha256');
  for (const f of files) hash.update(f).update(readFileSync(new URL(f, root)));
  return { version: hash.digest('hex').slice(0, 12), files };
}
export function render(src) {
  const { version, files } = shell();
  return src.replace(/const VERSION = .*;/, `const VERSION = '${version}';`).replace(/const FILES = \[[^\]]*\];/, `const FILES = ${JSON.stringify(files, null, 2).replace(/"/g, "'")};`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const p = new URL('sw.js', root);
  writeFileSync(p, render(readFileSync(p, 'utf8')));
  console.log('sw.js', shell().version, shell().files.length, 'dosya');
}
