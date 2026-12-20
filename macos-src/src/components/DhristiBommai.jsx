// The hanging charm from Dhristi-Bommai: a rope with three beads, dropped from its menu bar
// icon, with the source's Verlet physics. Only the charm and the rope take the pointer; the
// rest of the layer lets clicks through to windows, icons and the Dock.
import { useEffect, useLayoutEffect, useRef } from "react";
import {
  CONFIG,
  createRope,
  reset,
  step,
  charmPosition,
  bottomAngle,
  beadNodes,
  hoverBend,
  startDrag,
  updateDrag,
  endDrag,
  impulse,
} from "./dhristi/rope";
import { CHARMS, useCharmStore } from "./dhristi/charms";

const BEAD_COLORS = ["#D4AF37", "#6B2D18", "#D4AF37"];
const BEAD_R = [5, 6, 5];
const TAP = 6; // px the pointer may travel and still count as a tap, not a drag
const RING = 8; // where the gold ring sits along the thread
const TILT = 0.85; // main.py: the charm turns with 85% of the rope's end angle

/* Tk's smooth=True line: a quadratic spline with the midpoints on the curve. */
function splinePath(points) {
  let d = `M${points[0][0].toFixed(2)} ${points[0][1].toFixed(2)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const mx = (x + points[i + 1][0]) / 2;
    const my = (y + points[i + 1][1]) / 2;
    d += `Q${x.toFixed(2)} ${y.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`;
  }
  const last = points[points.length - 1];
  return d + `L${last[0].toFixed(2)} ${last[1].toFixed(2)}`;
}

export default function DhristiBommai() {
  const visible = useCharmStore((s) => s.visible);
  const charm = useCharmStore((s) => s.charm);
  const setActiveCharm = useCharmStore((s) => s.setActiveCharm);
  const setPickerOpen = useCharmStore((s) => s.setPickerOpen);

  const layer = useRef(null);
  const img = useRef(null);
  const hit = useRef(null);
  const outer = useRef(null);
  const inner = useRef(null);
  const ring = useRef(null);
  const knot = useRef(null);
  const beads = useRef([]);
  const charmRef = useRef(charm);
  const api = useRef(null);

  // Another charm has another size: redraw before the new image is painted.
  useLayoutEffect(() => {
    charmRef.current = charm;
    api.current?.redraw();
  }, [charm]);

  useEffect(() => {
    if (!visible) return undefined;
    const rope = createRope(CONFIG);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motion.matches;
    let anchor = { x: 0, y: 0 };
    let scale = 1;
    let raf = 0;
    let last = 0;
    let drag = null; // set while the pointer holds the charm or the rope
    let hover = null;

    const setLoop = (state) => {
      if (layer.current) layer.current.dataset.loop = state;
    };

    // Anchor: the icon's centre on the menu bar's bottom edge. Scale: fit above the Dock.
    function measure() {
      const button = document.getElementById("dhristi-toggle");
      const bar = button?.closest("[data-menubar]");
      if (!button || !bar) return;
      const b = button.getBoundingClientRect();
      anchor = { x: b.left + b.width / 2, y: bar.getBoundingClientRect().bottom };
      const c = charmRef.current;
      const dockTop = window.innerHeight - (window.innerWidth < 640 ? 52 : 60);
      const room = dockTop - 16 - anchor.y;
      const fit = Math.min(room / (CONFIG.length + c.h), (window.innerWidth * 0.45) / c.w);
      scale = Math.max(0.35, Math.min(1, fit));
      if (layer.current) layer.current.dataset.anchor = `${anchor.x.toFixed(1)},${anchor.y.toFixed(1)}`;
    }

    const toScreen = ([x, y]) => [anchor.x + x * scale, anchor.y + y * scale];
    const toLocal = (cx, cy) => [(cx - anchor.x) / scale, (cy - anchor.y) / scale];

    function render() {
      const pts = rope.pos.map(toScreen);
      const d = splinePath(pts);
      for (const el of [hit.current, outer.current, inner.current]) el?.setAttribute("d", d);
      outer.current?.setAttribute("stroke-width", (4 * scale).toFixed(2));
      inner.current?.setAttribute("stroke-width", (1.5 * scale).toFixed(2));
      if (ring.current) {
        // Tied to the thread, so it swings with it like the beads.
        const at = RING / rope.seg;
        const n = Math.floor(at);
        const [a, b] = [pts[n], pts[n + 1]];
        ring.current.setAttribute("cx", a[0] + (b[0] - a[0]) * (at - n));
        ring.current.setAttribute("cy", a[1] + (b[1] - a[1]) * (at - n));
        ring.current.setAttribute("r", 6 * scale);
      }
      beadNodes(rope).forEach((n, i) => {
        const el = beads.current[i];
        if (!el) return;
        el.setAttribute("cx", pts[n][0]);
        el.setAttribute("cy", pts[n][1]);
        el.setAttribute("r", BEAD_R[i] * scale);
      });
      const [kx, ky] = toScreen(charmPosition(rope));
      if (knot.current) {
        knot.current.setAttribute("cx", kx);
        knot.current.setAttribute("cy", ky);
        knot.current.setAttribute("r", 5 * scale);
      }
      if (img.current) {
        const c = charmRef.current;
        const w = c.w * scale;
        const h = c.h * scale;
        // Turned so the charm's top follows the rope's end (CSS rotate is clockwise).
        const deg = (-bottomAngle(rope) * 180 * TILT) / Math.PI;
        img.current.style.width = `${w}px`;
        img.current.style.height = `${h}px`;
        const tie = (c.anchorOffsetY ?? 0) * scale;
        img.current.style.transformOrigin = `50% ${tie.toFixed(2)}px`;
        img.current.style.transform = `translate(${(kx - w / 2).toFixed(2)}px, ${(ky - tie).toFixed(2)}px) rotate(${deg.toFixed(2)}deg)`;
      }
    }

    // Fixed 1/60 s steps (the source's target rate). Uneven browser frame times fed straight
    // into Verlet keep adding energy, and the rope never comes to rest.
    const STEP = 1 / CONFIG.fps;
    let acc = 0;
    function frame(now) {
      acc += Math.min(Math.max(now - last, 0), 100) / 1000;
      last = now;
      measure();
      for (let n = 0; acc >= STEP && n < 4; n++) {
        step(rope, STEP);
        acc -= STEP;
      }
      if (acc >= STEP) acc = 0; // too far behind: drop the backlog rather than fast-forward
      render();
      if (rope.sleeping && !rope.dragging) {
        raf = 0;
        setLoop("idle");
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function wake() {
      if (raf || document.hidden) return;
      last = performance.now();
      acc = STEP; // step on the first frame

      setLoop("running");
      raf = requestAnimationFrame(frame);
    }
    function stop(state) {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      setLoop(state);
    }

    function down(e, onCharm) {
      if (e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      // While held, the whole layer takes the pointer so windows and frames can't swallow a fast throw.
      layer.current.style.pointerEvents = "auto";
      layer.current.style.cursor = "grabbing";
      measure();
      const [x, y] = toLocal(e.clientX, e.clientY);
      drag = { id: e.pointerId, target: e.currentTarget, x, y, t: e.timeStamp, vx: 0, vy: 0, onCharm, startX: e.clientX, startY: e.clientY, moved: false };
      startDrag(rope, x, y, onCharm);
      wake();
    }
    function move(e) {
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) <= TAP) return;
      drag.moved = true;
      const [x, y] = toLocal(e.clientX, e.clientY);
      const dt = Math.max((e.timeStamp - drag.t) / 1000, 1e-3);
      drag.vx = 0.5 * drag.vx + 0.5 * ((x - drag.x) / dt);
      drag.vy = 0.5 * drag.vy + 0.5 * ((y - drag.y) / dt);
      Object.assign(drag, { x, y, t: e.timeStamp });
      updateDrag(rope, x, y, drag.vx, drag.vy);
      if (reduced) render();
    }
    function up(e) {
      if (!drag || e.pointerId !== drag.id) return;
      // Held still before letting go: drop it, don't throw it.
      if (!drag.moved || e.timeStamp - drag.t > 80) rope.mouseV = [0, 0];
      endDrag(rope);
      if (drag.target.hasPointerCapture?.(e.pointerId)) drag.target.releasePointerCapture(e.pointerId);
      const tapped = drag.onCharm && !drag.moved && e.type === "pointerup";
      drag = null;
      layer.current.style.pointerEvents = "none";
      layer.current.style.cursor = "";
      if (reduced) {
        reset(rope);
        stop("idle");
        render();
      } else wake();
      if (tapped) setPickerOpen(true);
    }
    // A cursor sweeping past brushes the rope (main.py apply_hover_bend).
    function brush(e) {
      if (drag || reduced || e.pointerType !== "mouse") return;
      const [x, y] = toLocal(e.clientX, e.clientY);
      if (hover) {
        const dt = Math.max((e.timeStamp - hover.t) / 1000, 1e-3);
        if (dt < 0.2 && hoverBend(rope, x, y, (x - hover.x) / dt, (y - hover.y) / dt, dt)) wake();
      }
      hover = { x, y, t: e.timeStamp };
    }
    function onVisibility() {
      if (document.hidden) stop("paused");
      else if (!rope.sleeping || rope.dragging) wake();
      else setLoop("idle");
    }
    function onResize() {
      measure();
      render();
    }
    function onMotion() {
      reduced = motion.matches;
      if (reduced && !drag) {
        reset(rope);
        stop("idle");
        render();
      }
    }

    api.current = { redraw: onResize };

    const charmEl = img.current;
    const ropeEl = hit.current;
    const onCharmDown = (e) => down(e, true);
    const onRopeDown = (e) => down(e, false);
    const swallow = (e) => e.stopPropagation();
    for (const el of [charmEl, ropeEl]) {
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("mousedown", swallow);
      el.addEventListener("click", swallow);
    }
    charmEl.addEventListener("pointerdown", onCharmDown);
    ropeEl.addEventListener("pointerdown", onRopeDown);
    window.addEventListener("pointermove", brush, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", onMotion);
    // The icon shifts when the clock's width changes: watch the menu bar's right-hand group.
    const observer = new ResizeObserver(onResize);
    const group = document.getElementById("dhristi-toggle")?.parentElement;
    if (group) observer.observe(group);

    measure();
    render();
    setLoop("idle");
    // A small sway on arrival (the source's "bless" impulse), unless motion is reduced.
    if (!reduced) {
      impulse(rope, 2);
      wake();
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      for (const el of [charmEl, ropeEl]) {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        el.removeEventListener("mousedown", swallow);
        el.removeEventListener("click", swallow);
      }
      charmEl.removeEventListener("pointerdown", onCharmDown);
      ropeEl.removeEventListener("pointerdown", onRopeDown);
      window.removeEventListener("pointermove", brush);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", onMotion);
      observer.disconnect();
      api.current = null;
    };
  }, [visible, setPickerOpen]);

  // Locking the screen or restarting takes the desktop away: start again with the picker closed.
  useEffect(() => () => setPickerOpen(false), [setPickerOpen]);

  if (!visible) return null;

  return (
    <div ref={layer} id="dhristi-layer" data-loop="idle" style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: "none" }}>
      <svg width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "visible", pointerEvents: "none" }}>
        <circle ref={ring} fill="#D4AF37" stroke="#8B6508" strokeWidth="1.5" />
        <path ref={outer} fill="none" stroke="#7A180E" strokeLinecap="round" strokeLinejoin="round" />
        <path ref={inner} fill="none" stroke="#C48E28" strokeLinecap="round" strokeLinejoin="round" />
        {BEAD_COLORS.map((color, i) => (
          <circle key={i} ref={(el) => (beads.current[i] = el)} className="dhristi-bead" fill={color} stroke="#3A1A0A" strokeWidth="1" />
        ))}
        <circle ref={knot} fill="#8B1E0F" stroke="#4A1008" strokeWidth="1" />
        {/* A wide invisible stroke so the rope itself can be grabbed. */}
        <path
          ref={hit}
          fill="none"
          stroke="transparent"
          strokeWidth="18"
          strokeLinecap="round"
          style={{ pointerEvents: "stroke", cursor: "grab", touchAction: "none" }}
        />
      </svg>
      <img
        ref={img}
        id="dhristi-charm"
        src={charm.src}
        alt={`${charm.label} charm: choose another`}
        title={`${charm.label}: drag to swing, click to choose another charm`}
        role="button"
        tabIndex={0}
        aria-haspopup="dialog"
        draggable={false}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          setPickerOpen(true);
        }}
        onError={() => {
          console.warn(`[charm] could not load "${charm.id}" from ${new URL(charm.src, document.baseURI).href}`);
          if (charm.id !== CHARMS[0].id) setActiveCharm(CHARMS[0].id);
        }}
        className="outline-none focus-visible:ring-2 focus-visible:ring-white/70 rounded-xl"
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          pointerEvents: "auto",
          touchAction: "none",
          cursor: "grab",
          userSelect: "none",
          filter: "drop-shadow(0 6px 8px rgba(0,0,0,0.35))",
        }}
      />
    </div>
  );
}
