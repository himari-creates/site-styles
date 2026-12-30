/* The pantry. Every food on the page, as layers for the kitchen. */
const shape = {
  rr: (r) => (c, w, h) => { c.beginPath(); c.roundRect(0, 0, w, h, Math.min(r, w / 2, h / 2)); c.fill(); },
  oval: (c, w, h) => { c.beginPath(); c.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, TAU); c.fill(); },
  at: (x, y, w, h, f) => (c) => { c.save(); c.translate(x, y); f(c, w, h); c.restore(); },
  heart: (c, w, h) => {
    c.beginPath(); c.moveTo(w / 2, h);
    c.bezierCurveTo(w * 0.1, h * 0.72, -w * 0.06, h * 0.42, w * 0.06, h * 0.2);
    c.bezierCurveTo(w * 0.17, -h * 0.06, w * 0.44, -h * 0.04, w / 2, h * 0.2);
    c.bezierCurveTo(w * 0.56, -h * 0.04, w * 0.83, -h * 0.06, w * 0.94, h * 0.2);
    c.bezierCurveTo(w * 1.06, h * 0.42, w * 0.9, h * 0.72, w / 2, h); c.fill();
  },
  dome: (c, w, h) => {
    const r = Math.min(12, h * 0.24);
    c.beginPath(); c.moveTo(r, h); c.quadraticCurveTo(0, h, 0, h - r);
    c.bezierCurveTo(0, h * 0.18, w * 0.2, 0, w / 2, 0);
    c.bezierCurveTo(w * 0.8, 0, w, h * 0.18, w, h - r);
    c.quadraticCurveTo(w, h, w - r, h); c.fill();
  },
  base: (c, w, h) => { c.beginPath(); c.roundRect(0, 0, w, h, [h * 0.22, h * 0.22, h * 0.62, h * 0.62]); c.fill(); },
  frill: (waves, deep = 0.3) => (c, w, h) => {
    c.beginPath(); c.moveTo(h * 0.3, 0); c.lineTo(w - h * 0.3, 0); c.quadraticCurveTo(w, 0, w, h * 0.5);
    for (let i = 0; i <= 60; i++) c.lineTo(w * (1 - i / 60), h * (1 - deep) + Math.sin((i / 60) * waves * TAU + 0.6) * h * deep * (0.7 + 0.3 * Math.sin(i * 0.7)));
    c.quadraticCurveTo(0, 0, h * 0.3, 0); c.fill();
  },
  melt: (c, w, h) => { // a cheese slice with corners that have given up
    const y = h * 0.52;
    c.beginPath(); c.moveTo(6, 0); c.lineTo(w - 6, 0); c.quadraticCurveTo(w, 0, w, y * 0.6); c.quadraticCurveTo(w, y, w - 8, y);
    c.lineTo(w * 0.86, y); c.quadraticCurveTo(w * 0.8, y, w * 0.78, h * 0.86); c.quadraticCurveTo(w * 0.755, h * 1.06, w * 0.73, h * 0.86); c.quadraticCurveTo(w * 0.71, y, w * 0.64, y);
    c.lineTo(w * 0.36, y); c.quadraticCurveTo(w * 0.31, y, w * 0.29, h * 0.7); c.quadraticCurveTo(w * 0.265, h * 0.88, w * 0.24, h * 0.7); c.quadraticCurveTo(w * 0.22, y, w * 0.16, y);
    c.lineTo(8, y); c.quadraticCurveTo(0, y, 0, y * 0.6); c.quadraticCurveTo(0, 0, 6, 0); c.fill();
  },
  slice: (c, w, h) => { // a slice of bread
    c.beginPath(); c.moveTo(w * 0.1, h * 0.42); c.bezierCurveTo(-w * 0.07, h * 0.34, -w * 0.02, 0, w * 0.24, 0);
    c.lineTo(w * 0.76, 0); c.bezierCurveTo(w * 1.02, 0, w * 1.07, h * 0.34, w * 0.9, h * 0.42);
    c.lineTo(w * 0.92, h * 0.9); c.quadraticCurveTo(w * 0.92, h, w * 0.82, h); c.lineTo(w * 0.18, h);
    c.quadraticCurveTo(w * 0.08, h, w * 0.08, h * 0.9); c.closePath(); c.fill();
  },
  cup: (c, w, h) => { // pudding, just turned out
    c.beginPath(); c.moveTo(w * 0.2, h * 0.07); c.quadraticCurveTo(w * 0.22, 0, w * 0.32, 0); c.lineTo(w * 0.68, 0);
    c.quadraticCurveTo(w * 0.78, 0, w * 0.8, h * 0.07); c.lineTo(w * 0.985, h * 0.86); c.quadraticCurveTo(w, h, w * 0.88, h);
    c.lineTo(w * 0.12, h); c.quadraticCurveTo(0, h, w * 0.015, h * 0.86); c.closePath(); c.fill();
  },
  only: (f, clip) => (c, w, h) => { f(c, w, h); c.globalCompositeOperation = "destination-in"; clip(c, w, h); c.globalCompositeOperation = "source-over"; },
};
const dripLine = (y, big, seed = 0) => (c, w) => { // everything above a wavy line
  c.beginPath(); c.moveTo(-90, -400); c.lineTo(w + 90, -400); c.lineTo(w + 90, y);
  for (let x = w + 90; x >= -90; x -= 1.5) {
    const u = (x + 400 + seed * 37) / (big * 0.74), n = Math.floor(u), long = Math.abs(Math.sin(n * 12.9898 + seed * 4.1) * 43758.5453) % 1;
    c.lineTo(x, y - big * 0.12 + big * (0.24 + long * 0.86) * Math.pow(Math.sin((u - n) * Math.PI), 0.55)); // rounded tongues, all different lengths
  }
  c.fill();
};
const lie = (n, f) => (c, w, h) => { let a = 7; const r = () => ((a = (a * 16807) % 2147483647) / 2147483647); for (let i = 0; i < n; i++) f(c, w, h, r, i); };
const seeds = (n, size = 1) => ({
  m: "glaze", c: "#fff0cf", lam: 2, sh: [1, 1.5, 0.4], p: lie(n, (c, w, h, r, i) => {
    const u = (i + 0.5) / n, x = w * (0.14 + u * 0.72), arch = Math.sqrt(Math.max(0, 1 - ((x / w - 0.5) * 2) ** 2));
    c.beginPath(); c.ellipse(x, h * (0.86 - arch * (0.38 + 0.36 * r())), 4.6 * size, 2.7 * size, r() * 3, 0, TAU); c.fill();
  }),
});
const COL = { bun: "#eda04c", leaf: "#86d45c", tomato: "#e8354d", cheese: "#ffc62e", egg: "#fffaf0", yolk: "#ffab1f", patty: "#8d4c2b", pickle: "#7db53c", ham: "#ffa9b6", caramel: "#8a3a12", custard: "#ffd564", choc: "#53270f", cream: "#fffaf2" };

