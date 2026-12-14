// Cross-app links: chat replies, terminal `open` and Finder items all go through here.
// Target strings: "notes[:id]", "finder[:path]", "safari[:url]", "messages[:thread]",
// "thread:<id>", "terminal". An app that is already open is focused and sent a
// `portfolio:navigate` event; otherwise a new window opens with the right initial props.
import { useAppStore } from "../store/Appstore";
import {
  LazyNotes,
  LazyFinder,
  LazySafari,
  LazyMessages,
  LazyTerminal,
} from "../app/lazyApps";
import { findApp } from "../app/registry.jsx";

const APPS = {
  notes: { id: "Notes", make: (arg) => <LazyNotes initialNote={arg} /> },
  finder: { id: "Finder", make: (arg) => <LazyFinder initialPath={arg || "/portfolio/projects"} /> },
  safari: { id: "Safari", make: (arg) => <LazySafari initialUrl={arg || null} /> },
  messages: { id: "Messages", make: (arg) => <LazyMessages initialThread={arg} /> },
  terminal: { id: "Terminal", make: () => <LazyTerminal /> },
};
APPS.thread = APPS.messages;

export const NAVIGATE_EVENT = "portfolio:navigate";

export function openTarget(target) {
  const [name, ...rest] = String(target).split(":");
  const arg = rest.join(":") || undefined;
  // Named routes take initial props; any other registry app (maps, mail, …) just opens.
  const reg = findApp(name);
  const app = APPS[name.toLowerCase()] || (reg?.make && { id: reg.id, make: reg.make });
  if (!app) return false;
  const { windows, restoreApp, focusApp, openApp } = useAppStore.getState();
  const win = windows.find((w) => w.appId === app.id);
  if (!win) {
    openApp(app.id, app.make(arg));
    return true;
  }
  if (win.minimized) restoreApp(win.id);
  else focusApp(win.id);
  if (arg) window.dispatchEvent(new CustomEvent(NAVIGATE_EVENT, { detail: { app: app.id, arg } }));
  return true;
}

/** Subscribe an app to navigate events addressed to it. Returns the unsubscribe. */
export function onNavigate(appId, fn) {
  const handler = (e) => {
    if (e.detail?.app === appId) fn(e.detail.arg);
  };
  window.addEventListener(NAVIGATE_EVENT, handler);
  return () => window.removeEventListener(NAVIGATE_EVENT, handler);
}

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
