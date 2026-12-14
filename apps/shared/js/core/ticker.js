(function (APPS) {
  'use strict';
  var api = APPS.module('core.ticker', function () {
    /* One requestAnimationFrame loop shared by every subscriber. dt is in seconds. */
    function create(env) {
      var subscribers = new Set();
      var frame = null;
      var last = null;

      function loop(time) {
        frame = null;
        var dt = last === null ? 0 : Math.min((time - last) / 1000, 0.1);
        last = time;
        Array.from(subscribers).forEach(function (fn) { fn(dt); });
        schedule();
      }
      function schedule() {
        if (frame === null && subscribers.size && !env.isHidden()) frame = env.raf(loop);
      }
      function halt() {
        if (frame !== null) env.caf(frame);
        frame = null;
        last = null;
      }
      return {
        add: function (fn) {
          subscribers.add(fn);
          schedule();
          return function () {
            subscribers.delete(fn);
            if (!subscribers.size) halt();
          };
        },
        /* Call when page visibility changes. */
        sync: function () {
          if (env.isHidden()) halt();
          else schedule();
        },
      };
    }

    var ticker = create({
      raf: function (fn) { return globalThis.requestAnimationFrame(fn); },
      caf: function (id) { globalThis.cancelAnimationFrame(id); },
      isHidden: function () { return typeof document !== 'undefined' && document.hidden; },
    });
    ticker.create = create;
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', ticker.sync);
    return ticker;
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
