'use strict';
const test = require('node:test');
const assert = require('node:assert');
require('../../tests/load.cjs');
const fuzzy = require('../core/fuzzy.js');
const CatalogueState = require('../core/CatalogueState.js');

const APPS_LIST = [
  { id: 'dag-visualizer', name: 'DAG Visualizer', category: 'Systems', summary: 'Execution order and cycles', tags: ['graph'], status: 'live' },
  { id: 'attention', name: 'Attention Sandbox', category: 'AI', summary: 'Token weights', tags: ['transformer'], status: 'live' },
  { id: 'later', name: 'Later Thing', category: 'AI', summary: 'Soon', tags: ['graph'], status: 'planned' },
];

test('fuzzy score: subsequence matches, contiguous and word-start rank higher', () => {
  assert.strictEqual(fuzzy.score('xyz', 'dag visualizer'), 0);
  assert.ok(fuzzy.score('dgv', 'dag visualizer') > 0);
  assert.ok(fuzzy.score('dag', 'dag visualizer') > fuzzy.score('dag', 'data gathering'));
  assert.ok(fuzzy.score('', 'anything') > 0);
});

test('rank matches name, tags and summary, best first, and ignores scattered summary letters', () => {
  assert.deepStrictEqual(fuzzy.rank(APPS_LIST, 'transformer').map((a) => a.id), ['attention']);
  assert.deepStrictEqual(fuzzy.rank(APPS_LIST, 'graph').map((a) => a.id), ['dag-visualizer', 'later']);
  assert.deepStrictEqual(fuzzy.rank(APPS_LIST, 'attn').map((a) => a.id), ['attention']);
  assert.deepStrictEqual(fuzzy.rank(APPS_LIST, 'token weights').map((a) => a.id), ['attention']);
});

test('state combines query and category and emits change', () => {
  const state = new CatalogueState(APPS_LIST);
  let emitted = 0;
  state.on('change', () => emitted++);
  assert.deepStrictEqual(state.categories(), ['AI', 'Systems']);
  state.setCategory('AI');
  assert.deepStrictEqual(state.visible().map((a) => a.id), ['attention', 'later']);
  state.setQuery('graph');
  assert.deepStrictEqual(state.visible().map((a) => a.id), ['later']);
  state.setCategory('nope');
  assert.strictEqual(state.category, 'all');
  state.reset();
  assert.strictEqual(state.visible().length, 3);
  assert.strictEqual(emitted, 4);
});
