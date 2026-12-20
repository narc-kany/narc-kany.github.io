/* Mouse only: the neon pointer, and controls with .magnetic that lean toward it.
   Nothing runs on touch screens or with reduced motion, and the system's own pointer stays there. */
(() => {
  "use strict";

  const allowed = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const PULL = 0.3;
  const MAX_PULL = 12;
  const clamp = (v) => Math.max(-MAX_PULL, Math.min(MAX_PULL, v));

  const cursor = document.createElement("div");
  cursor.id = "cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.append(cursor);

  const mouse = { x: 0, y: 0 };
  const at = { x: 0, y: 0 };
  const pulls = new Map(); // element -> where it is and where it is going, in px
  let on = false;
  let held = null;
  let rafId = 0;
  let last = 0;

  const run = () => {
    if (rafId) return;
    last = performance.now();
    rafId = requestAnimationFrame(frame);
  };

  function frame(now) {
    rafId = 0;
    // 0.15 a frame at 60 frames a second, and the same speed on faster screens
    const ease = 1 - Math.pow(0.85, Math.min(4, Math.max(0.5, (now - last) / 16.7)));
    last = now;
    let moving = false;
    const follow = (from, to) => {
      for (const key of ["x", "y"]) {
        from[key] += (to[key] - from[key]) * ease;
        if (Math.abs(to[key] - from[key]) < 0.1) from[key] = to[key];
        else moving = true;
      }
    };
    follow(at, mouse);
    cursor.style.transform = `translate3d(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px, 0)`;
    pulls.forEach((pull, el) => {
      follow(pull, pull.goal);
      // The "translate" property, so transforms that the element already uses are left alone.
      const home = !pull.x && !pull.y;
      el.style.translate = home ? "" : `${pull.x.toFixed(1)}px ${pull.y.toFixed(1)}px`;
      if (home && !pull.goal.x && !pull.goal.y) pulls.delete(el);
    });
    if (moving) rafId = requestAnimationFrame(frame);
  }

  function release() {
    if (held && pulls.has(held)) pulls.get(held).goal = { x: 0, y: 0 };
    held = null;
    cursor.classList.remove("magnet");
    run();
  }

  function hide() {
    on = false;
    cursor.classList.remove("is-on");
    release();
  }

  function move(e) {
    if (e.pointerType !== "mouse" || !allowed.matches) return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    // The shelf has a pointer of its own, text fields keep the text pointer, and the simulator draws its own.
    if (e.target.closest(".bs-shelf, input, textarea, [contenteditable], iframe")) {
      if (on) hide();
      return;
    }
    if (!on) {
      on = true;
      Object.assign(at, mouse);
      document.body.classList.add("has-custom-cursor");
      cursor.classList.add("is-on");
    }
    const el = e.target.closest(".magnetic");
    if (el !== held) {
      release();
      held = el;
      cursor.classList.toggle("magnet", Boolean(el));
    }
    // While the spacecraft is being turned it stays where it is.
    if (el && !el.classList.contains("is-dragging")) {
      if (!pulls.has(el)) pulls.set(el, { x: 0, y: 0, goal: { x: 0, y: 0 } });
      const pull = pulls.get(el);
      const r = el.getBoundingClientRect();
      pull.goal = {
        x: clamp((e.clientX - (r.left + r.width / 2 - pull.x)) * PULL),
        y: clamp((e.clientY - (r.top + r.height / 2 - pull.y)) * PULL)
      };
    }
    run();
  }

  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener("pointerover", (e) => {
    if (e.target.closest?.("iframe")) hide();
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", hide);
  allowed.addEventListener("change", () => {
    if (allowed.matches) return;
    document.body.classList.remove("has-custom-cursor");
    hide();
  });
})();
