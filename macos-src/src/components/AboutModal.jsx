import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useAppStore } from "../store/Appstore";
import { profile, experience, projects, apps } from "../data/portfolio";
import { openTarget } from "./portfolioNav";
import Mark from "./Mark";

// "About This Mac", portfolio edition. Opened from the menu bar's About item.
export default function AboutModal({ onClose }) {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const closeRef = useRef(null);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const rows = [
    ["Role", `${profile.headline} · ${profile.company}`],
    ["Experience", `${profile.experienceYears} years · since ${experience[experience.length - 1].start.slice(0, 4)}`],
    ["Location", profile.location],
    ["Builds", `${projects.length} projects · ${apps.length} live apps`],
  ];
  const muted = isDarkMode ? "text-gray-400" : "text-gray-500";
  const btn = `px-3 py-1 rounded-md text-[12px] font-medium border transition ${
    isDarkMode ? "bg-white/10 border-white/10 hover:bg-white/15" : "bg-white border-black/10 hover:bg-black/[0.03] shadow-sm"
  }`;

  return createPortal(
    <div className="fixed inset-0 z-[10002] flex items-center justify-center p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="about-name"
        data-about-modal
        onMouseDown={(e) => e.stopPropagation()}
        className={`relative w-[300px] max-w-full rounded-2xl border shadow-2xl backdrop-blur-2xl px-6 pt-8 pb-5 text-center ${
          isDarkMode ? "bg-[#2a2a2c]/90 border-white/10 text-white" : "bg-[#f5f5f7]/90 border-black/10 text-gray-900"
        }`}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 left-3 w-3 h-3 rounded-full bg-[#ff5f57] border border-black/10"
        />
        <img
          src={profile.avatar}
          alt={profile.name}
          data-avatar="about"
          className="w-24 h-24 rounded-full object-cover mx-auto shadow-lg ring-4 ring-white/40"
          draggable={false}
        />
        <h2 id="about-name" className="mt-4 text-[20px] font-bold">{profile.name}</h2>
        <div className={`text-[12px] ${muted}`}>@{profile.handle}</div>

        <dl className="mt-4 space-y-1.5 text-[11.5px] text-left">
          {rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[76px_1fr] gap-2">
              <dt className={`text-right ${muted}`}>{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 flex justify-center gap-2">
          <button type="button" className={btn} onClick={() => { openTarget("notes:about"); onClose(); }}>Bio</button>
          <button type="button" className={btn} onClick={() => { openTarget("messages"); onClose(); }}>Chat</button>
          <a className={btn} href={profile.resume} target="_blank" rel="noopener noreferrer">Résumé</a>
        </div>

        <div className={`mt-5 flex items-center justify-center gap-1.5 text-[9.5px] leading-snug ${muted}`}>
          <Mark size={12} className="shrink-0" />
          <span>Simulator by LikhithSP (MIT). Not affiliated with Apple.</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
