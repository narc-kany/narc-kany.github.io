// Main site: Blogs shelf, logo, and the rolling updates bar.
import assert from 'node:assert';

const complete = 'document.readyState === "complete" && document.querySelector("#blogs")?.dataset.bsReady === "true"';
const sleep = (page, ms) => page.eval(`new Promise((r) => setTimeout(r, ${ms}))`);
const BLOGS = [
  ['From Kurals to Conversations: Building a Vectorless RAG Engine for Thirukkural', 'https://medium.com/latent-space/from-kurals-to-conversations-building-a-vectorless-rag-engine-for-thirukkural-dde6f60657b7', 'thirukkural'],
  ['From Chaos to Context: Why Legal Tech Needs GraphRAG', 'https://medium.com/latent-space/from-chaos-to-context-why-legal-tech-needs-graphrag-7b613a63c161', 'legal'],
  ['From Monoliths to Micro Agents: Skill Based Architectures for the Autonomous Enterprise', 'https://dodi.hashnode.dev/monoliths-to-micro-agents', 'skill-agentic'],
  ['A Multidimensional Framework for Resilient Data Infrastructure', 'https://medium.com/latent-space/a-multidimensional-framework-for-resilient-data-infrastructure-d047615fa3a1', 'Resilient'],
  ['Matryoshka Diffusion Models a Multi-Scale Generative AI for the Next Wave of Creativity', 'https://medium.com/latent-space/matryoshka-diffusion-models-a-multi-scale-generative-ai-for-the-next-wave-of-creativity-0e8c4a7c15a2', 'matryoshka'],
  ['Predicting Gold Prices in Chennai with AI (24k and 22k): TimeMixer, NHITS & TSMixerx in Action', 'https://medium.com/latent-space/predicting-gold-prices-in-chennai-with-ai-24k-and-22k-timemixer-nhits-tsmixerx-in-action-768127206c46#0b0a', 'gold'],
  ['Multi-Agent Marketing Workflow using Google ADK, Gemini, and MCP Tools', 'https://medium.com/latent-space/multi-agent-marketing-workflow-using-google-adk-gemini-and-mcp-tools-d25843cfa638', 'adk'],
  ['Cache Augmented Generation(CAG), Knowledge Augmented Generation(KAG), and GraphRAG: The Future of AI-Powered Content Creation', 'https://medium.com/latent-space/cache-augmented-generation-cag-knowledge-augmented-generation-kag-and-graphrag-the-future-of-bfc04d62cfae', 'rag'],
  ['Predicting IRCTC Stock Price Movement Using Technical Analysis and Machine Learning', 'https://medium.com/latent-space/predicting-irctc-stock-price-movement-using-technical-analysis-and-machine-learning-f42710a2375f', 'train'],
];

