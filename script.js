/* Main page: nine ray-traced planets, each with an Orb glass card holding the basics.
   OPEN on a card shows the full section, which is a .panel in index.html. The Projects and Blogs panels are
   the 3D book shelves (projects-shelf.js); the Galileo spacecraft (galileo-button.js) opens those two as well. */
(() => {
  "use strict";

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* =====================================================================
     1. PLANETS AND THE SECTION SHOWN AT EACH
     ===================================================================== */
  /* Years since June 2018. index.html gets the same number from the simulator's data at build time; this keeps both current. */
  const YEARS = `${Math.floor((new Date().getFullYear() * 12 + new Date().getMonth() - (2018 * 12 + 5)) / 12)}+`;
  document.querySelectorAll(".years").forEach((el) => { el.textContent = YEARS; });

  const PLANETS = [
    {
      id: 0,
      name: "Mercury",
      color: "#c9a896",
      atmo: [0.78, 0.68, 0.62],
      haloStrength: 0.14,
      haloFalloff: 8.0,
      fresnelPower: 3.4,
      fresnelStrength: 0.16,
      spinRate: 0.055,
      rollZ: 0.04,
      basePitch: 0.08,
      flatten: 1.0,
      radFrac: 0.62,
      ring: null,
      moons: [],
      section: {
        bigText: "PROFILE OVERVIEW",
        title: "Profile Overview",
        cardTitle: '<span class="pk-logo"><span class="pk-bird" data-peacock aria-hidden="true"></span><span class="pk-word">SIVANESH</span></span> S',
        text: "Senior AI Engineer at EXL Service, building agentic AI, autonomous systems and LLM platforms for healthcare, insurance and finance.",
        tags: [`${YEARS} years`, "M.Tech AI/ML", "Chennai, India"],
        icon: "person",
        links: ["github", "linkedin", "medium", "email"],
        panel: "panel-profile",
        side: 1
      }
    },
    {
      id: 1,
      name: "Venus",
      color: "#e2a65b",
      atmo: [0.96, 0.72, 0.40],
      haloStrength: 0.42,
      haloFalloff: 5.2,
      fresnelPower: 2.6,
      fresnelStrength: 0.58,
      spinRate: -0.045,
      rollZ: -0.06,
      basePitch: 0.10,
      flatten: 1.0,
      radFrac: 0.58,
      ring: null,
      moons: [],
      section: {
        bigText: "EDUCATION",
        title: "Education",
        text: "M.Tech in AI and Machine Learning from BITS Pilani, after a B.E. in Electrical and Electronics from Anna University.",
        tags: ["BITS Pilani 2025", "Anna University 2018"],
        icon: "degree",
        links: ["linkedin", "medium", "experience"],
        panel: "panel-education",
        side: -1
      }
    },
    {
      id: 2,
      name: "Earth",
      color: "#38d9a9",
      atmo: [0.34, 0.68, 1.0],
      haloStrength: 0.46,
      haloFalloff: 5.4,
      fresnelPower: 2.9,
      fresnelStrength: 0.85,
      spinRate: 0.11,
      rollZ: -0.22,
      basePitch: 0.16,
      flatten: 0.996,
      radFrac: 0.58,
      ring: null,
      moons: [
        { rx: 1.48, ry: 0.28, tilt: -0.18, speed: 0.36, phase: 0.5, size: 0.125, kind: 0, col: [0.76, 0.77, 0.79], glow: [0.70, 0.82, 0.98] }
      ],
      section: {
        bigText: "EXPERIENCE",
        title: "Experience",
        text: "Senior Machine Learning Engineer at EXL, working on LLM agents, RAG and document automation.",
        tags: ["EXL", "TTEC", "Serendebyte"],
        icon: "briefcase",
        links: ["linkedin", "github", "projects"],
        panel: "panel-experience",
        side: 1
      }
    },
    {
      id: 3,
      name: "Mars",
      color: "#ff6b4f",
      atmo: [0.94, 0.52, 0.34],
      haloStrength: 0.26,
      haloFalloff: 6.4,
      fresnelPower: 3.1,
      fresnelStrength: 0.42,
      spinRate: 0.105,
      rollZ: -0.20,
      basePitch: 0.14,
      flatten: 0.994,
      radFrac: 0.60,
      ring: null,
      moons: [
        { rx: 1.32, ry: 0.25, tilt: 0.16, speed: 0.68, phase: 1.4, size: 0.066, kind: 0, col: [0.58, 0.49, 0.43], glow: [0.85, 0.45, 0.32] },
        { rx: 1.56, ry: 0.32, tilt: -0.22, speed: 0.32, phase: 4.1, size: 0.054, kind: 0, col: [0.66, 0.58, 0.52], glow: [0.85, 0.45, 0.32] }
      ],
      section: {
        bigText: "PROJECTS",
        title: "Projects",
        text: "Agent skills, payroll automation, legal GraphRAG, quantum drug discovery, marketing agents and diffusion models.",
        tags: ["PDF Extractor", "DAG Skill", "Payroll", "Dharma", "+5 more"],
        icon: "books",
        links: ["github", "blogs"],
        panel: "shelf-projects",
        side: -1
      }
    },
    {
      id: 4,
      name: "Jupiter",
      color: "#f2a950",
      atmo: [0.94, 0.76, 0.56],
      haloStrength: 0.28,
      haloFalloff: 6.2,
      fresnelPower: 3.0,
      fresnelStrength: 0.34,
      spinRate: 0.19,
      rollZ: -0.05,
      basePitch: 0.08,
      flatten: 0.935,
      radFrac: 0.59,
      ring: null,
      moons: [
        { rx: 1.30, ry: 0.21, tilt: -0.05, speed: 0.62, phase: 0.8, size: 0.078, kind: 1, col: [0.94, 0.78, 0.34], glow: [0.98, 0.74, 0.32] },
        { rx: 1.48, ry: 0.25, tilt: 0.07, speed: 0.42, phase: 3.1, size: 0.070, kind: 2, col: [0.86, 0.83, 0.78], glow: [0.85, 0.80, 0.74] },
        { rx: 1.66, ry: 0.28, tilt: -0.10, speed: 0.26, phase: 5.0, size: 0.102, kind: 0, col: [0.64, 0.59, 0.54], glow: [0.82, 0.74, 0.66] }
      ],
      section: {
        bigText: "PROJECTS",
        title: "Projects",
        card: false, // Mars has the one Projects card; here the planet and the spacecraft have the stage
        panel: "shelf-projects",
        side: 1
      }
    },
    {
      id: 5,
      name: "Saturn",
      color: "#d4bd8f",
      atmo: [0.92, 0.82, 0.64],
      haloStrength: 0.24,
      haloFalloff: 6.6,
      fresnelPower: 3.0,
      fresnelStrength: 0.30,
      spinRate: 0.17,
      rollZ: -0.24,
      basePitch: 0.30,
      flatten: 0.905,
      radFrac: 0.36,
      ring: { inner: 1.24, outer: 2.30, type: 1.0 },
      moons: [
        { rx: 1.48, ry: 0.24, tilt: -0.24, speed: 0.58, phase: 2.0, size: 0.056, kind: 2, col: [0.92, 0.96, 0.98], glow: [0.82, 0.94, 1.0] },
        { rx: 1.66, ry: 0.27, tilt: -0.20, speed: 0.40, phase: 5.2, size: 0.066, kind: 0, col: [0.78, 0.76, 0.74], glow: [0.82, 0.80, 0.75] },
        { rx: 1.84, ry: 0.31, tilt: -0.25, speed: 0.23, phase: 0.9, size: 0.104, kind: 3, col: [0.92, 0.72, 0.40], glow: [0.95, 0.74, 0.38] }
      ],
      section: {
        bigText: "PROJECTS",
        title: "Projects",
        card: false,
        panel: "shelf-projects",
        side: -1
      }
    },
    {
      id: 6,
      name: "Uranus",
      color: "#4deeff",
      atmo: [0.58, 0.90, 0.95],
      haloStrength: 0.34,
      haloFalloff: 5.6,
      fresnelPower: 2.8,
      fresnelStrength: 0.52,
      spinRate: -0.11,
      rollZ: -1.32,
      basePitch: 0.24,
      flatten: 0.977,
      radFrac: 0.46,
      ring: { inner: 1.40, outer: 1.82, type: 2.0 },
      moons: [
        { rx: 1.32, ry: 0.29, tilt: 0.95, speed: 0.60, phase: 1.2, size: 0.056, kind: 2, col: [0.74, 0.80, 0.84], glow: [0.60, 0.86, 0.92] },
        { rx: 1.50, ry: 0.32, tilt: 0.92, speed: 0.40, phase: 3.7, size: 0.068, kind: 2, col: [0.82, 0.87, 0.90], glow: [0.60, 0.86, 0.92] },
        { rx: 1.68, ry: 0.34, tilt: 0.90, speed: 0.26, phase: 5.8, size: 0.064, kind: 0, col: [0.48, 0.52, 0.56], glow: [0.52, 0.76, 0.84] }
      ],
      section: {
        bigText: "BLOGS",
        title: "Blogs",
        text: "Articles on GraphRAG, agent architectures, forecasting and generative models.",
        tags: ["Latent Space", "GraphRAG", "AI agents"],
        icon: "pen",
        links: ["medium", "publications"],
        panel: "shelf-blogs",
        side: 1
      }
    },
    {
      id: 7,
      name: "Neptune",
      color: "#7d8cff",
      atmo: [0.34, 0.58, 1.0],
      haloStrength: 0.42,
      haloFalloff: 5.2,
      fresnelPower: 2.7,
      fresnelStrength: 0.72,
      spinRate: 0.13,
      rollZ: -0.18,
      basePitch: 0.14,
      flatten: 0.983,
      radFrac: 0.58,
      ring: null,
      moons: [
        { rx: 1.32, ry: 0.24, tilt: 0.26, speed: 0.58, phase: 0.5, size: 0.058, kind: 0, col: [0.46, 0.52, 0.62], glow: [0.38, 0.58, 0.98] },
        { rx: 1.52, ry: 0.30, tilt: -0.32, speed: -0.35, phase: 2.8, size: 0.092, kind: 4, col: [0.82, 0.75, 0.74], glow: [0.56, 0.72, 1.0] },
        { rx: 1.74, ry: 0.36, tilt: 0.40, speed: 0.21, phase: 4.9, size: 0.052, kind: 0, col: [0.58, 0.64, 0.74], glow: [0.38, 0.58, 0.98] }
      ],
      section: {
        bigText: "PUBLICATIONS",
        title: "Publications",
        text: "Quantum-enhanced AI for drug discovery in IRJET, and a framework for resilient data infrastructure.",
        tags: ["IRJET", "Latent Space", "U.S. patent filing"],
        icon: "paper",
        links: ["irjet", "medium"],
        panel: "panel-publications",
        side: -1
      }
    },
    {
      id: 8,
      name: "Pluto",
      color: "#e8985c",
      atmo: [0.76, 0.68, 0.64],
      haloStrength: 0.20,
      haloFalloff: 6.8,
      fresnelPower: 3.1,
      fresnelStrength: 0.26,
      spinRate: -0.05,
      rollZ: -0.36,
      basePitch: 0.12,
      flatten: 1.0,
      radFrac: 0.62,
      ring: null,
      moons: [],
      section: {
        bigText: "CONTACT",
        title: "Contact",
        text: "Open to collaboration, research-backed ideas and AI that holds up in the real world.",
        tags: ["Collaboration", "Research"],
        icon: "signal",
        links: ["email", "linkedin", "github", "medium"],
        panel: "panel-contact",
        side: 1
      }
    }
  ];

  /* =====================================================================
     2. WEBGL1 SHADERS (True 3D Ray-Sphere, Rings, Atmospheres & Moons)
     ===================================================================== */
  const VERT_SRC = `
    attribute vec2 aCorner;
    uniform vec2 uCenter;
    uniform float uHalfSize;
    uniform vec2 uRes;
    varying vec2 vLocal;
    void main() {
      vLocal = aCorner;
      vec2 px = uCenter + vec2(aCorner.x, -aCorner.y) * uHalfSize;
      vec2 clip = (px / uRes) * 2.0 - 1.0;
      gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    }
  `;

  // Lets the planets and moons measure one screen pixel, so their rims stay smooth at any size.
  const DERIVATIVES = `
    #ifdef GL_OES_standard_derivatives
      #extension GL_OES_standard_derivatives : enable
    #endif
  `;

  const PLANET_FRAG_SRC = `${DERIVATIVES}
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif

    varying vec2 vLocal;

    uniform float uPlanetId;
    uniform float uTime;
    uniform float uSpin;
    uniform float uRollZ;
    uniform float uPitchX;
    uniform float uFlatten;
    uniform float uRadFrac;
    uniform float uOpacity;
    uniform vec3 uSunDir;
    uniform vec3 uAtmoColor;
    uniform float uHaloStrength;
    uniform float uHaloFalloff;
    uniform float uFresnelPow;
    uniform float uFresnelStr;
    uniform float uRingType;
    uniform float uRingIn;
    uniform float uRingOut;
    uniform float uSunIntensity;
    uniform vec3 uSunTint;
    uniform float uLightMode;

    mat3 rotX(float a) {
      float c = cos(a), s = sin(a);
      return mat3(
        1.0, 0.0, 0.0,
        0.0,   c,   s,
        0.0,  -s,   c
      );
    }

    mat3 rotY(float a) {
      float c = cos(a), s = sin(a);
      return mat3(
          c, 0.0,  -s,
        0.0, 1.0, 0.0,
          s, 0.0,   c
      );
    }

    mat3 rotZ(float a) {
      float c = cos(a), s = sin(a);
      return mat3(
          c,   s, 0.0,
         -s,   c, 0.0,
        0.0, 0.0, 1.0
      );
    }

    float hash31(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.zyx + 31.32);
      return fract((p.x + p.y) * p.z);
    }

    float noise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);

      float n000 = hash31(i + vec3(0.0, 0.0, 0.0));
      float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
      float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
      float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
      float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
      float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
      float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
      float n111 = hash31(i + vec3(1.0, 1.0, 1.0));

      float nx00 = mix(n000, n100, f.x);
      float nx10 = mix(n010, n110, f.x);
      float nx01 = mix(n001, n101, f.x);
      float nx11 = mix(n011, n111, f.x);
      float nxy0 = mix(nx00, nx10, f.y);
      float nxy1 = mix(nx01, nx11, f.y);
      return mix(nxy0, nxy1, f.z);
    }

    float fbm4(vec3 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        v += a * noise3(p);
        p = p * 2.06 + vec3(13.1, 7.7, 5.3);
        a *= 0.5;
      }
      return v;
    }

    float fbm5(vec3 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 5; i++) {
        v += a * noise3(p);
        p = p * 2.03 + vec3(11.3, 17.9, 6.1);
        a *= 0.5;
      }
      return v;
    }

    float craterField(vec3 p, float scale) {
      vec3 sp = p * scale;
      vec3 cell = floor(sp);
      vec3 f = fract(sp);
      float minD = 1.0;
      for (int z = -1; z <= 1; z++) {
        for (int y = -1; y <= 1; y++) {
          for (int x = -1; x <= 1; x++) {
            vec3 g = vec3(float(x), float(y), float(z));
            vec3 c = cell + g;
            vec3 jit = vec3(
              hash31(c + 1.13),
              hash31(c + 2.47),
              hash31(c + 3.81)
            );
            float d = length(g + jit * 0.68 + 0.16 - f);
            minD = min(minD, d);
          }
        }
      }
      float bowl = smoothstep(0.06, 0.36, minD);
      float rd = (minD - 0.38) / 0.075;
      float rim = exp(-rd * rd);
      return mix(0.60, 1.0, bowl) + rim * 0.16;
    }

    float terrainHeight(vec3 sp, float id) {
      if (id < 0.5) {
        return fbm4(sp * 3.8) * 0.65 + craterField(sp, 5.5) * 0.35;
      }
      if (id > 2.5 && id < 3.5) {
        return fbm4(sp * 3.2) * 0.72 + craterField(sp, 4.6) * 0.28;
      }
      if (id > 7.5) {
        return fbm4(sp * 3.4);
      }
      return fbm4(sp * 2.8);
    }

    vec4 sampleRing(float rNorm, float type) {
      if (type < 1.5) {
        float fine = 0.76
          + 0.12 * sin(rNorm * 165.0)
          + 0.08 * sin(rNorm * 340.0)
          + 0.05 * sin(rNorm * 68.0);
        vec3 col = vec3(0.84, 0.76, 0.61);
        float a = 0.0;
        if (rNorm < 1.52) {
          a = smoothstep(1.24, 1.34, rNorm) * 0.34 * fine;
          col = mix(vec3(0.46, 0.42, 0.37), vec3(0.66, 0.59, 0.49), (rNorm - 1.24) / 0.28);
        } else if (rNorm < 1.94) {
          a = 0.90 * fine;
          col = mix(vec3(0.76, 0.67, 0.53), vec3(0.95, 0.88, 0.74), smoothstep(1.52, 1.84, rNorm));
        } else if (rNorm < 2.02) {
          a = 0.07;
          col = vec3(0.28, 0.25, 0.22);
        } else {
          float encke = (rNorm > 2.20 && rNorm < 2.225) ? 0.12 : 1.0;
          float outerFade = 1.0 - smoothstep(2.25, 2.30, rNorm);
          a = 0.68 * fine * encke * outerFade;
          col = mix(vec3(0.80, 0.73, 0.60), vec3(0.64, 0.58, 0.50), (rNorm - 2.02) / 0.28);
        }
        return vec4(col, clamp(a, 0.0, 0.96));
      } else {
        float b1 = exp(-pow(abs(rNorm - 1.46) / 0.014, 2.0)) * 0.28;
        float b2 = exp(-pow(abs(rNorm - 1.56) / 0.010, 2.0)) * 0.36;
        float b3 = exp(-pow(abs(rNorm - 1.66) / 0.020, 2.0)) * 0.26;
        float b4 = exp(-pow(abs(rNorm - 1.76) / 0.012, 2.0)) * 0.46;
        float a = clamp(b1 + b2 + b3 + b4, 0.0, 0.58);
        return vec4(vec3(0.72, 0.91, 0.96), a);
      }
    }

    vec4 over(vec4 dst, vec4 src) {
      return src + dst * (1.0 - src.a);
    }

    void main() {
      float R = uRadFrac;
      float camDist = 5.4;
      vec3 ro = vec3(0.0, 0.0, camDist);
      vec3 rd = normalize(vec3(vLocal, -camDist));

      mat3 invTilt = rotX(-uPitchX) * rotZ(-uRollZ);
      vec3 roL = invTilt * ro;
      vec3 rdL = invTilt * rd;
      vec3 sunL = normalize(invTilt * uSunDir);
      vec3 viewL = normalize(-rdL);

      vec3 invScale = vec3(1.0, 1.0 / uFlatten, 1.0);
      vec3 roS = roL * invScale;
      vec3 rdS = rdL * invScale;

      float A = dot(rdS, rdS);
      float B = dot(roS, rdS);
      float C = dot(roS, roS) - R * R;
      float disc = B * B - A * C;

      #ifdef GL_OES_standard_derivatives
        float edgeAA = clamp(disc / max(fwidth(disc) * 1.25, 1e-6), 0.0, 1.0);
      #else
        float edgeAA = smoothstep(0.0, 0.012 * R * R, disc);
      #endif

      bool hitSphere = disc >= 0.0;
      float tSphere = 1e9;
      if (hitSphere) {
        tSphere = (-B - sqrt(max(disc, 0.0))) / A;
      }

      bool hitRing = false;
      float tRing = 1e9;
      vec3 rPosL = vec3(0.0);
      float rNorm = 0.0;
      if (uRingType > 0.5 && abs(rdL.y) > 0.0006) {
        float tr = -roL.y / rdL.y;
        if (tr > 0.0) {
          vec3 rp = roL + rdL * tr;
          float rr = length(rp.xz) / R;
          if (rr > uRingIn && rr < uRingOut) {
            hitRing = true;
            tRing = tr;
            rPosL = rp;
            rNorm = rr;
          }
        }
      }

      vec4 outCol = vec4(0.0);
      float dist2d = length(vLocal) / R;
      float qLen = length(vLocal);
      vec2 dir2 = vLocal / max(qLen, 0.0001);
      float sunBias = 0.34 + 0.66 * smoothstep(-0.75, 0.85, dot(normalize(vec3(dir2, 0.25)), uSunDir));
      float boxFade = smoothstep(1.0, 0.72, max(abs(vLocal.x), abs(vLocal.y)));
      float halo = exp(-max(dist2d - 0.94, 0.0) * uHaloFalloff) * uHaloStrength * sunBias * boxFade * mix(1.0, 0.7, uLightMode);
      outCol = over(outCol, vec4(uAtmoColor * halo, halo));

      vec4 ringCol = vec4(0.0);
      if (hitRing) {
        vec4 rSample = sampleRing(rNorm, uRingType);
        vec3 srO = rPosL * invScale;
        vec3 srD = sunL * invScale;
        float sA = dot(srD, srD);
        float sB = dot(srO, srD);
        float sC = dot(srO, srO) - R * R;
        float sDisc = sB * sB - sA * sC;
        float shadow = 1.0;
        if (sDisc > 0.0 && sB < 0.0) {
          float pen = sqrt(max(sDisc, 0.0)) / (sqrt(sA) * R);
          shadow = mix(1.0, mix(0.09, 0.3, uLightMode), smoothstep(0.0, mix(0.14, 0.04, uLightMode), pen)); // crisp in daylight
        }
        float ringLit = 0.78 + 0.22 * smoothstep(-0.6, 0.9, dot(normalize(rPosL.xz), normalize(sunL.xz + vec2(0.0001))));
        float fadeEdge = smoothstep(uRingIn, uRingIn + 0.03, rNorm);
        float ra = rSample.a * fadeEdge;
        vec3 rRgb = rSample.rgb * ringLit * shadow;
        // Pale rings would vanish against a pale sky.
        rRgb *= mix(vec3(1.0), uSunTint * (uRingType > 1.5 ? 0.5 : 0.84), uLightMode);
        ringCol = vec4(rRgb * ra, ra);
      }

      if (hitRing && (!hitSphere || tRing > tSphere)) {
        outCol = over(outCol, ringCol);
      }

      if (hitSphere) {
        vec3 pL = roL + rdL * tSphere;
        vec3 nGeom = normalize(pL * invScale * invScale);
        vec3 unitP = normalize(pL * invScale);
        vec3 sp = rotY(-uSpin) * unitP;
        float lat = sp.y;
        float absLat = abs(lat);

        vec3 albedo = vec3(0.5);
        float specMask = 0.0;
        float cloudShadow = 1.0;
        vec3 nightEmit = vec3(0.0);
        vec3 nShade = nGeom;
        float limbDark = 1.0;

        if (uPlanetId < 0.5) {
          float h = fbm5(sp * 3.6);
          float cr = craterField(sp, 5.2);
          float val = clamp(h * 0.65 + (cr - 0.6) * 0.65, 0.0, 1.0);
          albedo = mix(vec3(0.28, 0.25, 0.24), vec3(0.76, 0.72, 0.68), val);
          float hx = terrainHeight(sp + vec3(0.025, 0.0, 0.0), 0.0) - h;
          float hy = terrainHeight(sp + vec3(0.0, 0.025, 0.0), 0.0) - h;
          nShade = normalize(nGeom + vec3(-hx, -hy, 0.0) * 1.4);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.22);
        } else if (uPlanetId < 1.5) {
          float w1 = fbm4(sp * 2.2 + vec3(0.0, uTime * 0.015, 0.0));
          float w2 = fbm5(sp * 3.6 + vec3(w1 * 1.8, -lat * 1.2, w1 * 1.3));
          float band = 0.5 + 0.5 * sin(lat * 8.5 + w2 * 5.2 + w1 * 2.4);
          vec3 darkCloud = vec3(0.56, 0.34, 0.14);
          vec3 midCloud = vec3(0.84, 0.62, 0.34);
          vec3 brightCloud = vec3(0.97, 0.86, 0.64);
          albedo = mix(darkCloud, midCloud, smoothstep(0.15, 0.68, band));
          albedo = mix(albedo, brightCloud, smoothstep(0.52, 0.94, band * 0.65 + w2 * 0.45));
          albedo = mix(albedo, vec3(0.96, 0.88, 0.74), smoothstep(0.65, 0.98, absLat) * 0.45);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.30);
        } else if (uPlanetId < 2.5) {
          float cont = fbm5(sp * 2.15 + vec3(1.2, -0.4, 0.7));
          float fine = fbm4(sp * 6.5);
          float elev = cont * 0.82 + fine * 0.18;
          float ice = smoothstep(0.73, 0.87, absLat + (fine - 0.5) * 0.14);
          if (elev < 0.495) {
            float d = elev / 0.495;
            albedo = mix(vec3(0.025, 0.11, 0.30), vec3(0.06, 0.32, 0.58), smoothstep(0.35, 0.98, d));
            albedo = mix(albedo, vec3(0.14, 0.56, 0.64), smoothstep(0.88, 1.0, d));
            specMask = 1.0 - ice;
          } else {
            float land = (elev - 0.495) / 0.505;
            float arid = smoothstep(0.0, 1.0, 1.0 - abs(absLat - 0.28) / 0.22);
            vec3 forest = mix(vec3(0.09, 0.30, 0.13), vec3(0.24, 0.44, 0.19), clamp(land * 2.2, 0.0, 1.0));
            vec3 desert = mix(vec3(0.74, 0.62, 0.42), vec3(0.56, 0.42, 0.26), land);
            albedo = mix(forest, desert, arid * 0.72);
            albedo = mix(albedo, vec3(0.46, 0.42, 0.40), smoothstep(0.50, 0.78, land));
            albedo = mix(albedo, vec3(0.92, 0.95, 0.98), smoothstep(0.76, 0.94, land));
            float cities = smoothstep(0.56, 0.76, fbm4(sp * 16.0));
            float coastal = smoothstep(0.66, 0.50, elev);
            float citySpark = smoothstep(0.72, 0.95, noise3(sp * 42.0));
            nightEmit = vec3(1.0, 0.74, 0.36) * cities * citySpark * coastal * (1.0 - ice) * 1.4;
          }
          albedo = mix(albedo, vec3(0.94, 0.97, 1.0), ice);

          vec3 cp = rotY(-uSpin * 1.18 - uTime * 0.014) * unitP;
          float cw = fbm4(cp * 3.1 + vec3(3.1, 0.0, 2.4));
          float cd = smoothstep(0.48, 0.72, fbm5(cp * 3.8 + cw * 0.95));
          vec3 cpShadow = rotY(-uSpin * 1.18 - uTime * 0.014) * normalize(unitP + sunL * 0.045);
          float cs = smoothstep(0.50, 0.75, fbm4(cpShadow * 3.8 + cw * 0.95));
          cloudShadow = 1.0 - cs * 0.28;
          albedo = mix(albedo, vec3(0.97, 0.98, 1.0), cd * 0.88);
          specMask *= (1.0 - cd * 0.92);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.24);
        } else if (uPlanetId < 3.5) {
          float h = fbm5(sp * 2.9);
          float cr = craterField(sp, 4.4);
          float val = clamp(h * 0.76 + (cr - 0.65) * 0.45, 0.0, 1.0);
          albedo = mix(vec3(0.32, 0.12, 0.08), vec3(0.78, 0.36, 0.19), smoothstep(0.18, 0.72, val));
          albedo = mix(albedo, vec3(0.90, 0.56, 0.34), smoothstep(0.62, 0.95, val) * 0.6);
          float cap = smoothstep(0.82, 0.92, absLat + (h - 0.5) * 0.09);
          albedo = mix(albedo, vec3(0.94, 0.91, 0.89), cap);
          float hx = terrainHeight(sp + vec3(0.03, 0.0, 0.0), 3.0) - h;
          float hy = terrainHeight(sp + vec3(0.0, 0.03, 0.0), 3.0) - h;
          nShade = normalize(nGeom + vec3(-hx, -hy, 0.0) * 1.15);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.28);
        } else if (uPlanetId < 4.5) {
          float turb = fbm4(sp * vec3(3.2, 7.6, 3.2)) - 0.5;
          float fine = fbm4(sp * vec3(7.0, 14.0, 7.0)) - 0.5;
          float yW = lat + turb * 0.13 + fine * 0.04;
          float b1 = 0.5 + 0.5 * sin(yW * 18.0);
          float b2 = 0.5 + 0.5 * sin(yW * 35.0 + turb * 3.0);
          albedo = mix(vec3(0.54, 0.32, 0.20), vec3(0.92, 0.84, 0.72), b1);
          albedo = mix(albedo, vec3(0.76, 0.52, 0.32), b2 * 0.42);
          float eq = exp(-pow(abs(lat - 0.12) / 0.09, 2.0)) + exp(-pow(abs(lat + 0.16) / 0.08, 2.0));
          albedo = mix(albedo, vec3(0.46, 0.24, 0.14), clamp(eq * 0.48, 0.0, 0.68));
          albedo = mix(albedo, vec3(0.44, 0.40, 0.36), smoothstep(0.60, 0.96, absLat) * 0.65);

          vec3 spotCenter = normalize(vec3(0.86, -0.32, 0.39));
          vec3 dp = sp - spotCenter;
          float sDist = length(vec3(dp.x * 0.85, dp.y * 2.1, dp.z * 1.1));
          float spotMask = 1.0 - smoothstep(0.18, 0.36, sDist);
          float swirl = 0.5 + 0.5 * sin(sDist * 26.0 + atan(dp.y, dp.z) * 2.0);
          vec3 spotCol = mix(vec3(0.72, 0.26, 0.14), vec3(0.90, 0.50, 0.30), swirl * 0.6);
          albedo = mix(albedo, spotCol, spotMask * 0.90);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.34);
        } else if (uPlanetId < 5.5) {
          float turb = fbm4(sp * vec3(2.2, 7.2, 2.2)) - 0.5;
          float b1 = 0.5 + 0.5 * sin((lat + turb * 0.05) * 20.0);
          float b2 = 0.5 + 0.5 * sin((lat + turb * 0.03) * 42.0);
          albedo = mix(vec3(0.70, 0.59, 0.43), vec3(0.93, 0.86, 0.70), b1 * 0.72 + b2 * 0.28);
          albedo = mix(albedo, vec3(0.48, 0.47, 0.40), smoothstep(0.64, 0.96, absLat) * 0.55);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.36);
        } else if (uPlanetId < 6.5) {
          float n = fbm4(sp * vec3(1.8, 4.4, 1.8));
          float band = 0.5 + 0.5 * sin(lat * 8.0 + n * 1.1);
          albedo = mix(vec3(0.38, 0.74, 0.80), vec3(0.74, 0.94, 0.96), band * 0.6 + n * 0.4);
          albedo = mix(albedo, vec3(0.84, 0.97, 0.99), smoothstep(0.42, 0.92, -lat) * 0.36);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.30);
        } else if (uPlanetId < 7.5) {
          float n = fbm4(sp * vec3(3.0, 6.8, 3.0)) - 0.5;
          float band = 0.5 + 0.5 * sin((lat + n * 0.14) * 16.0);
          albedo = mix(vec3(0.09, 0.22, 0.64), vec3(0.28, 0.52, 0.94), band * 0.68 + (n + 0.5) * 0.32);
          float wisp = smoothstep(0.62, 0.84, fbm4(sp * vec3(4.8, 15.0, 4.8)));
          albedo = mix(albedo, vec3(0.82, 0.92, 1.0), wisp * 0.72);
          vec3 darkSpot = normalize(vec3(0.72, -0.24, 0.65));
          float ds = length(vec3((sp.x - darkSpot.x) * 1.2, (sp.y - darkSpot.y) * 2.2, sp.z - darkSpot.z));
          albedo = mix(albedo, vec3(0.05, 0.11, 0.38), (1.0 - smoothstep(0.16, 0.34, ds)) * 0.85);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.32);
        } else {
          float n = fbm5(sp * 2.8);
          float cr = craterField(sp, 4.2);
          albedo = mix(vec3(0.32, 0.23, 0.19), vec3(0.78, 0.64, 0.54), clamp(n * 0.85 + (cr - 0.65) * 0.3, 0.0, 1.0));
          vec3 h1 = normalize(vec3(0.82, 0.06, 0.56));
          vec3 h2 = normalize(vec3(0.90, -0.02, 0.42));
          float hd = min(length(sp - h1), length(sp - h2));
          albedo = mix(albedo, vec3(0.94, 0.90, 0.86), smoothstep(0.46, 0.18, hd) * 0.90);
          limbDark = pow(max(dot(nGeom, viewL), 0.001), 0.26);
        }

        float pRingShadow = 1.0;
        if (uRingType > 0.5 && abs(sunL.y) > 0.001) {
          float ts = -pL.y / sunL.y;
          if (ts > 0.0) {
            vec3 hit = pL + sunL * ts;
            float srr = length(hit.xz) / R;
            if (srr > uRingIn && srr < uRingOut) {
              vec4 rs = sampleRing(srr, uRingType);
              pRingShadow = 1.0 - rs.a * 0.72;
            }
          }
        }

        float ndotl = dot(nShade, sunL);
        float diffuse = smoothstep(-0.08, 0.96, ndotl);
        // Daylight: the sky fills the night side, and the Sun's strength falls with the planet's distance.
        vec3 ambient = mix(vec3(0.045), vec3(0.48, 0.52, 0.59), uLightMode);
        vec3 sunlight = mix(vec3(1.0), uSunTint * (0.5 + 0.5 * uSunIntensity), uLightMode);
        vec3 lit = albedo * (ambient + sunlight * diffuse * 1.12 * cloudShadow * pRingShadow) * mix(limbDark, 1.0, uLightMode * 0.4);

        if (specMask > 0.01) {
          vec3 hVec = normalize(sunL + viewL);
          float spec = pow(max(dot(nGeom, hVec), 0.0), 34.0);
          lit += vec3(1.0, 0.95, 0.86) * spec * specMask * diffuse * pRingShadow * 0.78;
        }

        float nightMask = smoothstep(0.10, -0.26, dot(nGeom, sunL));
        lit += nightEmit * nightMask * (1.0 - uLightMode);

        float fresnel = pow(max(1.0 - max(dot(nGeom, viewL), 0.0), 0.0), uFresnelPow);
        float atmoLight = smoothstep(-0.32, 0.65, dot(nGeom, sunL));
        lit += uAtmoColor * fresnel * uFresnelStr * (0.14 + 0.86 * atmoLight);

        outCol = over(outCol, vec4(lit * edgeAA, edgeAA));
      }

      if (hitRing && hitSphere && tRing < tSphere) {
        outCol = over(outCol, ringCol);
      }

      gl_FragColor = outCol * uOpacity;
    }
  `;

  const MOON_FRAG_SRC = `${DERIVATIVES}
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif

    varying vec2 vLocal;
    uniform float uKind;
    uniform float uSpin;
    uniform float uOpacity;
    uniform float uEclipse;
    uniform vec3 uBaseCol;
    uniform vec3 uGlowCol;
    uniform vec3 uSunDir;
    uniform float uSunIntensity;
    uniform vec3 uSunTint;
    uniform float uLightMode;

    float hash31(vec3 p) {
      p = fract(p * 0.1031);
      p += dot(p, p.zyx + 31.32);
      return fract((p.x + p.y) * p.z);
    }

    float noise3(vec3 p) {
      vec3 i = floor(p);
      vec3 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float n000 = hash31(i);
      float n100 = hash31(i + vec3(1.0, 0.0, 0.0));
      float n010 = hash31(i + vec3(0.0, 1.0, 0.0));
      float n110 = hash31(i + vec3(1.0, 1.0, 0.0));
      float n001 = hash31(i + vec3(0.0, 0.0, 1.0));
      float n101 = hash31(i + vec3(1.0, 0.0, 1.0));
      float n011 = hash31(i + vec3(0.0, 1.0, 1.0));
      float n111 = hash31(i + vec3(1.0, 1.0, 1.0));
      return mix(
        mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
        mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
        f.z
      );
    }

    float fbm3(vec3 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 3; i++) {
        v += a * noise3(p);
        p = p * 2.1 + vec3(7.1, 3.3, 5.9);
        a *= 0.5;
      }
      return v;
    }

    void main() {
      float R = 0.56;
      float d2 = dot(vLocal, vLocal);
      float dist = sqrt(d2) / R;
      float halo = exp(-max(dist - 0.9, 0.0) * 4.5) * 0.24 * smoothstep(1.0, 0.72, max(abs(vLocal.x), abs(vLocal.y)));
      vec4 outCol = vec4(uGlowCol * halo * uEclipse, halo);

      #ifdef GL_OES_standard_derivatives
        float aa = clamp((1.0 - dist) / max(fwidth(dist) * 1.25, 1e-6), 0.0, 1.0);
      #else
        float aa = smoothstep(1.0, 0.96, dist);
      #endif

      if (d2 <= R * R) {
        float z = sqrt(max(R * R - d2, 0.0));
        vec3 n = normalize(vec3(vLocal.x, vLocal.y, z));
        float c = cos(-uSpin), s = sin(-uSpin);
        vec3 sp = vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c);

        float t = fbm3(sp * 3.8);
        vec3 albedo = uBaseCol * mix(0.68, 1.18, t);
        if (uKind > 0.5 && uKind < 1.5) {
          albedo = mix(vec3(0.76, 0.34, 0.12), vec3(0.98, 0.88, 0.36), smoothstep(0.28, 0.72, t));
        } else if (uKind > 1.5 && uKind < 2.5) {
          float line = 1.0 - smoothstep(0.0, 0.09, abs(fbm3(sp * 6.0) - 0.5));
          albedo = mix(albedo, vec3(0.66, 0.58, 0.52), line * 0.36);
        } else if (uKind > 2.5 && uKind < 3.5) {
          albedo = mix(vec3(0.78, 0.54, 0.26), vec3(0.96, 0.78, 0.44), t);
        } else if (uKind > 3.5) {
          albedo = mix(vec3(0.58, 0.62, 0.70), vec3(0.88, 0.76, 0.74), t);
        }

        float ndotl = smoothstep(-0.08, 0.92, dot(n, uSunDir));
        float fres = pow(max(1.0 - max(n.z, 0.0), 0.0), 3.0);
        vec3 ambient = mix(vec3(0.05), vec3(0.48, 0.52, 0.59), uLightMode);
        vec3 sunlight = mix(vec3(1.0), uSunTint * (0.5 + 0.5 * uSunIntensity), uLightMode);
        vec3 col = albedo * (ambient + sunlight * ndotl * 1.12 * uEclipse) + uGlowCol * fres * 0.24 * ndotl * uEclipse;
        outCol = vec4(col * aa, aa) + outCol * (1.0 - aa);
      }

      gl_FragColor = outCol * uOpacity;
    }
  `;

  // The Sun of the light theme: disc, corona, slow shafts of light, and a star's cross once it is far away.
  const SUN_FRAG_SRC = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
    #else
      precision mediump float;
    #endif

    varying vec2 vLocal;
    uniform float uDisc;
    uniform float uPixel;
    uniform float uTime;
    uniform float uSunIntensity;
    uniform vec3 uSunTint;
    uniform float uLightMode;

    void main() {
      float d = length(vLocal);
      float angle = atan(vLocal.y, vLocal.x);
      float fade = smoothstep(1.0, 0.2, d);
      float disc = 1.0 - smoothstep(uDisc - uPixel, uDisc + uPixel, d);
      float within = min(d / uDisc, 1.0);
      float limb = sqrt(1.0 - within * within);

      float outside = max(d - uDisc, 0.0);
      float corona = exp(-outside / (uDisc * 0.55)) * 0.72 + exp(-outside * 4.2) * 0.34 * uSunIntensity;
      // Whole numbers of waves, so there is no seam where the angle wraps round.
      float rays = 0.5 + 0.5 * sin(angle * 7.0 + uTime * 0.05) * sin(angle * 11.0 - uTime * 0.035);
      float shafts = rays * rays * exp(-d * 2.1) * 0.42 * uSunIntensity;
      float far = smoothstep(0.5, 0.2, uSunIntensity);
      vec2 a = abs(vLocal);
      float star = (exp(-a.x * 150.0 - a.y * 8.0) + exp(-a.y * 150.0 - a.x * 8.0)) * far;

      float glow = clamp(corona + shafts + star, 0.0, 1.0) * fade;
      vec3 col = mix(mix(uSunTint, vec3(1.0), 0.3 + glow * 0.5), mix(uSunTint, vec3(1.0, 0.99, 0.95), 0.35 + 0.65 * limb), disc);
      float alpha = max(disc, glow) * uLightMode;
      gl_FragColor = vec4(col * alpha, alpha);
    }
  `;

  function startProgram(gl, fragmentSrc) {
    const program = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, VERT_SRC], [gl.FRAGMENT_SHADER, fragmentSrc]].map(([type, src]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    return { program, shaders };
  }

  /* The planets' shader can take seconds to compile on a first visit. Asking for the result too early would freeze
     the page for all of that time, so this waits until the driver says it is done. */
  function whenLinked(gl, programs, done) {
    if (gl.isContextLost()) return;
    const ext = gl.getExtension("KHR_parallel_shader_compile");
    if (ext && !programs.every(({ program }) => gl.getProgramParameter(program, ext.COMPLETION_STATUS_KHR))) {
      setTimeout(whenLinked, 250, gl, programs, done); // each check waits for the GPU process
      return;
    }
    const failed = programs.filter(({ program }) => !gl.getProgramParameter(program, gl.LINK_STATUS));
    failed.forEach(({ program, shaders }) => console.error("Planet shaders:", gl.getProgramInfoLog(program), ...shaders.map((sh) => gl.getShaderInfoLog(sh))));
    if (!failed.length) done(programs.map(({ program }) => program));
  }

  /* =====================================================================
     3. DOM, WEBGL SETUP & SECTION CARDS
     ===================================================================== */
  const $ = (id) => document.getElementById(id);
  const viewport = $("spaceViewport");
  const viewport3d = $("viewport3d");
  const world = $("world");
  const nebulaLayer = $("nebulaLayer");
  const skyLayer = $("skyLayer");
  const vignetteLayer = document.querySelector(".vignette-layer");
  const starCanvas = $("starCanvas");
  const orbitBackCanvas = $("orbitBackCanvas");
  const planetCanvas = $("planetCanvas");
  const orbitFrontCanvas = $("orbitFrontCanvas");
  const fgCanvas = $("fgDustCanvas");
  const dotNav = $("dotNav");
  const scrollCue = $("scrollCue");
  const detail = document.querySelector(".bs-detail");
  const topNav = $("top-nav");
  const craftBtn = $("galileo");
  const photo = $("photoSatellite");

  const sCtx = starCanvas.getContext("2d");
  const obCtx = orbitBackCanvas.getContext("2d");
  const ofCtx = orbitFrontCanvas.getContext("2d");
  const fCtx = fgCanvas.getContext("2d");

  const GL_OPTIONS = { alpha: true, antialias: true, premultipliedAlpha: true };
  const gl = planetCanvas.getContext("webgl", GL_OPTIONS) || planetCanvas.getContext("experimental-webgl", GL_OPTIONS);

  let planetProg = null;
  let moonProg = null;
  let sunProg = null;
  let quadBuf = null;
  let pLoc = null;
  let mLoc = null;
  let sLoc = null;

  const SUNLIGHT = ["uSunIntensity", "uSunTint", "uLightMode"]; // shared by all three programs

  function locations(prog, uniforms) {
    const loc = { aCorner: gl.getAttribLocation(prog, "aCorner") };
    uniforms.forEach((name) => (loc[name] = gl.getUniformLocation(prog, name)));
    return loc;
  }

  function setupGL() {
    gl.getExtension("OES_standard_derivatives"); // before compiling: the shaders test for it
    const programs = [PLANET_FRAG_SRC, MOON_FRAG_SRC, SUN_FRAG_SRC].map((src) => startProgram(gl, src));
    setTimeout(whenLinked, 0, gl, programs, startGL); // never at once: the rest of this file must have run first
  }

  /* Until this runs, the planets are the simple 2D ones. */
  function startGL(programs) {
    [planetProg, moonProg, sunProg] = programs;
    quadBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    pLoc = locations(planetProg, [
      "uCenter", "uHalfSize", "uRes", "uPlanetId", "uTime", "uSpin", "uRollZ", "uPitchX", "uFlatten", "uRadFrac", "uOpacity",
      "uSunDir", "uAtmoColor", "uHaloStrength", "uHaloFalloff", "uFresnelPow", "uFresnelStr", "uRingType", "uRingIn", "uRingOut",
      ...SUNLIGHT
    ]);
    mLoc = locations(moonProg, ["uCenter", "uHalfSize", "uRes", "uKind", "uSpin", "uOpacity", "uEclipse", "uBaseCol", "uGlowCol", "uSunDir", ...SUNLIGHT]);
    sLoc = locations(sunProg, ["uCenter", "uHalfSize", "uRes", "uDisc", "uPixel", "uTime", ...SUNLIGHT]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    viewport.dataset.planets = "webgl";
    wake();
  }
  if (gl) {
    setupGL();
    // The browser may drop the context (GPU reset, many tabs): use the 2D planets until it returns.
    planetCanvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      planetProg = null;
      moonProg = null;
      sunProg = null;
      delete viewport.dataset.planets;
      wake();
    });
    planetCanvas.addEventListener("webglcontextrestored", () => {
      setupGL();
      resizeAll();
    });
  }

  /* The sky behind the stars, summed as numbers and rounded once. Canvas and CSS gradients are dithered by the
     browser in a regular pattern, and a stack of them shows as faint lines. */
  function generateNebulaDataUrl() {
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 270;
    const ctx = c.getContext("2d");
    const puffs = [
      { x: 0.22, y: 0.18, r: 0.46, rgb: [28, 46, 94], a: 0.28 },
      { x: 0.78, y: 0.80, r: 0.48, rgb: [48, 26, 68], a: 0.22 },
      { x: 0.16, y: 0.24, r: 0.40, rgb: [32, 64, 144], a: 0.18 },
      { x: 0.46, y: 0.44, r: 0.46, rgb: [20, 72, 96], a: 0.15 },
      { x: 0.80, y: 0.30, r: 0.38, rgb: [74, 34, 120], a: 0.16 },
      { x: 0.62, y: 0.74, r: 0.40, rgb: [24, 52, 114], a: 0.15 },
      { x: 0.26, y: 0.72, r: 0.32, rgb: [104, 52, 86], a: 0.11 }
    ];
    const image = ctx.createImageData(c.width, c.height);
    const ratio = c.height / c.width;
    const tilt = { cos: Math.cos(-0.42), sin: Math.sin(-0.42) };
    for (let i = 0; i < c.width * c.height; i++) {
      const x = (i % c.width) / c.width;
      const y = Math.floor(i / c.width) / c.height;
      const sky = [2, 4, 10];
      const blend = (rgb, strength, alpha) => {
        for (let k = 0; k < 3; k++) sky[k] += (rgb[k] * strength - sky[k]) * alpha * strength;
      };
      puffs.forEach((p) => blend(p.rgb, Math.max(0, 1 - Math.hypot(x - p.x, (y - p.y) * ratio) / p.r), p.a));
      // The Milky Way: a tilted band across the middle
      const across = (y - 0.5) * ratio * tilt.cos - (x - 0.5) * tilt.sin;
      blend([155, 190, 240], Math.max(0, 1 - Math.abs(across) / 0.146), 0.062);
      image.data.set([...sky.map(Math.round), 255], i * 4);
    }
    ctx.putImageData(image, 0, 0);
    return c.toDataURL();
  }

  nebulaLayer.style.backgroundImage = `url(${generateNebulaDataUrl()})`;

  /* --- DAYLIGHT ---
     The light theme lights the Sun. Its strength and the sky's colour follow each planet's real distance (in AU),
     eased so that even Pluto stays readable. One row per planet. */
  const DAYLIGHT = [
    { au: 0.39, intensity: 1.35, disc: 0.15, sky: ["#fff0cc", "#f7cb75"], tint: [1.0, 0.84, 0.42] },
    { au: 0.72, intensity: 1.18, disc: 0.118, sky: ["#ffebc2", "#efc47b"], tint: [1.0, 0.8, 0.4] },
    { au: 1.0, intensity: 1.0, disc: 0.092, sky: ["#eef6ff", "#cfe4fb"], tint: [1.0, 0.9, 0.6] },
    { au: 1.52, intensity: 0.82, disc: 0.07, sky: ["#f4e5d8", "#dec2ae"], tint: [1.0, 0.86, 0.66] },
    { au: 5.2, intensity: 0.58, disc: 0.044, sky: ["#e2e8f2", "#c3cfe0"], tint: [1.0, 0.93, 0.78] },
    { au: 9.58, intensity: 0.45, disc: 0.032, sky: ["#dae0eb", "#b6c3d6"], tint: [1.0, 0.94, 0.82] },
    { au: 19.2, intensity: 0.34, disc: 0.022, sky: ["#d1e0ee", "#a6bfd6"], tint: [0.98, 0.97, 0.9] },
    { au: 30.05, intensity: 0.26, disc: 0.016, sky: ["#c4d3ea", "#90a8cc"], tint: [0.97, 0.97, 0.94] },
    { au: 39.48, intensity: 0.2, disc: 0.01, sky: ["#b8c5dc", "#8092b3"], tint: [1.0, 0.97, 0.92] }
  ].map((row) => ({ ...row, sky: row.sky.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))) }));
  const LIGHT_SECONDS = 0.7;
  const isLight = () => document.documentElement.dataset.theme === "light";
  const mix = (a, b, part) => a + (b - a) * part;
  const smooth = (part) => part * part * (3 - 2 * part);

  let lightLevel = isLight() ? 1 : 0; // runs evenly to the theme's end in LIGHT_SECONDS
  let skyDrawn = "";
  const sun = { light: 0, intensity: 1, tint: [1, 1, 1], x: 0, y: 0, disc: 0, dir: [0, 0, 1] };
  window.addEventListener("themechange", () => wake());

  function updateDaylight(progress, dt, still) {
    const goal = isLight() ? 1 : 0;
    const step = still ? 1 : dt / LIGHT_SECONDS;
    lightLevel += clamp(goal - lightLevel, -step, step);
    sun.light = smooth(lightLevel);

    const before = Math.min(Math.floor(progress), DAYLIGHT.length - 2);
    const part = progress - before;
    const [a, b] = [DAYLIGHT[before], DAYLIGHT[before + 1]];
    sun.intensity = mix(a.intensity, b.intensity, part);
    sun.tint = a.tint.map((v, i) => mix(v, b.tint[i], part));
    sun.disc = mix(a.disc, b.disc, part) * Math.min(vw, vh);
    // The Sun stands on the side away from the card, and lights the planets from there.
    const side = mix(PLANETS[before].section.side, PLANETS[before + 1].section.side, smooth(part));
    sun.x = vw * (0.5 - side * (layout.desktop ? 0.31 : 0.33)) - smoothMX * 10;
    sun.y = vh * (layout.desktop ? 0.25 : 0.16) - smoothMY * 8;
    const dark = normalizeVec3(-0.68 - smoothMX * 0.14, 0.34 - smoothMY * 0.12, 0.65);
    const day = normalizeVec3(-side * 0.7, 0.42, 0.6);
    sun.dir = normalizeVec3(...dark.map((v, i) => mix(v, day[i], sun.light)));

    nebulaLayer.style.visibility = lightLevel === 1 ? "hidden" : "";
    vignetteLayer.style.opacity = (1 - sun.light).toFixed(3);
    skyLayer.style.opacity = sun.light.toFixed(3);
    if (!lightLevel) return;
    const sky = [0, 1].map((k) => `rgb(${a.sky[k].map((v, i) => Math.round(mix(v, b.sky[k][i], part)))})`).join(", ");
    if (sky !== skyDrawn) skyLayer.style.background = `linear-gradient(${(skyDrawn = sky)})`;
  }

  /* Drawn first, so it hangs behind the planets in their own canvas. */
  function drawSun(t) {
    if (!sun.light) return;
    const half = sun.disc * 4 + Math.min(vw, vh) * (0.16 + 0.42 * sun.intensity);
    if (!sunProg) {
      const g = obCtx.createRadialGradient(sun.x, sun.y, sun.disc, sun.x, sun.y, half * 0.6);
      const rgb = sun.tint.map((v) => Math.round(v * 255));
      g.addColorStop(0, `rgba(${rgb}, 0.9)`);
      g.addColorStop(0.08, `rgba(${rgb}, 0.45)`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      obCtx.globalAlpha = sun.light;
      obCtx.fillStyle = g;
      obCtx.fillRect(sun.x - half, sun.y - half, half * 2, half * 2);
      obCtx.globalAlpha = 1;
      return;
    }
    gl.useProgram(sunProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(sLoc.aCorner);
    gl.vertexAttribPointer(sLoc.aCorner, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(sLoc.uCenter, sun.x, sun.y);
    gl.uniform1f(sLoc.uHalfSize, half);
    gl.uniform2f(sLoc.uRes, vw, vh);
    gl.uniform1f(sLoc.uDisc, sun.disc / half);
    gl.uniform1f(sLoc.uPixel, 0.75 / half);
    gl.uniform1f(sLoc.uTime, t);
    setSunlight(sLoc);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function setSunlight(loc) {
    gl.uniform1f(loc.uSunIntensity, sun.intensity);
    gl.uniform3f(loc.uSunTint, ...sun.tint);
    gl.uniform1f(loc.uLightMode, sun.light);
  }

  /* Left text-free dots */
  const dots = PLANETS.map((planet, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dot-btn";
    btn.style.setProperty("--dc", planet.color);
    btn.setAttribute("aria-label", `${planet.name} — ${planet.section.title}`);
    btn.addEventListener("click", () => jumpToPlanet(idx));
    dotNav.appendChild(btn);
    return btn;
  });

  /* Quick links on the cards. Icons are the <symbol>s at the top of index.html. */
  const LINKS = {
    github: { label: "GitHub", href: "https://github.com/narc-kany" },
    linkedin: { label: "LinkedIn", href: "https://www.linkedin.com/in/sivaneshs" },
    medium: { label: "Latent Space on Medium", href: "https://medium.com/latent-space" },
    email: { label: "Email", href: "mailto:sivanesh.developer69@gmail.com" },
    irjet: { label: "Bhogar paper in IRJET (PDF)", icon: "paper", href: "https://www.irjet.net/archives/V12/i8/IRJET-V12I849.pdf" },
    experience: { label: "Go to Experience", icon: "briefcase", href: "#experience" },
    projects: { label: "Go to Projects", icon: "books", href: "#projects" },
    blogs: { label: "Go to Blogs", icon: "pen", href: "#blogs" },
    publications: { label: "Go to Publications", icon: "paper", href: "#publications" }
  };
  const iconSvg = (name) => `<svg aria-hidden="true"><use href="#icon-${name}" /></svg>`;

  function quickLink(id) {
    const { label, href, icon = id } = LINKS[id];
    const target = href.startsWith("https:") ? ' target="_blank" rel="noopener noreferrer"' : "";
    return `<a class="ux-social-btn magnetic" href="${href}" aria-label="${label}" title="${label}"${target}>${iconSvg(icon)}</a>`;
  }

  /* Every planet gets an outlined title in depth, and an Orb glass card unless its section says card: false. */
  const worldSections = PLANETS.map((planet, idx) => {
    const sec = planet.section;

    const textWrap = document.createElement("div");
    textWrap.className = "item text-item";
    textWrap.setAttribute("aria-hidden", "true");
    const big = document.createElement("div");
    big.className = `big-text${sec.bigText.length > 9 ? " is-long" : ""}`;
    big.dataset.text = sec.bigText;
    big.append(...[...sec.bigText].map((ch) => Object.assign(document.createElement("span"), { textContent: ch })));
    textWrap.appendChild(big);
    world.append(textWrap);
    if (sec.card === false) return { idx, side: sec.side, textWrap, big };

    const cardWrap = document.createElement("div");
    cardWrap.className = "item card-item";
    cardWrap.inert = true;
    const heading = idx === 0 ? 'h1 aria-label="Sivanesh S"' : "h2";
    cardWrap.innerHTML = `
      <article class="ux-parent" data-planet="${idx}">
        <div class="ux-card">
          <div class="ux-logo" aria-hidden="true">
            ${'<span class="ux-circle"></span>'.repeat(4)}
            <span class="ux-circle">${iconSvg(sec.icon)}</span>
          </div>
          <div class="ux-glass" aria-hidden="true"></div>
          <div class="ux-content">
            <${heading} class="ux-title">${sec.cardTitle || sec.title}</${heading.slice(0, 2)}>
            <p class="ux-text">${sec.text}</p>
            <ul class="ux-tags">${sec.tags.map((tag) => `<li>${tag}</li>`).join("")}</ul>
          </div>
          <div class="ux-bottom">
            <div class="ux-social">${sec.links.map(quickLink).join("")}</div>
            <div class="ux-more">
              <button type="button" class="ux-more-btn magnetic" aria-haspopup="dialog" aria-label="Open ${sec.title}">Open ${iconSvg("chevron")}</button>
            </div>
          </div>
        </div>
      </article>`;
    const more = cardWrap.querySelector(".ux-more-btn");
    more.addEventListener("click", () => openPanel(sec.panel, more));

    world.append(cardWrap);
    return { idx, side: sec.side, textWrap, big, cardWrap, scroller: cardWrap.querySelector(".ux-content") };
  });

  /* =====================================================================
     4. LAYOUT, STARFIELD, METEORS, WARP STREAKS & FOREGROUND BOKEH DUST
     ===================================================================== */
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  const layout = { desktop: true, R: 200, cy: 400, shift: 0, cardX: { "1": 0, "-1": 0 }, cardY: 0, craftX: 0, craftSize: 0, stages: [] };
  const photoMoon = { rx: 1.5, ry: 0.5, tilt: -0.2, phase: window.innerWidth > 640 ? 2.75 : 0.2, speed: 0, size: 128 };

  /* Cards stay clear of the planet, the dots and the theme switch on the left, the top bar and whatever is docked
     at the bottom. */
  function computeLayout() {
    const bar = document.body.classList.contains("hud-visible") ? $("portfolio-hud").offsetHeight : 0;
    const bottom = vh - bar - (bar ? 24 : 78);
    const half = vw / 2;
    let cardW;
    let cardH;
    let stage; // where the planet stands when no card shares the screen
    layout.desktop = vw > 860 || (vw > 640 && vw > vh * 1.2); // or a phone on its side
    if (layout.desktop) {
      const top = 96;
      const gap = 40;
      const rail = 92; // the dots and the theme switch on the left
      const edge = 44; // nothing but air on the right
      const R = clamp(Math.min(vw * 0.19, (bottom - top) * 0.34), 70, 225);
      const room = half - R - gap - rail;
      cardW = clamp(vw * 0.28, 300, 390);
      layout.R = R;
      layout.cy = (top + bottom) / 2;
      // Only on narrower screens does the planet step aside to make room.
      layout.shift = Math.max(0, cardW - room);
      [1, -1].forEach((side) => {
        const inner = R + gap - layout.shift;
        const outer = half - (side > 0 ? edge : rail);
        layout.cardX[side] = side * Math.min((inner + outer) / 2, inner + cardW / 2 + 30);
      });
      layout.cardY = layout.cy - vh / 2;
      cardH = bottom - top;
      // The spacecraft flies on the planet's free side.
      layout.craftSize = clamp(Math.min(vw * 0.27, (bottom - top) * 0.78), 150, 400);
      layout.craftX = Math.min(R + layout.shift + layout.craftSize * 0.5, half - rail - layout.craftSize / 2);
      // In the middle, or only as far aside as the spacecraft needs.
      stage = { R, cy: layout.cy, shift: Math.max(0, R + layout.craftSize * 0.5 - layout.craftX), craftX: layout.craftX, craftY: layout.cy };
    } else {
      const top = 88;
      const low = vh - bar - 82; // the theme switch stands in the corner, where a wide card would reach it
      const R = clamp(Math.min(vw * 0.2, (bottom - top) * 0.12), 34, 120);
      layout.R = R;
      layout.cy = top + R;
      layout.shift = 0;
      layout.cardX[1] = layout.cardX[-1] = 0;
      const cardTop = layout.cy + R + 18;
      layout.cardY = (cardTop + low) / 2 - vh / 2;
      cardW = Math.min(vw - 88, 390);
      cardH = low - cardTop;
      layout.craftSize = clamp(R * 1.9, 84, 190);
      layout.craftX = Math.min(R + layout.craftSize * 0.38, half - 8 - layout.craftSize / 2);
      // Larger and lower, with the spacecraft below it.
      const big = clamp(Math.min(vw * 0.24, (low - top - layout.craftSize) * 0.3), R, 170);
      const gap = Math.max(0, (low - top - big * 2 - layout.craftSize) / 3);
      const cy = top + gap * 1.2 + big;
      stage = { R: big, cy, shift: 0, craftX: Math.min(layout.craftX, half - 48 - layout.craftSize / 2), craftY: cy + big + gap * 0.6 + layout.craftSize / 2 };
    }
    /* The profile photo is a moon of the first planet. Its orbit leaves room for the dots on the left, or for both
       edges of a narrow screen, and leans away from the heading. */
    photoMoon.size = layout.desktop ? Math.min(clamp(vw * 0.104, 128, 156), (bottom - 96) * 0.36) : clamp(vw * 0.24, 84, 100);
    const reach = half - layout.shift - photoMoon.size * 0.58 - (layout.desktop ? 92 : 4);
    photoMoon.rx = Math.min(layout.R + photoMoon.size / 2 + 34, reach) / layout.R;
    photo.style.setProperty("--size", `${photoMoon.size.toFixed(0)}px`);
    const withCard = { R: layout.R, cy: layout.cy, shift: layout.shift, craftX: layout.craftX, craftY: layout.cy };
    layout.stages = worldSections.map(({ cardWrap }) => (cardWrap ? withCard : stage));
    world.style.setProperty("--card-w", `${cardW.toFixed(0)}px`);
    world.style.setProperty("--card-h", `${cardH.toFixed(0)}px`);
    // Without the height for every card's basics, the depth rings and the tags give way to the text.
    world.classList.remove("is-short");
    world.classList.toggle("is-short", worldSections.some(({ scroller }) => scroller && scroller.scrollHeight > scroller.clientHeight + 1));
    craftBtn.style.setProperty("--galileo-size", `${layout.craftSize.toFixed(0)}px`);
  }

  const STAR_COLORS = ["#cfe2ff", "#ffffff", "#fff8ea", "#ffe0b8", "#b9d4ff"];
  const stars = [];
  const fgDust = [];
  const meteors = [];

  function initParticles() {
    stars.length = 0;
    fgDust.length = 0;

    for (let i = 0; i < 240; i++) {
      stars.push({
        x: Math.random(), y: Math.random(),
        r: 0.4 + Math.random() * 0.85,
        a: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.5 + Math.random() * 1.1,
        depth: 0.25,
        color: STAR_COLORS[i % STAR_COLORS.length],
        spike: false
      });
    }
    for (let i = 0; i < 130; i++) {
      stars.push({
        x: Math.random(), y: Math.random(),
        r: 0.9 + Math.random() * 1.35,
        a: 0.48 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.8 + Math.random() * 1.9,
        depth: 0.58,
        color: STAR_COLORS[i % STAR_COLORS.length],
        spike: false
      });
    }
    for (let i = 0; i < 24; i++) {
      stars.push({
        x: Math.random(), y: Math.random(),
        r: 1.4 + Math.random() * 1.4,
        a: 0.72 + Math.random() * 0.28,
        phase: Math.random() * Math.PI * 2,
        twinkle: 1.2 + Math.random() * 2.0,
        depth: 0.95,
        color: STAR_COLORS[i % 3],
        spike: i < 10
      });
    }
    for (let i = 0; i < 28; i++) {
      fgDust.push({
        x: Math.random(), y: Math.random(),
        vx: (Math.random() - 0.5) * 0.008,
        vy: -0.004 - Math.random() * 0.008,
        r: 1.4 + Math.random() * 3.8,
        a: 0.07 + Math.random() * 0.14,
        depth: 0.7 + Math.random() * 0.7,
        tint: i % 3 === 0 ? "180,220,255" : "255,250,240"
      });
    }
  }

  function resizeAll() {
    const rect = viewport.getBoundingClientRect();
    vw = rect.width;
    vh = rect.height;
    // Every canvas fills the viewport and gets one buffer pixel per screen pixel, so CSS never stretches it.
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    [starCanvas, orbitBackCanvas, planetCanvas, orbitFrontCanvas, fgCanvas].forEach((c) => {
      c.width = Math.round(vw * dpr);
      c.height = Math.round(vh * dpr);
      if (c !== planetCanvas) c.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    if (gl) gl.viewport(0, 0, planetCanvas.width, planetCanvas.height);
    computeLayout();
    wake();
  }

  let nextMeteorTime = 3.0;

  function drawStarsAndDust(t, dt, pmx, pmy, progress, velocity, still) {
    sCtx.clearRect(0, 0, vw, vh);
    fCtx.clearRect(0, 0, vw, vh);

    const cx = vw * 0.5;
    const cy = vh * 0.5;
    const warpStrength = still ? 0 : Math.min(Math.abs(velocity) * 0.07, 0.4);

    // By day the stars only come out far from the Sun, from Saturn on.
    const starlight = mix(1, smooth(clamp((progress - 4.4) / 3.6, 0, 1)) * 0.9, sun.light);

    const streaks = ["#00f3ff", PLANETS[activeIndex].color];

    for (let i = 0; i < stars.length && starlight > 0.01; i++) {
      const s = stars[i];
      const twinkle = 0.72 + 0.28 * Math.sin(t * s.twinkle + s.phase);
      const x = ((s.x * vw - pmx * 84 * s.depth) % vw + vw) % vw;
      const y = ((s.y * vh - pmy * 58 * s.depth - progress * 22 * s.depth) % vh + vh) % vh;
      const alpha = s.a * twinkle * starlight;

      // Radial hyperspace warp streaks driven by scroll velocity
      if (warpStrength > 0.014 && s.depth > 0.4) {
        const dx = x - cx;
        const dy = y - cy;
        const lenFactor = warpStrength * s.depth * (velocity >= 0 ? 1 : -0.65);
        sCtx.strokeStyle = streaks[i % 3] || s.color;
        sCtx.lineWidth = Math.max(0.7, s.r * 0.9);
        sCtx.globalAlpha = Math.min(0.85, alpha * (0.45 + warpStrength * 2.2));
        sCtx.beginPath();
        sCtx.moveTo(x - dx * lenFactor, y - dy * lenFactor);
        sCtx.lineTo(x + dx * lenFactor * 0.2, y + dy * lenFactor * 0.2);
        sCtx.stroke();
      }

      sCtx.globalAlpha = alpha;
      sCtx.fillStyle = s.color;
      sCtx.beginPath();
      sCtx.arc(x, y, s.r, 0, Math.PI * 2);
      sCtx.fill();

      if (s.spike) {
        const len = s.r * 5.0 * twinkle;
        sCtx.strokeStyle = s.color;
        sCtx.lineWidth = 0.7;
        sCtx.globalAlpha = alpha * 0.42;
        sCtx.beginPath();
        sCtx.moveTo(x - len, y);
        sCtx.lineTo(x + len, y);
        sCtx.moveTo(x, y - len);
        sCtx.lineTo(x, y + len);
        sCtx.stroke();
      }
    }

    if (!still && t >= nextMeteorTime) {
      meteors.push({
        x: Math.random() * vw * 0.85,
        y: Math.random() * vh * 0.45,
        vx: 440 + Math.random() * 260,
        vy: 190 + Math.random() * 140,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.45
      });
      nextMeteorTime = t + 4.5 + Math.random() * 5.5;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.life += dt;
      if (m.life >= m.maxLife) {
        meteors.splice(i, 1);
        continue;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      const p = m.life / m.maxLife;
      const alpha = Math.sin(p * Math.PI) * 0.85 * starlight;
      const tx = m.x - m.vx * 0.16;
      const ty = m.y - m.vy * 0.16;
      const grad = sCtx.createLinearGradient(tx, ty, m.x, m.y);
      grad.addColorStop(0, "rgba(255,255,255,0)");
      grad.addColorStop(1, `rgba(220,240,255,${alpha.toFixed(3)})`);
      sCtx.globalAlpha = 1;
      sCtx.strokeStyle = grad;
      sCtx.lineWidth = 1.6;
      sCtx.beginPath();
      sCtx.moveTo(tx, ty);
      sCtx.lineTo(m.x, m.y);
      sCtx.stroke();
    }
    sCtx.globalAlpha = 1;

    for (let i = 0; i < fgDust.length; i++) {
      const d = fgDust[i];
      d.x = (d.x + d.vx * dt + 1) % 1;
      d.y = (d.y + d.vy * dt + 1) % 1;
      const fx = ((d.x * vw + pmx * 96 * d.depth) % vw + vw) % vw;
      const fy = ((d.y * vh + pmy * 72 * d.depth - progress * 46 * d.depth) % vh + vh) % vh;
      const g = fCtx.createRadialGradient(fx, fy, 0, fx, fy, d.r);
      g.addColorStop(0, `rgba(${d.tint}, ${d.a})`);
      g.addColorStop(1, `rgba(${d.tint}, 0)`);
      fCtx.fillStyle = g;
      fCtx.beginPath();
      fCtx.arc(fx, fy, d.r, 0, Math.PI * 2);
      fCtx.fill();
    }
  }

  /* =====================================================================
     5. NAVIGATION & INPUT
     The planets stand down while something else owns the input: see isBlocked and ownsInput.
     ===================================================================== */
  const maxIndex = PLANETS.length - 1;
  const STOPS = { home: 0, education: 1, experience: 2, projects: 3, blogs: 6, publications: 7, contact: 8 };
  let targetProgress = 0;
  let currentProgress = 0;
  let smoothVelocity = 0;
  let activeIndex = -1;
  let snapTimer = null;
  let settledIndex = 0;

  const isBlocked = () => Boolean($("macos-overlay")) || Boolean(openedPanel);
  const ownsInput = (el) => Boolean(el.closest("a, button, input, textarea, select, [contenteditable], [role='button'], .dot-nav, .ux-parent"));

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function settle(index) {
    clearTimeout(snapTimer);
    settledIndex = clamp(index, 0, maxIndex);
    targetProgress = settledIndex;
    if (settledIndex) scrollCue.classList.add("is-hidden");
    wake();
  }

  function scheduleSnap() {
    clearTimeout(snapTimer);
    snapTimer = setTimeout(() => {
      // Lean the way the visitor moved, so one wheel notch is enough to reach the next planet.
      const moved = targetProgress - settledIndex;
      settle(moved > 0 ? Math.ceil(targetProgress - 0.14) : Math.floor(targetProgress + 0.14));
    }, 260);
  }

  function nudgeProgress(delta) {
    targetProgress = clamp(targetProgress + delta, 0, maxIndex);
    scheduleSnap();
    wake();
  }

  function jumpToPlanet(index) {
    settle(index);
  }

  function goTo(id) {
    if (!(id in STOPS)) return false;
    closePanel(false);
    jumpToPlanet(STOPS[id]);
    return true;
  }

  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link && goTo(link.hash.slice(1))) e.preventDefault();
  });
  window.addEventListener("hashchange", () => goTo(location.hash.slice(1)));

  const scrollerOf = (el) => el.closest(".ux-parent")?.querySelector(".ux-content");
  const canScroll = (card, dy) =>
    card.scrollHeight > card.clientHeight + 2 &&
    (dy < 0 ? card.scrollTop > 0 : card.scrollTop + card.clientHeight < card.scrollHeight - 1);

  let cardScrolledAt = -1e4;
  window.addEventListener("wheel", (e) => {
    if (e.defaultPrevented || e.ctrlKey || isBlocked() || e.target.closest(".portfolio-hud")) return;
    const raw = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    const card = scrollerOf(e.target);
    if (card && canScroll(card, raw)) {
      cardScrolledAt = e.timeStamp;
      return;
    }
    e.preventDefault();
    // Leftover momentum from scrolling a card must not throw the visitor to the next planet.
    if (card && e.timeStamp - cardScrolledAt < 450) {
      cardScrolledAt = e.timeStamp;
      return;
    }
    const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? vh : 1;
    nudgeProgress(raw * scale * 0.0028);
  }, { passive: false });

  let touch = null;
  window.addEventListener("touchstart", (e) => {
    touch = null;
    if (isBlocked() || e.touches.length > 1 || e.target.closest(".dot-nav, .portfolio-hud, .hud-reopen-btn, #top-nav")) return;
    touch = {
      y: e.touches[0].clientY,
      card: scrollerOf(e.target),
      mine: null
    };
  }, { passive: true });

  window.addEventListener("touchmove", (e) => {
    if (!touch) return;
    const y = e.touches[0].clientY;
    const dy = touch.y - y;
    if (touch.mine === null) {
      // The first movement decides who gets the whole gesture: the card or the planets.
      if (!dy) return;
      touch.mine = !(touch.card && canScroll(touch.card, dy));
    }
    if (!touch.mine) return;
    if (e.cancelable) e.preventDefault();
    touch.y = y;
    nudgeProgress(dy * 0.0046);
  }, { passive: false });
  window.addEventListener("touchend", () => (touch = null), { passive: true });
  window.addEventListener("touchcancel", () => (touch = null), { passive: true });

  let lastDragY = null;
  viewport.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || e.button !== 0 || isBlocked() || ownsInput(e.target)) return;
    lastDragY = e.clientY;
    viewport.classList.add("is-dragging");
    viewport.setPointerCapture(e.pointerId);
  });
  viewport.addEventListener("pointermove", (e) => {
    if (lastDragY === null) return;
    const dy = lastDragY - e.clientY;
    lastDragY = e.clientY;
    if (dy) nudgeProgress(dy * 0.0042);
  });
  function endDrag() {
    lastDragY = null;
    viewport.classList.remove("is-dragging");
  }
  viewport.addEventListener("pointerup", endDrag);
  viewport.addEventListener("pointercancel", endDrag);

  window.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (isBlocked() || e.target.closest("input, textarea, select, [contenteditable]")) return;
    if (e.key === " " && e.target.closest("a, button, [role='button']")) return;
    const card = scrollerOf(e.target);
    const forward = ["ArrowDown", "PageDown", " "].includes(e.key);
    const back = ["ArrowUp", "PageUp"].includes(e.key);
    if (card && (forward || back) && canScroll(card, forward ? 1 : -1)) return;

    let next = null;
    if (forward || e.key === "ArrowRight") next = Math.round(targetProgress) + 1;
    else if (back || e.key === "ArrowLeft") next = Math.round(targetProgress) - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = maxIndex;
    else if (e.key >= "1" && e.key <= "9") next = Number(e.key) - 1;
    if (next === null) return;
    e.preventDefault();
    jumpToPlanet(next);
  });

  /* The full sections, one open at a time. The planets rest while one is open. */
  let openedPanel = null;
  let panelOpener = null;

  function openPanel(id, opener) {
    if (isBlocked()) return;
    openedPanel = $(id);
    panelOpener = opener;
    openedPanel.hidden = false;
    viewport.inert = true;
    topNav.inert = true;
    openedPanel.querySelector(".panel-close").focus({ preventScroll: true });
  }

  function closePanel(returnFocus = true) {
    if (!openedPanel) return;
    collapse(openedPanel);
    openedPanel.hidden = true;
    openedPanel = null;
    viewport.inert = false;
    topNav.inert = false;
    if (returnFocus) panelOpener.focus({ preventScroll: true });
    wake();
  }

  document.querySelectorAll(".panel-close").forEach((btn) => btn.addEventListener("click", () => closePanel()));
  window.addEventListener("keydown", (e) => {
    // A book's detail sheet closes first, and its own handler does that.
    if (e.key !== "Escape" || !openedPanel || detail.dataset.state !== "closed") return;
    e.preventDefault();
    closePanel();
  });

  /* Education, Experience and Publications: one open entry per panel. */
  const blocks = [...document.querySelectorAll(".edu-block, .exp-block, .pub-block")];
  const headerOf = (block) => block.querySelector(".edu-header, .exp-header, .pub-header");
  function setOpen(block, open) {
    block.classList.toggle("active", open);
    headerOf(block).setAttribute("aria-expanded", String(open));
  }
  const collapse = (panel) => blocks.filter((b) => panel.contains(b)).forEach((b) => setOpen(b, false));
  blocks.forEach((block) => {
    const header = headerOf(block);
    header.setAttribute("role", "button");
    header.tabIndex = 0;
    setOpen(block, false);
    const toggle = () => {
      const open = !block.classList.contains("active");
      collapse(block.closest(".panel"));
      setOpen(block, open);
    };
    header.addEventListener("click", toggle);
    header.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      toggle();
    });
  });

  /* =====================================================================
     6. MOUSE PARALLAX
     ===================================================================== */
  let targetMX = 0;
  let targetMY = 0;
  let smoothMX = 0;
  let smoothMY = 0;
  let pointerMovedAt = -10;

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    targetMX = clamp((e.clientX / vw) * 2 - 1, -1, 1);
    targetMY = clamp((e.clientY / vh) * 2 - 1, -1, 1);
    pointerMovedAt = performance.now() / 1000;
  }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => {
    targetMX = 0;
    targetMY = 0;
  });

  /* =====================================================================
     7. DRAW ORBIT ARCS, 3D PLANETS & 3D MOONS
     ===================================================================== */
  function normalizeVec3(x, y, z) {
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  }

  function moonPos(m, cx, cy, planetR, t, myShift) {
    const ang = m.phase + t * m.speed;
    const ox = Math.cos(ang) * m.rx * planetR;
    const oz = Math.sin(ang);
    const oy = oz * m.ry * planetR;
    const ct = Math.cos(m.tilt);
    const st = Math.sin(m.tilt);
    const rx = ox * ct - oy * st;
    const ry = ox * st + oy * ct - myShift * 14 * oz;
    const depthScale = 1 + oz * 0.14;
    return {
      x: cx + rx * depthScale,
      y: cy + ry * depthScale,
      z: oz,
      scale: depthScale
    };
  }

  function drawOrbitArc(ctx, m, cx, cy, planetR, myShift, half, opacity) {
    const steps = 40;
    const start = half === "back" ? Math.PI : 0;
    const end = half === "back" ? Math.PI * 2 : Math.PI;
    const ct = Math.cos(m.tilt);
    const st = Math.sin(m.tilt);

    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const ang = start + ((end - start) * i) / steps;
      const ox = Math.cos(ang) * m.rx * planetR;
      const oz = Math.sin(ang);
      const oy = oz * m.ry * planetR;
      const rx = ox * ct - oy * st;
      const ry = ox * st + oy * ct - myShift * 14 * oz;
      const depthScale = 1 + oz * 0.14;
      const px = cx + rx * depthScale;
      const py = cy + ry * depthScale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.setLineDash([4, 6]);
    ctx.lineWidth = half === "front" ? 1.05 : 0.85;
    const line = [255, 255, 255].map((v, i) => Math.round(mix(v, [24, 44, 78][i], sun.light)));
    ctx.strokeStyle = `rgba(${line}, ${(opacity * (half === "front" ? 0.24 : 0.12) * (1 + sun.light)).toFixed(3)})`;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawMoonGL(m, pos, cx, planetR, opacity, t, sunDir) {
    gl.useProgram(moonProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(mLoc.aCorner);
    gl.vertexAttribPointer(mLoc.aCorner, 2, gl.FLOAT, false, 0, 0);

    const moonR = Math.max(4.5, m.size * planetR * pos.scale);
    const eclipse = pos.z < -0.15 && Math.abs(pos.x - cx) < planetR * 1.05 ? 0.18 : 1.0;

    gl.uniform2f(mLoc.uCenter, pos.x, pos.y);
    gl.uniform1f(mLoc.uHalfSize, moonR / 0.56);
    gl.uniform2f(mLoc.uRes, vw, vh);
    gl.uniform1f(mLoc.uKind, m.kind);
    gl.uniform1f(mLoc.uSpin, t * 0.18 + m.phase);
    gl.uniform1f(mLoc.uOpacity, opacity * (0.76 + (pos.z + 1) * 0.12));
    gl.uniform1f(mLoc.uEclipse, eclipse);
    gl.uniform3f(mLoc.uBaseCol, m.col[0], m.col[1], m.col[2]);
    gl.uniform3f(mLoc.uGlowCol, m.glow[0], m.glow[1], m.glow[2]);
    gl.uniform3f(mLoc.uSunDir, sunDir[0], sunDir[1], sunDir[2]);
    setSunlight(mLoc);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function drawPlanetGL(p, cx, cy, planetR, opacity, t, mx, my, sunDir) {
    gl.useProgram(planetProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
    gl.enableVertexAttribArray(pLoc.aCorner);
    gl.vertexAttribPointer(pLoc.aCorner, 2, gl.FLOAT, false, 0, 0);

    const halfSize = planetR / p.radFrac;
    const spin = t * p.spinRate + mx * 0.42;
    const pitch = p.basePitch + my * 0.22;

    gl.uniform2f(pLoc.uCenter, cx, cy);
    gl.uniform1f(pLoc.uHalfSize, halfSize);
    gl.uniform2f(pLoc.uRes, vw, vh);
    gl.uniform1f(pLoc.uPlanetId, p.id);
    gl.uniform1f(pLoc.uTime, t);
    gl.uniform1f(pLoc.uSpin, spin);
    gl.uniform1f(pLoc.uRollZ, p.rollZ);
    gl.uniform1f(pLoc.uPitchX, pitch);
    gl.uniform1f(pLoc.uFlatten, p.flatten);
    gl.uniform1f(pLoc.uRadFrac, p.radFrac);
    gl.uniform1f(pLoc.uOpacity, opacity);
    gl.uniform3f(pLoc.uSunDir, sunDir[0], sunDir[1], sunDir[2]);
    setSunlight(pLoc);
    gl.uniform3f(pLoc.uAtmoColor, p.atmo[0], p.atmo[1], p.atmo[2]);
    gl.uniform1f(pLoc.uHaloStrength, p.haloStrength * 1.15);
    gl.uniform1f(pLoc.uHaloFalloff, p.haloFalloff);
    gl.uniform1f(pLoc.uFresnelPow, p.fresnelPower);
    gl.uniform1f(pLoc.uFresnelStr, p.fresnelStrength * 1.25);

    if (p.ring) {
      gl.uniform1f(pLoc.uRingType, p.ring.type);
      gl.uniform1f(pLoc.uRingIn, p.ring.inner);
      gl.uniform1f(pLoc.uRingOut, p.ring.outer);
    } else {
      gl.uniform1f(pLoc.uRingType, 0.0);
      gl.uniform1f(pLoc.uRingIn, 0.0);
      gl.uniform1f(pLoc.uRingOut, 0.0);
    }

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function drawPlanetFallback2D(p, cx, cy, r, opacity, sunDir) {
    obCtx.save();
    obCtx.globalAlpha = opacity;
    const lx = cx + sunDir[0] * r * 0.45;
    const ly = cy - sunDir[1] * r * 0.45;
    const g = obCtx.createRadialGradient(lx, ly, r * 0.1, cx, cy, r);
    g.addColorStop(0, p.color);
    g.addColorStop(
      0.72,
      `rgb(${Math.round(p.atmo[0] * 140)}, ${Math.round(p.atmo[1] * 140)}, ${Math.round(p.atmo[2] * 140)})`
    );
    g.addColorStop(1, sun.light > 0.5 ? "#46506a" : "#04060d");
    obCtx.fillStyle = g;
    obCtx.beginPath();
    obCtx.arc(cx, cy, r, 0, Math.PI * 2);
    obCtx.fill();
    obCtx.restore();
  }

  /* =====================================================================
     8. HYPER SCROLL 3D CSS WORLD
     ===================================================================== */
  /* On arrival a heading condenses, rises and decodes. The next arrival cancels the one before it,
     so fast travel never leaves a heading scrambled. */
  const GLYPHS = "ABCDEFGHJKLMNPRSTUVXYZ0123456789#%&/<>";
  const DECODE_MS = 360;
  let arrival = null;

  function cancelArrival() {
    if (!arrival) return;
    cancelAnimationFrame(arrival.rafId);
    arrival.rise.cancel();
    arrival.letters.forEach((el, i) => (el.textContent = arrival.text[i]));
    arrival = null;
  }

  function arriveHeading(big) {
    cancelArrival();
    if (reducedMotion.matches) return;
    const rise = big.animate(
      [
        { letterSpacing: "0.24em", transform: "translate(-50%, calc(-50% + 16px)) scale(0.94)", opacity: 0 },
        { letterSpacing: "0.02em", transform: "translate(-50%, -50%) scale(1)", opacity: 1 }
      ],
      { duration: 550, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }
    );
    const run = { rise, letters: [...big.children], text: big.dataset.text, rafId: 0 };
    const start = performance.now();
    let drawn = 0;
    const step = (now) => {
      const part = Math.min(1, (now - start) / DECODE_MS);
      if (part === 1 || now - drawn > 45) {
        drawn = now;
        const solved = part * run.text.length;
        run.letters.forEach((el, i) => {
          const ch = run.text[i];
          el.textContent = i < solved || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        });
      }
      if (part < 1) run.rafId = requestAnimationFrame(step);
    };
    run.rafId = requestAnimationFrame(step);
    arrival = run;
  }

  /* A heading's height in the world. Beside the spacecraft it moves up until the letters clear it, as far as the top
     bar allows. At rest the world draws a heading at HEAD_SCALE of its size, around the middle of the screen. */
  const HEAD_SCALE = 1000 / 1260;
  function headingY(idx, big) {
    const { desktop, cy } = layout;
    const { title } = PLANETS[idx].section;
    const usual = cy - vh / 2 - (desktop ? vh * 0.28 : 0);
    if (title !== "Projects") return usual;
    const half = big.offsetHeight * 0.37 * HEAD_SCALE; // capitals fill about three quarters of the line
    const stage = layout.stages[idx];
    if (!desktop && stage.cy === cy) return usual; // behind the planet, above the card
    const free = desktop ? cy - layout.craftSize / 2 : stage.cy - stage.R;
    const inWorld = (y) => (y - vh / 2) / HEAD_SCALE;
    return Math.max(inWorld(86 + half), Math.min(desktop ? usual : Infinity, inWorld(free - half - 6)));
  }

  function updateHyperWorld(t, progress, velocity, mx, my, still) {
    const { desktop } = layout;
    const fov = still ? 1000 : 1000 - Math.min(Math.abs(velocity) * 78, 440);
    viewport3d.style.perspective = `${fov.toFixed(0)}px`;

    const shake = !still && Math.abs(velocity) > 0.65
      ? Math.sin(t * 48) * Math.min(Math.abs(velocity) * 0.45, 2.2)
      : 0;
    const tiltX = still ? 0 : my * 2.5 - clamp(velocity * 1.4, -5.5, 5.5);
    const tiltY = still ? 0 : mx * 3.0;
    world.style.transform = `translate3d(${shake.toFixed(1)}px, 0, 0) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg)`;

    const split = !still && Math.abs(velocity) > 0.25 ? clamp(velocity * 1.6, -7, 7) : 0;
    const skew = still || Math.abs(velocity) < 0.02 ? 0 : clamp(velocity * 1.8, -5, 5);
    const zGap = 920;

    worldSections.forEach(({ idx, side, textWrap, big, cardWrap, scroller }) => {
      const delta = idx - progress;
      const visible = delta >= -0.58 && delta <= 1.1;
      const isFront = Math.abs(delta) < 0.36;
      textWrap.style.visibility = visible ? "visible" : "hidden";
      if (cardWrap) cardWrap.style.visibility = textWrap.style.visibility;
      if (cardWrap && cardWrap.inert === isFront) {
        cardWrap.inert = !isFront;
        cardWrap.classList.toggle("is-front", isFront);
        if (!isFront) scroller.scrollTop = 0;
      }
      big.classList.toggle("is-active", Math.abs(delta) < 0.32);
      if (!visible) return;

      const alpha = delta < 0 ? Math.max(0, 1 + delta / 0.42) : Math.max(0, 1 - delta);

      // Outlined title, deeper than the card
      const textY = headingY(idx, big);
      const textAlpha = alpha * 0.92;
      textWrap.style.opacity = textAlpha.toFixed(3);
      textWrap.style.transform = `translate3d(0px, ${textY.toFixed(1)}px, ${(-delta * zGap - 260).toFixed(1)}px) skewY(${skew.toFixed(2)}deg)`;
      // Colour split at speed. A text-shadow would fill the hollow letters; a drop-shadow follows their outline.
      big.style.filter = split !== 0 && textAlpha > 0.15
        ? `drop-shadow(${split.toFixed(1)}px 0 var(--split-a)) drop-shadow(${(-split).toFixed(1)}px 0 var(--split-b))`
        : "";

      if (!cardWrap) return;

      // Orb glass card
      const floatY = still || !desktop ? 0 : Math.sin(t * 0.95 + idx * 1.4) * 5;
      const rotY = desktop ? side * -6 + (still ? 0 : Math.sin(t * 0.65 + idx) * 1.5) : 0;
      const rotZ = still ? 0 : -delta * side * 3.5;
      cardWrap.style.opacity = alpha.toFixed(3);
      cardWrap.style.transform =
        `translate3d(${layout.cardX[side].toFixed(1)}px, ${(layout.cardY + floatY).toFixed(1)}px, ${(-delta * zGap).toFixed(1)}px) ` +
        `rotateY(${rotY.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) translate(-50%, -50%)`;
    });
  }

  /* The profile photo, a moon of the first planet that can be moved: drag it round its orbit, click to spin it.
     photo-satellite.js draws it; "turn" is how far it has spun, and it always comes to rest with a face to the front. */
  const PHOTO_SPEED = 0.15; // radians a second: one revolution takes 42 seconds
  const satellite = window.PhotoSatellite.create(photo);
  let photoSpeed = PHOTO_SPEED;
  let photoTurn = 0;
  let photoTurnGoal = 0;
  let photoAt = null; // the planet it circles, as last drawn
  let photoGrab = null;

  function updatePhoto(cx, cy, planetR, opacity, t, dt, still) {
    photoAt = { cx, cy, planetR };
    if (!photoGrab) {
      if (!still) photoMoon.phase += photoSpeed * dt * (1 - 0.45 * Math.sin(photoMoon.phase)); // quicker round the back
      photoSpeed += (PHOTO_SPEED - photoSpeed) * Math.min(1, dt * 1.4);
      photoTurn = still ? photoTurnGoal : photoTurn + (photoTurnGoal - photoTurn) * Math.min(1, dt * 2.6);
    }
    const pos = moonPos(photoMoon, cx, cy, planetR, 0, smoothMY);
    const behind = pos.z < 0;
    const zoom = pos.scale * planetR / layout.R;
    photo.style.opacity = opacity.toFixed(3);
    // The planet is at 5. On narrow screens the near side passes the heading (10), which must not cross the face.
    photo.style.zIndex = behind ? 4 : layout.desktop ? 6 : 11;
    photo.style.pointerEvents = photoGrab || (opacity > 0.9 && !(behind && Math.hypot(pos.x - cx, pos.y - cy) < planetR)) ? "auto" : "none";
    photo.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${zoom.toFixed(3)})`;
    satellite.draw(photoTurn + (still ? 0 : Math.sin(t * 0.6) * 0.38), still ? 0.06 : 0.08 + Math.sin(t * 0.43) * 0.1 + smoothMY * 0.12, sun.light);
    drawOrbitArc(obCtx, photoMoon, cx, cy, planetR, smoothMY, "back", opacity);
    drawOrbitArc(ofCtx, photoMoon, cx, cy, planetR, smoothMY, "front", opacity);
  }

  // Where on the orbit a pointer is: moonPos the other way round
  function orbitAngle(e) {
    const dx = e.clientX - photoAt.cx;
    const dy = e.clientY - photoAt.cy;
    const ct = Math.cos(photoMoon.tilt);
    const st = Math.sin(photoMoon.tilt);
    return Math.atan2((dy * ct - dx * st) / photoMoon.ry, (dx * ct + dy * st) / photoMoon.rx);
  }
  let photoDragged = false;
  photo.addEventListener("pointerdown", (e) => {
    if (e.button || !photoAt) return;
    photo.setPointerCapture(e.pointerId);
    photo.classList.add("is-dragging");
    photoGrab = { id: e.pointerId, angle: orbitAngle(e), time: e.timeStamp, x: e.clientX, y: e.clientY };
    photoDragged = false;
    photoSpeed = 0;
  });
  photo.addEventListener("pointermove", (e) => {
    if (photoGrab?.id !== e.pointerId) return;
    if (!photoDragged && Math.hypot(e.clientX - photoGrab.x, e.clientY - photoGrab.y) < 5) return;
    photoDragged = true;
    const angle = orbitAngle(e);
    const step = Math.atan2(Math.sin(angle - photoGrab.angle), Math.cos(angle - photoGrab.angle));
    photoSpeed = mix(photoSpeed, clamp(step / Math.max(0.008, (e.timeStamp - photoGrab.time) / 1000), -5, 5), 0.4);
    photoGrab.angle = angle;
    photoGrab.time = e.timeStamp;
    photoMoon.phase += step;
    photoTurn -= step * 1.5; // it rolls along its path
    wake();
  });
  const letGo = (e) => {
    if (photoGrab?.id !== e.pointerId) return;
    if (e.timeStamp - photoGrab.time > 120) photoSpeed = 0; // held still before letting go: no throw
    photoGrab = null;
    photo.classList.remove("is-dragging");
    photoTurnGoal = Math.round((photoTurn - photoSpeed * 1.2) / Math.PI) * Math.PI;
    wake();
  };
  photo.addEventListener("pointerup", letGo);
  photo.addEventListener("pointercancel", letGo);
  photo.addEventListener("click", () => {
    if (!photoDragged) photoTurnGoal += Math.PI * 2;
    photoDragged = false;
    wake();
  });
  photo.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: 0.2, ArrowUp: 0.2, ArrowRight: -0.2, ArrowDown: -0.2 }[e.key];
    if (!step) return;
    e.preventDefault();
    e.stopPropagation(); // the arrows move the planets otherwise
    photoMoon.phase += step;
    wake();
  });

  /* The Galileo spacecraft flies beside Mars, Jupiter and Saturn (Projects) and Uranus (Blogs), always on the
     side away from the card. One button and one WebGL context.
     Creating the context stalls the page for a moment, so it happens while the view rests: at the stop next
     to its planets, or on arrival. The geometry needs no GPU and is built in idle time after loading. */
  const CRAFT = { from: 3, to: 6 };
  let craft = null;

  function updateCraft(progress) {
    const distance = progress < CRAFT.from ? CRAFT.from - progress : Math.max(0, progress - CRAFT.to);
    if (!craft && distance <= 1 && Math.abs(targetProgress - progress) < 0.01) {
      craft = window.GalileoButton.create(craftBtn, {
        onOpen: () => {
          // The signal takes a moment to leave; the visitor may have moved on.
          if (!craftBtn.inert) openPanel(PLANETS[activeIndex].section.panel, craftBtn);
        }
      });
    }
    const shown = distance < 0.5;
    craftBtn.hidden = !shown;
    if (craft) craft.setActive(shown);
    if (!shown) return;

    const label = `Open ${PLANETS[activeIndex].section.title} Bookshelf`;
    if (craftBtn.title !== label) {
      craftBtn.title = label;
      craftBtn.setAttribute("aria-label", label);
    }
    const at = clamp(progress, CRAFT.from, CRAFT.to);
    const before = Math.floor(at);
    const part = at - before;
    const sideOf = (i) => PLANETS[Math.min(i, CRAFT.to)].section.side;
    const side = sideOf(before) + (sideOf(before + 1) - sideOf(before)) * part * part * (3 - 2 * part);
    const craftAt = (key) => mix(layout.stages[before][key], layout.stages[Math.min(before + 1, CRAFT.to)][key], smooth(part));
    craftBtn.inert = distance > 0.3;
    // While it flies across the screen it must not catch a pointer that is busy with the planets.
    craftBtn.style.pointerEvents = progress === settledIndex ? "" : "none";
    craftBtn.style.opacity = (1 - distance * 2).toFixed(3);
    craftBtn.style.transform =
      `translate3d(${(vw / 2 - side * craftAt("craftX")).toFixed(1)}px, ${craftAt("craftY").toFixed(1)}px, 0) translate(-50%, -50%) scale(${(1 - distance * 0.6).toFixed(3)})`;
  }

  /* =====================================================================
     9. RENDER LOOP
     Runs while the scene can be seen. With reduced motion it draws only when something changes.
     ===================================================================== */
  let rafId = 0;
  let lastTime = performance.now();

  function wake() {
    if (rafId) return;
    rafId = requestAnimationFrame(frame);
  }

  function drawSystem(p, cx, cy, planetR, opacity, t, sunDir) {
    p.moons.forEach((m) => drawOrbitArc(obCtx, m, cx, cy, planetR, smoothMY, "back", opacity));
    if (planetProg && moonProg) {
      const moons = p.moons
        .map((spec) => ({ spec, pos: moonPos(spec, cx, cy, planetR, t, smoothMY) }))
        .sort((a, b) => a.pos.z - b.pos.z);
      const draw = (m) => drawMoonGL(m.spec, m.pos, cx, planetR, opacity, t, sunDir);
      moons.filter((m) => m.pos.z < 0).forEach(draw);
      drawPlanetGL(p, cx, cy, planetR, opacity, t, smoothMX, smoothMY, sunDir);
      moons.filter((m) => m.pos.z >= 0).forEach(draw);
    } else {
      drawPlanetFallback2D(p, cx, cy, planetR, opacity, sunDir);
    }
    p.moons.forEach((m) => drawOrbitArc(ofCtx, m, cx, cy, planetR, smoothMY, "front", opacity));
  }

  function frame(now) {
    rafId = 0;
    if (isBlocked()) {
      // Nothing to draw behind a panel or the simulator. Closing either one wakes the loop.
      if (craft) craft.setActive(false);
      return;
    }
    const still = reducedMotion.matches;
    const dt = clamp((now - lastTime) / 1000, 0.001, 0.05);
    lastTime = now;
    const t = still ? 12 : now / 1000;

    if (still) {
      smoothMX = smoothMY = smoothVelocity = 0;
      currentProgress = settledIndex;
    } else {
      const idle = now / 1000 - pointerMovedAt > 3.5;
      const mxGoal = idle ? Math.sin(t * 0.35) * 0.2 : targetMX;
      const myGoal = idle ? Math.cos(t * 0.26) * 0.14 : targetMY;
      smoothMX += (mxGoal - smoothMX) * Math.min(1, dt * 4.5);
      smoothMY += (myGoal - smoothMY) * Math.min(1, dt * 4.5);
      const prev = currentProgress;
      currentProgress += (targetProgress - currentProgress) * Math.min(1, dt * 6.2);
      if (Math.abs(targetProgress - currentProgress) < 0.0004) currentProgress = targetProgress;
      smoothVelocity += ((currentProgress - prev) / dt - smoothVelocity) * Math.min(1, dt * 10);
    }

    const scrolled = currentProgress > 0.08;
    if (topNav.classList.contains("is-scrolled") !== scrolled) {
      topNav.classList.toggle("is-scrolled", scrolled);
      topNav.dispatchEvent(new Event("headerchange")); // navbar.js
    }
    updateDaylight(currentProgress, dt, still);
    nebulaLayer.style.transform = `translate3d(${(-smoothMX * 18).toFixed(1)}px, ${(-smoothMY * 12 - currentProgress * 8).toFixed(1)}px, 0)`;

    const nearest = Math.round(currentProgress);
    if (nearest !== activeIndex) {
      activeIndex = nearest;
      dots.forEach((d, idx) => {
        d.classList.toggle("is-active", idx === nearest);
        if (idx === nearest) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      document.documentElement.style.setProperty("--active-color", PLANETS[nearest].color);
      viewport.dataset.planet = String(nearest);
      arriveHeading(worldSections[nearest].big);
    }
    viewport.dataset.settled = String(currentProgress === settledIndex);

    drawStarsAndDust(t, dt, smoothMX, smoothMY, currentProgress, smoothVelocity, still);

    obCtx.clearRect(0, 0, vw, vh);
    ofCtx.clearRect(0, 0, vw, vh);
    if (planetProg) gl.clear(gl.COLOR_BUFFER_BIT);

    drawSun(t);
    let photoSeen = false; // hiding it even for a moment would take the keyboard focus from it
    for (let i = maxIndex; i >= 0; i--) {
      const delta = i - currentProgress;
      if (delta < -0.58 || delta > 2.35) continue;
      const opacity = delta < 0 ? Math.max(0, 1 + delta / 0.44) : Math.max(0, 1 - delta * 0.44);
      if (opacity <= 0.01) continue;
      const p = PLANETS[i];
      const persp = 1 / (1 + delta * 0.72);
      const stage = layout.stages[i];
      const planetR = stage.R * (delta < 0 ? 1 + Math.abs(delta) * 0.68 : persp);
      const near = Math.min(1.2, persp);
      const cx = vw * 0.5 - p.section.side * stage.shift * Math.min(1, persp) + smoothMX * 20 * near;
      const cy = stage.cy - delta * vh * 0.11 + smoothMY * 14 * near;
      drawSystem(p, cx, cy, planetR, opacity, t, sun.dir);
      if (i === 0) {
        photoSeen = true;
        photo.hidden = false;
        updatePhoto(cx, cy, planetR, opacity, t, dt, still);
      }
    }
    if (!photoSeen) photo.hidden = true;

    updateHyperWorld(t, currentProgress, smoothVelocity, smoothMX, smoothMY, still);
    updateCraft(currentProgress);
    if (!still) rafId = requestAnimationFrame(frame);
  }

  /* =====================================================================
     10. START
     ===================================================================== */
  new MutationObserver(wake).observe(document.body, { childList: true }); // the simulator overlay comes and goes
  reducedMotion.addEventListener("change", wake);
  window.addEventListener("resize", resizeAll, { passive: true });
  document.fonts.ready.then(resizeAll); // the text may need more room than in the fallback font

  initParticles();
  resizeAll();
  if (goTo(location.hash.slice(1))) currentProgress = targetProgress;

  window.SolarPortfolio = { goTo };
})();
