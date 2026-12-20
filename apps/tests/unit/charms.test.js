'use strict';
// Choosing a hanging charm: one registry, the newest choice wins, and nothing breaks on a bad image or a stale save.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const macos = path.join(__dirname, '..', '..', '..', 'macos-src');
const load = () => import(pathToFileURL(path.join(macos, 'src', 'components', 'dhristi', 'charms.js')).href);
const KEY = 'os_dhristi_charm';

function storage(entries = {}) {
  const data = new Map(Object.entries(entries));
  globalThis.localStorage = { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  return data;
}
/* A loader whose images finish only when the test says so. */
function manualLoader() {
  const waiting = {};
  return {
    load: (src) => new Promise((resolve, reject) => (waiting[src] = { resolve, reject })),
    finish: (src) => waiting[src].resolve({ naturalWidth: 400, naturalHeight: 200 }),
    fail: (src) => waiting[src].reject(new Error('404')),
  };
}
async function quietly(run) {
  const warn = console.warn;
  const lines = [];
  console.warn = (...args) => lines.push(args.join(' '));
  try { await run(); } finally { console.warn = warn; }
  return lines;
}
const LIST = ['a', 'b', 'c', 'd'].map((id) => ({ id, label: id.toUpperCase(), src: id + '.webp' }));

test('every charm has a unique id, a label and a relative image that exists with the same case', async () => {
  const { CHARMS } = await load();
  const files = fs.readdirSync(path.join(macos, 'public', 'dhristi'));
  const built = fs.readdirSync(path.join(macos, '..', 'macos', 'dhristi'));
  assert.ok(CHARMS.length);
  assert.strictEqual(new Set(CHARMS.map((c) => c.id)).size, CHARMS.length);
  for (const { label, src } of CHARMS) {
    assert.ok(label);
    assert.match(src, /^dhristi\/[\w-]+\.(webp|png|jpe?g|svg)$/);
    assert.ok(files.includes(path.basename(src)) && built.includes(path.basename(src)), src);
  }
});

test('A, B, C in quick succession ends on C even when A arrives last', async () => {
  const data = storage();
  const { createCharmStore } = await load();
  const images = manualLoader();
  const store = createCharmStore({ charms: LIST, load: images.load });
  const { setActiveCharm } = store.getState();
  const all = ['b', 'c', 'd'].map(setActiveCharm);
  images.finish('d.webp');
  images.finish('c.webp');
  images.finish('b.webp');
  assert.deepStrictEqual(await Promise.all(all), [false, false, true]);
  assert.strictEqual(store.getState().charm.id, 'd');
  assert.strictEqual(data.get(KEY), 'd');
  // An entry without a size fits the 100px box.
  assert.deepStrictEqual([store.getState().charm.w, store.getState().charm.h], [100, 50]);
});

test('a failed image or an unknown id keeps the current charm and says why', async () => {
  const data = storage({ [KEY]: 'b' });
  const { createCharmStore } = await load();
  const images = manualLoader();
  const store = createCharmStore({ charms: LIST, load: images.load });
  const lines = await quietly(async () => {
    const pending = store.getState().setActiveCharm('c');
    images.fail('c.webp');
    assert.strictEqual(await pending, false);
    assert.strictEqual(await store.getState().setActiveCharm('nope'), false);
  });
  assert.strictEqual(store.getState().charm.id, 'b');
  assert.strictEqual(data.get(KEY), 'b');
  assert.match(lines[0], /c\.webp/);
  assert.match(lines[1], /nope/);
});

test('a stale saved charm is replaced; blocked storage still works', async () => {
  const data = storage({ [KEY]: 'retired' });
  const { createCharmStore } = await load();
  assert.strictEqual(createCharmStore({ charms: LIST }).getState().charm.id, 'a');
  assert.strictEqual(data.get(KEY), 'a');

  const blocked = () => { throw new Error('blocked'); };
  globalThis.localStorage = { getItem: blocked, setItem: blocked };
  const store = createCharmStore({ charms: LIST, load: async () => ({ naturalWidth: 10, naturalHeight: 10 }) });
  assert.strictEqual(await store.getState().setActiveCharm('c'), true);
  assert.strictEqual(store.getState().charm.id, 'c');
});

test('choosing a charm shows it when it was hidden', async () => {
  const data = storage({ os_dhristi_visible: 'false' });
  const { createCharmStore } = await load();
  const store = createCharmStore({ charms: LIST, load: async () => ({ naturalWidth: 10, naturalHeight: 10 }) });
  assert.strictEqual(store.getState().visible, false);
  await store.getState().setActiveCharm('a'); // even the one already selected
  assert.strictEqual(store.getState().visible, true);
  assert.strictEqual(data.get('os_dhristi_visible'), 'true');
});

test('a saved charm without a set size gets its real size after a reload', async () => {
  storage({ [KEY]: 'b' });
  const { createCharmStore } = await load();
  const images = manualLoader();
  const store = createCharmStore({ charms: LIST, load: images.load });
  images.finish('b.webp');
  await new Promise((r) => setTimeout(r));
  assert.deepStrictEqual([store.getState().charm.w, store.getState().charm.h], [100, 50]);
});
