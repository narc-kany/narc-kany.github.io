/* 3D book shelves (Projects and Blogs) with one shared ink-blot detail sheet.
   Data: projects-data.js and blogs-data.js. Each shelf is a panel that script.js opens and closes. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const detail = $('.bs-detail');
  const closeBtn = $('.bs-close', detail);
  const rises = [...detail.querySelectorAll('.bs-d-rise')];
  const blobs = [...detail.querySelectorAll('.bs-blob')];
  const posterImg = document.getElementById('bs-poster-img');
  const posterNum = document.getElementById('bs-poster-num');
  const cursor = $('.bs-cursor');

  const reduceQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const fineQuery = matchMedia('(pointer: fine)');
  const reduce = () => reduceQuery.matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad2 = (n) => String(n).padStart(2, '0');

  /* ---------- Shelf math (from the reference) ---------- */
  const PERSPECTIVE = 2200;
  const BLOB_DELAYS = [0, 120, 220, 300, 360, 420, 180];
  const EASE_SHEET = 'cubic-bezier(.76,0,.18,1)';
  const EASE_OUT = 'cubic-bezier(.2,.8,.2,1)';
  const smoothstep = (x) => x * x * (3 - 2 * x);
  const mod = (n, m) => ((n % m) + m) % m;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Detail sheet (shared by every shelf) ---------- */
  let detailState = 'closed';
  let owner = null; // the shelf whose book is open
  const insetOf = (r) => `inset(${r.top.toFixed(1)}px ${r.right.toFixed(1)}px ${r.bottom.toFixed(1)}px ${r.left.toFixed(1)}px round 2px)`;
  const FULL = 'inset(0px 0px 0px 0px round 0px)';

  function runBlobs(opening) {
    return new Promise((resolve) => {
      const start = performance.now() + (opening ? 520 : 0);
      const from = blobs.map((b) => Number(b.getAttribute('r')) || 0);
      const step = (now) => {
        let done = true;
        blobs.forEach((b, i) => {
          let r;
          if (opening) {
            const p = clamp((now - start - BLOB_DELAYS[i]) / 1250, 0, 1);
            r = (1 - (1 - p) ** 3) * 580;
            if (p < 1) done = false;
          } else {
            const p = clamp((now - start) / 280, 0, 1);
            r = from[i] * (1 - p * p);
            if (p < 1) done = false;
          }
          b.setAttribute('r', r.toFixed(1));
        });
        if (done) resolve();
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function fillDetail(p) {
    $('.bs-d-sub', detail).textContent = p.sub;
    $('#bs-detail-title').textContent = p.title;
    $('.bs-d-meta', detail).textContent = p.meta;
    $('.bs-d-synopsis', detail).textContent = p.description;
    const stack = p.tags || [];
    $('.bs-d-tags', detail).replaceChildren(...stack.map((tag) => Object.assign(document.createElement('li'), { textContent: tag })));
    $('.bs-d-tags', detail).parentElement.hidden = !stack.length;
    $('.bs-d-credit', detail).textContent = p.link.replace(/^https:\/\//, '');
    const links = $('.bs-d-links', detail);
    links.replaceChildren();
    const add = (href, label) => {
      const a = document.createElement('a');
      a.className = 'bs-d-cta';
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = label;
      links.appendChild(a);
    };
    add(p.link, p.cta);
    if (p.demo) add(p.demo, 'Live demo ↗');
    posterImg.setAttribute('href', p.image);
    posterNum.textContent = p.number;
  }

  let saved = null;
  function lockPage() {
    saved = { y: scrollY, overflow: document.documentElement.style.overflow, inert: [] };
    document.documentElement.style.overflow = 'hidden';
    for (const el of document.body.children) {
      if (el !== detail && el !== cursor && !el.inert && el.tagName !== 'SCRIPT') {
        el.inert = true;
        saved.inert.push(el);
      }
    }
  }
  function unlockPage() {
    if (!saved) return;
    saved.inert.forEach((el) => (el.inert = false));
    document.documentElement.style.overflow = saved.overflow;
    if (scrollY !== saved.y) scrollTo({ top: saved.y, behavior: 'instant' });
    saved = null;
  }

  async function openDetail(from) {
    if (detailState !== 'closed' || document.getElementById('macos-overlay')) return;
    detailState = 'opening';
    owner = from;
    detail.dataset.state = 'opening';
    detail.dataset.kind = owner.noun;
    detail.classList.toggle('is-long', owner.item.description.length > 300);
    fillDetail(owner.item);
    owner.releasePointer();
    cursor.classList.remove('is-on', 'is-open', 'is-spine');
    lockPage();
    detail.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    detail.style.visibility = 'visible';
    detail.setAttribute('aria-hidden', 'false');
    detail.scrollTop = 0;
    $('.bs-detail-info', detail).scrollTop = 0;
    closeBtn.focus({ preventScroll: true });

    if (reduce()) {
      blobs.forEach((b) => b.setAttribute('r', '580'));
    } else {
      const rect = owner.coverRect();
      const sheet = detail.animate(
        [{ clipPath: insetOf(rect), transform: 'rotate(-4.5deg)' }, { clipPath: FULL, transform: 'rotate(0deg)' }],
        { duration: 1050, easing: EASE_SHEET, fill: 'both' }
      );
      rises.forEach((el, i) =>
        el.animate([{ transform: 'translateY(110%)' }, { transform: 'translateY(0%)' }], { duration: 900, delay: 620 + i * 75, easing: EASE_OUT, fill: 'both' })
      );
      blobs.forEach((b) => b.setAttribute('r', '0'));
      await Promise.all([sheet.finished.catch(() => {}), runBlobs(true)]);
    }
    if (detailState === 'opening') {
      detailState = 'open';
      detail.dataset.state = 'open';
    }
  }

  async function closeDetail() {
    if (detailState !== 'open' && detailState !== 'opening') return;
    detailState = 'closing';
    detail.dataset.state = 'closing';
    if (!reduce()) {
      rises.forEach((el) => {
        const from = getComputedStyle(el).transform;
        el.animate([{ transform: from === 'none' ? 'translateY(0%)' : from }, { transform: 'translateY(110%)' }], { duration: 240, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
      });
      closeBtn.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
      await runBlobs(false);
      const rect = owner.coverRect();
      detail.getAnimations().forEach((a) => a.cancel());
      const fold = detail.animate(
        [
          { clipPath: FULL, transform: 'rotate(0deg)', opacity: 1 },
          { opacity: 1, offset: (780 - 300) / 780 },
          { clipPath: insetOf(rect), transform: 'rotate(-4.5deg)', opacity: 0 },
        ],
        { duration: 780, easing: EASE_SHEET, fill: 'both' }
      );
      await fold.finished.catch(() => {});
    }
    detail.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    blobs.forEach((b) => b.setAttribute('r', '0'));
    detail.style.visibility = '';
    detail.setAttribute('aria-hidden', 'true');
    unlockPage();
    detailState = 'closed';
    detail.dataset.state = 'closed';
    owner.resume();
  }
  closeBtn.addEventListener('click', closeDetail);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || detailState === 'closed') return;
    e.preventDefault();
    closeDetail();
  });

  /* ---------- One shelf ---------- */
  /* items: { title, spine, coverNote, sub, description, image, link, cta, meta, number, demo?, spineColor?, accentColor? } */
  function renderBookShelf(section, items, options) {
    if (!section || !items.length) return;
    const shelf = $('.bs-shelf', section);
    const stage = $('.bs-stage', section);
    const capTitle = $('.bs-cap-title', section);
    const capSub = $('.bs-cap-sub', section);
    const capYear = $('.bs-cap-year', section);
    const openBtn = $('.bs-open', section);

    const N = items.length;
    let COPIES = Math.max(3, Math.ceil(15 / N));
    if (COPIES % 2 === 0) COPIES += 1;
    const TOTAL = N * COPIES;

    function relIndex(v, pos) {
      let r = mod(v - pos, TOTAL);
      if (r > TOTAL / 2) r -= TOTAL;
      return r;
    }
    function B(r) {
      if (Math.abs(r) < 1) return (r + Math.sin(Math.PI * r) / Math.PI) / 2;
      return r > 0 ? 0.5 : -0.5;
    }

    let H = 300, ws = 52, d = 167, gap = 8, W = innerWidth;
    const F = (r) => r * (ws + gap) + (d - ws + 2.2 * gap) * B(r);

    function measure() {
      H = $('.bs-measure', section).getBoundingClientRect().height || 300;
      ws = H * (188 / 1089);
      d = H * (375 / 675);
      gap = H * 0.026;
      W = innerWidth;
      stage.style.setProperty('--bs-ws', ws.toFixed(2) + 'px');
      stage.style.setProperty('--bs-d', d.toFixed(2) + 'px');
    }

    /* ---------- Build ---------- */

    const tapes = [];
    for (let i = 0; i < TOTAL; i++) {
      const p = items[i % N];
      const el = document.createElement('div');
      el.className = 'bs-tape';
      el.dataset.index = i;
      el.dataset.item = i % N;
      el.dataset.title = p.title;
      el.setAttribute('aria-hidden', 'true');
      if (p.spineColor) {
        el.classList.add('is-tinted');
        el.style.setProperty('--bs-spine', p.spineColor);
        el.style.setProperty('--accent', p.accentColor);
      }
      el.innerHTML = `
        <div class="bs-face bs-sp">
          <span class="bs-sp-num">${p.number}</span>
          <span class="bs-sp-title">${esc(p.spine)}</span>
          <span class="bs-sp-stripe"></span>
        </div>
        <div class="bs-face bs-cv">
          <span class="bs-cv-top"><span class="bs-cv-num">${p.number}</span><span class="bs-cv-cat">${esc(p.coverNote)}</span></span>
          <img class="bs-cv-art" src="${esc(p.image)}" alt="" draggable="false" loading="lazy" decoding="async">
          <span class="bs-cv-title">${esc(p.title)}</span>
        </div>`;
      stage.appendChild(el);
      tapes.push({ el, sp: el.querySelector('.bs-sp'), cv: el.querySelector('.bs-cv'), lift: 0, slot: null, hidden: false });
    }

    /* ---------- State ---------- */
    let s = 0; // shown position, in books
    let T = 0; // target position
    let active = -1; // project index
    let dragging = false;
    let running = false;
    let rafId = 0;
    let last = 0;
    let pointer = { x: -1e4, y: -1e4, inside: false, overTape: null };
    let tiltX = 0, tiltY = 0;
    let cur = { x: -100, y: -100 };

    /* ---------- Caption ---------- */
    function swapLine(line, text, dir) {
      const next = document.createElement('span');
      next.textContent = text;
      const old = [...line.children];
      if (reduce() || !old.length) {
        line.replaceChildren(next);
        return;
      }
      line.appendChild(next);
      const opts = { duration: 650, easing: EASE_OUT, fill: 'both' };
      next.animate([{ transform: `translateY(${dir * 105}%)` }, { transform: 'translateY(0%)' }], opts);
      for (const o of old) {
        if (o.dataset.leaving) continue;
        o.dataset.leaving = '1';
        const from = getComputedStyle(o).transform;
        o.animate([{ transform: from === 'none' ? 'translateY(0%)' : from }, { transform: `translateY(${-dir * 105}%)` }], opts).onfinish = () => o.remove();
      }
    }

    function setActive(index, dir) {
      if (index === active) return;
      active = index;
      const p = items[index];
      section.dataset.bsActive = String(index);
      swapLine(capTitle, p.title, dir);
      swapLine(capSub, p.sub, dir);
      swapLine(capYear, `${p.number} / ${String(N).padStart(2, '0')}`, dir);
      openBtn.setAttribute('aria-label', `Open ${options.noun}: ${p.title}`);
    }

    /* ---------- Navigation ---------- */
    function setTarget(next) {
      const dir = Math.sign(next - T) || 1;
      T = next;
      setActive(mod(Math.round(T), N), dir);
      wake();
    }
    const go = (step) => setTarget(Math.round(T) + step);

    $('.bs-prev', section).addEventListener('click', () => go(-1));
    $('.bs-next', section).addEventListener('click', () => go(1));
    openBtn.addEventListener('click', openSheet);

    /* Only sideways gestures (or Shift + wheel) turn the shelf. */
    let wheelTimer = 0;
    shelf.addEventListener('wheel', (e) => {
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!sideways && !e.shiftKey) return;
      e.preventDefault();
      const delta = sideways ? e.deltaX : e.deltaY;
      T += delta / 110;
      setActive(mod(Math.round(T), N), Math.sign(delta) || 1);
      wake();
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => setTarget(Math.round(T)), 140);
    }, { passive: false });

    /* Chrome does not hit-test the turned cover face, so the active book is found by geometry. */
    function onActiveCover(x, y) {
      const r = coverRect();
      return x >= r.left && x <= document.documentElement.clientWidth - r.right && y >= r.top && y <= innerHeight - r.bottom;
    }
    const tapeAt = (e) => (onActiveCover(e.clientX, e.clientY) ? tapes.find((t) => t.slot === 0).el : e.target.closest('.bs-tape'));

    /* Drag sideways; a press without movement is a click on a book. */
    let press = null;
    shelf.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      press = { id: e.pointerId, x: e.clientX, y: e.clientY, T, tape: tapeAt(e), moved: false };
    });
    shelf.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.overTape = tapeAt(e);
      if (pointer.inside) wake();
      if (!press || e.pointerId !== press.id) return;
      const dx = e.clientX - press.x;
      if (!press.moved && Math.abs(dx) > 6) {
        press.moved = true;
        dragging = true;
        shelf.setPointerCapture(e.pointerId);
      }
      if (press.moved) {
        T = press.T - dx / ((ws + gap) * 1.6);
        setActive(mod(Math.round(T), N), dx < 0 ? 1 : -1);
        wake();
      }
    });
    const release = (e) => {
      if (!press || e.pointerId !== press.id) return;
      const { moved, tape, y } = press;
      press = null;
      if (dragging) {
        dragging = false;
        setTarget(Math.round(T));
      }
      // A vertical swipe is not a click on a book.
      if (moved || !tape || Math.abs(e.clientY - y) > 6) return;
      const r = Math.round(relIndex(Number(tape.dataset.index), Math.round(T)));
      if (r === 0) openSheet();
      else setTarget(Math.round(T) + r);
    };
    shelf.addEventListener('pointerup', release);
    shelf.addEventListener('pointercancel', (e) => {
      if (press && e.pointerId === press.id) {
        press = null;
        dragging = false;
        setTarget(Math.round(T));
      }
    });

    /* Custom cursor: only inside the shelf, only with a mouse. */
    shelf.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !fineQuery.matches) return;
      pointer.inside = true;
      shelf.classList.add('bs-no-cursor');
      cursor.classList.add('is-on');
      cur.x = e.clientX;
      cur.y = e.clientY;
      wake();
    });
    shelf.addEventListener('pointerleave', () => {
      pointer.inside = false;
      pointer.overTape = null;
      shelf.classList.remove('bs-no-cursor');
      cursor.classList.remove('is-on', 'is-open', 'is-spine');
      wake();
    });

    /* Keys act only while the shelf holds the middle of the screen and nothing covers it. */
    addEventListener('keydown', (e) => {
      if (detailState !== 'closed' || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.getElementById('macos-overlay')) return;
      const r = section.getBoundingClientRect();
      if (!(r.top < innerHeight / 2 && r.bottom > innerHeight / 2)) return;
      const el = document.activeElement;
      if (el && el.matches('input, textarea, select, [contenteditable]')) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        go(e.key === 'ArrowLeft' ? -1 : 1);
      } else if (e.key === 'Enter' && (!el || el === document.body || !el.matches('a, button'))) {
        e.preventDefault();
        openSheet();
      }
    });

    /* ---------- Frame loop (paused off-screen) ---------- */
    function wake() {
      if (running && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    }
    new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      section.dataset.bsRunning = String(running);
      if (running) wake();
    }).observe(section);

    function frame(now) {
      rafId = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const still = reduce();

      const k = dragging ? 18 : 5.2;
      s = still ? T : s + (T - s) * (1 - Math.exp(-k * dt));
      if (Math.abs(T - s) < 1e-4) s = T;

      const rect = shelf.getBoundingClientRect();
      const pcx = rect.left + rect.width / 2;
      const pcy = rect.top + rect.height / 2;
      const onCover = pointer.inside && Math.abs(pointer.x - pcx) < 0.55 * d && Math.abs(pointer.y - pcy) < H / 2;
      const targetTiltY = still || !pointer.inside ? 0 : onCover ? ((pointer.x - pcx) / (0.55 * d)) * 9 : ((pointer.x - pcx) / W) * 5;
      const targetTiltX = still || !onCover ? 0 : -((pointer.y - pcy) / (H / 2)) * 6;
      const tiltAlpha = still ? 1 : 1 - Math.exp(-7 * dt);
      const liftAlpha = still ? 1 : 1 - Math.exp(-12 * dt);
      tiltY += (targetTiltY - tiltY) * tiltAlpha;
      tiltX += (targetTiltX - tiltX) * tiltAlpha;

      const limit = W / 2 + d;
      let lifting = false;
      for (let i = 0; i < TOTAL; i++) {
        const t = tapes[i];
        const r = relIndex(i, s);
        const x = F(r);
        const slot = Math.round(relIndex(i, Math.round(T)));
        if (slot !== t.slot) {
          t.slot = slot;
          t.el.dataset.slot = String(slot);
          t.el.classList.toggle('is-active', slot === 0);
        }
        const hide = Math.abs(x) > limit;
        if (hide !== t.hidden) {
          t.hidden = hide;
          t.el.style.visibility = hide ? 'hidden' : '';
        }
        if (hide) continue;
        const o = smoothstep(Math.max(0, 1 - Math.abs(r)));
        const hover = pointer.overTape === t.el && slot !== 0 ? 1 : 0;
        t.lift += (hover - t.lift) * liftAlpha;
        if (Math.abs(hover - t.lift) > 0.001) lifting = true;
        else t.lift = hover;
        const ry = -90 * o + tiltY * o;
        const rx = tiltX * o;
        const rz = -4.5 * o;
        const tz = o * 0.2 * H;
        const ty = -o * 0.025 * H - t.lift * 0.045 * H;
        t.el.style.transform =
          `translate3d(${x.toFixed(2)}px, ${ty.toFixed(2)}px, ${tz.toFixed(2)}px) ` +
          `rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        t.el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));
        t.sp.style.setProperty('--shade', (o * 0.55).toFixed(3));
        t.cv.style.setProperty('--shade', ((1 - o) * 0.5).toFixed(3));
        t.cv.style.setProperty('--o', o.toFixed(3));
        t.cv.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      }

      let following = false;
      if (pointer.inside) {
        const a = still ? 1 : 1 - Math.exp(-16 * dt);
        cur.x += (pointer.x - cur.x) * a;
        cur.y += (pointer.y - cur.y) * a;
        following = Math.abs(pointer.x - cur.x) + Math.abs(pointer.y - cur.y) > 0.5;
        cursor.style.transform = `translate3d(${cur.x.toFixed(1)}px, ${cur.y.toFixed(1)}px, 0)`;
        const overActive = Boolean(pointer.overTape && pointer.overTape.classList.contains('is-active'));
        cursor.classList.toggle('is-open', overActive || onCover);
        cursor.classList.toggle('is-spine', Boolean(pointer.overTape) && !overActive && !onCover);
      }

      // Keep going only while something is still moving; any input wakes the loop again.
      const tilting = Math.abs(targetTiltX - tiltX) + Math.abs(targetTiltY - tiltY) > 0.01;
      if (running && (s !== T || tilting || lifting || following || dragging)) rafId = requestAnimationFrame(frame);
    }

    /* ---------- Opening a book ---------- */
    function coverRect() {
      const shelfRect = shelf.getBoundingClientRect();
      const zTotal = 0.2 * H + (ws / 2 - 0.5);
      const pScale = PERSPECTIVE / (PERSPECTIVE - zTotal);
      const pw = d * pScale;
      const ph = H * pScale;
      const pcx = shelfRect.left + shelfRect.width / 2;
      const pcy = shelfRect.top + shelfRect.height / 2 - 0.025 * H * pScale;
      const VW = document.documentElement.clientWidth;
      return {
        top: Math.max(0, pcy - ph / 2),
        left: Math.max(0, pcx - pw / 2),
        right: Math.max(0, VW - (pcx + pw / 2)),
        bottom: Math.max(0, innerHeight - (pcy + ph / 2)),
      };
    }

    function openSheet() {
      openDetail({
        item: items[active],
        noun: options.noun,
        coverRect,
        releasePointer() {
          pointer.inside = false;
          shelf.classList.remove('bs-no-cursor');
        },
        resume() {
          openBtn.focus({ preventScroll: true });
          wake();
        },
      });
    }

    /* ---------- Start ---------- */
    measure();
    new ResizeObserver(() => {
      measure();
      wake();
    }).observe(shelf);
    setActive(0, 1);
    section.dataset.bsRunning = 'false';
    section.dataset.bsReady = 'true';
  }

  /* ---------- The shelves ---------- */
  const numbered = (list, view) => list.map((item, i) => ({ ...item, number: pad2(i + 1), ...view(item, `${pad2(i + 1)} / ${pad2(list.length)}`) }));

  renderBookShelf(document.getElementById('projects'), numbered(window.PROJECTS_DATA, (p, place) => {
    const category = p.subtitle;
    return { spine: p.spine || p.title, coverNote: category, sub: category, meta: `Project ${place} · GitHub`, cta: 'View code on GitHub ↗' };
  }), { noun: 'project' });

  renderBookShelf(document.getElementById('blogs'), numbered(window.BLOGS_DATA, (b, place) => ({
    spine: b.tag, coverNote: b.publication, sub: b.tag, link: b.url, meta: `${b.publication} · ${place}`, cta: 'Read Article ↗',
  })), { noun: 'article' });
})();
