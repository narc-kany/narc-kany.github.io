/* Header: the two links of the scrolled pill, the pill's tilt, and the paths of the macOS
   button's sparks, and the roles beside the name. script.js sets .is-scrolled from the planets' position and sends "headerchange".
   Also the sun and moon switch in the bottom left corner. */
(() => {
  "use strict";

  const header = document.getElementById("top-nav");
  const sparkle = header.querySelector(".sparkle-button");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));

  /* Sparks fly 28 to 58px out. On the right they stop at 28px, which still fits beside the edge of a phone. */
  const COLORS = ["#39ff14", "#00ff88", "#00f3ff", "#ccff00"];
  const particles = [...sparkle.querySelectorAll(".particle")];
  particles.forEach((particle, i) => {
    const angle = (i / particles.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const reach = 28 + Math.random() * 30;
    const distance = Math.max(28, Math.min(reach, 28 / Math.max(Math.cos(angle), 0.01)));
    const set = (name, value) => particle.style.setProperty(name, value);
    set("--tx", `${(Math.cos(angle) * distance).toFixed(1)}px`);
    set("--ty", `${(Math.sin(angle) * distance).toFixed(1)}px`);
    set("--delay", `${(Math.random() * 0.9).toFixed(2)}s`);
    set("--dur", `${(0.9 + Math.random() * 0.6).toFixed(2)}s`);
    set("--sc", (0.5 + Math.random() * 0.5).toFixed(2));
    set("--p-col", COLORS[i % COLORS.length]);
  });

  /* WORK and LET'S TALK exist for the keyboard and screen readers only while they can be seen. */
  const extras = [...header.querySelectorAll(".nav-extra")];
  function syncExtras() {
    const shown = header.classList.contains("is-scrolled");
    if (!shown && extras.includes(document.activeElement)) header.querySelector(".brand-link").focus({ preventScroll: true });
    extras.forEach((el) => {
      el.tabIndex = shown ? 0 : -1;
      el.setAttribute("aria-hidden", String(!shown));
    });
    if (!shown) aim(0, 0);
  }
  header.addEventListener("headerchange", syncExtras);

  /* The roles beside the name take turns while they can be seen. The list is as wide as the role shown. */
  const roles = header.querySelector(".anim-list");
  const labels = [...roles.children];
  const ROLE_MS = 3200;
  let role = 0;
  const fitRole = () => {
    const width = Math.ceil(labels[role].getBoundingClientRect().width);
    if (width) roles.style.width = `${width}px`; // 0 while the roles are put away
  };
  function showRole(n) {
    role = n;
    labels.forEach((label, i) => label.classList.toggle("is-on", i === n));
    fitRole();
  }
  showRole(0);
  new ResizeObserver(fitRole).observe(labels[0]); // the font arrives, or its size changes with the window
  setInterval(() => {
    if (!document.hidden && !still.matches && !header.classList.contains("is-scrolled")) showRole((role + 1) % labels.length);
  }, ROLE_MS);
  still.addEventListener("change", () => showRole(0));

  /* WORK decodes while the mouse is on it. Leaving stops it at once and puts the word back. */
  const work = header.querySelector(".nav-work");
  const word = work.querySelector(".nav-work-text");
  const GLYPHS = "ABCDEFGHJKLMNPRSTUVXYZ0123456789#%&/<>";
  let timer = 0;
  function restoreWord() {
    clearInterval(timer);
    word.textContent = work.dataset.text;
  }
  work.addEventListener("mouseenter", () => {
    restoreWord();
    if (still.matches) return;
    const text = work.dataset.text;
    let step = 0;
    timer = setInterval(() => {
      step++;
      const solved = Math.floor(step / 3);
      if (solved >= text.length) return restoreWord();
      word.textContent = [...text].map((ch, i) => (i < solved ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join("");
    }, 32);
  });
  work.addEventListener("mouseleave", restoreWord);

  /* Theme. index.html applies a saved choice before the first paint. The simulator reads its own key, so the desktop
     opens in the theme last chosen here; it can still be changed in there. */
  const themeSwitch = document.getElementById("theme-switch");
  const themeColor = document.querySelector('meta[name="theme-color"]');
  function showTheme(theme) {
    document.documentElement.dataset.theme = theme;
    themeSwitch.setAttribute("aria-checked", String(theme === "light"));
    themeColor.content = theme === "light" ? "#e8f0fa" : "#02040a";
  }
  showTheme(document.documentElement.dataset.theme);
  // It stands among the planets (index.html), and a press or a swipe on it must not move them.
  for (const type of ["pointerdown", "wheel", "touchstart", "touchmove"]) {
    themeSwitch.addEventListener(type, (e) => e.stopPropagation(), { passive: true });
  }
  themeSwitch.addEventListener("click", () => {
    const theme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    showTheme(theme);
    try {
      localStorage.setItem("portfolio-theme", theme);
      localStorage.setItem("os_dark_mode", String(theme === "dark"));
    } catch {
      // Storage is blocked: the choice lasts until the page closes.
    }
    window.dispatchEvent(new Event("themechange")); // script.js lights or puts out the Sun
  });

  /* The pill tilts toward the mouse. It eases there, and the loop stops on arrival. */
  const now = { rx: 0, ry: 0 };
  const goal = { rx: 0, ry: 0 };
  let rafId = 0;

  function frame() {
    rafId = 0;
    let moving = false;
    for (const key in now) {
      now[key] += (goal[key] - now[key]) * 0.16;
      if (Math.abs(goal[key] - now[key]) < 0.02) now[key] = goal[key];
      else moving = true;
    }
    header.style.transform = now.rx || now.ry
      ? `translateX(-50%) perspective(1000px) rotateX(${now.rx.toFixed(2)}deg) rotateY(${now.ry.toFixed(2)}deg)`
      : "";
    if (moving) rafId = requestAnimationFrame(frame);
  }

  function aim(rx, ry) {
    goal.rx = rx;
    goal.ry = ry;
    if (!rafId && (now.rx !== rx || now.ry !== ry)) rafId = requestAnimationFrame(frame);
  }

  header.addEventListener("pointermove", (e) => {
    // An inert header has the simulator or a full section in front of it.
    if (e.pointerType !== "mouse" || still.matches || header.inert || !header.classList.contains("is-scrolled")) return aim(0, 0);
    const r = header.getBoundingClientRect();
    aim(clamp((0.5 - (e.clientY - r.top) / r.height) * 14, 7), clamp(((e.clientX - r.left) / r.width - 0.5) * 14, 7));
  });
  header.addEventListener("pointerleave", () => aim(0, 0));
  still.addEventListener("change", () => aim(0, 0));
})();
