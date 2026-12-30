/* Wet Paint: the painter.
   Every picture is thousands of separate brushstrokes. Each stroke has bristles, two colours on the
   brush and real thickness, and the finished surface is lit from the top left.
   Strokes only remember which pigment they used, so changing palette never changes the picture. */
const Painter = (() => {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  const ok = !!(gl && gl.getExtension("EXT_color_buffer_float"));

  /* ---------- chance ---------- */
  const random = (seed) => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  const field = (seed) => {
    const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
    // roughly 0..1, stretched so both ends get used
    return (x, y) => Math.max(0, Math.min(1, (noise(x, y) * 0.55 + noise(x * 2.1 + 5, y * 2.1 + 9) * 0.3 + noise(x * 4.3 + 2, y * 4.3 + 7) * 0.15 - 0.5) * 1.7 + 0.5));
  };
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const WASH = 0, SHADE = 1, LIGHT = 2, ACCENT = 3, UP = -Math.PI / 2;

  /* ---------- scenes ----------
     A scene looks at a point (u, v from 0 to 1, a = u in proportion) and says what stroke belongs there:
     p, t   pigment and tone (0 dark, 1 light)      q, s   second colour on the same brush
     a      direction    k  size    l  extra length    c  curve
     To add your own, copy one, rename it and use the name in data-scene. */
  const SCENES = {
    water({ n, r, asp }) {
      return {
        base(u, v, a) {
          const deep = n(a * 2.6 + 9, v * 0.9), rip = n(a * 1.5, v * 8), k = 0.62 + v * 0.7, tone = 0.42 + rip * 0.34;
          if (deep > 0.57) return { p: SHADE, t: 0.16 + rip * 0.42, q: rip > 0.5 ? WASH : SHADE, s: tone, a: (r() < 0.3 ? UP : 0) + (r() - 0.5) * 0.3, k };
          if (rip > 0.66) return { p: LIGHT, t: 0.68 + r() * 0.26, q: WASH, s: 0.72, a: (r() - 0.5) * 0.2, k, l: 1.25 };
          return { p: WASH, t: tone, q: r() < 0.35 ? LIGHT : WASH, s: tone + 0.18, a: (r() - 0.5) * 0.24, k, l: 1.2 };
        },
        extras(put) {
          const pads = Math.round(4 + asp * 4);
          for (let i = 0; i < pads; i++) {
            const y = 0.2 + 0.74 * ((i + r()) / pads), x = r() * asp, rx = (0.07 + r() * 0.13) * (0.5 + y), ry = rx * 0.2, blooms = r() < 0.75 ? 2 + r() * 5 : 0;
            for (let j = 0; j < 46 + rx * 260; j++) { const t = r() * 6.28, d = Math.sqrt(r()); put(x + Math.cos(t) * d * rx, y + Math.sin(t) * d * ry, { p: r() < 0.72 ? SHADE : WASH, t: 0.42 + r() * 0.42 - Math.sin(t) * d * 0.14, q: r() < 0.3 ? ACCENT : SHADE, s: 0.74, a: (r() - 0.5) * 0.5, k: 0.36 + y * 0.32, c: r() - 0.5 }); }
            for (let b = 0; b < blooms; b++) { const bx = x + (r() - 0.5) * rx * 1.5, by = y + (r() - 0.6) * ry; for (let j = 0; j < 9; j++) put(bx + (r() - 0.5) * 0.026 * (0.6 + y), by + (r() - 0.7) * 0.018 * (0.6 + y), { p: j < 7 ? ACCENT : LIGHT, t: 0.5 + j * 0.06, q: LIGHT, s: 0.92, a: UP + (r() - 0.5) * 2, k: 0.24 + y * 0.2, l: 0.7 }); }
          }
        },
      };
    },

    meadow({ n, r, asp }) {
      const horizon = (a) => 0.4 + (n(a * 1.3, 3) - 0.5) * 0.12;
      return {
        base(u, v, a) {
          const h = horizon(a), hedge = h - 0.02 - n(a * 5, 8) * 0.13;
          if (v < hedge) { const c = n(a * 1.7, v * 4 + 2); return c > 0.52 ? { p: LIGHT, t: 0.78 + c * 0.2, q: r() < 0.3 ? ACCENT : LIGHT, s: 0.93, a: -0.35 + (r() - 0.5) * 0.9, k: 1.05, c: 0.4 } : { p: LIGHT, t: 0.55 + v * 0.5, q: WASH, s: 0.8, a: -0.25 + (r() - 0.5) * 0.5, k: 1.05 }; }
          if (v < h) return { p: SHADE, t: 0.26 + n(a * 9, v * 12) * 0.36, q: LIGHT, s: 0.55, a: r() * 3.14, k: 0.6, l: 0.7 };
          const d = (v - h) / (1 - h), g = n(a * 2.4, d * 3.4), lit = n(a * 0.9 + 4, d * 2.2);
          return { p: g > 0.62 ? SHADE : WASH, t: 0.3 + lit * 0.44 + (1 - d) * 0.14, q: r() < 0.25 ? LIGHT : SHADE, s: 0.4 + lit * 0.4, a: d < 0.12 ? (r() - 0.5) * 0.4 : UP + 0.25 + (r() - 0.5) * 0.9, k: 0.5 + d * 0.75, c: 0.35 };
        },
        extras(put) {
          for (let i = 0; i < 520 * asp; i++) { const x = r() * asp, d = r() ** 0.8, y = 0.43 + d * 0.57; if (n(x * 2.6 + 20, d * 4) < 0.56 - r() * 0.14 || y < horizon(x) + 0.02) continue; put(x, y, { p: ACCENT, t: 0.34 + r() * 0.42, q: ACCENT, s: 0.75, a: (r() - 0.5) * 1.4, k: 0.18 + d * 0.38, l: 0.6 }); }
        },
      };
    },

    sky({ n, r, asp }) {
      return {
        base(u, v, a) {
          const c = n(a * 1.5 + 2, v * 2.6), under = n(a * 1.5 + 2, v * 2.6 - 0.35), turn = (n(a * 1.1 + 7, v * 1.6 + 4) - 0.5) * 2.4 - 0.25, low = smooth(0.55, 1, v);
          if (c > 0.52) { const lit = clamp(0.62 + (c - under) * 1.3 + (1 - v) * 0.2); return { p: lit < 0.52 ? (r() < 0.5 ? SHADE : WASH) : LIGHT, t: 0.52 + lit * 0.44, q: r() < 0.22 + low * 0.3 ? ACCENT : LIGHT, s: 0.9, a: turn + (r() - 0.5) * 0.7, k: 1.05, c: 0.7 }; }
          return { p: WASH, t: 0.42 + v * 0.34 + c * 0.14, q: r() < 0.3 ? SHADE : WASH, s: 0.6 + v * 0.2, a: turn + (r() - 0.5) * 0.4, k: 1.05, l: 1.15 };
        },
        extras(put) { for (let i = 0; i < 120 * asp; i++) { const x = r() * asp, v = 0.62 + r() * 0.38; if (n(x * 2, v * 9) > 0.55) put(x, v, { p: ACCENT, t: 0.72 + r() * 0.2, q: LIGHT, s: 0.9, a: (r() - 0.5) * 0.3, k: 0.55, l: 1.4 }); } },
      };
    },

    garden({ n, r, asp }) {
      return {
        base(u, v, a) {
          const m = n(a * 2.4, v * 2.4), sun = n(a * 1.1 + 6, v * 1.3 + 3), path = Math.abs(u - 0.5 - (n(3, v * 2) - 0.5) * 0.5) < 0.05 + v * 0.17 && v > 0.45;
          if (path) return { p: LIGHT, t: 0.62 + sun * 0.3, q: r() < 0.35 ? SHADE : ACCENT, s: 0.72, a: (r() - 0.5) * 0.5, k: 0.85 };
          if (m < 0.4) return { p: SHADE, t: 0.08 + m * 0.6 + sun * 0.16, q: WASH, s: 0.4, a: r() * 3.14, k: 0.95 };
          return { p: r() < 0.68 ? WASH : SHADE, t: 0.3 + sun * 0.42 + (m - 0.4) * 0.3, q: r() < 0.3 ? LIGHT : WASH, s: 0.62 + sun * 0.2, a: UP + (r() - 0.5) * 2.2, k: 0.8, c: r() - 0.5 };
        },
        extras(put) {
          for (let i = 0; i < 1100 * asp; i++) { const x = r() * asp, v = r(), f = n(x * 3.2 + 30, v * 3.2), kind = n(x * 1.4 + 50, v * 1.4); if (f < 0.6 - r() * 0.1) continue; put(x, v, { p: kind > 0.62 ? LIGHT : ACCENT, t: (kind > 0.62 ? 0.72 : 0.4) + r() * 0.25 + (f - 0.6) * 0.6, q: LIGHT, s: 0.88, a: r() * 3.14, k: 0.24 + v * 0.26, l: 0.55 }); }
        },
      };
    },

    sunrise({ n, r, asp }) {
      const sx = asp * 0.66, sy = 0.33;
      return {
        base(u, v, a) {
          const d = Math.hypot(a - sx, (v - sy) * 1.1), glow = Math.exp(-d * 3.2), b = n(a * 1.2, v * 6), shore = smooth(0.1, 0, Math.abs(v - 0.47 - (n(a * 3, 1) - 0.5) * 0.06)) * n(a * 2.6 + 3, 2);
          if (shore > 0.34) return { p: SHADE, t: 0.38 + b * 0.2 + glow * 0.2, q: WASH, s: 0.6, a: r() < 0.5 ? UP : 0, k: 0.8 };
          if (r() < glow * 0.8) return { p: r() < 0.45 ? ACCENT : LIGHT, t: 0.74 + r() * 0.2, q: LIGHT, s: 0.9, a: (r() - 0.5) * 0.5, k: 1, l: 1.15 };
          return { p: r() < 0.24 ? SHADE : WASH, t: 0.44 + b * 0.32 - smooth(0.5, 1, v) * 0.14, q: r() < 0.3 ? LIGHT : WASH, s: 0.7, a: (r() - 0.5) * (v > 0.5 ? 0.16 : 0.7), k: 0.8 + v * 0.35, l: 1.2 };
        },
        extras(put) {
          for (let i = 0; i < 110; i++) { const t = r() * 6.28, d = Math.sqrt(r()) * 0.034; put(sx + Math.cos(t) * d, sy + Math.sin(t) * d, { p: ACCENT, t: 0.52 + r() * 0.2, q: ACCENT, s: 0.7, a: t + 1.57, k: 0.42, l: 0.8, c: 0.5 }); }
          for (let i = 0; i < 80; i++) { const v = 0.52 + (i / 80) * 0.46; if (r() < 0.25) continue; put(sx + (r() - 0.5) * (0.05 + (v - 0.5) * 0.2), v, { p: ACCENT, t: 0.55 + r() * 0.24, q: LIGHT, s: 0.85, a: (r() - 0.5) * 0.3, k: 0.3 + v * 0.4, l: 1.1 }); }
          for (let i = 0; i < 90 * asp; i++) put(r() * asp, 0.55 + r() * 0.45, { p: r() < 0.6 ? SHADE : LIGHT, t: 0.34 + r() * 0.44, q: WASH, s: 0.6, a: (r() - 0.5) * 0.14, k: 0.5, l: 1.3 });
        },
      };
    },

    willow({ n, r, asp }) {
      return {
        base(u, v, a) {
          const strand = n(a * 6.5, v * 0.7), gap = n(a * 2 + 3, v * 1.6 + 2), fall = v < 0.8 + (n(a * 4, 5) - 0.5) * 0.35;
          if (!fall || gap > 0.7) return { p: gap > 0.55 ? LIGHT : WASH, t: 0.55 + gap * 0.36, q: WASH, s: 0.7, a: (r() - 0.5) * 0.25, k: 0.95 };
          return { p: strand > 0.56 ? WASH : SHADE, t: 0.12 + strand * 0.6 + (gap - 0.4) * 0.25, q: r() < 0.3 ? LIGHT : WASH, s: 0.42 + strand * 0.35, a: UP + (n(a * 2, v) - 0.5) * 0.5, k: 0.75, l: 1.9, c: 0.5 };
        },
        extras(put) {
          for (let i = 0; i < 420 * asp; i++) { const x = r() * asp, v = r() * 0.86; if (n(x * 8 + 11, v * 0.8) > 0.55) put(x, v, { p: r() < 0.5 ? LIGHT : WASH, t: 0.6 + r() * 0.3, q: LIGHT, s: 0.85, a: UP + (n(x * 2, v) - 0.5) * 0.5, k: 0.3, l: 2, c: 0.4 }); }
          for (let i = 0; i < 90 * asp; i++) { const x = r() * asp, v = 0.8 + r() * 0.2; if (n(x * 3 + 40, v * 3) > 0.52) put(x, v, { p: ACCENT, t: 0.55 + r() * 0.35, q: LIGHT, s: 0.9, a: (r() - 0.5) * 0.8, k: 0.34, l: 0.7 }); }
        },
      };
    },
  };

  /* ---------- turn a scene into a list of strokes ---------- */
  const SIDES = ["left", "right", "top", "bottom"];
  const sides = (text) => Object.fromEntries((text || "").split(/[\s,]+/).filter(Boolean).flatMap((s) => { const [k, v] = s.split(":"); return k === "all" ? SIDES.map((x) => [x, true]) : [[k, v ? +v : true]]; }));

  function compose({ w, h, scene = "water", seed = 1, brush = 1, bare = "", bleed = "", avoid = [] }) {
    const r = random(seed), n = field(seed), asp = w / h, b = 0.92 * Math.sqrt(Math.min(w, h, 1100)) * brush, out = [];
    const { base, extras } = (SCENES[scene] || SCENES.water)({ n, r, asp }), empty = sides(bare), cut = sides(bleed), ragged = field(seed + 77);
    // may a stroke go here? sides either run off the edge, stop raggedly just inside it, or dissolve into bare canvas
    const allowed = (x, y, ex, ey) => !avoid.some(([l, t, R, B]) => x + ex > l && x - ex < R && y + ey > t && y - ey < B) && SIDES.every((s) => {
      const flat = s === "left" || s === "right", size = flat ? w : h, along = flat ? y : x, d = s === "left" ? x : s === "right" ? w - x : s === "top" ? y : h - y;
      if (empty[s]) { const f = empty[s] === true ? 0.45 : empty[s], g = ragged(along / b / 9 + 3, d / b / 9), stray = r(); return d - f * size > size * 0.13 * (g * 2 - 1) - size * 0.16 * stray ** 6 && (cut[s] || d > (flat ? ex : ey)); }
      return cut[s] || d - (flat ? ex : ey) > b * (0.2 + 1.5 * ragged(along / b / 3, 9));
    });
    const add = (x, y, s, size, dry) => {
      const k = (s.k ?? 1) * size, L = 2.15 * b * k * (s.l ?? 1) * (0.6 + r() * 0.75), W = 0.86 * b * k * (0.65 + r() * 0.6), a = s.a + (r() < 0.5 ? 0 : Math.PI), c = Math.abs(Math.cos(a)), d = Math.abs(Math.sin(a));
      if (!allowed(x, y, (L * c + W * d) / 2, (L * d + W * c) / 2)) return;
      out.push(x, y, L, W, a, ((s.c ?? 0.15) + 0.28) * (r() - 0.45) * 1.7, r(), dry * (0.6 + r() * 0.8), s.p, clamp(s.t + (r() - 0.5) * 0.24), s.q, clamp(s.s));
    };
    for (const [size, density, dry] of [[2.4, 4.2, 0.05], [1.35, 2.2, 0.5], [0.85, 1.6, 0.8]]) {
      const step = Math.sqrt((2.15 * 0.86 * (b * size) ** 2) / density), cells = [];
      for (let y = -step; y < h + step; y += step) for (let x = -step; x < w + step; x += step) cells.push([x + r() * step, y + r() * step]);
      for (let i = cells.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
      for (const [x, y] of cells) add(x, y, base(x / w, y / h, x / h), size, dry);
    }
    extras?.((x, y, s) => add(x * h, y * h, s, 1, 0.3));
    return new Float32Array(out);
  }

  /* ---------- the brush ---------- */
  let P, buffer, vao, target = null;
  if (ok) {
    const noise = `float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }`;
    const make = (v, f) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, `#version 300 es\nprecision highp float;\nprecision highp int;\n${src}`);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
      const at = {};
      return { p, u: (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) };
    };
    P = {
      stroke: make(`layout(location=0) in vec4 A; layout(location=1) in vec4 B; layout(location=2) in vec4 C; uniform vec2 uSize; out vec2 k; flat out vec4 g; flat out vec4 c;
void main(){
  float t = float(gl_VertexID / 2) / 8., s = float(gl_VertexID % 2) * 2. - 1., x = t - .5; vec2 d = vec2(cos(B.x), sin(B.x)), n = vec2(-d.y, d.x);
  vec2 p = A.xy + d * x * A.z + n * B.y * A.z * (x * x - .083), m = normalize(n - d * 2. * B.y * x); p += m * s * A.w * .5;
  k = vec2(t, s); g = vec4(A.zw, B.zw); c = C; gl_Position = vec4(p.x / uSize.x * 2. - 1., 1. - p.y / uSize.y * 2., 0., 1.);
}`, `${noise}
in vec2 k; flat in vec4 g; flat in vec4 c; uniform vec3 uRamp[28]; layout(location=0) out vec4 o; layout(location=1) out vec4 z;
vec3 pigment(float p, float t){ float x = clamp(t, 0., 1.) * 6.; int i = int(min(floor(x), 5.)), j = int(p + .5) * 7; return mix(uRamp[j + i], uRamp[j + i + 1], x - float(i)); }
void main(){
  float L = g.x, W = g.y, id = g.z, dry = g.w, R = L / W, u = k.x, v = k.y, s = u * R, e = (1. - u) * R;
  float wide = noise(vec2(v * W / 4.6 + id * 91., s * .3 + id * 17.)), fine = noise(vec2(v * W / 1.9 + id * 53., s * .75 + id * 31.)), br = wide * .55 + fine * .45;
  float head = s - (.5 - .5 * sqrt(max(1. - v * v, 0.))) - .14 * br, tail = e - .2 * v * v - (.12 + dry * min(R * .28, 1.6)) * br, side = 1. - abs(v) - .16 * noise(vec2(s * 2.2, id * 40. + sign(v) * 7.));
  float a = smoothstep(0., .1, head) * smoothstep(0., .14, tail) * smoothstep(0., .13, side);
  float lack = dry * (u * .95 - .12) * .8; a *= smoothstep(lack - .1, lack + .1, br + .02);
  if (a < .01) discard;
  vec3 col = mix(pigment(c.x, c.y + (fine - .5) * .1), pigment(c.z, c.w), smoothstep(.5, .78, wide) * .8);
  float ridge = smoothstep(.55, .85, abs(v)) * .5 + smoothstep(.6, .1, tail) * .35, height = (.25 + br * .75 + ridge) * (1. - dry * u * .4) * (.5 + W * .045);
  o = vec4(col * a, a); z = vec4(height * a, 0., 0., a);
}`),
      light: make(`void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`, `${noise}
uniform sampler2D uCol, uHigh; uniform float uScale, uRelief; uniform vec4 uBack; uniform ivec2 uDim; out vec4 o;
float high(ivec2 p){ p = clamp(p, ivec2(0), uDim - 1); vec2 q = vec2(p) / uScale; float h = texelFetch(uHigh, p, 0).r, a = texelFetch(uHigh, p, 0).a; vec2 w = sin(q * 2.05); float weave = (w.x * w.y * .5 + .5) * .16; return h + weave * mix(.0, 1., a) * smoothstep(2.4, .4, h); }
void main(){
  ivec2 p = ivec2(gl_FragCoord.xy), s = ivec2(max(1., floor(uScale + .5)), 0); vec4 c = texelFetch(uCol, p, 0);
  vec2 g = vec2(high(p + s.xy) - high(p - s.xy), high(p + s.yx) - high(p - s.yx)) * uRelief;
  vec3 n = normalize(vec3(-g, 1.)), l = normalize(vec3(-.5, .62, .75)); float d = dot(n, l) / l.z - 1.; vec3 col = c.a > 0. ? c.rgb / c.a : vec3(0);
  col = d > 0. ? mix(col, vec3(1), min(d * .34, .5)) : col * (1. + max(d * .52, -.5));
  col += pow(max(dot(n, normalize(l + vec3(0, 0, 1))), 0.), 40.) * .05 * smoothstep(.02, .3, abs(d));
  ivec2 off = ivec2(vec2(-1.6, 2.2) * uScale); float shadow = max(texelFetch(uCol, clamp(p + off, ivec2(0), uDim - 1), 0).a - c.a, 0.) * .2;
  vec4 r = vec4(clamp(col, 0., 1.) * c.a, c.a + shadow * (1. - c.a)); o = r + uBack * (1. - r.a);
}`),
    };
    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
  }
  const room = (W, H) => { // one shared surface, as big as the biggest picture asked for
    if (target && target.W >= W && target.H >= H) return;
    if (target) { gl.deleteTexture(target.c); gl.deleteTexture(target.z); gl.deleteFramebuffer(target.f); W = Math.max(W, target.W); H = Math.max(H, target.H); }
    const f = gl.createFramebuffer(), tex = (inner, type, at) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, inner, W, H, 0, gl.RGBA, type, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.framebufferTexture2D(gl.FRAMEBUFFER, at, gl.TEXTURE_2D, t, 0); return t; };
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    target = { W, H, f, c: tex(gl.RGBA8, gl.UNSIGNED_BYTE, gl.COLOR_ATTACHMENT0), z: tex(gl.RGBA16F, gl.HALF_FLOAT, gl.COLOR_ATTACHMENT1) };
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    canvas.width = W; canvas.height = H;
  };

  // paint the first `count` strokes of a picture w by h, onto a 2D context
  function draw(ctx, strokes, { w, h, scale, ramp, count = strokes.length / 12, relief = 0.5, back = null, under = null }) {
    const W = Math.round(w * scale), H = Math.round(h * scale);
    room(W, H);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, strokes, gl.STREAM_DRAW);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.f);
    gl.viewport(0, 0, W, H);
    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(P.stroke.p);
    gl.uniform2f(P.stroke.u("uSize"), w, h);
    gl.uniform3fv(P.stroke.u("uRamp"), ramp);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 18, Math.floor(count));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.BLEND);
    const { p, u } = P.light;
    gl.useProgram(p);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, target.z);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, target.c);
    gl.uniform1i(u("uCol"), 0); gl.uniform1i(u("uHigh"), 1); gl.uniform1f(u("uScale"), scale); gl.uniform1f(u("uRelief"), relief); gl.uniform2i(u("uDim"), W, H);
    gl.uniform4fv(u("uBack"), back || [0, 0, 0, 0]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    ctx.clearRect(0, 0, W, H);
    if (under) ctx.drawImage(under, 0, 0);
    ctx.drawImage(canvas, 0, canvas.height - H, W, H, 0, 0, W, H);
  }

  /* ---------- loose strokes for buttons, tabs, sliders and so on ----------
     Painted once in grey and handed to the stylesheet as --stroke-1, --dab-1, --patch-1 and --line-1.
     CSS supplies the colour, so these never need repainting. */
  async function sprites() {
    if (!ok) return;
    const grey = new Float32Array(84);
    for (let i = 0; i < 28; i++) grey.fill(0.44 + (i % 7) * 0.022, i * 3, i * 3 + 3);
    const one = (x, y, L, W, id, dry, c = 0.02, a = 0) => [x, y, L, W, a, c, id, dry, 0, 0.45, 0, 0.75];
    const patch = (w, h, seed) => { const r = random(seed), rows = 9, out = []; for (let k = 0; k < 2; k++) for (let i = 0; i < rows; i++) { const L = w - 14 - r() * w * 0.05; out.push(...one(w / 2 + (r() - 0.5) * (w - L - 10), 46 + (i / (rows - 1)) * (h - 92), L, k ? 74 : 88, r(), 0.03, (r() - 0.5) * 0.012, r() < 0.5 ? 0 : Math.PI)); } return out; };
    const list = {
      "stroke-1": [520, 112, one(260, 56, 508, 100, 0.13, 0.2)], "stroke-2": [520, 112, one(260, 56, 508, 98, 0.57, 0.24, -0.02)], "stroke-3": [520, 112, one(260, 56, 506, 100, 0.86, 0.22, 0.015, Math.PI)],
      "bar-1": [1400, 96, one(700, 48, 1390, 90, 0.57, 0.12, 0.002)],
      "dab-1": [120, 116, one(60, 58, 108, 92, 0.31, 0.12, 0.12, -0.3)], "dab-2": [120, 116, one(60, 58, 106, 94, 0.72, 0.14, -0.14, 0.5)],
      "line-1": [900, 26, one(450, 13, 888, 17, 0.44, 0.5, 0.004)], "line-2": [900, 26, one(450, 13, 886, 15, 0.92, 0.35, -0.004)],
      "patch-1": [900, 620, patch(900, 620, 5)], "patch-2": [900, 620, patch(900, 620, 23)],
    };
    await Promise.all(Object.entries(list).map(([name, [w, h, s]]) => {
      const c = Object.assign(document.createElement("canvas"), { width: w * 1.5, height: h * 1.5 });
      draw(c.getContext("2d"), new Float32Array(s), { w, h, scale: 1.5, ramp: grey, relief: name.startsWith("patch") ? 0.1 : 0.22 });
      return new Promise((done) => c.toBlob((blob) => { document.documentElement.style.setProperty(`--${name}`, `url("${URL.createObjectURL(blob)}")`); done(); }));
    }));
    document.documentElement.classList.add("painted");
  }

  return { ok, SCENES: Object.keys(SCENES), compose, draw, sprites };
})();
