import { useState, useRef, useEffect, useCallback } from "react";
import { useAppStore } from "../store/Appstore";

import TrafficLights from "../components/TrafficLights";
import {
  profile,
  experience,
  education,
  skills,
  projects,
  apps,
  openExternal,
  resolveUrl,
  findItem,
} from "../data/portfolio";
import { openTarget } from "../components/portfolioNav";
import { exitToPortfolio } from "../exit";

const USER = "sivanesh";
const HOST = "macbook-pro";
const BOOTED = Date.now(); // the simulator page's "boot", for uptime

// Neutral emblem: a nested diamond. Never a brand logo.
const ART = [
  "        /\\        ",
  "       /  \\       ",
  "      / /\\ \\      ",
  "     / /  \\ \\     ",
  "    / / /\\ \\ \\    ",
  "   < < <  > > >   ",
  "    \\ \\ \\/ / /    ",
  "     \\ \\  / /     ",
  "      \\ \\/ /      ",
  "       \\  /       ",
  "        \\/        ",
];
const PALETTE = ["#1d1f21", "#cc6666", "#b5bd68", "#f0c674", "#81a2be", "#b294bb", "#8abeb7", "#e8e8e8"];

// ---- virtual file system -------------------------------------------------------------
const md = (title, lines) => [`# ${title}`, "", ...lines].join("\n");
const FILES = {
  "about.md": () => md(profile.name, [`${profile.headline} · ${profile.company}`, profile.location, "", profile.experienceSummary]),
  "experience.md": () =>
    md("Experience", experience.flatMap((j) => [`## ${j.role} · ${j.company} (${j.period})`, ...j.bullets.map((b) => `- ${b}`), ""])),
  "education.md": () =>
    md("Education", education.flatMap((e) => [`## ${e.school} · ${e.degree}, ${e.field} (${e.period})`, ...e.bullets.map((b) => `- ${b}`), ""])),
  "skills.md": () => md("Skills & Tools", skills.map((s) => `- ${s.group}: ${s.items.join(", ")}`)),
  "contact.md": () =>
    md("Contact", [`Location  ${profile.location}`, `Email     ${profile.email}`, `LinkedIn  ${profile.linkedin}`, `GitHub    ${profile.github}`, `Medium    ${profile.medium}`]),
  "resume.pdf": null, // binary: `open resume`
};
const DIRS = {
  "~": [...Object.keys(FILES), "projects/", "apps/"],
  "~/projects": projects.map((p) => `${p.id}.md`),
  "~/apps": apps.map((a) => `${a.id}.app`),
};
const projectFile = (name) => projects.find((p) => `${p.id}.md` === name);

function resolveDir(cwd, arg) {
  if (!arg || arg === "~" || arg === "/") return "~";
  const clean = arg.replace(/\/+$/, "");
  if (clean === "..") return "~";
  if (clean === ".") return cwd;
  const full = clean.startsWith("~/") ? clean : cwd === "~" ? `~/${clean}` : `${cwd}/${clean}`;
  return DIRS[full] ? full : null;
}

const COMMANDS = [
  ["help", "list commands"],
  ["neofetch", "system summary"],
  ["whoami", "who is this"],
  ["about", "short bio"],
  ["experience", "work history"],
  ["skills", "stack and tools"],
  ["projects", "flagship builds"],
  ["apps", "live in-browser tools"],
  ["contact", "ways to reach me"],
  ["ls [dir]", "list files"],
  ["cd <dir>", "change directory"],
  ["cat <file>", "print a file"],
  ["open <name>", "project, app, notes, blogs, messages, finder, safari, resume"],
  ["theme [dark|light]", "switch appearance"],
  ["clear", "clear the screen"],
  ["exit", "back to the portfolio"],
];
const OPEN_TARGETS = ["notes", "blogs", "messages", "finder", "safari", "terminal", "resume", "github", "linkedin", "medium", ...projects.map((p) => p.id), ...apps.map((a) => a.id)];

