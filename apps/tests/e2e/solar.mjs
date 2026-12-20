// Main site: the solar system engine. Travel, input isolation, fit, fallbacks and the pause under the simulator.
import assert from 'node:assert';

const complete = 'document.readyState === "complete" && Boolean(window.SolarPortfolio) && document.getElementById("spaceViewport").dataset.settled !== undefined';
const planet = 'Number(document.getElementById("spaceViewport").dataset.planet)';
const sleep = (page, ms) => page.eval(`new Promise((r) => setTimeout(r, ${ms}))`);

export default async function solar({ test, base, shot }) {
  const site = new URL('../index.html', base).href;
  async function open(page, { motion = 'reduce', hash = '' } = {}) {
    await page.emulate('dark', { motion });
    // Adding only a hash would not load the page again, and goto waits for a load.
    if (hash) await page.goto('about:blank', 'true');
    await page.goto(site + hash, complete);
    await sleep(page, 200);
  }
  const at = (page, n) => page.waitFor(`${planet} === ${n} && document.getElementById("spaceViewport").dataset.settled === "true"`, 20000);
  const box = (page, selector) =>
    page.eval(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, top: r.top, height: r.height }; })()`);

  await test('dots, keys, wheel, empty-space drag, links and the address all travel', async (page) => {
    await open(page);
    assert.strictEqual(await page.count('.dot-btn'), 9);
    assert.strictEqual((await page.text('.dot-nav')).trim(), '', 'the dots carry no text');
    await page.click('.dot-btn:nth-child(3)');
    await at(page, 2);
    for (const [key, n] of [['ArrowDown', 3], ['ArrowUp', 2], ['End', 8], ['Home', 0], ['PageDown', 1], ['9', 8], ['1', 0]]) {
      await page.eval('document.activeElement.blur()');
      await page.press(key);
      await at(page, n);
    }
    await page.wheel(300, 600, 0, 120);
    await at(page, 1);
    assert.strictEqual(await page.count('.dot-nav'), 1, 'one planet rail');
    assert.ok(!(await page.eval('/scrub/i.test(document.documentElement.outerHTML)')));
    await page.eval('window.SolarPortfolio.goTo("publications")');
    await at(page, 7);
    await page.click('.brand-link');
    await at(page, 0);
    await page.drag([[300, 600], [300, 500], [300, 380]]);
    await page.waitFor(`${planet} >= 1`);
    await open(page, { hash: '#contact' });
    await at(page, 8);
  });

  await test('a card that overflows scrolls itself, and never moves the planets', async (page) => {
    await open(page);
    await page.eval('document.querySelector(".is-front .ux-text").textContent = "long text ".repeat(400)');
    const card = await box(page, '.is-front .ux-content');
    await page.wheel(card.x, card.y, 0, 120);
    await page.waitFor('document.querySelector(".is-front .ux-content").scrollTop > 20');
    await sleep(page, 500);
    assert.strictEqual(await page.eval(planet), 0, 'wheel');
    await page.drag([[card.x, card.y], [card.x, card.y - 80], [card.x, card.y - 160]]);
    await sleep(page, 500);
    assert.strictEqual(await page.eval(planet), 0, 'drag');
    assert.strictEqual(await page.eval('[...document.querySelectorAll(".ux-parent")].filter((c) => getComputedStyle(c).pointerEvents === "auto").length'), 1, 'only the front card takes the pointer');
  });

  await test('cards show the basics; OPEN shows the full section and gives the focus back', async (page) => {
    await open(page);
    const panels = ['panel-profile', 'panel-education', 'panel-experience', 'shelf-projects', null, null, 'shelf-blogs', 'panel-publications', 'panel-contact'];
    const shown = '[...document.querySelectorAll(".panel:not([hidden])")].map((p) => p.id)';
    for (const [n, id] of panels.entries()) {
      await page.eval(`document.querySelectorAll(".dot-btn")[${n}].click()`);
      await at(page, n);
      assert.deepStrictEqual(await page.eval(shown), [], 'nothing opens by itself');
      if (!id) continue; // Jupiter and Saturn have no card
      const card = await page.eval('(() => { const c = document.querySelector(".is-front .ux-parent"); return { rings: c.querySelectorAll(".ux-circle").length, icon: Boolean(document.querySelector(c.querySelector(".ux-circle:last-child use").getAttribute("href"))), words: c.querySelector(".ux-text").textContent.split(" ").length, links: c.querySelectorAll(".ux-social-btn[href][aria-label]").length }; })()');
      assert.ok(card.rings === 5 && card.icon && card.words < 30 && card.links >= 2, JSON.stringify(card));
      await page.click('.is-front .ux-more-btn');
      assert.deepStrictEqual(await page.eval(shown), [id]);
      assert.ok(await page.eval(`document.activeElement === document.querySelector("#${id} .panel-close") && document.getElementById("spaceViewport").inert`));
      await page.press('End');
      await page.wheel(640, 400, 0, 240);
      await sleep(page, 400);
      assert.strictEqual(await page.eval(planet), n, 'the planets rest behind it');
      if (n % 2) await page.press('Escape');
      else await page.click(`#${id} .panel-close`);
      assert.deepStrictEqual(await page.eval(shown), []);
      assert.ok(await page.eval('document.activeElement === document.querySelector(".is-front .ux-more-btn")'), 'focus returns');
    }
  });

  const satellite = `(() => {
    const el = document.getElementById("photoSatellite"), r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, z: el.style.zIndex };
  })()`;
  const moved = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  await test('the photo satellite is a 3D model of the simulator\'s photo, beside the first planet only', async (page) => {
    for (const [w, h, min, max] of [[1440, 900, 128, 156], [1280, 720, 128, 156], [390, 844, 84, 100]]) {
      await page.viewport(w, h);
      await open(page);
      await page.waitFor('document.getElementById("photoSatellite").classList.contains("is-3d")', 90000);
      const look = await page.eval('(() => { const el = document.getElementById("photoSatellite"), img = el.querySelector("img"); return { size: el.offsetWidth, src: img.getAttribute("src"), alt: img.alt, wide: document.documentElement.scrollWidth > innerWidth }; })()');
      assert.deepStrictEqual([look.src, look.alt, look.wide], ['macos/avatar.webp', 'Sivanesh S', false]);
      assert.ok(look.size >= min && look.size <= max, `${w}: ${look.size}px`);
    }
    assert.strictEqual(await page.count('.ux-card img, #panel-profile img'), 0, 'the card and the section have no photo');
    await page.eval('document.querySelectorAll(".dot-btn")[1].click()');
    await at(page, 1);
    assert.ok(await page.eval('document.getElementById("photoSatellite").hidden'), 'it stays with the first planet');
  });

  await test('the photo satellite goes round by itself, and rests with reduced motion', async (page) => {
    for (const motion of ['no-preference', 'reduce']) {
      await open(page, { motion });
      const before = await page.eval(satellite);
      await sleep(page, 2500);
      const far = moved(before, await page.eval(satellite));
      assert.ok(motion === 'reduce' ? far === 0 : far > 5, `${motion}: ${far}px`);
    }
  });

  await test('the photo satellite is moved by dragging and by the arrow keys, and the planets stay', async (page) => {
    await open(page); // reduced motion: only the visitor moves it
    const start = await page.eval(satellite);
    await page.drag([[start.x, start.y], [start.x + 15, start.y + 25], [start.x + 40, start.y + 60]]);
    await sleep(page, 300);
    const dragged = await page.eval(satellite);
    assert.ok(moved(start, dragged) > 20, `dragged ${moved(start, dragged)}px`);
    await page.eval('document.getElementById("photoSatellite").focus()');
    const seen = new Set([dragged.z]);
    for (let i = 0; i < 32; i++) {
      await page.press('ArrowRight');
      await sleep(page, 40);
      seen.add((await page.eval(satellite)).z);
    }
    assert.deepStrictEqual([...seen].sort(), ['4', '6'], 'behind the planet and in front of it');
    assert.strictEqual(await page.eval(planet), 0);
    assert.strictEqual(await page.count('.panel:not([hidden])'), 0);
  });

  await test('entries open one at a time, and links inside a section travel', async (page) => {
    await open(page, { hash: '#education' });
    await at(page, 1);
    await page.click('.is-front .ux-more-btn');
    await page.eval('document.querySelector(".edu-header").focus()');
    await page.press(' ');
    await page.waitFor('document.querySelector(".edu-block").classList.contains("active")');
    await page.click('.edu-block:nth-child(2) .edu-header');
    assert.deepStrictEqual(await page.eval('[...document.querySelectorAll(".edu-block")].map((b) => [b.classList.contains("active"), b.querySelector(".edu-header").getAttribute("aria-expanded")])'), [[false, 'false'], [true, 'true']]);
    await page.waitFor('(() => { const d = document.querySelector(".edu-block.active .edu-details"); return d.clientHeight >= d.firstElementChild.scrollHeight; })()');
    await page.press('Escape');
    await page.eval('window.SolarPortfolio.goTo("home")');
    await at(page, 0);
    await page.click('.is-front .ux-more-btn');
    await page.click('#panel-profile a[href="#education"]');
    await at(page, 1);
    assert.strictEqual(await page.count('.panel:not([hidden])'), 0);
  });

  await test('one Projects card, on Mars; Jupiter and Saturn keep the planet, the heading and the spacecraft', async (page) => {
    await open(page, { motion: 'no-preference' });
    const cards = await page.eval('[...document.querySelectorAll(".ux-parent")].map((c) => [Number(c.dataset.planet), c.querySelector(".ux-title").textContent.trim()])');
    assert.deepStrictEqual(cards.map(([n]) => n), [0, 1, 2, 3, 6, 7, 8]);
    assert.deepStrictEqual(cards.filter(([, title]) => /projects/i.test(title)), [[3, 'Projects']]);
    for (const [key, n] of [['5', 4], ['6', 5]]) {
      await page.press(key);
      await at(page, n);
      await sleep(page, 900);
      const view = await page.eval('({ front: document.querySelectorAll(".card-item.is-front").length, heading: document.querySelector(".big-text.is-active").textContent, craft: !document.getElementById("galileo").hidden })');
      assert.deepStrictEqual(view, { front: 0, heading: 'PROJECTS', craft: true });
      // Where the card used to be, the planets can be dragged.
      const side = await page.eval('(() => { const g = document.getElementById("galileo").getBoundingClientRect(); const x = innerWidth - (g.left + g.width / 2); return { x, free: document.elementFromPoint(x, innerHeight / 2).closest("button, a, .item") === null }; })()');
      assert.ok(side.free, 'nothing lies there');
      await page.drag([[side.x, 400], [side.x, 330], [side.x, 250]]);
      await at(page, n + 1);
      await page.press(key);
      await at(page, n);
      await sleep(page, 300);
      const craft = await box(page, '#galileo');
      await page.drag([[craft.x, craft.y], [craft.x + 30, craft.y - 30], [craft.x + 60, craft.y - 90]]);
      await sleep(page, 400);
      assert.deepStrictEqual([await page.count('.panel:not([hidden])'), await page.eval(planet)], [0, n], 'a drag turns it');
      await page.clickAt(craft.x, craft.y);
      await page.waitFor('!document.getElementById("shelf-projects").hidden');
      assert.strictEqual(await page.text('#projects .bs-cap-year'), '01 / 09', 'every project is on the shelf');
      await page.press('Escape');
      await page.waitFor('document.getElementById("shelf-projects").hidden');
    }
  });

  await test('the theme switch stands bottom left, clear of the dots, the cards and the bar at every size', async (page) => {
    const bad = [];
    for (const [width, height] of [[360, 640], [360, 740], [390, 844], [640, 900], [844, 390], [1024, 560], [1280, 600], [1280, 700], [1366, 768], [1440, 900], [1920, 1080]]) {
      for (const open_ of [true, false]) {
        await page.viewport(width, height);
        await page.goto(site, complete);
        await page.eval(`sessionStorage.setItem("portfolioHudMinimized", "${open_ ? 0 : 1}")`);
        await open(page);
        for (const n of [0, 1, 3, 4]) {
          await page.eval(`document.querySelectorAll(".dot-btn")[${n}].click()`);
          await at(page, n);
          await sleep(page, 500);
          const out = await page.eval(`(() => {
            const r = (q) => document.querySelector(q)?.getBoundingClientRect() ?? { width: 0 };
            const s = r("#theme-switch"), d = r("#dotNav"), bar = r("#portfolio-hud:not(.is-hidden)"), cue = r("#scrollCue"), out = [];
            const hit = (a, b) => b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
            for (const q of ["#dotNav", ".is-front .ux-parent", "#portfolio-hud:not(.is-hidden)", "#hud-reopen-btn", ".site-header", "#galileo"]) if (hit(s, r(q))) out.push("switch on " + q);
            if (hit(d, bar)) out.push("dots on the bar");
            if (d.top < r(".site-header").bottom) out.push("dots under the header");
            if (bar.width && Math.abs(bar.height - (innerHeight - bar.top)) > 1) out.push("bar");
            if (bar.width && s.bottom > bar.top - 9) out.push("gap " + (bar.top - s.bottom));
            if (bar.width && getComputedStyle(document.getElementById("scrollCue")).display !== "none" && cue.bottom > bar.top) out.push("cue on the bar");
            if (s.left < 13 || s.left > 62 || s.width < 34) out.push("place " + [s.left, s.width]);
            const b = document.elementFromPoint(s.left + s.width / 2, s.top + s.height / 2);
            if (b.closest("#theme-switch") === null) out.push("covered");
            return out;
          })()`);
          if (out.length) bad.push(`${width}x${height} ${open_ ? 'bar' : 'pill'} planet ${n}: ${out}`);
        }
      }
    }
    assert.deepStrictEqual(bad, []);
    assert.strictEqual(await page.count('.site-header #theme-switch, .site-header [role="switch"]'), 0);
    const label = await page.eval('(() => { const s = document.getElementById("theme-switch"); return [s.getAttribute("role"), s.getAttribute("aria-label"), s.textContent.trim(), document.querySelectorAll("[role=switch]").length]; })()');
    assert.deepStrictEqual(label, ['switch', 'Toggle solar light theme', '', 1]);
    // A press, a wheel or a swipe on it never moves the planets; a press and the keyboard work it.
    const s = await box(page, '#theme-switch');
    await page.wheel(s.x, s.y, 0, 240);
    await sleep(page, 500);
    assert.strictEqual(await page.eval(planet), 4, 'wheel');
    await page.eval('document.getElementById("theme-switch").focus()');
    await page.press(' ');
    assert.strictEqual(await page.eval('document.documentElement.dataset.theme'), 'light');
    await page.press('Enter');
    assert.strictEqual(await page.eval('document.documentElement.dataset.theme'), 'dark');
    assert.strictEqual(await page.eval(planet), 4);
    assert.strictEqual(await page.eval('getComputedStyle(document.querySelector(".ts-thumb")).transitionDuration.split(", ").every((d) => d === "0s")'), true, 'no glide with reduced motion');
  });

  const craftPixels = `new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
    const gl = document.querySelector("#galileo canvas"), c = document.createElement("canvas");
    c.width = c.height = 60;
    const x = c.getContext("2d");
    x.drawImage(gl, 0, 0, 60, 60);
    const d = x.getImageData(0, 0, 60, 60).data, alpha = (px, py) => d[(py * 60 + px) * 4 + 3];
    done({ centre: alpha(30, 30), corners: [alpha(0, 0), alpha(59, 0), alpha(0, 59), alpha(59, 59)] });
  })))`;

  await test('the spacecraft floats beside Mars to Uranus only, with nothing around it', async (page) => {
    await open(page, { motion: 'no-preference' });
    assert.strictEqual(await page.count('#galileo *'), 0, 'not created before it is needed');
    const labels = [];
    for (let n = 0; n < 9; n++) {
      await page.eval(`document.querySelectorAll(".dot-btn")[${n}].click()`);
      await at(page, n);
      labels.push(await page.eval('(() => { const g = document.getElementById("galileo"); return g.hidden ? "" : g.getAttribute("aria-label"); })()'));
    }
    const books = 'Open Projects Bookshelf';
    assert.deepStrictEqual(labels, ['', '', '', books, books, books, 'Open Blogs Bookshelf', '', '']);
    await page.eval('window.SolarPortfolio.goTo("projects")');
    await at(page, 3);
    const look = await page.eval('(() => { const g = document.getElementById("galileo"), s = getComputedStyle(g); return [g.type, g.children.length, s.backgroundColor, s.backgroundImage, s.borderTopWidth, s.paddingTop]; })()');
    assert.deepStrictEqual(look, ['button', 1, 'rgba(0, 0, 0, 0)', 'none', '0px', '0px']);
    // The shaders link in the background, so the first picture takes a moment.
    await page.waitFor(`(async () => (await ${craftPixels}).centre > 200)()`, 20000);
    const pixels = await page.eval(craftPixels);
    assert.deepStrictEqual(pixels.corners, [0, 0, 0, 0], 'on a transparent canvas');
  });

  await test('dragging the spacecraft turns it; a click, Enter and Space open the shelf', async (page) => {
    await open(page, { motion: 'no-preference' });
    await page.eval('window.SolarPortfolio.goTo("projects")');
    await at(page, 3);
    const craft = await box(page, '#galileo');
    await page.drag([[craft.x, craft.y], [craft.x + 30, craft.y - 30], [craft.x + 60, craft.y - 90]]);
    await page.wheel(craft.x, craft.y, 0, 240);
    await sleep(page, 700);
    assert.strictEqual(await page.count('.panel:not([hidden])'), 0, 'a drag is not a click');
    assert.strictEqual(await page.eval(planet), 3, 'and it does not travel');
    const opens = async (act, id) => {
      await act();
      await page.waitFor(`!document.getElementById("${id}").hidden`);
      await page.press('Escape');
      await page.waitFor(`document.getElementById("${id}").hidden && document.activeElement.id === "galileo"`);
    };
    await opens(() => page.clickAt(craft.x, craft.y), 'shelf-projects');
    await opens(() => page.press('Enter'), 'shelf-projects');
    await page.eval('window.SolarPortfolio.goTo("blogs")');
    await at(page, 6);
    await page.eval('document.getElementById("galileo").focus()');
    await opens(() => page.press(' '), 'shelf-blogs');
  });

  await test('the page uses three WebGL contexts, and the spacecraft rests when it cannot be seen', async (page) => {
    await page.inject('window.__gl = new Set(); window.__draws = 0; const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, ...rest) { const c = get.call(this, type, ...rest); if (/webgl/.test(type) && c) { window.__gl.add(c); if (!this.id) { const clear = c.clear.bind(c); c.clear = (m) => { window.__draws++; clear(m); }; } } return c; };');
    await open(page, { motion: 'no-preference' });
    assert.strictEqual(await page.eval('window.__gl.size'), 2, 'the planets and the photo');
    const draws = async () => {
      const before = await page.eval('window.__draws');
      await sleep(page, 500);
      return (await page.eval('window.__draws')) - before;
    };
    for (const id of ['projects', 'blogs', 'projects']) {
      await page.eval(`window.SolarPortfolio.goTo("${id}")`);
      await page.waitFor('document.getElementById("spaceViewport").dataset.settled === "true" && !document.getElementById("galileo").hidden', 20000);
    }
    await page.waitFor('window.__draws > 5', 20000);
    assert.strictEqual(await page.eval('window.__gl.size'), 3);
    await at(page, 3);
    await page.click('.is-front .ux-more-btn');
    await page.waitFor('!document.getElementById("shelf-projects").hidden');
    await sleep(page, 200);
    assert.strictEqual(await draws(), 0, 'behind the shelf');
    await page.press('Escape');
    await page.eval('window.SolarPortfolio.goTo("home")');
    await at(page, 0);
    assert.strictEqual(await draws(), 0, 'away from its planets');
  });

  await test('nothing lies over the picture, and every canvas matches the screen pixel for pixel', async (page) => {
    for (const [ratio, used] of [[1, 1], [1.25, 1.25], [3, 2]]) {
      await page.inject(`Object.defineProperty(window, "devicePixelRatio", { configurable: true, get: () => ${ratio} });`);
      await open(page);
      await page.eval('window.SolarPortfolio.goTo("projects")');
      await at(page, 3);
      await sleep(page, 200);
      const wrong = await page.eval(`[...document.querySelectorAll("#spaceViewport canvas")].filter((c) => c.clientWidth && (c.width !== Math.round(c.clientWidth * ${used}) || c.height !== Math.round(c.clientHeight * ${used}))).map((c) => [c.id, c.width, c.clientWidth])`);
      assert.deepStrictEqual(wrong, [], `ratio ${ratio}`);
      assert.strictEqual(await page.count('#spaceViewport canvas'), 7);
    }
    assert.strictEqual(await page.count('.scanlines, .noise'), 0);
    assert.ok(await page.eval('[...document.styleSheets].every((s) => { try { return ![...s.cssRules].some((r) => /repeating-|feTurbulence|pixelated|crisp-edges|background-size: 100% 4px/.test(r.cssText)); } catch { return true; } })'));
    assert.strictEqual(await page.eval('getComputedStyle(document.getElementById("planetCanvas")).filter'), 'none');
  });

  await test('cards stay on screen, clear of the dots, the theme switch and the bars', async (page) => {
    const bad = [];
    for (const [width, height] of [[360, 740], [390, 640], [768, 1024], [844, 390], [1024, 768], [1280, 720], [1440, 900], [1920, 1080]]) {
      await page.viewport(width, height);
      await open(page);
      for (let n = 0; n < 9; n++) {
        await page.eval(`document.querySelectorAll(".dot-btn")[${n}].click()`);
        await at(page, n);
        if (n === 4 || n === 5) continue; // no card
        const hits = await page.eval(`(() => {
          const box = (q) => document.querySelector(q).getBoundingClientRect();
          const c = box(".is-front .ux-parent");
          const hit = (b) => b.width && c.left < b.right && b.left < c.right && c.top < b.bottom && b.top < c.bottom;
          const g = box("#galileo");
          const out = ["#dotNav", "#theme-switch", ".site-header", "#portfolio-hud:not(.is-hidden), #hud-reopen-btn:not([hidden])"].filter((q) => hit(box(q)));
          const text = document.querySelector(".is-front .ux-content");
          if (text.scrollHeight > text.clientHeight + 1) out.push("text cut by " + (text.scrollHeight - text.clientHeight));
          if (box("#dotNav").top < box(".site-header").bottom) out.push("dots under the header");
          if (c.left < 0 || c.right > innerWidth || c.bottom > innerHeight || c.height < 150) out.push("size " + [c.left, c.top, c.right, c.bottom].map(Math.round));
          if (g.width && c.left < g.right && g.left < c.right && c.top < g.bottom && g.top < c.bottom) out.push("spacecraft on the card");
          if (g.width && (g.width < 80 || g.left < 0 || g.right > innerWidth)) out.push("spacecraft " + [g.left, g.right, g.width].map(Math.round));
          return out;
        })()`);
        if (hits.length) bad.push(`${width}x${height} planet ${n}: ${hits}`);
        await shot(`solar-${width}-${n}`, page);
      }
      assert.ok((await page.eval('document.documentElement.scrollWidth')) <= width);
    }
    assert.deepStrictEqual(bad, []);
  });

  const header = `(() => {
    const h = document.getElementById("top-nav"), r = h.getBoundingClientRect(), visible = (el) => getComputedStyle(el).visibility !== "hidden" && getComputedStyle(el).opacity > 0.5 && el.getBoundingClientRect().width > 8;
    return { scrolled: h.classList.contains("is-scrolled"), left: r.left, right: r.right, width: r.width, height: r.height, over: h.scrollWidth - h.clientWidth,
      extras: [...h.querySelectorAll(".nav-extra")].map((el) => [el.textContent, visible(el), el.tabIndex, el.getAttribute("aria-hidden"), getComputedStyle(el).pointerEvents]),
      role: visible(h.querySelector(".anim-container")), controls: [...h.querySelectorAll("a, button")].filter(visible).length };
  })()`;

  await test('the header: controls at both ends on the first planet, a tight pill with WORK and LET\'S TALK after it', async (page) => {
    for (const width of [360, 460, 640, 641, 1280]) {
      await page.viewport(width, 800);
      await open(page, { motion: 'no-preference' });
      const top = await page.eval(header);
      assert.ok(top.over <= 0, 'nothing overflows');
      assert.deepStrictEqual([top.scrolled, top.controls, top.width, top.role], [false, 2, width, width > 640], JSON.stringify(top));
      assert.deepStrictEqual(top.extras, [['WORK', false, -1, 'true', 'none'], ["LET'S TALK", false, -1, 'true', 'none']]);
      const bar = await page.eval(`(() => {
        const b = document.getElementById("macos-launch"), r = b.getBoundingClientRect(), brand = document.querySelector(".brand-link").getBoundingClientRect();
        return { text: document.querySelector(".sparkle-button").textContent.trim(), icon: b.querySelector("svg").clientWidth, order: brand.left < 60 && r.right > innerWidth - 60,
          gone: document.querySelectorAll(".hud, .hud-line, #fps, #velReadout, #coord, .nav-links").length, blend: getComputedStyle(document.querySelector(".nav-brand")).mixBlendMode,
          gap: document.elementFromPoint(innerWidth / 2 + 20, 30).closest("#spaceViewport") !== null, words: document.getElementById("top-nav").textContent.match(/HOME|EDUCATION|PROJECTS|BLOGS|PUBLICATIONS|APPS|ABOUT|LABS|ALERAK/i) };
      })()`);
      assert.deepStrictEqual(bar, { text: '', icon: 22, order: true, gone: 0, blend: 'normal', gap: true, words: null });
      const button = await box(page, '#macos-launch');
      await page.mouse(button.x, button.y);
      const burst = await page.eval(`new Promise((done) => { let right = 0, seen = 0, t = performance.now(); (function look() {
        for (const p of document.querySelectorAll(".particle")) { const r = p.getBoundingClientRect(); right = Math.max(right, r.right); if (getComputedStyle(p).opacity > 0.3) seen++; }
        if (performance.now() - t < 1500) requestAnimationFrame(look); else done({ right, seen, scroll: document.documentElement.scrollWidth });
      })(); })`);
      assert.ok(burst.seen > 0 && burst.right <= width && burst.scroll <= width, JSON.stringify(burst));
      await page.mouse(width / 2, 500);
      await page.wheel(width / 2, 30, 0, 120);
      await page.waitFor('document.getElementById("top-nav").classList.contains("is-scrolled")');
      await sleep(page, 900);
      const pill = await page.eval(header);
      assert.deepStrictEqual(pill.extras, [['WORK', true, 0, 'false', 'auto'], ["LET'S TALK", true, 0, 'false', 'auto']]);
      assert.ok(pill.controls === 4 && !pill.role && pill.over <= 0, JSON.stringify(pill));
      assert.ok(pill.left >= 11 && pill.right <= width - 11 && pill.height < 72 && pill.width < 600 && Math.abs(pill.left + pill.right - width) < 2, JSON.stringify(pill));
    }
  });

  await test('the roles take turns in brackets that fit each one, and rest on the first when asked or out of sight', async (page) => {
    const ROLES = ['AI Architect', 'Forward Deployed Engineer', 'Quantum Computing Enthusiast', 'AI/ML & MLOps Engineer', 'XR/Spatial Computing & Human-Centered AI Developers', 'AI Security Architect'];
    const look = `(() => { const c = document.querySelector(".anim-container"), on = document.querySelectorAll(".anim-item.is-on"), box = (e) => e.getBoundingClientRect();
      const a = box(c), t = box(on[0]), brand = box(document.querySelector(".brand-link")), b = box(document.getElementById("macos-launch")), s = getComputedStyle(c);
      return { one: on.length, text: on[0].textContent, left: t.left - a.left, right: a.right - t.right, room: b.left - a.right, brand: brand.left, level: Math.abs(a.top + a.height / 2 - b.top - b.height / 2), size: parseFloat(s.fontSize), colour: s.color, edge: getComputedStyle(c, "::before").color }; })()`;
    for (const width of [641, 1280]) {
      await page.viewport(width, 800);
      await open(page, { motion: 'no-preference' });
      assert.deepStrictEqual(await page.eval('[...document.querySelectorAll(".anim-item")].map((i) => i.textContent)'), ROLES);
      const left = (await page.eval(look)).brand;
      for (const [i, role] of [...ROLES.slice(1), ROLES[0]].entries()) {
        await page.waitFor(`document.querySelectorAll(".anim-item")[${(i + 1) % 6}].classList.contains("is-on")`, 8000);
        await sleep(page, 700);
        const now = await page.eval(look);
        assert.ok(now.one === 1 && now.text === role && now.brand === left && now.level < 1 && now.room > 20, JSON.stringify(now));
        assert.ok(now.left > 5 && now.left < 24 && Math.abs(now.left - now.right) < 4, 'the brackets hug ' + JSON.stringify(now));
      }
    }
    const { colour, edge, size } = await page.eval(look);
    assert.deepStrictEqual([colour, edge], ['rgb(92, 255, 122)', 'rgba(0, 243, 255, 0.6)']);
    assert.ok(size >= 10.8 && size <= 12.5, size);
    // Nobody is looking: a hidden tab, or the pill.
    await page.eval('Object.defineProperty(document, "hidden", { value: true, configurable: true })');
    await sleep(page, 300);
    const before = (await page.eval(look)).text;
    await sleep(page, 3600);
    assert.strictEqual((await page.eval(look)).text, before, 'hidden tab');
    await open(page, { motion: 'reduce' });
    await sleep(page, 3600);
    assert.strictEqual((await page.eval(look)).text, 'AI Architect', 'reduced motion');
    await page.click('#theme-switch');
    const day = await page.eval(look);
    assert.deepStrictEqual([day.colour, day.edge], ['rgb(0, 122, 61)', 'rgba(0, 122, 61, 0.45)']);
  });

  await test('LET\'S TALK is quiet glass at rest and fills with green from the left', async (page) => {
    const look = `(() => { const a = document.querySelector(".nav-talk"), s = getComputedStyle(a), f = getComputedStyle(a, "::after"), r = a.getBoundingClientRect(), mid = (e) => { const b = document.querySelector(e).getBoundingClientRect(); return b.top + b.height / 2; };
      return { bg: s.backgroundColor, line: s.border, radius: s.borderRadius, ink: s.color, clip: s.overflow, fill: f.backgroundColor, at: Math.round(new DOMMatrix(f.transform).e / r.width * 100), time: f.transitionDuration, glow: s.boxShadow.includes("18px"), tall: r.height, level: Math.max(Math.abs(mid(".nav-talk") - mid(".nav-work")), Math.abs(mid(".nav-talk") - mid("#macos-launch"))) }; })()`;
    for (const [theme, rest, over] of [
      ['dark', ['rgba(57, 255, 20, 0.08)', '1px solid rgba(57, 255, 20, 0.48)', 'rgb(217, 255, 224)'], ['rgb(57, 255, 20)', 'rgb(4, 11, 6)']],
      ['light', ['rgba(0, 122, 61, 0.08)', '1px solid rgba(0, 122, 61, 0.45)', 'rgb(6, 78, 59)'], ['rgb(0, 122, 61)', 'rgb(255, 255, 255)']],
    ]) {
      await open(page, { motion: 'no-preference' });
      if (theme === 'light') await page.click('#theme-switch');
      await page.mouse(640, 500);
      await page.eval('window.SolarPortfolio.goTo("education")');
      await at(page, 1);
      await sleep(page, 900);
      const a = await page.eval(look);
      assert.deepStrictEqual([a.bg, a.line, a.ink], rest, theme);
      assert.ok(a.radius === '8px' && a.clip === 'hidden' && a.at <= -99 && a.time === '0.35s' && a.tall >= 30 && a.tall <= 34 && a.level < 1, JSON.stringify(a));
      const b = await box(page, '.nav-talk');
      await page.mouse(b.x, b.y);
      await sleep(page, 700);
      const hot = await page.eval(look);
      assert.deepStrictEqual([hot.fill, hot.ink, hot.at], [...over, 0], theme);
      if (theme === 'dark') assert.ok(hot.glow);
    }
    await page.mouse(640, 500);
    await page.eval('document.querySelector(".nav-work").focus()');
    await page.press('Tab');
    await sleep(page, 700);
    const focused = await page.eval(look);
    assert.ok(focused.at === 0 && await page.eval('document.activeElement.classList.contains("nav-talk")'), 'the keyboard gets the same');
  });

  await test('WORK goes to Earth and LET\'S TALK to Pluto; no header control drags the planets', async (page) => {
    await open(page, { motion: 'no-preference' });
    await page.eval('window.SolarPortfolio.goTo("education")');
    await at(page, 1);
    await sleep(page, 700);
    for (const [selector, n] of [['.nav-work', 2], ['.nav-talk', 8], ['.nav-work', 2]]) {
      await page.click(selector);
      await at(page, n);
    }
    for (const selector of ['.nav-work', '.nav-talk', '#theme-switch', '#macos-launch']) {
      const b = await box(page, selector);
      await page.drag([[b.x, b.y], [b.x + 4, b.y + 60], [b.x + 4, b.y + 220]]);
      await sleep(page, 500);
      assert.strictEqual(await page.eval(planet), 2, selector);
    }
    // Back on the first planet the two leave the tab order, and the keyboard is not left on a hidden link.
    await page.eval('document.querySelector(".nav-work").focus()');
    await page.press('Home');
    await at(page, 0);
    assert.ok(await page.eval('document.activeElement.classList.contains("brand-link")'));
  });

  await test('WORK decodes on hover and is whole again the moment the mouse leaves', async (page) => {
    await open(page, { motion: 'no-preference' });
    await page.eval('window.SolarPortfolio.goTo("experience")');
    await at(page, 2);
    await sleep(page, 700);
    await page.eval('window.__words = new Set(); new MutationObserver(() => window.__words.add(document.querySelector(".nav-work-text").textContent)).observe(document.querySelector(".nav-work-text"), { childList: true, characterData: true, subtree: true })');
    const work = await box(page, '.nav-work');
    await page.mouse(work.x, work.y);
    await sleep(page, 150);
    await page.mouse(640, 500);
    await sleep(page, 60);
    assert.strictEqual(await page.eval('document.querySelector(".nav-work-text").textContent'), 'WORK');
    const seen = await page.eval('window.__words.size');
    assert.ok(seen > 1, `${seen} words`);
    await sleep(page, 300);
    assert.strictEqual(await page.eval('window.__words.size'), seen, 'nothing is left running');
  });

  await test('the mouse gets a neon pointer, a pull and a tilting pill; touch and reduced motion get none', async (page) => {
    const state = `(() => { const c = document.getElementById("cursor"), h = document.getElementById("top-nav"); return { body: document.body.classList.contains("has-custom-cursor"), on: c.classList.contains("is-on"), magnet: c.classList.contains("magnet"), native: getComputedStyle(h.querySelector("button")).cursor, tilt: h.style.transform, pull: document.getElementById("theme-switch").style.translate }; })()`;
    await open(page, { motion: 'no-preference' });
    assert.strictEqual((await page.eval(state)).native, 'pointer', 'the system pointer stays until a mouse moves');
    await page.mouse(300, 600);
    await sleep(page, 100);
    let now = await page.eval(state);
    assert.deepStrictEqual([now.body, now.on, now.magnet, now.native], [true, true, false, 'none']);
    assert.ok(await page.eval('(() => { const i = document.body.appendChild(document.createElement("input")); const c = getComputedStyle(i).cursor; i.remove(); return c === "text"; })()'));
    let s = await box(page, '#theme-switch');
    await page.mouse(s.x + 8, s.y + 8);
    await sleep(page, 500);
    now = await page.eval(state);
    assert.ok(now.magnet && now.pull && !now.tilt, `first planet: ${JSON.stringify(now)}`);
    const ring = await page.eval('(() => { const c = getComputedStyle(document.getElementById("cursor"), "::after"); return parseFloat(c.width); })()');
    assert.ok(ring >= 84 && ring <= 90, `ring ${ring}`);
    await page.mouse(640, 500);
    await page.eval('window.SolarPortfolio.goTo("experience")');
    await at(page, 2);
    await sleep(page, 700);
    s = await box(page, '#macos-launch');
    await page.mouse(s.x, s.y + 10);
    await sleep(page, 500);
    const angles = [...(await page.eval(state)).tilt.matchAll(/rotate[XY]\((.*?)deg/g)].map((m) => Math.abs(m[1]));
    assert.ok(angles.length === 2 && Math.max(...angles) > 1 && Math.max(...angles) <= 7, String(angles));
    await page.mouse(640, 500);
    await sleep(page, 1200);
    now = await page.eval(state);
    assert.deepStrictEqual([now.tilt, now.pull, now.magnet], ['', '', false]);

    await open(page, { motion: 'reduce' });
    await page.eval('window.SolarPortfolio.goTo("experience")');
    await at(page, 2);
    s = await box(page, '#theme-switch');
    await page.mouse(s.x + 6, s.y + 6);
    await sleep(page, 300);
    now = await page.eval(state);
    assert.deepStrictEqual([now.body, now.on, now.native, now.tilt, now.pull], [false, false, 'pointer', '', '']);
    const work = await box(page, '.nav-work');
    await page.mouse(work.x, work.y);
    await sleep(page, 60);
    assert.strictEqual(await page.eval('document.querySelector(".nav-work-text").textContent'), 'WORK');

    // A touch screen answers "no" to every question about hovering.
    await page.inject('const ask = window.matchMedia.bind(window); window.matchMedia = (q) => ask(q.includes("hover: hover") ? "not all" : q);');
    await open(page, { motion: 'no-preference' });
    await page.mouse(300, 600);
    await page.mouse(310, 610);
    await sleep(page, 200);
    now = await page.eval(state);
    assert.deepStrictEqual([now.body, now.on, now.native], [false, false, 'pointer'], 'touch');
  });

  const theme = 'document.documentElement.dataset.theme';
  await test('dark is the default; the switch lights the Sun, is remembered, and the simulator follows', async (page) => {
    await page.inject('window.__contexts = new Set(); const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, ...rest) { const c = get.call(this, type, ...rest); if (/webgl/.test(type) && c) window.__contexts.add(c); return c; };');
    await open(page, { motion: 'no-preference' });
    const sky = 'Number(document.getElementById("skyLayer").style.opacity)';
    const checked = 'document.getElementById("theme-switch").getAttribute("aria-checked")';
    const thumb = 'document.querySelector(".ts-thumb").getBoundingClientRect().top';
    assert.deepStrictEqual([await page.eval(theme), await page.eval(checked), await page.eval(sky)], ['dark', 'false', 0]);
    const down = await page.eval(thumb);
    await page.click('#theme-switch');
    const part = await page.eval(`new Promise((r) => setTimeout(() => r(${sky}), 250))`);
    assert.ok(part < 1, `it fades in: ${part}`);
    await page.waitFor(`${sky} === 1`);
    await sleep(page, 450);
    assert.deepStrictEqual([await page.eval(theme), await page.eval(checked)], ['light', 'true']);
    assert.ok((await page.eval(thumb)) < down - 12, 'the thumb moved up');
    assert.strictEqual(await page.eval('window.__contexts.size'), 1, 'the Sun shares the planets\' context');
    assert.strictEqual(await page.count('.scanlines, .noise'), 0);
    await open(page);
    assert.deepStrictEqual([await page.eval(theme), await page.eval(checked), await page.eval(sky)], ['light', 'true', 1], 'after a reload');
    await page.click('#macos-launch');
    await page.waitFor('Boolean(document.getElementById("macos-frame")?.contentDocument?.querySelector("button"))', 30000);
    assert.strictEqual(await page.eval('document.getElementById("macos-frame").contentDocument.documentElement.classList.contains("dark")'), false);
    await page.mouse(640, 300);
    await page.mouse(660, 320);
    await sleep(page, 600);
    const asleep = await page.eval('[document.getElementById("cursor").classList.contains("is-on"), document.getElementById("top-nav").style.transform, document.querySelector(".sparkle-button").style.translate]');
    assert.deepStrictEqual(asleep, [false, '', ''], 'pointer, tilt and pull rest over the simulator');
    await page.click('#macos-close');
    await page.click('#theme-switch');
    assert.strictEqual(await page.eval(`localStorage.getItem("portfolio-theme")`), 'dark');
    await page.waitFor(`${sky} === 0`);
    page.errors.splice(0, page.errors.length, ...page.errors.filter((e) => !/https?:\/\/(?!127\.0\.0\.1)/.test(e)));
  });

  /* Contrast as seen: the text's own colour against the commonest colour on the screen where it stands. */
  async function contrast(page, selectors) {
    const png = (await page.screenshot({ full: false })).toString('base64');
    return page.eval(`(async () => {
      const img = new Image(); img.src = "data:image/png;base64,${png}"; await img.decode();
      const c = document.createElement("canvas"); c.width = innerWidth; c.height = innerHeight;
      const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, innerWidth, innerHeight);
      const lum = (rgb) => { const [r, g, b] = rgb.map((v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      const one = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
      const out = [];
      for (const el of document.querySelectorAll(${JSON.stringify(selectors)})) {
        const r = el.getBoundingClientRect();
        if (!el.textContent.trim() || r.width < 4 || r.height < 4 || r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth || getComputedStyle(el).visibility === "hidden" || el.closest("[hidden]")) continue;
        const d = x.getImageData(r.left, r.top, r.width, r.height).data, bins = new Map();
        for (let i = 0; i < d.length; i += 4) { const k = [d[i], d[i + 1], d[i + 2]].map((v) => v >> 4).join(); const b = bins.get(k) || [0, 0, 0, 0]; b[0]++; b[1] += d[i]; b[2] += d[i + 1]; b[3] += d[i + 2]; bins.set(k, b); }
        const top = [...bins.values()].sort((a, b) => b[0] - a[0])[0], back = top.slice(1).map((v) => v / top[0]);
        one.clearRect(0, 0, 1, 1); one.fillStyle = getComputedStyle(el).color; one.fillRect(0, 0, 1, 1);
        const ink = one.getImageData(0, 0, 1, 1).data, a = ink[3] / 255, text = back.map((v, i) => ink[i] * a + v * (1 - a));
        const [hi, lo] = [lum(text), lum(back)].sort((p, q) => q - p);
        out.push([(el.className || el.tagName) + " " + el.textContent.trim().slice(0, 18), Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100]);
      }
      return out;
    })()`);
  }

  await test('light theme: every text reaches 4.5:1 on cards, header, bar, sections and shelves', async (page) => {
    await page.inject('try { localStorage.setItem("portfolio-theme", "light"); } catch {}');
    await page.viewport(1440, 900);
    await open(page);
    await page.waitFor('document.getElementById("spaceViewport").dataset.planets === "webgl"', 90000);
    const low = [];
    let checked = 0;
    const check = async (where, selectors) => {
      const found = await contrast(page, selectors);
      checked += found.length;
      low.push(...found.filter(([, ratio]) => ratio < 4.5).map((f) => `${where}: ${f.join(' ')}`));
    };
    for (let n = 0; n < 9; n++) {
      await page.eval(`document.querySelectorAll(".dot-btn")[${n}].click()`);
      await at(page, n);
      await sleep(page, 250);
      await check(`planet ${n}`, '.is-front .ux-title, .is-front .ux-text, .is-front .ux-tags li, .is-front .ux-more-btn, .pk-word, .nav-work, .nav-talk, .hud-live, .hud-time, .hud-headline-text, .hud-headline-badge, .hud-ticker-item, .hud-ticker-tag, .hud-stat-symbol, .hud-stat-value');
      if (n === 4 || n === 5) continue; // no card to open
      await page.click('.is-front .ux-more-btn');
      await page.eval('document.querySelector(".panel:not([hidden]) :is(.edu-header, .exp-header, .pub-header)")?.click()');
      await sleep(page, 500);
      await check(`section ${n}`, '.panel-title, .panel-close, .card-body p, .card-body li, .card-body a, .card-body a span, .stat-num, .stat-label, .edu-inst, .edu-degree, .edu-date, .exp-company, .exp-role, .exp-date, .role-line, .sub-title, .fact-list strong, .chip-list li, .pub-title, .pub-venue, .bs-head h2, .bs-kicker, .bs-cap-title, .bs-cap-sub, .bs-cap-year, .bs-open');
      if (n === 3 || n === 6) {
        await page.eval('document.querySelector(".panel:not([hidden]) .bs-open").click()');
        await page.waitFor('document.querySelector(".bs-detail").dataset.state === "open"');
        await check(`sheet ${n}`, '.bs-d-tags li, .bs-d-title, .bs-d-sub, .bs-d-meta, .bs-d-synopsis, .bs-d-credit, .bs-d-cta, .bs-close');
        await page.press('Escape');
        await page.waitFor('document.querySelector(".bs-detail").dataset.state === "closed"');
      }
      await page.press('Escape');
    }
    assert.ok(checked > 150, `${checked} texts`);
    await page.eval('document.querySelector(".is-front .ux-text").style.color = "#9aa7b8"');
    assert.ok((await contrast(page, '.is-front .ux-text'))[0][1] < 4.5, 'the check notices weak text');
    assert.deepStrictEqual(low, []);
    const sunlit = await page.eval('[...document.querySelectorAll(".big-text.is-active")].map((b) => [getComputedStyle(b).webkitTextStrokeColor, getComputedStyle(b).textShadow, getComputedStyle(b).color])');
    assert.deepStrictEqual(sunlit, [['rgb(0, 122, 61)', 'none', 'rgba(0, 0, 0, 0)']], 'hollow green headings');
  });

  await test('headings decode on arrival, lean with speed, and never stay scrambled', async (page) => {
    await open(page, { motion: 'no-preference' });
    await page.eval('window.__seen = new Set(); window.__skew = 0; (function look() { for (const b of document.querySelectorAll(".big-text")) { if (b.textContent !== b.dataset.text) window.__seen.add(b.dataset.text); window.__skew = Math.max(window.__skew, Math.abs(Number((b.parentElement.style.transform.match(/skewY\\((.*?)deg/) || [])[1] || 0))); } requestAnimationFrame(look); })()');
    for (const n of [8, 2, 6, 1, 7]) {
      await page.eval(`document.querySelectorAll(".dot-btn")[${n}].click()`);
      await sleep(page, 250);
    }
    await at(page, 7);
    await sleep(page, 900);
    const end = await page.eval('({ wrong: [...document.querySelectorAll(".big-text")].filter((b) => b.textContent !== b.dataset.text).length, scrambled: window.__seen.size, skew: window.__skew, active: [...document.querySelectorAll(".big-text.is-active")].map((b) => b.dataset.text), stroke: getComputedStyle(document.querySelector(".big-text.is-active")).webkitTextStrokeColor, now: document.querySelector(".big-text.is-active").parentElement.style.transform })');
    assert.strictEqual(end.wrong, 0);
    assert.ok(end.scrambled > 0 && end.skew > 1 && end.skew <= 5, JSON.stringify(end));
    assert.deepStrictEqual([end.active, end.stroke], [['PUBLICATIONS'], 'rgb(57, 255, 20)']);
    assert.ok(end.now.endsWith('skewY(0deg)'), end.now);
  });

  await test('reduced motion: travel is instant and the scene rests between inputs', async (page) => {
    await page.inject('window.__raf = 0; const raf = window.requestAnimationFrame; window.requestAnimationFrame = (f) => { window.__raf++; return raf(f); };');
    await open(page);
    await page.press('End');
    await at(page, 8);
    await sleep(page, 400);
    const before = await page.eval('window.__raf');
    await sleep(page, 600);
    assert.ok((await page.eval('window.__raf')) - before <= 1, 'no frames while idle');
    assert.strictEqual(await page.eval('document.querySelector(".big-text.is-active").style.filter'), '');
    const moving = await page.eval('[...document.querySelectorAll("#top-nav *, .big-text")].flatMap((el) => [getComputedStyle(el).animationName, getComputedStyle(el, "::before").animationName]).filter((n) => n !== "none")');
    assert.deepStrictEqual(moving, []);
    assert.strictEqual(await page.eval('document.querySelector(".big-text.is-active").textContent'), 'CONTACT');
    await page.eval('window.SolarPortfolio.goTo("projects")');
    await at(page, 3);
    const card = await box(page, '.is-front .ux-parent');
    await page.mouse(card.x, card.y);
    await sleep(page, 700);
    assert.strictEqual(await page.eval('getComputedStyle(document.querySelector(".is-front .ux-card")).transform'), 'none', 'no tilt');
    const craft = await box(page, '#galileo');
    await page.mouse(craft.x, craft.y);
    await sleep(page, 200);
    const resting = await page.eval('window.__raf');
    await sleep(page, 600);
    assert.ok((await page.eval('window.__raf')) - resting <= 1, 'the spacecraft holds still');
  });

  await test('the page starts when the planets\' shaders are ready at once, or the browser cannot say when they are', async (page) => {
    await page.inject(`{ const get = WebGLRenderingContext.prototype.getExtension;
      WebGLRenderingContext.prototype.getExtension = function (name) { return name === "KHR_parallel_shader_compile" ? null : get.call(this, name); }; }`);
    await open(page);
    await page.waitFor('document.getElementById("spaceViewport").dataset.planets === "webgl"', 60000);
    assert.strictEqual(await page.count('.ux-card'), 7);
  });

  await test('planets are still drawn without WebGL, and after the context is lost', async (page) => {
    const drawn = `(() => { const c = document.getElementById("orbitBackCanvas"); const d = c.getContext("2d").getImageData(c.width / 2 - 20, c.height / 2 - 60, 40, 40).data; return d.some((v, i) => i % 4 === 3 && v > 200); })()`;
    await open(page);
    const lost = await page.eval('(() => { const g = document.getElementById("planetCanvas").getContext("webgl"); const e = g && g.getExtension("WEBGL_lose_context"); if (!e) return false; e.loseContext(); return true; })()');
    assert.ok(lost, 'this browser must have WebGL, or this test proves nothing');
    await page.waitFor(drawn);
    await page.inject('const get = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (type, ...rest) { return /webgl/.test(type) ? null : get.call(this, type, ...rest); };');
    await open(page);
    await page.waitFor(drawn);
    await page.eval('window.SolarPortfolio.goTo("projects")');
    await at(page, 3);
    await page.click('#galileo');
    await page.waitFor('!document.getElementById("shelf-projects").hidden');
  });

  await test('the simulator pauses the scene and gives the same canvas and planet back', async (page) => {
    await open(page, { motion: 'no-preference' });
    await page.eval('window.SolarPortfolio.goTo("education")');
    await at(page, 1);
    await page.eval('window.__canvas = document.getElementById("planetCanvas"); window.__gl = window.__canvas.getContext("webgl")');
    await page.click('#macos-launch');
    await sleep(page, 500);
    const coord = 'document.querySelector(".nebula-layer").style.transform';
    const paused = await page.eval(coord);
    await page.eval('window.dispatchEvent(new KeyboardEvent("keydown", { key: "End", bubbles: true }))');
    await sleep(page, 700);
    assert.strictEqual(await page.eval(coord), paused, 'no frames behind the simulator');
    await page.click('#macos-close');
    await page.waitFor(`${coord} !== ${JSON.stringify(paused)}`, 15000);
    assert.strictEqual(await page.eval(planet), 1);
    assert.ok(await page.eval('document.getElementById("planetCanvas") === window.__canvas && !window.__gl.isContextLost()'));
    page.errors.splice(0, page.errors.length, ...page.errors.filter((e) => !/https?:\/\/(?!127\.0\.0\.1)/.test(e)));
  });
}
