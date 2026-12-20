'use strict';
// GitHub Pages matches file names case-sensitively; Windows and macOS do not. A path with the wrong
// case loads locally and breaks live, so every local reference must match a real name exactly.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const repo = path.join(__dirname, '..', '..', '..');

/* True if `relative` (from `from`) names an existing file with exactly this spelling. */
function existsExactly(from, relative) {
  const target = path.resolve(from, decodeURIComponent(relative.split(/[?#]/)[0]));
  const parts = path.relative(repo, target).split(path.sep);
  let dir = repo;
  for (const part of parts) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory() || !fs.readdirSync(dir).includes(part)) return false;
    dir = path.join(dir, part);
  }
  return true;
}

const isLocal = (ref) => ref && !/^(?:[a-z]+:|\/\/|#|data:)/i.test(ref);
const missing = (from, refs) => [...new Set(refs)].filter(isLocal).filter((r) => !existsExactly(from, r));

test('the main page and both shelves only reference files that exist with the same case', () => {
  const html = fs.readFileSync(path.join(repo, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
  const context = { window: {} };
  for (const file of ['projects-data.js', 'blogs-data.js']) vm.runInNewContext(fs.readFileSync(path.join(repo, file), 'utf8'), context);
  const { PROJECTS_DATA, BLOGS_DATA } = context.window;
  assert.strictEqual(PROJECTS_DATA.length, 9, 'nine projects');
  assert.strictEqual(BLOGS_DATA.length, 9, 'nine blogs');
  const images = [...PROJECTS_DATA, ...BLOGS_DATA].map((item) => item.image);
  assert.deepStrictEqual(missing(repo, [...refs, ...images]), []);
});

test('the desktop simulator build only references files that exist with the same case', () => {
  const dir = path.join(repo, 'macos');
  const sources = ['index.html', ...fs.readdirSync(path.join(dir, 'assets')).map((f) => 'assets/' + f)];
  const refs = [];
  for (const file of sources) {
    const text = fs.readFileSync(path.join(dir, file), 'utf8');
    for (const m of text.matchAll(/["'`(](?:\.\/)?((?:icons|Wallpaper|images|assets|dhristi)\/[^"'`()?#\s]+\.(?:png|jpe?g|webp|svg|gif|js|css|mp3|mp4))/g)) refs.push(m[1]);
  }
  // Upstream lists a depth preset for a wallpaper it never shipped; it is a lookup key, never loaded.
  const KNOWN_KEYS = ['Wallpaper/depth-mountain-peak.png'];
  assert.ok(refs.length > 50, 'found the simulator references');
  assert.strictEqual(new Set(refs.filter((r) => r.startsWith('dhristi/'))).size, 10, 'ten hanging charms');
  assert.deepStrictEqual(missing(dir, refs).filter((r) => !KNOWN_KEYS.includes(r)), []);
});
