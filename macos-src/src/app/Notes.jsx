import { useState, useEffect } from "react";
import { useAppStore } from "../store/Appstore";
import { Pin, MapPin, Mail, Linkedin, Github, BookOpen, Copy, Check, ExternalLink } from "lucide-react";

import TrafficLights from "../components/TrafficLights";
import {
  profile,
  bio,
  experience,
  education,
  skills,
  publications,
  contactBlurb,
  persona,
  exlSystems,
  patent,
  certifications,
  capstone,
  coreStack,
  sideQuests,
  dodi,
} from "../data/portfolio";
import { onNavigate } from "../components/portfolioNav";

const NOTES = [
  { id: "about", title: "About Me", preview: `${persona.tagline} ${persona.about}` },
  { id: "experience", title: "Experience", preview: `EXL Service: ${exlSystems.map((x) => x.name).join(", ")} · ${patent.title}` },
  { id: "education", title: "Education", preview: `BITS Pilani M.Tech. AI/ML (capstone: ${capstone.title}) · ${certifications.map((c) => c.issuer).join(" & ")}` },
  { id: "skills", title: "Skills & Tools", preview: coreStack.slice(0, 8).join(", ") },
  { id: "side-quests", title: "Side Quests & dodi", preview: sideQuests.map((q) => q.name).join(" · ") },
  { id: "contact", title: "Contact", preview: `Let's talk. ${profile.location} · Email, LinkedIn, GitHub and Medium.` },
];

const isNote = (id) => NOTES.some((n) => n.id === id);

