/* SVG renderer. Colours come from CSS classes, so theme changes need no redraw. */
(function (APPS) {
  'use strict';
  var api = APPS.module('app.dagVisualizer.GraphView', function (APPS) {
    const Component = APPS.require('core.Component');
    const dom = APPS.require('dom');
    const W = 126;
    const H = 40;
    const COL = 176;
    const ROW = 62;
    const PAD = 24;

    class GraphView extends Component {
      constructor(root, engine) {
        super(root);
        this.engine = engine;
      }
      init() {
        this.own(this.engine.on('graph', () => this.render()));
        this.own(this.engine.on('run', () => this.render()));
        this.render();
        return this;
      }
      render() {
        const h = dom.h;
        const columns = this.engine.layers();
        const rows = Math.max(1, ...columns.map((c) => c.length));
        const width = PAD * 2 + W + Math.max(0, columns.length - 1) * COL;
        // Extra room below for edges that loop backwards.
        const height = PAD * 2 + rows * ROW + 30;
        const at = new Map();
        columns.forEach((column, x) => {
          column.forEach((id, y) => {
            at.set(id, { x: PAD + x * COL, y: PAD + ((rows - column.length) / 2 + y) * ROW });
          });
        });

        const cycle = this.engine.findCycle() || [];
        const inCycle = (a, b) => cycle.some((id, i) => id === a && cycle[i + 1] === b);

        const edges = this.engine.edges().map(([from, to]) => {
          const a = at.get(from);
          const b = at.get(to);
          let d;
          if (b.x > a.x) {
            const x1 = a.x + W;
            const y1 = a.y + H / 2;
            const y2 = b.y + H / 2;
            const mid = (x1 + b.x) / 2;
            d = `M${x1} ${y1} C${mid} ${y1} ${mid} ${y2} ${b.x} ${y2}`;
          } else {
            const low = Math.max(a.y, b.y) + H + 40;
            d = `M${a.x + W / 2} ${a.y + H} C${a.x + W / 2} ${low} ${b.x + W / 2} ${low} ${b.x + W / 2} ${b.y + H}`;
          }
          return h('path', {
            class: 'dag-edge' + (inCycle(from, to) ? ' is-cycle' : ''),
            d,
            'marker-end': 'url(#dag-arrow)',
          });
        });

        const nodes = this.engine.nodes().map((node) => {
          const p = at.get(node.id);
          const status = this.engine.statusOf(node.id);
          return h(
            'g',
            { class: 'dag-node is-' + status },
            h('title', {}, `${node.label}: ${status}`),
            h('rect', { x: p.x, y: p.y, width: W, height: H, rx: 8 }),
            h('text', { x: p.x + W / 2, y: p.y + H / 2 }, node.label)
          );
        });

        const marker = h(
          'marker',
          { id: 'dag-arrow', viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto' },
          h('path', { class: 'dag-arrow', d: 'M0 0L10 5L0 10z' })
        );
        this.root.replaceChildren(
          h('svg', { width, height, viewBox: `0 0 ${width} ${height}`, role: 'img', 'aria-label': 'Dependency graph; task states are listed below' },
            h('defs', {}, marker), edges, nodes)
        );
      }
    }
    return GraphView;
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
