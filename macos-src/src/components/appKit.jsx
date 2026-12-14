// Shared pieces for the portfolio apps: a window shell with its own title bar, a palette
// that follows dark mode, clipboard copy with a short "Copied" state, and safe outbound links.
import { useEffect, useState, useCallback } from "react";
import { ExternalLink } from "lucide-react";
import { useAppStore } from "../store/Appstore";
import TrafficLights from "./TrafficLights";

export function usePalette() {
  const dark = useAppStore((s) => s.isDarkMode);
  return {
    dark,
    bg: dark ? "bg-[#1E1E1E] text-white" : "bg-white text-gray-900",
    side: dark ? "bg-[#252525] border-white/10" : "bg-[#F5F5F7] border-black/[0.08]",
    card: dark ? "bg-white/[0.05] border-white/10" : "bg-white border-black/[0.08] shadow-sm",
    hover: dark ? "hover:bg-white/[0.07]" : "hover:bg-black/[0.04]",
    muted: dark ? "text-gray-400" : "text-gray-500",
    line: dark ? "border-white/10" : "border-black/[0.08]",
    chip: dark
      ? "bg-white/[0.06] border-white/10 text-gray-200 hover:bg-white/[0.12]"
      : "bg-black/[0.03] border-black/10 text-gray-700 hover:bg-black/[0.07]",
  };
}

/** Window body with a draggable title bar, traffic lights and a centred title. */
export function Shell({ windowId, title, subtitle, accent, toolbar, children, ...rest }) {
  const p = usePalette();
  return (
    <div className={`flex flex-col h-full w-full rounded-xl overflow-hidden text-[13px] ${p.bg}`} {...rest}>
      <header className={`window-drag-handle relative shrink-0 h-11 flex items-center px-4 border-b select-none ${p.line}`}>
        <TrafficLights windowId={windowId} />
        <div className="absolute left-1/2 -translate-x-1/2 flex items-baseline gap-2 pointer-events-none whitespace-nowrap">
          <span className="font-semibold text-[13px]" style={accent ? { color: accent } : undefined}>{title}</span>
          {subtitle && <span className={`text-[11px] hidden sm:inline ${p.muted}`}>{subtitle}</span>}
        </div>
        {toolbar && <div className="ml-auto flex items-center gap-1.5">{toolbar}</div>}
      </header>
      <div className="flex-1 min-h-0 flex">{children}</div>
    </div>
  );
}

export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

/** copy(key, text) → copied === key for 1.6 s. */
export function useCopy() {
  const [copied, setCopied] = useState(null);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(null), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  const copy = useCallback(async (key, text) => {
    if (await copyText(text)) setCopied(key);
  }, []);
  return [copied, copy];
}

/** Outbound link: always a new tab, never handing over this window. */
export function Out({ href, children, className = "", ...rest }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} {...rest}>
      {children}
    </a>
  );
}

export function OutChip({ href, children, ...rest }) {
  const p = usePalette();
  return (
    <Out href={href} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${p.chip}`} {...rest}>
      {children}
      <ExternalLink size={10} />
    </Out>
  );
}

/** Minutes since midnight in a fixed UTC offset, as "HH:MM". */
export function clockAt(offsetMinutes, now = new Date()) {
  const m = (((now.getUTCHours() * 60 + now.getUTCMinutes() + offsetMinutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** Re-render every `ms` (for clocks). */
export function useNow(ms = 30000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}
