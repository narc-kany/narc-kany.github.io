(function (APPS) {
  'use strict';
  var api = APPS.module('core.Emitter', function () {
    class Emitter {
      constructor() {
        this._listeners = new Map();
      }
      /* Returns an unsubscribe function. */
      on(type, fn) {
        if (!this._listeners.has(type)) this._listeners.set(type, []);
        this._listeners.get(type).push(fn);
        return () => this.off(type, fn);
      }
      once(type, fn) {
        const wrapper = (payload) => {
          this.off(type, wrapper);
          fn(payload);
        };
        wrapper.original = fn;
        return this.on(type, wrapper);
      }
      off(type, fn) {
        const list = this._listeners.get(type);
        if (!list) return;
        this._listeners.set(type, list.filter((l) => l !== fn && l.original !== fn));
      }
      emit(type, payload) {
        (this._listeners.get(type) || []).slice().forEach((fn) => fn(payload));
      }
    }
    return Emitter;
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
