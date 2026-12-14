'use strict';
// The simulator's personal apps: data that must stay true (years, places, the /apps/ count),
// every Dock icon wired to something, and none of the template's sample people or places.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const repo = path.join(__dirname, '..', '..', '..');
const srcDir = path.join(repo, 'macos-src', 'src');
const src = (...p) => pathToFileURL(path.join(srcDir, ...p)).href;
const read = (...p) => fs.readFileSync(path.join(srcDir, ...p), 'utf8');

test('years of experience are derived from the June 2018 start, not typed', async () => {
  const { yearsSince, profile } = await import(src('data', 'portfolio.js'));
  const start = new Date(2018, 5, 1);
  assert.strictEqual(yearsSince(start, new Date(2026, 4, 31)), 7, 'May 2026: still 7');
  assert.strictEqual(yearsSince(start, new Date(2026, 5, 1)), 8, 'June 2026: 8');
  assert.strictEqual(yearsSince(start, new Date(2026, 11, 14)), 8);
  assert.match(profile.experienceYears, /^\d+\+$/);
  assert.ok(!/\b7\+ years\b/.test(read('data', 'chat.js')), 'chat no longer hardcodes 7+');
});

test('maps: Chennai home base, Hyderabad hub, Dubai next, with real distance and time zones', async () => {
  const { places, distanceKm, tzDelta } = await import(src('data', 'portfolio.js'));
  assert.deepStrictEqual(places.map((p) => p.name), ['Chennai, India', 'Hyderabad, India', 'Dubai, UAE']);
  const [chennai, , dubai] = places;
  const km = distanceKm(chennai, dubai);
  assert.ok(km > 2900 && km < 3000, `Chennai → Dubai great circle ≈ 2,944 km (${Math.round(km)})`);
  assert.strictEqual(tzDelta(chennai, dubai), '1h 30m behind');
  assert.strictEqual(chennai.tz.offset, 'UTC+5:30');
  assert.strictEqual(dubai.tz.offset, 'UTC+4');
  assert.match(chennai.note, /EXL Service · BITS Pilani M\.Tech\. AI\/ML/);
  assert.ok(!/nominatim|openstreetmap|f4map|navigator\.geolocation|\bfetch\(|<iframe/.test(read('app', 'Maps.jsx')), 'Maps makes no lookups');
});

test('the simulator lists exactly the live, non-external apps of the /apps/ catalogue', async () => {
  const catalogue = require(path.join(repo, 'assets', 'js', 'apps.js'));
  const { apps } = await import(src('data', 'portfolio.js'));
  const live = catalogue.filter((a) => a.status === 'live' && !a.external).map((a) => a.id).sort();
  assert.deepStrictEqual(apps.map((a) => a.id).sort(), live);
  for (const a of apps) assert.ok(fs.existsSync(path.join(repo, 'macos', a.url)), a.url);
});

test('every Dock and Launchpad app is wired: no no-op actions, no Folder placeholder', () => {
  const registry = read('app', 'registry.jsx');
  const dock = read('components', 'Dock.jsx');
  const ids = [...registry.matchAll(/^\s+app\("(\w+)", "[^"]+", \(\) => <Lazy\w+/gm)].map((m) => m[1]);
  assert.deepStrictEqual(ids, [
    'Finder', 'Launchpad', 'Safari', 'Messages', 'Mail', 'Maps', 'Photos', 'FaceTime', 'Phone', 'Calendar',
    'Contacts', 'Notes', 'Terminal', 'Reminders', 'Music', 'Podcasts', 'TV', 'AppStore', 'Pages', 'Numbers',
    'Keynote', 'Settings',
  ]);
  assert.ok(!/action:\s*\(\)\s*=>\s*\{\s*\}/.test(dock + registry + read('app', 'Launchpad.jsx')), 'no empty actions');
  assert.ok(!/"Folder"/.test(dock + registry), 'no generic Folder entry in the Dock');
  assert.ok(/MAIN_APPS/.test(dock) && /ALL_APPS/.test(read('app', 'Launchpad.jsx')), 'both read the registry');
  // Projects, Apps and Resume are desktop shortcuts, not Dock entries.
  for (const id of ['Projects', 'Apps', 'Resume']) assert.ok(!new RegExp(`app\\("${id}"`).test(registry), id);
  assert.match(read('components', 'DesktopShortcuts.jsx'), /"projects"[\s\S]*"apps"[\s\S]*"resume"/);
});

test('no sample people, numbers or places from the template outside Photos', () => {
  // Photos (Gallary.jsx) and its wallpaper names are left exactly as they were, by request.
  const keep = new Set(['Gallary.jsx', 'depthWallpapers.js', 'wallpapers.js']);
  const walk = (dir) =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) return walk(p);
      return /\.(jsx?|mjs)$/.test(e.name) && !keep.has(e.name) ? [p] : [];
    });
  const PLACEHOLDERS = [
    /\(919\) 555-/, /555-0\d{3}/, /@icloud\.com/i, /\+1 \(415\)/, /Golden Gate Bridge/, /Eiffel/i,
    /Spring cleaning/, /Volunteer project/, /Email draft to Brian/, /Edit speaker notes/, /Cupertino/,
    /\bSPCX\b/, /Dinner at the Ricos/, /Guillermo/, /Rigo Rangel/, /Liz Dizon/, /Mayuri/, /Lorem ipsum/i,
  ];
  const hits = [];
  for (const f of walk(srcDir)) {
    const text = fs.readFileSync(f, 'utf8');
    for (const re of PLACEHOLDERS) if (re.test(text)) hits.push(`${path.relative(srcDir, f)}: ${re}`);
  }
  assert.deepStrictEqual(hits, []);
});

test('Contacts publishes contact details for Sivanesh only', async () => {
  const { contactPeople, profile } = await import(src('data', 'portfolio.js'));
  assert.deepStrictEqual(contactPeople.map((p) => p.name), [
    'Anish Goswami', 'Gaurav Devarani', 'Ramar Periyaraju', 'Boopathy Kumar', 'Inderpreet Singh Arora',
  ]);
  for (const p of contactPeople) assert.deepStrictEqual(Object.keys(p).sort(), ['id', 'name', 'relation', 'role']);
  const contacts = read('app', 'Contacts.jsx');
  const emails = [...contacts.matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map((m) => m[0]);
  assert.deepStrictEqual(emails, [], 'no hardcoded addresses: the only one comes from profile');
  assert.ok(profile.email.includes('@'));
});

test('calendar milestones are real dates or explicitly undated, never invented days', async () => {
  const { milestones, undatedMilestones } = await import(src('data', 'portfolio.js'));
  for (const m of milestones) assert.match(m.date, /^\d{4}(-(0[1-9]|1[0-2]))?$/, m.id);
  assert.deepStrictEqual(
    undatedMilestones.map((m) => m.id),
    ['sentinel', 'jev', 'patent', 'dodi', 'dubai'],
  );
  for (const m of undatedMilestones) assert.strictEqual(m.date, undefined, m.id);
});

test('reminders carry the active build & ship list', async () => {
  const { buildList } = await import(src('data', 'portfolio.js'));
  assert.deepStrictEqual(buildList.map((b) => b.title), [
    'PDF Extractor Pro (pdfx-mcp)', 'DAG Orchestrator', 'Sahadeva VTRG Compiler', 'Sutra MCP Marketplace', 'Garuda EHS Vision',
  ]);
});
