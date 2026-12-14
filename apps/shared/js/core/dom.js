(function (APPS) {
  'use strict';
  var api = APPS.module('dom', function () {
    var SVG_NS = 'http://www.w3.org/2000/svg';
    var SVG_TAGS = ['svg', 'g', 'path', 'rect', 'circle', 'line', 'text', 'defs', 'marker', 'title'];
    var ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

    function qs(selector, root) {
      return (root || document).querySelector(selector);
    }
    function qsa(selector, root) {
      return Array.from((root || document).querySelectorAll(selector));
    }
    /* h('button', { class: 'btn', onclick: fn, dataset: { id: 1 } }, 'Label') */
    function h(tag, attrs) {
      var el = SVG_TAGS.indexOf(tag) >= 0 ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
      Object.keys(attrs || {}).forEach(function (name) {
        var value = attrs[name];
        if (value === false || value === null || value === undefined) return;
        if (name === 'dataset') Object.assign(el.dataset, value);
        else if (name.slice(0, 2) === 'on') el.addEventListener(name.slice(2), value);
        else el.setAttribute(name, value === true ? '' : value);
      });
      Array.prototype.slice.call(arguments, 2).flat(Infinity).forEach(function (child) {
        if (child === null || child === undefined || child === false) return;
        el.appendChild(typeof child === 'object' ? child : document.createTextNode(String(child)));
      });
      return el;
    }
    function esc(value) {
      return String(value).replace(/[&<>"']/g, function (c) { return ESCAPES[c]; });
    }
    function on(target, type, fn, options) {
      target.addEventListener(type, fn, options);
      return function () { target.removeEventListener(type, fn, options); };
    }
    /* Restart a CSS animation bound to a class. */
    function replay(el, className) {
      el.classList.remove(className);
      void el.getBoundingClientRect();
      el.classList.add(className);
    }
    function isTyping(el) {
      if (!el || !el.tagName) return false;
      if (el.isContentEditable) return true;
      var tag = el.tagName.toUpperCase();
      if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (tag !== 'INPUT') return false;
      return ['button', 'checkbox', 'radio', 'submit', 'reset'].indexOf(el.type) < 0;
    }
    function prefersReducedMotion() {
      return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return { qs: qs, qsa: qsa, h: h, esc: esc, on: on, replay: replay, isTyping: isTyping, prefersReducedMotion: prefersReducedMotion };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
