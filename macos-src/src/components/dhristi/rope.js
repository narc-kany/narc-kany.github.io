// Verlet rope with a charm on its end. A line-by-line port of FlexibleRopePhysics in
// Dhristi-Bommai's main.py: same constants, integration, constraint weights, drag reach and
// settle test. Coordinates are local: the anchor is (0, 0), y points down, units are the
// source's pixels at scale 1.

export const CONFIG = {
  charmSize: 130,
  nodes: 14,
  length: 75,
  gravity: 2400, // px/s^2
  damping: 0.988, // velocity kept per step
  iterations: 16,
  fps: 60,
};

export function createRope(config = CONFIG) {
  const N = config.nodes;
  const rope = {
    config,
    N,
    seg: config.length / (N - 1),
    pos: [],
    prev: [],
    dragging: false,
    dragNode: -1,
    dragOffset: [0, 0],
    mouseV: [0, 0],
    sleeping: true,
    settleFrames: 0,
  };
  reset(rope);
  return rope;
}

/* Hang straight down at rest, asleep. */
export function reset(rope) {
  rope.pos = Array.from({ length: rope.N }, (_, i) => [0, i * rope.seg]);
  rope.prev = rope.pos.map((p) => [p[0], p[1]]);
  rope.dragging = false;
  rope.dragNode = -1;
  rope.sleeping = true;
  rope.settleFrames = 0;
}

export const charmPosition = (rope) => rope.pos[rope.N - 1];

/* Angle of the last segment from vertical: positive when the end swings right. */
export function bottomAngle(rope) {
  const a = rope.pos[rope.N - 2];
  const b = rope.pos[rope.N - 1];
  return Math.atan2(b[0] - a[0], Math.max(1e-3, b[1] - a[1]));
}

/* Bead nodes at a quarter, half and three quarters of the rope (main.py draw()). */
export function beadNodes(rope) {
  const N = rope.N;
  return [Math.max(1, Math.floor(N * 0.25)), Math.max(2, Math.floor(N * 0.5)), Math.max(3, Math.floor(N * 0.75))];
}

export function closestNode(rope, x, y) {
  let best = rope.N - 1;
  let min = Infinity;
  for (let i = 1; i < rope.N; i++) {
    const d = Math.hypot(rope.pos[i][0] - x, rope.pos[i][1] - y);
    if (d < min) {
      min = d;
      best = i;
    }
  }
  return best;
}

/* A moving cursor brushing the rope or the charm pushes it; a still cursor does nothing. */
export function hoverBend(rope, x, y, vx, vy, dt) {
  if (rope.dragging || Math.hypot(vx, vy) < 20) return false;
  let touched = false;
  const cursorR = 26;
  for (let i = 1; i < rope.N - 1; i++) {
    const dx = rope.pos[i][0] - x;
    const dy = rope.pos[i][1] - y;
    const d = Math.hypot(dx, dy);
    if (d < cursorR && d > 1e-4) {
      const push = cursorR - d;
      rope.pos[i][0] += (dx / d) * push * 0.75;
      rope.pos[i][1] += (dy / d) * push * 0.75;
      if (Math.abs(vx) > 15) rope.pos[i][0] += vx * dt * 0.45;
      touched = true;
    }
  }
  const [cx, cy] = charmPosition(rope);
  const dist = Math.hypot(x - cx, y - cy);
  const charmR = rope.config.charmSize * 0.5;
  if (dist < charmR) {
    const dx = cx - x;
    const penetration = (charmR - dist) / charmR;
    const nudge = Math.abs(vx) > 15 ? Math.sign(vx) : Math.abs(dx) > 1 ? Math.sign(dx) : 1;
    rope.pos[rope.N - 1][0] += nudge * penetration * 6;
    if (Math.abs(vx) > 15) rope.pos[rope.N - 1][0] += vx * dt * 0.65;
    touched = true;
  }
  if (touched) {
    rope.sleeping = false;
    rope.settleFrames = 0;
  }
  return touched;
}

