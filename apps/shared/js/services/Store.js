(function (APPS) {
  'use strict';
  var api = APPS.module('Store', function () {
    /* One JSON record per namespace. Falls back to memory if storage is unavailable. */
    class Store {
      constructor(namespace, storage) {
        this.namespace = namespace;
        this.memory = {};
        this.storage = storage || null;
        if (!this.storage) {
          try {
            this.storage = globalThis.localStorage || null;
          } catch (e) {
            this.storage = null;
          }
        }
        try {
          const raw = this.storage && this.storage.getItem(namespace);
          const parsed = raw ? JSON.parse(raw) : null;
          if (parsed && typeof parsed === 'object') this.memory = parsed;
        } catch (e) {
          this.memory = {};
        }
      }
      get(field, fallback) {
        return Object.prototype.hasOwnProperty.call(this.memory, field) ? this.memory[field] : fallback;
      }
      set(field, value) {
        this.memory[field] = value;
        try {
          if (this.storage) this.storage.setItem(this.namespace, JSON.stringify(this.memory));
        } catch (e) {
          /* Quota or privacy mode: the in-memory copy still works. */
        }
        return value;
      }
      update(field, fn, fallback) {
        return this.set(field, fn(this.get(field, fallback)));
      }
    }
    return Store;
  });
  (APPS.services || (APPS.services = {})).Store = api;
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
