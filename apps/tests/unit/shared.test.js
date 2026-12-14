'use strict';
const test = require('node:test');
const assert = require('node:assert');
const APPS = require('../load.cjs');

test('module registry resolves registered modules and throws on unknown ones', () => {
  APPS.module('test.Thing', () => ({ ok: true }));
  assert.strictEqual(APPS.require('test.Thing').ok, true);
  assert.strictEqual(APPS.test.Thing.ok, true);
  assert.throws(() => APPS.require('test.Missing'), /test\.Missing/);
});

test('Emitter supports on, once, off and unsubscribe', () => {
  const e = new APPS.core.Emitter();
  const seen = [];
  const off = e.on('a', (v) => seen.push('on' + v));
  e.once('a', (v) => seen.push('once' + v));
  e.emit('a', 1);
  e.emit('a', 2);
  off();
  e.emit('a', 3);
  assert.deepStrictEqual(seen, ['on1', 'once1', 'on2']);
});

test('once listeners can be removed with off', () => {
  const e = new APPS.core.Emitter();
  let n = 0;
  const fn = () => n++;
  e.once('a', fn);
  e.off('a', fn);
  e.emit('a');
  assert.strictEqual(n, 0);
});

test('math helpers', () => {
  const m = APPS.math;
  assert.strictEqual(m.clamp(5, 0, 3), 3);
  assert.strictEqual(m.lerp(0, 10, 0.5), 5);
  assert.ok(m.damp(0, 10, 5, 0.1) > 0 && m.damp(0, 10, 5, 0.1) < 10);
  assert.strictEqual(m.ease.inOutCubic(0), 0);
  assert.strictEqual(m.ease.inOutCubic(1), 1);
  const s = { x: 0, v: 0 };
  for (let i = 0; i < 600; i++) m.spring(s, 1, 1 / 60);
  assert.ok(Math.abs(s.x - 1) < 0.01);
});

test('rng is deterministic per seed and stays in [0,1)', () => {
  const a = APPS.math.rng(7);
  const b = APPS.math.rng(7);
  const xs = [a(), a(), a()];
  assert.deepStrictEqual(xs, [b(), b(), b()]);
  assert.ok(xs.every((x) => x >= 0 && x < 1));
  assert.notStrictEqual(APPS.math.rng(8)(), xs[0]);
});

test('softmax sums to one, masks -Infinity and sharpens at low temperature', () => {
  const p = APPS.math.softmax([1, 2, -Infinity]);
  assert.ok(Math.abs(p[0] + p[1] - 1) < 1e-9);
  assert.strictEqual(p[2], 0);
  assert.ok(APPS.math.softmax([1, 2], 0.1)[1] > APPS.math.softmax([1, 2], 2)[1]);
  assert.deepStrictEqual(APPS.math.softmax([-Infinity]), [0]);
});

test('number and byte formatting', () => {
  assert.strictEqual(APPS.math.formatNumber(1234567.891, 1), '1,234,567.9');
  assert.strictEqual(APPS.math.formatBytes(0), '0 B');
  assert.strictEqual(APPS.math.formatBytes(1536), '1.5 KB');
});

test('dom.esc escapes HTML and isTyping detects form fields', () => {
  assert.strictEqual(APPS.dom.esc('<a b="c">&\''), '&lt;a b=&quot;c&quot;&gt;&amp;&#39;');
  assert.strictEqual(APPS.dom.isTyping({ tagName: 'INPUT', type: 'text' }), true);
  assert.strictEqual(APPS.dom.isTyping({ tagName: 'TEXTAREA' }), true);
  assert.strictEqual(APPS.dom.isTyping({ tagName: 'SELECT' }), true);
  assert.strictEqual(APPS.dom.isTyping({ tagName: 'BUTTON' }), false);
  assert.strictEqual(APPS.dom.isTyping(null), false);
});

test('Store reads, writes and updates one namespaced record', () => {
  const mem = new Map();
  const storage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, v) };
  const s = new APPS.Store('apps.demo', storage);
  assert.strictEqual(s.get('n', 1), 1);
  s.set('n', 2);
  s.update('n', (v) => v + 1, 0);
  assert.strictEqual(s.get('n'), 3);
  assert.deepStrictEqual(JSON.parse(mem.get('apps.demo')), { n: 3 });
});

test('Store falls back to memory when storage throws or holds bad JSON', () => {
  const boom = () => { throw new Error('denied'); };
  const s = new APPS.Store('apps.demo', { getItem: boom, setItem: boom });
  s.set('a', 1);
  assert.strictEqual(s.get('a'), 1);
  const bad = new APPS.Store('apps.demo', { getItem: () => '{nope', setItem() {} });
  assert.strictEqual(bad.get('a', 'x'), 'x');
});

const key = (k, extra) => Object.assign({ key: k, target: { tagName: 'BODY' }, preventDefault() {} }, extra);

