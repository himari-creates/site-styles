// Site copy of the Impressionism renderer exposing the scene registry for orchard paintings.
/* Impressionism. Pictures and parts made of separate brushstrokes. Load after parts.js. */
(() => {
/* Wet Paint: colour.
   A palette is four pigments. Each has a hue (0-360) and a strength (0-100):
     wash    the colour most of the picture is made of
     shade   shadows, and the colour of the lettering
     light   highlights, and the colour of the bare canvas
     accent  small touches, and the buttons
   Lightness is never up to you. It is fixed here, which is why any palette stays readable. */
const Pigment = (() => {
  // add your own palettes here: wash, shade, light, accent
  const PALETTES = {
    Lilies: [262, 72, 168, 62, 312, 55, 5, 80],
    Poppies: [132, 62, 162, 55, 236, 72, 32, 100],
    Haystack: [74, 82, 308, 50, 52, 75, 38, 95],
    Sunrise: [240, 52, 226, 58, 42, 62, 45, 100],
    Fog: [286, 45, 264, 45, 62, 45, 18, 62],
    Iris: [296, 76, 150, 66, 92, 60, 318, 90],
    Snow: [246, 26, 266, 42, 72, 30, 55, 62],
    Orchard: [126, 70, 148, 62, 350, 62, 356, 88],
    Regatta: [232, 92, 252, 76, 86, 62, 48, 100],
    Linden: [108, 76, 138, 66, 96, 70, 20, 88],
  };
  const PARTS = ["wash", "shade", "light", "accent"];

  const RAD = Math.PI / 180;
  const linear = (L, C, h) => {
    const a = C * Math.cos(h * RAD), b = C * Math.sin(h * RAD);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  };
  const limit = (L, h) => { // strongest colour a screen can show at this lightness
    let lo = 0, hi = 0.4;
    for (let i = 0; i < 13; i++) { const mid = (lo + hi) / 2; if (linear(L, mid, h).every((v) => v > -0.0005 && v < 1.0005)) lo = mid; else hi = mid; }
    return lo;
  };
  const encode = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  const shade = (p, L, cap) => linear(L, Math.min(limit(L, p.h) * 0.97, cap) * (p.v / 100), p.h).map((v) => Math.max(0, Math.min(1, v)));
  const css = (c, a = 1) => { const n = c.map((v) => Math.round(255 * encode(v))); return a < 1 ? `rgb(${n.join(" ")} / ${a})` : `#${n.map((v) => v.toString(16).padStart(2, "0")).join("")}`; };
  const luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const contrast = (a, b) => { const [x, y] = [luma(a), luma(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

  const unpack = (a) => Object.fromEntries(PARTS.map((k, i) => [k, { h: a[i * 2], v: a[i * 2 + 1] }]));
  const pack = (parts) => PARTS.flatMap((k) => [Math.round(parts[k].h) % 360, Math.round(parts[k].v)]);
  const read = (text) => { const n = String(text || "").split("-").map(Number); return n.length === 8 && n.every((v, i) => Number.isFinite(v) && v >= 0 && v <= (i % 2 ? 100 : 360)) ? n : null; };

  // walk the lightness until the words are readable
  const until = (p, L, step, cap, need, ...against) => {
    let c = shade(p, L, cap);
    for (let i = 0; i < 60 && Math.min(...against.map((g) => contrast(c, g))) < need; i++) { L += step; c = shade(p, Math.max(0.05, Math.min(0.99, L)), cap); }
    return c;
  };

  function tokens(parts, dusk) {
    const { wash, shade: deep, light, accent } = parts;
    const ground = dusk ? shade(deep, 0.2, 0.035) : shade(light, 0.962, 0.018);
    const patch = dusk ? shade(wash, 0.285, 0.05) : shade(wash, 0.905, 0.045);
    const ink = dusk ? shade(light, 0.95, 0.02) : shade(deep, 0.25, 0.06), soft = dusk ? shade(light, 0.84, 0.04) : until(deep, 0.44, -0.01, 0.065, 5, ground, patch);
    // buttons: warm, light colours take dark lettering, everything else takes white
    const sunny = accent.h > 42 && accent.h < 170 && accent.v > 35, label = sunny ? shade(accent, 0.22, 0.06) : [1, 1, 1];
    const button = until(accent, sunny ? 0.76 : 0.56, sunny ? 0.01 : -0.01, 0.18, 5.4, label);
    const link = until(accent, dusk ? 0.74 : 0.52, dusk ? 0.01 : -0.01, 0.16, 4.8, ground, patch);
    return {
      css: {
        "--ground": css(ground), "--patch": css(patch), "--ink": css(ink), "--soft": css(soft), "--line": css(dusk ? shade(wash, 0.5, 0.07) : shade(wash, 0.74, 0.08)),
        "--button": css(button), "--button-ink": css(label), "--button-over": css(shade(deep, sunny ? 0.86 : 0.36, 0.09)), "--link": css(link),
        "--wash": css(shade(wash, dusk ? 0.6 : 0.72, 0.13)), "--shade": css(shade(deep, dusk ? 0.55 : 0.5, 0.11)), "--light": css(shade(light, dusk ? 0.78 : 0.86, 0.09)), "--accent": css(shade(accent, 0.66, 0.18)),
        "--wash-pale": css(dusk ? shade(wash, 0.36, 0.07) : shade(wash, 0.86, 0.07)), "--light-pale": css(dusk ? shade(light, 0.33, 0.05) : shade(light, 0.91, 0.05)), "--accent-pale": css(dusk ? shade(accent, 0.36, 0.08) : shade(accent, 0.88, 0.07)),
      },
      lowest: Math.min(contrast(soft, ground), contrast(soft, patch), contrast(label, button), contrast(link, ground), contrast(link, patch)),
    };
  }

  // seven tones of each pigment, dark to light, as the painter's shader wants them
  const DAY = [[0.27, 0.07], [0.4, 0.1], [0.52, 0.125], [0.64, 0.135], [0.76, 0.115], [0.87, 0.075], [0.955, 0.035]];
  const DUSK = [[0.13, 0.045], [0.21, 0.07], [0.3, 0.095], [0.41, 0.115], [0.54, 0.12], [0.68, 0.1], [0.81, 0.07]];
  const ramps = (parts, dusk) => new Float32Array(PARTS.flatMap((k) => (dusk ? DUSK : DAY).flatMap(([L, c]) => shade(parts[k], L, c * (k === "accent" ? 1.5 : 1)).map(encode))));

  return { PALETTES, PARTS, shade, css, contrast, unpack, pack, read, tokens, ramps };
})();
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

  function compose({ w, h, scene = "water", seed = 1, brush = 1, bare = "", bleed = "", cut: outline = "", avoid = [] }) {
    const r = random(seed), n = field(seed), asp = w / h, b = 0.92 * Math.sqrt(Math.min(w, h, 1100)) * brush, out = [];
    const { base, extras } = (SCENES[scene] || SCENES.water)({ n, r, asp }), empty = sides(bare), cut = sides(bleed), ragged = field(seed + 77);
    // may a stroke go here? sides either run off the edge, stop raggedly just inside it, or dissolve into bare canvas
    // an oval or an arch keeps the same ragged edge as a straight side
    const inside = (x, y, ex, ey) => {
      if (!outline) return true;
      const m = b * (0.2 + 1.5 * ragged((x + y) / b / 3, 4)), rx = w / 2, ry = outline === "arch" ? Math.min(rx, h) : h / 2, cy = outline === "arch" ? ry : h / 2;
      if (outline === "arch" && y > cy) return true;
      return ((x - rx) / Math.max(1, rx - m - ex * 0.8)) ** 2 + ((y - cy) / Math.max(1, ry - m - ey * 0.8)) ** 2 < 1;
    };
    const allowed = (x, y, ex, ey) => inside(x, y, ex, ey) && !avoid.some(([l, t, R, B]) => x + ex > l && x - ex < R && y + ey > t && y - ey < B) && SIDES.every((s) => {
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
      "bar-1": [900, 92, one(450, 46, 890, 86, 0.57, 0.12, 0.002)], "block-1": [240, 120, [...one(120, 38, 226, 78, 0.21, 0.1, 0.01), ...one(120, 84, 228, 76, 0.63, 0.1, -0.01)]],
      "dab-1": [120, 116, one(60, 58, 108, 92, 0.31, 0.12, 0.12, -0.3)], "dab-2": [120, 116, one(60, 58, 106, 94, 0.72, 0.14, -0.14, 0.5)],
      "line-1": [900, 26, one(450, 13, 888, 17, 0.44, 0.5, 0.004)], "line-2": [900, 26, one(450, 13, 886, 15, 0.92, 0.35, -0.004)],
      "patch-1": [900, 620, patch(900, 620, 5)], "patch-2": [900, 620, patch(900, 620, 23)],
    };
    for (const [name, [w, h, s]] of Object.entries(list)) {
      // Limit the resolution of textures used on moving controls.
      const scale = name.startsWith("patch") ? 1.5 : Math.min(1.5, Math.sqrt(118000 / (w * h)));
      const c = Object.assign(document.createElement("canvas"), { width: Math.round(w * scale), height: Math.round(h * scale) });
      draw(c.getContext("2d"), new Float32Array(s), { w, h, scale, ramp: grey, relief: name.startsWith("patch") ? 0.1 : 0.22 });
      // Inlining the texture avoids transient unpainted frames during restyles in Chrome.
      document.documentElement.style.setProperty(`--${name}`, `url("${c.toDataURL("image/webp", 0.92)}")`);
    }
    document.documentElement.classList.add("painted");
  }

  return { ok, SCENES, compose, draw, sprites };
})();
/* Settings and pictures. Everything starts by itself from attributes in the HTML.
   On <html>:      data-palette="Lilies"  or  data-mix="262-72-168-62-312-55-5-80"     data-light="day | dusk"     data-brush="1"
   On .k-painting:   data-scene  data-seed  data-brush  data-bare  data-bleed  data-cut
   From a script:  Paint.set({ palette: "Poppies", light: "dusk" }) */
window.Paint = (() => {
  const root = document.documentElement, STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const theme = { parts: Pigment.unpack(Pigment.read(root.dataset.mix) || Pigment.PALETTES[root.dataset.palette] || Pigment.PALETTES.Lilies), light: root.dataset.light === "dusk" ? "dusk" : "day", brush: +root.dataset.brush || 1 };
  let ramp, info;

  /* ---------- paintings ---------- */
  const paintings = new Map(), jobs = new Set();
  const near = new IntersectionObserver((list) => list.forEach((e) => { const p = paintings.get(e.target); if (p) { p.near = e.isIntersecting; if (p.near && p.stale) begin(p, p.stale); } }), { rootMargin: "120px" });
  const sized = new ResizeObserver((list) => list.forEach((e) => { const p = paintings.get(e.target); if (p && (Math.abs(p.w - e.target.clientWidth) > 1 || Math.abs(p.h - e.target.clientHeight) > 1)) { p.strokes = null; ask(p, p.w ? "now" : "slow"); } }));

  const ask = (p, how) => { p.stale = how; if (p.near) begin(p, how); };
  function begin(p, how) {
    const { el } = p, w = el.clientWidth, h = el.clientHeight;
    if (!w || !h || !Painter.ok) return;
    p.stale = null;
    if (!p.strokes || p.w !== w || p.h !== h) {
      const narrow = innerWidth < 760, d = el.dataset;
      p.w = w; p.h = h;
      p.scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (w * h)));
      // a painting with bare canvas also keeps clear of the words laid over it
      const o = el.getBoundingClientRect(), words = d.bare ? $$(":scope > :is(.k-stack, .k-words) > *", el.parentNode).map((x) => x.getBoundingClientRect()).map((r) => [r.left - o.left - 14, r.top - o.top - 6, r.right - o.left + 14, r.bottom - o.top + 6]) : [];
      p.strokes = Painter.compose({ avoid: words, w, h, scene: d.scene, cut: d.cut, seed: +d.seed || 1, brush: (+d.brush || 1) * theme.brush, bare: narrow && d.bareNarrow !== undefined ? d.bareNarrow : d.bare, bleed: narrow && d.bleedNarrow !== undefined ? d.bleedNarrow : d.bleed });
      p.canvas.width = Math.round(w * p.scale);
      p.canvas.height = Math.round(h * p.scale);
      p.under = null;
    } else if (how === "slow") { // new colours go on over the old ones
      p.under = Object.assign(document.createElement("canvas"), { width: p.canvas.width, height: p.canvas.height });
      p.under.getContext("2d").drawImage(p.canvas, 0, 0);
    }
    p.t = how === "slow" && !STILL ? 0 : 1;
    if (!jobs.size) requestAnimationFrame(work);
    jobs.add(p);
  }
  let last = 0;
  function work(now) {
    const gap = now - last, dt = Math.min(0.05, gap / 1000);
    last = now;
    for (const p of jobs) {
      if (!p.strokes || !p.el.isConnected) { jobs.delete(p); continue; } // the page moved on
      const n = p.strokes.length / 12;
      p.t = gap > 90 && p.t > 0 ? 1 : Math.min(1, p.t + dt / (0.7 + n / 9000));
      Painter.draw(p.canvas.getContext("2d"), p.strokes, { w: p.w, h: p.h, scale: p.scale, ramp, count: n * (1 - (1 - p.t) ** 2), under: p.t < 1 ? p.under : null });
      if (p.t === 1) { p.under = null; jobs.delete(p); }
    }
    if (jobs.size) requestAnimationFrame(work);
  }
  function hang(el) {
    if (paintings.has(el)) return;
    const canvas = document.createElement("canvas");
    el.prepend(canvas);
    if (el.getAttribute("aria-label")) el.setAttribute("role", "img"); else canvas.setAttribute("aria-hidden", "true");
    const p = { el, canvas, w: 0, h: 0, near: false };
    paintings.set(el, p);
    near.observe(el);
    sized.observe(el);
  }
  // call after changing data-scene, data-seed, data-brush, data-bare or data-bleed
  const repaint = (el, how = "slow") => { const p = paintings.get(el); if (p) { p.strokes = null; ask(p, how); } };

  /* ---------- theme ---------- */
  function apply(how = "slow") {
    info = Pigment.tokens(theme.parts, theme.light === "dusk");
    for (const k in info.css) root.style.setProperty(k, info.css[k]);
    root.style.colorScheme = theme.light === "dusk" ? "dark" : "light";
    root.dataset.light = theme.light;
    ramp = Pigment.ramps(theme.parts, theme.light === "dusk");
    paintings.forEach((p) => p.strokes && ask(p, how));
    document.dispatchEvent(new CustomEvent("paint", { detail: theme }));
  }
  function set({ palette, mix, light, brush, part }, how) {
    if (palette && Pigment.PALETTES[palette]) theme.parts = Pigment.unpack(Pigment.PALETTES[palette]);
    if (mix) theme.parts = Pigment.unpack(mix);
    if (part) theme.parts[part.name] = { h: part.h, v: part.v };
    if (light) theme.light = light;
    if (brush) { theme.brush = brush; paintings.forEach((p) => { p.strokes = null; ask(p, "now"); }); }
    apply(how);
  }

  // a picture as a file: { w, h, scene, seed, brush, clear }
  function picture({ w, h, clear = false, ...rest }) {
    const scale = Math.max(w, h) / 1440, c = Object.assign(document.createElement("canvas"), { width: w, height: h }), W = w / scale, H = h / scale;
    const back = clear ? null : [...info.css["--ground"].slice(1).match(/../g).map((x) => parseInt(x, 16) / 255), 1];
    Painter.draw(c.getContext("2d"), Painter.compose({ w: W, h: H, bleed: rest.cut ? "" : "all", ...rest }), { w: W, h: H, scale, ramp, back });
    return c;
  }

  Kit.part(".k-painting", hang);
  Kit.part(".k-field :is(input, textarea, select)", (e) => { const box = Object.assign(document.createElement("span"), { className: "brushed" }); e.replaceWith(box); box.append(e); });
  Kit.part(".k-slider input", (i) => {
    const box = Object.assign(document.createElement("span"), { className: "range" }), show = () => box.style.setProperty("--level", (i.value - (i.min || 0)) / ((i.max || 100) - (i.min || 0)));
    i.replaceWith(box); box.append(i); i.addEventListener("input", show); show();
  });
  // Change data-scene, data-seed, data-brush, data-cut, data-bare or data-bleed at any time and the picture is painted again.
  new MutationObserver((all) => new Set(all.map((m) => m.target)).forEach((e) => paintings.has(e) && repaint(e))).observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ["data-scene", "data-seed", "data-brush", "data-cut", "data-bare", "data-bleed"] });
  root.classList.toggle("no-paint", !Painter.ok);
  apply("now"); Painter.sprites();
  document.fonts.ready.then(() => paintings.forEach((p) => { if (p.el.dataset.bare && p.strokes) { p.strokes = null; ask(p, "slow"); } }));
  /* ---------- wet under the pointer ---------- */
  // Each button and linked card gets its paint as one layer, with the light on it as another. Both only ever move.
  Kit.part(".k-button, .k-home, a.k-card, button.k-card", (el) => {
    const coat = document.createElement("span"), paint = document.createElement("b"), wet = document.createElement("i"); coat.className = "k-coat"; wet.className = "k-coat-light"; coat.setAttribute("aria-hidden", "true"); paint.append(wet); coat.append(paint); el.prepend(coat);
    new MutationObserver(() => { if (coat.parentElement !== el) el.prepend(coat); }).observe(el, { childList: true }); // somebody changed the words
    const shine = (e) => { const r = el.getBoundingClientRect(); wet.style.transform = `translate3d(${e.clientX - r.left}px, ${e.clientY - r.top}px, 0)`; };
    el.addEventListener("pointerenter", shine); el.addEventListener("pointermove", shine, { passive: true });
  });
  // a press flicks a few dabs of the same paint off the brush
  addEventListener("pointerdown", (e) => {
    const el = e.target.closest?.(".k-button, .k-home, .k-swatch"); if (!el || STILL || el.disabled) return;
    const fill = getComputedStyle(el).getPropertyValue("--fill") || "var(--accent)";
    for (let i = 0; i < 9; i++) {
      const dab = document.createElement("i"), a = (i / 9) * Math.PI * 2 + Math.random() * 0.6, far = 46 + Math.random() * 58, size = 9 + Math.random() * 15;
      dab.className = "k-fleck"; dab.setAttribute("aria-hidden", "true"); dab.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;width:${size * 1.5}px;height:${size}px;--fill:${i % 3 ? fill : "var(--light)"}`; document.body.append(dab);
      dab.animate([{ transform: `translate(-50%,-50%) rotate(${a}rad) scale(.3)`, opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * far}px), calc(-50% + ${Math.sin(a) * far * 0.75}px)) rotate(${a}rad) scale(1)`, opacity: 1, offset: 0.55 }, { transform: `translate(calc(-50% + ${Math.cos(a) * far * 1.1}px), calc(-50% + ${Math.sin(a) * far * 0.75 + 16}px)) rotate(${a}rad) scale(.75)`, opacity: 0 }], { duration: 620 + Math.random() * 260, easing: "cubic-bezier(.15,.8,.3,1)" }).onfinish = () => dab.remove();
    }
  });

  /* ---------- segment bars ---------- */
  // Choices sit in one band of thin paint. A thick stroke is dragged to the one you pick.
  Kit.part(".k-choice > div", Kit.mark);
  // <div class="k-bar" data-value="6" data-of="10" aria-label="Paid for"></div>. Change data-value and the strokes follow.
  Kit.part(".k-bar", (bar) => {
    bar.setAttribute("role", bar.dataset.pick === undefined ? "meter" : "slider"); bar.setAttribute("aria-valuemin", 0);
    const show = () => {
      const of = Math.max(1, +bar.dataset.of || 10), value = Math.max(0, Math.min(of, +bar.dataset.value || 0));
      while (bar.children.length < of) { const i = document.createElement("i"); i.style.setProperty("--n", bar.children.length); bar.append(i); }
      while (bar.children.length > of) bar.lastChild.remove();
      [...bar.children].forEach((i, n) => i.style.setProperty("--part", Math.max(0, Math.min(1, value - n))));
      bar.setAttribute("aria-valuemax", of); bar.setAttribute("aria-valuenow", value);
    };
    new MutationObserver(show).observe(bar, { attributes: true, attributeFilter: ["data-value", "data-of"] }); show();
    if (bar.dataset.pick === undefined) return;
    bar.tabIndex = 0;
    const pick = (v) => { v = Math.max(0, Math.min(+bar.getAttribute("aria-valuemax"), v)); if (v === +bar.dataset.value) return; bar.dataset.value = v; bar.dispatchEvent(new CustomEvent("pick", { detail: v, bubbles: true })); };
    const at = (e) => { const r = bar.getBoundingClientRect(); pick(Math.ceil(((e.clientX - r.left) / r.width) * bar.children.length)); };
    bar.addEventListener("pointerdown", (e) => { bar.setPointerCapture(e.pointerId); at(e); }); bar.addEventListener("pointermove", (e) => bar.hasPointerCapture(e.pointerId) && at(e));
    bar.addEventListener("keydown", (e) => { const n = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (n) { e.preventDefault(); pick(+bar.dataset.value + n); } });
  });

  /* ---------- the colour box ---------- */
  // <div class="k-mixer"></div> anywhere, or <button data-mixer> to open it over the page.
  const NAMES = { wash: ["Wash", "Most of the picture."], shade: ["Shade", "Shadows and lettering."], light: ["Light", "Highlights and bare canvas."], accent: ["Accent", "Small touches and buttons."] }, KEY = "paint " + location.pathname.replace(/[^/]*$/, "");
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ mix: Pigment.pack(theme.parts), light: theme.light })); } catch { /* private window */ } };
  let boxes = 0;
  function mixer(box) {
    const id = `mix${boxes++}`; let pot = "wash";
    box.innerHTML = `<div class="k-pots" role="radiogroup" aria-label="Paint to mix">${Pigment.PARTS.map((k) => `<label><input type="radio" name="${id}" value="${k}" ${k === pot ? "checked" : ""}><i style="--fill:var(--${k})"></i>${NAMES[k][0]}</label>`).join("")}</div>
      <div class="k-mixes"><p class="k-mixnote" role="status"></p><label class="k-slider k-hue">Colour<input type="range" min="0" max="359"></label><label class="k-slider k-strength">Strength<input type="range" min="0" max="100"></label>
      <div class="k-row"><button type="button" class="k-button k-shuffle">Shuffle</button><label class="k-switch"><input type="checkbox" role="switch">Dusk</label></div></div>
      <div class="k-swatches" role="group" aria-label="Ready-made palettes">${Object.entries(Pigment.PALETTES).map(([name, a]) => { const p = Pigment.unpack(a), c = [Pigment.shade(p.wash, 0.72, 0.13), Pigment.shade(p.shade, 0.5, 0.11), Pigment.shade(p.light, 0.86, 0.09), Pigment.shade(p.accent, 0.66, 0.18)].map((x) => Pigment.css(x)); return `<button type="button" class="k-swatch" data-name="${name}" style="--fill:${c[3]}"><span>${c.map((x) => `<i style="--fill:${x}"></i>`).join("")}</span>${name}</button>`; }).join("")}</div>`;
    const q = (s) => box.querySelector(s), hue = q(".k-hue input"), strength = q(".k-strength input"), dusk = q(".k-switch input");
    const put = (i, v) => { if (document.activeElement !== i || +i.value !== Math.round(v)) i.value = v; i.closest(".range")?.style.setProperty("--level", (i.value - i.min) / (i.max - i.min)); };
    const show = () => {
      const p = theme.parts[pot], mix = Pigment.pack(theme.parts).join("-"); put(hue, p.h % 360); put(strength, p.v); dusk.checked = theme.light === "dusk"; q(".k-mixnote").textContent = NAMES[pot][1];
      const c = (h, v) => Pigment.css(Pigment.shade({ h, v }, 0.7, 0.14));
      hue.closest("label").style.setProperty("--spectrum", `linear-gradient(90deg, ${Array.from({ length: 25 }, (_, i) => c(i * 15, Math.max(p.v, 45))).join(", ")})`); strength.closest("label").style.setProperty("--spectrum", `linear-gradient(90deg, ${c(p.h, 0)}, ${c(p.h, 100)})`);
      box.style.setProperty("--pot", `var(--${pot})`);
      for (const b of box.querySelectorAll(".k-swatch")) b.setAttribute("aria-pressed", Pigment.PALETTES[b.dataset.name].join("-") === mix);
    };
    let queued = false; const live = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; set({ part: { name: pot, h: +hue.value, v: +strength.value } }, "now"); }); };
    q(".k-pots").addEventListener("change", (e) => { pot = e.target.value; show(); }); hue.addEventListener("input", live); strength.addEventListener("input", live); for (const i of [hue, strength]) i.addEventListener("change", keep);
    dusk.addEventListener("change", () => { set({ light: dusk.checked ? "dusk" : "day" }); keep(); });
    q(".k-swatches").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { set({ palette: b.dataset.name }); keep(); } });
    q(".k-shuffle").addEventListener("click", () => { const h = Math.random() * 360, some = (a) => a[Math.floor(Math.random() * a.length)], turn = (d) => (h + d + Math.random() * 24 + 348) % 360, v = (a, b) => a + Math.random() * (b - a); set({ mix: [h, v(50, 90), turn(some([-80, 70, -30, 40])), v(45, 70), turn(some([50, -60, 120, 180])), v(45, 75), turn(some([180, 150, -140, 100])), v(75, 100)].map(Math.round) }); keep(); });
    document.addEventListener("paint", show); requestAnimationFrame(() => { Kit.refresh(); show(); }); show();
  }
  Kit.part(".k-mixer", mixer);
  Kit.part("[data-mixer]", (b) => b.addEventListener("click", () => {
    let d = document.querySelector("dialog.k-mixbox");
    if (!d) {
      d = document.createElement("dialog"); d.className = "k-mixbox"; d.setAttribute("aria-label", "Mix colours"); d.innerHTML = '<h2 data-plain>Mix colours</h2><button type="button" class="k-shut" aria-label="Close">×</button><div class="k-mixer"></div>'; document.body.append(d);
      d.querySelector(".k-shut").onclick = () => d.close(); d.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); d.close(); } }); d.addEventListener("close", () => { b.setAttribute("aria-expanded", "false"); b.focus({ preventScroll: true }); });
    }
    if (d.open) d.close(); else { d.show(); b.setAttribute("aria-expanded", "true"); }
  }));
  try { const old = JSON.parse(localStorage.getItem(KEY)); if (old && document.querySelector("[data-mixer], .k-mixer")) set({ mix: old.mix, light: old.light }, "now"); } catch { /* nothing kept */ }

  return { scenes: Painter.SCENES, palettes: Object.keys(Pigment.PALETTES), set, repaint, picture, get theme() { return theme; } };
})();
})();
