// Main site Projects section: the 3D book shelf and its detail sheet.
import assert from 'node:assert';

const complete = 'document.readyState === "complete" && document.querySelector("#projects")?.dataset.bsReady === "true"';
const active = 'Number(document.getElementById("projects").dataset.bsActive)';
const sleep = (page, ms) => page.eval(`new Promise((r) => setTimeout(r, ${ms}))`);
const PROJECTS = [
  ['Bhogar', 'https://github.com/narc-kany/Bhogar'],
  ['PAS-FDR', 'https://github.com/narc-kany/Pluriformic-Architecture-for-Sustainable-Financial-Data-Reuse-PAS-FDR-'],
  ['Marketing System', 'https://github.com/narc-kany/Multi-Agent-Marketing-Workflow-using-Google-ADK-Gemini-and-MCP-Tools'],
  ['SAHADEV', 'https://github.com/narc-kany/Sahadev'],
  ['MDM', 'https://github.com/narc-kany/Matryoshka-Diffusion-Models'],
];

export default async function projects({ test, base, shot }) {
  const site = new URL('../index.html', base).href;

  async function open(page, { motion = 'reduce', scheme = 'dark' } = {}) {
    await page.emulate(scheme, { motion });
    await page.goto(site, complete);
    await page.eval('window.scrollTo({ top: document.getElementById("projects").offsetTop, behavior: "instant" })');
    await page.waitFor('document.getElementById("projects").dataset.bsRunning === "true"');
    await sleep(page, 400);
  }
  const center = (page, selector) =>
    page.eval(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);

  await test('every project is on the shelf with its own cover, and nothing from the reference remains', async (page) => {
    await open(page);
    const titles = await page.eval('[...new Set([...document.querySelectorAll(".bs-tape")].map((t) => t.dataset.title))]');
    assert.deepStrictEqual(titles, PROJECTS.map(([t]) => t));
    await page.waitFor('[...document.querySelectorAll(".bs-cv img")].every((i) => i.complete && i.naturalWidth > 0)', 8000);
    assert.strictEqual(await page.count('.slide, #slides-track'), 0, 'old carousel removed');
    const text = await page.eval('document.documentElement.outerHTML');
    assert.ok(!/higgs|Leon Vasari|LEON VASARI|[぀-ヿ一-鿿]/.test(text), 'no reference copy or images');
    assert.deepStrictEqual(page.urls.filter((u) => /higgs/.test(u)), []);
  });

  await test('vertical wheel over the shelf scrolls the page; sideways wheel turns the shelf', async (page) => {
    await open(page);
    const at = await center(page, '.bs-shelf');
    const y0 = await page.eval('scrollY');
    const a0 = await page.eval(active);
    await page.wheel(at.x, at.y, 0, 400);
    await page.waitFor(`scrollY > ${y0 + 50}`);
    assert.strictEqual(await page.eval(active), a0, 'vertical wheel must not turn the shelf');
    await page.eval(`window.scrollTo({ top: ${y0}, behavior: "instant" })`);
    await sleep(page, 200);
    const at2 = await center(page, '.bs-shelf');
    await page.wheel(at2.x, at2.y, 300, 0);
    await page.waitFor(`${active} !== ${a0}`);
    assert.ok(Math.abs((await page.eval('scrollY')) - y0) < 2, 'sideways wheel must not scroll the page');
  });

  await test('arrows, keys, tabs and spine clicks move the shelf', async (page) => {
    await open(page);
    assert.strictEqual(await page.eval(active), 0);
    await page.click('.bs-next');
    await page.waitFor(`${active} === 1`);
    await page.press('ArrowRight');
    await page.waitFor(`${active} === 2`);
    await page.press('ArrowLeft');
    await page.waitFor(`${active} === 1`);
    await page.click('.bs-prev');
    await page.waitFor(`${active} === 0`);
    await sleep(page, 300);
    await page.click('.bs-tape[data-slot="2"] .bs-sp');
    await page.waitFor(`${active} === 2`);
    await page.click('.bs-tab[data-category="Generative AI"]');
    await page.waitFor(`${active} === 4`);
    assert.strictEqual(await page.eval('document.querySelector(".bs-tab[aria-pressed=true]").dataset.category'), 'Generative AI');
    assert.strictEqual(await page.text('.bs-cap-title'), 'MDM');
  });

  for (const [motion, scheme] of [['no-preference', 'dark'], ['reduce', 'light']]) {
    await test(`the cover opens the detail sheet; Esc and Close fold it back (motion: ${motion})`, async (page) => {
      await open(page, { motion, scheme });
      await page.press('ArrowRight');
      await page.waitFor(`${active} === 1`);
      await sleep(page, 900);
      await page.click('.bs-open');
      await page.waitFor('document.querySelector(".bs-detail").dataset.state === "open"', 5000);
      // The page must be where it was when the sheet opened.
      const y0 = await page.eval('scrollY');
      assert.strictEqual(await page.text('#bs-detail-title'), 'PAS-FDR');
      assert.strictEqual(await page.eval('document.documentElement.style.overflow'), 'hidden');
      const cta = await page.eval('(() => { const a = document.querySelector(".bs-detail .bs-d-cta"); return [a.href, a.target, a.rel]; })()');
      assert.deepStrictEqual(cta, [PROJECTS[1][1], '_blank', 'noopener noreferrer']);
      assert.ok((await page.eval('document.getElementById("bs-poster-img").getAttribute("href")')).endsWith('assets/projects/PAS-FDR.png'));
      if (motion === 'no-preference') assert.ok(await page.eval('Number(document.querySelector(".bs-blob").getAttribute("r")) > 400'), 'ink revealed');
      await shot('projects-detail-' + scheme, page);
      await page.press('Escape');
      await page.waitFor('document.querySelector(".bs-detail").dataset.state === "closed"', 5000);
      assert.strictEqual(await page.eval('getComputedStyle(document.querySelector(".bs-detail")).visibility'), 'hidden');
      assert.strictEqual(await page.eval('document.documentElement.style.overflow'), '');
      assert.strictEqual(await page.eval('scrollY'), y0);
      assert.ok(await page.eval('document.activeElement.classList.contains("bs-open")'), 'focus returns');

      // Chrome does not hit-test the turned cover face, so click where a user sees it.
      await page.eval('document.querySelector(".bs-shelf").scrollIntoView({ block: "center", behavior: "instant" })');
      const cover = await center(page, '.bs-tape.is-active .bs-cv');
      await page.clickAt(cover.x, cover.y);
      await page.waitFor('document.querySelector(".bs-detail").dataset.state === "open"', 5000);
      await page.click('.bs-close');
      await page.waitFor('document.querySelector(".bs-detail").dataset.state === "closed"', 5000);
    });
  }

  await test('the animation loop stops when the shelf is off-screen', async (page) => {
    await page.goto(site, complete);
    await page.waitFor('document.getElementById("projects").dataset.bsRunning === "false"');
    await page.eval('window.scrollTo({ top: document.getElementById("projects").offsetTop, behavior: "instant" })');
    await page.waitFor('document.getElementById("projects").dataset.bsRunning === "true"');
    await page.eval('window.scrollTo({ top: 0, behavior: "instant" })');
    await page.waitFor('document.getElementById("projects").dataset.bsRunning === "false"');
  });

  await test('the custom cursor only appears inside the shelf', async (page) => {
    await open(page, { motion: 'no-preference' });
    assert.ok(await page.eval('matchMedia("(pointer: fine)").matches'), 'this browser must report a mouse, or this test proves nothing');
    const visible = 'document.querySelector(".bs-cursor").classList.contains("is-on")';
    await page.mouse(5, 5);
    await sleep(page, 100);
    assert.ok(!(await page.eval(visible)));
    assert.notStrictEqual(await page.eval('getComputedStyle(document.body).cursor'), 'none');
    const at = await center(page, '.bs-shelf');
    await page.mouse(at.x + 200, at.y);
    await page.waitFor(visible);
    await page.mouse(at.x, at.y);
    await page.waitFor('document.querySelector(".bs-cursor").classList.contains("is-open")');
  });

  await test('keys do nothing while the desktop simulator is open', async (page) => {
    await open(page);
    await page.click('#macos-launch');
    await page.waitFor('Boolean(document.getElementById("macos-frame"))');
    await page.eval('window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }))');
    await sleep(page, 300);
    assert.strictEqual(await page.eval(active), 0);
    await page.click('#macos-close');
  });

  await test('fits 360, 768, 1024 and 1440 wide screens in both themes', async (page) => {
    for (const scheme of ['dark', 'light']) {
      for (const [width, height] of [[360, 740], [768, 1024], [1024, 768], [1440, 900]]) {
        await page.viewport(width, height);
        await open(page, { scheme });
        assert.ok((await page.eval('document.documentElement.scrollWidth')) <= width, `sideways scroll at ${width}`);
        const boxes = await page.eval(`(() => {
          const s = document.getElementById("projects").getBoundingClientRect();
          return [".bs-tabs", ".bs-caption", ".bs-prev", ".bs-next", ".bs-open"].map((q) => {
            const r = document.querySelector(q).getBoundingClientRect();
            return { q, ok: r.left >= 0 && r.right <= ${width} && r.top >= s.top && r.bottom <= s.bottom };
          });
        })()`);
        assert.deepStrictEqual(boxes.filter((b) => !b.ok), [], `${scheme} ${width}`);
        const clash = await page.eval(`(() => {
          const c = document.querySelector(".bs-caption").getBoundingClientRect();
          return [".bs-prev", ".bs-next"].filter((q) => {
            const a = document.querySelector(q).getBoundingClientRect();
            return a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
          });
        })()`);
        assert.deepStrictEqual(clash, [], `arrows on the caption at ${scheme} ${width}`);
        await shot(`projects-${scheme}-${width}`, page);
      }
    }
  });
}
