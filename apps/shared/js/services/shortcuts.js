(function (APPS) {
  'use strict';
  var api = APPS.module('shortcuts', function (APPS) {
    const dom = APPS.require('dom');
    const RESERVED = ['?', '[', ']', 'shift+d'];

    function normalize(event) {
      let key = event.key === ' ' ? 'space' : String(event.key);
      const named = key.length > 1;
      const letter = /^[a-z]$/i.test(key);
      key = key.toLowerCase();
      // Punctuation such as "?" already encodes shift.
      return event.shiftKey && (letter || named) ? 'shift+' + key : key;
    }

    function create() {
      const map = new Map();
      function register(shortcut) {
        const key = shortcut.key.toLowerCase();
        if (RESERVED.indexOf(key) >= 0 && !shortcut.reserved) throw new Error('Shortcut "' + key + '" is reserved');
        const entry = { key: key, label: shortcut.label, run: shortcut.run };
        map.set(key, entry);
        return () => {
          if (map.get(key) === entry) map.delete(key);
        };
      }
      function handle(event) {
        if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return false;
        const target = event.target;
        if (dom.isTyping(target)) return false;
        const key = normalize(event);
        // Native controls own space and enter.
        const control = target && /^(BUTTON|A|INPUT|SUMMARY)$/.test(target.tagName || '');
        if (control && (key === 'space' || key === 'enter')) return false;
        // Sliders and radios use these to change value.
        if (control && target.tagName === 'INPUT' && /^(arrow|home|end|page)/.test(key)) return false;
        const entry = map.get(key);
        if (!entry) return false;
        event.preventDefault();
        entry.run(event);
        return true;
      }
      return { register: register, handle: handle, list: () => Array.from(map.values()) };
    }

    const shortcuts = create();
    shortcuts.create = create;
    if (typeof document !== 'undefined') document.addEventListener('keydown', shortcuts.handle);
    return shortcuts;
  });
  (APPS.services || (APPS.services = {})).shortcuts = api;
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
