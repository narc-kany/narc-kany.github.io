// Reminders: the active build & ship list. Ticking an item is the visitor's own note and is
// kept in this browser only (localStorage), so the list itself always reflects the source.
import { useEffect, useState } from "react";
import { Hammer, CheckCircle2, Circle, Rocket, Github } from "lucide-react";
import { Shell, usePalette, Out } from "../components/appKit";
import { buildList, profile } from "../data/portfolio";

const KEY = "os_build_list_done";
const load = () => {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY) || "[]");
    return new Set(Array.isArray(ids) ? ids.filter((id) => buildList.some((b) => b.id === id)) : []);
  } catch {
    return new Set();
  }
};

export default function RemindersApp({ windowId }) {
  const p = usePalette();
  const [done, setDone] = useState(load);
  const [showDone, setShowDone] = useState(true);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify([...done])), [done]);

  const toggle = (id) =>
    setDone((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  const items = buildList.filter((b) => showDone || !done.has(b.id));
  const pct = Math.round((done.size / buildList.length) * 100);

  return (
    <Shell windowId={windowId} title="Reminders" subtitle="Active Build & Ship List" data-reminders>
      <aside className={`w-[200px] shrink-0 border-r p-3 space-y-2 hidden sm:block ${p.side}`}>
        <div className="grid grid-cols-2 gap-2">
          <div className={`rounded-xl border p-2.5 ${p.card}`}>
            <Hammer size={16} className="text-[#FF9F0A]" />
            <div className="text-[20px] font-bold leading-none mt-1.5" data-count-active>{buildList.length - done.size}</div>
            <div className={`text-[11px] ${p.muted}`}>Building</div>
          </div>
          <div className={`rounded-xl border p-2.5 ${p.card}`}>
            <Rocket size={16} className="text-[#30D158]" />
            <div className="text-[20px] font-bold leading-none mt-1.5">{done.size}</div>
            <div className={`text-[11px] ${p.muted}`}>Ticked</div>
          </div>
        </div>
        <div className={`pt-2 text-[10px] font-semibold uppercase tracking-wide ${p.muted}`}>My Lists</div>
        <div className="flex items-center gap-2 rounded-md px-2 py-1.5 bg-[#FF9F0A] text-white">
          <Hammer size={13} /> <span className="flex-1">Build & Ship</span> <span>{buildList.length}</span>
        </div>
      </aside>

      <main className="flex-1 min-w-0 overflow-y-auto px-5 sm:px-7 py-5">
        <div className="flex items-end justify-between gap-3">
          <h1 className="text-[24px] font-bold text-[#FF9F0A] leading-none">Build & Ship</h1>
          <button type="button" onClick={() => setShowDone((v) => !v)} className={`text-[12px] ${p.muted} hover:underline`}>
            {showDone ? "Hide ticked" : "Show ticked"}
          </button>
        </div>
        <div className={`mt-3 h-1.5 rounded-full overflow-hidden ${p.dark ? "bg-white/10" : "bg-black/[0.06]"}`} aria-hidden="true">
          <div className="h-full bg-[#FF9F0A] transition-all" style={{ width: `${pct}%` }} />
        </div>

        <ul className="mt-4" data-build-list>
          {items.map((b) => {
            const isDone = done.has(b.id);
            return (
              <li key={b.id} data-build-item={b.id} className={`flex items-start gap-3 py-2.5 border-b ${p.line}`}>
                <button type="button" role="checkbox" aria-checked={isDone} aria-label={`Tick ${b.title}`} onClick={() => toggle(b.id)} className="mt-0.5 shrink-0">
                  {isDone ? <CheckCircle2 size={20} className="text-[#FF9F0A]" /> : <Circle size={20} className={p.muted} />}
                </button>
                <div className="min-w-0">
                  <div className={`font-medium ${isDone ? `line-through ${p.muted}` : ""}`}>{b.title}</div>
                  <div className={`text-[12px] ${p.muted}`}>{b.note}</div>
                </div>
              </li>
            );
          })}
        </ul>
        {items.length === 0 && <p className={`mt-6 text-center ${p.muted}`}>Everything is ticked. Time to ship.</p>}

        <p className={`mt-5 text-[11.5px] ${p.muted}`}>
          Ticks are your own and stay in this browser. Progress on the real thing lands on{" "}
          <Out href={profile.github} className="text-[#0A84FF] hover:underline inline-flex items-center gap-0.5">
            <Github size={11} /> GitHub
          </Out>
          .
        </p>
      </main>
    </Shell>
  );
}
