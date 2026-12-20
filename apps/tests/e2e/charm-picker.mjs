// Switching the simulator's hanging charm: the picker, its triggers, and the rope underneath.
import assert from 'node:assert';
import { CHARMS as REGISTRY } from '../../../macos-src/src/components/dhristi/charms.js';

const CHARMS = REGISTRY.map((c) => c.id);

export default async function charmPicker({ test, site, shot, complete, frame, doc, has, click, unlock, geo, hitAt, wait, ownErrorsOnly }) {
  const charmBox = geo('#dhristi-charm');
  const picker = has('#charm-picker');
  const shown = (id) => `${doc}.querySelector("#dhristi-charm")?.getAttribute("src") === "${REGISTRY.find((c) => c.id === id).src}" && ${doc}.querySelector("#dhristi-charm").naturalWidth > 0`;
  const idle = (page) => page.waitFor(`${doc}.querySelector("#dhristi-layer")?.dataset.loop === "idle"`, 20000);
  const saved = (page) => page.eval(`document.querySelector("${frame}").contentWindow.localStorage.getItem("os_dhristi_charm")`);
  const focused = (page) => page.eval(`${doc}.activeElement.id || ${doc}.activeElement.dataset.charm`);
  const open = async (page, { motion = 'no-preference' } = {}) => {
    await page.emulate('dark', { motion });
    await page.goto(site, complete);
    await page.click('#macos-launch');
    await unlock(page);
    await page.waitFor(`${doc}.querySelector("#dhristi-charm")?.naturalWidth > 0`, 15000);
  };
  const reopen = async (page) => {
    await page.click('#macos-close');
    await page.click('#macos-launch');
    await unlock(page);
  };
  const pickerFits = (page, w, h) => page.eval(`(() => {
    const f = document.querySelector("${frame}").getBoundingClientRect();
    const p = ${doc}.querySelector("#charm-picker").getBoundingClientRect(), bar = ${doc}.querySelector("[data-menubar]").getBoundingClientRect(), dock = ${doc}.querySelector('img[alt="Finder"]').getBoundingClientRect();
    return p.left >= 0 && p.right <= ${w} && p.top >= bar.bottom && p.bottom <= dock.top && p.bottom <= ${h};
  })()`);

  await test('charm picker: every charm hangs on the thread, swings and settles', async (page) => {
    await page.viewport(1280, 800);
    await open(page);
    await page.eval(`(() => { const w = document.querySelector("${frame}").contentWindow; const raf = w.requestAnimationFrame.bind(w); w.__perFrame = new Map(); w.requestAnimationFrame = (cb) => raf((t) => { if (cb.name === "__charmFrame" || /sleeping/.test(String(cb))) w.__perFrame.set(t, (w.__perFrame.get(t) ?? 0) + 1); cb(t); }); })()`);
    await click(page, '#dhristi-toggle');
    await page.waitFor(picker);
    assert.deepStrictEqual(await page.eval(`[...${doc}.querySelectorAll("#charm-picker [data-charm]")].map((b) => b.dataset.charm)`), CHARMS);
    assert.deepStrictEqual(await page.eval(`[...${doc}.querySelectorAll("#charm-picker img")].map((i) => i.getAttribute("src"))`), REGISTRY.map((c) => c.src), 'thumbnails use the registry paths');
    await page.waitFor(`[...${doc}.querySelectorAll("#charm-picker img")].every((i) => i.naturalWidth > 0)`, 15000);
    assert.strictEqual(await focused(page), CHARMS[0], 'focus starts on the current charm');
    for (const id of [...CHARMS.slice(1), CHARMS[0]]) {
      await click(page, `#charm-picker [data-charm="${id}"]`);
      await page.waitFor(shown(id));
      assert.deepStrictEqual(await page.eval(`[...${doc}.querySelectorAll('#charm-picker [aria-checked="true"]')].map((b) => b.dataset.charm)`), [id], 'one marked charm');
      assert.strictEqual(await saved(page), id);
      await idle(page);
      const rest = await charmBox(page);
      const knot = await page.eval(`(() => { const f = document.querySelector("${frame}").getBoundingClientRect(); const k = [...${doc}.querySelectorAll("#dhristi-layer circle")].pop().getBoundingClientRect(); return { x: f.left + k.left + k.width / 2, y: f.top + k.top + k.height / 2 }; })()`);
      assert.ok(Math.abs(rest.x - knot.x) < 1.5 && knot.y - rest.top >= -1 && knot.y - rest.top <= 9, `${id} hangs from the knot`);
      const pick = await geo('#charm-picker')(page);
      assert.ok(pick.right <= rest.left || pick.left >= rest.right, `${id} stays in view beside the picker`);
      assert.ok(rest.bottom < (await geo('img[alt="Finder"]')(page)).top, `${id} clears the Dock`);
      await shot('charm-' + id, page);
      await page.drag([[rest.x, rest.y], [rest.x + 40, rest.y + 5], [rest.x + 80, rest.y + 10]]);
      const xs = [];
      for (let i = 0; i < 12; i++) { xs.push((await charmBox(page)).x - rest.x); await wait(page, 30); }
      assert.ok(Math.max(...xs) - Math.min(...xs) > 15, `${id} swings after switching (${xs.map(Math.round)})`);
    }
    const loops = await page.eval(`Math.max(0, ...document.querySelector("${frame}").contentWindow.__perFrame.values())`);
    assert.strictEqual(loops, 1, 'one physics loop, however many switches');
    ownErrorsOnly(page);
  });

  await test('charm picker: the gold ring and every bead move with the thread', async (page) => {
    await open(page);
    await idle(page);
    // Measured from the anchor: the menu bar icon shifts a little when the clock's minute changes.
    const circles = () => page.eval(`(() => { const l = ${doc}.querySelector("#dhristi-layer"), x = parseFloat(l.dataset.anchor); return [...l.querySelectorAll("circle")].map((c) => Number(c.getAttribute("cx")) - x); })()`);
    const rest = await circles();
    assert.strictEqual(rest.length, 5);
    const c = await charmBox(page);
    await page.drag([[c.x, c.y], [c.x + 40, c.y - 10], [c.x + 90, c.y - 30]]);
    const moved = rest.map(() => 0);
    for (let i = 0; i < 15; i++) { (await circles()).forEach((x, n) => (moved[n] = Math.max(moved[n], Math.abs(x - rest[n])))); await wait(page, 30); }
    assert.ok(moved.every((m) => m > 2), `ring, beads and knot all move (${moved.map((m) => m.toFixed(1))})`);
    await idle(page);
    (await circles()).forEach((x, n) => assert.ok(Math.abs(x - rest[n]) < 0.5, 'back at rest'));
    ownErrorsOnly(page);
  });

  await test('charm picker: a tap opens it even mid-swing, a drag does not; Escape and outside presses close it', async (page) => {
    await page.viewport(1280, 800);
    await open(page);
    await idle(page);
    let c = await charmBox(page);
    await page.drag([[c.x, c.y], [c.x + 40, c.y], [c.x + 90, c.y + 10]]);
    assert.strictEqual(await page.eval(picker), false, 'a throw does not open it');
    // It keeps moving while the press is on its way, so a press may land beside it: aim again.
    let swinging = false;
    for (let i = 0; i < 10 && !(await page.eval(picker)); i++) {
      await wait(page, 100);
      c = await charmBox(page);
      swinging = (await page.eval(`${doc}.querySelector("#dhristi-layer").dataset.loop`)) === 'running';
      await page.clickAt(c.x, c.y);
      await wait(page, 60);
    }
    assert.ok(swinging && (await page.eval(picker)), 'a tap on the swinging charm opens it');
    await page.press('Escape');
    await page.waitFor(`!(${picker})`);

    await idle(page);
    c = await charmBox(page);
    await page.drag([[c.x, c.y], [c.x + 4, c.y + 3]]); // 5px: still a tap
    await page.waitFor(picker);
    await page.press('Escape');

    // Over a window, and closed by a press inside it.
    await click(page, 'img[alt="Finder"]');
    await page.waitFor(has('.window-drag-handle'), 15000);
    await wait(page, 800);
    await click(page, '#dhristi-toggle');
    await page.waitFor(picker);
    const p = await geo('#charm-picker')(page);
    assert.ok(await page.eval(`Boolean(${doc}.elementFromPoint(${p.x}, ${p.y}).closest("#charm-picker"))`), 'above the window');
    const handle = await geo('.window-drag-handle')(page);
    const inWindow = [handle.left + 20, handle.y + 60];
    assert.strictEqual(await hitAt(page, ...inWindow), 'window');
    await page.clickAt(...inWindow);
    await page.waitFor(`!(${picker})`);

    // A press inside an app's frame never reaches the desktop, only its focus change does.
    await click(page, '#dhristi-toggle');
    await page.waitFor(picker);
    await page.eval(`(() => { const d = ${doc}; const i = d.createElement("iframe"); i.id = "probe"; i.style.cssText = "position:fixed;left:20px;top:300px;width:120px;height:120px;z-index:99999"; i.srcdoc = "<input autofocus>"; d.body.append(i); })()`);
    await wait(page, 400);
    if (await page.eval(picker)) await page.clickAt(60, 340);
    await page.waitFor(`!(${picker})`);

    // The lock screen: nothing of it remains, and it stays closed after unlocking.
    await click(page, '#dhristi-toggle');
    await page.waitFor(picker);
    await page.eval(`document.querySelector("${frame}").contentWindow.dispatchEvent(new (document.querySelector("${frame}").contentWindow.KeyboardEvent)("keydown", { key: "q", ctrlKey: true, metaKey: true, bubbles: true }))`);
    if (!(await page.eval(has('[data-stage="lock"]')))) {
      await click(page, '#system-menu');
      await page.waitFor(has('#lock-screen-item'));
      await click(page, '#lock-screen-item');
    }
    await page.waitFor(has('[data-stage="lock"]'));
    assert.strictEqual(await page.eval(picker), false);
    await unlock(page);
    assert.strictEqual(await page.eval(picker), false);
    ownErrorsOnly(page);
  });

  await test('charm picker: keyboard, and choosing while hidden shows the charm', async (page) => {
    await open(page, { motion: 'reduce' });
    await page.eval(`${doc}.querySelector("#dhristi-charm").focus()`);
    await page.press('Enter');
    await page.waitFor(picker);
    await page.press('ArrowRight');
    assert.strictEqual(await focused(page), CHARMS[1]);
    await page.press('ArrowDown');
    assert.strictEqual(await focused(page), CHARMS[4]);
    await page.press('Enter');
    await page.waitFor(shown('ghanta'));
    await page.press('Escape');
    await page.waitFor(`!(${picker})`);
    assert.strictEqual(await focused(page), 'dhristi-charm', 'focus returns to the charm');

    await click(page, '#dhristi-toggle');
    await click(page, '#charm-visibility');
    await page.waitFor(`!${doc}.querySelector("#dhristi-layer")`);
    await click(page, '#charm-picker [data-charm="hamsa"]');
    await page.waitFor(shown('hamsa'));
    assert.strictEqual(await page.eval(`document.querySelector("${frame}").contentWindow.localStorage.getItem("os_dhristi_visible")`), 'true');
    ownErrorsOnly(page);
  });

  await test('charm picker: fast clicks end on the last one, a broken image keeps the charm, and reload remembers', async (page) => {
    // Preloads only: nazar is slowest, then daruma; hamsa's file is missing.
    await page.inject(`if (location.pathname.includes("/macos/")) {
      window.__warnings = []; const warn = console.warn; console.warn = (...a) => { __warnings.push(a.join(" ")); warn(...a); };
      const Native = window.Image, src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
      window.Image = function () { const i = new Native(); Object.defineProperty(i, "src", { set(v) {
        const delay = v.includes("nazar") ? 900 : v.includes("daruma") ? 500 : 0;
        setTimeout(() => src.set.call(i, v.replace("hamsa", "missing")), delay);
      } }); return i; };
    }`);
    await open(page, { motion: 'reduce' });
    await click(page, '#dhristi-toggle');
    for (const id of ['nazar', 'daruma', 'horseshoe']) await click(page, `#charm-picker [data-charm="${id}"]`);
    await page.waitFor(shown('horseshoe'));
    await wait(page, 1200);
    assert.ok(await page.eval(shown('horseshoe')), 'late loads do not win');

    await click(page, '#charm-picker [data-charm="hamsa"]');
    await page.waitFor(`document.querySelector("${frame}").contentWindow.__warnings.some((w) => /hamsa/.test(w) && /http.*\\/macos\\/dhristi\\//.test(w))`);
    assert.ok(await page.eval(shown('horseshoe')), 'the last good charm stays');
    assert.strictEqual(await saved(page), 'horseshoe');
    page.errors.splice(0, page.errors.length, ...page.errors.filter((e) => !/missing\.webp/.test(e)));

    await reopen(page);
    await page.waitFor(shown('horseshoe'));
    await page.eval(`document.querySelector("${frame}").contentWindow.localStorage.setItem("os_dhristi_charm", "retired-charm")`);
    await reopen(page);
    await page.waitFor(shown(CHARMS[0]));
    assert.strictEqual(await saved(page), CHARMS[0], 'the stale choice is overwritten');
    ownErrorsOnly(page);
  });

  await test('charm picker: fits narrow and wide screens, and works by touch', async (page) => {
    for (const [w, h] of [[1920, 1080], [1280, 720], [768, 1024], [360, 640], [390, 780]]) {
      await page.viewport(w, h);
      await open(page, { motion: 'reduce' });
      await click(page, '#dhristi-toggle');
      await page.waitFor(picker);
      assert.ok(await pickerFits(page, w, h), `inside the screen at ${w}`);
      await shot('charm-picker-' + w, page);
    }
    await page.touch();
    await open(page);
    let c = await charmBox(page);
    await page.tap(c.x, c.y); // still swaying from its arrival
    await page.waitFor(picker);
    const option = await geo('#charm-picker [data-charm="nimbu-mirchi"]')(page);
    await page.tap(option.x, option.y);
    await page.waitFor(shown('nimbu-mirchi'));
    await page.tap(30, 300);
    await page.waitFor(`!(${picker})`);
    ownErrorsOnly(page);
  });
}
