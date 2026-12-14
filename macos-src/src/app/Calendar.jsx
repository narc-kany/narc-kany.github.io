// Calendar: career and shipping milestones. Dated entries sit on their month (or year, when
// only the year is known); milestones whose dates are not published are listed separately
// instead of being pinned to a made-up day.
import { useMemo, useState } from "react";
import { Briefcase, GraduationCap, Rocket, Users, Compass, CalendarDays } from "lucide-react";
import { Shell, usePalette } from "../components/appKit";
import { milestones, undatedMilestones, profile } from "../data/portfolio";

const KINDS = {
  career: { label: "Career", Icon: Briefcase, color: "#0A84FF" },
  shipping: { label: "Shipping", Icon: Rocket, color: "#FF9F0A" },
  education: { label: "Education", Icon: GraduationCap, color: "#BF5AF2" },
  people: { label: "Recommendations", Icon: Users, color: "#30D158" },
  horizon: { label: "Horizon", Icon: Compass, color: "#64D2FF" },
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (date) => {
  const [y, m] = date.split("-");
  return m ? `${MONTHS[Number(m) - 1]} ${y}` : y;
};

function Dot({ kind }) {
  const { Icon: Glyph, color } = KINDS[kind];
  return (
    <span className="w-7 h-7 rounded-full flex items-center justify-center text-white shrink-0 shadow-sm" style={{ background: color }}>
      <Glyph size={13} />
    </span>
  );
}

export default function CalendarApp({ windowId }) {
  const p = usePalette();
  const [on, setOn] = useState(() => new Set(Object.keys(KINDS)));
  const toggle = (k) =>
    setOn((s) => {
      const n = new Set(s);
      n.has(k) ? n.delete(k) : n.add(k);
      return n;
    });

  const years = useMemo(() => {
    const by = new Map();
    for (const m of [...milestones].sort((a, b) => b.date.localeCompare(a.date))) {
      if (!on.has(m.kind)) continue;
      const y = m.date.slice(0, 4);
      if (!by.has(y)) by.set(y, []);
      by.get(y).push(m);
    }
    return [...by.entries()];
  }, [on]);
  const undated = undatedMilestones.filter((m) => on.has(m.kind));

  return (
    <Shell windowId={windowId} title="Calendar" subtitle="Milestones" data-calendar>
      <aside className={`w-[190px] shrink-0 border-r p-3 hidden sm:block ${p.side}`}>
        <div className={`pb-2 text-[10px] font-semibold uppercase tracking-wide ${p.muted}`}>Calendars</div>
        {Object.entries(KINDS).map(([k, { label, color }]) => (
          <label key={k} className="flex items-center gap-2 py-1 cursor-pointer">
            <input type="checkbox" checked={on.has(k)} onChange={() => toggle(k)} data-calendar-kind={k} className="sr-only peer" />
            <span className="w-3.5 h-3.5 rounded-[4px] border-2 flex items-center justify-center" style={{ borderColor: color, background: on.has(k) ? color : "transparent" }} />
            <span>{label}</span>
          </label>
        ))}
        <p className={`mt-4 text-[11px] leading-relaxed ${p.muted}`}>
          {profile.experienceYears} years, from Pega and RPA to production GenAI.
        </p>
      </aside>

      <main className="flex-1 min-w-0 overflow-y-auto px-5 sm:px-8 py-5">
        <h1 className="text-[20px] font-semibold flex items-center gap-2"><CalendarDays size={18} className="text-[#FF3B30]" /> Shipping & career milestones</h1>

        {undated.length > 0 && (
          <section className="mt-5" data-undated>
            <h2 className={`text-[10.5px] font-semibold uppercase tracking-wide mb-2 ${p.muted}`}>Shipped & next · dates not published</h2>
            <div className="grid sm:grid-cols-2 gap-2">
              {undated.map((m) => (
                <div key={m.id} data-milestone={m.id} className={`flex items-start gap-3 rounded-xl border p-3 ${p.card}`}>
                  <Dot kind={m.kind} />
                  <div className="min-w-0">
                    <div className="font-semibold leading-snug">{m.title}</div>
                    <div className={`text-[11.5px] ${p.muted}`}>{m.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {years.map(([year, items]) => (
          <section key={year} className="mt-6" data-year={year}>
            <h2 className="text-[15px] font-semibold mb-2">{year}</h2>
            <ol className={`relative border-l ml-3.5 ${p.line}`}>
              {items.map((m) => (
                <li key={m.id} data-milestone={m.id} className="relative pl-6 pb-4 last:pb-0">
                  <span className="absolute -left-3.5 top-0"><Dot kind={m.kind} /></span>
                  <div className={`text-[11px] font-medium ${p.muted}`}>{when(m.date)}</div>
                  <div className="font-semibold leading-snug">{m.title}</div>
                  <div className={`text-[12px] ${p.muted}`}>{m.detail}</div>
                </li>
              ))}
            </ol>
          </section>
        ))}

        {years.length === 0 && undated.length === 0 && (
          <p className={`mt-10 text-center ${p.muted}`}>All calendars are hidden. Tick one on the left.</p>
        )}
      </main>
    </Shell>
  );
}
