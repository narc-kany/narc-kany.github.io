// The Dock's creative apps, each showing one side of the work:
//   Pages    → writing (Medium, Latent Space, IRJET)
//   Numbers  → engineering stats, every figure counted from data/portfolio.js
//   Keynote  → architecture cards, stage by stage
//   TV / Podcasts → dodi ("dope digit") explainers and channels
//   App Store → the live /apps/ playgrounds
import { useEffect, useState } from "react";
import { BookOpen, ArrowRight, ChevronLeft, ChevronRight, Play, ExternalLink, LayoutGrid, Boxes, Lock } from "lucide-react";
import { Shell, usePalette, Out, OutChip } from "../components/appKit";
import { profile, articles, architectures, dodi, apps, projects, exlSystems, patent, publications, appsCatalogue, resolveUrl } from "../data/portfolio";
import { threads } from "../data/recommendations";
import { openTarget } from "../components/portfolioNav";

// ---- Pages ---------------------------------------------------------------------------
export function Pages({ windowId }) {
  const p = usePalette();
  const [id, setId] = useState(articles[0].id);
  const a = articles.find((x) => x.id === id);
  return (
    <Shell windowId={windowId} title="Pages" subtitle="Writing" accent="#FF9F0A" data-pages>
      <aside className={`w-[34%] min-w-[180px] max-w-[260px] shrink-0 border-r overflow-y-auto p-2 ${p.side}`}>
        {articles.map((x) => (
          <button
            key={x.id}
            type="button"
            data-article={x.id}
            onClick={() => setId(x.id)}
            className={`w-full text-left rounded-lg px-3 py-2 mb-1 transition ${x.id === id ? "bg-[#FF9F0A] text-white" : p.hover}`}
          >
            <span className="block font-semibold leading-snug line-clamp-2">{x.title}</span>
            <span className={`block text-[11px] ${x.id === id ? "text-white/85" : p.muted}`}>{x.source}</span>
          </button>
        ))}
      </aside>
      <article className="flex-1 min-w-0 overflow-y-auto" data-article-reader={a.id}>
        <div className="max-w-[60ch] mx-auto px-6 py-8" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
          <div className={`text-[11px] uppercase tracking-[0.18em] ${p.muted}`}>{a.source}</div>
          <h1 className="mt-2 text-[26px] leading-tight font-semibold">{a.title}</h1>
          <div className={`mt-2 text-[12px] ${p.muted}`}>by {profile.name}</div>
          <p className="mt-5 text-[16px] leading-[1.7]">{a.summary}</p>
          <Out href={a.href} data-article-link className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF9F0A] text-white px-4 py-2 text-[13px] font-medium" style={{ fontFamily: "-apple-system, sans-serif" }}>
            <BookOpen size={14} /> {a.viaProfile ? `Find it on Medium ${profile.mediumHandle}` : "Read the full piece"} <ExternalLink size={12} />
          </Out>
        </div>
      </article>
    </Shell>
  );
}

// ---- Numbers -------------------------------------------------------------------------
export function stats() {
  return [
    { id: "years", value: profile.experienceYears, label: "Years in production engineering", note: "Since June 2018: Pega → RPA → GenAI" },
    { id: "exl", value: exlSystems.length, label: "Systems architected at EXL Service", note: exlSystems.map((s) => s.name).join(" · ") },
    { id: "patent", value: 1, label: patent.title, note: patent.role },
    { id: "projects", value: projects.length, label: "Open-source flagship projects", note: projects.map((x) => x.title).join(" · ") },
    { id: "apps", value: apps.length, label: "Live /apps/ playgrounds", note: apps.map((x) => x.title).join(" · ") },
    { id: "publications", value: publications.length, label: "Publications", note: publications.map((x) => x.venue).join(" · ") },
    { id: "recommendations", value: threads.length, label: "Notes & recommendations", note: "Read them in Messages" },
  ];
}

