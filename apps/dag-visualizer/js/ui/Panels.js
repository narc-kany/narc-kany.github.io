/* Editor controls and the status/log readouts. */
(function (APPS) {
  'use strict';
  var api = APPS.module('app.dagVisualizer.panels', function (APPS) {
    const Component = APPS.require('core.Component');
    const dom = APPS.require('dom');
    const toast = APPS.require('toast');

    class Editor extends Component {
      constructor(root, engine) {
        super(root);
        this.engine = engine;
      }
      init() {
        const $ = (id) => dom.qs('#dag-' + id, this.root);
        const input = $('new-task');
        const from = $('from');
        const to = $('to');
        const remove = $('remove-task');
        const report = (result) => {
          if (!result.ok) toast(result.reason, { type: 'error' });
          return result.ok;
        };
        this.listen($('add-form'), 'submit', (e) => {
          e.preventDefault();
          if (report(this.engine.addNode(input.value))) input.value = '';
        });
        this.listen($('connect'), 'click', () => report(this.engine.addEdge(from.value, to.value)));
        this.listen($('disconnect'), 'click', () => {
          if (!this.engine.removeEdge(from.value, to.value)) toast('No dependency between those tasks', { type: 'error' });
        });
        this.listen($('remove'), 'click', () => this.engine.removeNode(remove.value));

        const fill = () => {
          const nodes = this.engine.nodes();
          [from, to, remove].forEach((select, index) => {
            const previous = select.value;
            select.replaceChildren(...nodes.map((n) => dom.h('option', { value: n.id }, n.label)));
            if (nodes.some((n) => n.id === previous)) select.value = previous;
            else if (nodes.length) select.value = nodes[index === 1 ? Math.min(1, nodes.length - 1) : 0].id;
          });
        };
        this.own(this.engine.on('graph', fill));
        fill();
        return this;
      }
    }

    class Readout extends Component {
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
      names(ids) {
        return ids.map((id) => this.engine.labelOf(id));
      }
      log(message) {
        const list = dom.qs('#dag-log', this.root);
        list.appendChild(dom.h('li', {}, message));
        while (list.children.length > 60) list.firstElementChild.remove();
        list.scrollTop = list.scrollHeight;
      }
      clearLog() {
        dom.qs('#dag-log', this.root).replaceChildren();
      }
      logStep({ finished, started }) {
        const parts = [];
        if (finished.length) parts.push('finished ' + this.names(finished).join(', '));
        if (started.length) parts.push('started ' + this.names(started).join(', '));
        if (parts.length) this.log(parts.join(' · '));
      }
      render() {
        const engine = this.engine;
        const cycle = engine.findCycle();
        const { done, total } = engine.progress();
        const status = dom.qs('#dag-status', this.root);
        let text = `${done} of ${total} tasks done`;
        if (engine.isComplete()) text = `Complete: ${total} of ${total} tasks done`;
        else if (cycle) {
          const path = this.names(cycle).join(' → ');
          text = engine.isStalled() && done ? `Stalled by a cycle: ${path}` : `Cycle detected: ${path}`;
        }
        status.textContent = text;
        status.classList.toggle('is-error', Boolean(cycle));
        dom.qs('#dag-meter', this.root).style.width = (total ? (done / total) * 100 : 0) + '%';
        const { order, blocked } = engine.order();
        dom.qs('#dag-order', this.root).textContent =
          (this.names(order).join(' → ') || 'none') + (blocked.length ? ` (cannot order: ${this.names(blocked).join(', ')})` : '');
        dom.qs('#dag-tasks', this.root).replaceChildren(
          ...engine.nodes().map((n) => dom.h('li', { class: 'badge' }, `${n.label}: ${engine.statusOf(n.id)}`))
        );
      }
    }

    return { Editor, Readout };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
