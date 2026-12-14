export default async function ({ page, assert }) {
  const tokens = () => page.count('.att-token');
  const zeroCells = () => page.count('.att-cell.is-masked');
  const selected = () => page.text('.att-token[aria-pressed="true"]');
  const pressedHead = () => page.text('[data-head][aria-pressed="true"]');

  assert.match(await page.text('#main'), /not (the )?output (from|of) a real model/i);

  // Sample select and free text
  await page.setValue('#att-sample', 'cat');
  const n = await tokens();
  assert.ok(n >= 3);
  assert.strictEqual(await page.count('.att-cell'), n * n);
  await page.type('#att-text', 'one two three');
  assert.strictEqual(await tokens(), 3);
  await page.type('#att-text', '');
  assert.strictEqual(await tokens(), 0);
  assert.match(await page.text('#att-status'), /Type/);
  await page.type('#att-text', 'word '.repeat(30));
  assert.strictEqual(await tokens(), 16);
  assert.match(await page.text('#att-status'), /first 16/);
  await page.type('#att-text', 'one two three four');

  // Token selection: click, arrow keys, heatmap cell
  await page.click('.att-token:nth-child(2)');
  assert.strictEqual(await selected(), 'two');
  await page.press('ArrowRight');
  assert.strictEqual(await selected(), 'three');
  await page.press('ArrowLeft');
  assert.strictEqual(await selected(), 'two');
  await page.click('.att-cell[data-row="3"][data-col="0"]');
  assert.strictEqual(await selected(), 'four');
  assert.strictEqual(await page.count('#att-top li'), 3);

  // Heads: buttons and shortcut
  await page.click('[data-head="previous"]');
  assert.strictEqual(await pressedHead(), 'Previous token');
  assert.match(await page.text('#att-top li'), /three/);
  await page.press('h');
  assert.notStrictEqual(await pressedHead(), 'Previous token');

  // Causal mask: switch and shortcut
  await page.click('#att-causal');
  assert.strictEqual(await zeroCells(), 6);
  await page.press('c');
  assert.strictEqual(await zeroCells(), 0);

  // Temperature changes the spread
  await page.setValue('#att-temperature', '0.2');
  const sharp = Number(await page.text('#att-entropy'));
  await page.setValue('#att-temperature', '3');
  assert.ok(Number(await page.text('#att-entropy')) > sharp);
  assert.strictEqual(await page.text('#att-temperature-value'), '3.0');

  // Settings persist
  await page.press('c');
  await page.reload();
  assert.strictEqual(await page.eval('document.querySelector("#att-causal").checked'), true);
  assert.strictEqual(await page.eval('document.querySelector("#att-temperature").value'), '3');
  assert.strictEqual(await page.eval('document.querySelector("#att-text").value'), 'one two three four');
}
