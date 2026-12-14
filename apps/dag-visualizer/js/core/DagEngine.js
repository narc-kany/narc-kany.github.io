(function (APPS) {
  'use strict';
  var api = APPS.module('app.dagVisualizer.DagEngine', function (APPS) {
    const Emitter = APPS.require('core.Emitter');
    const math = APPS.require('math');
    const { LIMITS, DEFAULTS } = APPS.require('app.dagVisualizer.presets');

    /* Deterministic task graph and wave scheduler. Emits 'graph' on edits and 'run' on progress. */
    class DagEngine extends Emitter {
      constructor() {
        super();
        this.workers = DEFAULTS.workers;
        this._nodes = [];
        this._edges = [];
        this._running = new Set();
        this._done = new Set();
        this._serial = 0;
      }

      load(graph) {
        this._nodes = graph.nodes.map((n) => ({ id: n.id, label: n.label }));
        this._edges = graph.edges.map((e) => [e[0], e[1]]);
        this._changed();
      }
      nodes() {
        return this._nodes.map((n) => ({ id: n.id, label: n.label }));
      }
      edges() {
        return this._edges.map((e) => [e[0], e[1]]);
      }
      labelOf(id) {
        const node = this._nodes.find((n) => n.id === id);
        return node ? node.label : '';
      }
      _has(id) {
        return this._nodes.some((n) => n.id === id);
      }
      _changed() {
        this._running.clear();
        this._done.clear();
        this.emit('graph');
      }

      addNode(label) {
        if (this._nodes.length >= LIMITS.maxNodes) return { ok: false, reason: `Limit of ${LIMITS.maxNodes} tasks reached` };
        const id = 'task-' + ++this._serial;
        const name = String(label || '').trim().slice(0, LIMITS.maxLabel) || 'Task ' + this._serial;
        if (this._nodes.some((n) => n.label.toLowerCase() === name.toLowerCase())) {
          return { ok: false, reason: `A task named “${name}” already exists` };
        }
        this._nodes.push({ id, label: name });
        this._changed();
        return { ok: true, id };
      }
      removeNode(id) {
        if (!this._has(id)) return false;
        this._nodes = this._nodes.filter((n) => n.id !== id);
        this._edges = this._edges.filter((e) => e[0] !== id && e[1] !== id);
        this._changed();
        return true;
      }
      addEdge(from, to) {
        if (!this._has(from) || !this._has(to)) return { ok: false, reason: 'Pick two existing tasks' };
        if (from === to) return { ok: false, reason: 'A task cannot depend on itself' };
        if (this._edges.some((e) => e[0] === from && e[1] === to)) return { ok: false, reason: 'That dependency already exists' };
        this._edges.push([from, to]);
        this._changed();
        return { ok: true };
      }
      removeEdge(from, to) {
        const before = this._edges.length;
        this._edges = this._edges.filter((e) => e[0] !== from || e[1] !== to);
        if (this._edges.length === before) return false;
        this._changed();
        return true;
      }

      /* Kahn's algorithm. Whatever cannot be ordered is on, or behind, a cycle. */
      order() {
        const indegree = new Map(this._nodes.map((n) => [n.id, 0]));
        this._edges.forEach(([, to]) => indegree.set(to, indegree.get(to) + 1));
        const queue = this._nodes.filter((n) => !indegree.get(n.id)).map((n) => n.id);
        for (let i = 0; i < queue.length; i++) {
          this._edges.forEach(([from, to]) => {
            if (from !== queue[i]) return;
            indegree.set(to, indegree.get(to) - 1);
            if (!indegree.get(to)) queue.push(to);
          });
        }
        return { order: queue, blocked: this._nodes.map((n) => n.id).filter((id) => queue.indexOf(id) < 0) };
      }

      /* First cycle found by depth-first search, as [a, b, ..., a], or null. */
      findCycle() {
        const state = new Map();
        const stack = [];
        const visit = (id) => {
          state.set(id, 'open');
          stack.push(id);
          for (const [from, to] of this._edges) {
            if (from !== id) continue;
            if (state.get(to) === 'open') return stack.slice(stack.indexOf(to)).concat(to);
            if (!state.has(to)) {
              const found = visit(to);
              if (found) return found;
            }
          }
          stack.pop();
          state.set(id, 'closed');
          return null;
        };
        for (const node of this._nodes) {
          if (state.has(node.id)) continue;
          const found = visit(node.id);
          if (found) return found;
        }
        return null;
      }

      /* Columns for layout: longest path from a root; blocked tasks go last. */
      layers() {
        const { order, blocked } = this.order();
        const depth = new Map();
        order.forEach((id) => {
          const parents = this._edges.filter((e) => e[1] === id).map((e) => depth.get(e[0]) || 0);
          depth.set(id, parents.length ? Math.max(...parents) + 1 : 0);
        });
        const columns = [];
        order.forEach((id) => (columns[depth.get(id)] || (columns[depth.get(id)] = [])).push(id));
        if (blocked.length) columns.push(blocked);
        return columns;
      }

      setWorkers(n) {
        this.workers = math.clamp(Math.round(Number(n)) || 1, 1, LIMITS.maxWorkers);
        this.emit('run');
      }
      statusOf(id) {
        if (this._done.has(id)) return 'done';
        if (this._running.has(id)) return 'running';
        if (this.order().blocked.indexOf(id) >= 0) return 'blocked';
        return this._edges.every((e) => e[1] !== id || this._done.has(e[0])) ? 'ready' : 'waiting';
      }

      /* One wave: finish what is running, then start up to `workers` ready tasks. */
      step() {
        const finished = Array.from(this._running);
        finished.forEach((id) => this._done.add(id));
        this._running.clear();
        const started = this._nodes
          .map((n) => n.id)
          .filter((id) => this.statusOf(id) === 'ready')
          .slice(0, this.workers);
        started.forEach((id) => this._running.add(id));
        if (finished.length || started.length) this.emit('run');
        return { finished, started };
      }
      reset() {
        this._running.clear();
        this._done.clear();
        this.emit('run');
      }
      progress() {
        return { done: this._done.size, total: this._nodes.length };
      }
      isComplete() {
        return this._nodes.length > 0 && this._done.size === this._nodes.length;
      }
      isStalled() {
        return !this._running.size && !this.isComplete() && !this._nodes.some((n) => this.statusOf(n.id) === 'ready');
      }
    }
    return DagEngine;
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
