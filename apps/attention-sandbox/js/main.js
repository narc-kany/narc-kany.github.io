/* Composition root: wires the engine to the views and registers shortcuts. */
(function (APPS) {
  'use strict';
  const { SAMPLES, HEADS, DEFAULTS } = APPS.require('app.attentionSandbox.samples');
  const AttentionEngine = APPS.require('app.attentionSandbox.AttentionEngine');
  const Views = APPS.require('app.attentionSandbox.views');
  const Store = APPS.require('Store');
  const shortcuts = APPS.require('shortcuts');
  const dom = APPS.require('dom');

  const $ = (id) => dom.qs('#att-' + id);
  const store = new Store('apps.attention-sandbox');
  const engine = new AttentionEngine();

  const sample = $('sample');
  const text = $('text');
  const temperature = $('temperature');
  const causal = $('causal');
  sample.replaceChildren(
    dom.h('option', { value: '' }, 'Your own text'),
    ...SAMPLES.map((s) => dom.h('option', { value: s.id }, s.name))
  );

  const matching = () => {
    const found = SAMPLES.find((s) => s.text === text.value);
    return found ? found.id : '';
  };
  text.value = store.get('text', SAMPLES.find((s) => s.id === DEFAULTS.sample).text);
  sample.value = matching();
  engine.setHead(store.get('head', DEFAULTS.head));
  engine.setTemperature(store.get('temperature', DEFAULTS.temperature));
  engine.setCausal(store.get('causal', DEFAULTS.causal));
  engine.setText(text.value);
  temperature.value = String(engine.temperature);
  causal.checked = engine.causal;

  new Views(dom.qs('#main'), engine).init();

  engine.on('change', () => {
    store.set('head', engine.head);
    store.set('temperature', engine.temperature);
    store.set('causal', engine.causal);
    causal.checked = engine.causal;
  });
  function useText() {
    store.set('text', text.value);
    engine.setText(text.value);
  }
  sample.addEventListener('change', () => {
    const chosen = SAMPLES.find((s) => s.id === sample.value);
    if (!chosen) return;
    text.value = chosen.text;
    engine.select(0);
    useText();
  });
  text.addEventListener('input', () => {
    sample.value = matching();
    useText();
  });
  temperature.addEventListener('input', () => engine.setTemperature(temperature.value));
  causal.addEventListener('change', () => engine.setCausal(causal.checked));

  const nextHead = () => engine.setHead(HEADS[(HEADS.findIndex((h) => h.id === engine.head) + 1) % HEADS.length].id);
  shortcuts.register({ key: 'arrowleft', label: 'Previous token', run: () => engine.select(engine.selected - 1) });
  shortcuts.register({ key: 'arrowright', label: 'Next token', run: () => engine.select(engine.selected + 1) });
  shortcuts.register({ key: 'h', label: 'Next attention head', run: nextHead });
  shortcuts.register({ key: 'c', label: 'Toggle causal mask', run: () => engine.setCausal(!engine.causal) });
})(globalThis.APPS);
