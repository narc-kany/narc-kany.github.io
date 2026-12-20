// The desktop simulator: launcher on the main site, lazy loading, its apps and both exits.
import assert from 'node:assert';
import charmPicker from './charm-picker.mjs';

const complete = 'document.readyState === "complete"';
const frame = '#macos-frame';
const doc = `document.querySelector("${frame}")?.contentDocument`;
const has = (selector) => `Boolean(${doc}?.querySelector(${JSON.stringify(selector)}))`;
const gone = `!document.querySelector("${frame}")`;
const FORBIDDEN = /ipapi\.co|open-meteo|nominatim|pagalworld|pagallworld|iclarified|low_res_TV/;

export default async function macos({ test, base, shot }) {
  const site = new URL('../index.html', base).href;
  // Third-party icons and photos may be unreachable; they are reported, not failed.
  const warnings = new Set();
  const ownErrorsOnly = (page) => {
    const external = (e) => /https?:\/\/(?!127\.0\.0\.1)/.test(e);
    for (const e of page.errors.filter(external)) warnings.add(e);
    page.errors.splice(0, page.errors.length, ...page.errors.filter((e) => !external(e)));
  };
  const click = (page, selector) => page.click(selector, { frame });
  const appear = (page, selector, timeout = 15000) => page.waitFor(has(selector), timeout);

  // Boot plays by itself; the lock screen takes any text, so the arrow alone unlocks.
  async function unlock(page, onLockScreen) {
    await page.waitFor(`${has('[data-stage="lock"]')} && ${has('#unlock-button')}`, 15000);
    if (onLockScreen) await onLockScreen();
    await page.eval('new Promise((r) => setTimeout(r, 300))');
    await click(page, '#unlock-button');
    await page.waitFor(has('[data-stage="desktop"]'), 15000);
    await appear(page, 'img[alt="Finder"]');
    await page.eval('new Promise((r) => setTimeout(r, 1500))');
  }

  await test('errors inside the simulator frame are seen by this harness', async (page) => {
    await page.goto(site, complete);
    await page.click('#macos-launch');
    await appear(page, 'button');
    await page.eval(`document.querySelector("${frame}").contentWindow.setTimeout("throw new Error('frame-probe')")`);
    await page.eval('new Promise((r) => setTimeout(r, 200))');
    assert.ok(page.errors.some((e) => e.includes('frame-probe')), 'frame errors must be captured');
    page.errors.length = 0;
  });

  await test('nothing loads until the button is pressed, and close restores the page', async (page) => {
    await page.goto(site, complete);
    // The main page shows the same profile photo, from the simulator's own file.
    assert.deepStrictEqual(page.urls.filter((u) => u.includes('/macos/') && !u.endsWith('/macos/avatar.webp')), []);
    assert.strictEqual(await page.count(frame), 0);
    assert.strictEqual(
      await page.eval('const b = document.getElementById("macos-launch"); b.getAttribute("aria-label") + "|" + b.title'),
      'Open macOS Desktop|Open macOS Desktop'
    );
    await page.eval('window.SolarPortfolio.goTo("experience")');
    await page.waitFor('document.getElementById("spaceViewport").dataset.planet === "2"', 15000);
    const before = await page.eval('JSON.stringify([document.getElementById("spaceViewport").dataset.planet, document.documentElement.style.overflow, document.body.childElementCount])');
    await page.click('#macos-launch');
    await appear(page, 'button');
    assert.ok(page.urls.some((u) => u.endsWith('/macos/index.html')));
    assert.strictEqual(await page.eval('document.documentElement.style.overflow'), 'hidden');
    await page.click('#macos-close');
    await page.waitFor(gone);
    assert.strictEqual(await page.eval('JSON.stringify([document.getElementById("spaceViewport").dataset.planet, document.documentElement.style.overflow, document.body.childElementCount])'), before);
    assert.strictEqual(await page.eval('document.activeElement.id'), 'macos-launch');
    assert.strictEqual(await page.count('body > [inert]'), 0);
    ownErrorsOnly(page);
  });

  await test('opens from the keyboard and ignores messages from elsewhere', async (page) => {
    await page.goto(site, complete);
    await page.eval('document.getElementById("macos-launch").focus()');
    await page.press('Enter');
    await appear(page, 'button');
    await page.eval('window.postMessage({ type: "desktop:exit" }, location.origin)');
    await page.eval('new Promise((r) => setTimeout(r, 100))');
    assert.strictEqual(await page.count(frame), 1);
    ownErrorsOnly(page);
  });

  await test('boots, unlocks, runs apps without device access, and exits from its menu', async (page) => {
    await page.goto(site, complete);
    await page.click('#macos-launch');
    await appear(page, 'button');
    await page.eval(`(() => {
      const nav = document.querySelector("${frame}").contentWindow.navigator;
      window.__device = [];
      nav.geolocation.getCurrentPosition = () => window.__device.push('geolocation');
      nav.geolocation.watchPosition = () => window.__device.push('geolocation');
      if (nav.mediaDevices) nav.mediaDevices.getUserMedia = () => (window.__device.push('media'), new Promise(() => {}));
    })()`);
    await unlock(page);
    await page.waitFor(`/Chennai/.test(${doc}.body.textContent)`);
    assert.ok(!(await page.eval(`${doc}.body.textContent`)).includes('Starbase'), 'weather must be the Chennai mock');
    await shot('macos-desktop', page);
    // Wallpaper picker: the desktop's own right-click menu.
    await page.eval(`(() => {
      const d = ${doc};
      const view = document.querySelector("${frame}").contentWindow;
      const el = d.elementFromPoint(900, 200);
      el.dispatchEvent(new view.MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 900, clientY: 200 }));
    })()`);
    await page.waitFor(`[...${doc}.querySelectorAll("*")].some((e) => e.textContent.trim() === "Change Wallpaper...")`);
    await page.eval(`[...${doc}.querySelectorAll("*")].filter((e) => e.textContent.trim() === "Change Wallpaper...").pop().click()`);
    await page.waitFor(`${doc}.querySelectorAll('img[src*="Wallpaper/"]').length > 3`);
    await page.waitFor(`[...${doc}.querySelectorAll('img[src*="Wallpaper/"]')].every((i) => i.loading === 'lazy' || i.complete && i.naturalWidth)`, 15000);
    await shot('macos-wallpapers', page);
    await page.press('Escape');
    await page.press('Escape');
    for (const [app, marker] of [['Music', 'Your library is empty'], ['FaceTime', 'Video calls are off'], ['Settings', 'Overview']]) {
      await click(page, `img[alt="${app}"]`);
      await page.waitFor(`${doc}.body.textContent.includes(${JSON.stringify(marker)})`, 15000);
      await page.eval('new Promise((r) => setTimeout(r, 1200))');
      await shot('macos-' + app.toLowerCase(), page);
    }
    assert.deepStrictEqual(await page.eval('window.__device'), []);
    assert.deepStrictEqual(page.urls.filter((u) => FORBIDDEN.test(u)), []);
    assert.ok(!(await page.eval(`${doc}.body.textContent`)).includes('Likhith SP'));
    await click(page, '#system-menu');
    await appear(page, '#exit-to-portfolio');
    await page.eval('new Promise((r) => setTimeout(r, 300))');
    await page.eval(`window.__sim = document.querySelector("${frame}").contentWindow; 0`);
    await click(page, '#exit-to-portfolio');
    await page.waitFor(gone);
    assert.strictEqual(await page.eval('window.__sim.closed'), true, 'simulator browsing context is gone');
    assert.strictEqual(await page.eval('document.activeElement.id'), 'macos-launch');
    ownErrorsOnly(page);
  });

  await test('the launcher sits at the right of the header at every width', async (page) => {
    for (const width of [360, 600, 800, 960, 1024, 1100, 1280]) {
      await page.viewport(width, 800);
      await page.goto(site, complete);
      const box = await page.eval('JSON.stringify(document.getElementById("macos-launch").getBoundingClientRect())').then(JSON.parse);
      assert.ok(box.width === 48 && box.left > width - 110 && box.right <= width - 8, 'at the right edge at ' + width);
      const overlaps = await page.eval(`(() => {
        const a = document.getElementById("macos-launch").getBoundingClientRect();
        return ['.nav-brand', '.card-item.is-front .ux-parent'].filter((s) => {
          const b = document.querySelector(s).getBoundingClientRect();
          return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        });
      })()`);
      assert.deepStrictEqual(overlaps, [], 'overlaps at ' + width);
      // The rotating role text beside the name must have room (hidden on phones is fine).
      const role = await page.eval('(() => { const a = document.querySelector(".anim-container"); return a.offsetParent === null || a.getBoundingClientRect().right >= a.querySelector(".is-on").getBoundingClientRect().right; })()');
      assert.ok(role, 'role text clipped at ' + width);
      await shot('site-' + width, page);
    }
    ownErrorsOnly(page);
  });
  // The hanging charm. Geometry is read inside the frame and offset to page coordinates.
  const geo = (selector) => (page_) => page_.eval(`(() => {
    const f = document.querySelector("${frame}").getBoundingClientRect();
    const el = ${doc}.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: f.left + r.left + r.width / 2, y: f.top + r.top + r.height / 2, left: f.left + r.left, right: f.left + r.right, top: f.top + r.top, bottom: f.top + r.bottom, w: r.width, h: r.height };
  })()`);
  const charmBox = geo('#dhristi-charm');
  const toggleBox = geo('#dhristi-toggle');
  const loop = (page) => page.eval(`${doc}.querySelector("#dhristi-layer")?.dataset.loop ?? "none"`);
  const wait = (page, ms) => page.eval(`new Promise((r) => setTimeout(r, ${ms}))`);
  // What sits at a page-coordinate point, resolved inside the frame.
  const hitAt = (page, x, y) => page.eval(`(() => {
    const f = document.querySelector("${frame}").getBoundingClientRect();
    const el = ${doc}.elementFromPoint(${x} - f.left, ${y} - f.top);
    return el ? (el.closest("#dhristi-layer") ? "charm-layer" : el.closest(".react-draggable") ? "window" : el.tagName) : null;
  })()`);

  await test('the hanging charm: anchored under its menu bar icon, click-through, throw, toggle, exit', async (page) => {
    await page.viewport(1280, 800);
    // Pages default to reduced motion; this test is about the swing.
    await page.emulate('dark', { motion: 'no-preference' });
    await page.goto(site, complete);
    await page.click('#macos-launch');
    await appear(page, '[data-boot]');
    assert.strictEqual(await page.eval(has('#dhristi-layer')), false, 'no charm on the boot screen');
    await unlock(page);

    // Anchored: the thread starts at the icon's centre on the menu bar's bottom edge; the charm hangs below.
    await page.waitFor(`${doc}.querySelector("#dhristi-charm")?.complete && ${doc}.querySelector("#dhristi-charm").naturalWidth > 0`, 15000);
    await page.waitFor(`${doc}.querySelector("#dhristi-layer").dataset.loop === "idle"`, 15000);
    const t = await toggleBox(page);
    const toggle = await page.eval(`(() => { const b = ${doc}.querySelector("#dhristi-toggle"); return [b.getAttribute("aria-label"), b.getAttribute("aria-expanded")]; })()`);
    assert.deepStrictEqual(toggle, ['Choose a hanging charm', 'false']);
    const anchor = await page.eval(`(() => { const f = document.querySelector("${frame}").getBoundingClientRect(); const [x, y] = ${doc}.querySelector("#dhristi-layer").dataset.anchor.split(",").map(Number); const bar = ${doc}.querySelector("[data-menubar]").getBoundingClientRect(); return { x: x + f.left, y: y + f.top, bar: bar.bottom + f.top }; })()`);
    assert.ok(Math.abs(anchor.x - t.x) < 1.5, `thread under the icon (${anchor.x} vs ${t.x})`);
    assert.ok(Math.abs(anchor.y - anchor.bar) < 1.5, `thread starts at the menu bar edge (${anchor.y} vs ${anchor.bar})`);
    const rest = await charmBox(page);
    assert.ok(Math.abs(rest.x - t.x) < 2, 'charm hangs straight below the icon at rest');
    assert.ok(rest.top > anchor.bar + 20, 'charm hangs below the bar');
    assert.strictEqual(await page.eval(`${doc}.querySelectorAll(".dhristi-bead").length`), 3, 'three beads on the thread');
    const dock = await geo('img[alt="Finder"]')(page);
    assert.ok(rest.bottom < dock.top, 'charm clears the Dock');
    assert.ok(page.urls.some((u) => /\/macos\/dhristi\/[\w-]+\.webp$/.test(u)), 'charm art loads from the local build');
    await shot('macos-charm', page);

    // Above windows, and a click beside the charm reaches the window under it.
    await click(page, 'img[alt="Finder"]');
    await page.waitFor(has('.window-drag-handle'), 15000);
    await wait(page, 800);
    const handle = await geo('.window-drag-handle')(page);
    const grabX = handle.left + handle.w * 0.6;
    await page.drag([[grabX, handle.y], [grabX + 20, handle.y + 10], [rest.x, rest.y - 40]], 30);
    // The pointer swept through the charm on the way, which brushes it into a swing: let it settle.
    await page.waitFor(`${doc}.querySelector("#dhristi-layer").dataset.loop === "idle"`, 20000);
    assert.strictEqual(await hitAt(page, rest.x, rest.y), 'charm-layer', 'charm hangs above the window');
    const beside = [rest.left - 24, rest.y];
    assert.strictEqual(await hitAt(page, ...beside), 'window', 'the window is under the point beside the charm');
    await page.eval(`(() => { window.__hits = []; ${doc}.addEventListener("click", (e) => window.__hits.push(e.target.closest("#dhristi-layer") ? "charm-layer" : e.target.closest(".react-draggable") ? "window" : e.target.tagName), true); })()`);
    await page.clickAt(...beside);
    assert.deepStrictEqual(await page.eval('window.__hits'), ['window'], 'click beside the charm reaches the window');
    await click(page, '.traffic-light-btn');
    await wait(page, 600);

    // Grab and throw: it follows the pointer, swings back past rest, and settles.
    const from = await charmBox(page);
    await page.drag([[from.x, from.y], [from.x + 40, from.y + 10], [from.x + 90, from.y + 20], [from.x + 140, from.y + 25]], 16);
    const samples = [];
    for (let i = 0; i < 30; i++) { samples.push((await charmBox(page)).x - rest.x); await wait(page, 40); }
    assert.ok(samples[0] > 40, `charm followed the pointer (${samples[0]})`);
    assert.ok(Math.min(...samples) < -5, `charm swung back past rest (${samples.map(Math.round).join(" ")})`);
    await page.waitFor(`${doc}.querySelector("#dhristi-layer").dataset.loop === "idle"`, 20000);
    assert.ok(Math.abs((await charmBox(page)).x - rest.x) < 2, 'settles at rest');

    // The picker hides and restores it, and the choice is remembered.
    await click(page, '#dhristi-toggle');
    await click(page, '#charm-visibility');
    await page.waitFor(`!${doc}.querySelector("#dhristi-layer")`);
    assert.strictEqual(await page.eval(`document.querySelector("${frame}").contentWindow.localStorage.getItem("os_dhristi_visible")`), 'false');
    await click(page, '#charm-visibility');
    await page.waitFor(has('#dhristi-charm'));
    assert.notStrictEqual(await loop(page), 'idle', 'turning it on gives a small sway');

    // Exit with the close button: the frame and everything running in it is torn down.
    await page.eval(`window.__sim = document.querySelector("${frame}").contentWindow; 0`);
    await page.click('#macos-close');
    await page.waitFor(gone);
    assert.strictEqual(await page.eval('window.__sim.closed'), true, 'simulator browsing context is gone');
    ownErrorsOnly(page);
  });

  await test('the hanging charm rests still under reduced motion and fits narrow and wide screens', async (page) => {
    await page.emulate('dark', { motion: 'reduce' });
    for (const [w, h] of [[360, 640], [768, 1024], [1920, 1080]]) {
      await page.viewport(w, h);
      await page.goto(site, complete);
      // Each width boots fresh: forget the previous run's saved desktop state.
      await page.eval('localStorage.clear()');
      await page.click('#macos-launch');
      await unlock(page);
      await page.waitFor(`${doc}.querySelector("#dhristi-charm")?.complete`, 15000);
      assert.strictEqual(await loop(page), 'idle', 'no animation with reduced motion at ' + w);
      const c = await charmBox(page);
      const t = await toggleBox(page);
      const dock = await geo('img[alt="Finder"]')(page);
      assert.ok(c.left >= 0 && c.right <= w, 'charm inside the screen at ' + w);
      assert.ok(Math.abs(c.x - t.x) < 2, 'charm under the icon at ' + w);
      assert.ok(c.bottom < dock.top, `charm clears the Dock at ${w} (${c.bottom} vs ${dock.top})`);
      const bar = await page.eval(`(() => { const b = ${doc}.querySelector("[data-menubar]"); const r = b.getBoundingClientRect(); return [...b.querySelectorAll("span, button")].filter((e) => e.offsetParent && (e.getBoundingClientRect().bottom > r.bottom + 1 || e.getBoundingClientRect().right > r.right + 1)).map((e) => e.textContent.trim() || e.id); })()`);
      assert.deepStrictEqual(bar, [], 'menu bar contents fit on one line at ' + w);
      await shot(`macos-charm-${w}`, page);
      await page.click('#macos-close');
      await page.waitFor(gone);
    }
    ownErrorsOnly(page);
  });
  await charmPicker({ test, site, shot, complete, frame, doc, has, click, unlock, geo, hitAt, wait, ownErrorsOnly });

  // ---- Portfolio apps -------------------------------------------------------------------
  // Base64 so this file does not contain the names it guards against.
  const BANNED = ['am90aGliYXN1', 'c21hcnQgYXVkaXQ=', 'aGFydXI='].map((b) => Buffer.from(b, 'base64').toString());
  const loaded = (selector) => `(() => { const i = ${doc}?.querySelector(${JSON.stringify(selector)}); return !!i && i.complete && i.naturalWidth > 0; })()`;
  const textOf = (page, selector) => page.eval(`${doc}.querySelector(${JSON.stringify(selector)})?.textContent ?? null`);
  const all = (page, selector, expr = 'e.textContent.trim()') => page.eval(`[...${doc}.querySelectorAll(${JSON.stringify(selector)})].map((e) => ${expr})`);
  const dblclick = (page, selector) => page.eval(`(() => {
    const view = document.querySelector("${frame}").contentWindow;
    ${doc}.querySelector(${JSON.stringify(selector)}).dispatchEvent(new view.MouseEvent("dblclick", { bubbles: true }));
  })()`);
  const send = async (page, selector, text) => {
    await page.type(selector, text, { frame });
    await page.press('Enter');
  };

  await test('portfolio apps: avatar, chat and recommendations, notes, finder, terminal, safari, about', async (page) => {
    await page.viewport(1280, 800);
    await page.goto(site, complete);
    // Fresh desktop; the charm is tested above and would only sit in front of windows here.
    await page.eval('localStorage.clear(); localStorage.setItem("os_dhristi_visible", "false")');
    await page.click('#macos-launch');
    await unlock(page, () => page.waitFor(loaded('img[data-avatar="lock"]'), 15000));

    // Messages: pinned self-chat first, then the seven threads in order.
    await click(page, 'img[alt="Messages"]');
    await appear(page, '[data-thread="me"]');
    await page.waitFor(loaded('img[data-avatar="messages"]'), 15000);
    assert.deepStrictEqual(await all(page, '[data-thread]', 'e.dataset.thread'), [
      'me', 'anish-goswami', 'gaurav-devarani', 'dodi', 'bits-faculty', 'ramar-periyaraju', 'boopathy-kumar', 'inderpreet-singh-arora',
    ]);

    // A chip answers at once under reduced motion (the harness default): no typing dots.
    await click(page, '[data-chip="Bhogar (Quantum ML)"]');
    await appear(page, '[data-entry="them"][data-topic="bhogar"]', 3000);
    const bhogar = await textOf(page, '[data-topic="bhogar"]');
    for (const w of ['PennyLane', 'PyTorch', 'RDKit', 'IRJET']) assert.ok(bhogar.includes(w), `Bhogar answer mentions ${w}`);
    assert.strictEqual(await page.eval(has('[data-typing]')), false, 'no typing indicator with reduced motion');

    // Typed question with motion allowed: dots first, then the answer.
    await page.emulate('light', { motion: 'no-preference' });
    await page.type('[data-chat-input]', 'where are you based', { frame });
    await click(page, 'button[aria-label="Send"]');
    await appear(page, '[data-typing]', 2000);
    await appear(page, '[data-topic="location"]', 3000);
    assert.strictEqual(await page.eval(has('[data-typing]')), false, 'dots go when the answer lands');
    assert.match(await textOf(page, '[data-topic="location"]'), /Chennai, Tamil Nadu, India/);
    await page.emulate('light', { motion: 'reduce' });
    await shot('macos-messages-chat', page);

    // Recommendation threads: verbatim LinkedIn bubbles under a LinkedIn badge; notes under a note badge.
    await click(page, '[data-thread="ramar-periyaraju"]');
    await appear(page, '[data-badge="linkedin"]');
    assert.deepStrictEqual(await all(page, '[data-bubble="them"]'), [
      'I had the pleasure of working with Sivanesh, who reported directly to me for over 1.5 years.',
      'His technical skills are exceptional, and he has extensive hands-on experience in solving complex Robotics automation issues. Sivanesh excels in both Automation (Selenium) and Robotic Automation.',
      'Keep up the great work, Sivanesh!',
    ]);
    assert.match(await textOf(page, '[data-thread-header]'), /LinkedIn Recommendation · Analyst at Scotiabank/);
    await shot('macos-messages-linkedin', page);
    await click(page, '[data-thread="anish-goswami"]');
    await appear(page, '[data-badge="note"]');
    assert.strictEqual((await all(page, '[data-bubble="them"]')).length, 4);

    // A reply's link chip opens Notes on the right note; external links open safely.
    await click(page, '[data-thread="me"]');
    await click(page, `[data-chip="Let's Connect"]`);
    await appear(page, '[data-topic="connect"] [data-action="notes"]', 3000);
    const links = await all(page, '[data-topic="connect"] a', '[e.getAttribute("href"), e.target, e.rel]');
    assert.ok(links.some(([h]) => h === 'mailto:sivanesh.developer69@gmail.com'), 'email link');
    assert.ok(links.every(([, t, r]) => t === '_blank' && r === 'noopener noreferrer'), 'links open in a new tab safely');
    // The reply slides in; press only once the button has stopped moving.
    await page.waitFor(`(() => { const top = Math.round(${doc}.querySelector('[data-topic="connect"] [data-action="notes"]').getBoundingClientRect().top);
      const w = window.__still ||= { top: null, since: 0 }; if (w.top !== top) { w.top = top; w.since = Date.now(); } return Date.now() - w.since > 300; })()`, 5000);
    await click(page, '[data-topic="connect"] [data-action="notes"]');
    await appear(page, '[data-note-body="contact"]');

    // Notes: every pinned note opens; the contact card has all five rows; About shows the photo.
    for (const id of ['about', 'experience', 'education', 'skills', 'contact']) {
      await click(page, `[data-note="${id}"]`);
      await appear(page, `[data-note-body="${id}"]`);
    }
    assert.deepStrictEqual(await all(page, '[data-contact]', 'e.dataset.contact'), ['location', 'email', 'linkedin', 'github', 'medium']);
    await click(page, '[data-copy-email]');
    await page.waitFor(`${doc}.querySelector("[data-copy-email]").textContent.includes("Copied")`, 3000);
    await click(page, '[data-note="experience"]');
    assert.match(await textOf(page, '[data-note-body="experience"]'), /EXL.*TTEC.*Serendebyte/s);
    await click(page, '[data-note="about"]');
    await page.waitFor(loaded('img[data-avatar="notes"]'), 10000);
    await shot('macos-notes', page);

    // Finder: Portfolio folders with cards, search, list view, and files that open in Notes.
    await click(page, 'img[alt="Finder"]');
    await appear(page, '[data-finder-path="/portfolio/projects"]');
    await click(page, '[data-finder-path="/portfolio/projects"]');
    await appear(page, '[data-portfolio-cards]');
    assert.deepStrictEqual(await all(page, '[data-finder-item]', 'e.dataset.finderItem'), ['PDF Extractor Pro', 'DAG Orchestrator Skill', 'Enterprise Payroll Process Automation', 'Dharma: AI-Powered Legal GraphRAG', 'Bhogar', 'PAS-FDR', 'Marketing System', 'SAHADEV', 'MDM']);
    await page.waitFor(`[...${doc}.querySelectorAll("[data-portfolio-cards] img")].every((i) => i.complete && i.naturalWidth > 0)`, 15000);
    assert.match(await textOf(page, '[data-finder-item="Bhogar"]'), /PennyLane/);
    await shot('macos-finder-projects', page);
    await page.type('[data-finder-search]', 'diffusion', { frame });
    await page.waitFor(`${doc}.querySelectorAll("[data-finder-item]").length === 1`);
    assert.deepStrictEqual(await all(page, '[data-finder-item]', 'e.dataset.finderItem'), ['MDM']);
    await page.type('[data-finder-search]', '', { frame });
    await click(page, '[data-finder-path="/portfolio/apps"]');
    await page.waitFor(`${doc}.querySelectorAll("[data-finder-item]").length === 3`);
    assert.deepStrictEqual(await all(page, '[data-finder-item]', 'e.dataset.finderItem'), ['DAG Visualizer.app', 'Attention Sandbox.app', 'All Apps']);
    await click(page, '[data-finder-path="/portfolio/about"]');
    await click(page, 'button[title="List View"]');
    await page.waitFor(`${doc}.querySelectorAll("[data-finder-item]").length === 6`);
    assert.deepStrictEqual(await all(page, '[data-finder-item]', 'e.dataset.finderItem'), ['Bio.md', 'Experience.md', 'Education.md', 'Skills.md', 'Contact.md', 'Resume.pdf']);
    assert.strictEqual(await page.eval(`fetch(${doc}.defaultView.location.href.replace(/[^/]*$/, "") + "../assets/Sivanesh%20-%20AIML%20Engineer.pdf", { method: "HEAD" }).then((r) => r.status)`), 200, 'résumé exists');
    await dblclick(page, '[data-finder-item="Education.md"]');
    await appear(page, '[data-note-body="education"]');

    // Terminal: neofetch on first open with live resolution; help, projects, ls; Tab and history.
    await click(page, 'img[alt="Terminal"]');
    await appear(page, '[data-neofetch]');
    const [shown, actual] = await page.eval(`(() => { const w = document.querySelector("${frame}").contentWindow; return [${doc}.querySelector('[data-field="Resolution"] [data-value]').textContent, w.innerWidth + "x" + w.innerHeight]; })()`);
    assert.strictEqual(shown, actual, 'resolution is the live window size');
    assert.deepStrictEqual(await all(page, '[data-neofetch] [data-field]', 'e.dataset.field'), ['Role', 'Company', 'Experience', 'Projects', 'Stack', 'Location', 'Uptime', 'Shell', 'Theme', 'Resolution']);
    assert.strictEqual(await page.eval(`${doc}.querySelector("[data-palette]").children.length`), 8);
    const out = await textOf(page, '[data-terminal-output]');
    for (const w of ['Last login:', 'Type help to see what you can do.', 'sivanesh@macbook-pro ~ %', 'zsh 5.9']) assert.ok(out.includes(w), `terminal shows "${w}"`);
    await send(page, '[data-terminal-input]', 'help');
    await appear(page, '[data-help]');
    await send(page, '[data-terminal-input]', 'projects');
    await appear(page, '[data-projects]');
    for (const id of ['pdf-extractor-pro', 'dag-orchestrator-skill', 'payroll-automation', 'dharma', 'bhogar', 'pas-fdr', 'marketing-system', 'sahadev', 'mdm']) assert.ok((await textOf(page, '[data-projects]')).includes(id));
    await send(page, '[data-terminal-input]', 'ls');
    await appear(page, '[data-ls]');
    assert.deepStrictEqual(await all(page, '[data-ls] span'), ['about.md', 'experience.md', 'education.md', 'skills.md', 'contact.md', 'resume.pdf', 'projects/', 'apps/']);
    await page.type('[data-terminal-input]', 'neo', { frame });
    await page.press('Tab');
    assert.strictEqual(await page.eval(`${doc}.querySelector("[data-terminal-input]").value`), 'neofetch ');
    await page.type('[data-terminal-input]', '', { frame });
    await page.press('ArrowUp');
    assert.strictEqual(await page.eval(`${doc}.querySelector("[data-terminal-input]").value`), 'ls');
    await page.press('ArrowUp');
    assert.strictEqual(await page.eval(`${doc}.querySelector("[data-terminal-input]").value`), 'projects');
    await page.press('ArrowDown');
    assert.strictEqual(await page.eval(`${doc}.querySelector("[data-terminal-input]").value`), 'ls');
    await shot('macos-terminal', page);

    // Safari: start page with favourites and a reading list that opens new tabs safely.
    await click(page, 'img[alt="Safari"]');
    await appear(page, '[data-safari-start]');
    const favs = await all(page, '[data-favorite]', 'e.dataset.favorite');
    for (const f of ['github', 'linkedin', 'medium', 'apps', 'bhogar']) assert.ok(favs.includes(f), `favourite ${f}`);
    const reading = await all(page, '[data-reading]', '[e.target, e.rel, e.getAttribute("href")]');
    assert.ok(reading.length >= 8, 'reading list has articles and write-ups');
    assert.ok(reading.every(([t, r, h]) => t === '_blank' && r === 'noopener noreferrer' && /^https:\/\//.test(h)));
    await shot('macos-safari-start', page);
    await click(page, '[data-favorite="apps"]');
    await page.waitFor(`${doc}.querySelector('iframe[title="Safari Browser"]')?.src.endsWith("/apps/index.html")`, 10000);

    // About: the menu bar item opens a portfolio card with the photo and the credits.
    await click(page, '#system-menu');
    await appear(page, '#about-portfolio');
    await page.eval('new Promise((r) => setTimeout(r, 300))');
    await click(page, '#about-portfolio');
    await appear(page, '[data-about-modal]');
    await page.waitFor(loaded('img[data-avatar="about"]'), 10000);
    const about = await textOf(page, '[data-about-modal]');
    assert.ok(about.includes('LikhithSP') && about.includes('Not affiliated with Apple'), 'credits kept');
    await shot('macos-about', page);
    await page.press('Escape');
    await page.waitFor(`!${has('[data-about-modal]')}`);

    // Nothing from the reference project anywhere on the page, and the avatar came from the build.
    const html = (await page.eval(`${doc}.documentElement.outerHTML`)).toLowerCase();
    assert.deepStrictEqual(BANNED.filter((b) => html.includes(b)), []);
    assert.ok(page.urls.some((u) => u.endsWith('/macos/avatar.webp')), 'avatar loaded from the build');
    assert.deepStrictEqual(page.urls.filter((u) => FORBIDDEN.test(u)), []);
    ownErrorsOnly(page);
  });

  // ---- Personal apps: desktop shortcuts, the typing replay, and every Dock icon ---------------
  // Sample people and places from the template; none may appear in a personal app.
  const PLACEHOLDER = /555-0|@icloud\.com|\+1 \(415\)|Golden Gate Bridge|Eiffel|Spring cleaning|Email draft to Brian|Cupertino|SPCX|Guillermo|Lorem ipsum/i;
  const boot = async (page, motion = 'reduce') => {
    await page.viewport(1280, 800);
    await page.emulate('light', { motion });
    await page.goto(site, complete);
    await page.eval('localStorage.clear(); localStorage.setItem("os_dhristi_visible", "false")');
    await page.click('#macos-launch');
    await appear(page, 'button');
    // Same guard as the boot test: no app may reach for the camera, microphone or location.
    await page.eval(`(() => {
      const nav = document.querySelector("${frame}").contentWindow.navigator;
      window.__device = [];
      nav.geolocation.getCurrentPosition = () => window.__device.push('geolocation');
      nav.geolocation.watchPosition = () => window.__device.push('geolocation');
      if (nav.mediaDevices) nav.mediaDevices.getUserMedia = () => (window.__device.push('media'), new Promise(() => {}));
    })()`);
    await unlock(page);
  };
  const bubbles = (page) => all(page, '[data-bubble="them"]');
  const front = async (page, label) => {
    await click(page, `img[alt="${label}"]`);
    await page.eval('new Promise((r) => setTimeout(r, 400))');
  };
  const sequence = (page) => page.eval(`${doc}.querySelector('[data-sequence]')?.dataset.sequence`);

  await test('desktop shortcuts: Projects, Apps and Resume sit top-right, select on click and open on double-click', async (page) => {
    await boot(page);
    await appear(page, '[data-desktop-shortcuts]');
    assert.deepStrictEqual(await all(page, '[data-desktop-icon]', 'e.dataset.desktopIcon'), ['projects', 'apps', 'resume']);
    assert.deepStrictEqual(await all(page, '[data-desktop-icon]', 'e.lastElementChild.textContent.trim()'), ['Projects', 'Apps', 'Resume']);
    const box = await geo('[data-desktop-shortcuts]')(page);
    assert.ok(box.right > 1280 - 24 && box.top < 80, `top-right column (${Math.round(box.left)},${Math.round(box.top)})`);
    // Not in the Dock any more.
    for (const label of ['Projects', 'Apps', 'Resume', 'Folder']) assert.strictEqual(await page.eval(has(`img[alt="${label}"]`)), false, label);
    await shot('macos-desktop-shortcuts', page);

    await click(page, '[data-desktop-icon="projects"]');
    assert.strictEqual(await page.eval(`${doc}.querySelector('[data-desktop-icon="projects"]').getAttribute("aria-pressed")`), 'true', 'click selects');
    assert.strictEqual(await page.eval(has('.window-drag-handle')), false, 'a single click opens nothing');
    await dblclick(page, '[data-desktop-icon="projects"]');
    await appear(page, '[data-portfolio-cards]');
    assert.deepStrictEqual(await all(page, '[data-finder-item]', 'e.dataset.finderItem'), ['PDF Extractor Pro', 'DAG Orchestrator Skill', 'Enterprise Payroll Process Automation', 'Dharma: AI-Powered Legal GraphRAG', 'Bhogar', 'PAS-FDR', 'Marketing System', 'SAHADEV', 'MDM']);
    await page.eval(`[...${doc}.querySelectorAll(".traffic-light-btn")][0].click()`);
    await page.waitFor(`!${has('[data-portfolio-cards]')}`, 5000);

    await dblclick(page, '[data-desktop-icon="apps"]');
    await page.waitFor(`${doc}.querySelectorAll("[data-finder-item]").length === 3`, 15000);
    assert.deepStrictEqual(await all(page, '[data-finder-item]', 'e.dataset.finderItem'), ['DAG Visualizer.app', 'Attention Sandbox.app', 'All Apps']);

    await dblclick(page, '[data-desktop-icon="resume"]');
    await page.waitFor(`${doc}.querySelector('iframe[src*="AIML"]')?.getAttribute("src") === "../assets/Sivanesh - AIML Engineer.pdf"`, 15000);
    assert.deepStrictEqual(await page.eval('window.__device'), []);
    ownErrorsOnly(page);
  });

  await test('messages: each thread types itself out line by line, switching cancels cleanly, Skip reveals all', async (page) => {
    await boot(page, 'no-preference');
    await click(page, 'img[alt="Messages"]');
    // The pinned self-chat greets with the typing dots first.
    await appear(page, '[data-conversation="me"] [data-typing]', 5000);
    await page.waitFor(`${doc}.querySelector('[data-sequence]')?.dataset.sequence === "complete"`, 5000);
    assert.strictEqual(await page.eval(has('[data-typing]')), false);

    // Anish: 4 lines land one at a time, dots before each, never more than the thread has.
    await click(page, '[data-thread="anish-goswami"]');
    const seen = [];
    let dots = 0;
    for (let i = 0; i < 160; i++) {
      const [n, typing, state] = await page.eval(`(() => { const d = ${doc}; return [d.querySelectorAll('[data-bubble="them"]').length, !!d.querySelector('[data-typing]'), d.querySelector('[data-sequence]').dataset.sequence]; })()`);
      if (seen[seen.length - 1] !== n) seen.push(n);
      if (typing) dots++;
      if (state === 'complete') break;
      await page.eval('new Promise((r) => setTimeout(r, 40))');
    }
    assert.deepStrictEqual(seen, [0, 1, 2, 3, 4], `lines land one by one (${seen.join(' → ')})`);
    assert.ok(dots > 4, `the typing indicator shows between lines (${dots} samples)`);
    assert.strictEqual(await page.eval(has('[data-typing]')), false, 'dots gone at the end');
    assert.strictEqual(await page.eval(has('[data-skip-typing]')), false, 'Skip gone at the end');
    await shot('macos-messages-typing', page);

    // Switch mid-sequence: Ramar's timers must not leak into Gaurav's thread.
    await click(page, '[data-thread="ramar-periyaraju"]');
    await appear(page, '[data-bubble="them"]', 3000);
    await click(page, '[data-thread="gaurav-devarani"]');
    assert.ok((await bubbles(page)).length < 3, 'the new thread starts from its own first line');
    await page.waitFor(`${doc}.querySelector('[data-sequence]').dataset.sequence === "complete"`, 8000);
    await page.eval('new Promise((r) => setTimeout(r, 1500))');
    const gaurav = await bubbles(page);
    assert.strictEqual(gaurav.length, 3);
    assert.ok(gaurav[0].startsWith('Honestly was pleasantly surprised'), 'only Gaurav’s lines');
    assert.ok(!gaurav.some((b) => b.includes('reported directly to me')), 'nothing leaked from Ramar');

    // Skip: everything at once, and the thread's action chips appear.
    await click(page, '[data-thread="dodi"]');
    await appear(page, '[data-skip-typing]', 3000);
    await click(page, '[data-skip-typing]');
    assert.strictEqual(await sequence(page), 'complete');
    assert.strictEqual((await bubbles(page)).length, 4);
    assert.ok(await page.eval(has('[data-action="finder"]')), 'actions show once the thread is complete');
    await page.eval('new Promise((r) => setTimeout(r, 1200))');
    assert.strictEqual((await bubbles(page)).length, 4, 'no late timers after Skip');

    // A click on the conversation reveals the rest too.
    await click(page, '[data-thread="boopathy-kumar"]');
    await appear(page, '[data-typing]', 3000);
    await click(page, '[data-sequence]');
    await page.waitFor(`${doc}.querySelectorAll('[data-bubble="them"]').length === 2`, 2000);
    ownErrorsOnly(page);
  });

  await test('maps, call, notes, calendar and reminders: Sivanesh’s data, no template samples, no device access', async (page) => {
    await boot(page);
    const text = (sel) => textOf(page, sel);

    await click(page, 'img[alt="Maps"]');
    await appear(page, '[data-pin="dubai"]');
    const maps = await text('[data-maps]');
    for (const w of ['Chennai, India', 'Dubai, UAE', 'Hyderabad, India', 'Home Base', 'Next Destination', 'Engineering Hub']) assert.ok(maps.includes(w), `Maps shows ${w}`);
    assert.strictEqual(await text('[data-tz]'), 'IST UTC+5:30 → GST UTC+4');
    assert.match(await text('[data-distance]'), /^2,9\d\d km$/);
    assert.ok(await page.eval(has('[data-route]')), 'route drawn');
    await click(page, '[data-place="dubai"]');
    await appear(page, '[data-pin-card="dubai"]');
    assert.match(await text('[data-pin-card="dubai"]'), /enterprise GenAI deployments in the Gulf/);
    await shot('macos-maps', page);
    await click(page, '[data-route-toggle]');
    await page.waitFor(`!${has('[data-route]')}`, 2000);
    assert.ok(!PLACEHOLDER.test(await text('[data-maps]')));

    await click(page, 'img[alt="Phone"]');
    await appear(page, '[data-phone]');
    const phone = await text('[data-phone]');
    for (const w of ['Sivanesh S', 'Senior AI Engineer · Chennai, IST', 'Available for AI Architecture & Senior MLE chats', '@narc-kany', 'Multi-Agent & MCP Systems', 'System-1 Routing (Jev)', 'Advisory / Roles']) assert.ok(phone.includes(w), `Phone shows ${w}`);
    assert.match((await text('[data-ist-clock]')).trim(), /^\d\d:\d\d IST \(UTC\+5:30\)$/);
    const links = await all(page, '[data-phone] [data-call-action]', '[e.dataset.callAction, e.getAttribute("href"), e.target, e.rel]');
    const byAction = Object.fromEntries(links.map(([a, ...rest]) => [a, rest]));
    assert.match(byAction.mail[0], /^mailto:sivanesh\.developer69@gmail\.com\?subject=/);
    assert.deepStrictEqual(byAction.github, ['https://github.com/narc-kany', '_blank', 'noopener noreferrer']);
    assert.strictEqual(byAction.linkedin[0], 'https://www.linkedin.com/in/sivaneshs');
    await click(page, '[data-call-topic="Advisory / Roles"]');
    assert.match(await page.eval(`${doc}.querySelector('[data-call-action="mail"]').getAttribute("href")`), /Advisory%20%2F%20Roles/);
    await click(page, '[data-call-action="copy-email"]');
    await page.waitFor(`${doc}.querySelector('[data-call-action="copy-email"]').textContent.includes("Copied")`, 3000);
    assert.ok(!PLACEHOLDER.test(phone));
    await shot('macos-phone', page);

    await click(page, 'img[alt="Notes"]');
    await appear(page, '[data-note="side-quests"]');
    assert.match(await text('[data-note-body="about"]'), /AI Engineer by profession and professional bug creator by accident/);
    for (const [id, words] of [
      ['experience', ['Jev System-1', 'Skill Studio & Portal', 'Sentinel AI', 'ARB GenAI', 'U.S. Track 1 non-provisional patent', 'TTEC', 'Serendebyte']],
      ['education', ['BITS Pilani', 'Bhogar', 'IIT Roorkee', 'ADaSci']],
      ['skills', ['LangGraph', 'MCP', 'Qdrant', 'Neo4j', 'LanceDB', 'PennyLane', 'Azure OpenAI']],
      ['side-quests', ['dodi', 'dope digit', 'Sahadeva', 'Thirukkural Vectorless RAG', 'Sutra', 'Garuda']],
    ]) {
      await click(page, `[data-note="${id}"]`);
      await appear(page, `[data-note-body="${id}"]`);
      const body = await text(`[data-note-body="${id}"]`);
      for (const w of words) assert.ok(body.includes(w), `${id} note mentions ${w}`);
      assert.ok(!PLACEHOLDER.test(body), id);
    }

    await click(page, 'img[alt="Calendar"]');
    await appear(page, '[data-calendar]');
    const cal = await text('[data-calendar]');
    for (const w of ['Sentinel AI production rollout', 'Skill Studio & Jev System-1', 'U.S. patent filing', 'dodi launch', 'Dubai horizon', 'M.Tech. AI & ML, BITS Pilani', 'Joined EXL Service']) assert.ok(cal.includes(w), `Calendar shows ${w}`);
    assert.ok(!PLACEHOLDER.test(cal) && !/meeting/i.test(cal), 'no sample meetings');
    await shot('macos-calendar', page);

    await click(page, 'img[alt="Reminders"]');
    await appear(page, '[data-build-list]');
    assert.deepStrictEqual(await all(page, '[data-build-item]', 'e.dataset.buildItem'), ['pdfx', 'dag', 'vtrg', 'sutra', 'garuda']);
    await click(page, '[data-build-item="dag"] [role="checkbox"]');
    await page.waitFor(`document.querySelector("${frame}").contentWindow.localStorage.getItem("os_build_list_done") === '["dag"]'`, 2000);
    assert.ok(!PLACEHOLDER.test(await text('[data-reminders]')));

    // Desktop widgets included: nothing from the template anywhere on screen.
    assert.ok(!PLACEHOLDER.test(await page.eval(`${doc}.body.textContent`)), 'no template samples on screen');
    assert.deepStrictEqual(await page.eval('window.__device'), []);
    assert.deepStrictEqual(page.urls.filter((u) => FORBIDDEN.test(u)), []);
    ownErrorsOnly(page);
  });

  await test('every Dock icon opens a real app, and Photos loads its own images without a broken one', async (page) => {
    await boot(page);
    const marker = {
      Launchpad: '[data-launch-playground="dag-visualizer"]', Mail: '[data-mail-item="welcome"]', Contacts: '[data-contact-person="inderpreet-singh-arora"]',
      Podcasts: '[data-studio]', TV: '[data-channels]', 'App Store': '[data-store-app="attention-sandbox"]', Pages: '[data-article="thirukkural"]',
      Numbers: '[data-stat="apps"]', Blogs: '[data-blog]', Keynote: '[data-slide="sentinel"]',
    };
    for (const [label, sel] of Object.entries(marker)) {
      await click(page, `img[alt="${label}"]`);
      await appear(page, sel, 15000);
    }
    assert.strictEqual(await textOf(page, '[data-stat="apps"] [data-stat-value]'), '2', 'live /apps/ count');
    assert.strictEqual(await textOf(page, '[data-stat="years"] [data-stat-value]'), '8+');
    await click(page, '[data-slide-next]');
    await appear(page, '[data-slide="jev"]');
    const reading = await all(page, '[data-pages] a[href]', '[e.target, e.rel, e.getAttribute("href")]');
    assert.ok(reading.length > 0 && reading.every(([t, r, h]) => t === '_blank' && r === 'noopener noreferrer' && /^https:\/\//.test(h)));

    // Windows stack: bring each one forward from the Dock before using it.
    await front(page, 'Mail');
    await click(page, '[data-mailbox="compose"]');
    assert.match(await textOf(page, '[data-mail-to]'), /sivanesh\.developer69@gmail\.com/);
    await click(page, '[data-mail-preset="dodi Collaboration"]');
    assert.match(await page.eval(`${doc}.querySelector('[data-mail-open]').getAttribute("href")`), /^mailto:sivanesh\.developer69@gmail\.com\?subject=dodi%20Collaboration/);
    await front(page, 'Contacts');
    await click(page, '[data-contact-person="anish-goswami"]');
    await click(page, '[data-contact-thread="anish-goswami"]');
    await appear(page, '[data-conversation="anish-goswami"]', 15000);

    // Photos: unchanged gallery; every image it shows loads (lazy ones not yet in view excepted).
    await click(page, 'img[alt="Photos"]');
    await page.waitFor(`${doc}.querySelectorAll('img[src*="Wallpaper/"]').length > 3`, 15000);
    await page.waitFor(`[...${doc}.querySelectorAll('img[src*="Wallpaper/"]')].every((i) => i.loading === 'lazy' || i.complete)`, 15000);
    const broken = await page.eval(`[...${doc}.querySelectorAll('img[src*="Wallpaper/"]')].filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.getAttribute("src"))`);
    assert.deepStrictEqual(broken, [], 'no broken Photos images');
    assert.ok(!page.errors.some((e) => /Wallpaper\//.test(e)), 'no failed Photos image requests');
    await shot('macos-photos', page);
    ownErrorsOnly(page);
  });

  await test('Photos: the two own photos follow the wallpapers, open uncropped, and the arrows and Escape work', async (page) => {
    const OWN = ['Wallpaper/temple-editorial.webp', 'Wallpaper/studio-portrait.webp'];
    for (const [width, height] of [[1280, 800], [390, 844]]) {
      await boot(page);
      await page.viewport(width, height);
      await page.eval('new Promise((r) => setTimeout(r, 300))');
      await page.eval(`${doc}.querySelector('img[alt="Photos"]').click()`);
      const tiles = 'main img[src*="Wallpaper/thumbs/"]';
      await page.waitFor(`${doc}.querySelectorAll('${tiles}').length === 28`, 15000);
      const grid = await all(page, tiles, '[e.getAttribute("src"), e.loading, getComputedStyle(e).objectFit]');
      assert.deepStrictEqual(grid.slice(-2).map((t) => t[0]), OWN.map((p) => p.replace('/', '/thumbs/')));
      assert.ok(grid.every(([, lazy, fit]) => lazy === 'lazy' && fit === 'cover'));
      assert.strictEqual(await textOf(page, '[data-photo-count]'), '28 items');
      await page.eval(`[...${doc}.querySelectorAll('${tiles}')].at(-1).scrollIntoView()`);
      await page.waitFor(`[...${doc}.querySelectorAll('${tiles}')].slice(-2).every((i) => i.complete && i.naturalWidth === 480)`, 15000);
      await page.eval('new Promise((r) => setTimeout(r, 500))');
      await shot(`macos-photos-own-${width}`, page);

      // The opened photo: its own shape, whole, inside the window.
      const big = 'img.object-contain';
      const opened = async (src) => {
        await page.waitFor(`(() => { const i = ${doc}.querySelectorAll('${big}'); return i.length === 1 && i[0].getAttribute("src") === "${src}" && i[0].complete; })()`, 15000);
        await page.eval('new Promise((r) => setTimeout(r, 700))');
        const v = await page.eval(`(() => { const i = ${doc}.querySelector('${big}'), r = i.getBoundingClientRect(), w = i.closest(".react-draggable").getBoundingClientRect();
          return { off: Math.abs(r.width / r.height - i.naturalWidth / i.naturalHeight), inside: r.left >= w.left && r.right <= w.right && r.top >= w.top && r.bottom <= w.bottom, tall: r.height }; })()`);
        assert.ok(v.off < 0.02 && v.inside && v.tall > 100, src + JSON.stringify(v));
      };
      const first = grid[0][0].replace('thumbs/', '');
      await page.eval(`[...${doc}.querySelectorAll('${tiles}')].at(-2).click()`);
      await opened(OWN[0]);
      await page.press('ArrowRight');
      await opened(OWN[1]);
      await shot(`macos-photo-open-${width}`, page);
      await page.press('ArrowRight');
      await opened(first);
      await page.press('ArrowLeft');
      await opened(OWN[1]);
      await click(page, '[aria-label="Previous photo"]');
      await opened(OWN[0]);
      await click(page, '[aria-label="Next photo"]');
      await opened(OWN[1]);
      await page.press('Escape');
      await page.waitFor(`!${has(big)}`, 5000);
      await page.eval(`[...${doc}.querySelectorAll('${tiles}')].at(-1).click()`);
      await opened(OWN[1]);
      await click(page, '[aria-label="Close photo"]');
      await page.waitFor(`!${has(big)}`, 5000);
    }
    assert.strictEqual(await page.eval('document.getElementById("spaceViewport").dataset.planet'), '0');
    assert.ok(!page.errors.some((e) => /Wallpaper\//.test(e)));
    ownErrorsOnly(page);
  });

  await test('Blogs: the same list as the shelf, searched, filtered, read and opened, in both themes, without moving the planets', async (page) => {
    await boot(page);
    const planet = 'document.getElementById("spaceViewport").dataset.planet';
    const ids = () => all(page, '[data-blog]', 'e.dataset.blog');
    const type = (text) => page.eval(`(() => { const w = document.querySelector("${frame}").contentWindow, i = w.document.querySelector("[data-blogs-search]"); Object.getOwnPropertyDescriptor(w.HTMLInputElement.prototype, "value").set.call(i, ${JSON.stringify(text)}); i.dispatchEvent(new w.Event("input", { bubbles: true })); })()`);
    await click(page, 'img[alt="Blogs"]');
    await appear(page, '[data-blog]');
    const data = await page.eval('[...window.BLOGS_DATA].sort((a, b) => b.date.localeCompare(a.date)).map(({ id, title, url, publication, tag, description }) => ({ id, title, url, publication, tag, description }))');
    assert.deepStrictEqual(await ids(), data.map((b) => b.id), 'every article, newest first');
    assert.deepStrictEqual(await all(page, '[data-blogs-tag]', 'e.textContent'), ['All', ...new Set(data.map((b) => b.tag))]);
    for (const [i, text] of (await all(page, '[data-blog]', 'e.textContent')).entries()) for (const key of ['title', 'publication', 'tag', 'description']) assert.ok(text.includes(data[i][key]), key);

    await click(page, '[data-blogs-tag="GRAPHRAG"]');
    assert.deepStrictEqual(await ids(), ['from-chaos-to-context-graphrag']);
    await type('gold');
    assert.deepStrictEqual(await ids(), []);
    assert.ok((await textOf(page, '[data-blogs]')).includes('No matching articles'));
    await click(page, '[data-blogs-tag="All"]');
    assert.ok((await ids()).includes('predicting-gold-prices-chennai'));

    // Keys, typing and the wheel stay in here.
    await click(page, '[data-blogs-search]');
    for (const key of ['End', '5', 'ArrowDown', 'PageDown']) await page.press(key);
    await page.wheel(640, 500, 0, 600);
    await type('');
    await page.eval('new Promise((r) => setTimeout(r, 500))');
    assert.strictEqual(await page.eval(planet), '0');

    for (const [id, label] of [['from-kurals-to-conversations', 'Read on Medium ↗'], ['from-monoliths-to-micro-agents', 'Open Article ↗']]) {
      await page.eval(`${doc}.querySelector('[data-blog="${id}"]').click()`);
      await appear(page, `[data-blog-article="${id}"]`);
      const blog = data.find((b) => b.id === id);
      const article = await textOf(page, '[data-blog-article]');
      assert.ok(article.includes(blog.title) && article.includes(blog.description));
      assert.deepStrictEqual(await all(page, '[data-blog-link]', '[e.textContent, e.getAttribute("href"), e.target, e.rel]'), [[label, blog.url, '_blank', 'noopener noreferrer']]);
      if (label[0] === 'R') await click(page, '[data-blogs-back]');
      else await page.press('Escape');
      await page.waitFor(`!${has('[data-blog-article]')} && ${doc}.activeElement.dataset.blog === "${id}"`, 5000);
    }

    // Window: drag, maximise, minimise, and back from the Dock.
    const at = () => page.eval(`(() => { const r = ${doc}.querySelector("[data-blogs]").getBoundingClientRect(); return [r.left, r.top, r.width].map(Math.round); })()`);
    const from = await at();
    await page.drag([[from[0] + 200, from[1] + 22], [from[0] + 150, from[1] + 40], [from[0] + 120, from[1] + 52], [from[0] + 120, from[1] + 52]], 80); // a hand stops before it lets go
    await page.waitFor(`Math.abs(${doc}.querySelector("[data-blogs]").getBoundingClientRect().left - ${from[0] - 80}) < 8`, 5000);
    await click(page, '[data-blogs] [title="Maximize"]');
    await page.waitFor(`${doc}.querySelector("[data-blogs]").getBoundingClientRect().width > 1270`, 5000);
    await click(page, '[data-blogs] [title="Restore"]');
    await page.waitFor(`${doc}.querySelector("[data-blogs]").getBoundingClientRect().width < 900`, 5000);
    await page.eval('new Promise((r) => setTimeout(r, 200))');
    await click(page, '[data-blogs] [title="Minimize"]');
    await page.waitFor(`${doc}.defaultView.getComputedStyle(${doc}.querySelector("[data-blogs]")).visibility === "hidden"`, 5000);
    await click(page, 'img[alt="Blogs"]');
    await page.waitFor(`${doc}.defaultView.getComputedStyle(${doc}.querySelector("[data-blogs]")).visibility === "visible"`, 5000);
    assert.strictEqual(await page.eval(planet), '0');

    // Both themes, readable, while it is open.
    const colours = () => page.eval(`(() => { const w = document.querySelector("${frame}").contentWindow, s = (q) => w.getComputedStyle(w.document.querySelector(q)).color; return [s(".blogs-title"), s(".blogs-tag")]; })()`);
    const dark = () => page.eval(`${doc}.documentElement.classList.contains("dark")`);
    const PALETTE = { true: ['rgb(230, 244, 255)', 'rgb(92, 255, 122)'], false: ['rgb(13, 23, 38)', 'rgb(0, 122, 61)'] };
    const first = await dark();
    assert.deepStrictEqual(await colours(), PALETTE[first]);
    await click(page, 'img[alt="Terminal"]');
    await appear(page, '[data-terminal-input]');
    await page.eval('new Promise((r) => setTimeout(r, 400))');
    await send(page, '[data-terminal-input]', 'theme');
    await page.waitFor(`${doc}.documentElement.classList.contains("dark") === ${!first}`, 5000);
    await page.eval('new Promise((r) => setTimeout(r, 600))'); // colours fade over
    assert.deepStrictEqual(await colours(), PALETTE[!first]);

    await front(page, 'Blogs');
    await click(page, '[aria-label="Open the 3D bookshelf on the portfolio"]');
    await page.waitFor(gone);
    await page.waitFor(`${planet} === "6"`, 15000);
    ownErrorsOnly(page);
  });

  // ---- Startup: boot screen, any-text lock screen, and exits from every stage ----------------
  const stageIs = (name) => has(`[data-stage="${name}"]`);
  const pause = (page, ms) => page.eval(`new Promise((r) => setTimeout(r, ${ms}))`);

  await test('boot: black screen with a filling bar, then the lock screen; any text unlocks and the menu locks again', async (page) => {
    await page.viewport(1280, 800);
    await page.emulate('dark', { motion: 'no-preference' });
    await page.goto(site, complete);
    await page.eval('localStorage.clear(); localStorage.setItem("os_dhristi_visible", "false")');
    await page.click('#macos-launch');
    // The page's own boot screen is up in the same task as the click: no blank frame.
    const cover = await page.eval(`(() => {
      const o = document.getElementById("macos-overlay"), b = document.getElementById("macos-boot");
      return { overlay: getComputedStyle(o).backgroundColor, boot: b && getComputedStyle(b).backgroundColor,
        glyph: Boolean(b?.querySelector("svg")), bar: (b?.querySelector(".macos-boot-bar")?.getBoundingClientRect().width ?? 0) > 120 };
    })()`);
    assert.deepStrictEqual(cover, { overlay: 'rgb(0, 0, 0)', boot: 'rgb(0, 0, 0)', glyph: true, bar: true });

    // The simulator's boot screen takes over and the bar fills.
    await appear(page, '[data-boot]');
    // Return during boot must not skip the lock screen (its form is already mounted underneath).
    await page.eval(`(() => { const f = document.querySelector("${frame}"); f.focus(); f.contentDocument.getElementById("lock-password")?.focus(); })()`);
    await page.press('Enter');
    const screen = await page.eval(`(() => {
      const d = ${doc}, b = d.querySelector("[data-boot]"), bar = d.querySelector("[data-boot-progress]");
      return { bg: getComputedStyle(b).backgroundColor, page: getComputedStyle(d.body).backgroundColor,
        glyph: Boolean(b.querySelector("svg")), bar: bar.getBoundingClientRect().width > 120 && bar.getBoundingClientRect().height >= 3 };
    })()`);
    assert.deepStrictEqual(screen, { bg: 'rgb(0, 0, 0)', page: 'rgb(0, 0, 0)', glyph: true, bar: true });
    const progress = [];
    while (await page.eval(has('[data-boot]')) && progress.length < 200) {
      progress.push(Number(await page.eval(`${doc}.querySelector("[data-boot-progress]")?.getAttribute("aria-valuenow") ?? 100`)));
      await pause(page, 40);
    }
    assert.ok(progress.some((p) => p > 0 && p < 100), `the bar is seen part-filled (${progress.join(' ')})`);
    assert.ok(progress.every((p, i) => i === 0 || p >= progress[i - 1]), 'the bar only moves forward');
    assert.ok(Math.max(...progress) === 100, 'the bar reaches 100%');
    assert.strictEqual(await page.count('#macos-boot'), 0, 'the page hands over to the simulator');
    assert.strictEqual(await page.eval('document.getElementById("macos-frame").classList.contains("is-ready")'), true);

    // Lock screen: avatar, name, password pill with its arrow, the hint, a blurred wallpaper.
    await page.waitFor(stageIs('lock'), 15000);
    await pause(page, 500);
    assert.ok(await page.eval(stageIs('lock')), 'still locked: Return during boot was ignored');
    await page.waitFor(`${doc}.querySelector('img[data-avatar="lock"]')?.complete && ${doc}.querySelector('img[data-avatar="lock"]').naturalWidth > 0`, 15000);
    const lock = await page.eval(`(() => {
      const d = ${doc}, input = d.getElementById("lock-password");
      return { avatar: d.querySelector('img[data-avatar="lock"]').getAttribute("src"), name: d.body.textContent.includes("Sivanesh S"),
        type: input.type, placeholder: input.placeholder, label: input.getAttribute("aria-label"), focused: d.activeElement === input,
        arrow: input.form.contains(d.getElementById("unlock-button")), hint: d.querySelector("[data-lock-hint]").textContent.trim(),
        blur: d.querySelector("[data-lock-blur]").style.backdropFilter };
    })()`);
    assert.deepStrictEqual(lock, { avatar: './avatar.webp', name: true, type: 'password', placeholder: 'Enter Password', label: 'Enter Password',
      focused: true, arrow: true, hint: 'Enter any text and press Return to unlock', blur: 'blur(28px)' });
    await shot('macos-lock', page);

    // "hello" + Return unlocks, quickly.
    await page.type('#lock-password', 'hello', { frame });
    const started = Date.now();
    await page.press('Enter');
    await page.waitFor(stageIs('desktop'), 5000);
    const took = Date.now() - started;
    assert.ok(took < 1000, `unlocked in ${took}ms`);
    await appear(page, 'img[alt="Finder"]');
    await pause(page, 600);

    // Menu bar → Lock Screen returns to it; an empty box still unlocks with the arrow.
    await click(page, '#system-menu');
    await appear(page, '#lock-screen-item');
    await pause(page, 300);
    await click(page, '#lock-screen-item');
    await page.waitFor(stageIs('lock'), 5000);
    assert.strictEqual(await page.eval(`${doc}.getElementById("lock-password").value`), '', 'the box is cleared on lock');
    await pause(page, 400);
    await click(page, '#unlock-button');
    await page.waitFor(stageIs('desktop'), 5000);
    await page.click('#macos-close');
    await page.waitFor(gone);
    ownErrorsOnly(page);
  });

  await test('exit works from the boot screen, lock screen and desktop, in the overlay and standalone', async (page) => {
    await page.viewport(1280, 800);
    await page.emulate('dark', { motion: 'no-preference' });
    // Overlay: the page's ✕ at every stage.
    for (const stage of ['boot', 'lock', 'desktop']) {
      await page.goto(site, complete);
      await page.eval('localStorage.clear(); localStorage.setItem("os_dhristi_visible", "false")');
      await page.click('#macos-launch');
      if (stage === 'boot') await appear(page, '[data-boot]');
      if (stage === 'lock') await page.waitFor(stageIs('lock'), 15000);
      if (stage === 'desktop') await unlock(page);
      assert.ok(await page.eval(stageIs(stage)), `overlay is at ${stage}`);
      assert.strictEqual(await page.eval(has('#exit-standalone')), false, 'no second exit inside the overlay');
      await page.click('#macos-close');
      await page.waitFor(gone);
      assert.strictEqual(await page.count('body > [inert]'), 0);
    }

    // Standalone (/apps/ links straight to it): its own Exit button before unlock, the menu after.
    const standalone = new URL('../macos/index.html', base).href;
    const here = (sel) => `Boolean(document.querySelector(${JSON.stringify(sel)}))`;
    for (const stage of ['boot', 'lock', 'desktop']) {
      await page.goto(standalone, complete);
      await page.eval('localStorage.setItem("os_dhristi_visible", "false")');
      if (stage === 'boot') await page.waitFor(`${here('[data-stage="boot"]')} && ${here('#exit-standalone')}`, 15000);
      if (stage === 'lock') await page.waitFor(`${here('[data-stage="lock"]')} && ${here('#unlock-button')}`, 15000);
      if (stage === 'desktop') {
        await page.waitFor(`${here('[data-stage="lock"]')} && ${here('#unlock-button')}`, 15000);
        await pause(page, 300);
        await page.click('#unlock-button');
        await page.waitFor(here('[data-stage="desktop"]'), 15000);
        assert.strictEqual(await page.eval(here('#exit-standalone')), false, 'the desktop uses its menu instead');
        await pause(page, 800);
        await page.click('#system-menu');
        await page.waitFor(here('#exit-to-portfolio'));
        await pause(page, 300);
        await page.click('#exit-to-portfolio');
      } else {
        assert.ok(await page.eval(here(`[data-stage="${stage}"]`)), `standalone is at ${stage}`);
        await page.click('#exit-standalone');
      }
      await page.waitFor(`location.href === ${JSON.stringify(site)} && document.readyState === "complete"`, 15000);
    }
    ownErrorsOnly(page);
  });

  for (const w of warnings) console.log("  warn  " + w);
}
