import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useAppStore } from "../store/Appstore";
import { Search, Send, Pin, ExternalLink, Linkedin, MessageSquareQuote } from "lucide-react";

import TrafficLights from "../components/TrafficLights";
import { profile } from "../data/portfolio";
import { selfChat, threads, initials } from "../data/recommendations";
import { reply } from "../data/chat";
import { openTarget, onNavigate, prefersReducedMotion } from "../components/portfolioNav";

// Thread avatar discs: a fixed palette, picked by position so it never changes between visits.
const DISC = [
  "from-sky-400 to-blue-600",
  "from-emerald-400 to-teal-600",
  "from-fuchsia-400 to-purple-600",
  "from-amber-400 to-orange-600",
  "from-rose-400 to-red-600",
  "from-indigo-400 to-violet-600",
  "from-cyan-400 to-sky-600",
];

const intro = () => ({
  id: 0,
  from: "them",
  text: reply("hello").text,
  actions: [],
});

function Avatar({ id, name, index, size = 40 }) {
  const style = { width: size, height: size };
  if (id === "me") {
    return (
      <img
        src={profile.avatar}
        alt={profile.name}
        data-avatar="messages"
        style={style}
        className="rounded-full object-cover shrink-0 shadow-sm"
        draggable={false}
      />
    );
  }
  return (
    <div
      style={{ ...style, fontSize: size * 0.36 }}
      className={`rounded-full shrink-0 flex items-center justify-center font-semibold text-white bg-linear-to-br ${DISC[index % DISC.length]} shadow-sm`}
      aria-hidden="true"
    >
      {id === "dodi" ? "d" : initials(name)}
    </div>
  );
}

function Badge({ thread, isDarkMode }) {
  const linkedin = thread.kind === "linkedin";
  return (
    <div
      data-badge={thread.kind}
      className={`inline-flex items-center gap-1.5 max-w-full rounded-full px-2.5 py-1 text-[10.5px] font-medium border ${
        linkedin
          ? isDarkMode
            ? "bg-[#0A66C2]/20 border-[#0A66C2]/40 text-[#8cc4ff]"
            : "bg-[#0A66C2]/10 border-[#0A66C2]/25 text-[#0A66C2]"
          : isDarkMode
            ? "bg-white/[0.06] border-white/10 text-gray-300"
            : "bg-black/[0.04] border-black/10 text-gray-600"
      }`}
    >
      {linkedin ? <Linkedin size={11} className="shrink-0" /> : <MessageSquareQuote size={11} className="shrink-0" />}
      <span className="truncate">{thread.badge}</span>
    </div>
  );
}

function ActionChip({ action, onRun, isDarkMode }) {
  const cls = `inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
    isDarkMode
      ? "border-[#0A84FF]/40 text-[#64b0ff] hover:bg-[#0A84FF]/15"
      : "border-[#007AFF]/30 text-[#007AFF] hover:bg-[#007AFF]/10"
  }`;
  if (action.href) {
    return (
      <a href={action.href} target="_blank" rel="noopener noreferrer" className={cls} data-action="link">
        {action.label}
        <ExternalLink size={10} />
      </a>
    );
  }
  return (
    <button type="button" onClick={() => onRun(action)} className={cls} data-action={action.open.split(":")[0]}>
      {action.label}
    </button>
  );
}

function Bubble({ from, children, isDarkMode }) {
  const me = from === "me";
  return (
    <div
      data-bubble={from}
      className={`max-w-[78%] px-3.5 py-2 rounded-2xl text-[12.5px] leading-relaxed whitespace-pre-line select-text ${
        me
          ? "self-end bg-[#007AFF] text-white rounded-br-[5px]"
          : isDarkMode
            ? "self-start bg-[#3A3A3C] text-white rounded-bl-[5px]"
            : "self-start bg-[#E9E9EB] text-black rounded-bl-[5px]"
      }`}
    >
      {children}
    </div>
  );
}

// Replay timing: dots for 450–700 ms, longer for longer lines, then a 250 ms beat.
const BEAT_MS = 250;
const typingMs = (line) => 450 + Math.min(250, Math.round(line.length * 1.5));

/** The lines a conversation replays. The pinned self-chat replays its greeting only on a fresh
 * conversation, never the visitor's own history. */
function linesFor(id, log) {
  const t = threads.find((x) => x.id === id);
  if (t) return t.messages;
  return log.length === 1 ? log[0].text : [];
}
const canReplay = (id, log) => linesFor(id, log).length > 0 && !prefersReducedMotion();

