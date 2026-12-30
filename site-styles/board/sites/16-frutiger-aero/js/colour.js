/* The colour system.
   You choose a hue and a vividness for each of four parts. You never choose lightness: every shade
   has a fixed place on an OKLCH ramp, so light and dark always land where the design needs them. */
const Colour = (() => {
  const RAD = Math.PI / 180;
  const linear = (L, C, h) => {
    const a = C * Math.cos(h * RAD), b = C * Math.sin(h * RAD);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  };
  const fits = (rgb) => rgb.every((v) => v > -0.0005 && v < 1.0005);

  // the strongest chroma a screen can show at this lightness and hue
  const limit = (L, h) => {
    let lo = 0, hi = 0.4;
    for (let i = 0; i < 14; i++) { const mid = (lo + hi) / 2; if (fits(linear(L, mid, h))) lo = mid; else hi = mid; }
    return lo;
  };
  const shade = (part, L, cap) => linear(L, Math.min(limit(L, part.h) * 0.97, cap) * (part.v / 100), part.h).map((v) => Math.max(0, Math.min(1, v)));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const css = (rgb, alpha = 1) => {
    const c = rgb.map((v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));
    return alpha < 1 ? `rgb(${c.join(" ")} / ${alpha})` : `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
  };
  const light = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const WHITE = [1, 1, 1];
  // browsers blend translucent layers in gamma space, so measure them the same way
  const over = (top, bottom, alpha) => top.map((v, i) => (alpha * v ** (1 / 2.2) + (1 - alpha) * bottom[i] ** (1 / 2.2)) ** 2.2);

  /* ---------- buttons: pick a base that its label can always be read on ---------- */
  function buttonBase(part, shine) {
    const dark = shade(part, 0.24, 0.08), sunny = part.h > 42 && part.h < 168 && part.v > 35;
    let L = sunny ? (part.h < 80 ? 0.74 : 0.8) : 0.57, base, ratio;
    const text = sunny ? dark : WHITE;
    for (let i = 0; i < 40; i++) {
      base = shade(part, L, 0.21);
      ratio = contrast(text, over(WHITE, base, 0.16 * shine)); // the gloss lies over the label too
      if (ratio >= 4.6) break;
      L += sunny ? 0.01 : -0.01;
    }
    return { base, text, ratio, L };
  }

  /* ---------- everything the stylesheet needs ---------- */
  function tokens(t) {
    const night = t.time === "night", { sky, land, water, gloss } = t.parts, out = {};
    const ramp = (key, part, L) => {
      out[`--${key}-pale`] = css(shade(part, 0.95, 0.05));
      out[`--${key}-light`] = css(shade(part, Math.min(L + 0.19, 0.9), 0.17));
      out[`--${key}`] = css(shade(part, L, 0.21));
      out[`--${key}-dark`] = css(shade(part, L - 0.14, 0.18));
      out[`--${key}-edge`] = css(shade(part, L - 0.27, 0.13));
    };
    ramp("sky", sky, 0.66);
    ramp("land", land, 0.7);
    ramp("water", water, 0.66);
    ramp("gloss", gloss, 0.67);
    const b = buttonBase(gloss, t.shine);
    out["--btn"] = css(b.base);
    out["--btn-light"] = css(shade(gloss, Math.min(b.L + 0.2, 0.93), 0.17));
    out["--btn-dark"] = css(shade(gloss, b.L - 0.09, 0.19));
    out["--btn-edge"] = css(shade(gloss, b.L - 0.24, 0.13));
    out["--btn-text"] = css(b.text);
    out["--btn-shadow"] = b.text === WHITE ? css(shade(gloss, 0.25, 0.1), 0.65) : "rgb(255 255 255 / .55)";

    const ink = night ? shade(sky, 0.97, 0.015) : shade(sky, 0.25, 0.075), soft = night ? shade(sky, 0.88, 0.04) : shade(sky, 0.35, 0.07);
    const pane = night ? shade(sky, 0.19, 0.05) : WHITE, clear = night ? 0.6 + 0.3 * t.frost : 0.62 + 0.3 * t.frost;
    const behind = night ? shade(land, 0.5, 0.17) : shade(land, 0.42, 0.13); // the least helpful thing that can sit behind a panel
    out["--ink"] = css(ink);
    out["--soft"] = css(soft);
    out["--pane"] = css(pane, clear);
    out["--pane-solid"] = css(night ? shade(sky, 0.24, 0.05) : shade(sky, 0.985, 0.01));
    out["--well"] = night ? "rgb(0 0 0 / .3)" : "rgb(255 255 255 / .6)";
    out["--line"] = css(ink, 0.2);
    out["--title-top"] = css(night ? WHITE : shade(sky, 0.46, 0.15));
    out["--title-low"] = css(night ? shade(sky, 0.84, 0.08) : shade(sky, 0.25, 0.1));
    out["--title-glow"] = night ? css(shade(sky, 0.2, 0.08), 0.8) : "rgb(255 255 255 / .9)";
    out["--deep"] = css(shade(water, 0.27, 0.09));
    out["--shine"] = t.shine;
    return { css: out, report: { button: b.ratio, panel: contrast(soft, over(pane, behind, clear)) } };
  }

  /* ---------- everything the landscape needs, as linear light ---------- */
  function scene(t) {
    const { sky, land, water, gloss } = t.parts, S = (L, c) => shade(sky, L, c), G = (L, c) => shade(land, L, c), W = (L, c) => shade(water, L, c);
    const warm = (L, c) => linear(L, Math.min(c, limit(L, 62)), 62);
    const sets = {
      day: { skyA: S(0.56, 0.17), skyB: S(0.77, 0.115), skyC: S(0.95, 0.035), cloudL: [1.05, 1.05, 1.05], cloudD: S(0.83, 0.05), sunC: [1.3, 1.24, 1.08], grassA: G(0.4, 0.13), grassB: G(0.66, 0.2), grassC: G(0.88, 0.2), waterA: W(0.86, 0.1), waterB: W(0.63, 0.15), waterC: W(0.4, 0.13), sun: [0.4, 0.37, -0.84], night: 0 },
      evening: { skyA: S(0.46, 0.15), skyB: mix(S(0.72, 0.13), warm(0.8, 0.12), 0.4), skyC: mix(S(0.9, 0.05), warm(0.88, 0.13), 0.75), cloudL: warm(0.93, 0.08), cloudD: S(0.62, 0.1), sunC: [1.7, 1.0, 0.5], grassA: G(0.32, 0.11), grassB: mix(G(0.55, 0.17), warm(0.6, 0.12), 0.2), grassC: mix(G(0.8, 0.18), warm(0.86, 0.13), 0.45), waterA: mix(W(0.8, 0.1), warm(0.85, 0.12), 0.4), waterB: W(0.52, 0.14), waterC: W(0.32, 0.11), sun: [0.3, 0.15, -0.94], night: 0.12 },
      night: { skyA: S(0.17, 0.08), skyB: S(0.33, 0.13), skyC: S(0.55, 0.13), cloudL: S(0.55, 0.07), cloudD: S(0.27, 0.08), sunC: [0.75, 0.85, 1.0], grassA: G(0.16, 0.05), grassB: G(0.33, 0.1), grassC: G(0.55, 0.14), waterA: W(0.55, 0.12), waterB: W(0.34, 0.12), waterC: W(0.19, 0.08), sun: [0.36, 0.5, -0.79], night: 1 },
    };
    return { ...sets[t.time], glossC: shade(gloss, 0.72, 0.2), landC: shade(land, 0.8, 0.2) };
  }

  return { shade, css, contrast, tokens, scene };
})();
