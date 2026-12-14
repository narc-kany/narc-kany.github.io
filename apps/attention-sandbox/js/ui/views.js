(function (APPS) {
  'use strict';
  var api = APPS.module('app.attentionSandbox.views', function (APPS) {
    const Component = APPS.require('core.Component');
    const dom = APPS.require('dom');
    const { HEADS, LIMITS } = APPS.require('app.attentionSandbox.samples');

    const percent = (w) => (w * 100).toFixed(1) + '%';

    class Views extends Component {
      constructor(root, engine) {
        super(root);
        this.engine = engine;
      }
      $(id) {
        return dom.qs('#att-' + id, this.root);
      }
      init() {
        this.listen(this.$('tokens'), 'click', (e) => this.pick(e, 'data-index', 'tokens'));
        this.listen(this.$('map'), 'click', (e) => this.pick(e, 'data-row', 'map'));
        this.$('heads').replaceChildren(
          ...HEADS.map((h) => dom.h('button', { class: 'chip', type: 'button', 'data-head': h.id }, h.name))
        );
        this.listen(this.$('heads'), 'click', (e) => {
          const chip = e.target.closest('[data-head]');
          if (chip) this.engine.setHead(chip.getAttribute('data-head'));
        });
        this.own(this.engine.on('change', () => this.render()));
        this.render();
        return this;
      }
      /* Select the clicked token, keeping keyboard focus on the re-rendered button. */
      pick(event, attribute, host) {
        const button = event.target.closest('button[' + attribute + ']');
        if (!button) return;
        const col = button.getAttribute('data-col');
        const index = Number(button.getAttribute(attribute));
        this.engine.select(index);
        const again = `button[${attribute}="${index}"]` + (col === null ? '' : `[data-col="${col}"]`);
        this.$(host).querySelector(again).focus({ preventScroll: true });
      }
      render() {
        const h = dom.h;
        const engine = this.engine;
        const tokens = engine.tokens;
        const matrix = engine.matrix();
        const row = matrix[engine.selected] || [];

        dom.qsa('[data-head]', this.root).forEach((chip) => {
          chip.setAttribute('aria-pressed', String(chip.getAttribute('data-head') === engine.head));
        });
        this.$('head-description').textContent = HEADS.find((x) => x.id === engine.head).description;
        this.$('temperature-value').textContent = engine.temperature.toFixed(1);

        let status = `Query token: “${tokens[engine.selected]}”. Shading shows where its attention goes.`;
        if (!tokens.length) status = 'Type some text to see its tokens.';
        else if (engine.truncated) status += ` Only the first ${LIMITS.maxTokens} tokens are used.`;
        this.$('status').textContent = status;

        this.$('tokens').replaceChildren(
          ...tokens.map((t, i) =>
            h('button', {
              class: 'chip att-token',
              type: 'button',
              'data-index': i,
              'aria-pressed': String(i === engine.selected),
              style: `--w: ${(row[i] || 0).toFixed(3)}; color: var(--app-color-fg)`,
            }, t)
          )
        );

        const head = h('thead', {}, h('tr', {}, h('td', {}), tokens.map((t) => h('th', { scope: 'col' }, t))));
        const body = h('tbody', {}, matrix.map((weights, i) =>
          h('tr', { class: i === engine.selected ? 'is-selected' : '' },
            h('th', { scope: 'row' }, tokens[i]),
            weights.map((w, j) =>
              h('td', {}, h('button', {
                class: 'att-cell' + (w === 0 ? ' is-masked' : ''),
                type: 'button',
                'data-row': i,
                'data-col': j,
                style: `--w: ${w.toFixed(3)}`,
                title: `${tokens[i]} → ${tokens[j]}: ${percent(w)}`,
                'aria-label': `${tokens[i]} to ${tokens[j]}: ${percent(w)}`,
              }))
            )
          )
        ));
        this.$('map').replaceChildren(head, body);

        this.$('top').replaceChildren(
          ...engine.top(3).map((link) =>
            h('li', {},
              h('span', {}, link.token),
              h('span', { class: 'meter', 'aria-hidden': 'true' }, h('span', { style: `width: ${percent(link.weight)}` })),
              h('span', {}, percent(link.weight))
            )
          )
        );
        this.$('entropy').textContent = engine.entropy(engine.selected).toFixed(2);
      }
    }
    return Views;
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
