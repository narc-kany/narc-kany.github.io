(function (APPS) {
  'use strict';
  var api = APPS.module('app.dagVisualizer.presets', function () {
    const node = (id, label) => ({ id, label });
    return {
      LIMITS: Object.freeze({ maxNodes: 16, maxWorkers: 4, maxLabel: 18 }),
      SPEEDS: Object.freeze([
        { value: 1200, label: 'Slow' },
        { value: 600, label: 'Normal' },
        { value: 150, label: 'Fast' },
      ]),
      DEFAULTS: Object.freeze({ preset: 'agents', workers: 3, speed: 600 }),
      PRESETS: [
        {
          id: 'agents',
          name: 'Agent research pipeline',
          nodes: [
            node('plan', 'Plan'), node('search', 'Web search'), node('retrieve', 'Retrieve docs'),
            node('query', 'Query data'), node('draft', 'Draft'), node('critique', 'Critique'), node('publish', 'Publish'),
          ],
          edges: [
            ['plan', 'search'], ['plan', 'retrieve'], ['plan', 'query'], ['search', 'draft'],
            ['retrieve', 'draft'], ['query', 'draft'], ['draft', 'critique'], ['critique', 'publish'],
          ],
        },
        {
          id: 'diamond',
          name: 'Diamond (fan out, fan in)',
          nodes: [node('fetch', 'Fetch'), node('parse', 'Parse'), node('embed', 'Embed'), node('merge', 'Merge')],
          edges: [['fetch', 'parse'], ['fetch', 'embed'], ['parse', 'merge'], ['embed', 'merge']],
        },
        {
          id: 'cycle',
          name: 'Review loop (has a cycle)',
          nodes: [
            node('spec', 'Spec'), node('code', 'Code'), node('check', 'Test'),
            node('review', 'Review'), node('deploy', 'Deploy'), node('docs', 'Docs'),
          ],
          edges: [['spec', 'code'], ['code', 'check'], ['check', 'review'], ['review', 'code'], ['review', 'deploy'], ['spec', 'docs']],
        },
      ],
    };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
