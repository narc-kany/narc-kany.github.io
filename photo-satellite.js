/* The photo satellite: the profile photo, the same file as the simulator's, in a ring of cloud that is a 3D model.
   script.js moves it round the first planet and calls draw(). Until WebGL is ready, and without it, the flat SVG
   version below stands in. */
(() => {
  "use strict";

  const PHOTO = "macos/avatar.webp";

  /* ---------- Flat version ---------- */
  // Puffs: angle in degrees (0 = right, clockwise), distance from the middle, radius. The box is 200 wide, the photo's
  // radius is 67, and the sizes are uneven on purpose: an even ring looks like petals.
  const BODY = [[2, 70, 20], [24, 74, 13], [41, 69, 22], [66, 73, 15], [84, 70, 19], [101, 75, 12], [121, 69, 22], [146, 73, 14], [163, 70, 19], [186, 74, 15], [207, 69, 21], [229, 74, 13], [247, 71, 18], [268, 74, 14], [287, 70, 19], [309, 74, 14], [328, 69, 21], [348, 75, 12]];
  const TUFTS = [[12, 77, 10], [35, 79, 9], [52, 78, 11], [75, 79, 9], [112, 78, 11], [134, 78, 10], [155, 79, 9], [176, 79, 10], [199, 78, 11], [218, 79, 10], [240, 79, 9], [259, 79, 9], [298, 78, 10], [319, 79, 10], [338, 78, 11]];
  // In front, and only on the rim: none at the top, where the hair comes close to the edge
  const WISPS = [[18, 80, 12], [40, 81, 11], [58, 79, 12], [98, 81, 12], [117, 80, 13], [138, 81, 11], [162, 80, 12], [345, 81, 10]];

  const puffs = (list, attrs = "", dx = 0, dy = 0, grow = 0) => list.map(([a, d, r]) => {
    const t = (a * Math.PI) / 180;
    return `<circle cx="${(100 + d * Math.cos(t) + dx).toFixed(1)}" cy="${(100 + d * Math.sin(t) + dy).toFixed(1)}" r="${(r + grow).toFixed(1)}" ${attrs}/>`;
  }).join("");

  /* Light comes from the upper left, where the Sun stands beside this section. Base: one shape, shaded across the whole
     ring. Puff: light that fades out before its edge, so neighbours melt together instead of showing outlines. */
  const svg = (id, body) => `
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}-base" gradientUnits="userSpaceOnUse" x1="40" y1="25" x2="160" y2="180">
          <stop class="ca-mid" offset="0"/><stop class="ca-dark" offset="1"/>
        </linearGradient>
        <radialGradient id="${id}-puff" cx="0.42" cy="0.38" r="0.56">
          <stop class="ca-lit" offset="0"/><stop class="ca-lit" offset="0.35" stop-opacity="0.72"/><stop class="ca-mid" offset="1" stop-opacity="0"/>
        </radialGradient>
        <filter id="${id}-fluff" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="0.085" numOctaves="4" seed="11" result="noise"/>
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="13" xChannelSelector="R" yChannelSelector="G"/>
          <feGaussianBlur stdDeviation="0.9"/>
        </filter>
        <filter id="${id}-soft" x="0" y="0" width="200" height="200" filterUnits="userSpaceOnUse"><feGaussianBlur stdDeviation="3.4"/></filter>
      </defs>
      ${body}
    </svg>`;

  const body = (id) => svg(id, `
    <g class="ca-mist" filter="url(#${id}-soft)">${puffs(BODY, "", 0, 0, 1)}</g>
    <g filter="url(#${id}-fluff)">
      <g class="ca-rim">${puffs(BODY, "", -1.9, -2.2, 0.9)}</g>
      <g fill="url(#${id}-base)">${puffs(BODY)}</g>
      <g fill="url(#${id}-puff)">${puffs(BODY, "", -1.5, -2)}</g>
    </g>`);
  const tufts = (id) => svg(id, `
    <g filter="url(#${id}-fluff)"><g fill="url(#${id}-puff)">${puffs(TUFTS)}</g></g>
    <path class="ca-arc" d="M22.8 108A77.6 77.6 0 0 1 108 22.8" stroke-width="5" opacity="0.6" filter="url(#${id}-soft)"/>`);
  const wisps = (id) => svg(id, `<g filter="url(#${id}-fluff)" fill="url(#${id}-puff)" opacity="0.8">${puffs(WISPS)}</g>`);

  /* ---------- 3D model. The photo's radius is 0.68; the cloud ring runs round it and stays within 1. ---------- */
  const RING = 0.8;
  const AROUND = 240;
  const ACROSS = 44;

  function random(seed) {
    return () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
  }

  /* Cumulus: a thin ring with some ninety balls of different sizes stuck to it. Every point of the mesh is pushed out
     to the surface of the farthest ball in its direction, which gives round lobes with creases between them. */
  function cloudMesh() {
    const rnd = random(20);
    const balls = [];
    for (let i = 0; i < 92; i++) {
      const u = ((i + rnd() * 0.8) / 92) * Math.PI * 2;
      const v = rnd() * Math.PI * 2;
      const r = 0.055 + rnd() ** 1.6 * 0.075;
      const d = RING + Math.cos(v) * 0.06;
      balls.push([d * Math.cos(u), d * Math.sin(u), Math.sin(v) * 0.085, r]);
    }
    const at = [];
    const bulge = [];
    for (let i = 0; i <= AROUND; i++) {
      const u = ((i % AROUND) / AROUND) * Math.PI * 2;
      const c = [RING * Math.cos(u), RING * Math.sin(u), 0];
      for (let k = 0; k <= ACROSS; k++) {
        const v = ((k % ACROSS) / ACROSS) * Math.PI * 2;
        const dir = [Math.cos(v) * Math.cos(u), Math.cos(v) * Math.sin(u), Math.sin(v)];
        let far = 0.075;
        for (const [x, y, z, r] of balls) {
          const o = [x - c[0], y - c[1], z - c[2]];
          const along = o[0] * dir[0] + o[1] * dir[1] + o[2] * dir[2];
          const gap = r * r - (o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - along * along);
          if (gap > 0) far = Math.max(far, along + Math.sqrt(gap));
        }
        // Never over the face, never out of the picture
        if (Math.cos(v) < 0) far = Math.min(far, (RING - 0.655) / -Math.cos(v));
        else far = Math.min(far, (0.99 - RING) / Math.max(0.01, Math.cos(v)));
        at.push([c[0] + dir[0] * far, c[1] + dir[1] * far, dir[2] * far]);
        bulge.push(Math.min(1, Math.max(0, (far - 0.085) / 0.1)));
      }
    }
    const row = ACROSS + 1;
    const data = [];
    const index = [];
    const point = (i, k) => at[((i + AROUND) % AROUND) * row + ((k + ACROSS) % ACROSS)];
    for (let i = 0; i <= AROUND; i++) {
      for (let k = 0; k <= ACROSS; k++) {
        const a = point(i + 1, k), b = point(i - 1, k), c = point(i, k + 1), d = point(i, k - 1);
        const p = [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        const q = [c[0] - d[0], c[1] - d[1], c[2] - d[2]];
        const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
        const l = Math.hypot(...n) || 1;
        data.push(...at[i * row + k], n[0] / l, n[1] / l, n[2] / l, bulge[i * row + k]);
        if (i < AROUND && k < ACROSS) {
          const z = i * row + k;
          index.push(z, z + row, z + 1, z + 1, z + row, z + row + 1);
        }
      }
    }
    return { data: new Float32Array(data), index: new Uint16Array(index) };
  }

  const VERT = `
    attribute vec3 aPos; attribute vec3 aNormal; attribute float aBulge;
    uniform vec4 uTurn; uniform float uGrow;
    varying vec3 vNormal; varying vec3 vAt; varying vec3 vObj; varying float vBulge;
    vec3 turn(vec3 p) {
      p = vec3(p.x * uTurn.x + p.z * uTurn.y, p.y, p.z * uTurn.x - p.x * uTurn.y);
      return vec3(p.x, p.y * uTurn.z - p.z * uTurn.w, p.z * uTurn.z + p.y * uTurn.w);
    }
    void main() {
      vObj = aPos; vBulge = aBulge; vNormal = turn(aNormal);
      vAt = turn(aPos + aNormal * uGrow);
      gl_Position = vec4(vAt.xy * 4.3, -vAt.z, 5.0 - vAt.z);
    }`;
  const FRAG = `
    precision highp float;
    uniform float uPart; uniform float uLight; uniform sampler2D uPhoto;
    varying vec3 vNormal; varying vec3 vAt; varying vec3 vObj; varying float vBulge;
    float hash(vec3 p) { p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float noise(vec3 p) {
      vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
    }
    void main() {
      vec3 rim = mix(vec3(0.224, 1.0, 0.078), vec3(0.992, 0.722, 0.075), uLight);
      float r = length(vObj.xy);
      if (uPart < 0.5) { // glow, in the plane of the ring
        float a = smoothstep(1.24, 0.9, r) * smoothstep(0.6, 0.8, r);
        a *= a * mix(0.5, 0.34, uLight);
        gl_FragColor = vec4(rim * a, a);
        return;
      }
      if (uPart < 1.5) { // photo
        if (r > 0.71) discard;
        vec3 c = texture2D(uPhoto, vObj.xy / 1.36 + 0.5).rgb;
        c *= mix(1.0, 0.5, smoothstep(0.6, 0.69, r)) * mix(0.72, 1.0, abs(vNormal.z));
        c += rim * 0.35 * smoothstep(0.655, 0.685, r);
        gl_FragColor = vec4(c, 1.0);
        return;
      }
      vec3 n = normalize(vNormal);
      vec3 eye = normalize(vec3(0.0, 0.0, 5.0) - vAt);
      float facing = max(0.0, dot(n, eye));
      if (uPart > 2.5) { // mist over the cloud, thinning to nothing at its edge
        float m = noise(vObj * 9.0) * 0.6 + 0.25;
        float a = smoothstep(0.0, 0.75, facing) * m * 0.3;
        gl_FragColor = vec4(mix(vec3(0.1, 0.5, 0.26), vec3(1.0, 1.0, 0.96), uLight) * a, a);
        return;
      }
      vec3 sun = normalize(vec3(-0.55, 0.62, 0.56));
      float fluff = noise(vObj * 16.0) * 0.6 + noise(vObj * 34.0) * 0.4 - 0.5;
      float lit = dot(n, sun) * 0.5 + 0.5;
      lit = clamp(lit * mix(0.5, 1.08, vBulge) + fluff * 0.3, 0.0, 1.0);
      vec3 dark = mix(vec3(0.012, 0.102, 0.055), vec3(0.659, 0.925, 0.788) * 0.9, uLight);
      vec3 mid = mix(vec3(0.035, 0.212, 0.122), vec3(0.835, 0.976, 0.898), uLight);
      vec3 high = mix(vec3(0.09, 0.45, 0.25), vec3(0.97, 1.0, 0.976), uLight);
      vec3 c = lit < 0.5 ? mix(dark, mid, lit * 2.0) : mix(mid, high, lit * 2.0 - 1.0);
      c = mix(c, vec3(1.0, 0.851, 0.478), uLight * smoothstep(0.72, 1.0, dot(n, sun)) * 0.5); // sunlit gold
      float edge = pow(1.0 - facing, 2.6);
      c = mix(c, rim, clamp(edge * mix(0.35, 1.25, smoothstep(-0.5, 0.7, dot(n, sun))), 0.0, 0.95));
      gl_FragColor = vec4(c, 1.0);
    }`;

  function build(gl) {
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    ["aPos", "aNormal", "aBulge"].forEach((name, i) => gl.bindAttribLocation(program, i, name));
    gl.linkProgram(program);
    return program;
  }

  function create(box) {
    box.innerHTML = `
      <span class="ca-flat">
        <span class="ca-layer">${body("cloud-a")}${tufts("cloud-b")}</span>
        <span class="ca-photo"><img src="${PHOTO}" alt="Sivanesh S" width="512" height="512" decoding="async" draggable="false"></span>
        <span class="ca-layer">${wisps("cloud-c")}</span>
      </span>
      <canvas id="photoCanvas" aria-hidden="true"></canvas>`;
    const img = box.querySelector("img");
    const canvas = box.querySelector("canvas");
    let gl = null;
    let parts = null;

    function start() {
      gl ||= canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
      if (!gl || gl.isContextLost()) return;
      const program = build(gl);
      const ext = gl.getExtension("KHR_parallel_shader_compile");
      // As in script.js: asking too early would freeze the page while the driver compiles.
      const check = () => {
        if (gl.isContextLost()) return;
        if (ext && !gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR)) setTimeout(check, 250);
        else if (gl.getProgramParameter(program, gl.LINK_STATUS)) load(program);
        else console.error("Photo satellite:", gl.getProgramInfoLog(program));
      };
      setTimeout(check, 0);
    }

    function load(program) {
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      } catch {
        return; // Opened as a file, the page may not read its own picture: the flat version stays.
      }
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const mesh = cloudMesh();
      const q = 1.25;
      const square = (z, side) => [[-q, -q], [q, -q], [q, q], [-q, -q], [q, q], [-q, q]].flatMap(([x, y]) => [x * side, y, z, 0, 0, side, 0]);
      const buffer = (target, data) => {
        const b = gl.createBuffer();
        gl.bindBuffer(target, b);
        gl.bufferData(target, data, gl.STATIC_DRAW);
        return b;
      };
      const u = (name) => gl.getUniformLocation(program, name);
      parts = {
        program,
        cloud: buffer(gl.ARRAY_BUFFER, mesh.data),
        index: buffer(gl.ELEMENT_ARRAY_BUFFER, mesh.index),
        count: mesh.index.length,
        flat: buffer(gl.ARRAY_BUFFER, new Float32Array([...square(0.012, 1), ...square(-0.012, -1)])),
        turn: u("uTurn"), grow: u("uGrow"), part: u("uPart"), light: u("uLight")
      };
      box.classList.add("is-3d");
      window.dispatchEvent(new Event("resize")); // with reduced motion nothing else would ask for a drawing
    }

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      parts = null;
      box.classList.remove("is-3d");
    });
    canvas.addEventListener("webglcontextrestored", start);
    const ready = () => (img.naturalWidth ? start() : undefined);
    if (img.complete) ready();
    else img.addEventListener("load", ready, { once: true });

    const use = (b) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      [[3, 0], [3, 12], [1, 24]].forEach(([size, at], i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, size, gl.FLOAT, false, 28, at);
      });
    };

    /* yaw and pitch in radians; light: 0 in the dark theme, 1 in daylight */
    function draw(yaw, pitch, light) {
      if (!parts) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * ratio);
      if (!w) return;
      if (canvas.width !== w) canvas.width = canvas.height = w;
      gl.viewport(0, 0, w, w);
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(parts.program);
      gl.uniform4f(parts.turn, Math.cos(yaw), Math.sin(yaw), Math.cos(pitch), Math.sin(pitch));
      gl.uniform1f(parts.light, light);
      gl.uniform1f(parts.grow, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.DEPTH_TEST);

      use(parts.flat);
      gl.uniform1f(parts.part, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.CULL_FACE); // the photo is on both sides, each the right way round
      gl.uniform1f(parts.part, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 12);
      gl.disable(gl.CULL_FACE);

      use(parts.cloud);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, parts.index);
      gl.uniform1f(parts.part, 2);
      gl.drawElements(gl.TRIANGLES, parts.count, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(false);
      gl.uniform1f(parts.part, 3);
      gl.uniform1f(parts.grow, 0.025);
      gl.drawElements(gl.TRIANGLES, parts.count, gl.UNSIGNED_SHORT, 0);
    }

    return { draw };
  }

  window.PhotoSatellite = { create };
})();
