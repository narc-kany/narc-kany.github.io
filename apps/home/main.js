/* Catalogue composition root. */
(function (APPS) {
  'use strict';
  const CatalogueState = APPS.require('app.home.CatalogueState');
  const { SearchBox, FilterBar, CardGrid } = APPS.require('app.home.controllers');
  const dom = APPS.require('dom');
  const shortcuts = APPS.require('shortcuts');

  // The filter is deliberately not remembered: every live app is visible on load.
  const state = new CatalogueState(APPS.catalogue);
  const search = dom.qs('#app-search');

  new SearchBox(search, state).init();
  new FilterBar(dom.qs('#app-filters'), state).init();
  new CardGrid(dom.qs('#app-grid'), state, { empty: dom.qs('#app-empty'), count: dom.qs('#app-count') }).init();

  state.setCategory('all');
  dom.qs('#app-reset').addEventListener('click', () => {
    state.reset();
    search.focus();
  });

  shortcuts.register({ key: '/', label: 'Search apps', run: () => search.focus() });
})(globalThis.APPS);
