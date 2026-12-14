/* Scaled dot-product attention over seeded vectors. Illustrative: nothing here is a trained model. */
(function (APPS) {
  'use strict';
  var api = APPS.module('app.attentionSandbox.AttentionEngine', function (APPS) {
    const Emitter = APPS.require('core.Emitter');
    const math = APPS.require('math');
    const { LIMITS, DEFAULTS, HEADS } = APPS.require('app.attentionSandbox.samples');

    const PUNCTUATION = /^[^\p{L}\p{N}]+$/u;

    /* FNV-1a, used to seed one vector per string. */
    function hash(text) {
      let h = 0x811c9dc5;
      for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
      return h >>> 0;
    }
    function vector(key) {
      const random = math.rng(hash(key));
      const raw = Array.from({ length: LIMITS.dim }, () => random() * 2 - 1);
      const norm = Math.sqrt(raw.reduce((s, v) => s + v * v, 0)) || 1;
      return raw.map((v) => v / norm);
    }
    const BIAS = {
      content: () => 0,
      previous: (i, j) => (j === i - 1 ? 4 : 0),
      self: (i, j) => (i === j ? 4 : 0),
      punctuation: (i, j, tokens) => (PUNCTUATION.test(tokens[j]) ? 3.5 : 0),
    };

    class AttentionEngine extends Emitter {
      constructor() {
        super();
        this.tokens = [];
        this.truncated = false;
        this.head = DEFAULTS.head;
        this.temperature = DEFAULTS.temperature;
        this.causal = DEFAULTS.causal;
        this.selected = 0;
      }
      static tokenize(text) {
        return String(text).match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*|[^\s\p{L}\p{N}]/gu) || [];
      }
      setText(text) {
        const all = AttentionEngine.tokenize(text);
        this.truncated = all.length > LIMITS.maxTokens;
        this.tokens = all.slice(0, LIMITS.maxTokens);
        this.selected = math.clamp(this.selected, 0, Math.max(0, this.tokens.length - 1));
        this.emit('change');
      }
      setHead(id) {
        if (!HEADS.some((h) => h.id === id)) return;
        this.head = id;
        this.emit('change');
      }
      setTemperature(value) {
        this.temperature = math.clamp(Number(value) || DEFAULTS.temperature, LIMITS.minTemperature, LIMITS.maxTemperature);
        this.emit('change');
      }
      setCausal(on) {
        this.causal = Boolean(on);
        this.emit('change');
      }
      select(index) {
        this.selected = math.clamp(index, 0, Math.max(0, this.tokens.length - 1));
        this.emit('change');
      }

      /* weights[i][j]: how much query token i attends to key token j. */
      matrix() {
        const words = this.tokens.map((t) => t.toLowerCase());
        // Query and key share the word's vector plus a head-specific offset, so repeats score high.
        const project = (role) =>
          words.map((w) => {
            const base = vector(w);
            const offset = vector(`${this.head}:${role}:${w}`);
            return base.map((v, k) => v + 0.6 * offset[k]);
          });
        const q = project('q');
        const k = project('k');
        const scale = 8 / Math.sqrt(LIMITS.dim);
        return q.map((query, i) => {
          const scores = k.map((key, j) => {
            if (this.causal && j > i) return -Infinity;
            const dot = query.reduce((s, v, d) => s + v * key[d], 0);
            return dot * scale + BIAS[this.head](i, j, this.tokens);
          });
          return math.softmax(scores, this.temperature);
        });
      }
      /* Shannon entropy of one row, in bits. */
      entropy(index) {
        const row = this.matrix()[index];
        return row ? -row.reduce((s, p) => (p > 0 ? s + p * Math.log2(p) : s), 0) : 0;
      }
      /* Strongest keys for the selected token. */
      top(n) {
        const row = this.matrix()[this.selected];
        if (!row) return [];
        return row
          .map((weight, index) => ({ index, token: this.tokens[index], weight }))
          .filter((r) => r.weight > 0)
          .sort((a, b) => b.weight - a.weight)
          .slice(0, n);
      }
    }
    return AttentionEngine;
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