export function step(rope, dt) {
  if (rope.sleeping && !rope.dragging) return;
  const { gravity, damping, iterations } = rope.config;
  const { pos, prev, N } = rope;

  // 1. Verlet integration; the dragged node is held by the pointer.
  for (let i = 1; i < N; i++) {
    if (rope.dragging && i === rope.dragNode) continue;
    const vx = (pos[i][0] - prev[i][0]) * damping;
    const vy = (pos[i][1] - prev[i][1]) * damping;
    prev[i][0] = pos[i][0];
    prev[i][1] = pos[i][1];
    const g = i === N - 1 ? 1 : 0.7;
    pos[i][0] += vx;
    pos[i][1] += vy + gravity * g * dt * dt;
  }

  // 2. Distance constraints; the charm end is heavier (78/22 split on the last segment).
  for (let k = 0; k < iterations; k++) {
    pos[0][0] = 0;
    pos[0][1] = 0;
    for (let i = 0; i < N - 1; i++) {
      const p1 = pos[i];
      const p2 = pos[i + 1];
      const dx = p2[0] - p1[0];
      const dy = p2[1] - p1[1];
      const d = Math.hypot(dx, dy);
      if (d <= 1e-4) continue;
      const err = (d - rope.seg) / d;
      const p1Fixed = i === 0 || (rope.dragging && i === rope.dragNode);
      const p2Fixed = rope.dragging && i + 1 === rope.dragNode;
      if (p1Fixed && !p2Fixed) {
        p2[0] -= dx * err;
        p2[1] -= dy * err;
      } else if (p2Fixed && !p1Fixed) {
        p1[0] += dx * err;
        p1[1] += dy * err;
      } else if (!p1Fixed && !p2Fixed) {
        const [a, b] = i + 1 === N - 1 ? [0.78, 0.22] : [0.5, 0.5];
        p1[0] += dx * err * a;
        p1[1] += dy * err * a;
        p2[0] -= dx * err * b;
        p2[1] -= dy * err * b;
      }
    }
  }

  // 3. Asleep after 8 quiet steps: slow and hanging nearly straight.
  if (!rope.dragging) {
    let maxSpeed = 0;
    let maxOffset = 0;
    const t = Math.max(dt, 1e-3);
    for (let i = 1; i < N; i++) {
      maxSpeed = Math.max(maxSpeed, Math.hypot((pos[i][0] - prev[i][0]) / t, (pos[i][1] - prev[i][1]) / t));
      maxOffset = Math.max(maxOffset, Math.abs(pos[i][0]));
    }
    rope.settleFrames = maxSpeed < 3 && maxOffset < 2 ? rope.settleFrames + 1 : 0;
    if (rope.settleFrames >= 8) reset(rope);
  }
}

/* Grab the charm (onCharm) or the rope node nearest the pointer. */
export function startDrag(rope, x, y, onCharm) {
  rope.sleeping = false;
  rope.settleFrames = 0;
  rope.dragNode = onCharm ? rope.N - 1 : closestNode(rope, x, y);
  rope.dragging = true;
  rope.dragOffset = [x - rope.pos[rope.dragNode][0], y - rope.pos[rope.dragNode][1]];
  rope.mouseV = [0, 0];
}

/* Follow the pointer, within the rope's reach and never above the anchor. */
export function updateDrag(rope, x, y, vx, vy) {
  if (!rope.dragging) return;
  rope.mouseV = [vx, vy];
  let tx = x - rope.dragOffset[0];
  let ty = y - rope.dragOffset[1];
  const reach = rope.seg * rope.dragNode + 20;
  const dist = Math.hypot(tx, ty);
  if (dist > reach && dist > 1e-4) {
    tx = (tx / dist) * reach;
    ty = (ty / dist) * reach;
  }
  ty = Math.max(8, ty);
  rope.pos[rope.dragNode][0] = tx;
  rope.pos[rope.dragNode][1] = ty;
}

/* Let go: the pointer's velocity becomes the node's, so a throw carries on swinging. */
export function endDrag(rope) {
  if (!rope.dragging) return;
  const dt = 1 / rope.config.fps;
  const n = rope.dragNode;
  rope.prev[n][0] = rope.pos[n][0] - rope.mouseV[0] * dt;
  rope.prev[n][1] = rope.pos[n][1] - rope.mouseV[1] * dt;
  rope.dragging = false;
  rope.dragNode = -1;
}

/* The source's "bless" impulse: a sideways push, stronger toward the charm. */
export function impulse(rope, amount) {
  rope.sleeping = false;
  rope.settleFrames = 0;
  for (let i = 1; i < rope.N; i++) rope.pos[i][0] += amount * (i / rope.N) * 12;
}