const Pantry = {
  /* the nav burger, layer by layer; each is [height, ink, layers] */
  layers: {
    top: [82, "#4a1a0c", [{ m: "bread", c: COL.bun, lam: 26, p: shape.dome, sh: [4, 7, 0.24] }, seeds(15)]],
    leaf: [44, "#22460b", [{ m: "custard", c: COL.leaf, lam: 6, bump: 2.4, grain: 15, shade: [0.6, 0.76, 0.42], p: shape.frill(7), sh: [4, 7, 0.24] }]],
    tomato: [40, "#fff", [{ m: "jelly", c: "#e02f48", p: shape.rr(17), sh: [4, 7, 0.24] }]],
    cheese: [58, "#4a1a0c", [{ m: "custard", c: COL.cheese, lam: 7, p: shape.melt, sh: [4, 7, 0.24] }]],
    egg: [46, "#4a1a0c", [{ m: "mochi", c: COL.egg, lam: 10, opt: [0], p: shape.frill(3, 0.2), sh: [4, 7, 0.24] }]],
    patty: [46, "#fff4e2", [{ m: "biscuit", c: "#82421f", lam: 12, p: shape.rr(20), sh: [4, 7, 0.24] }]],
    pickle: [38, "#1f3a08", [{ m: "glaze", c: "#a4d24f", lam: 8, shade: [0.6, 0.72, 0.4], p: shape.rr(15), sh: [4, 7, 0.24] }]],
    onion: [36, "#fff", [{ m: "jelly", c: "#8d4bb0", lam: 9, p: shape.rr(14), sh: [4, 7, 0.24] }]],
    ham: [42, "#5a1224", [{ m: "mochi", c: COL.ham, lam: 8, opt: [0.15], p: shape.frill(4, 0.22), sh: [4, 7, 0.24] }]],
    base: [54, "#4a1a0c", [{ m: "bread", c: COL.bun, lam: 18, p: shape.base, sh: [6, 10, 0.3] }]],
  },
  burger(w) { // a slider: a whole small burger in one dish
    const k = w / 120, h = 96 * k, z = (x, y, W, H, f) => shape.at(x * k, y * k, W * k, H * k, f), sh = [2 * k, 4 * k, 0.28];
    return Kitchen.dish(w, h, [
      { m: "bread", c: COL.bun, lam: 13 * k, p: z(5, 68, 110, 28, shape.base), sh: [6 * k, 10 * k, 0.3] },
      { m: "biscuit", c: COL.patty, lam: 9 * k, p: z(2, 56, 116, 19, shape.rr(10)), sh },
      { m: "custard", c: COL.leaf, lam: 5 * k, bump: 2, grain: 10, shade: [0.6, 0.76, 0.42], p: z(-3, 46, 126, 19, shape.frill(6)), sh },
      { m: "custard", c: COL.cheese, lam: 5 * k, p: z(3, 42, 114, 25, shape.melt), sh },
      { m: "bread", c: COL.bun, lam: 22 * k, p: z(2, 0, 116, 50, shape.dome), sh },
      { ...seeds(9, k), p: z(8, 0, 104, 40, seeds(9, 0.8).p) },
    ], { bleed: 22 });
  },
  slice(w, h, done, extra = [], o = {}) { return Kitchen.dish(w, h, [{ m: "toast", c: "#fff", opt: [done], p: shape.slice, sh: [7, 12, 0.3], lam: 7 * Math.max(0.8, w / 190) }, ...extra], { bleed: 22, ...o }); },
  pudding(w) {
    const h = w * 0.72;
    return Kitchen.dish(w, h, [
      { m: "custard", c: COL.custard, lam: w * 0.17, p: shape.cup, sh: [4, 8, 0.28] },
      { m: "glaze", c: COL.caramel, lam: w * 0.06, shade: [0.5, 0.4, 0.4], opt: [0.8], p: shape.only(shape.cup, dripLine(h * 0.19, w * 0.2, 3)), sh: [1, 2, 0.3] },
    ], { bleed: 18 });
  },
  ball(w, c, m = "mochi", extra = []) { return Kitchen.dish(w, w, [{ m, c, lam: w * 0.24, p: shape.oval, sh: [5, 9, 0.28] }, ...extra], { bleed: 18 }); },
  meatball(w) {
    return this.ball(w, "#94502c", "biscuit", [{ m: "glaze", c: "#c32f1c", lam: 7, p: shape.only(shape.oval, dripLine(w * 0.3, w * 0.24, 5)), sh: [2, 3, 0.35] }]);
  },
  heart(w, full = true) { return Kitchen.dish(w, w * 0.92, [full ? { m: "jelly", c: "#f0325a", lam: 7, p: shape.heart, sh: [2, 3, 0.3] } : { m: "mochi", c: "#f3d3d8", lam: 5, opt: [0], p: shape.heart, sh: null }], { bleed: 6 }); },
  bird(w) {
    const k = w / 120;
    return Kitchen.dish(w, w * 0.86, [
      { m: "plush", c: "#4a3a40", lam: 8 * k, opt: [4 * k], p: (c) => { c.save(); c.translate(30 * k, 56 * k); c.rotate(-0.42); c.beginPath(); c.ellipse(-24 * k, 0, 34 * k, 6.5 * k, 0, 0, TAU); c.fill(); c.restore(); }, sh: null },
      { m: "plush", c: "#ffffff", lam: 24 * k, opt: [8 * k], shade: [0.84, 0.78, 0.84], p: (c) => { c.beginPath(); c.ellipse(64 * k, 52 * k, 45 * k, 43 * k, 0, 0, TAU); c.fill(); }, sh: [6 * k, 9 * k, 0.3] },
      { m: "plush", c: "#b98a86", lam: 10 * k, opt: [6 * k], p: (c) => { c.save(); c.translate(36 * k, 60 * k); c.rotate(-0.5); c.beginPath(); c.ellipse(0, 0, 25 * k, 13 * k, 0, 0, TAU); c.fill(); c.restore(); }, sh: [1, 3, 0.2] },
    ], { bleed: 30 * k });
  },
  chunk(w, h, seed = 1) { // a torn piece of loaf
    return [{ m: "bread", c: "#f0ab58", lam: 11, seed: seed * 0.17, p: (c, W, H) => {
      c.beginPath();
      for (let i = 0; i < 40; i++) { const a = (i / 40) * TAU, n = 1 + Math.sin(i * 2.4 + seed) * 0.022 + Math.sin(i * 5.1 + seed * 3) * 0.014; const e = 0.42;
        c.lineTo(W / 2 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e * (W / 2) * n, H / 2 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e * (H / 2) * n); }
      c.fill(); }, sh: [4, 7, 0.28] }];
  },
  cookie(w, kind, bites = []) {
    const R = w / 2, nibble = (c) => {
      if (!bites.length) return;
      c.globalCompositeOperation = "destination-out";
      bites.forEach(([x, y]) => { for (let i = 0; i < 7; i++) { const a = Math.atan2(R - y, R - x) + (i / 6 - 0.5) * 3.4; c.beginPath(); c.arc(x + Math.cos(a) * w * 0.13, y + Math.sin(a) * w * 0.13, w * 0.095, 0, TAU); c.fill(); } c.beginPath(); c.arc(x, y, w * 0.17, 0, TAU); c.fill(); });
      c.globalCompositeOperation = "source-over";
    };
    const cut = (f) => (c, W, H) => { f(c, W, H); nibble(c); };
    const round = (lump, n = 9) => (c) => { c.beginPath(); for (let i = 0; i < 80; i++) { const a = (i / 80) * TAU, r = R * (1 - lump + lump * Math.sin(a * n + 1) * 0.6 + lump * 0.4 * Math.sin(a * 5)); c.lineTo(R + Math.cos(a) * r, R + Math.sin(a) * r); } c.fill(); };
    const spread = (n, size, m, c, lam = 6) => ({ m, c, lam, sh: [1, 2, 0.4], p: cut(lie(n, (x, W, H, r, i) => {
      const a = i * (TAU / n) * (n > 10 ? 3 : 2) + 0.35, X = Math.cos(a), Y = Math.sin(a); // kept clear of the face
      const d = R * Math.max(i % 2 ? 0.8 : 0.56, Math.abs(X) > 0.55 ? 0.8 : 0);
      x.beginPath(); x.ellipse(R + X * d, R + Y * d, size * (0.8 + r() * 0.4), size * 0.8, r() * 3, 0, TAU); x.fill();
    })) });
    const dough = (c, f = round(0.03), o = {}) => ({ m: "biscuit", c, lam: w * 0.075, p: cut(f), sh: [8, 14, 0.5], shc: "20 4 0", ...o });
    const kinds = {
      necessary: [dough("#e3a75c"), spread(9, w * 0.055, "glaze", "#4b210e")],
      preferences: [dough("#f0c583", round(0.05, 12)), { m: "jelly", c: "#ff3f6c", lam: 9, sh: [1, 3, 0.4], p: cut(shape.at(w * 0.17, w * 0.19, w * 0.66, w * 0.64, shape.heart)) }],
      statistics: [dough("#d1934f", round(0.05, 7)), spread(14, w * 0.038, "glaze", "#4d2440", 4)],
      marketing: [dough("#e9b16b"), { m: "glaze", c: "#ff8fb0", lam: 9, sh: [2, 3, 0.35], shade: [0.8, 0.6, 0.72], p: cut((c) => { c.beginPath(); for (let i = 0; i < 80; i++) { const a = (i / 80) * TAU, r = R * (0.8 + 0.05 * Math.sin(a * 7)); c.lineTo(R + Math.cos(a) * r, R + Math.sin(a) * r); } c.fill(); }) },
        ...["#fff", "#8fe0c8", "#ffe066", "#a78bfa"].map((c, k) => ({ m: "glaze", c, lam: 2, sh: [1, 1, 0.35], p: cut(lie(6, (x, W, H, r, i) => { const a = (i * 4 + k) * 0.93, d = R * (0.5 + 0.22 * ((i * 7 + k * 3) % 5) / 5), px = R + Math.cos(a) * d, py = R + Math.sin(a) * d; if (Math.abs(py - R) < R * 0.24 && Math.abs(px - R) < R * 0.6) return; x.save(); x.translate(px, py); x.rotate(i + k); x.beginPath(); x.roundRect(-5, -1.9, 10, 3.8, 2); x.fill(); x.restore(); })) }))],
      thirdparty: [dough("#93bd77", round(0.09, 6)), spread(7, w * 0.06, "custard", "#c79bf2")],
      session: [dough("#7b431f", round(0.02)), { m: "cream", c: COL.cream, lam: 8, opt: [R, R, 9, 0.02], bump: 1.6, sh: [2, 4, 0.4], p: cut((c) => { c.beginPath(); c.arc(R, R, R * 0.62, 0, TAU); c.fill(); }) }],
    };
    return Kitchen.dish(w, w, kinds[kind], { bleed: 26 });
  },
  toaster(w, h) {
    return Kitchen.dish(w, h, [
      { m: "glaze", c: "#7c8b8e", lam: 5, p: (c) => { [0.17, 0.83].forEach((u) => { c.beginPath(); c.roundRect(w * u - 13, h - 8, 26, 14, 6); c.fill(); }); }, sh: [3, 5, 0.3] },
      { m: "glaze", c: "#ffd1dc", lam: 17, shade: [0.84, 0.62, 0.7], opt: [0.9], p: (c) => { c.beginPath(); c.roundRect(0, 0, w, h, [34, 34, 18, 18]); c.fill(); }, sh: [6, 12, 0.3] },
      { raw: (c) => { const g = c.createLinearGradient(0, 9, 0, 21); g.addColorStop(0, "#5a2230"); g.addColorStop(1, "#a5606e"); c.fillStyle = g; c.beginPath(); c.roundRect(24, 9, w - 48, 11, 5.5); c.fill(); } },
      { m: "glaze", c: "#fff4e2", lam: 5, p: shape.at(w - 9, 34, 20, 13, shape.rr(6)), sh: [2, 3, 0.35] },
    ], { bleed: 24 });
  },
  doily(w, c) {
    return Kitchen.dish(w, w, [{ m: "mochi", c, lam: 4, opt: [0], bump: 0, sh: [2, 5, 0.18], p: (x) => {
      const R = w / 2, n = 20;
      x.beginPath(); x.arc(R, R, R * 0.9, 0, TAU); x.fill();
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU; x.beginPath(); x.arc(R + Math.cos(a) * R * 0.88, R + Math.sin(a) * R * 0.88, R * 0.118, 0, TAU); x.fill(); }
      x.globalCompositeOperation = "destination-out";
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU; x.beginPath(); x.arc(R + Math.cos(a) * R * 0.89, R + Math.sin(a) * R * 0.89, R * 0.046, 0, TAU); x.fill();
        const b = a + Math.PI / n; x.beginPath(); x.ellipse(R + Math.cos(b) * R * 0.77, R + Math.sin(b) * R * 0.77, R * 0.05, R * 0.024, b, 0, TAU); x.fill(); }
      x.globalCompositeOperation = "source-over";
    } }], { bleed: 12 });
  },
  bento(w) { // nine compartments, 0 to 8
    const pad = w * 0.075, g = w * 0.035, s = (w - pad * 2 - g * 2) / 3, cell = (i) => [pad + (i % 3) * (s + g), pad + Math.floor(i / 3) * (s + g)];
    const inn = (i, f, k = 0.76) => shape.at(cell(i)[0] + (s * (1 - k)) / 2, cell(i)[1] + (s * (1 - k)) / 2, s * k, s * k, f), sh = [2, 4, 0.4];
    const tri = (c, W, H) => { c.beginPath(); c.moveTo(W * 0.5, H * 0.04); c.quadraticCurveTo(W * 0.62, 0.04, W * 0.7, H * 0.24); c.lineTo(W * 0.98, H * 0.76); c.quadraticCurveTo(W, H * 0.96, W * 0.8, H * 0.96); c.lineTo(W * 0.2, H * 0.96); c.quadraticCurveTo(0, H * 0.96, W * 0.02, H * 0.76); c.lineTo(W * 0.3, H * 0.24); c.quadraticCurveTo(W * 0.38, H * 0.04, W * 0.5, H * 0.04); c.fill(); };
    return Kitchen.dish(w, w, [
      { m: "glaze", c: "#b3202f", lam: 8, opt: [0.8], p: shape.rr(w * 0.12), sh: [8, 14, 0.34] },
      { raw: (c) => { for (let i = 0; i < 9; i++) { const [x, y] = cell(i), gr = c.createLinearGradient(0, y, 0, y + s); gr.addColorStop(0, "#2a0a10"); gr.addColorStop(1, "#571722"); c.fillStyle = gr; c.beginPath(); c.roundRect(x, y, s, s, s * 0.2); c.fill(); } } },
      { m: "mochi", c: "#fffdf6", lam: 9, bump: 2.6, grain: 4, opt: [0.2], p: (c) => { inn(0, tri, 0.84)(c); inn(8, tri, 0.84)(c); }, sh },
      { raw: (c) => { [0, 8].forEach((i) => { const [x, y] = cell(i); c.fillStyle = "#22382a"; c.beginPath(); c.roundRect(x + s * 0.34, y + s * 0.62, s * 0.32, s * 0.26, 2); c.fill(); }); } },
      { m: "custard", c: "#ffd34f", lam: 7, p: (c) => { inn(1, shape.rr(8), 0.78)(c); }, sh },
      { m: "jelly", c: "#ee4058", lam: 8, p: inn(2, shape.oval, 0.72), sh },
      { m: "custard", c: "#7fd056", lam: 5, bump: 3.4, grain: 6, shade: [0.5, 0.7, 0.35], p: inn(3, (c, W, H) => { [[0.3, 0.34, 0.28], [0.68, 0.32, 0.29], [0.5, 0.2, 0.24], [0.5, 0.5, 0.3]].forEach(([x, y, r]) => { c.beginPath(); c.arc(W * x, H * y, W * r, 0, TAU); c.fill(); }); c.fillRect(W * 0.4, H * 0.6, W * 0.2, H * 0.36); }), sh },
      { m: "custard", c: "#ff9466", lam: 7, p: inn(4, shape.heart, 0.78), sh },
      { m: "mochi", c: "#ffb8c6", lam: 9, p: inn(5, shape.oval, 0.76), sh },
      { m: "biscuit", c: "#94502c", lam: 9, p: inn(6, shape.oval, 0.76), sh },
      { m: "glaze", c: "#a98be8", lam: 9, p: inn(7, shape.rr(14), 0.72), sh },
    ], { bleed: 24 });
  },
  lid(w) {
    return Kitchen.dish(w, w, [
      { m: "glaze", c: "#d8323f", lam: 13, opt: [0.9], p: shape.rr(w * 0.13), sh: [7, 13, 0.34] },
      { m: "glaze", c: "#ffd9e0", lam: 3, sh: null, p: (c) => { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - Math.PI / 2; c.beginPath(); c.ellipse(w * 0.78 + Math.cos(a) * w * 0.062, w * 0.78 + Math.sin(a) * w * 0.062, w * 0.054, w * 0.04, a, 0, TAU); c.fill(); } } },
      { m: "custard", c: "#ffd34f", lam: 3, sh: null, p: (c) => { c.beginPath(); c.arc(w * 0.78, w * 0.78, w * 0.028, 0, TAU); c.fill(); } },
    ], { bleed: 24 });
  },
  pie(w, i, n, c) { // slice i of n; the point is at the middle of the dish
    const R = w / 2, a0 = (i / n) * TAU - Math.PI / 2 + 0.035, a1 = ((i + 1) / n) * TAU - Math.PI / 2 - 0.035;
    const arc = (r0, r1) => (x) => { x.beginPath(); x.arc(R, R, r1, a0, a1); x.arc(R, R, r0, a1, a0, true); x.closePath(); x.lineJoin = "round"; x.lineWidth = 7; x.fill(); x.stroke(); };
    const petals = (x) => { for (let k = 0; k < 6; k++) { const a = mix(a0, a1, (k + 0.5) / 6); x.beginPath(); x.ellipse(R + Math.cos(a) * R * 0.9, R + Math.sin(a) * R * 0.9, R * 0.095, R * 0.086, a, 0, TAU); x.fill(); } };
    const mid = (a0 + a1) / 2, u = [Math.cos(mid), Math.sin(mid)];
    return Kitchen.dish(w, w, [
      { m: "bread", c: "#e9a553", lam: 9, p: arc(R * 0.2, R * 0.86), sh: [7, 12, 0.32] },
      { m: "jelly", c, lam: 13, p: arc(R * 0.24, R * 0.79), sh: null },
      { m: "bread", c: "#f0b05f", lam: 9, p: petals, sh: [2, 4, 0.34] },
      { m: "cream", c: COL.cream, lam: 9, opt: [R + u[0] * R * 0.36, R + u[1] * R * 0.36, 7, 0.14], sh: [2, 4, 0.3], p: (x) => { x.beginPath(); x.arc(R + u[0] * R * 0.36, R + u[1] * R * 0.36, R * 0.07, 0, TAU); x.fill(); } },
    ], { bleed: 26 });
  },
  cherry(w) {
    return Kitchen.dish(w, w, [
      { m: "glaze", c: "#e01f3d", lam: w * 0.22, opt: [1], shade: [0.6, 0.3, 0.42], p: shape.oval, sh: [6, 10, 0.36] },
      { raw: (c) => { c.strokeStyle = "#5b8f2f"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(w * 0.52, w * 0.1); c.quadraticCurveTo(w * 0.56, -w * 0.22, w * 0.86, -w * 0.3); c.stroke(); } },
    ], { bleed: 30 });
  },
};

