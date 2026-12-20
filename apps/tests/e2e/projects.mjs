// Main site Projects: the 3D book shelf opened from its card, and the detail sheet.
import assert from 'node:assert';

const complete = 'document.readyState === "complete" && document.querySelector("#projects")?.dataset.bsReady === "true"';
const active = 'Number(document.getElementById("projects").dataset.bsActive)';
const planet = 'Number(document.getElementById("spaceViewport").dataset.planet)';
const sleep = (page, ms) => page.eval(`new Promise((r) => setTimeout(r, ${ms}))`);
const PROJECTS = [
  ['PDF Extractor Pro', 'https://github.com/narc-kany/pdf_extractor_pro_skill'],
  ['DAG Orchestrator Skill', 'https://github.com/narc-kany/dag_orchestrator_skill'],
  ['Enterprise Payroll Process Automation', 'https://github.com/narc-kany/payroll-automation-skill'],
  ['Dharma: AI-Powered Legal GraphRAG', 'https://github.com/narc-kany/dharma'],
  ['Bhogar', 'https://github.com/narc-kany/Bhogar'],
  ['PAS-FDR', 'https://github.com/narc-kany/Pluriformic-Architecture-for-Sustainable-Financial-Data-Reuse-PAS-FDR-'],
  ['Marketing System', 'https://github.com/narc-kany/Multi-Agent-Marketing-Workflow-using-Google-ADK-Gemini-and-MCP-Tools'],
  ['SAHADEV', 'https://github.com/narc-kany/Sahadev'],
  ['MDM', 'https://github.com/narc-kany/Matryoshka-Diffusion-Models'],
];

