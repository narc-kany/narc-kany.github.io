(function (APPS) {
  'use strict';
  var api = APPS.module('data.meta', function () {
    return Object.freeze({
      THEME_KEY: 'apps-portfolio-theme',
      SITE_NAME: 'Apps',
      AUTHOR: 'Sivanesh S',
      BASE_URL: 'https://narc-kany.github.io/apps/',
      SCHEMA_STATUSES: Object.freeze(['live', 'planned']),
    });
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