/* Dress an element in a baked skin that keeps up with its size. */
function skin(el, layers, { bleed = 22, z = -1, after } = {}) {
  const c = document.createElement("canvas");
  c.className = "skin";
  c.setAttribute("aria-hidden", "true");
  c.style.zIndex = z;
  el.prepend(c);
  let near = false, key = "";
  const bakeIt = (force) => {
    const w = el.offsetWidth, h = el.offsetHeight, k = w + "x" + h;
    if (!near || !w || (k === key && !force)) return;
    key = k;
    Kitchen.dish(w, h, layers(w, h), { bleed, into: c });
    c.style.cssText = `z-index:${z};left:${-bleed}px;top:${-bleed}px;width:${c.width / c.dpr}px;height:${c.height / c.dpr}px`;
    after?.(c);
  };
  new IntersectionObserver(([e]) => { near = e.isIntersecting; bakeIt(); }, { rootMargin: "700px" }).observe(el);
  new ResizeObserver(() => bakeIt()).observe(el);
  return () => { key = ""; bakeIt(true); };
}
/* A canvas the size of its box, in CSS pixels, that sharpens itself. */
function sheet(el, bleed = 0) {
  const ctx = el.getContext("2d"), box = { w: 0, h: 0, ctx, el };
  const fit = () => {
    const r = Math.min(2, devicePixelRatio || 1), w = el.offsetWidth, h = el.offsetHeight;
    if (w === box.w && h === box.h) return;
    box.w = w; box.h = h;
    el.width = w * r; el.height = h * r;
    box.r = r;
    box.changed?.();
  };
  new ResizeObserver(fit).observe(el);
  fit();
  box.clear = () => { ctx.setTransform(box.r, 0, 0, box.r, 0, 0); ctx.clearRect(0, 0, box.w, box.h); };
  box.at = () => el.getBoundingClientRect();
  return box;
}
