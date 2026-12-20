import React, { useState } from "react";
import { useAppStore } from "../store/Appstore";
import { Boxes, LayoutGrid } from "lucide-react";
import { ALL_APPS } from "./registry.jsx";
import { apps as playgrounds, appsCatalogue, resolveUrl } from "../data/portfolio";
import { openTarget } from "../components/portfolioNav";

import TrafficLights from "../components/TrafficLights";

// Sections reference registry ids; every simulator app appears in at least one.
const SECTIONS = [
  { id: "portfolio", title: "Portfolio", ids: ["Blogs", "Notes", "Messages", "Mail", "Phone", "Contacts", "Maps", "Calendar", "Reminders"] },
  { id: "showcase", title: "Showcase", ids: ["Pages", "Numbers", "Keynote", "TV", "Podcasts", "AppStore"] },
  { id: "system", title: "System", ids: ["Finder", "Safari", "Terminal", "Photos", "Music", "FaceTime", "Settings", "Trash"] },
  { id: "links", title: "Links", ids: ["Github", "linkedin"] },
];

function Tile({ children, name, onClick, labelClass, ...rest }) {
  return (
    <button type="button" onClick={onClick} className="flex flex-col items-center gap-1.5 cursor-pointer group text-center min-w-0" {...rest}>
      <div className="relative w-14 h-14 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-105 group-hover:shadow-[0_8px_24px_rgba(0,0,0,0.15)]">
        {children}
      </div>
      <span className={`text-[11px] font-medium truncate max-w-full leading-tight transition ${labelClass}`}>{name}</span>
    </button>
  );
}

export default function Launchpad({ windowId }) {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const openApp = useAppStore((s) => s.openApp);
  const windows = useAppStore((s) => s.windows);
  const restoreApp = useAppStore((s) => s.restoreApp);
  const focusApp = useAppStore((s) => s.focusApp);
  const [query, setQuery] = useState("");

  const launch = (app) => {
    if (app.url) {
      window.open(app.url, "_blank", "noopener,noreferrer");
      return;
    }
    const existing = windows.find((w) => w.appId === app.id);
    if (existing) {
      if (existing.minimized) restoreApp(existing.id);
      else focusApp(existing.id);
    } else {
      openApp(app.id, app.make());
    }
  };

  const q = query.trim().toLowerCase();
  const match = (label) => !q || label.toLowerCase().includes(q);
  const label = isDarkMode ? "text-white/80 group-hover:text-white" : "text-gray-800 group-hover:text-black";
  const heading = `font-semibold text-[14px] ${isDarkMode ? "text-white/60" : "text-black/60"}`;

  const shownPlaygrounds = playgrounds.filter((a) => match(a.title));

  return (
    <div className="flex flex-col h-full w-full select-none text-[13px]" style={{ fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif" }} data-launchpad>
      <header className="window-drag-handle flex items-center justify-between gap-3 px-6 py-4 border-b border-white/10 shrink-0 select-none">
        <div className="flex items-center gap-3">
          <TrafficLights windowId={windowId} />
          <span className={`font-semibold text-[15px] ${isDarkMode ? "text-white/90" : "text-gray-900/90"}`}>Apps</span>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search"
          aria-label="Search apps"
          className={`w-40 rounded-lg px-2.5 py-1 text-[12px] outline-none border ${isDarkMode ? "bg-white/5 border-white/10 text-white" : "bg-black/5 border-black/10 text-gray-900"}`}
        />
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6 notes-no-scrollbar" style={{ scrollbarWidth: "none" }}>
        {SECTIONS.map((sec) => {
          const list = sec.ids.map((id) => ALL_APPS.find((a) => a.id === id)).filter((a) => a && match(a.label));
          if (!list.length) return null;
          return (
            <section key={sec.id} className="space-y-3" data-launchpad-section={sec.id}>
              <h2 className={heading}>{sec.title}</h2>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-y-5 justify-items-center">
                {list.map((app) => (
                  <Tile labelClass={label}key={app.id} name={app.label} onClick={() => launch(app)} data-launch={app.id}>
                    <img src={app.icon} alt="" className="w-full h-full object-cover rounded-xl" draggable={false} />
                  </Tile>
                ))}
              </div>
            </section>
          );
        })}

        {(shownPlaygrounds.length > 0 || match("All Apps")) && (
          <section className="space-y-3" data-launchpad-section="playgrounds">
            <h2 className={heading}>Playgrounds · /apps/</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-y-5 justify-items-center">
              {shownPlaygrounds.map((a) => (
                <Tile labelClass={label}key={a.id} name={a.title} onClick={() => openTarget(`safari:${resolveUrl(a.url)}`)} data-launch-playground={a.id}>
                  <span className="w-full h-full rounded-xl bg-linear-to-br from-[#30D158] to-[#0A84FF] text-white flex items-center justify-center"><Boxes size={26} /></span>
                </Tile>
              ))}
              {match("All Apps") && (
                <Tile labelClass={label}name="All Apps" onClick={() => openTarget(`safari:${resolveUrl(appsCatalogue)}`)} data-launch-playground="catalogue">
                  <span className="w-full h-full rounded-xl bg-linear-to-br from-[#E0A82E] to-[#FF9F0A] text-white flex items-center justify-center"><LayoutGrid size={26} /></span>
                </Tile>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
