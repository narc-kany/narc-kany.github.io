// Mail: an inbox written by Sivanesh (a welcome note and project digests) and a compose pane
// pre-addressed to him. Nothing is sent from the page: Copy puts the draft on the clipboard,
// Open in Mail hands it to the visitor's own mail app through mailto:.
import { useState } from "react";
import { Inbox, PenSquare, Copy, Check, Send, Reply, ExternalLink, Pin } from "lucide-react";
import { Shell, usePalette, useCopy, Out } from "../components/appKit";
import { profile, mailInbox, mailPresets } from "../data/portfolio";

const mailto = (subject, body) =>
  `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export default function Mail({ windowId }) {
  const p = usePalette();
  const [box, setBox] = useState("inbox");
  const [openId, setOpenId] = useState(mailInbox[0].id);
  const [subject, setSubject] = useState(mailPresets[0]);
  const [body, setBody] = useState("Hi Sivanesh,\n\n");
  const [copied, copy] = useCopy();
  const msg = mailInbox.find((m) => m.id === openId);

  const compose = (s, b = "Hi Sivanesh,\n\n") => {
    setSubject(s);
    setBody(b);
    setBox("compose");
  };

  const navBtn = (id, Icon, label, count) => (
    <button
      type="button"
      data-mailbox={id}
      onClick={() => setBox(id)}
      className={`w-full flex items-center gap-2 rounded-md px-2.5 py-1.5 text-left transition ${box === id ? "bg-[#0A84FF] text-white" : p.hover}`}
    >
      <Icon size={14} /> <span className="flex-1">{label}</span>
      {count != null && <span className={`text-[11px] ${box === id ? "text-white/80" : p.muted}`}>{count}</span>}
    </button>
  );

  return (
    <Shell
      windowId={windowId}
      title="Mail"
      subtitle={box === "inbox" ? `Inbox · ${mailInbox.length} messages` : "New Message"}
      data-mail
      toolbar={
        <button type="button" data-compose onClick={() => compose(mailPresets[0])} aria-label="New message" title="New message" className={`p-1.5 rounded-md ${p.hover}`}>
          <PenSquare size={15} />
        </button>
      }
    >
      <aside className={`w-[170px] shrink-0 border-r p-2 space-y-0.5 hidden sm:block ${p.side}`}>
        <div className={`px-2 pt-1 pb-1.5 text-[10px] font-semibold uppercase tracking-wide ${p.muted}`}>Mailboxes</div>
        {navBtn("inbox", Inbox, "Inbox", mailInbox.length)}
        {navBtn("compose", PenSquare, "Quick Compose")}
      </aside>

      {box === "inbox" ? (
        <>
          <div className={`w-[38%] min-w-[200px] max-w-[320px] shrink-0 border-r overflow-y-auto ${p.line}`}>
            {mailInbox.map((m) => {
              const sel = m.id === openId;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-mail-item={m.id}
                  onClick={() => setOpenId(m.id)}
                  className={`w-full text-left px-3.5 py-2.5 border-b transition ${p.line} ${sel ? "bg-[#0A84FF] text-white" : p.hover}`}
                >
                  <div className="flex items-center gap-1.5">
                    {m.tag === "Pinned" && <Pin size={11} className={sel ? "text-white" : "text-[#FF9F0A]"} />}
                    <span className="font-semibold truncate flex-1">{m.from}</span>
                    <span className={`text-[10px] rounded px-1.5 py-0.5 ${sel ? "bg-white/20" : p.dark ? "bg-white/10" : "bg-black/[0.05]"}`}>{m.tag}</span>
                  </div>
                  <div className="truncate text-[12.5px] mt-0.5">{m.subject}</div>
                  <div className={`truncate text-[11.5px] ${sel ? "text-white/80" : p.muted}`}>{m.preview}</div>
                </button>
              );
            })}
          </div>
          <article className="flex-1 min-w-0 overflow-y-auto px-6 py-5" data-mail-reader={msg.id}>
            <div className="flex items-start gap-3">
              {msg.from === profile.name ? (
                <img src={profile.avatar} alt="" className="w-10 h-10 rounded-full object-cover shrink-0" draggable={false} />
              ) : (
                <div className="w-10 h-10 rounded-full shrink-0 bg-linear-to-br from-sky-400 to-blue-600 text-white flex items-center justify-center font-semibold">
                  {msg.from[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="font-semibold">{msg.from}</div>
                <div className={`text-[11.5px] ${p.muted}`}>To: you · via {profile.name}'s portfolio</div>
              </div>
              <button type="button" data-mail-reply onClick={() => compose(`Re: ${msg.subject}`)} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11.5px] ${p.chip}`}>
                <Reply size={12} /> Reply
              </button>
            </div>
            <h1 className="mt-4 text-[18px] font-semibold leading-snug">{msg.subject}</h1>
            <div className="mt-3 space-y-3 leading-relaxed text-[13px] max-w-[62ch]">
              {msg.body.map((para, i) => <p key={i}>{para}</p>)}
            </div>
            {msg.href && (
              <Out href={msg.href} className="mt-4 inline-flex items-center gap-1 text-[#0A84FF] hover:underline">
                Read more <ExternalLink size={12} />
              </Out>
            )}
            {msg.id === "welcome" && <p className={`mt-6 text-[12px] italic ${p.muted}`}>— {profile.name}</p>}
          </article>
        </>
      ) : (
        <form className="flex-1 min-w-0 flex flex-col" data-mail-compose onSubmit={(e) => e.preventDefault()}>
          <div className={`px-5 py-2.5 border-b flex items-center gap-2 ${p.line}`}>
            <span className={`w-14 ${p.muted}`}>To:</span>
            <span data-mail-to className="rounded-full bg-[#0A84FF]/15 text-[#0A84FF] px-2.5 py-0.5 font-medium">{profile.name} &lt;{profile.email}&gt;</span>
          </div>
          <label className={`px-5 py-2.5 border-b flex items-center gap-2 ${p.line}`}>
            <span className={`w-14 ${p.muted}`}>Subject:</span>
            <input data-mail-subject value={subject} onChange={(e) => setSubject(e.target.value)} className="flex-1 min-w-0 bg-transparent outline-none font-medium" />
          </label>
          <div className={`px-5 py-2.5 border-b flex flex-wrap gap-1.5 ${p.line}`}>
            {mailPresets.map((s) => (
              <button
                key={s}
                type="button"
                data-mail-preset={s}
                onClick={() => setSubject(s)}
                className={`rounded-full border px-2.5 py-1 text-[11.5px] font-medium transition ${s === subject ? "bg-[#0A84FF] border-[#0A84FF] text-white" : p.chip}`}
              >
                {s}
              </button>
            ))}
          </div>
          <textarea
            data-mail-body
            aria-label="Message"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="flex-1 min-h-[120px] px-5 py-4 bg-transparent outline-none resize-none leading-relaxed"
          />
          <div className={`px-5 py-3 border-t flex items-center justify-end gap-2 ${p.line}`}>
            <span className={`mr-auto text-[11px] ${p.muted}`}>Nothing is sent from this page.</span>
            <button type="button" data-mail-copy onClick={() => copy("draft", `To: ${profile.email}\nSubject: ${subject}\n\n${body}`)} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium ${p.chip}`}>
              {copied === "draft" ? <Check size={13} /> : <Copy size={13} />} {copied === "draft" ? "Copied" : "Copy"}
            </button>
            <a data-mail-open href={mailto(subject, body)} className="inline-flex items-center gap-1.5 rounded-full bg-[#0A84FF] text-white px-3 py-1.5 text-[12px] font-medium">
              <Send size={13} /> Open in Mail
            </a>
          </div>
        </form>
      )}
    </Shell>
  );
}
