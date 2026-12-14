(function (APPS) {
  'use strict';
  var api = APPS.module('math', function () {
    function clamp(v, min, max) {
      return Math.min(max, Math.max(min, v));
    }
    function lerp(a, b, t) {
      return a + (b - a) * t;
    }
    /* Frame-rate independent smoothing toward b. */
    function damp(a, b, lambda, dt) {
      return lerp(a, b, 1 - Math.exp(-lambda * dt));
    }
    /* Semi-implicit Euler spring. Mutates and returns { x, v }. */
    function spring(state, target, dt, stiffness, damping) {
      var k = stiffness === undefined ? 170 : stiffness;
      var d = damping === undefined ? 26 : damping;
      state.v += (k * (target - state.x) - d * state.v) * dt;
      state.x += state.v * dt;
      return state;
    }
    var ease = {
      linear: function (t) { return t; },
      outCubic: function (t) { return 1 - Math.pow(1 - t, 3); },
      inOutCubic: function (t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      },
    };
    /* mulberry32: small seeded PRNG returning values in [0, 1). */
    function rng(seed) {
      var a = seed >>> 0;
      return function () {
        a = (a + 0x6d2b79f5) >>> 0;
        var t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }
    /* Entries equal to -Infinity are masked out and receive 0. */
    function softmax(values, temperature) {
      var temp = Math.max(temperature === undefined ? 1 : temperature, 1e-6);
      var max = Math.max.apply(null, values);
      if (max === -Infinity) return values.map(function () { return 0; });
      var exps = values.map(function (v) { return Math.exp((v - max) / temp); });
      var sum = exps.reduce(function (s, v) { return s + v; }, 0);
      return exps.map(function (v) { return v / sum; });
    }
    function formatNumber(n, decimals) {
      return Number(n).toLocaleString('en-US', { maximumFractionDigits: decimals || 0 });
    }
    function formatBytes(bytes) {
      var units = ['B', 'KB', 'MB', 'GB', 'TB'];
      var v = bytes;
      var i = 0;
      while (v >= 1024 && i < units.length - 1) {
        v /= 1024;
        i++;
      }
      return formatNumber(v, 1) + ' ' + units[i];
    }
    return {
      clamp: clamp, lerp: lerp, damp: damp, spring: spring, ease: ease, rng: rng,
      softmax: softmax, formatNumber: formatNumber, formatBytes: formatBytes,
    };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