test('shortcuts run registered keys and ignore typing and modifiers', () => {
  const reg = APPS.shortcuts.create();
  let n = 0;
  reg.register({ key: 'r', label: 'Run', run: () => n++ });
  assert.strictEqual(reg.handle(key('r')), true);
  reg.handle(key('r', { target: { tagName: 'INPUT', type: 'text' } }));
  reg.handle(key('r', { ctrlKey: true }));
  reg.handle(key('R', { shiftKey: true }));
  assert.strictEqual(n, 1);
  assert.deepStrictEqual(reg.list().map((s) => s.label), ['Run']);
});

test('shortcuts reserve global keys and leave space/enter on buttons alone', () => {
  const reg = APPS.shortcuts.create();
  for (const k of ['?', '[', ']', 'shift+d']) {
    assert.throws(() => reg.register({ key: k, label: 'x', run() {} }), /reserved/);
  }
  let n = 0;
  reg.register({ key: 'shift+d', label: 'Theme', run: () => n++, reserved: true });
  reg.handle(key('D', { shiftKey: true }));
  reg.register({ key: 'space', label: 'Play', run: () => n++ });
  reg.handle(key(' ', { target: { tagName: 'BUTTON' } }));
  reg.handle(key(' '));
  assert.strictEqual(n, 2);
});

test('shortcuts leave arrow keys to sliders and selects', () => {
  const reg = APPS.shortcuts.create();
  let n = 0;
  reg.register({ key: 'arrowleft', label: 'Previous', run: () => n++ });
  reg.handle(key('ArrowLeft', { target: { tagName: 'INPUT', type: 'range' } }));
  reg.handle(key('ArrowLeft'));
  assert.strictEqual(n, 1);
});

test('theme follows saved value, then system, and persists changes', () => {
  const mem = new Map();
  const attrs = {};
  const classes = new Set();
  const env = {
    storage: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, v) },
    root: {
      setAttribute: (k, v) => { attrs[k] = v; },
      getAttribute: (k) => attrs[k] || null,
      classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) },
    },
    prefersDark: () => true,
  };
  const theme = APPS.theme.create(env);
  assert.strictEqual(theme.get(), 'dark');
  const seen = [];
  theme.onChange((t) => seen.push(t));
  theme.toggle();
  assert.strictEqual(theme.get(), 'light');
  assert.strictEqual(mem.get('apps-portfolio-theme'), 'light');
  assert.strictEqual(attrs['data-theme'], 'light');
  assert.ok(classes.has('light') && !classes.has('dark'));
  assert.deepStrictEqual(seen, ['light']);
});

test('ticker runs one loop, pauses while hidden and stops when empty', () => {
  const frames = [];
  let hidden = false;
  const ticker = APPS.core.ticker.create({
    raf: (fn) => frames.push(fn),
    caf: () => { frames.length = 0; },
    isHidden: () => hidden,
  });
  const dts = [];
  const a = ticker.add((dt) => dts.push(dt));
  const b = ticker.add(() => {});
  assert.strictEqual(frames.length, 1);
  frames.shift()(1000);
  frames.shift()(1500);
  assert.deepStrictEqual(dts, [0, 0.1]);
  hidden = true;
  ticker.sync();
  assert.strictEqual(frames.length, 0);
  hidden = false;
  ticker.sync();
  assert.strictEqual(frames.length, 1);
  a();
  b();
  assert.strictEqual(frames.length, 0);
});

test('Component releases listeners, timers and observers on destroy', async () => {
  const removed = [];
  const target = { addEventListener() {}, removeEventListener: (t) => removed.push(t) };
  const c = new APPS.core.Component(null);
  let fired = false;
  let disconnected = false;
  c.listen(target, 'click', () => {});
  c.later(() => { fired = true; }, 5);
  c.observe({ observe() {}, disconnect() { disconnected = true; } }, {});
  c.destroy();
  await new Promise((r) => setTimeout(r, 15));
  assert.deepStrictEqual(removed, ['click']);
  assert.strictEqual(fired, false);
  assert.strictEqual(disconnected, true);
});

test('chrome finds neighbouring live apps and wraps around', () => {
  const list = [{ id: 'a', status: 'live' }, { id: 'p', status: 'planned' }, { id: 'b', status: 'live' }];
  assert.strictEqual(APPS.layout.chrome.neighbor(list, 'a', 1).id, 'b');
  assert.strictEqual(APPS.layout.chrome.neighbor(list, 'a', -1).id, 'b');
  assert.strictEqual(APPS.layout.chrome.neighbor(list, null, 1).id, 'a');
  assert.strictEqual(APPS.layout.chrome.neighbor(list, null, -1).id, 'b');
  assert.strictEqual(APPS.layout.chrome.neighbor([], 'a', 1), null);
  // External entries have no app chrome to come back through, so arrows skip them.
  const withExternal = list.concat({ id: 'x', status: 'live', external: true });
  assert.strictEqual(APPS.layout.chrome.neighbor(withExternal, 'b', 1).id, 'a');
});

test('services are also reachable under APPS.services', () => {
  for (const name of ['Store', 'theme', 'shortcuts', 'toast']) {
    assert.ok(APPS[name]);
    assert.strictEqual(APPS.services[name], APPS[name]);
  }
});
