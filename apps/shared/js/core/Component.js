(function (APPS) {
  'use strict';
  var api = APPS.module('core.Component', function (APPS) {
    const ticker = APPS.require('core.ticker');

    /* Base class for UI controllers: everything registered here is released by destroy(). */
    class Component {
      constructor(root) {
        this.root = root;
        this._disposers = [];
      }
      init() {
        return this;
      }
      own(dispose) {
        this._disposers.push(dispose);
        return dispose;
      }
      listen(target, type, fn, options) {
        target.addEventListener(type, fn, options);
        return this.own(() => target.removeEventListener(type, fn, options));
      }
      every(fn) {
        return this.own(ticker.add(fn));
      }
      later(fn, ms) {
        const id = setTimeout(fn, ms);
        return this.own(() => clearTimeout(id));
      }
      observe(observer, target, options) {
        observer.observe(target, options);
        this.own(() => observer.disconnect());
        return observer;
      }
      destroy() {
        this._disposers.splice(0).forEach((dispose) => dispose());
      }
    }
    return Component;
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
