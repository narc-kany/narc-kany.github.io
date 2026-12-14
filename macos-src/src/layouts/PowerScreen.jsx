import { useEffect, useRef, useState } from "react";
import Mark from "../components/Mark";

// Boot: black screen, neutral glyph, a bar that fills in ~1.4s (~100ms with reduced motion),
// then fades out over whatever the caller rendered underneath (the lock screen).
const FILL_MS = 1400;
const FILL_REDUCED_MS = 100;
const FADE_MS = 300;

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export default function PowerScreen({ goNext, waitFor }) {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);
  const next = useRef(goNext);
  useEffect(() => { next.current = goNext; }, [goNext]);

  useEffect(() => {
    // The portfolio overlay shows the same screen while this frame loads; hand over to it.
    if (window.parent !== window) window.parent.postMessage({ type: "desktop:boot" }, window.location.origin);

    const reduce = reducedMotion();
    const fill = reduce ? FILL_REDUCED_MS : FILL_MS;
    const fade = reduce ? 0 : FADE_MS;
    const start = performance.now();
    let frame = 0;
    let done = 0;
    let live = true;
    const finish = () => {
      if (!live) return;
      setFading(true);
      done = setTimeout(() => next.current(), fade);
    };
    const tick = (now) => {
      const t = Math.min(1, (now - start) / fill);
      setProgress(Math.round((1 - Math.pow(1 - t, 2.2)) * 100));
      if (t < 1) frame = requestAnimationFrame(tick);
      // Hold at 100% until what comes next has loaded (a failed load still moves on).
      else Promise.resolve(waitFor).then(finish, finish);
    };
    frame = requestAnimationFrame(tick);
    return () => { live = false; cancelAnimationFrame(frame); clearTimeout(done); };
  }, [waitFor]);

  return (
    <div
      data-boot={fading ? "fading" : "loading"}
      className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-black"
      style={{ opacity: fading ? 0 : 1, transition: `opacity ${FADE_MS}ms ease-out`, pointerEvents: fading ? "none" : "auto" }}
    >
      <Mark size={80} className="text-white mb-[104px]" />
      <div
        role="progressbar"
        aria-label="Starting up"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        data-boot-progress
        className="w-48 h-1 rounded-full overflow-hidden bg-[#3a3a3c]"
      >
        <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
