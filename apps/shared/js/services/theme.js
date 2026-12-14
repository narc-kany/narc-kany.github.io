(function (APPS) {
  'use strict';
  var api = APPS.module('theme', function (APPS) {
    const KEY = APPS.require('data.meta').THEME_KEY;

    /* env: { storage, root, prefersDark() }. The value is stored raw: the main site reads it too. */
    function create(env) {
      const listeners = new Set();

      function saved() {
        try {
          const v = env.storage.getItem(KEY);
          return v === 'dark' || v === 'light' ? v : null;
        } catch (e) {
          return null;
        }
      }
      function system() {
        return env.prefersDark() ? 'dark' : 'light';
      }
      function apply(theme) {
        env.root.setAttribute('data-theme', theme);
        env.root.classList.toggle('dark', theme === 'dark');
        env.root.classList.toggle('light', theme === 'light');
        listeners.forEach((fn) => fn(theme));
      }
      function get() {
        return env.root.getAttribute('data-theme') || saved() || system();
      }
      function set(theme) {
        try {
          env.storage.setItem(KEY, theme);
        } catch (e) {
          /* Not persisted; still applied for this page. */
        }
        apply(theme);
      }
      return {
        get: get,
        set: set,
        toggle() {
          set(get() === 'dark' ? 'light' : 'dark');
        },
        onChange(fn) {
          listeners.add(fn);
          return () => listeners.delete(fn);
        },
        /* Re-read after a system or cross-tab change. */
        refresh() {
          const next = saved() || system();
          if (next !== env.root.getAttribute('data-theme')) apply(next);
        },
      };
    }

    const hasDom = typeof document !== 'undefined';
    const theme = create({
      storage: {
        getItem: (k) => globalThis.localStorage.getItem(k),
        setItem: (k, v) => globalThis.localStorage.setItem(k, v),
      },
      root: hasDom ? document.documentElement : null,
      prefersDark: () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches,
    });
    theme.create = create;

    if (hasDom) {
      theme.refresh();
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme.refresh);
      addEventListener('storage', (e) => {
        if (e.key === KEY) theme.refresh();
      });
      // Back/forward cache restores the page without re-running the boot snippet.
      addEventListener('pageshow', theme.refresh);
    }
    return theme;
  });
  (APPS.services || (APPS.services = {})).theme = api;
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
