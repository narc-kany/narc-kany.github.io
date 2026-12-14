/* Declarative motion: data-reveal, data-stagger, data-magnetic, data-spotlight, data-tilt, data-count-up, data-ripple. */
(function (APPS) {
  'use strict';
  var api = APPS.module('motion', function (APPS) {
    const dom = APPS.require('dom');
    const math = APPS.require('math');
    const ticker = APPS.require('core.ticker');
    const bound = new WeakSet();
    let observer = null;

    function countUp(el) {
      const target = Number(el.getAttribute('data-count-up'));
      if (!Number.isFinite(target)) return;
      if (dom.prefersReducedMotion()) {
        el.textContent = math.formatNumber(target);
        return;
      }
      let elapsed = 0;
      const stop = ticker.add((dt) => {
        elapsed += dt;
        const t = math.clamp(elapsed / 0.9, 0, 1);
        el.textContent = math.formatNumber(Math.round(target * math.ease.outCubic(t)));
        if (t === 1) stop();
      });
    }

    function reveal(el) {
      el.classList.add('is-in');
      if (el.hasAttribute('data-count-up')) countUp(el);
    }

    /* Pointer position relative to the element, each axis in [-0.5, 0.5]. */
    function relative(el, event) {
      const r = el.getBoundingClientRect();
      return { x: (event.clientX - r.left) / r.width - 0.5, y: (event.clientY - r.top) / r.height - 0.5, r: r };
    }

    const pointer = {
      magnetic(el, e) {
        const p = relative(el, e);
        el.style.translate = p.x * 8 + 'px ' + p.y * 8 + 'px';
      },
      spotlight(el, e) {
        const p = relative(el, e);
        el.style.setProperty('--spot-x', (p.x + 0.5) * 100 + '%');
        el.style.setProperty('--spot-y', (p.y + 0.5) * 100 + '%');
      },
      tilt(el, e) {
        const p = relative(el, e);
        el.style.transform = 'perspective(800px) rotateX(' + -p.y * 5 + 'deg) rotateY(' + p.x * 5 + 'deg)';
      },
    };

    function ripple(el, event) {
      if (dom.prefersReducedMotion()) return;
      const r = el.getBoundingClientRect();
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.left = (event.clientX || r.left + r.width / 2) - r.left + 'px';
      dot.style.top = (event.clientY || r.top + r.height / 2) - r.top + 'px';
      el.appendChild(dot);
      setTimeout(() => dot.remove(), 600);
    }

    function bind(el) {
      if (bound.has(el)) return;
      bound.add(el);
      Object.keys(pointer).forEach((name) => {
        if (!el.hasAttribute('data-' + name)) return;
        el.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'mouse' && !dom.prefersReducedMotion()) pointer[name](el, e);
        });
        el.addEventListener('pointerleave', () => {
          el.style.translate = '';
          el.style.transform = '';
        });
      });
      if (el.hasAttribute('data-ripple')) el.addEventListener('click', (e) => ripple(el, e));
      if (el.hasAttribute('data-reveal') || el.hasAttribute('data-count-up')) {
        if (observer) observer.observe(el);
        else reveal(el);
      }
    }

    const SELECTOR = '[data-reveal],[data-magnetic],[data-spotlight],[data-tilt],[data-count-up],[data-ripple]';

    /* Wire up motion attributes inside root (also call after injecting DOM). */
    function refresh(root) {
      const scope = root || document.body;
      const stagger = dom.qsa('[data-stagger]', scope);
      if (scope.matches && scope.matches('[data-stagger]')) stagger.push(scope);
      stagger.forEach((group) => {
        Array.from(group.children).forEach((child, i) => child.style.setProperty('--i', Math.min(i, 12)));
      });
      const els = dom.qsa(SELECTOR, scope);
      if (scope.matches && scope.matches(SELECTOR)) els.push(scope);
      els.forEach(bind);
    }

    function init() {
      if ('IntersectionObserver' in globalThis && !dom.prefersReducedMotion()) {
        observer = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            reveal(entry.target);
            observer.unobserve(entry.target);
          });
        });
      }
      refresh();
      // Only hide not-yet-revealed elements once something is able to reveal them.
      document.documentElement.classList.add('motion-ready');
    }

    return { init: init, refresh: refresh };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
