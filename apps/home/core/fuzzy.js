(function (APPS) {
  'use strict';
  var api = APPS.module('app.home.fuzzy', function () {
    /* Shortest window of text containing query as a subsequence, or Infinity. */
    function tightestSpan(query, text) {
      let best = Infinity;
      for (let start = text.indexOf(query[0]); start >= 0; start = text.indexOf(query[0], start + 1)) {
        let at = start;
        let i = 1;
        while (i < query.length && (at = text.indexOf(query[i], at + 1)) >= 0) i++;
        if (i === query.length) best = Math.min(best, at - start + 1);
      }
      return best;
    }

    function substring(query, text) {
      const at = text.indexOf(query);
      if (at < 0) return 0;
      return at === 0 || text[at - 1] === ' ' || text[at - 1] === '-' ? 120 : 100;
    }

    /* 0 means no match. Subsequence matches must be dense to count. */
    function score(query, text) {
      const q = query.trim().toLowerCase();
      const t = text.toLowerCase();
      if (!q) return 1;
      const direct = substring(q, t);
      if (direct) return direct;
      const span = tightestSpan(q, t);
      return span <= q.length * 2 ? 10 + q.length * 2 - span : 0;
    }

    function rank(apps, query) {
      const q = query.trim().toLowerCase();
      if (!q) return apps.slice();
      return apps
        .map((app) => ({
          app,
          score: Math.max(
            score(q, app.name) * 3,
            substring(q, app.tags.join(' | ').toLowerCase()) * 2,
            substring(q, (app.summary + ' | ' + app.category).toLowerCase())
          ),
        }))
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((r) => r.app);
    }

    return { score, rank };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
