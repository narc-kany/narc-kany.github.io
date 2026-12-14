/* Shared top bar and shortcut help dialog, rendered into #app-chrome. */
(function (APPS) {
  'use strict';
  var api = APPS.module('layout.chrome', function (APPS) {
    const dom = APPS.require('dom');
    const theme = APPS.require('theme');
    const shortcuts = APPS.require('shortcuts');
    const meta = APPS.require('data.meta');

    /* Next/previous live app, wrapping. With no current id (catalogue), start from an end. */
    function neighbor(list, id, step) {
      const live = list.filter((a) => a.status === 'live' && !a.external);
      if (!live.length) return null;
      const at = live.findIndex((a) => a.id === id);
      if (at < 0) return live[step > 0 ? 0 : live.length - 1];
      return live[(at + step + live.length) % live.length];
    }

    function render(host) {
      const h = dom.h;
      const id = document.body.getAttribute('data-app');
      const list = APPS.catalogue || [];
      const current = list.find((a) => a.id === id);
      // Every link names index.html so it also works from disk.
      const toApps = id ? '../' : '';
      const catalogueHref = toApps + 'index.html';
      const portfolioHref = toApps + '../index.html';
      const go = (step) => {
        const next = neighbor(list, id, step);
        if (next) location.href = toApps + next.path;
      };

      const dialog = h('dialog', { class: 'dialog', id: 'app-help', 'aria-labelledby': 'app-help-title' });
      const openHelp = () => {
        const rows = shortcuts.list().map((s) => [h('dt', {}, h('kbd', {}, s.key)), h('dd', {}, s.label)]);
        dialog.replaceChildren(
          h('h2', { id: 'app-help-title' }, 'Keyboard shortcuts'),
          h('dl', { class: 'shortcut-list' }, rows),
          h('form', { method: 'dialog' }, h('button', { class: 'btn' }, 'Close'))
        );
        if (!dialog.open) dialog.showModal();
      };

      const themeButton = h('button', { class: 'btn btn-ghost', type: 'button', id: 'app-theme', onclick: theme.toggle });
      const labelTheme = () => {
        const dark = theme.get() === 'dark';
        themeButton.textContent = dark ? '☀' : '☾';
        themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      };
      theme.onChange(labelTheme);
      labelTheme();

      host.replaceChildren(
        h(
          'header',
          { class: 'topbar' },
          h(
            'nav',
            { class: 'topbar-nav', 'aria-label': 'Site' },
            h('a', { class: 'topbar-brand', href: portfolioHref }, meta.AUTHOR),
            h('span', { 'aria-hidden': 'true' }, '/'),
            h('a', { class: 'topbar-apps', href: catalogueHref, 'aria-current': id ? false : 'page' }, meta.SITE_NAME),
            current ? [h('span', { 'aria-hidden': 'true' }, '/'), h('span', { class: 'topbar-title', 'aria-current': 'page' }, current.name)] : null
          ),
          h(
            'div',
            { class: 'topbar-actions' },
            id
              ? [
                  h('button', { class: 'btn btn-ghost', type: 'button', id: 'app-prev', 'aria-label': 'Previous app', onclick: () => go(-1) }, '‹'),
                  h('button', { class: 'btn btn-ghost', type: 'button', id: 'app-next', 'aria-label': 'Next app', onclick: () => go(1) }, '›'),
                ]
              : null,
            h('button', { class: 'btn btn-ghost', type: 'button', id: 'app-help-open', 'aria-label': 'Keyboard shortcuts', onclick: openHelp }, '?'),
            themeButton
          )
        ),
        dialog
      );

      const global = (key, label, run) => shortcuts.register({ key: key, label: label, run: run, reserved: true });
      global('?', 'Show keyboard shortcuts', openHelp);
      global('[', 'Previous app', () => go(-1));
      global(']', 'Next app', () => go(1));
      global('shift+d', 'Toggle light/dark theme', theme.toggle);
    }

    return { neighbor: neighbor, render: render };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
