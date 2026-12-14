/* Catalogue views. They work on the generated markup rather than re-creating it. */
(function (APPS) {
  'use strict';
  var api = APPS.module('app.home.controllers', function (APPS) {
    const Component = APPS.require('core.Component');
    const dom = APPS.require('dom');

    class SearchBox extends Component {
      constructor(input, state) {
        super(input);
        this.state = state;
      }
      init() {
        this.listen(this.root, 'input', () => this.state.setQuery(this.root.value));
        this.listen(this.root, 'keydown', (e) => {
          if (e.key === 'Escape') this.state.setQuery('');
        });
        this.own(this.state.on('change', () => {
          if (this.root.value !== this.state.query) this.root.value = this.state.query;
        }));
        return this;
      }
    }

    class FilterBar extends Component {
      constructor(root, state) {
        super(root);
        this.state = state;
      }
      init() {
        this.listen(this.root, 'click', (e) => {
          const chip = e.target.closest('[data-category]');
          if (chip) this.state.setCategory(chip.getAttribute('data-category'));
        });
        const sync = () => {
          dom.qsa('[data-category]', this.root).forEach((chip) => {
            chip.setAttribute('aria-pressed', String(chip.getAttribute('data-category') === this.state.category));
          });
        };
        this.own(this.state.on('change', sync));
        sync();
        return this;
      }
    }

    class CardGrid extends Component {
      constructor(root, state, elements) {
        super(root);
        this.state = state;
        this.elements = elements;
      }
      init() {
        const cards = new Map(dom.qsa('[data-card]', this.root).map((el) => [el.getAttribute('data-card'), el]));
        const render = () => {
          const visible = this.state.visible();
          cards.forEach((el) => {
            el.hidden = true;
          });
          visible.forEach((app) => {
            const el = cards.get(app.id);
            if (!el) return;
            el.hidden = false;
            this.root.appendChild(el);
          });
          this.elements.empty.hidden = visible.length > 0;
          this.elements.count.textContent = visible.length + (visible.length === 1 ? ' app' : ' apps');
        };
        this.own(this.state.on('change', render));
        render();
        return this;
      }
    }

    return { SearchBox, FilterBar, CardGrid };
  });
  APPS.export(typeof module !== 'undefined' ? module : null, api);
})(globalThis.APPS);