function TypingDots({ isDarkMode, who }) {
  return (
    <div
      data-typing
      role="status"
      aria-label={`${who} is typing`}
      className={`self-start flex items-center gap-1 px-3.5 py-3 rounded-2xl rounded-bl-[5px] ${isDarkMode ? "bg-[#3A3A3C]" : "bg-[#E9E9EB]"}`}
    >
      {[0, 1, 2].map((i) => (
        <span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
      ))}
    </div>
  );
}

export default function Messages({ windowId, initialThread }) {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const [active, setActive] = useState(() =>
    threads.some((t) => t.id === initialThread) ? initialThread : "me"
  );
  const [query, setQuery] = useState("");
  const [input, setInput] = useState("");
  const [log, setLog] = useState(() => [intro()]);
  const [typing, setTyping] = useState(false);
  const pending = useRef(null); // { timer, entry } while the typing indicator shows
  const nextId = useRef(1);
  const streamRef = useRef(null);

  const append = useCallback((entry) => setLog((l) => [...l, { id: nextId.current++, ...entry }]), []);

  const flush = useCallback(() => {
    if (!pending.current) return;
    clearTimeout(pending.current.timer);
    append(pending.current.entry);
    pending.current = null;
    setTyping(false);
  }, [append]);

  // Opening a conversation replays it as live typing: dots for 450–700 ms (longer lines type
  // longer), the bubble lands, a 250 ms beat, then the next line. Every timer of a sequence is
  // kept in one array and cleared together, so switching threads (or unmounting) never leaks
  // a timeout into the next conversation. Reduced motion shows everything at once.
  // The sequence starts from the event that opens a thread (openThread), not from an effect,
  // so the reset to "nothing shown yet" lands in the same render as the switch: no flash.
  const [revealed, setRevealed] = useState(() => (canReplay(active, log) ? 0 : Infinity));
  const [lineTyping, setLineTyping] = useState(() => canReplay(active, log));
  const timers = useRef([]);

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const schedule = useCallback((lines) => {
    const ids = [];
    const step = (i) => {
      ids.push(
        setTimeout(() => {
          setLineTyping(false);
          if (i + 1 >= lines.length) {
            setRevealed(Infinity);
            return;
          }
          setRevealed(i + 1);
          ids.push(
            setTimeout(() => {
              setLineTyping(true);
              step(i + 1);
            }, BEAT_MS)
          );
        }, typingMs(lines[i]))
      );
    };
    step(0);
    timers.current = ids;
  }, []);

  const revealAll = useCallback(() => {
    clearTimers();
    setLineTyping(false);
    setRevealed(Infinity);
  }, []);

  const openThread = (id) => {
    if (id === active) return;
    clearTimers();
    setActive(id);
    const lines = linesFor(id, log);
    if (!lines.length || prefersReducedMotion()) {
      setLineTyping(false);
      setRevealed(Infinity);
      return;
    }
    setRevealed(0);
    setLineTyping(true);
    schedule(lines);
  };

  // The window's first conversation: its state already shows the dots; this only runs the
  // timers, and clears them on unmount (or StrictMode's rehearsal unmount).
  useEffect(() => {
    if (canReplay(active, log)) schedule(linesFor(active, log));
    return clearTimers;
    // Mount only: later switches go through openThread.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = useCallback(
    (text) => {
      const q = text.trim();
      if (!q) return;
      flush();
      revealAll(); // a question asked mid-greeting lands the greeting first
      setActive("me");
      append({ from: "me", text: [q], actions: [] });
      const r = reply(q);
      const entry = { from: "them", text: r.text, actions: r.actions, topic: r.topic };
      if (prefersReducedMotion()) {
        append(entry);
        return;
      }
      setTyping(true);
      const delay = 300 + Math.min(200, q.length * 5); // 300–500 ms, deterministic
      pending.current = { entry, timer: setTimeout(() => { pending.current = null; setTyping(false); append(entry); }, delay) };
    },
    [append, flush, revealAll]
  );

  useEffect(() => () => pending.current && clearTimeout(pending.current.timer), []);

  const animating = revealed !== Infinity;

  // Navigate events (from Contacts, chat links, …) open threads the same way a click does.
  const openThreadRef = useRef(openThread);
  useEffect(() => {
    openThreadRef.current = openThread;
  });
  useEffect(
    () =>
      onNavigate("Messages", (arg) => {
        if (arg === "me" || threads.some((t) => t.id === arg)) openThreadRef.current(arg);
      }),
    []
  );

  // Keep the newest bubble in view. scrollTop, not scrollIntoView, so the host page never scrolls.
  useEffect(() => {
    const el = streamRef.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof el.scrollTo !== "function") el.scrollTop = el.scrollHeight;
    else el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [log, typing, active, revealed, lineTyping]);

  const runAction = (a) => {
    const [kind, ...rest] = a.open.split(":");
    const arg = rest.join(":");
    if (kind === "ask") send(arg);
    else if (kind === "thread") openThread(arg);
    else openTarget(a.open);
  };

  const q = query.trim().toLowerCase();
  const visibleThreads = useMemo(
    () =>
      threads
        .map((t, i) => ({ ...t, index: i }))
        .filter(
          (t) =>
            !q ||
            [t.name, t.role, t.badge, t.preview, ...t.messages].some((s) => s.toLowerCase().includes(q))
        ),
    [q]
  );
  const showSelf = !q || [selfChat.name, selfChat.preview, ...selfChat.chips].some((s) => s.toLowerCase().includes(q));

  const thread = threads.find((t) => t.id === active);
  const threadIndex = threads.indexOf(thread);

  const rowCls = (selected) =>
    `w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg transition ${
      selected ? "bg-[#007AFF] text-white" : isDarkMode ? "hover:bg-white/5" : "hover:bg-black/[0.04]"
    }`;
  const subCls = (selected) => (selected ? "text-white/85" : isDarkMode ? "text-gray-400" : "text-gray-500");

  return (
    <div
      className={`messages-container flex h-full w-full text-[13px] rounded-xl overflow-hidden ${
        isDarkMode ? "bg-[#1E1E1E] text-white" : "bg-white text-gray-800"
      }`}
    >
      {/* Sidebar */}
      <aside
        className={`w-[38%] min-w-[150px] max-w-[300px] flex flex-col shrink-0 border-r select-none ${
          isDarkMode ? "border-white/10 bg-[#1E1E1E]" : "border-[#E5E5E5] bg-[#F6F6F6]"
        }`}
      >
        <div className="window-drag-handle h-11 flex items-center px-4 shrink-0">
          <TrafficLights windowId={windowId} />
        </div>

        <div className="px-3 pb-2.5 shrink-0">
          <label
            className={`flex items-center rounded-lg px-2.5 py-1.5 border transition ${
              isDarkMode
                ? "bg-[#2A2A2A] border-white/5 text-gray-300 focus-within:border-blue-500/50"
                : "bg-[#E3E3E5] border-transparent text-gray-600 focus-within:bg-white focus-within:border-blue-500/30"
            }`}
          >
            <Search size={13} className="text-gray-400 mr-1.5 shrink-0" />
            <input
              type="search"
              placeholder="Search"
              aria-label="Search conversations"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-[12.5px] outline-none placeholder-gray-500 text-inherit"
            />
          </label>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 pb-3 notes-no-scrollbar" style={{ scrollbarWidth: "none" }} aria-label="Conversations">
          {showSelf && (
            <>
              <div className={`flex items-center gap-1 px-2 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wide ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
                <Pin size={10} /> Pinned
              </div>
              <button type="button" data-thread="me" onClick={() => openThread("me")} className={rowCls(active === "me")}>
                <Avatar id="me" name={selfChat.name} index={0} size={42} />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-[13px] truncate">{selfChat.name}</span>
                  <span className={`block text-[11px] leading-snug line-clamp-2 ${subCls(active === "me")}`}>{selfChat.preview}</span>
                </span>
              </button>
            </>
          )}

          {visibleThreads.length > 0 && (
            <div className={`px-2 pt-3 pb-1 text-[10px] font-semibold uppercase tracking-wide ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
              Recommendations
            </div>
          )}
          {visibleThreads.map((t) => {
            const sel = active === t.id;
            return (
              <button key={t.id} type="button" data-thread={t.id} onClick={() => openThread(t.id)} className={rowCls(sel)}>
                <Avatar id={t.id} name={t.name} index={t.index} />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-[12.5px] truncate">{t.name}</span>
                  <span className={`block text-[10.5px] truncate ${subCls(sel)}`}>{t.role}</span>
                  <span className={`block text-[11px] leading-snug line-clamp-2 mt-0.5 ${subCls(sel)}`}>{t.preview}</span>
                </span>
              </button>
            );
          })}

          {!showSelf && visibleThreads.length === 0 && (
            <p className="px-3 py-6 text-center text-[11.5px] text-gray-400">No conversations match “{query}”.</p>
          )}
        </nav>
      </aside>

      {/* Conversation */}
      <main className="flex-1 flex flex-col min-w-0" data-conversation={active}>
        <header
          className={`window-drag-handle shrink-0 flex flex-col items-center justify-center gap-1 px-4 py-2.5 border-b select-none text-center ${
            isDarkMode ? "border-white/10 bg-[#1E1E1E]" : "border-[#E5E5E5] bg-white"
          }`}
        >
          <Avatar id={active} name={thread ? thread.name : selfChat.name} index={Math.max(0, threadIndex)} size={34} />
          <div className="font-semibold text-[12.5px] leading-tight">{thread ? thread.name : selfChat.name}</div>
          {thread ? (
            <div className="flex flex-col items-center gap-1 max-w-full" data-thread-header>
              <Badge thread={thread} isDarkMode={isDarkMode} />
              <div className={`text-[10.5px] max-w-full truncate ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                {thread.badge.split(" · ")[0]} · {thread.role}
              </div>
            </div>
          ) : (
            <div className={`text-[10.5px] ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
              {profile.headline} · Ask me anything (answers are scripted on this page, nothing is sent anywhere)
            </div>
          )}
        </header>

        <div
          ref={streamRef}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 flex flex-col gap-1.5 notes-no-scrollbar"
          style={{ scrollbarWidth: "none" }}
          aria-live="polite"
          aria-busy={animating}
          data-sequence={animating ? "typing" : "complete"}
          onClick={animating ? revealAll : undefined}
        >
          {thread ? (
            <>
              {thread.messages.slice(0, revealed).map((m, i) => (
                <Bubble key={i} from="them" isDarkMode={isDarkMode}>{m}</Bubble>
              ))}
              {lineTyping && <TypingDots isDarkMode={isDarkMode} who={thread.name} />}
              {thread.actions && !animating && (
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {thread.actions.map((a) => (
                    <ActionChip key={a.label} action={a} onRun={runAction} isDarkMode={isDarkMode} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <>
              {log.map((entry) => (
                <div key={entry.id} className="flex flex-col gap-1.5 mb-1.5" data-entry={entry.from} data-topic={entry.topic}>
                  {(entry.id === 0 ? entry.text.slice(0, revealed) : entry.text).map((t, i) => (
                    <Bubble key={i} from={entry.from} isDarkMode={isDarkMode}>{t}</Bubble>
                  ))}
                  {entry.actions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 max-w-[85%]">
                      {entry.actions.map((a) => (
                        <ActionChip key={a.label} action={a} onRun={runAction} isDarkMode={isDarkMode} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {(typing || lineTyping) && <TypingDots isDarkMode={isDarkMode} who={selfChat.name} />}
            </>
          )}
        </div>

        {animating && (
          <div className="shrink-0 flex justify-center -mt-9 mb-1.5 relative z-10 pointer-events-none">
            <button
              type="button"
              data-skip-typing
              onClick={revealAll}
              className={`pointer-events-auto rounded-full px-3 py-1 text-[11px] font-medium shadow-md border backdrop-blur ${
                isDarkMode ? "bg-[#2C2C2E]/90 border-white/10 text-gray-200" : "bg-white/90 border-black/10 text-gray-700"
              }`}
            >
              Skip animation
            </button>
          </div>
        )}

        {thread ? (
          <div className={`shrink-0 px-4 py-2.5 border-t text-center text-[11px] ${isDarkMode ? "border-white/10 text-gray-500" : "border-[#E5E5E5] text-gray-400"}`}>
            {thread.kind === "linkedin" ? "Shown word for word from LinkedIn." : "A note shared with Sivanesh."}{" "}
            <button type="button" onClick={() => openThread("me")} className="text-[#007AFF] hover:underline">
              Ask Sivanesh
            </button>
          </div>
        ) : (
          <div className={`shrink-0 border-t ${isDarkMode ? "border-white/10" : "border-[#E5E5E5]"}`}>
            <div className="flex gap-1.5 overflow-x-auto px-3 pt-2.5 notes-no-scrollbar" style={{ scrollbarWidth: "none" }}>
              {selfChat.chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  data-chip={c}
                  onClick={() => send(c)}
                  className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium border transition ${
                    isDarkMode
                      ? "bg-white/[0.04] border-white/10 text-gray-200 hover:bg-white/10"
                      : "bg-black/[0.03] border-black/10 text-gray-700 hover:bg-black/[0.07]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
                setInput("");
              }}
              className="flex items-center gap-2 px-3 py-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about my work…"
                aria-label="Message"
                data-chat-input
                className={`flex-1 min-w-0 rounded-full border px-3.5 py-1.5 text-[12.5px] outline-none transition ${
                  isDarkMode
                    ? "bg-[#1E1E1E] border-white/15 focus:border-blue-500"
                    : "bg-[#FCFCFC] border-[#DCDCDC] focus:border-blue-400 focus:bg-white"
                }`}
              />
              <button
                type="submit"
                aria-label="Send"
                disabled={!input.trim()}
                className="p-2 rounded-full bg-[#007AFF] hover:bg-blue-600 text-white transition shadow-sm disabled:opacity-40"
              >
                <Send size={13} />
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
