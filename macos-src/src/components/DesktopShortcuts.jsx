// The desktop's fixed shortcuts: Projects, Apps and Resume, in the classic top-right column.
// Click selects, double-click (or Enter) opens. They are not user files, so they live apart
// from the draggable desktop items and cannot be renamed, cut or trashed.
import { useEffect, useRef, useState } from "react";
import { useAppStore } from "../store/Appstore";
import { LazyFinder, LazyPDFViewer } from "../app/lazyApps";
import { profile } from "../data/portfolio";

function FolderIcon({ glyph }) {
  return (
    <svg viewBox="0 0 64 52" className="w-14 h-12 drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)]" aria-hidden="true">
      <defs>
        <linearGradient id="fold-back" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5AB8F5" />
          <stop offset="1" stopColor="#2F8FDA" />
        </linearGradient>
        <linearGradient id="fold-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8DD3FF" />
          <stop offset="1" stopColor="#4AA8EE" />
        </linearGradient>
      </defs>
      <path d="M4 6a4 4 0 0 1 4-4h14l5 5h29a4 4 0 0 1 4 4v35a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z" fill="url(#fold-back)" />
      <path d="M2 16a4 4 0 0 1 4-4h52a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4z" fill="url(#fold-front)" />
      <g transform="translate(32 31)" fill="none" stroke="#1F6FB5" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.75">
        {glyph}
      </g>
    </svg>
  );
}

function ResumeIcon() {
  return (
    <svg viewBox="0 0 48 60" className="w-11 h-14 drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)]" aria-hidden="true">
      <path d="M4 4a3 3 0 0 1 3-3h24l13 13v42a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#fff" />
      <path d="M31 1v10a3 3 0 0 0 3 3h10" fill="#E5E5EA" />
      {[22, 27, 32, 37].map((y) => (
        <rect key={y} x="10" y={y} width={y === 37 ? 18 : 28} height="2.4" rx="1.2" fill="#C7C7CC" />
      ))}
      <rect x="9" y="44" width="30" height="11" rx="2.5" fill="#FF3B30" />
      <text x="24" y="52.2" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="#fff" fontFamily="-apple-system, sans-serif">PDF</text>
    </svg>
  );
}

const briefcase = (
  <>
    <rect x="-9" y="-5" width="18" height="12" rx="2" />
    <path d="M-4 -5v-2.5a1.5 1.5 0 0 1 1.5-1.5h5a1.5 1.5 0 0 1 1.5 1.5V-5" />
  </>
);
const grid = (
  <>
    <rect x="-8" y="-8" width="6.5" height="6.5" rx="1.5" />
    <rect x="1.5" y="-8" width="6.5" height="6.5" rx="1.5" />
    <rect x="-8" y="1.5" width="6.5" height="6.5" rx="1.5" />
    <rect x="1.5" y="1.5" width="6.5" height="6.5" rx="1.5" />
  </>
);

export const SHORTCUTS = [
  { id: "projects", label: "Projects", icon: <FolderIcon glyph={briefcase} />, open: (openApp) => openApp("Finder", <LazyFinder initialPath="/portfolio/projects" />) },
  { id: "apps", label: "Apps", icon: <FolderIcon glyph={grid} />, open: (openApp) => openApp("Finder", <LazyFinder initialPath="/portfolio/apps" />) },
  {
    id: "resume",
    label: "Resume",
    icon: <ResumeIcon />,
    open: (openApp) => openApp("PDFViewer", <LazyPDFViewer file={{ name: "Resume.pdf", url: profile.resume }} />),
  },
];

export default function DesktopShortcuts() {
  const openApp = useAppStore((s) => s.openApp);
  const [selected, setSelected] = useState(null);
  const ref = useRef(null);

  // A click anywhere else on the page clears the selection, as on the real desktop.
  useEffect(() => {
    const clear = (e) => {
      if (!ref.current?.contains(e.target)) setSelected(null);
    };
    document.addEventListener("mousedown", clear);
    return () => document.removeEventListener("mousedown", clear);
  }, []);

  return (
    <nav ref={ref} aria-label="Desktop shortcuts" data-desktop-shortcuts className="absolute top-10 right-3 flex flex-col items-center gap-2 pointer-events-auto select-none">
      {SHORTCUTS.map((s) => {
        const sel = selected === s.id;
        return (
          <button
            key={s.id}
            type="button"
            data-desktop-icon={s.id}
            aria-pressed={sel}
            title={`${s.label} — double-click to open`}
            onClick={(e) => {
              e.stopPropagation();
              setSelected(s.id);
            }}
            onDoubleClick={(e) => {
              e.stopPropagation();
              s.open(openApp);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") s.open(openApp);
            }}
            className="w-[84px] flex flex-col items-center gap-1 p-1.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <span className={`flex items-center justify-center w-16 h-14 rounded-md transition-colors ${sel ? "bg-black/25" : ""}`}>{s.icon}</span>
            <span
              className={`px-1.5 py-[1px] rounded text-[12px] font-medium leading-tight text-white ${
                sel ? "bg-[#0A64D6]" : "[text-shadow:0_1px_3px_rgba(0,0,0,0.85)]"
              }`}
            >
              {s.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
