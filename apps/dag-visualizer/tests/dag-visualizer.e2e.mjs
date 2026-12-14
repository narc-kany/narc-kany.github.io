export default async function ({ page, assert }) {
  const status = () => page.text('#dag-status');
  const running = () => page.count('.dag-node.is-running');
  const done = () => page.count('.dag-node.is-done');
  const nodes = () => page.count('.dag-node');
  const edges = () => page.count('.dag-edge');

  // Presets
  await page.setValue('#dag-preset', 'diamond');
  assert.strictEqual(await nodes(), 4);
  assert.strictEqual(await edges(), 4);

  // Step, by button and by key; reset
  await page.click('#dag-step');
  assert.strictEqual(await running(), 1);
  await page.press('s');
  assert.strictEqual(await done(), 1);
  assert.strictEqual(await running(), 2);
  await page.click('#dag-reset');
  assert.strictEqual(await done(), 0);

  // Workers limit parallelism
  await page.setValue('#dag-workers', '1');
  assert.strictEqual(await page.text('#dag-workers-value'), '1');
  await page.click('#dag-step');
  await page.click('#dag-step');
  assert.strictEqual(await running(), 1);
  await page.press('r');
  await page.setValue('#dag-workers', '3');

  // Run, pause, resume to completion
  await page.setValue('#dag-speed', '150');
  await page.click('#dag-run');
  assert.strictEqual(await page.text('#dag-run'), 'Pause');
  await page.click('#dag-run');
  assert.strictEqual(await page.text('#dag-run'), 'Run');
  await page.press(' ');
  await page.waitFor('document.querySelectorAll(".dag-node.is-done").length === 4');
  assert.match(await status(), /Complete/);
  await page.waitFor('document.querySelector("#dag-run").textContent === "Run"');
  assert.ok((await page.count('#dag-log li')) > 0);

  // Editing: add, connect, create a cycle, disconnect, remove
  await page.type('#dag-new-task', 'Ship');
  await page.press('Enter');
  assert.strictEqual(await nodes(), 5);
  const id = await page.eval('[...document.querySelector("#dag-to").options].find((o) => o.text === "Ship").value');
  const last = await page.eval('[...document.querySelector("#dag-from").options].find((o) => o.text === "Merge").value');
  const first = await page.eval('[...document.querySelector("#dag-from").options].find((o) => o.text === "Fetch").value');
  await page.setValue('#dag-from', last);
  await page.setValue('#dag-to', id);
  await page.click('#dag-connect');
  assert.strictEqual(await edges(), 5);
  await page.setValue('#dag-from', id);
  await page.setValue('#dag-to', first);
  await page.click('#dag-connect');
  assert.match(await status(), /Cycle/);
  assert.ok((await page.count('.dag-edge.is-cycle')) >= 3);
  await page.click('#dag-disconnect');
  assert.strictEqual(await page.count('.dag-edge.is-cycle'), 0);
  await page.click('#dag-disconnect');
  assert.strictEqual(await page.count('.toast-error'), 1, 'removing a missing dependency is reported');
  await page.setValue('#dag-remove-task', id);
  await page.click('#dag-remove');
  assert.strictEqual(await nodes(), 4);

  // The cycle preset stalls; settings persist
  await page.setValue('#dag-preset', 'cycle');
  assert.match(await status(), /Cycle detected/);
  await page.click('#dag-run');
  await page.waitFor('document.querySelector("#dag-run").textContent === "Run"');
  assert.match(await status(), /Stalled/);
  await page.press('n');
  assert.strictEqual(await page.eval('document.activeElement.id'), 'dag-new-task');
  await page.reload();
  assert.strictEqual(await page.eval('document.querySelector("#dag-preset").value'), 'cycle');
  assert.strictEqual(await page.eval('document.querySelector("#dag-speed").value'), '150');
}
