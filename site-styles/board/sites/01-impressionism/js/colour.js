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