async function copyText(text) {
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

function Section({ title, children, muted }) {
  return (
    <section className="mb-6">
      <h2 className={`text-[11px] font-semibold uppercase tracking-wider mb-2 ${muted}`}>{title}</h2>
      {children}
    </section>
  );
}

function Bullets({ items }) {
  return (
    <ul className="list-disc pl-5 space-y-1.5 marker:text-[#E0A82E]">
      {items.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  );
}

export default function Notes({ windowId, initialNote }) {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const [active, setActive] = useState(isNote(initialNote) ? initialNote : "about");
  const [copied, setCopied] = useState(false);

  useEffect(() => onNavigate("Notes", (id) => isNote(id) && setActive(id)), []);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  const muted = isDarkMode ? "text-gray-400" : "text-gray-500";
  const card = isDarkMode ? "bg-white/[0.04] border-white/10" : "bg-black/[0.02] border-black/[0.07]";
  const linkCls = isDarkMode ? "text-[#E0A82E] hover:underline" : "text-[#9A6B00] hover:underline";

  const body = {
    about: (
      <>
        <div className="flex items-center gap-4 mb-5">
          <img
            src={profile.avatar}
            alt={profile.name}
            data-avatar="notes"
            className="w-20 h-20 rounded-full object-cover shadow-md ring-2 ring-[#E0A82E]/50 shrink-0"
            draggable={false}
          />
          <div className="min-w-0">
            <h1 className="text-[22px] font-bold leading-tight">{profile.name}</h1>
            <div className="text-[13px] font-medium">{profile.headline} · {profile.company}</div>
            <div className={`text-[12px] flex items-center gap-1 mt-0.5 ${muted}`}>
              <MapPin size={12} /> {profile.location}
            </div>
          </div>
        </div>
        <blockquote className={`mb-4 border-l-4 border-[#E0A82E] pl-4 py-1 text-[15px] font-medium italic`} data-tagline>
          {persona.tagline}
        </blockquote>
        <p className="mb-3">
          {persona.stance} {persona.about} I'm obsessed with one thing: {persona.mission.charAt(0).toLowerCase() + persona.mission.slice(1)}
        </p>
        <p className={`mb-5 ${muted}`}>
          If a model can guess, it eventually will. So the guesswork goes into a typed, tested, observable graph, and every decision gets a rubric.
        </p>
        <Section title="The long version" muted={muted}>
          {bio.map((p, i) => (
            <p key={i} className="mb-3">{p}</p>
          ))}
        </Section>
        <Section title="Publications" muted={muted}>
          <ul className="space-y-2">
            {publications.map((p) => (
              <li key={p.url}>
                <a href={p.url} target="_blank" rel="noopener noreferrer" className={linkCls}>{p.title}</a>
                <span className={muted}> · {p.venue}</span>
              </li>
            ))}
          </ul>
        </Section>
      </>
    ),
    experience: (
      <>
        <h1 className="text-[22px] font-bold mb-4">Experience</h1>
        <Section title="EXL Service · Senior AI Engineer · systems I architected" muted={muted}>
          <div className="grid gap-2">
            {exlSystems.map((x) => (
              <div key={x.id} data-exl-system={x.id} className={`rounded-lg border px-3 py-2 ${card}`}>
                <div className="font-semibold">{x.name} <span className={`font-normal text-[11.5px] ${muted}`}>· {x.kind}</span></div>
                <div className="text-[12.5px]">{x.summary}</div>
              </div>
            ))}
          </div>
          <p className="mt-3"><span className="font-semibold">{patent.role}</span> on a {patent.title}.</p>
        </Section>
        {experience.map((j) => (
          <Section key={j.company} title={`${j.company} · ${j.period}`} muted={muted}>
            <div className="font-semibold mb-1.5">{j.role}</div>
            <Bullets items={j.bullets} />
          </Section>
        ))}
      </>
    ),
    education: (
      <>
        <h1 className="text-[22px] font-bold mb-4">Education</h1>
        <Section title="Capstone" muted={muted}>
          <p><span className="font-semibold">{capstone.title}</span>: {capstone.summary}</p>
        </Section>
        <Section title="Certifications" muted={muted}>
          <Bullets items={certifications.map((c) => `${c.title} · ${c.issuer}`)} />
        </Section>
        {education.map((e) => (
          <Section key={e.school} title={`${e.school} · ${e.period}`} muted={muted}>
            <div className="font-semibold">{e.degree}</div>
            <div className={`mb-1.5 ${muted}`}>{e.field}</div>
            <Bullets items={e.bullets} />
          </Section>
        ))}
      </>
    ),
    skills: (
      <>
        <h1 className="text-[22px] font-bold mb-4">Skills &amp; Tools</h1>
        <Section title="Core stack" muted={muted}>
          <div className="flex flex-wrap gap-1.5" data-core-stack>
            {coreStack.map((it) => (
              <span key={it} className={`px-2 py-0.5 rounded-md border text-[12px] font-medium ${card}`}>{it}</span>
            ))}
          </div>
        </Section>
        {skills.map((s) => (
          <Section key={s.group} title={s.group} muted={muted}>
            <div className="flex flex-wrap gap-1.5">
              {s.items.map((it) => (
                <span key={it} className={`px-2 py-0.5 rounded-md border text-[12px] ${card}`}>{it}</span>
              ))}
            </div>
          </Section>
        ))}
      </>
    ),
    "side-quests": (
      <>
        <h1 className="text-[22px] font-bold mb-2">Side Quests &amp; dodi</h1>
        <p className={`mb-5 ${muted}`}>What I build when nobody asked. Same rule as the day job: deterministic first.</p>
        <Section title={`${dodi.name} · “${dodi.meaning}”`} muted={muted}>
          <p className="mb-2">{dodi.summary}</p>
          <div className="flex flex-wrap gap-2">
            {dodi.channels.map((c) => (
              <a key={c.id} href={c.href} target="_blank" rel="noopener noreferrer" className={linkCls}>{c.label}</a>
            ))}
          </div>
        </Section>
        <Section title="Builds" muted={muted}>
          <ul className="space-y-2">
            {sideQuests.filter((q) => q.id !== "dodi").map((q) => (
              <li key={q.id} data-side-quest={q.id}>
                <span className="font-semibold">{q.name}</span> <span className={muted}>· {q.summary}</span>
              </li>
            ))}
          </ul>
        </Section>
      </>
    ),
    contact: (
      <>
        <h1 className="text-[22px] font-bold mb-2">Let&apos;s talk</h1>
        <p className={`mb-5 ${muted}`}>{contactBlurb}</p>
        <div className={`rounded-xl border divide-y ${card} ${isDarkMode ? "divide-white/10" : "divide-black/[0.07]"}`}>
          <div className="flex items-center gap-3 px-4 py-3" data-contact="location">
            <MapPin size={16} className="text-[#E0A82E] shrink-0" />
            <span className={`w-20 shrink-0 ${muted}`}>Location</span>
            <span className="flex-1 min-w-0">{profile.location}</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3" data-contact="email">
            <Mail size={16} className="text-[#E0A82E] shrink-0" />
            <span className={`w-20 shrink-0 ${muted}`}>Email</span>
            <a href={`mailto:${profile.email}`} className={`flex-1 min-w-0 truncate ${linkCls}`}>{profile.email}</a>
            <button
              type="button"
              data-copy-email
              onClick={async () => setCopied(await copyText(profile.email))}
              className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded-md border transition shrink-0 ${card}`}
              aria-label="Copy email address"
            >
              {copied ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          {[
            { id: "linkedin", label: "LinkedIn", icon: Linkedin, href: profile.linkedin, text: "in/sivaneshs" },
            { id: "github", label: "GitHub", icon: Github, href: profile.github, text: `@${profile.handle}` },
            { id: "medium", label: "Medium", icon: BookOpen, href: profile.medium, text: profile.mediumHandle },
          ].map((row) => (
            <a
              key={row.id}
              data-contact={row.id}
              href={row.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-3 px-4 py-3 transition ${isDarkMode ? "hover:bg-white/[0.04]" : "hover:bg-black/[0.03]"}`}
            >
              <row.icon size={16} className="text-[#E0A82E] shrink-0" />
              <span className={`w-20 shrink-0 ${muted}`}>{row.label}</span>
              <span className="flex-1 min-w-0 truncate">{row.text}</span>
              <ExternalLink size={12} className={muted} />
            </a>
          ))}
        </div>
      </>
    ),
  }[active];

  return (
    <div className={`flex h-full w-full text-[13px] rounded-xl overflow-hidden ${isDarkMode ? "bg-[#1E1E1E] text-gray-100" : "bg-white text-gray-800"}`}>
      <aside
        className={`w-[36%] min-w-[150px] max-w-[270px] flex flex-col shrink-0 border-r select-none ${
          isDarkMode ? "border-white/10 bg-[#252525]" : "border-[#E5E5E5] bg-[#F6F6F6]"
        }`}
      >
        <div className="window-drag-handle h-11 flex items-center px-4 shrink-0">
          <TrafficLights windowId={windowId} />
        </div>
        <div className={`flex items-center gap-1 px-4 pb-1 text-[10px] font-semibold uppercase tracking-wide ${muted}`}>
          <Pin size={10} /> Pinned
        </div>
        <nav className="flex-1 overflow-y-auto px-2 pb-2 notes-no-scrollbar" style={{ scrollbarWidth: "none" }} aria-label="Notes">
          {NOTES.map((n) => {
            const sel = n.id === active;
            return (
              <button
                key={n.id}
                type="button"
                data-note={n.id}
                aria-current={sel ? "page" : undefined}
                onClick={() => setActive(n.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg mb-0.5 transition ${
                  sel ? (isDarkMode ? "bg-[#E0A82E]/25" : "bg-[#F7D774]/60") : isDarkMode ? "hover:bg-white/5" : "hover:bg-black/[0.04]"
                }`}
              >
                <span className="block font-semibold text-[12.5px] truncate">{n.title}</span>
                <span className={`block text-[11px] leading-snug line-clamp-2 mt-0.5 ${muted}`}>{n.preview}</span>
              </button>
            );
          })}
        </nav>
        <p className={`px-4 py-2.5 text-[9.5px] leading-snug border-t ${isDarkMode ? "border-white/10 text-gray-500" : "border-black/[0.06] text-gray-400"}`}>
          Simulator by LikhithSP (MIT). Not affiliated with Apple.
        </p>
      </aside>

      <main className="flex-1 min-w-0 flex flex-col">
        <div className="window-drag-handle h-11 shrink-0" />
        <article
          data-note-body={active}
          className="flex-1 overflow-y-auto px-6 sm:px-10 pb-10 leading-relaxed select-text notes-no-scrollbar"
          style={{ scrollbarWidth: "none" }}
        >
          {body}
        </article>
      </main>
    </div>
  );
}
