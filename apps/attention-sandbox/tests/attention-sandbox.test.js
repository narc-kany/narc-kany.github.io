'use strict';
const test = require('node:test');
const assert = require('node:assert');
require('../../tests/load.cjs');
const data = require('../js/data/samples.js');
const AttentionEngine = require('../js/core/AttentionEngine.js');

const close = (a, b) => Math.abs(a - b) < 1e-9;
const make = (text, head = 'content') => {
  const e = new AttentionEngine();
  e.setText(text);
  e.setHead(head);
  return e;
};

test('samples fit the token limit and defaults exist', () => {
  for (const s of data.SAMPLES) {
    const n = AttentionEngine.tokenize(s.text).length;
    assert.ok(n >= 3 && n <= data.LIMITS.maxTokens, `${s.id}: ${n}`);
  }
  assert.ok(data.SAMPLES.some((s) => s.id === data.DEFAULTS.sample));
  assert.ok(data.HEADS.some((h) => h.id === data.DEFAULTS.head));
});

test('tokenize splits words and punctuation, including non-English letters', () => {
  assert.deepStrictEqual(AttentionEngine.tokenize("The cat's café, ok?"), ['The', "cat's", 'café', ',', 'ok', '?']);
  assert.deepStrictEqual(AttentionEngine.tokenize('   '), []);
});

test('text is truncated at the limit and reported', () => {
  const e = make('a '.repeat(40));
  assert.strictEqual(e.tokens.length, data.LIMITS.maxTokens);
  assert.strictEqual(e.truncated, true);
});

test('every row is a probability distribution and results are deterministic', () => {
  const a = make('the robot read the manual .').matrix();
  assert.deepStrictEqual(a, make('the robot read the manual .').matrix());
  a.forEach((row) => assert.ok(close(row.reduce((s, v) => s + v, 0), 1)));
});

test('causal mask removes attention to later tokens', () => {
  const e = make('one two three four');
  e.setCausal(true);
  e.matrix().forEach((row, i) => row.forEach((w, j) => assert.strictEqual(w === 0, j > i, `${i},${j}`)));
});

test('higher temperature flattens the distribution', () => {
  const e = make('one two three four five', 'self');
  e.setTemperature(0.3);
  const sharp = e.entropy(1);
  e.setTemperature(3);
  assert.ok(e.entropy(1) > sharp);
  e.setTemperature(100);
  assert.strictEqual(e.temperature, data.LIMITS.maxTemperature);
});

test('each head pulls weight toward what its name says', () => {
  const text = 'alpha beta , gamma delta';
  const argmax = (row) => row.indexOf(Math.max(...row));
  assert.strictEqual(argmax(make(text, 'previous').matrix()[3]), 2);
  assert.strictEqual(argmax(make(text, 'self').matrix()[3]), 3);
  assert.strictEqual(argmax(make(text, 'punctuation').matrix()[3]), 2);
});

test('selection is clamped, survives edits and drives top()', () => {
  const e = make('a b c d');
  let changes = 0;
  e.on('change', () => changes++);
  e.select(2);
  assert.strictEqual(e.selected, 2);
  e.select(99);
  assert.strictEqual(e.selected, 3);
  e.setText('x y');
  assert.strictEqual(e.selected, 1);
  const top = e.top(2);
  assert.strictEqual(top.length, 2);
  assert.ok(top[0].weight >= top[1].weight);
  e.setText('');
  assert.strictEqual(e.selected, 0);
  assert.deepStrictEqual(e.top(3), []);
  assert.strictEqual(changes, 4);
});
