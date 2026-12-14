(function (APPS) {
  'use strict';
  var api = APPS.module('app.home.CatalogueState', function (APPS) {
    const Emitter = APPS.require('core.Emitter');
    const fuzzy = APPS.require('app.home.fuzzy');

    class CatalogueState extends Emitter {
      constructor(apps) {
        super();
        this.apps = apps;
        this.query = '';
        this.category = 'all';
      }
      categories() {
        return Array.from(new Set(this.apps.map((a) => a.category))).sort();
      }
      setQuery(query) {
        this.query = String(query);
        this.emit('change', this);
      }
      setCategory(category) {
        this.category = this.categories().indexOf(category) >= 0 ? category : 'all';
        this.emit('change', this);
      }
      reset() {
        this.query = '';
        this.category = 'all';
        this.emit('change', this);
      }
      visible() {
        return fuzzy.rank(this.apps, this.query).filter((a) => this.category === 'all' || a.category === this.category);
      }
    }
    return CatalogueState;
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
