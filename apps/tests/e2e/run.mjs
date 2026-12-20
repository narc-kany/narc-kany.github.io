// Smoke tests for the catalogue and every live app, plus each app's *.e2e.mjs spec.
// Usage: node tests/e2e/run.mjs [app-id ...] [--shots]
import assert from 'node:assert';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch } from './cdp.mjs';
import blogsHud from './blogs-hud.mjs';
import macos from './macos.mjs';
import projects from './projects.mjs';
import solar from './solar.mjs';
import { startServer } from '../../tools/serve.mjs';

const appsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const artifacts = path.join(appsDir, 'tests', 'e2e', 'artifacts');
const catalogue = createRequire(import.meta.url)('../../../assets/js/apps.js');

const args = process.argv.slice(2);
const shots = args.includes('--shots');
const only = args.filter((a) => !a.startsWith('--'));
// External entries (the desktop simulator) have their own suite in macos.mjs.
const live = catalogue.filter((a) => a.status === 'live' && !a.external);
const unknown = only.filter((id) => !live.some((a) => a.id === id));
if (unknown.length) {
  console.error('Unknown app id: ' + unknown.join(', '));
  process.exit(1);
}
const apps = only.length ? live.filter((a) => only.includes(a.id)) : live;

const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}/apps/`;
const browser = await launch();
let failed = 0;

async function test(name, fn) {
  const page = await browser.newPage();
  try {
    await fn(page);
    // Let late errors arrive before judging.
    await page.eval('new Promise((r) => setTimeout(r, 50))');
    assert.deepStrictEqual(page.errors, [], 'page errors');
    console.log('  ok    ' + name);
  } catch (error) {
    failed++;
    console.log('  FAIL  ' + name + '\n        ' + String(error.message).split('\n').join('\n        '));
    if (page.errors.length) console.log('        ' + page.errors.join('\n        '));
  } finally {
    await page.close().catch(() => {});
  }
}

const theme = 'document.documentElement.getAttribute("data-theme")';
const helpOpen = 'document.getElementById("app-help").open';
const visibleCards = '[data-card]:not([hidden])';

async function checkShell(page) {
  const start = await page.eval(theme);
  const other = start === 'dark' ? 'light' : 'dark';
  await page.click('#app-theme');
  assert.strictEqual(await page.eval(theme), other, 'theme button toggles');
  await page.reload();
  assert.strictEqual(await page.eval(theme), other, 'theme survives reload');
  await page.press('D', { shift: true });
  assert.strictEqual(await page.eval(theme), start, 'shift+d toggles');
  await page.press('?', { shift: true });
  assert.ok(await page.eval(helpOpen), '? opens help');
  assert.ok((await page.count('#app-help kbd')) >= 4);
  await page.press('Escape');
  await page.waitFor('!' + helpOpen);
  await page.click('#app-help-open');
  assert.ok(await page.eval(helpOpen), 'help button opens help');
  await page.press('Escape');
}

try {
  if (!only.length) {
    console.log('catalogue');
    await test('loads, follows the system theme, and the shell works', async (page) => {
      await page.emulate('dark');
      await page.goto(base + 'index.html');
      assert.strictEqual(await page.eval(theme), 'dark', 'nothing saved: follow system');
      assert.strictEqual(await page.count('[data-card]'), catalogue.length);
      await checkShell(page);
    });

    await test('search and category filters', async (page) => {
      await page.goto(base + 'index.html');
      await page.press('/');
      assert.strictEqual(await page.eval('document.activeElement.id'), 'app-search');
      await page.type('#app-search', 'attention');
      assert.strictEqual(await page.count(visibleCards), 1);
      await page.type('#app-search', 'zzzz');
      assert.strictEqual(await page.count(visibleCards), 0);
      await page.click('#app-reset');
      assert.strictEqual(await page.count(visibleCards), catalogue.length);
      await page.click('[data-category="Systems"]');
      assert.strictEqual(await page.count(visibleCards), catalogue.filter((a) => a.category === 'Systems').length);
      await page.click('[data-category="all"]');
      assert.strictEqual(await page.count(visibleCards), catalogue.length);
    });

    await test('a card opens its app, and [ ] move between apps', async (page) => {
      await page.goto(base + 'index.html');
      await page.click(`[data-card="${live[0].id}"] a`);
      await page.waitFor(`document.body.dataset.app === "${live[0].id}" && document.documentElement.hasAttribute("data-app-ready")`);
      await page.press(']');
      await page.waitFor(`document.body.dataset.app === "${live[1 % live.length].id}" && document.documentElement.hasAttribute("data-app-ready")`);
      await page.press('[');
      await page.waitFor(`document.body.dataset.app === "${live[0].id}"`);
    });

    await test('the main site links here, stays dark, and leaves the saved theme alone', async (page) => {
      const site = new URL('../index.html', base).href;
      const complete = 'document.readyState === "complete"';
      await page.emulate('light');
      await page.goto(site, complete);
      // First visit of this browser: the next page cannot draw until the planets' shaders are compiled.
      await page.waitFor('document.getElementById("spaceViewport").dataset.planets === "webgl"', 120000);
      assert.strictEqual(await page.eval('getComputedStyle(document.documentElement).colorScheme'), 'dark');
      // The link is in the Contact section.
      const visit = async () => {
        await page.eval('window.SolarPortfolio.goTo("contact")');
        await page.waitFor('document.querySelector(".is-front [aria-label=\'Open Contact\']")', 20000);
        await page.eval('document.querySelector(".is-front .ux-more-btn").click()');
        await page.click('#panel-contact a[href="apps/index.html"]');
      };
      await visit();
      await page.waitFor('document.documentElement.hasAttribute("data-app-ready")');
      assert.strictEqual(await page.eval(theme), 'light', 'the catalogue still follows the system');
      await page.click('#app-theme');
      await page.goto(site, complete);
      await visit();
      await page.waitFor('document.documentElement.hasAttribute("data-app-ready")');
      assert.strictEqual(await page.eval(theme), 'dark', 'the choice survives a visit to the main page');
    });

    await test('fits a phone screen without sideways scrolling', async (page) => {
      await page.viewport(360, 740);
      await page.goto(base + 'index.html');
      assert.ok((await page.eval('document.documentElement.scrollWidth')) <= 360);
    });

    await test('header controls stay inside the viewport at every width', async (page) => {
      for (const width of [360, 800, 1280, 1920]) {
        await page.viewport(width, 800);
        await page.goto(base + 'index.html');
        const right = await page.eval('Math.max(...[...document.querySelectorAll(".topbar button")].map((b) => b.getBoundingClientRect().right))');
        const edge = await page.eval('document.documentElement.clientWidth');
        assert.ok(right <= edge - 12, `theme button clipped at ${width}: ${right} of ${edge}`);
      }
    });

    await test('every app is visible on load, with a launch indicator', async (page) => {
      await page.goto(base + 'index.html');
      await page.click('[data-category="AI"]');
      await page.reload();
      assert.strictEqual(await page.eval('document.querySelector(\'[aria-pressed="true"]\').dataset.category'), 'all');
      assert.strictEqual(await page.count(visibleCards), catalogue.length);
      assert.strictEqual(await page.count('.app-card-launch'), catalogue.length);
      assert.strictEqual(await page.text('.home-back'), '← Back to Portfolio');
      assert.ok(await page.eval('document.fonts.check(\'16px "Bebas Neue"\') && document.fonts.check(\'16px "DM Mono"\')'));
      assert.ok(await page.eval('[...document.fonts].filter((f) => f.status === "loaded").length >= 2'), 'fonts must actually load');
    });

    await test('the simulator card opens the simulator', async (page) => {
      await page.goto(base + 'index.html');
      await page.click('[data-card="desktop-simulator"] a');
      await page.waitFor('location.pathname.endsWith("/macos/index.html") && document.getElementById("root")?.childElementCount > 0', 15000);
    });
  }

  for (const app of apps) {
    console.log(app.id);
    await test('smoke: loads and the shell works', async (page) => {
      await page.goto(base + app.path);
      assert.strictEqual(await page.eval('document.body.dataset.app'), app.id);
      assert.strictEqual(await page.text('.topbar-title'), app.name);
      await checkShell(page);
    });
    await test('spec', async (page) => {
      const spec = await import(pathToFileURL(path.join(appsDir, app.id, 'tests', app.id + '.e2e.mjs')).href);
      await page.goto(base + app.path);
      await spec.default({ page, assert });
    });
    await test('fits a phone screen without sideways scrolling', async (page) => {
      await page.viewport(360, 740);
      await page.goto(base + app.path);
      assert.ok((await page.eval('document.documentElement.scrollWidth')) <= 360);
    });
  }

  if (!only.length) {
    console.log('desktop simulator');
    // Screenshots of the viewport only, so fixed layers appear where a visitor sees them.
    const shot = async (name, page) => {
      if (!shots) return;
      await mkdir(artifacts, { recursive: true });
      await writeFile(path.join(artifacts, name + '.png'), await page.screenshot({ full: false }));
    };
    await macos({ test, base, shot });
    console.log('solar system');
    await solar({ test, base, shot });
    console.log('projects shelf');
    await projects({ test, base, shot });
    console.log('blogs shelf, logo and updates bar');
    await blogsHud({ test, base, shot });
  }

  console.log('file://');
  const pages = [...(only.length ? [] : ['index.html']), ...apps.map((a) => a.path)];
  for (const relative of pages) {
    await test(relative, async (page) => {
      await page.goto(pathToFileURL(path.join(appsDir, relative)).href);
      assert.ok(await page.count('.topbar'), 'chrome rendered');
      assert.ok(await page.eval('getComputedStyle(document.documentElement).getPropertyValue("--app-color-bg").trim() !== ""'), 'CSS loaded');
    });
  }

  if (shots) {
    await mkdir(artifacts, { recursive: true });
    const targets = [...(only.length ? [] : [['catalogue', 'index.html']]), ...apps.map((a) => [a.id, a.path])];
    for (const [name, relative] of targets) {
      for (const scheme of ['light', 'dark']) {
        await test(`screenshot ${name} ${scheme}`, async (page) => {
          await page.emulate(scheme);
          await page.goto(base + relative);
          await writeFile(path.join(artifacts, `${name}-${scheme}.png`), await page.screenshot());
        });
      }
    }
  }
} finally {
  await browser.close();
  server.close();
}

console.log(failed ? `\n${failed} failed` : '\nall passed');
process.exit(failed ? 1 : 0);
