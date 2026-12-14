// Phone: a "Let's Connect" speed-dial card. No calls are placed and no camera or microphone
// is requested; every action is a copy, a mailto draft or a link that opens in a new tab.
import { useState } from "react";
import { Mail, Copy, Check, Linkedin, Github, CalendarClock, MessageCircle, Clock, MapPin } from "lucide-react";
import { Shell, usePalette, useCopy, Out, clockAt, useNow } from "../components/appKit";
import { profile, persona, callTopics } from "../data/portfolio";
import { openTarget } from "../components/portfolioNav";

const mailto = (subject, body = "") =>
  `mailto:${profile.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

export default function PhoneApp({ windowId }) {
  const p = usePalette();
  const now = useNow();
  const [copied, copy] = useCopy();
  const [topic, setTopic] = useState(callTopics[0]);
  const ist = clockAt(330, now);

  const subject = `Let's talk: ${topic}`;
  const greeting = `Hi Sivanesh,\n\nI'd like to talk about ${topic}.\n\n`;

  const action = "flex flex-col items-center justify-center gap-1.5 rounded-2xl border px-3 py-3 text-[11.5px] font-medium transition";
  const round = "w-10 h-10 rounded-full flex items-center justify-center text-white";

  return (
    <Shell windowId={windowId} title="Phone" subtitle="Let's Connect" data-phone>
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[560px] mx-auto px-5 py-6">
          <div className="flex flex-col items-center text-center">
            <img src={profile.avatar} alt={profile.name} data-avatar="phone" className="w-24 h-24 rounded-full object-cover shadow-lg ring-4 ring-[#34C759]/30" draggable={false} />
            <h1 className="mt-3 text-[22px] font-semibold">{profile.name}</h1>
            <div className={`text-[12.5px] ${p.muted}`}>{profile.headline} · Chennai, {persona.timezone.label}</div>
            <div data-availability className={`mt-3 inline-flex items-center gap-2 rounded-full bg-[#34C759]/15 px-3 py-1 text-[11.5px] font-medium ${p.dark ? "text-[#5fe08a]" : "text-[#1f9d47]"}`}>
              <span className="relative flex w-2 h-2">
                <span className="absolute inset-0 rounded-full bg-[#34C759] opacity-60 motion-safe:animate-ping" />
                <span className="relative w-2 h-2 rounded-full bg-[#34C759]" />
              </span>
              {persona.availability}
            </div>
            <div className={`mt-2 flex flex-wrap justify-center items-center gap-3 text-[11.5px] ${p.muted}`}>
              <span className="inline-flex items-center gap-1" data-ist-clock><Clock size={12} /> {ist} IST ({persona.timezone.offset})</span>
              <span className="inline-flex items-center gap-1"><MapPin size={12} /> {profile.location}</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-3 sm:grid-cols-5 gap-2">
            <button type="button" data-call-action="copy-email" onClick={() => copy("email", profile.email)} className={`${action} ${p.card} ${p.hover}`}>
              <span className={`${round} bg-[#8E8E93]`}>{copied === "email" ? <Check size={18} /> : <Copy size={18} />}</span>
              {copied === "email" ? "Copied" : "Copy Email"}
            </button>
            <a data-call-action="mail" href={mailto(subject, greeting)} className={`${action} ${p.card} ${p.hover}`}>
              <span className={`${round} bg-[#0A84FF]`}><Mail size={18} /></span>
              Mail Draft
            </a>
            <Out data-call-action="linkedin" href={profile.linkedin} className={`${action} ${p.card} ${p.hover}`}>
              <span className={`${round} bg-[#0A66C2]`}><Linkedin size={18} /></span>
              LinkedIn DM
            </Out>
            <Out data-call-action="github" href={profile.github} className={`${action} ${p.card} ${p.hover}`}>
              <span className={`${round} bg-[#24292f]`}><Github size={18} /></span>
              @{profile.handle}
            </Out>
            <a data-call-action="schedule" href={mailto(`Schedule a chat: ${topic}`, `${greeting}Times that work for me (with time zone):\n- \n- \n`)} className={`${action} ${p.card} ${p.hover}`}>
              <span className={`${round} bg-[#34C759]`}><CalendarClock size={18} /></span>
              Schedule / Ping
            </a>
          </div>

          <section className="mt-6">
            <h2 className={`text-[10.5px] font-semibold uppercase tracking-wide mb-2 ${p.muted}`}>What shall we talk about?</h2>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Conversation topic">
              {callTopics.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={t === topic}
                  data-call-topic={t}
                  onClick={() => setTopic(t)}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition ${
                    t === topic ? "bg-[#34C759] border-[#34C759] text-white" : p.chip
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <p className={`mt-2 text-[11.5px] ${p.muted}`}>Mail Draft and Schedule / Ping open your mail app with “{topic}” in the subject.</p>
          </section>

          <section className={`mt-6 rounded-2xl border p-4 ${p.card}`}>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold">Prefer to chat here first?</div>
                <div className={`text-[11.5px] ${p.muted}`}>Messages answers questions about my work, on this page.</div>
              </div>
              <button type="button" onClick={() => openTarget("messages:me")} className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#0A84FF] text-white px-3 py-1.5 text-[12px] font-medium">
                <MessageCircle size={13} /> Open Messages
              </button>
            </div>
          </section>
        </div>
      </div>
    </Shell>
  );
}
