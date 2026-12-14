'use strict';
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', '..', 'tools', 'build.mjs')).href);

const EVIL = [{
  id: 'x', name: '<b>"X"</b>', path: 'x/index.html', category: 'AI', icon: '*', accent: '#000000',
  summary: '</script><img>', tags: ['a&b'], status: 'live',
}];

test('generated regions escape catalogue text in HTML and JSON-LD', async () => {
  const { regions } = await load();
  const out = regions(EVIL);
  assert.ok(!out.cards.includes('<b>') && !out.cards.includes('<img>'));
  assert.ok(out.cards.includes('href="x/index.html"'));
  assert.strictEqual(out.jsonld.match(/<\/script>/g).length, 1);
});

test('planned apps are listed without a link', async () => {
  const { regions } = await load();
  const out = regions([Object.assign({}, EVIL[0], { status: 'planned' })]);
  assert.ok(!out.cards.includes('href='));
  assert.ok(out.cards.includes('Planned'));
});

test('external entries resolve to a clean absolute URL and every live card shows Launch', async () => {
  const { regions } = await load();
  const out = regions([Object.assign({}, EVIL[0], { path: '../macos/index.html', external: true })]);
  assert.ok(out.jsonld.includes('"url":"https://narc-kany.github.io/macos/index.html"'));
  assert.ok(out.cards.includes('href="../macos/index.html"') && out.cards.includes('Launch'));
  assert.ok(!regions([Object.assign({}, EVIL[0], { status: 'planned' })]).cards.includes('Launch'));
});

test('inject replaces marker content idempotently and rejects missing markers', async () => {
  const { inject } = await load();
  const html = 'a\n  <!-- gen:start:x -->\nold\n  <!-- gen:end:x -->\nb';
  const once = inject(html, { x: 'new $& value' });
  assert.ok(once.includes('new $& value') && !once.includes('old'));
  assert.strictEqual(inject(once, { x: 'new $& value' }), once);
  assert.throws(() => inject(html, { y: '' }), /gen:start:y/);
});
