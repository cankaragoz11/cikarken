import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { render } from '../tools/build-sw.mjs';

test('sw.js güncel: dosya listesi ve sürüm özeti (değilse: npm run sw)', () => {
  const src = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  assert.equal(render(src), src);
});
