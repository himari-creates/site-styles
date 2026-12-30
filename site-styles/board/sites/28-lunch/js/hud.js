/* Headings you can poke, and the instruments that stay on screen:
   a burger that is the menu, a pudding that shows how lunch feels, a trail of bread, and a toaster. */
const $ = (s, r = document) => r.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
if (!Kitchen.ok) { root.classList.add("no-kitchen"); $("#layers").inert = false; all(".plate").forEach((b) => { b.disabled = true; }); }
const TYPE = '"Cherry Bomb One"', READ = '"Zen Maru Gothic"';
const FLAVOURS = {
  strawberry: ["Strawberry", "#ff9db4", "#dc2b52", "#ff4f7d"], melon: ["Melon", "#7fd6a4", "#0f8455", "#5fd394"], ramune: ["Ramune", "#7cc4f0", "#1670b8", "#4fb4f2"],
  grape: ["Grape", "#bd9bf0", "#7a3fc4", "#a473ee"], yuzu: ["Yuzu", "#ffd23f", "#b85a00", "#ffcf33"], peach: ["Peach", "#ffb27d", "#cf4320", "#ff9152"],
};
const TEXTURES = {
  jelly: ["Jelly", null, "#fff", "Wobbles for ages. Light goes in at the top and comes out at the bottom, which is why the underside glows."],
  custard: ["Custard", "#ffd564", "#4a1a0c", "Heavier than jelly and gives up sooner. Smooth enough to have a shine, soft enough for the shine to be blurry."],
  mochi: ["Mochi", "#ffc3d2", "#4a1a0c", "Stretches a long way and takes its time coming back. The dust is potato starch, so it doesn't stick to you."],
  bread: ["Bun", "#f0a850", "#4a1a0c", "Springs straight back, because it's mostly air. Brown where the oven could see it and pale where it couldn't."],
  plush: ["Plush", "#ffb1c4", "#4a1a0c", "Not a food. It was already here when we arrived and nobody has the heart to say anything."],
  glaze: ["Chocolate", "#6b3015", "#fff", "Set firm with a hard, clear shine. Doesn't care for being squeezed, and warms up if you keep at it."],
};
const Look = {
  flavour: "strawberry", texture: "jelly",
  get jelly() { return FLAVOURS[this.flavour][2]; },
  get btn() { const [, c, ink] = TEXTURES[this.texture]; return { m: this.texture, c: c || this.jelly, ink }; },
};
const Tab = { menus: new Set(), dropped: 0, stolen: 0, toasts: 0, bites: 0, flavours: new Set(), pokes: 0, squeezed: 0, changed() {} };

/* ---------- pointer and scroll ---------- */
addEventListener("pointermove", (e) => {
  const p = Mood.pointer;
  p.vx = mix(p.vx, e.clientX - p.x, 0.5); p.vy = mix(p.vy, e.clientY - p.y, 0.5);
  p.x = e.clientX; p.y = e.clientY; p.on = true; Mood.idle = 0;
  if (Mood.nap) nightlight();
}, { passive: true });
/* The dark, with a hole in it around the pointer. It's one small picture stretched very large, so moving it costs nothing. */
const dark = $("#dusk canvas");
const nightlight = () => { dark.style.transform = `translate(${Mood.pointer.x}px, ${Mood.pointer.y}px)`; };
const dim = () => {
  const x = dark.getContext("2d"), px = 512 / (3 * Math.max(innerWidth, innerHeight)), g = x.createRadialGradient(256, 256, 0, 256, 256, 640 * px);
  [[0, "255 210 130 / .1"], [0.25, "190 140 130 / .16"], [0.6, "74 52 130 / .38"], [1, "60 44 120 / .48"]].forEach(([at, c]) => g.addColorStop(at, `rgb(${c})`));
  x.clearRect(0, 0, 512, 512); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
};
dim(); addEventListener("resize", dim);
let lastY = scrollY, gliding = 0;
addEventListener("scroll", () => {
  const d = scrollY - lastY; lastY = scrollY;
  Mood.scroll = clamp(Mood.scroll + d * 0.5, -120, 120); Mood.idle = 0;
  if (performance.now() > gliding && Math.abs(d) > 70) Mood.scare(Math.min(0.05, Math.abs(d) / 5000));
}, { passive: true });
document.addEventListener("click", (e) => { if (e.target.closest('a[href^="#"]')) gliding = performance.now() + 1500; });