export default async function projects({ test, base, shot }) {
  const site = new URL('../index.html', base).href;

  async function open(page, { motion = 'reduce' } = {}) {
    await page.emulate('dark', { motion });
    await page.goto(site, complete);
    await page.eval('window.SolarPortfolio.goTo("projects")');
    await page.waitFor('document.getElementById("spaceViewport").dataset.settled === "true" && document.getElementById("spaceViewport").dataset.planet === "3"', 20000);
    await page.eval('document.querySelector(".is-front .ux-more-btn").click()');
    await page.waitFor('document.getElementById("projects").dataset.bsRunning === "true"');
    await sleep(page, 400);
  }
  const center = (page, selector) =>
    page.eval(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);

  await test('every project is on the shelf with its own cover, and nothing from the reference remains', async (page) => {
    await open(page);
    const titles = await page.eval('[...new Set([...document.querySelectorAll("#projects .bs-tape")].map((t) => t.dataset.title))]');
    assert.deepStrictEqual(titles, PROJECTS.map(([t]) => t));
    await page.waitFor('[...document.querySelectorAll("#projects .bs-cv img")].every((i) => i.complete && i.naturalWidth > 0)', 8000);
    assert.strictEqual(await page.count('.slide, #slides-track'), 0, 'old carousel removed');
    const text = await page.eval('document.documentElement.outerHTML');
    assert.ok(!/higgs|Leon Vasari|LEON VASARI|[぀-ヿ一-鿿]/.test(text), 'no reference copy or images');
    assert.deepStrictEqual(page.urls.filter((u) => /higgs/.test(u)), []);
  });

  await test('a sideways wheel turns the shelf; vertical wheels and swipes do nothing', async (page) => {
    await open(page);
    const at = await center(page, '#projects .bs-shelf');
    const a0 = await page.eval(active);
    await page.wheel(at.x, at.y, 300, 0);
    await page.waitFor(`${active} !== ${a0}`);
    await sleep(page, 500);
    const a1 = await page.eval(active);
    await page.wheel(at.x, at.y, 0, 120);
    await page.drag([[at.x, at.y], [at.x, at.y - 40], [at.x, at.y - 90]]);
    await sleep(page, 400);
    assert.strictEqual(await page.eval(active), a1);
    assert.strictEqual(await page.eval(planet), 3, 'the planets stay');
    assert.strictEqual(await page.eval('document.querySelector(".bs-detail").dataset.state'), 'closed');
  });

  await test('arrows, keys and spine clicks move the shelf', async (page) => {
    await open(page);
    assert.strictEqual(await page.eval(active), 0);
    await page.click('#projects .bs-next');
    await page.waitFor(`${active} === 1`);
    await page.press('ArrowRight');
    await page.waitFor(`${active} === 2`);
    await page.press('ArrowLeft');
    await page.waitFor(`${active} === 1`);
    await page.click('#projects .bs-prev');
    await page.waitFor(`${active} === 0`);
    await sleep(page, 300);
    await page.click('#projects .bs-tape[data-slot="2"] .bs-sp');
    await page.waitFor(`${active} === 2`);
    await page.waitFor('document.querySelector("#projects .bs-cap-title").textContent.trim() === ' + JSON.stringify(PROJECTS[2][0]));
  });

  for (const [w, h] of [[1280, 720], [390, 844]]) {
    await test(`every project's sheet shows its full text and its repository at ${w}x${h}`, async (page) => {
      await page.viewport(w, h);
      await open(page);
      for (const [i, [title, url]] of PROJECTS.entries()) {
        await page.waitFor(`${active} === ${i}`);
        await page.click('#projects .bs-open');
        await page.waitFor('document.querySelector(".bs-detail").dataset.state === "open"');
        const sheet = await page.eval(`(() => {
          const d = document.querySelector(".bs-detail"), a = d.querySelector(".bs-d-cta"), p = window.PROJECTS_DATA[${i}], text = d.querySelector(".bs-d-synopsis");
          text.scrollIntoView({ block: "end" });
          const end = text.getBoundingClientRect().bottom;
          return { title: document.getElementById("bs-detail-title").textContent, cta: [a.getAttribute("href"), a.target, a.rel],
            full: text.textContent === p.description, ticks: text.textContent.includes("\`"), reachable: end <= innerHeight + 1,
            sideways: [d, document.getElementById("shelf-projects"), document.documentElement].filter((el) => el.scrollWidth > el.clientWidth).length };
        })()`);
        assert.deepStrictEqual(sheet, { title, cta: [url, '_blank', 'noopener noreferrer'], full: true, ticks: false, reachable: true, sideways: 0 });
        await page.press('Escape');
        await page.waitFor('document.querySelector(".bs-detail").dataset.state === "closed"');
        const spine = await page.eval('(() => { const s = document.querySelector("#projects .is-active .bs-sp-title"); return s.scrollHeight <= s.clientHeight; })()');
        assert.ok(spine, `${title}: the spine shows its whole title`);
        await page.click('#projects .bs-next');
      }
    });
  }

  for (const motion of ['no-preference', 'reduce']) {
    await test(`the cover opens the detail sheet; Esc and Close fold it back (motion: ${motion})`, async (page) => {
      await open(page, { motion });
      await page.press('ArrowRight');
      await page.waitFor(`${active} === 1`);
      await sleep(page, 900);
      await page.click('#projects .bs-open');
      await page.waitFor('document.querySelector(".bs-detail").dataset.state === "open"', 5000);
      // The page must be where it was when the sheet opened.
      const y0 = await page.eval(planet);
      assert.strictEqual(await page.text('#bs-detail-title'), PROJECTS[1][0]);
      assert.strictEqual(await page.eval('document.documentElement.style.overflow'), 'hidden');
      const cta = await page.eval('(() => { const a = document.querySelector(".bs-detail .bs-d-cta"); return [a.href, a.target, a.rel]; })()');
      assert.deepStrictEqual(cta, [PROJECTS[1][1], '_blank', 'noopener noreferrer']);
      assert.ok((await page.eval('document.getElementById("bs-poster-img").getAttribute("href")')).endsWith('assets/projects/agent-skill-cover.png'));
      if (motion === 'no-preference') assert.ok(await page.eval('Number(document.querySelector(".bs-blob").getAttribute("r")) > 400'), 'ink revealed');
      await shot('projects-detail-' + motion, page);
      await page.press('Escape');
      await page.waitFor('document.querySelector(".bs-detail").dataset.state === "closed"', 5000);
      assert.strictEqual(await page.eval('getComputedStyle(document.querySelector(".bs-detail")).visibility'), 'hidden');
      assert.strictEqual(await page.eval('document.documentElement.style.overflow'), '');
      assert.strictEqual(await page.eval(planet), y0);
      assert.ok(await page.eval('document.activeElement.classList.contains("bs-open")'), 'focus returns');

      // Chrome does not hit-test the turned cover face, so click where a user sees it.
      const cover = await center(page, '#projects .bs-tape.is-active .bs-cv');
      await page.clickAt(cover.x, cover.y);
      await page.waitFor('document.querySelector(".bs-detail").dataset.state === "open"', 5000);
      await page.click('.bs-close');
      await page.waitFor('document.querySelector(".bs-detail").dataset.state === "closed"', 5000);
    });
  }

  await test('the animation loop stops when the shelf is closed', async (page) => {
    await page.goto(site, complete);
    await page.waitFor('document.getElementById("projects").dataset.bsRunning === "false"');
    await open(page);
    await page.press('Escape');
    await page.waitFor('document.getElementById("projects").dataset.bsRunning === "false"');
  });

  await test('the shelf\'s own cursor replaces the page\'s inside the shelf, and only there', async (page) => {
    await open(page, { motion: 'no-preference' });
    assert.ok(await page.eval('matchMedia("(pointer: fine)").matches'), 'this browser must report a mouse, or this test proves nothing');
    const visible = 'document.querySelector(".bs-cursor").classList.contains("is-on")';
    await page.mouse(5, 5);
    await sleep(page, 100);
    assert.ok(!(await page.eval(visible)));
    const dot = 'document.getElementById("cursor").classList.contains("is-on")';
    assert.ok(await page.eval(dot), 'the page\'s pointer outside');
    const at = await center(page, '#projects .bs-shelf');
    await page.mouse(at.x + 200, at.y);
    await page.waitFor(`${visible} && !${dot}`);
    await page.mouse(at.x, at.y);
    await page.waitFor('document.querySelector(".bs-cursor").classList.contains("is-open")');
  });

  await test('keys do nothing while the desktop simulator is open', async (page) => {
    await open(page);
    await page.press('Escape');
    await page.click('#macos-launch');
    await page.waitFor('Boolean(document.getElementById("macos-frame"))');
    await page.eval('window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }))');
    await sleep(page, 300);
    assert.strictEqual(await page.eval(active), 0);
    await page.click('#macos-close');
  });

  await test('fits 360, 768, 1024 and 1440 wide screens', async (page) => {
    for (const [width, height] of [[360, 740], [768, 1024], [1024, 768], [1440, 900]]) {
      await page.viewport(width, height);
      await open(page);
      assert.ok((await page.eval('document.documentElement.scrollWidth')) <= width, `sideways scroll at ${width}`);
      const boxes = await page.eval(`(() => {
        const s = document.getElementById("projects").getBoundingClientRect();
        return ["#projects .bs-caption", "#projects .bs-prev", "#projects .bs-next", "#projects .bs-open"].map((q) => {
          const r = document.querySelector(q).getBoundingClientRect();
          return { q, ok: r.left >= 0 && r.right <= ${width} && r.top >= s.top && r.bottom <= s.bottom };
        });
      })()`);
      assert.deepStrictEqual(boxes.filter((b) => !b.ok), [], String(width));
      const clash = await page.eval(`(() => {
        const c = document.querySelector("#projects .bs-caption").getBoundingClientRect();
        return ["#projects .bs-prev", "#projects .bs-next"].filter((q) => {
          const a = document.querySelector(q).getBoundingClientRect();
          return a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
        });
      })()`);
      assert.deepStrictEqual(clash, [], `arrows on the caption at ${width}`);
      await shot(`projects-${width}`, page);
    }
  });
}