export default async function blogsHud({ test, base, shot }) {
  const site = new URL('../index.html', base).href;
  const open = async (page, { section, motion = 'reduce' } = {}) => {
    await page.emulate('dark', { motion });
    await page.goto(site, complete);
    // The bar slides in after loading and carries the theme switch up with it: a click must not aim at a moving target.
    await page.waitFor('["theme-switch", "portfolio-hud"].every((id) => !document.getElementById(id).getAnimations().length)');
    if (!section) return;
    await page.eval(`window.SolarPortfolio.goTo("${section}")`);
    await page.waitFor(`document.getElementById("spaceViewport").dataset.settled === "true" && document.querySelector(".is-front [aria-label='Open ${section}' i]")`, 20000);
    await page.eval('document.querySelector(".is-front .ux-more-btn").click()');
    await page.waitFor(`document.getElementById("${section}").dataset.bsRunning === "true"`);
    await sleep(page, 400);
  };
  const active = (id) => `Number(document.getElementById("${id}").dataset.bsActive)`;
  const sheet = (state) => `document.querySelector(".bs-detail").dataset.state === "${state}"`;

  await test('nine blogs follow the projects, each opening its own article; no category tabs', async (page) => {
    await open(page, { section: 'blogs' });
    assert.strictEqual(await page.eval('document.getElementById("shelf-projects").nextElementSibling.id'), 'shelf-blogs');
    assert.strictEqual(await page.count('[class*="bs-tab"]:not([class*="bs-tape"])'), 0);
    assert.ok(!/Quantum AI<\/button>/i.test(await page.eval('document.documentElement.outerHTML')));
    await page.waitFor('[...document.querySelectorAll("#blogs .bs-tape.is-active .bs-cv img")].every((i) => i.complete && i.naturalWidth > 0)', 8000);
    for (const [i, [title, url, image]] of BLOGS.entries()) {
      await page.waitFor(`${active('blogs')} === ${i}`);
      await page.eval('document.querySelector("#blogs .bs-open").click()');
      await page.waitFor(sheet('open'));
      const shown = await page.eval(`(() => {
        const d = document.querySelector(".bs-detail"), a = d.querySelector(".bs-d-cta");
        const b = window.BLOGS_DATA[${i}];
        return { title: document.getElementById("bs-detail-title").textContent, cta: [a.textContent, a.getAttribute("href"), a.target, a.rel],
          image: document.getElementById("bs-poster-img").getAttribute("href"),
          excerpt: d.querySelector(".bs-d-synopsis").textContent === b.description && b.description.length > 300,
          badge: d.querySelector(".bs-d-meta").textContent.startsWith(b.publication) };
      })()`);
      assert.deepStrictEqual(shown, { title, cta: ['Read Article ↗', url, '_blank', 'noopener noreferrer'], image: `assets/blogs/${image}.png`, excerpt: true, badge: true });
      assert.ok(await page.eval(`(async () => { const i = new Image(); i.src = "assets/blogs/${image}.png"; await i.decode(); return i.naturalWidth > 0; })()`));
      await page.press('Escape');
      await page.waitFor(sheet('closed'));
      assert.ok(await page.eval('document.activeElement === document.querySelector("#blogs .bs-open")'), 'focus returns to the Blogs shelf');
      await page.press('ArrowRight');
    }
    assert.strictEqual(await page.eval(active('projects')), 0, 'keys moved only the shelf in view');
  });

  await test('a blog sheet keeps its article button in view and scrolls the long excerpt', async (page) => {
    for (const [width, height] of [[1280, 800], [1024, 640], [360, 740]]) {
      await page.viewport(width, height);
      await open(page, { section: 'blogs' });
      await page.press('ArrowRight');
      await page.waitFor(`${active('blogs')} === 1`);
      await page.eval('document.querySelector("#blogs .bs-open").click()');
      await page.waitFor(sheet('open'));
      await shot(`blogs-detail-${width}`, page);
      const fit = await page.eval(`(() => {
        const d = document.querySelector(".bs-detail"), info = d.querySelector(".bs-detail-info"), cta = d.querySelector(".bs-d-cta").getBoundingClientRect();
        const box = ${width} > 860 ? info : d;
        const ctaOk = ${width} <= 860 || (cta.top >= 0 && cta.bottom <= innerHeight);
        box.scrollTop = 1e5;
        const end = d.querySelector(".bs-d-credit").getBoundingClientRect(), close = d.querySelector(".bs-close").getBoundingClientRect();
        const svg = d.querySelector(".bs-poster-svg").getBoundingClientRect(), title = document.getElementById("bs-detail-title").getBoundingClientRect();
        const apart = svg.bottom <= title.top || svg.left >= title.right;
        return { ctaOk, apart, end: end.bottom <= innerHeight + 1, close: close.top >= 0 && close.bottom <= innerHeight, sideways: d.scrollWidth <= d.clientWidth };
      })()`);
      assert.deepStrictEqual(fit, { ctaOk: true, apart: true, end: true, close: true, sideways: true }, `${width}x${height}`);
      await page.click('.bs-close');
      await page.waitFor(sheet('closed'));
    }
  });

  await test('the peacock is the favicon, header, main heading and bar logo', async (page) => {
    await open(page);
    const logo = await page.eval(`(() => {
      const all = (q) => [...document.querySelectorAll(q)];
      return { icons: all('link[rel="icon"], link[rel="apple-touch-icon"]').map((l) => l.getAttribute("href")),
        feathers: [".nav-brand", "h1", "#hud-logo"].map((s) => all(s + " .pk-feather").length),
        names: all(".pk-word").map((w) => w.textContent),
        old: ["sivanesh.png", "monkey"].some((s) => document.documentElement.innerHTML.includes(s)) };
    })()`);
    assert.deepStrictEqual(logo, { icons: ['assets/peacock.svg', 'assets/peacock-180.png'], feathers: [6, 6, 6], names: ['SIVANESH', 'SIVANESH'], old: false });
  });

  await test('the bar shows newest items first, rotates its headline, and links to the article', async (page) => {
    await open(page, { motion: 'no-preference' });
    const headline = '[document.getElementById("hud-headline-text").textContent, document.getElementById("hud-headline-link").href, document.getElementById("hud-headline-badge").textContent]';
    assert.deepStrictEqual(await page.eval(headline), ['PDF Extractor Pro', 'https://github.com/narc-kany/pdf_extractor_pro_skill', 'NEW PROJECT']);
    const items = await page.eval('[...document.querySelectorAll(".hud-ticker-group:first-child a")].map((a) => a.href)');
    assert.strictEqual(items.length, 18);
    for (const [, url] of BLOGS) assert.ok(items.includes(url), url);
    const ratio = await page.eval('(() => { const g = document.querySelectorAll(".hud-ticker-group"); return g[0].offsetWidth * 2 === document.getElementById("hud-ticker-track").offsetWidth || g[0].offsetWidth - g[1].offsetWidth; })()');
    assert.ok(ratio === true || ratio === 0, 'two equal halves, so the loop has no seam');
    await page.waitFor(`document.getElementById("hud-headline-text").textContent === "DAG Orchestrator Skill"`, 10000);
    assert.strictEqual(await page.eval('document.getElementById("hud-headline-link").href'), 'https://github.com/narc-kany/dag_orchestrator_skill');
    // script.js must not swallow the click.
    assert.ok(await page.eval(`new Promise((r) => {
      const a = document.getElementById("hud-headline-link");
      addEventListener("click", (e) => { r(!e.defaultPrevented); e.preventDefault(); }, { once: true });
      a.click();
    })`), 'the headline click is followed');
  });

  await test('the bar is glass in both themes, with a small live pill and no turning cube', async (page) => {
    const look = `(() => {
      const bar = document.getElementById("portfolio-hud"), css = (q) => getComputedStyle(document.querySelector(q));
      const turning = [...bar.querySelectorAll("*")].filter((el) => getComputedStyle(el).transformStyle === "preserve-3d" || /spin|step/.test(getComputedStyle(el).animationName)).length;
      const painted = [...bar.querySelectorAll("*")].filter((el) => /gradient/.test(getComputedStyle(el).backgroundImage)).length;
      return { bg: css("#portfolio-hud").backgroundColor, blur: css("#portfolio-hud").backdropFilter, text: css(".hud-headline-text").color, live: document.querySelector(".hud-live").textContent,
        cubes: document.querySelectorAll("[class*=hud-cube], [class*=hud-face]").length, turning, painted };
    })()`;
    await open(page, { motion: 'no-preference' });
    const same = { blur: 'blur(14px)', live: 'LIVE', cubes: 0, turning: 0, painted: 0 };
    assert.deepStrictEqual(await page.eval(look), { bg: 'rgba(6, 11, 20, 0.78)', text: 'rgb(238, 244, 255)', ...same });
    await page.click('#theme-switch');
    await page.waitFor(`(${look}).text === "rgb(13, 23, 38)"`, 5000);
    assert.deepStrictEqual(await page.eval(look), { bg: 'rgba(255, 255, 255, 0.72)', text: 'rgb(13, 23, 38)', ...same });
  });

  await test('the counter cycles and jumps to its section', async (page) => {
    await open(page);
    assert.strictEqual(await page.text('#hud-stat-label') + await page.text('#hud-stat-value'), 'BLOGS09');
    await page.click('#hud-stat-box');
    await page.waitFor('document.getElementById("spaceViewport").dataset.planet === "6" && document.getElementById("shelf-blogs").hidden');
    await page.eval('document.activeElement.blur()');
    await page.mouse(5, 300);
    await page.waitFor('document.getElementById("hud-stat-label").textContent === "PROJS"', 7000);
    assert.strictEqual(await page.text('#hud-stat-value'), '09');
    await page.waitFor('document.getElementById("hud-stat-label").textContent === "NEW"', 7000);
    assert.strictEqual(await page.text('#hud-stat-value'), '06');
  });

  for (const [hour, expected] of [[0, '12:30 AM'], [12, '12:30 PM'], [13, '1:30 PM']]) {
    await test(`the clock reads ${expected} at ${hour}:30`, async (page) => {
      await page.inject(`Date.prototype.getHours = () => ${hour}; Date.prototype.getMinutes = () => 30;`);
      await open(page);
      assert.strictEqual(await page.text('.hud-time'), expected);
    });
  }

  await test('one new blog entry updates the shelf, headline, ticker and counter', async (page) => {
    const extra = { title: 'Mock tenth article', url: 'https://example.com/tenth', publication: 'Medium · Latent Space', date: '2030-01-01', isNew: true, tag: 'MOCK', spineColor: '#111', accentColor: '#fff', image: 'assets/blogs/rag.png', description: 'x' };
    await page.inject(`{ let v; Object.defineProperty(window, "BLOGS_DATA", { get: () => v, set: (list) => { v = [${JSON.stringify(extra)}, ...list]; } }); }`);
    await open(page);
    assert.strictEqual(await page.text('#hud-stat-value'), '10');
    assert.strictEqual(await page.text('#hud-headline-text'), extra.title);
    assert.ok((await page.text('.hud-ticker-item')).includes(extra.title));
    assert.strictEqual(await page.text('#blogs .bs-cap-year'), '01 / 10');
  });

  await test('the bar minimises and reopens, remembers it, and starts as a pill on phones', async (page) => {
    const state = '({ bar: getComputedStyle(document.getElementById("portfolio-hud")).visibility, pill: !document.getElementById("hud-reopen-btn").hidden, focus: document.activeElement.id })';
    await open(page);
    assert.deepStrictEqual(await page.eval(state), { bar: 'visible', pill: false, focus: '' });
    const clear = 'document.querySelector(".is-front .ux-parent").getBoundingClientRect().bottom <= document.getElementById("portfolio-hud").getBoundingClientRect().top';
    assert.ok(await page.eval(clear), 'the card clears the bar');
    await page.click('#hud-close-btn');
    assert.deepStrictEqual(await page.eval(state), { bar: 'hidden', pill: true, focus: 'hud-reopen-btn' });
    await page.goto(site, complete);
    assert.strictEqual((await page.eval(state)).pill, true, 'remembered');
    await page.click('#hud-reopen-btn');
    assert.deepStrictEqual(await page.eval(state), { bar: 'visible', pill: false, focus: 'hud-close-btn' });
    await page.eval('sessionStorage.clear()');
    await page.viewport(360, 740);
    await open(page);
    assert.deepStrictEqual(await page.eval(state), { bar: 'hidden', pill: true, focus: '' });
  });

  await test('the open sheet and the simulator cover the bar', async (page) => {
    await open(page, { section: 'projects' });
    const top = 'document.elementFromPoint(innerWidth / 2, innerHeight - 60)';
    assert.ok(await page.eval(`Boolean(${top}.closest("#portfolio-hud"))`));
    await page.click('#projects .bs-open');
    await page.waitFor(sheet('open'));
    assert.ok(await page.eval(`Boolean(${top}.closest(".bs-detail"))`));
    assert.ok(await page.eval('document.getElementById("portfolio-hud").inert'));
    await page.press('Escape');
    await page.waitFor(sheet('closed'));
    assert.ok(!(await page.eval('document.getElementById("portfolio-hud").inert')));
    await page.press('Escape');
    await page.click('#macos-launch');
    assert.ok(await page.eval(`Boolean(${top}.closest("#macos-overlay"))`));
    await page.click('#macos-close');
    assert.ok(await page.eval(`Boolean(${top}.closest("#portfolio-hud"))`));
  });

  await test('both shelves fit every width with the bar open, and Open stays above it', async (page) => {
    const problems = [];
    for (const [width, height] of [[360, 740], [768, 1024], [1024, 768], [1280, 720], [1366, 768], [1440, 900]]) {
      await page.viewport(width, height);
      await page.goto(site, complete);
      await page.eval('sessionStorage.setItem("portfolioHudMinimized", "0")');
      for (const section of ['projects', 'blogs']) {
        await open(page, { section });
        assert.ok((await page.eval('document.documentElement.scrollWidth')) <= width, `sideways scroll at ${width}`);
        const bad = await page.eval(`(() => {
          const box = (q) => document.querySelector(q).getBoundingClientRect();
          const bar = box("#portfolio-hud"), c = box("#${section} .bs-caption"), out = [];
          if (box("#${section} .bs-open").bottom > bar.top) out.push("open button under the bar by " + (box("#${section} .bs-open").bottom - bar.top));
          for (const q of [".bs-prev", ".bs-next"]) {
            const a = box("#${section} " + q);
            if (a.left < 0 || a.right > ${width}) out.push(q + " outside");
            if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) out.push(q + " on the caption");
          }
          return out;
        })()`);
        await shot(`${section}-bar-${width}`, page);
        problems.push(...bad.map((b) => `${section} ${width}: ${b}`));
      }
    }
    assert.deepStrictEqual(problems, []);
  });
}
