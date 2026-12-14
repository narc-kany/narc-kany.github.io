/* Single source of truth for the apps catalogue. Run `npm run build` in apps/ after editing.
   Loads before the shared bundle, so it must not use APPS.module. */
(function (root) {
  'use strict';
  var APPS = (root.APPS = root.APPS || {});
  APPS.catalogue = [
    {
      id: 'dag-visualizer',
      name: 'DAG Visualizer',
      path: 'dag-visualizer/index.html',
      category: 'Systems',
      icon: '⬡',
      accent: '#f59e0b',
      summary: 'Step through a task graph, watch parallel execution waves and catch dependency cycles.',
      tags: ['graph', 'topological sort', 'cycle detection', 'orchestration'],
      status: 'live',
    },
    {
      id: 'attention-sandbox',
      name: 'Attention Sandbox',
      path: 'attention-sandbox/index.html',
      category: 'AI',
      icon: '◉',
      accent: '#8b5cf6',
      summary: 'See how scaled dot-product attention spreads weight across tokens, using illustrative seeded vectors.',
      tags: ['transformer', 'self-attention', 'softmax', 'temperature'],
      status: 'live',
    },
    {
      id: 'desktop-simulator',
      name: 'macOS Desktop Simulator',
      // Built from macos-src/ into /macos/, outside apps/.
      path: '../macos/index.html',
      external: true,
      category: 'Interface',
      icon: '▣',
      accent: '#0ea5e9',
      summary: 'A desktop in the browser with windows, a dock and built-in apps. Simulator by LikhithSP; not affiliated with Apple.',
      tags: ['react', 'window manager', 'desktop ui'],
      status: 'live',
    },
  ];
  if (typeof module !== 'undefined') module.exports = APPS.catalogue;
})(globalThis);
