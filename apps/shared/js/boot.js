/* Initialises chrome (with shortcuts and theme) and motion once the page has parsed. */
(function (APPS) {
  'use strict';
  if (typeof document === 'undefined') return;

  function boot() {
    const host = document.getElementById('app-chrome');
    if (host) APPS.require('layout.chrome').render(host);
    APPS.require('motion').init();
    document.documentElement.setAttribute('data-app-ready', '');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(globalThis.APPS);