/* ---------- gingham, woven one thread at a time ---------- */
function weave(colour) {
  const sharp = devicePixelRatio > 1.3, n = sharp ? 192 : 96, th = sharp ? 4 : 3, c = document.createElement("canvas"), x = c.getContext("2d"), im = x.createImageData(n, n), col = Kitchen.ok ? Kitchen.rgb(colour) : [1, 0.6, 0.7], white = [1, 0.975, 0.965];
  c.width = c.height = n;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const over = (Math.floor(i / th) + Math.floor(j / th)) & 1; // is the upright thread on top here?
    const u = (((over ? i : j) % th) + 0.5) / th - 0.5, v = (((over ? j : i) % th) + 0.5) / th - 0.5;
    const up = i < n / 2, across = j < n / 2, dyed = over ? up : across, half = up !== across ? 0.3 : 0; // where the two mix, soften the speckle
    const base = (dyed ? col : white).map((v, q) => mix(v, (col[q] + white[q]) / 2, half));
    const lit = 1.02 - u * u * 0.34 - v * v * 0.2 - (over ? 0 : 0.012) + (((i * 7 + j * 13) % 5) - 2) * 0.003;
    const k = (j * n + i) * 4;
    for (let q = 0; q < 3; q++) im.data[k + q] = clamp(base[q] * (dyed ? mix(1, lit, 0.8) : lit), 0, 1) * 255;
    im.data[k + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  root.style.setProperty("--cloth", `url(${c.toDataURL()})`);
}
weave(FLAVOURS.strawberry[1]);

/* ---------- a soft thing with a face ---------- */
class Critter {
  constructor(dish, { fx = 0.5, fy = 0.5, fs = 40, keen = 1, wob = 1, reach = 210, plain = false } = {}) {
    Object.assign(this, { dish, fx, fy, fs, wob, reach, plain });
    this.eyes = new Eyes(keen);
    this.lean = new Spring(0, 150, 5); this.squash = new Spring(0, 190, 6); this.bend = new Spring(0, 260, 5);
    this.seed = Math.random() * 9; this.next = 2 + Math.random() * 7; this.feel = null; this.until = 0;
  }
  poke(hard = 1) { this.squash.v += 4.2 * hard; this.lean.v += (Math.random() - 0.5) * 5 * hard; this.bend.v += (Math.random() - 0.5) * 6 * hard; Mood.idle = 0; }
  show(mood, s = 1.4) { this.feel = mood; this.until = performance.now() + s * 1000; }
  /* cx, cy: where it is in the window */
  update(t, dt, cx, cy) {
    const p = Mood.pointer;
    this.eyes.at(cx, cy, dt);
    const near = p.on ? clamp(1 - this.eyes.near / this.reach, 0, 1) : 0, side = Math.sign(cx - p.x) || 1, awake = Mood.nap ? 0.2 : 1;
    this.near = near;
    this.lean.to = (Mood.fork ? side * near * 0.24 : -side * near * 0.09) * this.wob * awake;
    this.squash.to = (Mood.fork ? near * 0.1 : -near * 0.05) * this.wob;
    this.lean.v += p.vx * near * 0.012 * this.wob;
    this.squash.v += Mood.scroll * 0.0032 * this.wob; this.bend.v += Mood.scroll * 0.004 * this.wob * Math.sin(this.seed);
    if (Mood.nerves > 0.7) this.lean.v += Math.sin(t * 45 + this.seed) * Mood.nerves * 0.5;
    this.next -= dt;
    if (this.next < 0) { this.next = 3 + Math.random() * 8; if (Mood.name !== "sleep") { this.squash.v += 1.1 * this.wob; this.lean.v += (Math.random() - 0.5) * 1.6 * this.wob; } }
    const a = this.lean.step(dt), b = this.squash.step(dt), c = this.bend.step(dt);
    this.pose = { lean: clamp(this.lean.x, -0.5, 0.5), squash: clamp(this.squash.x, -0.3, 0.42), bend: clamp(this.bend.x, -0.4, 0.4) };
    const [l0, l1] = this.eyes.look, key = [this.mood, l0.toFixed(2), l1.toFixed(2), this.eyes.blink.toFixed(1), Mood.shy, this.sweats ? t.toFixed(1) : 0].join();
    const moved = a || b || c || key !== this.key;
    this.key = key;
    return moved;
  }
  get mood() {
    if (this.feel && performance.now() < this.until) return this.feel;
    const m = Mood.name;
    if (m === "sleep" || !this.near) return m;
    return Mood.fork ? (this.near > 0.72 ? "squeezed" : "worried") : this.near > 0.45 ? "love" : m;
  }
  get sweats() { const m = this.mood; return m === "worried" || m === "dizzy"; }
  draw(ctx, x, y, t) {
    const d = this.dish;
    wobble(ctx, d, x, y, this.pose);
    if (this.plain) return;
    const [px, py] = follow(d.w * this.fx, d.h * this.fy, d, this.pose);
    ctx.save();
    ctx.translate(x + px, y + py);
    ctx.rotate(this.pose.lean * 0.7);
    ctx.scale(1 + this.pose.squash * 0.5, 1 - this.pose.squash * 0.7);
    face(ctx, 0, 0, this.fs, { mood: this.mood, look: this.eyes.look, blink: this.eyes.blink, t: STILL ? 0.4 : t + this.seed, ink: this.ink || Mood.ink, sweat: this.fs > 34 });
    ctx.restore();
  }
}

/* ---------- headings ---------- */
const drips = (p, H, fs, c, i, deep = 0.2) => ({ m: "glaze", c, lam: fs * 0.036, shade: [0.5, 0.4, 0.4], opt: [0.85], sh: [fs * 0.012, fs * 0.018, 0.34], p: shape.only(p, (x, w) => dripLine(H - x.measureText(p.ch).actualBoundingBoxAscent + fs * deep, fs * 0.17, i * 1.7)(x, w)) });
const RECIPES = {
  pudding: (p, H, fs, i) => [{ m: "custard", c: COL.custard, lam: fs * 0.12, p, sh: [fs * 0.026, fs * 0.04, 0.32] }, drips(p, H, fs, COL.caramel, i)],
  tomato: (p, H, fs) => [{ m: "jelly", c: "#e3304a", lam: fs * 0.11, p, sh: [fs * 0.04, fs * 0.06, 0.3] }],
  flavour: (p, H, fs) => [{ m: "jelly", c: Look.jelly, lam: fs * 0.11, p, sh: [fs * 0.04, fs * 0.06, 0.3] }],
  bread: (p, H, fs) => [{ m: "bread", c: "#e8963f", lam: fs * 0.11, p, sh: [fs * 0.04, fs * 0.06, 0.34] }],
  toast: (p, H, fs) => [{ m: "toast", c: "#fff", lam: fs * 0.055, opt: [0.66], p, sh: [fs * 0.04, fs * 0.06, 0.34] }],
  cream: (p, H, fs) => [{ m: "custard", c: COL.cream, lam: fs * 0.11, shade: [0.92, 0.78, 0.72], p, sh: [fs * 0.04, fs * 0.07, 0.5], shc: "20 4 0" }],
  pickle: (p, H, fs) => [{ m: "glaze", c: "#69a32c", lam: fs * 0.1, shade: [0.55, 0.68, 0.36], opt: [0.8], p, sh: [fs * 0.04, fs * 0.06, 0.3] }],
  texture: (p, H, fs) => [{ m: Look.btn.m, c: Look.btn.c, lam: fs * 0.11, opt: Look.btn.m === "plush" ? [fs * 0.07] : undefined, p, sh: [fs * 0.04, fs * 0.06, 0.3], shc: "20 50 90" }],
  syrup: (p, H, fs, i) => [{ m: "bread", c: "#eba14d", lam: fs * 0.11, p, sh: [fs * 0.04, fs * 0.06, 0.32] }, drips(p, H, fs, "#8f3d0c", i, 0.16)],
  plush: (p, H, fs) => [{ m: "plush", c: "#ff7f9e", lam: fs * 0.12, opt: [fs * 0.075], p, sh: [fs * 0.04, fs * 0.06, 0.34] }],
};
/* The roomiest spot in a letter: the middle of the biggest circle that fits. */
function roomiest(ch, fs) {
  const n = 96, c = document.createElement("canvas"), x = c.getContext("2d", { willReadFrequently: true });
  c.width = c.height = n;
  x.font = `72px ${TYPE}`; x.fillText(ch, 6, 72);
  const a = x.getImageData(0, 0, n, n).data, d = new Float32Array(n * n), tall = 72 - x.measureText(ch).actualBoundingBoxAscent;
  for (let j = 1; j < n; j++) for (let i = 1; i < n - 1; i++) d[j * n + i] = a[(j * n + i) * 4 + 3] > 120 ? Math.min(d[j * n + i - 1] + 1, d[(j - 1) * n + i] + 1, d[(j - 1) * n + i - 1] + 1.41, d[(j - 1) * n + i + 1] + 1.41) : 0;
  let best = [0, 0, 0];
  for (let j = n - 2; j > 0; j--) for (let i = n - 2; i > 0; i--) {
    const k = j * n + i;
    if (d[k]) d[k] = Math.min(d[k], d[k + 1] + 1, d[k + n] + 1, d[k + n + 1] + 1.41, d[k + n - 1] + 1.41);
    if (j > tall + 28 && d[k] - Math.abs(j - 46) * 0.03 > best[2]) best = [i, j, d[k]];
  }
  const k = fs / 72;
  return { x: (best[0] - 6) * k, y: (best[1] - 72) * k, r: best[2] * k };
}
class Letters {
  constructor(el) {
    this.el = el; this.recipe = el.dataset.letters; this.big = el.tagName === "H1";
    const text = el.textContent;
    el.setAttribute("aria-label", text);
    el.innerHTML = text.split(" ").map((w) => `<span class="w" aria-hidden="true">${[...w].map((c) => `<span class="c">${c}</span>`).join("")}</span>`).join(" ");
    this.canvas = document.createElement("canvas");
    this.canvas.className = "letters"; this.canvas.setAttribute("aria-hidden", "true");
    el.append(this.canvas);
    this.ctx = this.canvas.getContext("2d");
    this.all = [];
    new ResizeObserver(() => { if (this.near) this.set(); }).observe(el);
    new IntersectionObserver(([e]) => { this.near = e.isIntersecting; if (this.near && !this.all.length) this.set(); }, { rootMargin: "600px" }).observe(el);
    el.addEventListener("pointerdown", (e) => this.poke(e));
    Stage.add(el, this);
  }
  set(force) {
    const fs = parseFloat(getComputedStyle(this.el).fontSize), box = this.el.getBoundingClientRect(), key = [fs, box.width, box.height].join();
    if (key === this.key && !force) return;
    this.key = key;
    const pad = fs * 0.34, dpr = Math.min(2, devicePixelRatio || 1), ctx = this.ctx;
    const wide = Math.max(box.width, ...all(".w", this.el).map((w) => w.getBoundingClientRect().right - box.left));
    Object.assign(this.canvas.style, { left: -pad + "px", top: -pad + "px", width: wide + pad * 2 + "px", height: box.height + pad * 2 + "px" });
    this.canvas.width = (wide + pad * 2) * dpr; this.canvas.height = (box.height + pad * 2) * dpr;
    this.pad = pad; this.dpr = dpr;
    ctx.font = `${fs}px ${TYPE}`;
    const up = ctx.measureText("x").fontBoundingBoxAscent, H = fs * 0.76, made = new Map();
    this.all = all(".c", this.el).map((s, i) => {
      const r = s.getBoundingClientRect(), ch = s.textContent, p = (c) => { c.font = `${fs}px ${TYPE}`; c.fillText(ch, 0, H); };
      p.ch = ch;
      const id = this.big ? i : ch;
      if (!made.has(id)) made.set(id, Kitchen.dish(r.width, H, RECIPES[this.recipe](p, H, fs, i), { bleed: fs * 0.28 }));
      const spot = roomiest(ch, fs), old = this.all[i];
      const c = old || new Critter(null, { wob: this.big ? 1 : 0.8 });
      Object.assign(c, { dish: made.get(id), x: r.left - box.left, y: r.top - box.top + up - H, w: r.width, fx: spot.x / r.width, fy: (H + spot.y) / H, fs: this.big ? Math.max(spot.r * 1.95, fs * 0.15) : spot.r * 2.3, room: spot.r, reach: this.big ? fs * 0.95 : 150, plain: true, key: "" });
      return c;
    });
    if (this.big) this.all.forEach((c) => { c.plain = c.room < fs * 0.052; });
    else this.all.reduce((a, b) => (b.room > a.room * 1.04 ? b : a)).plain = false;
    this.dirty = true;
  }
  poke(e) {
    const b = this.el.getBoundingClientRect(), c = this.all.reduce((m, l) => (Math.hypot(b.left + l.x + l.w / 2 - e.clientX, b.top + l.y + l.dish.h / 2 - e.clientY) < Math.hypot(b.left + m.x + m.w / 2 - e.clientX, b.top + m.y + m.dish.h / 2 - e.clientY) ? l : m), this.all[0]);
    if (!c) return;
    prod(c, 0.8 + c.seed * 0.12);
  }
  draw(t, dt) {
    if (!this.all.length) return;
    const b = this.el.getBoundingClientRect();
    let go = this.dirty;
    this.all.forEach((c) => { if (c.update(t, dt, b.left + c.x + c.dish.w * c.fx, b.top + c.y + c.dish.h * c.fy)) go = true; });
    if (!go) return;
    this.dirty = false;
    const { ctx, dpr, pad } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
    this.all.forEach((c) => c.draw(ctx, c.x, c.y, t));
  }
}
/* Poking anything: rude with a fork, nice with a hand. */
function prod(c, pitch = 1, hard = 1) {
  c.poke(hard);
  Tab.pokes++; Tab.changed();
  if (Mood.fork) { c.show("squeezed", 1.6); Mood.scare(0.09); } else { c.show("love", 1.8); Mood.nerves = Math.max(0, Mood.nerves - 0.05); }
  Squeak.say(pitch * (Mood.fork ? 1.25 : 1));
}

/* ---------- buttons, slabs and their skins ---------- */
const reskin = [];
const SKINS = {
  btn: () => { const { m, c } = Look.btn; return [{ m, c, lam: 13, opt: m === "plush" ? [6] : undefined, p: shape.rr(40), sh: [6, 10, 0.32] }]; },
  plain: () => [{ m: "mochi", c: "#fff", lam: 13, opt: [0.2], p: shape.rr(40), sh: [6, 10, 0.24] }],
  slab: () => [{ m: "mochi", c: "#fffaf4", lam: 15, opt: [0], bump: 0, p: shape.rr(46), sh: [9, 18, 0.24] }],
  field: (w, h) => [{ m: "bread", c: "#e29a48", lam: 9, p: shape.rr(33), sh: [4, 8, 0.24] }, { raw: (c) => { const g = c.createLinearGradient(0, 8, 0, h); g.addColorStop(0, "#f3e2c2"); g.addColorStop(0.25, "#fffaf0"); c.fillStyle = g; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 26); c.fill(); } }],
};
function dress() {
  all("[data-skin]").forEach((el) => {
    const again = skin(el, SKINS[el.dataset.skin], { bleed: 26 });
    if (el.dataset.skin === "btn") reskin.push(again);
  });
}
function relook() {
  root.style.setProperty("--btn-ink", Look.btn.ink);
  reskin.forEach((f) => f());
  all("[data-letters=texture], [data-letters=flavour]").forEach((h) => { if (h.letters?.all.length) h.letters.set(true); });
}

