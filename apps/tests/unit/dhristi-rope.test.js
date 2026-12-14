'use strict';
// The hanging charm's rope, ported from Dhristi-Bommai's FlexibleRopePhysics.
const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const load = () => import(pathToFileURL(path.join(__dirname, '..', '..', '..', 'macos-src', 'src', 'components', 'dhristi', 'rope.js')).href);
const run = (r, step, frames) => { for (let i = 0; i < frames; i++) step(r, 1 / 60); };

test('hangs straight at rest and asleep, with beads at a quarter, half and three quarters', async () => {
  const { createRope, charmPosition, beadNodes } = await load();
  const rope = createRope();
  assert.strictEqual(rope.sleeping, true);
  assert.deepStrictEqual(charmPosition(rope), [0, 75]);
  assert.deepStrictEqual(beadNodes(rope), [3, 7, 10]);
});

test('a push swings it both ways, keeps its length and settles back to sleep', async () => {
  const { createRope, impulse, step, charmPosition } = await load();
  const rope = createRope();
  impulse(rope, 2);
  let min = 0;
  let max = 0;
  for (let i = 0; i < 120; i++) {
    step(rope, 1 / 60);
    min = Math.min(min, charmPosition(rope)[0]);
    max = Math.max(max, charmPosition(rope)[0]);
  }
  assert.ok(max > 5 && min < -5, `swings both ways (${min.toFixed(1)}, ${max.toFixed(1)})`);
  // Flexible, so it may fold; each segment keeps its length.
  const stretch = rope.pos.slice(1).map((p, i) => Math.hypot(p[0] - rope.pos[i][0], p[1] - rope.pos[i][1]) / rope.seg);
  assert.ok(stretch.every((s) => s > 0.9 && s < 1.1), 'segments keep their length');
  run(rope, step, 60 * 20);
  assert.strictEqual(rope.sleeping, true, 'asleep again');
  assert.deepStrictEqual(charmPosition(rope), [0, 75]);
});

test('a drag stays within reach and below the anchor, and a throw carries on', async () => {
  const { createRope, startDrag, updateDrag, endDrag, step, charmPosition } = await load();
  const rope = createRope();
  startDrag(rope, 0, 80, true);
  updateDrag(rope, 500, -200, 0, 0);
  const [x, y] = charmPosition(rope);
  assert.ok(Math.hypot(x, y) <= 75 + 20 + 1e-6, 'within reach');
  assert.ok(y >= 8, 'never above the anchor');

  updateDrag(rope, 40, 60, 900, 0);
  endDrag(rope);
  const xs = [];
  for (let i = 0; i < 60; i++) { step(rope, 1 / 60); xs.push(charmPosition(rope)[0]); }
  assert.ok(Math.max(...xs) > 40, 'carries on the way it was thrown');
  assert.ok(Math.min(...xs) < -10, 'swings back past rest');

  // Let go without moving: no throw.
  const still = createRope();
  startDrag(still, 0, 80, true);
  updateDrag(still, 30, 60, 0, 0);
  endDrag(still);
  step(still, 1 / 60);
  assert.ok(charmPosition(still)[0] <= 30, 'a dropped charm does not fly off');
});