function uptime() {
  const s = Math.floor((Date.now() - BOOTED) / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return [h && `${h} hour${h > 1 ? "s" : ""}`, `${m} min${m === 1 ? "" : "s"}`, `${s % 60} secs`].filter(Boolean).join(", ");
}

function lastLogin() {
  const d = new Date(Date.now() - 1000 * 60 * 7);
  const p = (n) => String(n).padStart(2, "0");
  const day = d.toLocaleDateString("en-US", { weekday: "short" });
  const mon = d.toLocaleDateString("en-US", { month: "short" });
  return `Last login: ${day} ${mon} ${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())} on ttys000`;
}

// ---- output blocks ------------------------------------------------------------------
function Neofetch({ isDarkMode }) {
  const fields = [
    ["Role", profile.headline],
    ["Company", profile.company],
    ["Experience", `${profile.experienceYears} years`],
    ["Projects", `${projects.length} flagship · ${apps.length} live apps`],
    ["Stack", "Python · LangGraph · MCP · PyTorch · PostgreSQL · AWS/GCP"],
    ["Location", profile.location],
    ["Uptime", uptime()],
    ["Shell", "zsh 5.9"],
    ["Theme", isDarkMode ? "Dark" : "Light"],
    ["Resolution", `${window.innerWidth}x${window.innerHeight}`],
  ];
  const accent = "text-[#c792ea]";
  return (
    <div data-neofetch className="flex flex-wrap gap-x-6 gap-y-2 my-1">
      <pre className={`${accent} leading-[1.25] m-0`} aria-hidden="true">{ART.join("\n")}</pre>
      <div className="min-w-0">
        <div>
          <span className={`${accent} font-bold`}>{USER}</span>@<span className={`${accent} font-bold`}>{HOST}</span>
        </div>
        <div className="opacity-50">{"-".repeat(USER.length + HOST.length + 1)}</div>
        {fields.map(([k, v]) => (
          <div key={k} data-field={k}>
            <span className={`${accent} font-bold`}>{k}</span>: <span data-value>{v}</span>
          </div>
        ))}
        <div className="flex mt-2" data-palette>
          {PALETTE.map((c) => (
            <span key={c} style={{ background: c }} className="inline-block w-5 h-3.5" />
          ))}
        </div>
      </div>
    </div>
  );
}

const Dim = ({ children }) => <span className="opacity-60">{children}</span>;
const Hi = ({ children }) => <span className="text-[#82aaff] font-semibold">{children}</span>;

function Listing({ rows }) {
  return (
    <div className="grid grid-cols-[max-content_1fr] gap-x-4">
      {rows.map(([a, b]) => (
        <div key={a} className="contents">
          <Hi>{a}</Hi>
          <span>{b}</span>
        </div>
      ))}
    </div>
  );
}

const Prompt = ({ dir }) => (
  <span>
    <span className="text-[#c3e88d]">{USER}@{HOST}</span> <span className="text-[#82aaff]">{dir}</span> %
  </span>
);

// ---- the app --------------------------------------------------------------------------
export default function Terminal({ windowId }) {
  const isDarkMode = useAppStore((s) => s.isDarkMode);
  const toggleDarkMode = useAppStore((s) => s.toggleDarkMode);
  const [lines, setLines] = useState([]);
  const [cwd, setCwd] = useState("~");
  const [input, setInput] = useState("");
  const history = useRef([]);
  const histIdx = useRef(-1);
  const nextId = useRef(0);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);
  const booted = useRef(false);

  const print = useCallback((node) => setLines((l) => [...l, { id: nextId.current++, node }]), []);

  const run = useCallback(
    (raw) => {
      const text = raw.trim();
      const [cmd, ...args] = text.split(/\s+/);
      const arg = args.join(" ");
      const err = (msg) => print(<span className="text-[#ff5370]">{msg}</span>);

      switch ((cmd || "").toLowerCase()) {
        case "":
          return;
        case "help":
          return print(
            <div data-help>
              <div className="mb-1">Commands:</div>
              <Listing rows={COMMANDS} />
              <div className="mt-1"><Dim>Tab completes, ↑/↓ walks history.</Dim></div>
            </div>
          );
        case "neofetch":
          return print(<Neofetch isDarkMode={useAppStore.getState().isDarkMode} />);
        case "whoami":
          return print(`${profile.name} (@${profile.handle}): ${profile.headline} at ${profile.company}`);
        case "about":
          return print(profile.experienceSummary);
        case "experience":
          return print(<Listing rows={experience.map((j) => [j.company, `${j.role} · ${j.period}`])} />);
        case "education":
          return print(<Listing rows={education.map((e) => [e.school, `${e.degree}, ${e.field} · ${e.period}`])} />);
        case "skills":
          return print(<Listing rows={skills.map((s) => [s.group, s.items.join(", ")])} />);
        case "projects":
          return print(
            <div data-projects>
              <Listing rows={projects.map((p) => [p.id, `${p.title} (${p.subtitle}): ${p.tags.join(", ")}`])} />
              <div className="mt-1"><Dim>open &lt;name&gt; to view a repo</Dim></div>
            </div>
          );
        case "apps":
          return print(
            <div>
              <Listing rows={apps.map((a) => [a.id, a.summary])} />
              <div className="mt-1"><Dim>open &lt;name&gt; to run one</Dim></div>
            </div>
          );
        case "contact":
          return print(
            <Listing
              rows={[
                ["location", profile.location],
                ["email", profile.email],
                ["linkedin", profile.linkedin],
                ["github", profile.github],
                ["medium", profile.medium],
              ]}
            />
          );
        case "pwd":
          return print(cwd.replace("~", `/Users/${USER}`));
        case "date":
          return print(new Date().toString());
        case "echo":
          return print(arg);
        case "ls": {
          const dir = resolveDir(cwd, arg);
          if (!dir) return err(`ls: ${arg}: No such file or directory`);
          return print(
            <div className="flex flex-wrap gap-x-5" data-ls>
              {DIRS[dir].map((n) => (
                <span key={n} className={n.endsWith("/") ? "text-[#82aaff] font-semibold" : n.endsWith(".app") ? "text-[#c3e88d]" : ""}>
                  {n}
                </span>
              ))}
            </div>
          );
        }
        case "cd": {
          const dir = resolveDir(cwd, arg);
          if (!dir) return err(`cd: no such file or directory: ${arg}`);
          return setCwd(dir);
        }
        case "cat": {
          if (!arg) return err("usage: cat <file>");
          const name = arg.replace(/^~\//, "").replace(/^(projects|apps)\//, "");
          const inProjects = cwd === "~/projects" || arg.includes("projects/");
          const p = inProjects ? projectFile(name) : null;
          if (p) return print(<pre className="whitespace-pre-wrap m-0">{md(p.title, [p.summary, "", `tags: ${p.tags.join(", ")}`, `repo: ${p.repo}`])}</pre>);
          if (cwd === "~" && name in FILES) {
            if (!FILES[name]) return err(`cat: ${name}: binary file. Try: open resume`);
            return print(<pre className="whitespace-pre-wrap m-0">{FILES[name]()}</pre>);
          }
          if (name.endsWith(".app")) return err(`cat: ${name}: is an application. Try: open ${name.replace(".app", "")}`);
          return err(`cat: ${arg}: No such file or directory`);
        }
        case "open": {
          if (!arg) return err("usage: open <project|app|notes|blogs|messages|finder|safari|resume>");
          const t = arg.toLowerCase().replace(/\.(app|md)$/, "");
          const links = { resume: profile.resume, github: profile.github, linkedin: profile.linkedin, medium: profile.medium };
          if (links[t]) {
            openExternal(links[t]);
            return print(<Dim>Opening {t} in a new tab…</Dim>);
          }
          if (["notes", "blogs", "messages", "finder", "safari", "terminal"].includes(t)) {
            openTarget(t);
            return print(<Dim>Opening {t[0].toUpperCase() + t.slice(1)}…</Dim>);
          }
          const hit = findItem(t);
          if (hit?.kind === "project") {
            openExternal(hit.item.repo);
            return print(<Dim>Opening {hit.item.title} on GitHub…</Dim>);
          }
          if (hit?.kind === "app") {
            openTarget(`safari:${resolveUrl(hit.item.url)}`);
            return print(<Dim>Opening {hit.item.title} in Safari…</Dim>);
          }
          return err(`open: no project, app or place called "${arg}". Try: projects, apps`);
        }
        case "theme": {
          const want = args[0]?.toLowerCase();
          const dark = useAppStore.getState().isDarkMode;
          if (want && want !== "dark" && want !== "light") return err("usage: theme [dark|light]");
          if (!want || (want === "dark") !== dark) toggleDarkMode();
          return print(<Dim>Theme: {useAppStore.getState().isDarkMode ? "Dark" : "Light"}</Dim>);
        }
        case "clear":
          return setLines([]);
        case "exit":
          print(<Dim>logout</Dim>);
          return exitToPortfolio();
        case "sudo":
          return err("Nice try. This shell runs entirely in your browser.");
        default:
          return err(`zsh: command not found: ${cmd}. Type help to see what you can do.`);
      }
    },
    [cwd, print, toggleDarkMode]
  );

  // First open: login banner, then neofetch.
  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    print(<Dim>{lastLogin()}</Dim>);
    print(
      <span>
        Type <Hi>help</Hi> to see what you can do.
      </span>
    );
    print(
      <span>
        <Prompt dir="~" /> neofetch
      </span>
    );
    print(<Neofetch isDarkMode={useAppStore.getState().isDarkMode} />);
  }, [print]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const complete = () => {
    const parts = input.split(/\s+/);
    if (parts.length <= 1) {
      const names = COMMANDS.map(([c]) => c.split(" ")[0]);
      const hits = names.filter((n) => n.startsWith(parts[0].toLowerCase()));
      if (hits.length === 1) setInput(`${hits[0]} `);
      else if (hits.length > 1) print(<Dim>{hits.join("  ")}</Dim>);
      return;
    }
    const cmd = parts[0].toLowerCase();
    const partial = parts.slice(1).join(" ");
    const pool =
      cmd === "open" ? OPEN_TARGETS : cmd === "cd" ? DIRS[cwd].filter((n) => n.endsWith("/")) : DIRS[cwd] || [];
    const hits = pool.filter((n) => n.toLowerCase().startsWith(partial.toLowerCase()));
    if (hits.length === 1) setInput(`${parts[0]} ${hits[0]}`);
    else if (hits.length > 1) print(<Dim>{hits.join("  ")}</Dim>);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const text = input;
      print(
        <span data-cmd>
          <Prompt dir={cwd} /> {text}
        </span>
      );
      if (text.trim()) history.current.push(text);
      histIdx.current = history.current.length;
      setInput("");
      run(text);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!history.current.length) return;
      histIdx.current = Math.max(0, histIdx.current - 1);
      setInput(history.current[histIdx.current]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      histIdx.current = Math.min(history.current.length, histIdx.current + 1);
      setInput(history.current[histIdx.current] ?? "");
    } else if (e.key === "Tab") {
      e.preventDefault();
      complete();
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div
      className={`flex flex-col h-full w-full rounded-xl overflow-hidden font-mono text-[12px] ${
        isDarkMode ? "bg-[#1C1C1E] text-[#e4e4e4]" : "bg-[#FBFBFB] text-[#24292e]"
      }`}
      onMouseUp={() => {
        if (!window.getSelection()?.toString()) inputRef.current?.focus({ preventScroll: true });
      }}
    >
      <div
        className={`window-drag-handle h-9 shrink-0 relative flex items-center px-3.5 select-none border-b ${
          isDarkMode ? "bg-[#2A2A2C] border-black/40" : "bg-[#ECECEC] border-black/10"
        }`}
      >
        <TrafficLights windowId={windowId} />
        <div className="absolute left-1/2 -translate-x-1/2 text-[11.5px] font-sans font-medium opacity-70 pointer-events-none whitespace-nowrap">
          {USER} — -zsh
        </div>
      </div>

      <div ref={scrollRef} data-terminal-output className="flex-1 overflow-y-auto px-3 py-2 leading-[1.5] select-text">
        {lines.map((l) => (
          <div key={l.id} className="whitespace-pre-wrap break-words">
            {l.node}
          </div>
        ))}
        <label className="flex items-baseline gap-1.5">
          <span className="shrink-0">
            <Prompt dir={cwd} />
          </span>
          <input
            ref={inputRef}
            data-terminal-input
            aria-label="Terminal input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoFocus
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            className="flex-1 min-w-0 bg-transparent outline-none border-none caret-[#c792ea] font-mono text-[12px] text-inherit p-0"
          />
        </label>
      </div>
    </div>
  );
}