/* ---------- the burger is the menu ---------- */
const Burger = (() => {
  const nav = $("#burger"), bun = $("#bun"), list = $("#layers"), items = all("li", list), gapped = 47;
  const parts = [{ el: bun, kind: "top" }, ...items.map((el) => ({ el, kind: el.dataset.layer }))];
  const face_ = document.createElement("canvas");
  let open = false, wide = 1, current = null;
  function build() {
    parts.forEach((p, i) => {
      const [h, ink, layers] = Pantry.layers[p.kind];
      Object.assign(p, { h, i, y: new Spring(0, 210, 13), s: new Spring(0.37, 190, 14), x: new Spring(0, 200, 12) });
      p.el.style.height = h + "px"; p.el.style.color = ink;
      if (i) p.el.style.zIndex = 11 - i;
      const a = $("a", p.el);
      if (a) a.innerHTML = `<span>${a.textContent}</span>`;
      skin(a || p.el, () => layers, { bleed: 14 });
    });
    face_.className = "skin"; face_.style.cssText = "left:0;top:0;width:236px;height:82px;z-index:3";
    bun.append(face_);
    place(true);
  }
  const shut = [0, 26, 34, 42, 49, 56, 63, 68, 73, 79];
  function place(now) {
    const small = innerWidth < 620 ? 0.27 : 0.37;
    wide = open ? Math.min(1, (innerHeight - 30) / 560, (innerWidth - 20) / 240) : small;
    parts.forEach((p, i) => {
      p.s.to = wide; p.x.to = 118 - 118 * wide;
      p.y.to = open ? (i ? 80 + (i - 1) * gapped : 0) * wide : shut[i] * (small / 0.37);
      if (now) ["s", "x", "y"].forEach((k) => { p[k].x = p[k].to; });
    });
  }
  function set(to) {
    if (open === to) return;
    open = to;
    bun.setAttribute("aria-expanded", open);
    list.inert = !open;
    nav.style.setProperty("--open", open ? 1 : 0);
    parts.forEach((p, i) => { p.y.v += (open ? 1 : -1) * i * 34; });
    Squeak.say(open ? 0.8 : 0.6, 0.18);
    eater.poke(0.6);
    place();
  }
  const eater = new Critter(null, { plain: true, reach: 160 });
  const fc = sheetless(face_, 236, 82);
  function sheetless(c, w, h) { const r = 2; c.width = w * r; c.height = h * r; const x = c.getContext("2d"); x.scale(r, r); return x; }
  bun.addEventListener("click", () => set(!open));
  list.addEventListener("click", (e) => { if (e.target.closest("a")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { set(false); bun.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (open && !nav.contains(e.target)) set(false); });
  addEventListener("resize", () => place());
  return {
    build, set,
    now(id) { current?.removeAttribute("aria-current"); current = items.map((li) => $("a", li)).find((a) => a.hash === "#" + id); current?.setAttribute("aria-current", "true"); },
    draw(t, dt) {
      const b = bun.getBoundingClientRect(), moving = eater.update(t, dt, b.left + b.width / 2, b.top + b.height * 0.6), lean = eater.pose.lean;
      parts.forEach((p, i) => {
        const cur = p.el.contains(current), y = p.y.step(dt), s = p.s.step(dt), x = p.x.step(dt), up = 1 - i / 10;
        const sq = 1 - eater.pose.squash * 0.5;
        p.el.style.transform = `translate(${(p.x.x - 74 * 0 + lean * 46 * up - (cur ? (open ? 26 : 7) : 0)).toFixed(2)}px, ${(p.y.x * sq).toFixed(2)}px) scale(${p.s.x.toFixed(4)})`;
      });
      if (moving || !this.did) { this.did = 1; fc.clearRect(0, 0, 236, 82); face(fc, 118, 48, 104, { mood: eater.mood, look: eater.eyes.look, blink: eater.eyes.blink, t, sweat: false }); }
    },
  };
})();

/* ---------- how lunch feels ---------- */
function nerves() {
  const el = $("#nerves canvas"), s = sheet(el), says = $("#nerves-says"), hearts = [];
  let pud, on, off, pill, word = "", k = 1;
  const build = () => {
    k = s.w / 300;
    pud = new Critter(Pantry.pudding(82 * k), { fy: 0.64, fs: 44 * k, reach: 180 });
    on = Pantry.heart(25 * k); off = Pantry.heart(25 * k, false);
    pill = Kitchen.dish(190 * k, 62 * k, [{ m: "mochi", c: "#fffaf4", lam: 10 * k, opt: [0], bump: 0, p: shape.rr(31 * k), sh: [5, 9, 0.24] }], { bleed: 16 });
    for (let i = 0; i < 5; i++) hearts[i] = new Spring(1, 260, 9);
  };
  s.changed = build; build();
  Stage.add(el, { draw(t, dt) {
    const b = s.at(), { ctx } = s, calm = (1 - Mood.nerves) * 5;
    s.clear();
    pud.update(t, dt, b.left + 48 * k, b.top + 60 * k);
    const px = 92 * k, py = 26 * k;
    ctx.drawImage(pill, px - 16, py - 16, pill.width / pill.dpr, pill.height / pill.dpr);
    hearts.forEach((h, i) => {
      const full = clamp(calm - i, 0, 1), rate = 1.6 + Mood.nerves * 7;
      h.to = 1 + (STILL ? 0 : Math.max(0, Math.sin(t * rate * 2.4 - i * 0.7)) * 0.07 * (0.4 + Mood.nerves)); h.step(dt);
      if (h.last !== undefined && Math.abs(full - h.last) > 0.03) h.v += (full - h.last) * 9;
      h.last = full;
      const x = px + (22 + i * 30) * k, y = py + 8 * k, z = clamp(h.x, 0.6, 1.5);
      ctx.save(); ctx.translate(x + 12.5 * k, y + 12 * k); ctx.scale(z, z); ctx.translate(-12.5 * k, -12 * k);
      ctx.drawImage(off, -6, -6, off.width / off.dpr, off.height / off.dpr);
      ctx.beginPath(); ctx.rect(-6, -6, 6 + 25 * k * full + (full === 1 ? 6 : 0), 60); ctx.clip();
      if (full > 0.02) ctx.drawImage(on, -6, -6, on.width / on.dpr, on.height / on.dpr);
      ctx.restore();
    });
    ctx.fillStyle = Mood.ink; ctx.font = `900 ${Math.max(13, 16 * k)}px ${READ}`; ctx.textAlign = "center";
    ctx.fillText(Mood.words, px + 95 * k, py + 51 * k);
    pud.draw(ctx, 6 * k, s.h - pud.dish.h - 8 * k, t);
    if (word !== Mood.words) { word = Mood.words; says.textContent = "Lunch is feeling: " + word; }
  } });
}

/* ---------- the toaster in the corner ---------- */
const Toast = (() => {
  const body = $("#toaster-body"), pop = $("#pop"), says = $("#pop-says"), y = new Spring(180, 170, 11), duck = new Spring(36, 150, 13), queue = [];
  let it, busy = 0, slice, done = 0.4;
  function next() {
    const n = queue.shift();
    if (!n) return;
    done = n.done; slice();
    says.textContent = n.text;
    says.style.color = done > 0.72 ? "#ffe9c4" : "#4a1a0c";
    y.to = 0; y.v = -900; it.poke(1.1); Squeak.say(1.5, 0.08);
    busy = n.hold;
  }
  return {
    build() {
      const d = Pantry.toaster(172, 92);
      it = new Critter(d, { fy: 0.6, fs: 58, wob: 0.5, reach: 190 });
      slice = skin(pop, (w, h) => [{ m: "toast", c: "#fff", lam: 6, opt: [done], p: shape.slice, sh: [2, 5, 0.3] }], { bleed: 12 });
      Object.assign(body.style, { left: -d.bleed + "px", top: 4 - d.bleed + "px", width: d.width / d.dpr + "px", height: d.height / d.dpr + "px" });
      const s = sheet(body);
      Stage.before.push((t, dt) => {
        y.step(dt);
        duck.to = busy > 0 || queue.length ? 0 : 36; duck.step(dt); // out of the way until there's toast
        $("#toaster").style.transform = `translateY(${duck.x.toFixed(1)}px)`;
        pop.style.transform = `translateY(${Math.max(-60, y.x).toFixed(1)}px)`;
        if (busy > 0) { busy -= dt; if (busy <= 0) { y.to = 180; setTimeout(next, 450); } }
        const b = body.getBoundingClientRect();
        if (b.top > innerHeight || !it.update(t, dt, b.left + b.width / 2, b.top + b.height * 0.6)) return;
        s.clear(); it.draw(s.ctx, d.bleed, d.bleed, t);
      });
    },
    say(text, { done: how = 0.38, hold = 4.4 } = {}) {
      if (queue.length > 1) queue.shift();
      queue.push({ text, done: how, hold });
      if (busy <= 0) next(); else busy = Math.min(busy, 0.7);
    },
  };
})();

/* ---------- breadcrumbs, and who eats them ---------- */
const Trail = (() => {
  const ol = $("#trail ol"), el = $("#thief"), walk = new Spring(0, 60, 11);
  let s, bird, hop = 0, stealing = false, n = 0;
  return {
    build() {
      s = sheet(el);
      bird = Pantry.bird(58);
      Stage.add(el, { draw(t, dt) {
        walk.step(dt);
        hop = Math.max(0, hop - dt * 2.6);
        const go = Math.abs(walk.v) > 12, up = go ? Math.abs(Math.sin(t * 13)) * 9 : Math.sin(hop * Math.PI) * 10;
        el.style.transform = `translateX(${walk.x.toFixed(1)}px)`;
        s.clear();
        s.ctx.save(); s.ctx.translate(12, s.h - 62 - up); drawBird(s.ctx, bird, stealing && !go ? Math.sin(t * 22) * 0.16 + 0.1 : 0, t); s.ctx.restore();
        if (!go && Math.random() < dt * 0.25 && Mood.name !== "sleep") hop = 1;
      } });
    },
    add(id, name) {
      const last = ol.lastElementChild;
      if (last?.dataset.id === id) return;
      last?.firstElementChild.removeAttribute("aria-current");
      const li = document.createElement("li"), a = document.createElement("a");
      li.dataset.id = id; li.className = "new"; a.href = "#" + id; a.textContent = name; a.setAttribute("aria-current", "location");
      li.append(a); ol.append(li);
      const seed = ++n;
      skin(a, (w, h) => Pantry.chunk(w, h, seed), { bleed: 16 });
      requestAnimationFrame(() => requestAnimationFrame(() => li.classList.remove("new")));
      if (ol.children.length > 4) this.steal();
    },
    steal() {
      if (stealing) return;
      stealing = true;
      walk.to = 74;
      setTimeout(() => { ol.firstElementChild.classList.add("gone"); Squeak.say(1.8, 0.07); }, 620);
      setTimeout(() => { ol.firstElementChild.remove(); walk.x -= 0; walk.to = 0; if (ol.offsetWidth) { Tab.stolen++; Tab.changed(); } }, 1080); // only if you could have seen her do it
      setTimeout(() => { stealing = false; if (ol.children.length > 4) this.steal(); }, 1700);
    },
  };
})();
/* She faces right. Draw at her top left corner; dip is how far she's bowing. */
function drawBird(ctx, d, dip, t) {
  const k = d.w / 120;
  ctx.save();
  ctx.translate(60 * k, 90 * k); ctx.rotate(dip); ctx.translate(-60 * k, -90 * k);
  ctx.strokeStyle = "#7a4a34"; ctx.lineWidth = 3.4 * k; ctx.lineCap = "round";
  [54, 76].forEach((x) => { ctx.beginPath(); ctx.moveTo(x * k, 90 * k); ctx.lineTo(x * k, 101 * k); ctx.lineTo((x + 7) * k, 101 * k); ctx.stroke(); });
  ctx.drawImage(d, -d.bleed, -d.bleed, d.width / d.dpr, d.height / d.dpr);
  const shut = Mood.name === "sleep" || (t * 0.31) % 1 < 0.035;
  ctx.fillStyle = ctx.strokeStyle = "#33191a";
  [70, 97].forEach((x) => { ctx.beginPath(); if (shut) { ctx.arc(x * k, 40 * k, 4.6 * k, 0.3, Math.PI - 0.3); ctx.stroke(); } else { ctx.ellipse(x * k, 42 * k, 4.6 * k, 5.6 * k, 0, 0, TAU); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc((x - 1.4) * k, 39.8 * k, 1.9 * k, 0, TAU); ctx.fill(); ctx.fillStyle = "#33191a"; } });
  ctx.fillStyle = "#f2a13a"; ctx.beginPath(); ctx.moveTo(80 * k, 46 * k); ctx.quadraticCurveTo(85 * k, 43 * k, 90 * k, 46 * k); ctx.quadraticCurveTo(86 * k, 54 * k, 85 * k, 54 * k); ctx.quadraticCurveTo(84 * k, 54 * k, 80 * k, 46 * k); ctx.fill();
  ctx.fillStyle = `rgb(255 120 140 / ${0.2 + Mood.shy * 0.5})`;
  [62, 102].forEach((x) => { ctx.beginPath(); ctx.ellipse(x * k, 52 * k, 6.5 * k, 4.4 * k, 0, 0, TAU); ctx.fill(); });
  ctx.restore();
}
