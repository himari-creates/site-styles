/* Blockhead: colour.
   A palette is a floor and six pieces, each written as [lightness 0-1, strength 0-0.3, hue 0-360].
   In "one colour" mode the palette is ignored and everything is built from a single hue, like an old handheld screen.
   Lettering is worked out from the result, so every combination stays readable. */
const Paint = (() => {
  // add your own here: floor first, then six pieces
  const PALETTES = {
    Toybox: [[0.87, 0.17, 92], [[0.58, 0.22, 27], [0.48, 0.2, 262], [0.6, 0.15, 152], [0.79, 0.13, 350], [0.98, 0.012, 92], [0.3, 0.07, 290]]],
    Rumpus: [[0.7, 0.165, 52], [[0.38, 0.08, 45], [0.94, 0.05, 88], [0.58, 0.09, 195], [0.83, 0.16, 86], [0.52, 0.19, 28], [0.52, 0.1, 118]]],
    Lido: [[0.84, 0.1, 205], [[0.68, 0.19, 44], [0.38, 0.13, 262], [0.98, 0.01, 205], [0.58, 0.21, 25], [0.87, 0.16, 95], [0.56, 0.1, 190]]],
    Arcade: [[0.29, 0.12, 284], [[0.68, 0.24, 355], [0.82, 0.14, 205], [0.88, 0.18, 98], [0.8, 0.2, 145], [0.96, 0.02, 284], [0.71, 0.18, 48]]],
    Lolly: [[0.83, 0.1, 354], [[0.56, 0.22, 18], [0.86, 0.1, 172], [0.92, 0.12, 100], [0.6, 0.15, 248], [0.98, 0.012, 354], [0.43, 0.15, 335]]],
    Console: [[0.86, 0.018, 285], [[0.48, 0.18, 292], [0.6, 0.12, 185], [0.6, 0.21, 25], [0.84, 0.16, 92], [0.37, 0.03, 285], [0.56, 0.16, 256]]],
    Allotment: [[0.77, 0.15, 132], [[0.55, 0.2, 30], [0.95, 0.05, 100], [0.42, 0.11, 152], [0.7, 0.17, 55], [0.47, 0.15, 320], [0.88, 0.17, 98]]],
    Biscuit: [[0.88, 0.045, 76], [[0.55, 0.12, 48], [0.42, 0.07, 40], [0.66, 0.09, 150], [0.7, 0.11, 20], [0.98, 0.012, 80], [0.5, 0.09, 250]]],
  };

  const RAD = Math.PI / 180;
  const raw = (L, C, h) => {
    const a = C * Math.cos(h * RAD), b = C * Math.sin(h * RAD);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  };
  // keep the hue and lightness, give up strength until a screen can show it
  const rgb = ([L, C, h]) => {
    let c = raw(L, C, h);
    if (!c.every((v) => v > -0.0005 && v < 1.0005)) { let lo = 0, hi = C; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (raw(L, m, h).every((v) => v > -0.0005 && v < 1.0005)) lo = m; else hi = m; } c = raw(L, lo, h); }
    return c.map((v) => Math.max(0, Math.min(1, v)));
  };
  const css = (c, a = 1) => { const n = c.map((v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))); return a < 1 ? `rgb(${n.join(" ")} / ${a})` : `#${n.map((v) => v.toString(16).padStart(2, "0")).join("")}`; };
  const luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const contrast = (a, b) => { const [x, y] = [luma(a), luma(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] * Math.cos(a[2] * RAD) - b[1] * Math.cos(b[2] * RAD), a[1] * Math.sin(a[2] * RAD) - b[1] * Math.sin(b[2] * RAD));

  function mix({ colour, palette, hue, strength, night }) {
    const k = strength / 100, turn = ([L, C, h]) => [L, C * k, (h + hue + 360) % 360];
    let floor, pieces;
    if (colour === "one") {
      floor = night ? [0.27, 0.075 * k, hue] : [0.84, 0.115 * k, hue];
      pieces = (night ? [0.68, 0.5, 0.8, 0.41, 0.94, 0.59] : [0.52, 0.37, 0.66, 0.75, 0.96, 0.27]).map((L) => [L, (L > 0.9 ? 0.03 : 0.16) * k, hue]);
    } else {
      [floor, pieces] = PALETTES[palette] || PALETTES.Toybox;
      floor = turn(floor); pieces = pieces.map(turn);
      if (night && floor[0] > 0.5) { floor = [0.28, Math.min(floor[1] * 0.6, 0.09), floor[2]]; pieces = pieces.map(([L, C, h]) => [L < 0.42 ? L + 0.26 : L, C, h]); }
    }
    const h = floor[2], dark = floor[0] < 0.5, slab = dark ? [0.37, Math.min(floor[1] * 0.75, 0.08), h] : [0.972, Math.min(floor[1] * 0.16, 0.022), h];
    const ink = rgb(dark ? [0.97, 0.015, h] : [0.23, 0.05 * k, colour === "one" ? h : 290]), top = rgb(slab), white = [1, 1, 1], black = rgb([0.19, 0.045 * k, colour === "one" ? h : 290]);
    let soft = [dark ? 0.86 : 0.43, 0.035 * k, h];
    for (let i = 0; i < 30 && contrast(rgb(soft), top) < 5; i++) soft[0] += dark ? 0.01 : -0.01;
    // nudge each piece until its label is easy to read
    const labels = pieces.map((p) => { const text = p[0] < 0.645 ? white : black; for (let i = 0; i < 40 && contrast(rgb(p), text) < 4.7; i++) p[0] += text === white ? -0.008 : 0.008; return text; });
    const link = [...(pieces.find((p) => contrast(rgb(p), top) > 4.7) || [dark ? 0.85 : 0.4, 0.12 * k, h])], linkRgb = rgb(link);
    const lin = { floor: rgb(floor), gap: rgb([floor[0] * 0.55, floor[1] * 0.8, h]), slab: top, screen: rgb([0.25, Math.min(floor[1] * 0.5 + 0.02, 0.075) * (k || 0), colour === "one" ? h : dark ? h : 285]), pieces: pieces.map(rgb) };
    // which pieces stand out on the floor, on a panel, and on the dark screen
    const good = (g, need) => { const list = pieces.map((p, i) => [i, apart(p, g)]).filter(([, d]) => d > need).map(([i]) => i); return list.length ? list : [0]; };
    lin.onFloor = good(floor, 0.21); lin.onSlab = good(slab, 0.24); lin.onScreen = good([0.25, 0.05, h], 0.2);
    const side = (c, L) => rgb([L[0] * 0.72, L[1] * 0.95, L[2]]);
    const vars = { "--floor": css(lin.floor), "--slab": css(top), "--slab-side": css(rgb([slab[0] * (dark ? 0.62 : 0.8), slab[1] * 2 + (dark ? 0 : 0.02), h])), "--well": css(rgb([slab[0] - (dark ? 0.09 : 0.075), slab[1] + 0.012 * k, h])), "--ink": css(ink), "--soft": css(rgb(soft)), "--link": css(linkRgb), "--screen": css(lin.screen), "--shade": css(rgb([floor[0] * 0.4, floor[1] * 0.5, h]), 0.5) };
    pieces.forEach((p, i) => { vars[`--c${i + 1}`] = css(lin.pieces[i]); vars[`--s${i + 1}`] = css(side(null, p)); vars[`--on${i + 1}`] = css(labels[i]); });
    const lowest = Math.min(contrast(ink, top), contrast(rgb(soft), top), contrast(linkRgb, top), ...labels.map((t, i) => contrast(t, lin.pieces[i])));
    return { lin, vars, dark, lowest };
  }
  return { PALETTES, mix, rgb, css, contrast };
})();
