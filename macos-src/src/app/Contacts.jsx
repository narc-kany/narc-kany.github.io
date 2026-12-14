// Contacts: Sivanesh's own card (with a downloadable vCard) and the people whose words are in
// Messages. Other people get a name, a role and a link to their note: no phone numbers or
// emails are published for anyone but Sivanesh.
import { useMemo, useState } from "react";
import { Search, Mail, Linkedin, Github, BookOpen, MapPin, Download, MessageSquareQuote, Copy, Check } from "lucide-react";
import { Shell, usePalette, useCopy, Out } from "../components/appKit";
import { profile, contactPeople } from "../data/portfolio";
import { initials } from "../data/recommendations";
import { openTarget } from "../components/portfolioNav";

const ME = { id: "me", name: profile.name, role: `${profile.headline} · EXL Service`, relation: "My card" };
const PEOPLE = [ME, ...contactPeople];
const DISC = ["from-sky-400 to-blue-600", "from-emerald-400 to-teal-600", "from-amber-400 to-orange-600", "from-rose-400 to-red-600", "from-indigo-400 to-violet-600"];

export function vcard() {
  const esc = (s) => String(s).replace(/([,;\\])/g, "\\$1");
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${esc(profile.name)}`,
    `N:${esc(profile.name.split(" ").slice(1).join(" ") || "")};${esc(profile.name.split(" ")[0])};;;`,
    `TITLE:${esc(profile.headline)}`,
    "ORG:EXL Service",
    `EMAIL;TYPE=INTERNET:${profile.email}`,
    `ADR;TYPE=HOME:;;;Chennai;Tamil Nadu;;India`,
    `URL;TYPE=GitHub:${profile.github}`,
    `URL;TYPE=LinkedIn:${profile.linkedin}`,
    `URL;TYPE=Medium:${profile.medium}`,
    "END:VCARD",
  ].join("\r\n");
}

function downloadVcard() {
  const url = URL.createObjectURL(new Blob([vcard()], { type: "text/vcard" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "Sivanesh S.vcf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Avatar({ person, index, size }) {
  if (person.id === "me") {
    return <img src={profile.avatar} alt={profile.name} data-avatar="contacts" style={{ width: size, height: size }} className="rounded-full object-cover shrink-0" draggable={false} />;
  }
  return (
    <div style={{ width: size, height: size, fontSize: size * 0.38 }} className={`rounded-full shrink-0 flex items-center justify-center font-semibold text-white bg-linear-to-br ${DISC[index % DISC.length]}`} aria-hidden="true">
      {initials(person.name)}
    </div>
  );
}

function Row({ icon, label, children }) {
  const p = usePalette();
  const Glyph = icon;
  return (
    <div className={`flex items-start gap-3 py-2.5 border-b ${p.line}`}>
      <span className={`w-16 shrink-0 text-right text-[11.5px] ${p.muted}`}>{label}</span>
      <Glyph size={14} className="mt-0.5 shrink-0 text-[#0A84FF]" />
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

export default function ContactsApp({ windowId }) {
  const p = usePalette();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState("me");
  const [copied, copy] = useCopy();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return PEOPLE.map((x, i) => ({ ...x, index: i })).filter((x) => !s || `${x.name} ${x.role} ${x.relation}`.toLowerCase().includes(s));
  }, [q]);
  const person = PEOPLE.find((x) => x.id === sel);
  const index = PEOPLE.indexOf(person);

  return (
    <Shell windowId={windowId} title="Contacts" data-contacts>
      <aside className={`w-[34%] min-w-[180px] max-w-[260px] shrink-0 border-r flex flex-col ${p.side}`}>
        <label className={`m-2.5 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 ${p.dark ? "bg-white/[0.06]" : "bg-black/[0.05]"}`}>
          <Search size={13} className={p.muted} />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search contacts" className="w-full bg-transparent outline-none text-[12.5px]" />
        </label>
        <nav className="flex-1 overflow-y-auto px-1.5 pb-2" aria-label="Contacts">
          {list.map((x) => (
            <button
              key={x.id}
              type="button"
              data-contact-person={x.id}
              onClick={() => setSel(x.id)}
              className={`w-full flex items-center gap-2.5 rounded-lg px-2 py-2 text-left transition ${x.id === sel ? "bg-[#0A84FF] text-white" : p.hover}`}
            >
              <Avatar person={x} index={x.index} size={30} />
              <span className="min-w-0">
                <span className="block font-medium truncate">{x.name}</span>
                <span className={`block text-[11px] truncate ${x.id === sel ? "text-white/80" : p.muted}`}>{x.id === "me" ? "My card" : x.role}</span>
              </span>
            </button>
          ))}
          {list.length === 0 && <p className={`px-3 py-6 text-center text-[12px] ${p.muted}`}>No contacts match “{q}”.</p>}
        </nav>
      </aside>

      <main className="flex-1 min-w-0 overflow-y-auto px-6 py-6" data-contact-card={person.id}>
        <div className="flex flex-col items-center text-center">
          <Avatar person={person} index={index} size={84} />
          <h1 className="mt-3 text-[20px] font-semibold">{person.name}</h1>
          <div className={p.muted}>{person.role}</div>
        </div>

        <div className="max-w-[460px] mx-auto mt-5">
          {person.id === "me" ? (
            <>
              <Row icon={Mail} label="email">
                <span className="inline-flex items-center gap-2">
                  <a href={`mailto:${profile.email}`} className="text-[#0A84FF] hover:underline">{profile.email}</a>
                  <button type="button" data-contact-copy onClick={() => copy("email", profile.email)} aria-label="Copy email" className={p.muted}>
                    {copied === "email" ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </span>
              </Row>
              <Row icon={MapPin} label="home">{profile.location}</Row>
              <Row icon={Github} label="GitHub"><Out href={profile.github} className="text-[#0A84FF] hover:underline">@{profile.handle}</Out></Row>
              <Row icon={Linkedin} label="LinkedIn"><Out href={profile.linkedin} className="text-[#0A84FF] hover:underline">linkedin.com/in/sivaneshs</Out></Row>
              <Row icon={BookOpen} label="Medium"><Out href={profile.medium} className="text-[#0A84FF] hover:underline">{profile.mediumHandle}</Out></Row>
              <button type="button" data-vcard onClick={downloadVcard} className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0A84FF] text-white px-4 py-2 font-medium">
                <Download size={14} /> Download vCard
              </button>
            </>
          ) : (
            <>
              <Row icon={MessageSquareQuote} label="note">{person.relation}</Row>
              <button
                type="button"
                data-contact-thread={person.id}
                onClick={() => openTarget(`thread:${person.id}`)}
                className="mt-5 w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#0A84FF] text-white px-4 py-2 font-medium"
              >
                <MessageSquareQuote size={14} /> Read what {person.name.split(" ")[0]} said
              </button>
              <p className={`mt-3 text-center text-[11.5px] ${p.muted}`}>Contact details for other people are not published here.</p>
            </>
          )}
        </div>
      </main>
    </Shell>
  );
}