export function Numbers({ windowId }) {
  const p = usePalette();
  return (
    <Shell windowId={windowId} title="Numbers" subtitle="Engineering stats" accent="#30D158" data-numbers>
      <div className="flex-1 overflow-y-auto px-5 sm:px-7 py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats().map((s) => (
            <div key={s.id} data-stat={s.id} className={`rounded-2xl border p-4 ${p.card}`}>
              <div className="text-[30px] font-bold text-[#30D158] leading-none tabular-nums" data-stat-value>{s.value}</div>
              <div className="mt-2 font-semibold leading-snug">{s.label}</div>
              <div className={`mt-1 text-[11px] leading-snug ${p.muted}`}>{s.note}</div>
            </div>
          ))}
        </div>

        <section className={`mt-5 rounded-2xl border p-4 ${p.card}`} data-jev-metrics>
          <div className="flex items-center gap-2 font-semibold"><Lock size={14} className={p.muted} /> Jev System-1 · what gets measured</div>
          <table className="mt-3 w-full text-left text-[12.5px]">
            <thead className={p.muted}>
              <tr><th className="font-medium pb-1.5">Metric</th><th className="font-medium pb-1.5">How</th></tr>
            </thead>
            <tbody>
              {[
                ["Routing quality", "LLM-as-a-Judge rubric score for every routed decision"],
                ["Latency", "Routing happens before any expensive reasoning runs"],
                ["Determinism", "Same request, same route: schemas and DAGs, not free-form loops"],
              ].map(([m, h]) => (
                <tr key={m} className={`border-t ${p.line}`}><td className="py-1.5 pr-3 font-medium">{m}</td><td className="py-1.5">{h}</td></tr>
              ))}
            </tbody>
          </table>
          <p className={`mt-2 text-[11px] ${p.muted}`}>Production figures belong to EXL Service and are not published here.</p>
        </section>
      </div>
    </Shell>
  );
}

// ---- Keynote -------------------------------------------------------------------------
export function Keynote({ windowId }) {
  const p = usePalette();
  const [i, setI] = useState(0);
  const go = (d) => setI((x) => (x + d + architectures.length) % architectures.length);
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.("input, textarea")) return;
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const a = architectures[i];
  return (
    <Shell windowId={windowId} title="Keynote" subtitle="Architecture" accent="#0A84FF" data-keynote>
      <aside className={`w-[150px] shrink-0 border-r overflow-y-auto p-2 space-y-2 hidden sm:block ${p.side}`}>
        {architectures.map((x, n) => (
          <button key={x.id} type="button" data-slide-thumb={x.id} onClick={() => setI(n)} className={`w-full rounded-lg border-2 p-2 text-left text-[11px] transition ${n === i ? "border-[#0A84FF]" : "border-transparent " + p.hover}`}>
            <span className={`block ${p.muted}`}>{n + 1}</span>
            <span className="block font-semibold leading-tight">{x.title}</span>
          </button>
        ))}
      </aside>
      <main className="flex-1 min-w-0 flex flex-col">
        <div className={`flex-1 m-4 sm:m-6 rounded-2xl flex flex-col justify-center px-6 sm:px-10 py-8 bg-linear-to-br ${p.dark ? "from-[#0b1b33] to-[#111]" : "from-[#eaf3ff] to-white"} border ${p.line}`} data-slide={a.id}>
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0A84FF]">System architecture</div>
          <h1 className="mt-1 text-[28px] font-bold leading-tight">{a.title}</h1>
          <p className={`mt-1 ${p.muted}`}>{a.subtitle}</p>
          <ol className="mt-8 flex flex-wrap items-center gap-2">
            {a.stages.map((s, n) => (
              <li key={s} className="flex items-center gap-2">
                <span className={`rounded-xl border px-3 py-2.5 font-medium shadow-sm ${p.card}`}>{s}</span>
                {n < a.stages.length - 1 && <ArrowRight size={16} className="text-[#0A84FF] shrink-0" />}
              </li>
            ))}
          </ol>
        </div>
        <div className="shrink-0 flex items-center justify-center gap-3 pb-4">
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide" className={`p-1.5 rounded-full border ${p.chip}`}><ChevronLeft size={15} /></button>
          <span className={`text-[12px] tabular-nums ${p.muted}`}>{i + 1} / {architectures.length}</span>
          <button type="button" data-slide-next onClick={() => go(1)} aria-label="Next slide" className={`p-1.5 rounded-full border ${p.chip}`}><ChevronRight size={15} /></button>
        </div>
      </main>
    </Shell>
  );
}

