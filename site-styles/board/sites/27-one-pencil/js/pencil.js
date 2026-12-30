/* A small pencil engine. Strokes are painted with a tiling "paper tooth" texture,
   so graphite only lands on the high points of the paper and layers build up like the real thing. */
const Pencil = (() => {
  const TAU = Math.PI * 2;
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // name: [colour, how much of the paper tooth gets covered]
  const INKS = {
    faint: ["#2b2d33", 0.4],
    hb: ["#2b2d33", 0.62],
    dark: ["#24262b", 0.8],
    blue: ["#5fa9d8", 0.55],
    paint: ["#2f73a8", 0.72],
    pink: ["#d9808a", 0.7],
  };
  // seven grades of graphite, hard to soft
  [0.3, 0.38, 0.52, 0.62, 0.7, 0.78, 0.9].forEach((cover, i) => { INKS[`grade${i}`] = ["#26282d", cover]; });

  // the same pencils on black paper
  const ON_BLACK = { blue: "#4f8fbd", paint: "#6db3e2", pink: "#e79aa3" };
  let paper = "white";

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const TILE = 256;
  const tooth = (() => {
    const r = rng(77);
    const raw = Float32Array.from({ length: TILE * TILE }, r);
    const at = (x, y) => raw[((y + TILE) % TILE) * TILE + ((x + TILE) % TILE)];
    return raw.map((v, i) => {
      const x = i % TILE, y = (i / TILE) | 0;
      const soft = (at(x + 1, y) + at(x - 1, y) + at(x, y + 1) + at(x, y - 1)) / 4;
      return v * 0.55 + soft * 0.45;
    });
  })();

  const tiles = {};
  function tile(ink, on) {
    const key = on + ink;
    if (tiles[key]) return tiles[key];
    const [white, cover] = INKS[ink];
    const hex = on === "black" ? ON_BLACK[ink] || "#eceee9" : white;
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const c = document.createElement("canvas");
    c.width = c.height = TILE;
    const cx = c.getContext("2d");
    const img = cx.createImageData(TILE, TILE);
    tooth.forEach((v, i) => {
      img.data.set(rgb, i * 4);
      img.data[i * 4 + 3] = 255 * Math.max(0, Math.min(1, (cover - v) * 5 + 0.25));
    });
    cx.putImageData(img, 0, 0);
    return (tiles[key] = c);
  }

  function pattern(ctx, ink) {
    const cache = (ctx._inks ||= {}), on = ctx._paper || paper, key = on + ink;
    if (!cache[key]) {
      cache[key] = ctx.createPattern(tile(ink, on), "repeat");
      cache[key].setTransform(new DOMMatrix().scale(1.3 / DPR));
    }
    return cache[key];
  }

  function fit(canvas, w, h) {
    canvas.width = Math.round(w * DPR);
    canvas.height = Math.round(h * DPR);
    const ctx = canvas.getContext("2d");
    ctx._inks = null;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.lineCap = ctx.lineJoin = "round";
    return ctx;
  }

  function spline(p, closed) {
    const out = [], n = p.length;
    const g = (i) => (closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
      const steps = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 7));
      for (let k = 0; k < steps; k++) {
        const t = k / steps, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
      }
    }
    out.push(closed ? out[0] : p[n - 1]);
    return out;
  }

  class Sketch {
    constructor(canvas, w, h, seed = 1) {
      this.canvas = canvas;
      this.w = w;
      this.h = h;
      this.ctx = fit(canvas, w, h);
      this.r = rng(seed);
      this.restart();
    }

    restart() {
      this.ops = [];
      this.total = 0;
      this.i = 0;
      this.done = 0;
      this.drawn = 0;
      this.tip = [0, 0];
      cancelAnimationFrame(this.raf);
    }

    j(n) { return (this.r() - 0.5) * 2 * n; }

    push(op) {
      this.ops.push(op);
      this.total += op.len;
      return this;
    }

    stroke(pts, { ink = "hb", w = 1.4 } = {}) {
      if (pts.length > 1) this.push({ pts, ink, w, len: pts.length - 1, k: this.r() * 9 });
      return this;
    }

    line(x1, y1, x2, y2, o = {}) {
      const d = Math.hypot(x2 - x1, y2 - y1) || 1;
      const over = o.over ?? Math.min(3, d * 0.03);
      const ux = (x2 - x1) / d, uy = (y2 - y1) / d;
      const n = Math.max(2, Math.ceil(d / 9));
      const bow = this.j(Math.min(2.2, d * 0.012)), wob = Math.min(0.7, d * 0.02), ph = this.r() * 9;
      const a = -over * this.r(), b = d + over * this.r();
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, s = a + (b - a) * t;
        const off = Math.sin(t * Math.PI) * bow + Math.sin(ph + s * 0.09) * wob;
        pts.push([x1 + ux * s - uy * off, y1 + uy * s + ux * off]);
      }
      return this.stroke(pts, o);
    }

    // straight-edged shape, each side drawn on its own and gone over twice
    poly(p, o = {}) {
      for (let pass = 0; pass < (o.passes ?? 2); pass++) {
        p.forEach((a, i) => {
          const b = p[(i + 1) % p.length];
          this.line(a[0] + this.j(1), a[1] + this.j(1), b[0] + this.j(1), b[1] + this.j(1), o);
        });
      }
      return this;
    }

    rect(x, y, w, h, o) { return this.poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], o); }

    curve(p, o = {}) {
      for (let pass = 0; pass < (o.passes ?? 2); pass++) {
        const amp = o.amp ?? 1.3;
        this.stroke(spline(p.map(([x, y]) => [x + this.j(amp), y + this.j(amp)]), o.closed), o);
      }
      return this;
    }

    ellipse(x, y, rx, ry, o = {}) {
      for (let pass = 0; pass < (o.passes ?? 2); pass++) {
        const s = this.r() * TAU, n = Math.max(10, Math.ceil((rx + ry) / 3)), ph = this.r() * 9, pts = [];
        const over = 0.3 + this.r() * 0.3, amp = Math.min(1.6, (rx + ry) * 0.012);
        for (let i = 0; i <= n; i++) {
          const a = s + ((TAU + over) * i) / n, k = Math.sin(a * 2 + ph) * amp + (i / n) * amp;
          pts.push([x + Math.cos(a) * (rx + k), y + Math.sin(a) * (ry + k)]);
        }
        this.stroke(pts, o);
      }
      return this;
    }

    hatch(p, angle, gap, o = {}) {
      const c = Math.cos(angle), s = Math.sin(angle);
      const q = p.map(([x, y]) => [x * c + y * s, y * c - x * s]);
      const ys = q.map((v) => v[1]), end = Math.max(...ys);
      const j = o.jitter ?? 2;
      for (let y = Math.min(...ys) + gap * 0.5; y < end; y += gap * (0.75 + this.r() * 0.5)) {
        const xs = [];
        q.forEach((a, i) => {
          const b = q[(i + 1) % q.length];
          if (a[1] > y !== b[1] > y) xs.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
        });
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) {
          const a = xs[i] + this.j(j), b = xs[i + 1] + this.j(j), y2 = y + this.j(0.8);
          if (b - a > 2) this.line(a * c - y * s, a * s + y * c, b * c - y2 * s, b * s + y2 * c, { w: 1, over: 0, ...o });
        }
      }
      return this;
    }

    // lift graphite off so something can sit in front
    lift(p) { return this.push({ lift: p, len: 0.01 }); }

    custom(len, fn) { return this.push({ fn, len }); }

    segment(op, i) {
      const { ctx } = this, [a, b] = [op.pts[i], op.pts[i + 1]], n = op.pts.length - 1;
      const taper = n > 3 ? Math.min(1, 0.55 + Math.min(i, n - 1 - i) * 0.25) : 0.9;
      ctx.strokeStyle = pattern(ctx, op.ink);
      ctx.lineWidth = op.w * taper * (0.88 + 0.22 * Math.sin(op.k + i * 0.7));
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.stroke();
      this.tip = b;
    }

    to(t) {
      const goal = t * this.total + 1e-6;
      while (this.i < this.ops.length) {
        const op = this.ops[this.i];
        const want = Math.min(op.len, goal - this.done);
        if (want <= 0) break;
        if (op.lift) {
          this.ctx.save();
          this.ctx.globalCompositeOperation = "destination-out";
          this.ctx.beginPath();
          op.lift.forEach((p) => this.ctx.lineTo(p[0], p[1]));
          this.ctx.fill();
          this.ctx.restore();
          this.drawn = op.len;
        } else if (op.fn) {
          this.tip = op.fn(this.ctx, this.drawn / op.len, want / op.len) || this.tip;
          this.drawn = want;
        } else {
          while (this.drawn + 1 <= want + 1e-6) this.segment(op, this.drawn++);
        }
        if (this.drawn < op.len - 1e-3) break;
        this.done += op.len;
        this.drawn = 0;
        this.i++;
      }
      return this;
    }

    play(ms, onTip) {
      if (STILL) { this.to(1); onTip?.(this.tip, 1); return; }
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / ms));
        this.to(t);
        onTip?.(this.tip, t);
        if (t < 1) this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
  }

  return { get paper() { return paper; }, set paper(p) { paper = p; }, Sketch, rng, fit, pattern, spline, STILL, DPR, TAU };
})();
