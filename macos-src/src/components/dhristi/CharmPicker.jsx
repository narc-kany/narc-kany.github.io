// Chooses the hanging charm. Opened from the menu bar icon or by tapping the charm; built from CHARMS.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CHARMS, useCharmStore } from "./charms";

const WIDTH = 324;
const COLUMNS = { wide: 3, narrow: 5 };
const GAP = 12;

/* Wide screens: beside the charm, so it stays in view. Narrow ones: a sheet above the Dock. */
function place() {
  const { innerWidth: w, innerHeight: h } = window;
  const dock = w < 640 ? 52 : 60;
  if (w < 640) return { narrow: true, style: { left: 8, right: 8, bottom: dock + GAP, maxHeight: h * 0.45 } };
  const icon = document.getElementById("dhristi-toggle")?.getBoundingClientRect();
  const x = icon ? icon.left + icon.width / 2 : w / 2;
  const half = Math.max(...CHARMS.map((c) => c.w ?? 130)) / 2;
  const left = x + half + GAP + WIDTH <= w - 8 ? x + half + GAP : Math.max(8, x - half - GAP - WIDTH);
  return { narrow: false, style: { left, top: (icon?.bottom ?? 28) + GAP, width: WIDTH, maxHeight: h - (icon?.bottom ?? 28) - dock - 2 * GAP } };
}

function Picker({ close }) {
  const visible = useCharmStore((s) => s.visible);
  const active = useCharmStore((s) => s.charm.id);
  const setVisible = useCharmStore((s) => s.setVisible);
  const setActiveCharm = useCharmStore((s) => s.setActiveCharm);
  const [at, setAt] = useState(place);
  const panel = useRef(null);
  const columns = at.narrow ? COLUMNS.narrow : COLUMNS.wide;

  useEffect(() => {
    const onResize = () => setAt(place());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useLayoutEffect(() => {
    const opener = document.activeElement;
    const el = panel.current;
    el.querySelector('[aria-checked="true"]')?.focus({ preventScroll: true });
    return () => {
      // Give focus back unless the visitor has already moved on to something else.
      const now = document.activeElement;
      if (now && now !== document.body && !el.contains(now)) return;
      const target = opener?.isConnected && opener !== document.body ? opener : document.getElementById("dhristi-toggle");
      target?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    // Capture phase: windows and icons stop some of these events from bubbling.
    const onPress = (e) => {
      if (!e.target.closest?.("#charm-picker, #dhristi-toggle, #dhristi-layer")) close();
    };
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close();
    };
    // A press inside an app's iframe is only visible here as focus leaving this page.
    const onBlur = () => {
      if (document.activeElement?.tagName === "IFRAME") close();
    };
    window.addEventListener("pointerdown", onPress, true);
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("pointerdown", onPress, true);
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("blur", onBlur);
    };
  }, [close]);

  function onArrow(e) {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -columns, ArrowDown: columns }[e.key];
    if (!step) return;
    const options = [...panel.current.querySelectorAll('[role="radio"]')];
    const from = options.indexOf(document.activeElement);
    if (from < 0) return;
    e.preventDefault();
    e.stopPropagation();
    options[Math.min(options.length - 1, Math.max(0, from + step))].focus();
  }

  return (
    <div
      ref={panel}
      id="charm-picker"
      role="dialog"
      aria-label="Choose a hanging charm"
      onKeyDown={onArrow}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.stopPropagation()}
      className="fixed flex flex-col rounded-2xl border border-white/20 bg-neutral-900/90 text-white shadow-2xl backdrop-blur-xl select-none overflow-hidden"
      style={{ zIndex: 10000, ...at.style }}
    >
      <div
        role="radiogroup"
        aria-label="Charms"
        className="grid gap-1 p-2 overflow-y-auto min-h-0"
        style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      >
        {CHARMS.map((c) => {
          const checked = c.id === active;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={c.label}
              title={c.label}
              data-charm={c.id}
              onClick={() => setActiveCharm(c.id)}
              className={`flex flex-col items-center gap-1 rounded-xl p-1.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/80 ${
                checked ? "bg-blue-500/45 ring-1 ring-blue-300" : "hover:bg-white/10"
              }`}
            >
              <img src={c.src} alt="" draggable={false} className={`${at.narrow ? "h-10" : "h-14"} w-full object-contain`} />
              <span className="w-full text-center text-[10px] leading-tight line-clamp-2">{c.label}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        id="charm-visibility"
        onClick={() => setVisible(!visible)}
        className="shrink-0 border-t border-white/15 px-3 py-2 text-[12px] cursor-pointer outline-none hover:bg-white/10 focus-visible:bg-white/20"
      >
        {visible ? "Hide charm" : "Show charm"}
      </button>
    </div>
  );
}

export default function CharmPicker() {
  const open = useCharmStore((s) => s.pickerOpen);
  const setPickerOpen = useCharmStore((s) => s.setPickerOpen);
  const [close] = useState(() => () => setPickerOpen(false));
  return open ? <Picker close={close} /> : null;
}