// ---- TV / Podcasts: dodi -------------------------------------------------------------
const EXPLAINERS = [
  { id: "vectorless", title: "Vectorless RAG", tone: "from-[#FF375F] to-[#FF9F0A]" },
  { id: "graphrag", title: "GraphRAG with Neo4j + LanceDB", tone: "from-[#5E5CE6] to-[#0A84FF]" },
  { id: "mcp-pdf", title: "Lossless MCP PDF extraction", tone: "from-[#30D158] to-[#0A84FF]" },
  { id: "dag", title: "DAG orchestrators", tone: "from-[#FF9F0A] to-[#FFD60A]" },
  { id: "playgrounds", title: "Browser-native AI playgrounds", tone: "from-[#BF5AF2] to-[#FF375F]" },
];

export function Studio({ windowId, title = "TV" }) {
  const p = usePalette();
  return (
    <Shell windowId={windowId} title={title} subtitle="dodi · dope digit" data-studio>
      <div className="flex-1 overflow-y-auto">
        <header className="relative px-6 sm:px-8 py-8 bg-linear-to-br from-[#1a0b2e] via-[#2b1055] to-[#0b1b33] text-white">
          <div className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/70">Original series</div>
          <h1 className="mt-1 text-[34px] font-black tracking-tight lowercase">{dodi.name}</h1>
          <div className="text-white/80 italic">“{dodi.meaning}”</div>
          <p className="mt-3 max-w-[56ch] text-white/90 leading-relaxed">{dodi.summary}</p>
          <Out href={profile.latentSpace} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white text-black px-4 py-1.5 font-semibold text-[12.5px]">
            <Play size={13} fill="currentColor" /> Start with Latent Space
          </Out>
        </header>
        <section className="px-6 sm:px-8 py-5">
          <h2 className="font-semibold mb-3">Explainers</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {EXPLAINERS.map((e) => (
              <Out key={e.id} href={profile.latentSpace} data-explainer={e.id} className={`group aspect-video rounded-xl p-3 flex items-end bg-linear-to-br ${e.tone} text-white shadow-md`}>
                <span className="font-semibold leading-tight drop-shadow">{e.title}</span>
              </Out>
            ))}
          </div>
          <h2 className="font-semibold mt-6 mb-2">Watch & read on</h2>
          <div className="flex flex-wrap gap-2" data-channels>
            {dodi.channels.map((c) => <OutChip key={c.id} href={c.href} data-channel={c.id}>{c.label}</OutChip>)}
          </div>
          <p className={`mt-3 text-[11.5px] ${p.muted}`}>Infographics, deep dives and short-form visual explainers. Every concept is backed by shipped code.</p>
        </section>
      </div>
    </Shell>
  );
}

// ---- App Store: /apps/ -----------------------------------------------------------------
export function AppStore({ windowId }) {
  const p = usePalette();
  return (
    <Shell windowId={windowId} title="App Store" subtitle="Interactive playgrounds" data-appstore>
      <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6">
        <div className="rounded-2xl p-6 bg-linear-to-br from-[#0A84FF] to-[#5E5CE6] text-white">
          <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/75">By {profile.name}</div>
          <h1 className="mt-1 text-[24px] font-bold">Playgrounds that run in your browser</h1>
          <p className="mt-1 text-white/85 max-w-[52ch]">Small, honest tools for seeing how AI systems behave. No sign-in, no server.</p>
          <button type="button" data-appstore-all onClick={() => openTarget(`safari:${resolveUrl(appsCatalogue)}`)} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white text-[#0A84FF] px-4 py-1.5 font-semibold text-[12.5px]">
            <LayoutGrid size={14} /> Browse all apps
          </button>
        </div>
        <ul className="mt-5 space-y-2">
          {apps.map((a) => (
            <li key={a.id} data-store-app={a.id} className={`flex items-center gap-3 rounded-2xl border p-3 ${p.card}`}>
              <span className="w-12 h-12 rounded-xl bg-linear-to-br from-[#30D158] to-[#0A84FF] text-white flex items-center justify-center shrink-0"><Boxes size={22} /></span>
              <span className="flex-1 min-w-0">
                <span className="block font-semibold">{a.title}</span>
                <span className={`block text-[12px] leading-snug ${p.muted}`}>{a.summary}</span>
              </span>
              <button type="button" data-store-open={a.id} onClick={() => openTarget(`safari:${resolveUrl(a.url)}`)} className="shrink-0 rounded-full bg-[#0A84FF]/12 text-[#0A84FF] px-4 py-1 font-semibold uppercase text-[12px]">
                Open
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Shell>
  );
}
