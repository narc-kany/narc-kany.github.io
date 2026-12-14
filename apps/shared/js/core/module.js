/* APPS module registry. Works as a classic browser script and under Node require(). */
(function (root) {
  'use strict';
  // Merge into any existing namespace: assets/js/apps.js may have created it first.
  var APPS = (root.APPS = root.APPS || {});
  if (APPS.module) return;

  var registry = Object.create(null);

  APPS.module = function (name, factory) {
    var api = factory(APPS);
    registry[name] = api;
    var parts = name.split('.');
    var last = parts.pop();
    var node = APPS;
    parts.forEach(function (part) {
      node = node[part] || (node[part] = {});
    });
    // Keep anything already nested under this name (e.g. core.ticker.create).
    node[last] = api;
    return api;
  };

  APPS.require = function (name) {
    if (!(name in registry)) throw new Error('APPS module not loaded: ' + name);
    return registry[name];
  };

  APPS.export = function (mod, api) {
    if (mod) mod.exports = api;
  };
})(globalThis);
