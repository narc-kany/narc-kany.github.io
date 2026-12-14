import { useAppStore } from "../store/Appstore";
import { Github, Linkedin, BookOpen, LayoutGrid, ArrowUpRight, FileText, Boxes } from "lucide-react";
import { profile, projects, apps, publications, appsCatalogue, resolveUrl } from "../data/portfolio";

// Safari's start page. Favorites: GitHub, LinkedIn, Medium, the /apps/ catalogue and the
// flagship projects. Reading List: articles and project write-ups. External sites refuse to
// be framed, so they open in a new tab; the site's own pages open inside Safari.

const ext = { target: "_blank", rel: "noopener noreferrer" };

export default function StartPage({ onNavigate }) {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const muted = isDarkMode ? "text-gray-400" : "text-gray-500";
  const tileBg = isDarkMode ? "bg-white/[0.06] group-hover:bg-white/[0.1]" : "bg-black/[0.04] group-hover:bg-black/[0.07]";
  const card = isDarkMode
    ? "bg-white/[0.04] border-white/10 hover:bg-white/[0.07]"
    : "bg-white border-black/[0.08] hover:shadow-md";

  const favorites = [
    { id: "github", label: "GitHub", href: profile.github, icon: <Github size={26} />, tint: isDarkMode ? "text-white" : "text-[#24292f]" },
    { id: "linkedin", label: "LinkedIn", href: profile.linkedin, icon: <Linkedin size={26} />, tint: "text-[#0A66C2]" },
    { id: "medium", label: "Medium", href: profile.medium, icon: <BookOpen size={26} />, tint: isDarkMode ? "text-white" : "text-black" },
    { id: "apps", label: "Apps", inSafari: appsCatalogue, icon: <LayoutGrid size={26} />, tint: "text-[#E0A82E]" },
    ...apps.map((a) => ({ id: a.id, label: a.title, inSafari: a.url, icon: <Boxes size={26} />, tint: "text-[#34C759]" })),
    ...projects.map((p) => ({ id: p.id, label: p.title, href: p.repo, image: p.image })),
  ];

  const reading = [
    ...publications.map((p) => ({ title: p.title, source: p.venue, summary: p.summary, href: p.url })),
    {
      title: "Latent Space",
      source: "Medium publication",
      summary: "The AI & ML publication house Sivanesh founded and manages on Medium.",
      href: profile.latentSpace,
    },
    ...projects.map((p) => ({ title: `${p.title}: ${p.subtitle}`, source: "Project write-up · GitHub", summary: p.summary, href: p.repo, image: p.image })),
  ];

  return (
    <div
      data-safari-start
      className={`absolute inset-0 overflow-y-auto ${isDarkMode ? "bg-[#1c1c1e] text-white" : "bg-[#F5F5F7] text-gray-900"}`}
    >
      <div className="max-w-[860px] mx-auto px-5 sm:px-8 py-8">
        <section aria-labelledby="fav-h">
          <h2 id="fav-h" className="text-[17px] font-bold mb-4">Favorites</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(78px,1fr))] gap-x-3 gap-y-5">
            {favorites.map((f) => {
              const inner = (
                <>
                  <span className={`w-[60px] h-[60px] rounded-2xl flex items-center justify-center overflow-hidden transition ${tileBg} ${f.tint || ""}`}>
                    {f.image ? (
                      <img src={f.image} alt="" className="w-full h-full object-cover" loading="lazy" draggable={false} />
                    ) : (
                      f.icon
                    )}
                  </span>
                  <span className="text-[11px] text-center leading-tight line-clamp-2">{f.label}</span>
                </>
              );
              const cls = "group flex flex-col items-center gap-1.5";
              return f.inSafari ? (
                <button key={f.id} type="button" data-favorite={f.id} className={cls} onClick={() => onNavigate(resolveUrl(f.inSafari))}>
                  {inner}
                </button>
              ) : (
                <a key={f.id} data-favorite={f.id} href={f.href} {...ext} className={cls}>
                  {inner}
                </a>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="rl-h" className="mt-10">
          <h2 id="rl-h" className="text-[17px] font-bold mb-4">Reading List</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {reading.map((r) => (
              <a
                key={r.href}
                href={r.href}
                {...ext}
                data-reading
                className={`group flex gap-3 rounded-xl border p-3 transition ${card}`}
              >
                <span className={`w-14 h-14 rounded-lg shrink-0 overflow-hidden flex items-center justify-center ${tileBg}`}>
                  {r.image ? (
                    <img src={r.image} alt="" className="w-full h-full object-cover" loading="lazy" draggable={false} />
                  ) : (
                    <FileText size={22} className={muted} />
                  )}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-start gap-1 font-semibold text-[12.5px] leading-snug">
                    <span className="line-clamp-2">{r.title}</span>
                    <ArrowUpRight size={13} className={`shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition ${muted}`} />
                  </span>
                  <span className={`block text-[10.5px] mt-0.5 ${muted}`}>{r.source}</span>
                  <span className={`block text-[11px] leading-snug mt-1 line-clamp-2 ${muted}`}>{r.summary}</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
