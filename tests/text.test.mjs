import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as I from '../js/i18n.js';
import * as P from '../js/presets.js';
import * as C from '../js/core.js';

const root = new URL('../', import.meta.url);
const src = ['js', 'js/ui'].flatMap((d) => readdirSync(new URL(d, root)).filter((f) => f.endsWith('.js')).map((f) => [f, readFileSync(new URL(`${d}/${f}`, root), 'utf8')]));

test('çeviri: her metin iki dilde dolu, yer tutucular aynı', () => {
  for (const [k, v] of Object.entries(I.STR)) {
    assert.equal(v.length, 2, k);
    assert.ok(v[0].trim() && v[1].trim(), k);
    assert.deepEqual((v[0].match(/\{\w+\}/g) || []).sort(), (v[1].match(/\{\w+\}/g) || []).sort(), k);
  }
});
test('çeviri: kodda kullanılan her anahtar var, kullanılmayan anahtar yok', () => {
  const all = src.filter(([f]) => f !== 'i18n.js').map(([, s]) => s).join('\n');
  const used = new Set([...all.matchAll(/\bt\('(\w+)'/g)].map((m) => m[1]));
  for (const k of used) assert.ok(k in I.STR, 'eksik: ' + k);
  const dead = Object.keys(I.STR).filter((k) => !all.includes(`'${k}'`) && !k.startsWith('here_') && !['noItems', 'nItems', 'nItems1', 'today', 'tomorrow'].includes(k));
  assert.deepEqual(dead, []);
});
test('hazır listeler: iki dilde aynı işaret, tekrar yok, simgesi olan türler', () => {
  for (const kind of C.KINDS) for (const lang of ['tr', 'en']) {
    const p = P.presetPlace(kind, lang);
    assert.ok(p.name);
    for (const l of ['bring', 'leave']) {
      const n = P.suggestions(kind, l, lang).map((x) => C.norm(x.name));
      assert.equal(new Set(n).size, n.length, kind + lang);
    }
    assert.deepEqual(P.suggestions(kind, 'bring', 'tr').map((x) => x.back), P.suggestions(kind, 'bring', 'en').map((x) => x.back), kind);
  }
});
test('kural metni pazartesiden başlar', () => {
  I.setLang('tr');
  assert.equal(I.ruleText(C.makeItem('x', { days: [0, 1, 2], from: '07:00', to: '09:00' })), 'Pzt, Sal, Paz 07:00-09:00');
});
test('bildirim metni: gün kuralı yazılır, tekrar ve bir seferlik yok', () => {
  I.setLang('tr');
  const st = C.emptyState();
  const ev = C.makePlace('Ev', 'ev', { leave: [C.makeItem('Ocağı kapat')] });
  const okul = C.makePlace('Okul', 'okul', { bring: [C.makeItem('Çanta', { back: true }), C.makeItem('Beden eşyası', { days: [2] }), C.makeItem('Dilekçe', { once: true }), C.makeItem('Telefon')] });
  st.places = [ev, okul]; st.always = [C.makeItem('Telefon'), C.makeItem('Anahtar')];
  const o = { rule: I.ruleText, labels: { back: 'Geri al', leave: 'Çıkmadan', always: 'Her zaman' } };
  assert.equal(C.notifyText(st, ev.id, null, o), 'Çıkmadan: Ocağı kapat\nHer zaman: Telefon, Anahtar\nOkul: Çanta, Beden eşyası (Sal)');
  assert.equal(C.notifyText(st, okul.id, ev.id, o), 'Geri al: Çanta\nHer zaman: Telefon, Anahtar');
});
