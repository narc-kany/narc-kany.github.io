'use strict';
// The simulator's portfolio apps: links out of the build, the avatar, the recommendation
// threads, and names that must never appear anywhere.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const repo = path.join(__dirname, '..', '..', '..');
const macos = path.join(repo, 'macos');
const src = (...p) => pathToFileURL(path.join(repo, 'macos-src', 'src', ...p)).href;

// Base64 so this file does not contain the names it guards against.
const BANNED = ['am90aGliYXN1', 'c21hcnQgYXVkaXQ=', 'aGFydXI='].map((b) => Buffer.from(b, 'base64').toString());

function walk(dir, keep) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== 'shots') out.push(...walk(p, keep)); }
    else if (keep(p)) out.push(p);
  }
  return out;
}

/* True if `relative` (from `from`) names an existing file with exactly this spelling. */
function existsExactly(from, relative) {
  const target = path.resolve(from, decodeURIComponent(relative));
  const parts = path.relative(repo, target).split(path.sep);
  let dir = repo;
  for (const part of parts) {
    if (!fs.existsSync(dir) || !fs.readdirSync(dir).includes(part)) return false;
    dir = path.join(dir, part);
  }
  return true;
}

test('the build\'s links to the site (project covers, apps, résumé, avatar) exist with the same case', () => {
  const refs = new Set();
  for (const file of walk(path.join(macos, 'assets'), (p) => p.endsWith('.js'))) {
    const text = fs.readFileSync(file, 'utf8');
    for (const m of text.matchAll(/["'`](\.\.?\/[^"'`?#\n]+?\.(?:png|jpe?g|webp|svg|html|pdf))["'`]/g)) refs.add(m[1]);
  }
  for (const want of ['./avatar.webp', '../assets/projects/Bhogar.png', '../apps/dag-visualizer/index.html', '../assets/Sivanesh - AIML Engineer.pdf']) {
    assert.ok(refs.has(want), `build references ${want}`);
  }
  assert.deepStrictEqual([...refs].filter((r) => !existsExactly(macos, r)), []);
});

test('the avatar is a small square WebP in the source and the build', () => {
  for (const dir of [path.join(repo, 'macos-src', 'public'), macos]) {
    const buf = fs.readFileSync(path.join(dir, 'avatar.webp'));
    assert.strictEqual(buf.toString('latin1', 0, 4), 'RIFF');
    assert.strictEqual(buf.toString('latin1', 8, 12), 'WEBP');
    assert.ok(buf.length < 80 * 1024, `under 80 KB (${buf.length})`);
    assert.strictEqual(buf.toString('latin1', 12, 16), 'VP8 ', 'lossy WebP');
    const w = buf.readUInt16LE(26) & 0x3fff;
    const h = buf.readUInt16LE(28) & 0x3fff;
    assert.deepStrictEqual([w, h], [512, 512]);
  }
});

test('no leftover names from the reference project in the build, the source or the tests', () => {
  const text = (p) => /\.(js|jsx|mjs|css|html|json|md|txt)$|NOTICE$/.test(p);
  const files = [
    ...walk(macos, text),
    ...walk(path.join(repo, 'macos-src', 'src'), text),
    path.join(repo, 'macos-src', 'NOTICE'),
    ...walk(path.join(repo, 'apps', 'tests'), text),
  ];
  assert.ok(files.length > 50, 'scanned the tree');
  const hits = files.filter((f) => {
    const t = fs.readFileSync(f, 'utf8').toLowerCase();
    return BANNED.some((b) => t.includes(b));
  });
  assert.deepStrictEqual(hits.map((f) => path.relative(repo, f)), []);
});

test('recommendation threads keep their order, and only the three LinkedIn ones are marked LinkedIn', async () => {
  const { threads, selfChat } = await import(src('data', 'recommendations.js'));
  assert.deepStrictEqual(threads.map((t) => t.name), [
    'Anish Goswami',
    'Gaurav Devarani',
    'dodi (Dope Digit)',
    'BITS Pilani Faculty Advisor',
    'Ramar Periyaraju',
    'Boopathy Kumar',
    'Inderpreet Singh Arora, PRINCE2®',
  ]);
  assert.deepStrictEqual(
    threads.filter((t) => t.kind === 'linkedin').map((t) => t.id),
    ['ramar-periyaraju', 'boopathy-kumar', 'inderpreet-singh-arora'],
  );
  for (const t of threads) {
    assert.strictEqual(t.badge.startsWith('LinkedIn Recommendation'), t.kind === 'linkedin', t.id);
    assert.ok(t.messages.length >= 2 && t.preview && t.role, t.id);
  }
  assert.strictEqual(selfChat.chips.length, 6);
});
