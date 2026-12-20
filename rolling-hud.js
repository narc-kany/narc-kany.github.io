/* Rolling updates bar: headline, ticker and counter, all built from PROJECTS_DATA and BLOGS_DATA. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const hud = $('portfolio-hud');
  if (!hud) return;
  const closeBtn = $('hud-close-btn');
  const reopenBtn = $('hud-reopen-btn');
  const headline = $('hud-headline-link');
  const badge = $('hud-headline-badge');
  const text = $('hud-headline-text');
  const track = $('hud-ticker-track');
  const statBox = $('hud-stat-box');
  const pad2 = (n) => String(n).padStart(2, '0');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const HEADLINE_MS = 8000;
  const STAT_MS = 5000;
  const TICKER_PX_PER_S = 70;

  /* ---------- Clock ---------- */
  function updateTime() {
    const now = new Date();
    const hours = now.getHours();
    hud.querySelector('.hm').textContent = `${hours % 12 || 12}:${pad2(now.getMinutes())}`;
    hud.querySelector('.ampm').textContent = hours >= 12 ? 'PM' : 'AM';
  }
  updateTime();
  setInterval(updateTime, 1000);

  /* ---------- Items, newest first; flagged ones lead, undated ones come last ---------- */
  const time = (date) => (date ? Date.parse(date) : 0);
  const blogs = window.BLOGS_DATA.map((b) => ({ title: b.title, tag: b.tag, href: b.url, type: 'BLOG', isNew: Boolean(b.isNew), time: time(b.date) }));
  const projects = window.PROJECTS_DATA.map((p) => ({ title: p.title, tag: p.subtitle, href: p.link, type: 'PROJECT', isNew: Boolean(p.isNew), time: time(p.date) }));
  const items = [...blogs, ...projects].sort((a, b) => b.isNew - a.isNew || b.time - a.time);
  const fresh = items.filter((item) => item.isNew);

  /* ---------- Headline ---------- */
  const queue = fresh.length ? fresh : items.slice(0, 3);
  let shown = 0;
  function showHeadline(item) {
    badge.textContent = item.isNew ? `NEW ${item.type}` : item.type;
    text.textContent = item.title;
    headline.href = item.href;
    headline.target = '_blank';
    headline.rel = 'noopener noreferrer';
  }
  showHeadline(queue[0]);
  // Never swap the link under a reader who is pointing at it or has tabbed to it.
  const busy = () => document.hidden || hud.inert || headline.matches(':hover, :focus-visible');
  if (queue.length > 1) {
    setInterval(() => {
      if (busy()) return;
      text.classList.add('is-switching');
      setTimeout(() => {
        if (!busy()) {
          shown = (shown + 1) % queue.length;
          showHeadline(queue[shown]);
          window.PeacockLogo.caw($('hud-logo'));
        }
        text.classList.remove('is-switching');
      }, reduce.matches ? 0 : 280);
    }, HEADLINE_MS);
  }

  /* ---------- Ticker: two identical halves, moved by half the track ---------- */
  const group = document.createElement('div');
  group.className = 'hud-ticker-group';
  for (const item of items) {
    const a = document.createElement('a');
    a.className = 'hud-ticker-item';
    a.href = item.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    const tag = document.createElement('span');
    tag.className = 'hud-ticker-tag';
    tag.textContent = `[${item.tag}]`;
    a.append(tag, item.title);
    group.appendChild(a);
  }
  const copy = group.cloneNode(true);
  copy.setAttribute('aria-hidden', 'true');
  copy.querySelectorAll('a').forEach((a) => (a.tabIndex = -1));
  track.replaceChildren(group, copy);
  // Same reading speed however many entries there are; widths change when the font arrives.
  new ResizeObserver(() => track.style.setProperty('--hud-ticker-speed', `${Math.round(group.offsetWidth / TICKER_PX_PER_S)}s`)).observe(group);
  // Focusing a link scrolls the clipped strip to it; undo that before the animation resumes.
  track.parentElement.addEventListener('focusout', (e) => {
    if (!reduce.matches) e.currentTarget.scrollLeft = 0;
  });

  /* ---------- Counter ---------- */
  const stats = [
    { label: 'BLOGS', value: blogs.length, target: 'blogs' },
    { label: 'PROJS', value: projects.length, target: 'projects' },
    { label: 'NEW', value: fresh.length, target: fresh.length && fresh[0].type === 'PROJECT' ? 'projects' : 'blogs' },
  ];
  let stat = 0;
  function showStat() {
    const { label, value, target } = stats[stat];
    $('hud-stat-label').textContent = label;
    $('hud-stat-value').textContent = pad2(value);
    statBox.setAttribute('aria-label', `${label} ${value}: go to ${target}`);
  }
  showStat();
  setInterval(() => {
    if (document.hidden || hud.inert || statBox.matches(':hover, :focus-visible')) return;
    stat = (stat + 1) % stats.length;
    showStat();
  }, STAT_MS);
  statBox.addEventListener('click', () => {
    window.SolarPortfolio.goTo(stats[stat].target);
  });

  /* ---------- Minimise / reopen; the choice lasts for the session ---------- */
  const KEY = 'portfolioHudMinimized';
  function setMinimized(minimized) {
    hud.classList.toggle('is-hidden', minimized);
    hud.inert = minimized;
    document.body.classList.toggle('hud-visible', !minimized);
    reopenBtn.hidden = !minimized;
    // The room left for the cards changed; script.js measures it on resize.
    window.dispatchEvent(new Event('resize'));
  }
  function choose(minimized) {
    setMinimized(minimized);
    (minimized ? reopenBtn : closeBtn).focus({ preventScroll: true });
    try {
      sessionStorage.setItem(KEY, minimized ? '1' : '0');
    } catch (e) {
      // Not saved; the choice still applies to this page.
    }
  }
  let saved = null;
  try {
    saved = sessionStorage.getItem(KEY);
  } catch (e) {
    // Storage blocked: use the default for this screen.
  }
  closeBtn.addEventListener('click', () => choose(true));
  reopenBtn.addEventListener('click', () => choose(false));
  setMinimized(saved === null ? matchMedia('(width < 768px), (height < 800px)').matches : saved === '1');
})();
