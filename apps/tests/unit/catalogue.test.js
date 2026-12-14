'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const APPS = require('../load.cjs');
const catalogue = require('../../../assets/js/apps.js');

const appsDir = path.join(__dirname, '..', '..');

test('catalogue attaches to APPS without depending on the module registry', () => {
  assert.strictEqual(APPS.catalogue, catalogue);
  assert.ok(catalogue.length >= 2);
});

test('every entry matches the schema and ids are unique', () => {
  const ids = new Set();
  for (const app of catalogue) {
    for (const field of ['id', 'name', 'path', 'category', 'icon', 'accent', 'summary', 'status']) {
      assert.ok(typeof app[field] === 'string' && app[field], `${app.id}.${field}`);
    }
    assert.match(app.id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    // External entries live outside apps/ and must still point at a real page.
    if (app.external) assert.ok(fs.existsSync(path.join(appsDir, app.path)), `${app.id}: ${app.path}`);
    else assert.strictEqual(app.path, `${app.id}/index.html`);
    assert.match(app.accent, /^#[0-9a-f]{6}$/i);
    assert.ok(Array.isArray(app.tags) && app.tags.length);
    assert.ok(APPS.data.meta.SCHEMA_STATUSES.includes(app.status));
    assert.ok(!ids.has(app.id), `duplicate ${app.id}`);
    ids.add(app.id);
  }
});

test('the desktop simulator is listed and opens /macos/', () => {
  const app = catalogue.find((a) => a.id === 'desktop-simulator');
  assert.strictEqual(app.path, '../macos/index.html');
  assert.strictEqual(app.external, true);
});

test('every live app ships the standard files', () => {
  for (const app of catalogue.filter((a) => a.status === 'live' && !a.external)) {
    for (const file of ['index.html', 'README.md', `css/${app.id}.css`, 'js/main.js', `tests/${app.id}.test.js`, `tests/${app.id}.e2e.mjs`]) {
      assert.ok(fs.existsSync(path.join(appsDir, app.id, file)), `${app.id}/${file}`);
    }
  }
});

test('--app-* custom properties are defined only in tokens.css', () => {
  const tokens = path.join(appsDir, 'shared', 'css', 'tokens.css');
  const sources = fs.readdirSync(appsDir, { recursive: true })
    .map((f) => path.join(appsDir, String(f)))
    .filter((f) => /\.(css|js|mjs|html)$/.test(f) && f !== tokens && !/[\\/](dist|tests)[\\/]/.test(f));
  for (const file of sources) {
    const found = fs.readFileSync(file, 'utf8').match(/--app-[\w-]+\s*:|setProperty\('--app-[\w-]+/g);
    assert.strictEqual(found, null, `${path.relative(appsDir, file)}: ${found}`);
  }
});
