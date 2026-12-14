/* Composition root: wires the engine to the views and registers shortcuts. */
(function (APPS) {
  'use strict';
  const { PRESETS, SPEEDS, DEFAULTS } = APPS.require('app.dagVisualizer.presets');
  const DagEngine = APPS.require('app.dagVisualizer.DagEngine');
  const GraphView = APPS.require('app.dagVisualizer.GraphView');
  const { Editor, Readout } = APPS.require('app.dagVisualizer.panels');
  const Component = APPS.require('core.Component');
  const Store = APPS.require('Store');
  const shortcuts = APPS.require('shortcuts');
  const dom = APPS.require('dom');

  const $ = (id) => dom.qs('#dag-' + id);
  const root = dom.qs('#main');
  const store = new Store('apps.dag-visualizer');
  const engine = new DagEngine();

  const presetSelect = $('preset');
  const speedSelect = $('speed');
  const workers = $('workers');
  const runButton = $('run');
  presetSelect.replaceChildren(...PRESETS.map((p) => dom.h('option', { value: p.id }, p.name)));
  speedSelect.replaceChildren(...SPEEDS.map((s) => dom.h('option', { value: s.value }, s.label)));

  const savedPreset = PRESETS.find((p) => p.id === store.get('preset')) || PRESETS.find((p) => p.id === DEFAULTS.preset);
  const savedSpeed = SPEEDS.find((s) => s.value === store.get('speed'));
  presetSelect.value = savedPreset.id;
  speedSelect.value = String(savedSpeed ? savedSpeed.value : DEFAULTS.speed);
  engine.setWorkers(store.get('workers', DEFAULTS.workers));
  workers.value = String(engine.workers);
  $('workers-value').textContent = workers.value;
  engine.load(savedPreset);

  new GraphView($('view'), engine).init();
  new Editor(root, engine).init();
  const readout = new Readout(root, engine).init();

  /* Auto-run is a timer on top of step(); the ticker pauses it while the tab is hidden. */
  const runner = new Component(root);
  let stopRun = null;

  function pause() {
    if (stopRun) stopRun();
    stopRun = null;
    runButton.textContent = 'Run';
  }
  function step() {
    const result = engine.step();
    readout.logStep(result);
    if (engine.isComplete()) readout.log('Run complete');
    else if (engine.isStalled()) readout.log('Stalled: the remaining tasks depend on a cycle');
    if (engine.isComplete() || engine.isStalled()) pause();
  }
  function restart() {
    pause();
    readout.clearLog();
    engine.reset();
  }
  function toggleRun() {
    if (stopRun) return pause();
    if (engine.isComplete() || engine.isStalled()) restart();
    let waited = Number(speedSelect.value);
    stopRun = runner.every((dt) => {
      waited += dt * 1000;
      if (waited < Number(speedSelect.value)) return;
      waited = 0;
      step();
    });
    runButton.textContent = 'Pause';
  }
  function manualStep() {
    pause();
    step();
  }

  engine.on('graph', () => {
    pause();
    readout.clearLog();
  });
  runButton.addEventListener('click', toggleRun);
  $('step').addEventListener('click', manualStep);
  $('reset').addEventListener('click', restart);
  presetSelect.addEventListener('change', () => {
    engine.load(PRESETS.find((p) => p.id === presetSelect.value));
    store.set('preset', presetSelect.value);
  });
  speedSelect.addEventListener('change', () => store.set('speed', Number(speedSelect.value)));
  workers.addEventListener('input', () => {
    engine.setWorkers(workers.value);
    $('workers-value').textContent = String(engine.workers);
    store.set('workers', engine.workers);
  });

  shortcuts.register({ key: 'space', label: 'Run or pause', run: toggleRun });
  shortcuts.register({ key: 's', label: 'Step once', run: manualStep });
  shortcuts.register({ key: 'r', label: 'Reset the run', run: restart });
  shortcuts.register({ key: 'n', label: 'Name a new task', run: () => $('new-task').focus() });
})(globalThis.APPS);
