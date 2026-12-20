/* Frameless Galileo spacecraft button: procedural WebGL1 model on a transparent canvas. */
(() => {
  "use strict";

  /* =====================================================================
     1. TINY VECTOR & COLUMN-MAJOR MATRIX MATH HELPERS
     ===================================================================== */
  const V = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    scale: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    },
    lerp: (a, b, t) => [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ]
  };

  function hash3(x, y, z) {
    const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
    return s - Math.floor(s);
  }

  function matMul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[r] * b[c * 4] +
          a[4 + r] * b[c * 4 + 1] +
          a[8 + r] * b[c * 4 + 2] +
          a[12 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }

  function matPerspective(fovy, aspect, near, far) {
    const f = 1.0 / Math.tan(fovy * 0.5);
    const nf = 1.0 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function matLookAt(eye, target, up) {
    const z = V.norm(V.sub(eye, target));
    const x = V.norm(V.cross(up, z));
    const y = V.cross(z, x);
    return new Float32Array([
      x[0], y[0], z[0], 0,
      x[1], y[1], z[1], 0,
      x[2], y[2], z[2], 0,
      -V.dot(x, eye), -V.dot(y, eye), -V.dot(z, eye), 1
    ]);
  }

  function matRotX(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([
      1, 0, 0, 0,
      0, c, s, 0,
      0, -s, c, 0,
      0, 0, 0, 1
    ]);
  }

  function matRotY(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([
      c, 0, -s, 0,
      0, 1, 0, 0,
      s, 0, c, 0,
      0, 0, 0, 1
    ]);
  }

  function matRotZ(a) {
    const c = Math.cos(a), s = Math.sin(a);
    return new Float32Array([
      c, s, 0, 0,
      -s, c, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1
    ]);
  }

  function basisFromDir(dir) {
    const d = V.norm(dir);
    const ref = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
    const u = V.norm(V.cross(d, ref));
    const v = V.cross(d, u);
    return { d, u, v };
  }

  /* =====================================================================
     2. PROCEDURAL 3D GEOMETRY BUILDER (Galileo Spacecraft)
     ===================================================================== */
  function createMeshStore() {
    return { pos: [], norm: [], uv: [], mat: [] };
  }

  function pushVert(m, p, n, uv, matId) {
    m.pos.push(p[0], p[1], p[2]);
    m.norm.push(n[0], n[1], n[2]);
    m.uv.push(uv[0], uv[1]);
    m.mat.push(matId);
  }

  function pushTri(m, wire, a, b, c, uvA, uvB, uvC, matId, smoothNormals = null, addWire = false) {
    const fn = V.norm(V.cross(V.sub(b, a), V.sub(c, a)));
    pushVert(m, a, smoothNormals ? smoothNormals[0] : fn, uvA, matId);
    pushVert(m, b, smoothNormals ? smoothNormals[1] : fn, uvB, matId);
    pushVert(m, c, smoothNormals ? smoothNormals[2] : fn, uvC, matId);
    if (addWire && wire) {
      pushLine(wire, a, b, matId);
      pushLine(wire, b, c, matId);
      pushLine(wire, c, a, matId);
    }
  }

  function pushQuad(m, wire, a, b, c, d, uvA, uvB, uvC, uvD, matId, smoothNormals = null, addWire = true) {
    const n0 = smoothNormals ? [smoothNormals[0], smoothNormals[1], smoothNormals[2]] : null;
    const n1 = smoothNormals ? [smoothNormals[0], smoothNormals[2], smoothNormals[3]] : null;
    pushTri(m, null, a, b, c, uvA, uvB, uvC, matId, n0, false);
    pushTri(m, null, a, c, d, uvA, uvC, uvD, matId, n1, false);
    if (addWire && wire) {
      pushLine(wire, a, b, matId);
      pushLine(wire, b, c, matId);
      pushLine(wire, c, d, matId);
      pushLine(wire, d, a, matId);
    }
  }

  function pushLine(wire, a, b, matId) {
    wire.pos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    wire.mat.push(matId, matId);
  }

  function addTube(m, wire, p0, p1, r0, r1, segs, rings, matId, opts = {}) {
    const {
      crinkle = 0,
      bulge = 0,
      bulgeFreq = 6,
      capStart = false,
      capEnd = false,
      smooth = true,
      wireStep = 2
    } = opts;
    const { u, v } = basisFromDir(V.sub(p1, p0));
    const grid = [];

    for (let ri = 0; ri <= rings; ri++) {
      const t = ri / rings;
      const center = V.lerp(p0, p1, t);
      const row = [];
      const baseR = r0 + (r1 - r0) * t;
      const ringBulge = bulge ? 1 + Math.sin(t * Math.PI * bulgeFreq) * bulge : 1;

      for (let si = 0; si <= segs; si++) {
        const ang = (si / segs) * Math.PI * 2;
        const dir = V.add(V.scale(u, Math.cos(ang)), V.scale(v, Math.sin(ang)));
        let cr = 1;
        if (crinkle > 0 && si < segs) {
          const seamAngle = ang;
          cr += (hash3(center[0] * 7 + Math.cos(seamAngle) * 3, center[1] * 7 + Math.sin(seamAngle) * 3, center[2] * 9) - 0.5) * crinkle;
        }
        const pt = V.add(center, V.scale(dir, baseR * ringBulge * cr));
        row.push({ pt, dir, t, s: si / segs });
      }
      // Close seam identically
      row[segs] = { ...row[0], s: 1 };
      grid.push(row);
    }

    for (let ri = 0; ri < rings; ri++) {
      for (let si = 0; si < segs; si++) {
        const q0 = grid[ri][si];
        const q1 = grid[ri][si + 1];
        const q2 = grid[ri + 1][si + 1];
        const q3 = grid[ri + 1][si];
        const norms = smooth ? [q0.dir, q1.dir, q2.dir, q3.dir] : null;
        const showW = wireStep > 0 && (si % wireStep === 0 || ri === 0 || ri === rings - 1);
        pushQuad(
          m, wire, q0.pt, q1.pt, q2.pt, q3.pt,
          [q0.s, q0.t], [q1.s, q1.t], [q2.s, q2.t], [q3.s, q3.t],
          matId, norms, showW
        );
      }
    }

    if (capStart) {
      for (let si = 0; si < segs; si++) {
        pushTri(m, null, p0, grid[0][si + 1].pt, grid[0][si].pt, [0.5, 0.5], [1, 0], [0, 0], matId);
      }
    }
    if (capEnd) {
      const last = grid[rings];
      for (let si = 0; si < segs; si++) {
        pushTri(m, null, p1, last[si].pt, last[si + 1].pt, [0.5, 0.5], [0, 1], [1, 1], matId);
      }
    }
  }

  function addBox(m, wire, center, axes, size, matId) {
    const [ax, ay, az] = axes;
    const [hx, hy, hz] = [size[0] * 0.5, size[1] * 0.5, size[2] * 0.5];
    const pt = (sx, sy, sz) => [
      center[0] + ax[0] * sx * hx + ay[0] * sy * hy + az[0] * sz * hz,
      center[1] + ax[1] * sx * hx + ay[1] * sy * hy + az[1] * sz * hz,
      center[2] + ax[2] * sx * hx + ay[2] * sy * hy + az[2] * sz * hz
    ];
    const c = [
      pt(-1, -1, -1), pt(1, -1, -1), pt(1, 1, -1), pt(-1, 1, -1),
      pt(-1, -1, 1),  pt(1, -1, 1),  pt(1, 1, 1),  pt(-1, 1, 1)
    ];
    const faces = [
      [4, 5, 6, 7], [1, 0, 3, 2], [0, 4, 7, 3],
      [5, 1, 2, 6], [3, 7, 6, 2], [0, 1, 5, 4]
    ];
    faces.forEach((f) => {
      pushQuad(m, wire, c[f[0]], c[f[1]], c[f[2]], c[f[3]], [0, 0], [1, 0], [1, 1], [0, 1], matId, null, true);
    });
  }

  function addTrussBoom(m, wire, p0, p1, rStart, rEnd, bays, matChord, matStrut) {
    const { u, v } = basisFromDir(V.sub(p1, p0));
    const corners = (t) => {
      const c = V.lerp(p0, p1, t);
      const r = rStart + (rEnd - rStart) * t;
      return [0, 1, 2].map((i) => {
        const ang = (i / 3) * Math.PI * 2 + 0.4;
        return V.add(c, V.add(V.scale(u, Math.cos(ang) * r), V.scale(v, Math.sin(ang) * r)));
      });
    };

    for (let b = 0; b < bays; b++) {
      const c0 = corners(b / bays);
      const c1 = corners((b + 1) / bays);
      for (let i = 0; i < 3; i++) {
        const next = (i + 1) % 3;
        addTube(m, wire, c0[i], c1[i], 0.011, 0.010, 4, 1, matChord, { wireStep: 4 });
        addTube(m, wire, c0[i], c0[next], 0.006, 0.006, 3, 1, matStrut, { wireStep: 0 });
        addTube(m, wire, c0[i], c1[next], 0.0055, 0.0055, 3, 1, matStrut, { wireStep: 0 });
      }
    }
  }

  function addFinnedRTG(m, wire, p0, p1, radius, matBody, matFin) {
    addTube(m, wire, p0, p1, radius, radius * 0.96, 12, 2, matBody, {
      capStart: true, capEnd: true, smooth: true, wireStep: 2
    });
    const { d, u, v } = basisFromDir(V.sub(p1, p0));
    const startF = V.add(p0, V.scale(d, 0.04));
    const endF = V.sub(p1, V.scale(d, 0.03));

    // 8 radial longitudinal GPHS-RTG cooling fins
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const rad = V.add(V.scale(u, Math.cos(ang)), V.scale(v, Math.sin(ang)));
      const a = V.add(startF, V.scale(rad, radius * 0.92));
      const b = V.add(endF, V.scale(rad, radius * 0.90));
      const c = V.add(endF, V.scale(rad, radius * 1.48));
      const dd = V.add(startF, V.scale(rad, radius * 1.50));
      pushQuad(m, wire, a, b, c, dd, [0, 0], [1, 0], [1, 1], [0, 1], matFin, null, true);
    }

    // End ring collars
    addTube(m, wire, p0, V.add(p0, V.scale(d, 0.05)), radius * 1.15, radius * 1.12, 12, 1, 0.0, { capStart: true, wireStep: 3 });
    addTube(m, wire, V.sub(p1, V.scale(d, 0.05)), p1, radius * 1.08, radius * 0.85, 12, 1, 0.0, { capEnd: true, wireStep: 3 });
  }

  function addFoilFlag(m, wire, a, b, c, d, matId) {
    const mid = V.scale(V.add(V.add(a, b), V.add(c, d)), 0.25);
    const bulge = V.add(mid, [0.02, -0.02, 0.03]);
    pushTri(m, wire, a, b, bulge, [0, 0], [1, 0], [0.5, 0.5], matId, null, true);
    pushTri(m, wire, b, c, bulge, [1, 0], [1, 1], [0.5, 0.5], matId, null, true);
    pushTri(m, wire, c, d, bulge, [1, 1], [0, 1], [0.5, 0.5], matId, null, true);
    pushTri(m, wire, d, a, bulge, [0, 1], [0, 0], [0.5, 0.5], matId, null, true);
  }

  function buildGalileo() {
    const opaque = createMeshStore();
    const dish = createMeshStore();
    const wire = { pos: [], mat: [] };
    const waves = createMeshStore();

    const RIB_COUNT = 18;
    const DISH_R_INNER = 0.14;
    const DISH_R_OUTER = 0.90;

    // Slightly asymmetric partially-deployed Galileo umbrella profile
    function dishPoint(rFrac, theta) {
      const ribWave = Math.pow(Math.abs(Math.sin(theta * RIB_COUNT * 0.5)), 1.5);
      const stuckSag = 0.94 + 0.06 * Math.cos(theta * 2.0 + 0.7);
      const scallop = 1.0 - 0.11 * ribWave * Math.pow(rFrac, 1.3);
      const r = (DISH_R_INNER + (DISH_R_OUTER - DISH_R_INNER) * rFrac) * scallop * stuckSag;
      // Deep partially closed parabolic umbrella opening toward +Z
      const droop = 0.035 * ribWave * rFrac;
      const z = 0.03 + 0.43 * Math.pow(rFrac, 1.38) - droop + 0.015 * Math.sin(theta * 3.0) * rFrac;
      return [Math.cos(theta) * r, Math.sin(theta) * r, z];
    }

    // --- A. 18-RIB HIGH-GAIN ANTENNA MESH (semi-translucent outer gores) ---
    const radialSteps = 10;
    const thetaSteps = RIB_COUNT * 4;
    const dishGrid = [];
    for (let ri = 0; ri <= radialSteps; ri++) {
      const rFrac = ri / radialSteps;
      const row = [];
      for (let ti = 0; ti <= thetaSteps; ti++) {
        const theta = (ti / thetaSteps) * Math.PI * 2;
        const pt = dishPoint(rFrac, theta);
        row.push({ pt, rFrac, theta, u: ti / thetaSteps });
      }
      dishGrid.push(row);
    }

    for (let ri = 0; ri < radialSteps; ri++) {
      for (let ti = 0; ti < thetaSteps; ti++) {
        const q0 = dishGrid[ri][ti];
        const q1 = dishGrid[ri][ti + 1];
        const q2 = dishGrid[ri + 1][ti + 1];
        const q3 = dishGrid[ri + 1][ti];
        pushQuad(
          dish, null,
          q0.pt, q1.pt, q2.pt, q3.pt,
          [q0.rFrac, q0.u], [q1.rFrac, q1.u], [q2.rFrac, q2.u], [q3.rFrac, q3.u],
          3.0, null, false
        );
      }
    }

    // Physical extruded 3D parabolic rib struts (all 18 ribs)
    for (let k = 0; k < RIB_COUNT; k++) {
      const theta = (k / RIB_COUNT) * Math.PI * 2;
      const segs = 6;
      for (let s = 0; s < segs; s++) {
        const a = dishPoint(s / segs, theta);
        const b = dishPoint((s + 1) / segs, theta);
        addTube(opaque, wire, a, b, 0.011, 0.0085, 4, 1, 7.0, { wireStep: 0 });
        pushLine(wire, a, b, 7.0);
      }
    }

    // Outer scalloped perimeter rim wire & inner hub ring
    for (let k = 0; k < thetaSteps; k++) {
      const a = dishGrid[radialSteps][k].pt;
      const b = dishGrid[radialSteps][k + 1].pt;
      pushLine(wire, a, b, 7.0);
      if (k % 2 === 0) {
        const ia = dishGrid[5][k].pt;
        const ib = dishGrid[5][k + 2].pt;
        pushLine(wire, ia, ib, 7.0);
      }
    }
    addTube(opaque, wire, [0, 0, -0.02], [0, 0, 0.08], 0.16, 0.15, 18, 1, 1.0, { capStart: true, capEnd: true, wireStep: 3 });

    // --- B. CENTRAL FEED MAST & OCTAGONAL SUBREFLECTOR ---
    addTube(opaque, wire, [0, 0, 0.06], [0, 0, 0.96], 0.095, 0.056, 10, 8, 2.0, {
      crinkle: 0.18, bulge: 0.08, bulgeFreq: 10, smooth: false, wireStep: 2
    });
    // Gold thermal collar near tip
    addTube(opaque, wire, [0, 0, 0.95], [0, 0, 1.08], 0.068, 0.048, 10, 2, 1.0, {
      capEnd: true, crinkle: 0.06, smooth: true, wireStep: 2
    });
    // Base conical gold collar behind subreflector
    addTube(opaque, wire, [0, 0, 1.08], [0, 0, 1.15], 0.042, 0.088, 8, 1, 1.0, { wireStep: 1 });

    // Octagonal subreflector dish
    const subSegs = 8;
    const subZ = 1.17;
    const subR = 0.22;
    for (let i = 0; i < subSegs; i++) {
      const a0 = (i / subSegs) * Math.PI * 2;
      const a1 = ((i + 1) / subSegs) * Math.PI * 2;
      const pIn0 = [Math.cos(a0) * 0.06, Math.sin(a0) * 0.06, subZ - 0.01];
      const pIn1 = [Math.cos(a1) * 0.06, Math.sin(a1) * 0.06, subZ - 0.01];
      const pOut0 = [Math.cos(a0) * subR, Math.sin(a0) * subR, subZ - 0.045];
      const pOut1 = [Math.cos(a1) * subR, Math.sin(a1) * subR, subZ - 0.045];
      pushQuad(opaque, wire, pIn0, pIn1, pOut1, pOut0, [0, 0], [1, 0], [1, 1], [0, 1], 4.0, null, true);
      // Thin structural rib spoke across subreflector
      addTube(opaque, wire, pIn0, pOut0, 0.008, 0.006, 3, 1, 0.0, { wireStep: 0 });
    }
    // Emissive glowing feed aperture beacon core
    addTube(opaque, null, [0, 0, 1.10], [0, 0, 1.16], 0.045, 0.058, 10, 1, 5.0, { capStart: true, capEnd: true });

    // --- C. CENTRAL WRINKLED MLI SPACECRAFT BUS & ENGINE ---
    addTube(opaque, wire, [0, 0, -0.02], [0, 0, -0.44], 0.34, 0.36, 12, 4, 2.0, {
      crinkle: 0.22, bulge: 0.06, bulgeFreq: 6, capStart: true, capEnd: true, smooth: false, wireStep: 2
    });
    // Aft despun MLI bus section
    addTube(opaque, wire, [0, 0, -0.43], [0, 0, -0.78], 0.31, 0.21, 10, 3, 2.0, {
      crinkle: 0.24, capEnd: true, smooth: false, wireStep: 2
    });
    // Gold retention bands wrapping the bus
    addTube(opaque, wire, [0, 0, -0.18], [0, 0, -0.23], 0.355, 0.358, 12, 1, 1.0, { crinkle: 0.05, wireStep: 3 });
    addTube(opaque, wire, [0, 0, -0.52], [0, 0, -0.56], 0.30, 0.295, 10, 1, 1.0, { wireStep: 3 });
    // 400N main engine bell at aft tail
    addTube(opaque, wire, [0, 0, -0.78], [0, 0, -0.96], 0.09, 0.145, 10, 2, 4.0, { smooth: true, wireStep: 2 });
    // Small attitude thruster pods around the bus waist
    addTube(opaque, wire, [-0.14, -0.28, -0.30], [-0.22, -0.38, -0.36], 0.05, 0.075, 8, 1, 0.0, { capEnd: true, wireStep: 4 });
    addTube(opaque, wire, [0.16, -0.26, -0.32], [0.24, -0.35, -0.38], 0.045, 0.07, 8, 1, 0.0, { capEnd: true, wireStep: 4 });

    // --- D. LONG GOLDEN MAGNETOMETER BOOM (Upper-Left, behind dish) ---
    const magStart = [-0.16, 0.24, -0.16];
    const magEnd = [-0.88, 1.72, -0.36];
    addTube(opaque, wire, magStart, magEnd, 0.036, 0.017, 6, 4, 1.0, {
      crinkle: 0.12, capEnd: true, smooth: false, wireStep: 2
    });
    addTrussBoom(opaque, wire, magStart, V.lerp(magStart, magEnd, 0.85), 0.046, 0.025, 6, 1.0, 0.0);
    // Magnetometer tip sensor pod
    addBox(opaque, wire, V.lerp(magStart, magEnd, 0.96), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.07, 0.07, 0.11], 4.0);
    addBox(opaque, wire, V.lerp(magStart, magEnd, 0.65), [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.055, 0.05, 0.06], 1.0);

    // --- E. UPPER-RIGHT RTG BOOM, GOLD FOIL SHROUD & FINNED CANISTER ---
    const rtg1Start = [0.24, 0.18, -0.30];
    const rtg1Mid = [0.92, 0.62, -0.44];
    const rtg1Tip = [1.34, 0.90, -0.52];
    addTube(opaque, wire, rtg1Start, rtg1Mid, 0.052, 0.036, 6, 2, 1.0, { crinkle: 0.14, smooth: false, wireStep: 2 });
    addFoilFlag(opaque, wire, [0.30, 0.26, -0.24], [0.58, 0.44, -0.30], [0.54, 0.22, -0.44], [0.28, 0.14, -0.38], 1.0);
    addFoilFlag(opaque, wire, [0.80, 0.56, -0.38], [1.14, 0.72, -0.46], [1.06, 0.36, -0.58], [0.76, 0.38, -0.48], 1.0);
    addFinnedRTG(opaque, wire, rtg1Mid, rtg1Tip, 0.088, 4.0, 0.0);

    // --- F. LOWER RTG LATTICE BOOM, FOIL BANNER & FINNED CANISTER ---
    const rtg2Start = [0.05, -0.28, -0.38];
    const rtg2Mid = [0.16, -1.08, -0.44];
    const rtg2Tip = [0.21, -1.48, -0.47];
    addTube(opaque, wire, rtg2Start, rtg2Mid, 0.034, 0.025, 6, 3, 1.0, { crinkle: 0.1, smooth: false, wireStep: 2 });
    addTrussBoom(opaque, wire, rtg2Start, rtg2Mid, 0.058, 0.042, 5, 1.0, 0.0);
    addFoilFlag(opaque, wire, [0.10, -0.82, -0.38], [0.36, -1.06, -0.46], [0.22, -1.00, -0.52], [0.08, -0.94, -0.42], 1.0);
    addFinnedRTG(opaque, wire, rtg2Mid, rtg2Tip, 0.086, 4.0, 0.0);

    // --- G. SCIENCE SCAN PLATFORM & CAMERA OPTICS (Right of Bus) ---
    const scanBase = [0.28, 0.05, -0.44];
    const scanPos = [0.76, 0.18, -0.50];
    addTube(opaque, wire, scanBase, scanPos, 0.034, 0.028, 6, 1, 1.0, { wireStep: 3 });
    addBox(opaque, wire, [0.78, 0.18, -0.50], [[0.92, -0.38, 0], [0.38, 0.92, 0], [0, 0, 1]], [0.26, 0.19, 0.24], 4.0);
    // Camera optical barrel & gold hood
    addTube(opaque, wire, [0.78, 0.24, -0.42], [0.85, 0.36, -0.32], 0.055, 0.068, 10, 1, 4.0, { capEnd: true, wireStep: 2 });
    addBox(opaque, wire, [0.64, 0.12, -0.54], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [0.15, 0.22, 0.18], 1.0);
    // Side silver louvered radiator panel
    addBox(opaque, wire, [0.42, -0.02, -0.40], [[0.9, -0.1, 0.4], [0.1, 0.99, 0], [-0.4, 0, 0.9]], [0.24, 0.20, 0.04], 4.0);

    // --- H. LOWER SECONDARY RELAY DISH ---
    const miniCenter = [0.56, -0.38, -0.62];
    const miniAxis = V.norm([0.35, -0.78, -0.25]);
    const { u: mu, v: mv } = basisFromDir(miniAxis);
    const mSegs = 12;
    for (let i = 0; i < mSegs; i++) {
      const a0 = (i / mSegs) * Math.PI * 2;
      const a1 = ((i + 1) / mSegs) * Math.PI * 2;
      const rim0 = V.add(miniCenter, V.add(V.scale(mu, Math.cos(a0) * 0.20), V.scale(mv, Math.sin(a0) * 0.20)));
      const rim1 = V.add(miniCenter, V.add(V.scale(mu, Math.cos(a1) * 0.20), V.scale(mv, Math.sin(a1) * 0.20)));
      const tip = V.add(miniCenter, V.scale(miniAxis, -0.07));
      pushTri(opaque, wire, tip, rim0, rim1, [0.5, 0.5], [0, 0], [1, 0], 8.0, null, i % 2 === 0);
    }
    // Feed tripod strut on mini dish
    addTube(opaque, wire, [0.24, -0.24, -0.52], miniCenter, 0.012, 0.01, 4, 1, 0.0, { wireStep: 0 });
    addTube(opaque, wire, miniCenter, V.add(miniCenter, V.scale(miniAxis, 0.14)), 0.01, 0.012, 4, 1, 4.0, { capEnd: true, wireStep: 0 });

    // --- I. 3D RF TELEMETRY WAVE RINGS (rendered in additive pass along +Z) ---
    for (let r = 0; r < 3; r++) {
      const ringSegs = 40;
      const rad = 0.24;
      const tube = 0.016;
      const zId = r; // encoded in uv.x
      for (let i = 0; i < ringSegs; i++) {
        const a0 = (i / ringSegs) * Math.PI * 2;
        const a1 = ((i + 1) / ringSegs) * Math.PI * 2;
        const in0 = [Math.cos(a0) * (rad - tube), Math.sin(a0) * (rad - tube), 1.24];
        const in1 = [Math.cos(a1) * (rad - tube), Math.sin(a1) * (rad - tube), 1.24];
        const out0 = [Math.cos(a0) * (rad + tube), Math.sin(a0) * (rad + tube), 1.24];
        const out1 = [Math.cos(a1) * (rad + tube), Math.sin(a1) * (rad + tube), 1.24];
        pushQuad(waves, null, in0, in1, out1, out0, [zId, 0], [zId, 0], [zId, 1], [zId, 1], 6.0, null, false);
      }
    }

    return { opaque, dish, wire, waves };
  }

  /* =====================================================================
     3. WEBGL1 SHADERS (Crinkle Foil, Ribbed Dish, Titanium, Holo & RF)
     ===================================================================== */
  const VERT_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    attribute vec2 aUv;
    attribute float aMat;

    uniform mat4 uModel;
    uniform mat4 uVP;
    uniform float uTime;
    uniform float uPulse;
    uniform float uMode; // 0 = solid/dish, 1 = wave ring

    varying vec3 vWorldPos;
    varying vec3 vNorm;
    varying vec2 vUv;
    varying float vMat;
    varying float vWaveAlpha;

    void main() {
      vec3 p = aPos;
      vWaveAlpha = 0.0;

      if (uMode > 0.5) {
        float phase = fract(uTime * 0.48 + aUv.x * 0.333);
        float burst = uPulse > 0.01 ? (1.0 + uPulse * 0.85) : 1.0;
        float radial = 0.55 + phase * 3.8 * burst;
        p.xy *= radial;
        p.z += phase * (1.8 + uPulse * 1.4);
        vWaveAlpha = sin(phase * 3.14159265) * (0.22 + uPulse * 0.65);
      }

      vec4 wp = uModel * vec4(p, 1.0);
      vWorldPos = wp.xyz;
      vNorm = normalize(mat3(uModel) * aNorm);
      vUv = aUv;
      vMat = aMat;
      gl_Position = uVP * wp;
    }
  `;

  const FRAG_SRC = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif

    varying vec3 vWorldPos;
    varying vec3 vNorm;
    varying vec2 vUv;
    varying float vMat;
    varying float vWaveAlpha;

    uniform vec3 uCamPos;
    uniform vec3 uKeyDir;
    uniform vec3 uFillDir;
    uniform float uTime;
    uniform float uPulse;
    uniform float uHover;

    float hash31(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.zyx + 31.32);
      return fract((p.x + p.y) * p.z);
    }

    float noise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(
          mix(hash31(i), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
          mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x),
          f.y
        ),
        mix(
          mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
          mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x),
          f.y
        ),
        f.z
      );
    }

    vec3 bumpNormal(vec3 n, vec3 p, float freq, float amt) {
      float eps = 0.04;
      float h = noise3(p * freq);
      float hx = noise3((p + vec3(eps, 0.0, 0.0)) * freq) - h;
      float hy = noise3((p + vec3(0.0, eps, 0.0)) * freq) - h;
      float hz = noise3((p + vec3(0.0, 0.0, eps)) * freq) - h;
      return normalize(n - vec3(hx, hy, hz) * amt);
    }

    void main() {
      // Wave ring additive pass
      if (vMat > 5.5 && vMat < 6.5) {
        float softEdge = 1.0 - abs(vUv.y * 2.0 - 1.0);
        vec3 wCol = mix(vec3(0.0, 0.95, 1.0), vec3(1.0, 0.82, 0.40), 0.35 + uPulse * 0.45);
        gl_FragColor = vec4(wCol * (0.9 + uPulse * 0.8), vWaveAlpha * softEdge * max(uHover, uPulse));
        return;
      }

      vec3 N = normalize(gl_FrontFacing ? vNorm : -vNorm);
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 Lkey = normalize(uKeyDir);
      vec3 Lfill = normalize(uFillDir);

      vec3 base = vec3(0.5);
      float alpha = 1.0;
      float specPow = 28.0;
      float specAmt = 0.45;
      vec3 specTint = vec3(1.0);
      vec3 emit = vec3(0.0);

      if (vMat < 0.5) {
        // 0: Dark titanium strut / truss
        base = vec3(0.14, 0.17, 0.21);
        specPow = 24.0;
        specAmt = 0.5;
      } else if (vMat < 1.5) {
        // 1: Gold Kapton crinkled thermal foil
        N = bumpNormal(N, vWorldPos, 11.5, 4.2);
        base = mix(vec3(0.76, 0.46, 0.04), vec3(0.98, 0.78, 0.24), noise3(vWorldPos * 9.0));
        specPow = 36.0;
        specAmt = 0.95;
        specTint = vec3(1.0, 0.88, 0.52);
      } else if (vMat < 2.5) {
        // 2: Black wrinkled MLI thermal blanket (bus + feed mast)
        N = bumpNormal(N, vWorldPos, 14.0, 6.4);
        float cr = noise3(vWorldPos * 10.5);
        base = mix(vec3(0.025, 0.035, 0.055), vec3(0.11, 0.15, 0.21), cr);
        specPow = 42.0;
        specAmt = 0.92;
        specTint = vec3(0.72, 0.84, 1.0);
      } else if (vMat < 3.5) {
        // 3: High-Gain Antenna parabolic ribbed wire mesh
        float r = vUv.x;
        float ang = vUv.y * 6.2831853;
        float ribLine = 1.0 - smoothstep(0.0, 0.11, abs(sin(ang * 9.0)));
        float ringLine = 1.0 - smoothstep(0.0, 0.075, abs(sin(r * 44.0)));
        float fineGrid = 1.0 - smoothstep(0.0, 0.14, abs(sin(ang * 36.0))) * smoothstep(0.0, 0.18, abs(sin(r * 88.0)));
        float wireMask = max(ribLine * 0.92, ringLine * 0.68);
        vec3 meshCol = mix(vec3(0.24, 0.26, 0.16), vec3(0.64, 0.56, 0.25), smoothstep(0.08, 0.85, r));
        // Subtle dark copper catchlight on lower-left quadrant
        float warm = smoothstep(0.35, 0.95, r) * smoothstep(0.1, -0.8, vWorldPos.y);
        meshCol = mix(meshCol, vec3(0.78, 0.44, 0.14), warm * 0.48);
        base = mix(meshCol, vec3(0.95, 0.80, 0.34), wireMask * 0.65);
        // Slight real wire-mesh transparency on outer scalloped gores
        float outerGap = smoothstep(0.62, 0.96, r) * (1.0 - wireMask);
        alpha = mix(0.98, 0.58 + fineGrid * 0.18, outerGap * 0.88);
        specPow = 22.0;
        specAmt = 0.55;
        specTint = vec3(1.0, 0.88, 0.48);
      } else if (vMat < 4.5) {
        // 4: Brushed titanium / RTG cylinders / scan platform optics
        float grain = noise3(vec3(vWorldPos.xy * 18.0, vWorldPos.z * 5.0));
        base = mix(vec3(0.26, 0.32, 0.36), vec3(0.56, 0.64, 0.68), grain);
        specPow = 44.0;
        specAmt = 0.85;
        specTint = vec3(0.86, 0.94, 1.0);
      } else if (vMat < 5.5) {
        // 5: Glowing feed horn beacon core
        float throb = 0.78 + 0.22 * sin(uTime * 4.2);
        base = vec3(1.0, 0.95, 0.78);
        emit = mix(vec3(1.0, 0.82, 0.34), vec3(0.0, 0.95, 1.0), uPulse * 0.65) * (1.35 * throb + uPulse * 1.4);
      } else if (vMat < 7.5) {
        // 7: Brass/gold ribs & collars
        base = vec3(0.86, 0.67, 0.26);
        specPow = 48.0;
        specAmt = 0.95;
        specTint = vec3(1.0, 0.92, 0.66);
      } else {
        // 8: Secondary dark relay dish with radial ribs
        base = vec3(0.10, 0.13, 0.17);
        specPow = 32.0;
        specAmt = 0.6;
        specTint = vec3(0.75, 0.88, 1.0);
      }

      float diffKey = max(dot(N, Lkey), 0.0);
      float diffFill = max(dot(N, Lfill), 0.0);
      vec3 Hkey = normalize(Lkey + V);
      vec3 Hfill = normalize(Lfill + V);
      float sKey = pow(max(dot(N, Hkey), 0.0), specPow);
      float sFill = pow(max(dot(N, Hfill), 0.0), 18.0);
      float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);

      vec3 col =
        base * (0.20 + diffKey * 1.08 + diffFill * 0.42) +
        specTint * sKey * specAmt +
        vec3(0.0, 0.88, 1.0) * (sFill * 0.26 + fres * (0.22 + uHover * 0.22)) +
        emit;

      gl_FragColor = vec4(col, alpha);
    }
  `;

  const WIRE_VERT_SRC = `
    attribute vec3 aPos;
    attribute float aMat;
    uniform mat4 uModel;
    uniform mat4 uVP;
    varying float vMat;
    void main() {
      vMat = aMat;
      gl_Position = uVP * (uModel * vec4(aPos, 1.0));
    }
  `;

  const WIRE_FRAG_SRC = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif
    varying float vMat;
    uniform float uHolo;
    uniform float uPulse;
    void main() {
      vec3 col = vMat > 0.5 && vMat < 1.5
        ? vec3(1.0, 0.82, 0.36)
        : vMat > 6.5 && vMat < 7.5
          ? vec3(1.0, 0.78, 0.28)
          : vec3(0.0, 0.95, 1.0);
      float a = mix(0.0, 0.76, uHolo) + uPulse * 0.22;
      gl_FragColor = vec4(col, clamp(a, 0.0, 0.95));
    }
  `;

  /* Linking these shaders can take over half a second. Nothing asks for the result until the driver says it is
     done (KHR_parallel_shader_compile), so the page keeps moving meanwhile. */
  function startProgram(gl, vs, fs) {
    const program = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]].map(([type, src]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    return { program, shaders };
  }

  function whenLinked(gl, programs, done) {
    const ext = gl.getExtension("KHR_parallel_shader_compile");
    if (ext && !programs.every(({ program }) => gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR))) {
      setTimeout(() => whenLinked(gl, programs, done), 250); // each check waits for the GPU process
      return;
    }
    const ok = programs.every(({ program, shaders }) => {
      if (gl.getProgramParameter(program, gl.LINK_STATUS)) return true;
      if (!gl.isContextLost()) console.error("Galileo shaders:", gl.getProgramInfoLog(program), ...shaders.map((sh) => gl.getShaderInfoLog(sh)));
      return false;
    });
    done(ok);
  }

  /* =====================================================================
     4. THE BUTTON
     GalileoButton.create(button, { onOpen }) draws the spacecraft inside an unstyled <button> and returns
     { setActive(on) }. Nothing is drawn while inactive. The size comes from the button's --galileo-size.
     ===================================================================== */
  const HERO_YAW = -0.82;
  const HERO_PITCH = 0.16;
  const HERO_ROLL = -0.09;
  const DRAG_PX = 6; // shorter pointer trips are clicks
  const CAM = [0.0, 0.14, 6.25];
  const VIEW = matLookAt(CAM, [0.12, 0.08, -0.1], [0, 1, 0]);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clampPitch = (v) => Math.max(-1.25, Math.min(1.25, v));

  // Shown when the browser has no WebGL, so the button still works.
  const FALLBACK_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" aria-hidden="true"><path d="M9 9l6 6M7.5 10.5l3-3 6 6-3 3zM3 8l4-4 3 3-4 4zM14 19l4-4 3 3-4 4zM15 9l3-3M16 4a4 4 0 014 4"/></svg>`;

  function createRenderer(gl, mesh, mainProg, wireProg) {
    const buffer = (data) => {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
      return b;
    };
    const upload = (store) => ({
      count: store.mat.length,
      attribs: Object.entries({ aPos: [store.pos, 3], aNorm: [store.norm, 3], aUv: [store.uv, 2], aMat: [store.mat, 1] })
        .filter(([, [data]]) => data)
        .map(([name, [data, size]]) => ({ name, size, buf: buffer(data) }))
    });
    const parts = { opaque: upload(mesh.opaque), dish: upload(mesh.dish), waves: upload(mesh.waves), wire: upload(mesh.wire) };
    const uniform = (prog) => {
      const cache = {};
      return (name) => (name in cache ? cache[name] : (cache[name] = gl.getUniformLocation(prog, name)));
    };
    const u = uniform(mainProg);
    const w = uniform(wireProg);

    function draw(prog, part, mode) {
      part.attribs.forEach(({ name, size, buf }) => {
        const at = gl.getAttribLocation(prog, name);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(at);
        gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
      });
      gl.drawArrays(mode, 0, part.count);
    }

    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0, 0, 0);

    return ({ model, viewProj, t, pulse, hover, tiltX, tiltY }) => {
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      gl.useProgram(mainProg);
      gl.uniformMatrix4fv(u("uModel"), false, model);
      gl.uniformMatrix4fv(u("uVP"), false, viewProj);
      gl.uniform1f(u("uTime"), t);
      gl.uniform1f(u("uPulse"), pulse);
      gl.uniform1f(u("uMode"), 0);
      gl.uniform3f(u("uCamPos"), CAM[0], CAM[1], CAM[2]);
      gl.uniform3f(u("uKeyDir"), -0.62 + tiltY * 0.028, 0.68 - tiltX * 0.025, 0.85);
      gl.uniform3f(u("uFillDir"), 0.85, -0.45, -0.35);
      gl.uniform1f(u("uHover"), hover);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      draw(mainProg, parts.opaque, gl.TRIANGLES);
      draw(mainProg, parts.dish, gl.TRIANGLES);

      // Wireframe flash and radio waves, only while hovered or just clicked
      const signal = Math.max(hover, pulse);
      if (signal < 0.02) return;
      gl.depthMask(false);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE, gl.ONE, gl.ONE);
      gl.useProgram(wireProg);
      gl.uniformMatrix4fv(w("uModel"), false, model);
      gl.uniformMatrix4fv(w("uVP"), false, viewProj);
      gl.uniform1f(w("uHolo"), hover * 0.1);
      gl.uniform1f(w("uPulse"), pulse * 2.4);
      draw(wireProg, parts.wire, gl.LINES);
      gl.useProgram(mainProg);
      gl.uniform1f(u("uMode"), 1);
      draw(mainProg, parts.waves, gl.TRIANGLES);
    };
  }

  function create(btn, { onOpen }) {
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) {
      btn.innerHTML = FALLBACK_ICON;
      btn.addEventListener("click", onOpen);
      return { setActive() {} };
    }
    btn.append(canvas);

    const mesh = warm();
    let render = null; // until the shaders are ready, and while the context is lost
    function prepare() {
      const programs = [startProgram(gl, VERT_SRC, FRAG_SRC), startProgram(gl, WIRE_VERT_SRC, WIRE_FRAG_SRC)];
      setTimeout(whenLinked, 250, gl, programs, (ok) => {
        if (gl.isContextLost()) return; // the restored event starts again
        if (ok) {
          render = createRenderer(gl, mesh, programs[0].program, programs[1].program);
          wake();
        } else {
          btn.innerHTML = FALLBACK_ICON;
        }
      });
    }

    const s = { tiltX: 0, tiltY: 0, goalX: 0, goalY: 0, hover: 0, pulse: 0, yaw: HERO_YAW, pitch: HERO_PITCH, velYaw: 0, velPitch: 0 };
    let drag = null;
    let dragDist = 0;
    let over = false;
    let active = false;
    let rafId = 0;
    let last = 0;

    function wake() {
      if (!active || !render || rafId) return;
      last = performance.now();
      rafId = requestAnimationFrame(frame);
    }

    function frame(now) {
      rafId = 0;
      if (!active || !render) return;
      const still = reducedMotion.matches;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const t = now / 1000;
      const ease = (k) => (still ? 1 : Math.min(1, dt * k));

      const tilt = still ? 0 : 1;
      s.tiltX += (s.goalX * tilt - s.tiltX) * ease(10);
      s.tiltY += (s.goalY * tilt - s.tiltY) * ease(10);
      s.hover += ((over && !still ? 1 : 0) - s.hover) * ease(6);
      s.pulse = still ? 0 : Math.max(0, s.pulse - dt * 0.85);
      if (still) {
        s.velYaw = s.velPitch = 0;
      } else if (!drag) {
        s.yaw += (s.velYaw + Math.sin(t * 0.55) * 0.22) * dt;
        s.pitch = clampPitch(s.pitch + (s.velPitch + Math.cos(t * 0.42) * 0.08) * dt);
        s.velYaw *= Math.pow(0.08, dt);
        s.velPitch *= Math.pow(0.08, dt);
      }

      const floatY = still ? 0 : Math.sin(t * 1.45) * 5;
      canvas.style.transform = `translate3d(0, ${floatY.toFixed(1)}px, 0) scale(${(1 + s.hover * 0.05 + s.pulse * 0.03).toFixed(3)})`;

      const rad = Math.PI / 180;
      const model = matMul(
        matRotY(s.yaw + s.tiltY * rad * 0.55),
        matMul(matRotX(s.pitch - s.tiltX * rad * 0.45), matRotZ(HERO_ROLL))
      );
      const viewProj = matMul(matPerspective(36 * rad, canvas.width / canvas.height, 0.2, 40), VIEW);
      render({ model, viewProj, t, pulse: s.pulse, hover: s.hover, tiltX: s.tiltX, tiltY: s.tiltY });
      if (!still) rafId = requestAnimationFrame(frame);
    }

    new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.round(canvas.clientWidth * dpr);
      if (!size || canvas.width === size) return;
      canvas.width = canvas.height = size;
      wake();
    }).observe(canvas);

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      render = null;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      prepare();
    });
    reducedMotion.addEventListener("change", wake);

    btn.addEventListener("pointerenter", () => {
      over = true;
      wake();
    });
    btn.addEventListener("pointerleave", () => {
      over = false;
      s.goalX = s.goalY = 0;
      wake();
    });
    btn.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, y: e.clientY };
      dragDist = 0;
      btn.setPointerCapture(e.pointerId);
      btn.classList.add("is-dragging");
    });
    btn.addEventListener("pointermove", (e) => {
      if (drag) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag = { x: e.clientX, y: e.clientY };
        dragDist += Math.hypot(dx, dy);
        s.yaw += dx * 0.011;
        s.pitch = clampPitch(s.pitch + dy * 0.011);
        s.velYaw = dx * 0.09;
        s.velPitch = dy * 0.09;
      } else {
        const r = btn.getBoundingClientRect();
        s.goalY = ((e.clientX - r.left) / r.width - 0.5) * 32;
        s.goalX = (0.5 - (e.clientY - r.top) / r.height) * 28;
      }
      wake();
    });
    const endDrag = () => {
      drag = null;
      btn.classList.remove("is-dragging");
    };
    btn.addEventListener("pointerup", endDrag);
    btn.addEventListener("pointercancel", endDrag);

    // Gestures on the spacecraft stay with it: the page behind must not travel.
    btn.addEventListener("wheel", (e) => {
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false });
    btn.addEventListener("touchstart", (e) => e.stopPropagation(), { passive: true });

    // Enter and Space arrive here too, as clicks with detail 0.
    btn.addEventListener("click", (e) => {
      if (e.detail !== 0 && dragDist >= DRAG_PX) return;
      if (reducedMotion.matches) return onOpen();
      s.pulse = 1;
      s.velYaw += 0.85;
      wake();
      setTimeout(onOpen, 320); // long enough to see the signal leave
    });

    prepare();
    return {
      setActive(on) {
        if (on === active) return;
        active = on;
        if (on) wake();
        else over = false;
      }
    };
  }

  let built = null;
  const warm = () => (built = built || buildGalileo());
  const idle = window.requestIdleCallback || ((f) => setTimeout(f, 1500));
  window.addEventListener("load", () => idle(warm, { timeout: 4000 }));

  window.GalileoButton = { create };
})();
