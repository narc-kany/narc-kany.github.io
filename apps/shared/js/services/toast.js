(function (APPS) {
  'use strict';
  var api = APPS.module('toast', function () {
    const DURATION = 3200;

    /* toast('Saved', { type: 'success' | 'error' | 'info' }) */
    return function toast(message, options) {
      let region = document.getElementById('app-toasts');
      if (!region) {
        region = document.createElement('div');
        region.id = 'app-toasts';
        region.setAttribute('role', 'status');
        region.setAttribute('aria-live', 'polite');
        document.body.appendChild(region);
      }
      const el = document.createElement('div');
      el.className = 'toast toast-' + ((options && options.type) || 'info');
      el.textContent = message;
      region.appendChild(el);
      while (region.children.length > 3) region.firstElementChild.remove();
      setTimeout(() => el.remove(), DURATION);
      return el;
    };
  });
  (APPS.services || (APPS.services = {})).toast = api;
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
