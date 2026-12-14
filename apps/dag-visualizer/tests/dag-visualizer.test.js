'use strict';
const test = require('node:test');
const assert = require('node:assert');
require('../../tests/load.cjs');
const data = require('../js/data/presets.js');
const DagEngine = require('../js/core/DagEngine.js');

const preset = (id) => data.PRESETS.find((p) => p.id === id);
const make = (edges, ids = 'abcd') => {
  const e = new DagEngine();
  e.load({ nodes: ids.split('').map((id) => ({ id, label: id.toUpperCase() })), edges });
  return e;
};

test('presets only reference their own nodes and have unique ids', () => {
  assert.ok(data.PRESETS.length >= 3);
  for (const p of data.PRESETS) {
    const ids = new Set(p.nodes.map((n) => n.id));
    assert.strictEqual(ids.size, p.nodes.length, p.id);
    p.edges.forEach(([a, b]) => assert.ok(ids.has(a) && ids.has(b), `${p.id}: ${a}->${b}`));
  }
});

test('loading copies the preset so edits never change it', () => {
  const e = new DagEngine();
  e.load(preset('diamond'));
  e.removeNode(preset('diamond').nodes[0].id);
  assert.strictEqual(preset('diamond').nodes.length, 4);
  assert.strictEqual(preset('diamond').edges.length, 4);
});

test('topological order is deterministic and layers follow the longest path', () => {
  const e = make([['a', 'b'], ['b', 'c'], ['a', 'c'], ['c', 'd']]);
  assert.deepStrictEqual(e.order(), { order: ['a', 'b', 'c', 'd'], blocked: [] });
  assert.deepStrictEqual(e.layers(), [['a'], ['b'], ['c'], ['d']]);
  assert.strictEqual(e.findCycle(), null);
});

test('cycles are reported as a closed path, and downstream nodes are blocked', () => {
  const e = make([['a', 'b'], ['b', 'c'], ['c', 'b'], ['c', 'd']]);
  assert.deepStrictEqual(e.findCycle(), ['b', 'c', 'b']);
  assert.deepStrictEqual(e.order(), { order: ['a'], blocked: ['b', 'c', 'd'] });
  assert.strictEqual(e.statusOf('d'), 'blocked');
  assert.deepStrictEqual(e.layers().flat().sort(), ['a', 'b', 'c', 'd']);
});

test('stepping runs ready tasks in waves until complete', () => {
  const e = make([['a', 'b'], ['a', 'c'], ['b', 'd'], ['c', 'd']]);
  e.setWorkers(4);
  assert.strictEqual(e.statusOf('a'), 'ready');
  assert.deepStrictEqual(e.step(), { finished: [], started: ['a'] });
  assert.strictEqual(e.statusOf('a'), 'running');
  assert.deepStrictEqual(e.step(), { finished: ['a'], started: ['b', 'c'] });
  assert.deepStrictEqual(e.step(), { finished: ['b', 'c'], started: ['d'] });
  assert.deepStrictEqual(e.step(), { finished: ['d'], started: [] });
  assert.strictEqual(e.isComplete(), true);
  assert.deepStrictEqual(e.progress(), { done: 4, total: 4 });
  e.reset();
  assert.strictEqual(e.progress().done, 0);
});

test('the worker limit caps how many tasks run at once', () => {
  const e = make([['a', 'b'], ['a', 'c'], ['a', 'd']]);
  e.setWorkers(2);
  e.step();
  assert.deepStrictEqual(e.step().started, ['b', 'c']);
  assert.strictEqual(e.statusOf('d'), 'ready');
  e.setWorkers(99);
  assert.strictEqual(e.workers, 4);
});

test('a run stalls instead of completing when there is a cycle', () => {
  const e = make([['a', 'b'], ['b', 'c'], ['c', 'b']], 'abc');
  e.step();
  e.step();
  assert.deepStrictEqual(e.step(), { finished: [], started: [] });
  assert.strictEqual(e.isStalled(), true);
  assert.strictEqual(e.isComplete(), false);
});

test('edits are validated, reset the run and emit graph', () => {
  const e = make([['a', 'b']], 'ab');
  let changes = 0;
  e.on('graph', () => changes++);
  e.step();
  assert.strictEqual(e.addEdge('a', 'a').ok, false);
  assert.strictEqual(e.addEdge('a', 'b').ok, false);
  assert.strictEqual(e.addEdge('a', 'zz').ok, false);
  assert.strictEqual(e.addEdge('b', 'a').ok, true);
  assert.strictEqual(e.statusOf('a'), 'blocked');
  assert.strictEqual(e.removeEdge('b', 'a'), true);
  assert.strictEqual(e.removeEdge('b', 'a'), false);
  const added = e.addNode('  Ship it  ');
  assert.strictEqual(e.labelOf(added.id), 'Ship it');
  assert.strictEqual(e.addNode('ship it').ok, false);
  assert.strictEqual(e.addNode('').ok, true);
  e.removeNode(added.id);
  assert.strictEqual(changes, 5);
  assert.strictEqual(e.progress().done, 0);
});

test('the graph is capped', () => {
  const e = new DagEngine();
  for (let i = 0; i < data.LIMITS.maxNodes; i++) assert.strictEqual(e.addNode('').ok, true);
  assert.strictEqual(e.addNode('').ok, false);
});
