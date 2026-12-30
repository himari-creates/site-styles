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

/* ---------- lettering, and the pencil itself ---------- */
const Marks = (() => {
  function pencil(s, cx, top, length, half = 12) {
    const L = cx - half, R = cx + half, k = half / 12;
    const rub = top + 15 * k, metal = rub + 15 * k, tip = top + length, cone = tip - 32 * k;
    s.curve([[L + 1, rub], [L + 1, top + 5], [cx, top], [R - 1, top + 5], [R - 1, rub]], { amp: 0.4 });
    s.hatch([[L + 1, rub], [L + 2, top + 4], [cx, top + 1], [R - 2, top + 4], [R - 1, rub]], -0.7, 2.4, { ink: "pink", w: 2 });
    s.rect(L - 1, rub, half * 2 + 2, metal - rub, { passes: 1 });
    for (let x = L + 3; x < R; x += 3.4) s.line(x, rub + 2, x, metal - 2, { w: x > cx + 3 ? 1.8 : 0.9 });
    s.hatch([[L, metal], [R, metal], [R, cone], [L, cone]], 0.5, 2.6, { ink: "paint", w: 2.3, jitter: 1 });
    s.hatch([[cx + half * 0.35, metal], [R, metal], [R, cone], [cx + half * 0.35, cone]], -0.9, 4, { ink: "hb", w: 0.9, jitter: 1 });
    for (const x of [L, cx - half * 0.35, cx + half * 0.35, R]) s.line(x, metal, x, cone, { over: 0 });
    s.line(L, metal, L, cone, { over: 0 });
    s.curve([[L, cone], [L + half * 0.33, cone + 5 * k], [cx - half * 0.35, cone], [cx, cone + 6 * k], [cx + half * 0.35, cone], [R - half * 0.33, cone + 5 * k], [R, cone]], { amp: 0.3 });
    s.line(L, cone, cx, tip).line(R, cone, cx, tip);
    s.hatch([[cx + 2, cone + 6 * k], [R - 1, cone + 3 * k], [cx + 2, tip - 9 * k]], 1.2, 3, { ink: "faint" });
    s.hatch([[cx - half * 0.33, tip - 11 * k], [cx + half * 0.33, tip - 11 * k], [cx, tip]], 1.2, 1.2, { ink: "dark", w: 1.6, jitter: 0.3 });
  }
  function lettering(s, lines, size, lead, padX) {
    const { w, h } = s, W = Math.ceil(w), H = Math.ceil(h);
    const font = `900 ${size}px "Londrina Solid", Impact, sans-serif`;
    const base = (i) => size * 0.82 + i * lead;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const m = c.getContext("2d", { willReadFrequently: true });
    m.font = font;
    lines.forEach((t, i) => m.fillText(t, padX, base(i)));
    const px = m.getImageData(0, 0, W, H).data;
    const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H && px[((y | 0) * W + (x | 0)) * 4 + 3] > 120;
    const cap = size * 0.72;

    // blue construction lines go down first
    lines.forEach((t, i) => {
      const b = base(i), width = m.measureText(t).width;
      for (const y of [b, b - cap, b - cap * 0.52]) s.line(0, y, Math.min(w, width + padX * 2 + 14), y, { ink: "blue", w: 1 });
      for (let k = 0; k <= t.length; k++) {
        const x = padX + m.measureText(t.slice(0, k)).width;
        if (x <= padX + width) s.line(x + 5, b - cap - 14, x - 5, b + 14, { ink: "blue", w: 0.9 });
      }
    });

    const shade = (test, angle, gap, o) => {
      const co = Math.cos(angle), si = Math.sin(angle), R = Math.hypot(W, H) / 2, runs = [];
      for (let v = -R; v < R; v += gap * (0.8 + s.r() * 0.4)) {
        let from = null;
        for (let u = -R; u <= R; u += 2) {
          const x = W / 2 + u * co - v * si, y = H / 2 + u * si + v * co;
          const on = u < R - 2 && test(x, y);
          if (on && from === null) from = [x, y];
          if (!on && from) {
            if (Math.hypot(x - from[0], y - from[1]) > 5) runs.push([from[0], from[1], x, y]);
            from = null;
          }
        }
      }
      const row = (r) => lines.length > 1 ? Math.floor((r[1] + r[3]) / 2 / lead) * 1e5 : 0;
      runs.sort((a, b) => row(a) + a[0] - row(b) - b[0]);
      runs.forEach((r) => s.line(r[0] + s.j(1.5), r[1] + s.j(1.5), r[2] + s.j(1.5), r[3] + s.j(1.5), { over: 0, ...o }));
    };

    const outline = (dx, dy, lw) => lines.forEach((t, i) => {
      const width = m.measureText(t).width;
      s.custom(width / 7, (ctx, a, b) => {
        ctx.save();
        ctx.beginPath();
        ctx.rect(padX - 6 + a * (width + 12), base(i) - size, (b - a) * (width + 12), size * 1.3);
        ctx.clip();
        ctx.font = font;
        ctx.lineWidth = lw;
        ctx.strokeStyle = Pencil.pattern(ctx, "dark");
        ctx.strokeText(t, padX + dx, base(i) + dy);
        ctx.restore();
        return [padX + b * width, base(i) - cap * (0.5 + 0.45 * Math.sin(b * 40))];
      });
    });

    const g = Math.max(4, size / 62), drop = size * 0.035;
    outline(0, 0, 1.8);
    shade(inside, -0.95, g, { ink: "hb", w: 1.6 });
    shade((x, y) => {
      if (!inside(x, y)) return false;
      const i = Math.max(0, Math.min(lines.length - 1, Math.floor(y / lead)));
      return y > base(i) - cap * (0.5 + 0.12 * Math.sin(x * 0.03));
    }, -0.35, g, { ink: "hb", w: 1.5 });
    shade((x, y) => inside(x, y) && !inside(x + size * 0.05, y + size * 0.02), 1.15, g * 0.8, { ink: "dark", w: 1.6 });
    shade((x, y) => !inside(x, y) && inside(x - drop, y - drop), 0.12, g * 0.8, { ink: "blue", w: 1.8 });
    outline(1.4, -0.8, 1.2);
  }
  return { pencil, lettering };
})();

/* ---------- the kit's parts ---------- */
(() => {
  const { Sketch, STILL, TAU } = Pencil, root = document.documentElement, redraws = new Set();
  Kit.needs('900 80px "Londrina Solid"', '40px "Reenie Beanie"', '20px "Kalam"');
  document.body.insertAdjacentHTML("afterbegin", `<svg aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0"><filter id="graphite" x="-2%" y="-10%" width="104%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4" result="wobble"/><feDisplacementMap in="SourceGraphic" in2="wobble" scale="3" result="bent"/><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -5 3.9" result="tooth"/><feComposite in="bent" in2="tooth" operator="in"/></filter></svg>`);
  Pencil.paper = root.dataset.paper || "white";
  const near = new IntersectionObserver((all) => all.forEach((e) => { if (e.isIntersecting) e.target.pencil?.arrive(); }), { rootMargin: "0px 0px -8% 0px" });
  const sizes = new ResizeObserver((all) => all.forEach(({ target }) => target.pencil?.fit()));

  // Draw a picture. draw(canvas, (s, w, h) => { s.line(...); s.ellipse(...); s.hatch(...) }, milliseconds, seed)
  // It draws itself once when it comes into view, then stays.
  Pencil.draw = (canvas, build, ms = 1800, seed = 1) => {
    let sketch, seen = false, last = "";
    canvas.pencil = {
      fit(force) {
        const w = canvas.clientWidth, h = canvas.clientHeight, key = w + "x" + h;
        if (!w || !h || (key === last && !force)) return;
        last = key;
        if (sketch) cancelAnimationFrame(sketch.raf);
        sketch = new Sketch(canvas, w, h, seed);
        build(sketch, w, h);
        if (seen) sketch.to(1);
      },
      arrive() { if (seen) return; this.fit(); if (!sketch) return; seen = true; sketch.play(ms); },
      again(next = build, time = ms) { build = next; if (!sketch) return; sketch.ctx.clearRect(0, 0, sketch.w, sketch.h); sketch.restart(); build(sketch, sketch.w, sketch.h); sketch.play(time); },
    };
    redraws.add(canvas);
    sizes.observe(canvas); near.observe(canvas);
    canvas.pencil.fit();
    return canvas.pencil;
  };
  Pencil.pencil = Marks.pencil;

  // A pencilled edge that keeps up with its element and shades itself in when chosen.
  const edge = (e, { shade = () => 0, shape, pad = 6, w: weight = 1.7 } = {}) => {
    const c = document.createElement("canvas"), seed = 60 + Math.floor(Math.random() * 900);
    c.className = "pencil-edge"; c.setAttribute("aria-hidden", "true");
    e.prepend(c);
    let hover = false, last = "";
    const draw = () => {
      const w = e.offsetWidth + pad * 2, h = e.offsetHeight + pad * 2, on = shade(hover), key = [w, h, on, Pencil.paper].join();
      if (!e.offsetWidth || key === last) return;
      last = key;
      c.style.cssText = `width:${w}px;height:${h}px;left:${-pad}px;top:${-pad}px`;
      const s = new Sketch(c, w, h, seed), box = shape ? shape(w, h, pad) : [[pad, pad], [w - pad, pad], [w - pad, h - pad], [pad, h - pad]];
      if (on) s.hatch(box, -0.7, on > 1 ? 3.6 : 7, { ink: "blue", w: on > 1 ? 2.3 : 1.6 });
      s.poly(box, { w: weight, over: 6 }).to(1);
    };
    new ResizeObserver(draw).observe(e);
    e.addEventListener("pointerenter", () => { hover = true; draw(); });
    e.addEventListener("pointerleave", () => { hover = false; draw(); });
    e.addEventListener("focusin", draw); e.addEventListener("focusout", draw);
    for (const n of ["change", "click", "input"]) document.addEventListener(n, () => requestAnimationFrame(draw));
    new MutationObserver(draw).observe(e, { attributes: true, attributeFilter: ["aria-current", "aria-pressed", "aria-selected", "disabled", "open"] });
    e.redraw = () => { last = ""; draw(); };
    redraws.add(e);
    draw();
  };
  const picked = (e) => e.matches('[aria-current], [aria-pressed="true"], [aria-selected="true"]') || !!e.querySelector("input:checked");
  Kit.part(".k-button:not(.k-second)", (e) => edge(e, { shade: (h) => (h ? 2 : 1), w: 2.1 }));
  Kit.part(".k-button.k-second", (e) => edge(e, { shade: (h) => (h ? 1 : 0) }));
  Kit.part(".k-home", (e) => edge(e, { shade: (h) => (h ? 2 : 1), w: 2, shape: (w, h, p) => [[p, p + 18], [p + 18, p], [w - p, p], [w - p, h - p], [p, h - p]] }));
  Kit.part(".k-choice label", (e) => edge(e, { shade: (h) => (picked(e) ? 2 : h ? 1 : 0) }));
  Kit.part(".k-menu :is(a, button)", (e) => edge(e, { shade: (h) => (picked(e) ? 2 : h ? 1 : 0), shape: (w, h, p) => [[p, h - p], [p + 8, p], [w - p - 8, p], [w - p, h - p]] }));
  Kit.part(".k-badge", (e) => edge(e, { shade: () => 1, pad: 4 }));
  Kit.part(".k-folded", (e) => edge(e, { w: 1.6 }));
  Kit.part(".k-field :is(input, textarea, select)", (e) => {
    const box = document.createElement("span");
    box.className = "pencil-field"; e.replaceWith(box); box.append(e);
    edge(box, { shade: () => 0, w: 2 });
  });

  Kit.part(".k-check input", (e) => {
    const c = document.createElement("canvas"), draw = () => {
      const s = new Sketch(c, 52, 52, 7);
      c.style.cssText = "width:52px;height:52px";
      e.type === "radio" ? s.ellipse(26, 26, 17, 17, { w: 2 }) : s.rect(9, 9, 34, 34, { w: 2 });
      if (e.checked) e.type === "radio" ? s.hatch(Array.from({ length: 14 }, (_, i) => [26 + Math.cos(i / 14 * TAU) * 10, 26 + Math.sin(i / 14 * TAU) * 10]), -0.7, 2.4, { ink: "paint", w: 2.4 }) : s.curve([[14, 27], [23, 38], [46, 4]], { ink: "paint", w: 4.4, passes: 3 });
      s.to(1);
    };
    c.className = "pencil-tick"; c.setAttribute("aria-hidden", "true"); e.after(c); draw();
    document.addEventListener("change", draw); e.redraw = draw; redraws.add(e);
  });
  Kit.part(".k-switch input", (e) => {
    const c = document.createElement("canvas"), draw = () => {
      const s = new Sketch(c, 96, 52, 11), x = e.checked ? 68 : 28;
      c.style.cssText = "width:96px;height:52px";
      const ring = Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU; return [(Math.cos(a) > 0 ? 68 : 28) + Math.cos(a) * 20, 26 + Math.sin(a) * 20]; });
      if (e.checked) s.hatch(ring, -0.7, 4, { ink: "blue", w: 2.2 });
      s.curve(ring, { closed: true, amp: 0.7, w: 1.8 });
      const knob = Array.from({ length: 18 }, (_, i) => [x + Math.cos(i / 18 * TAU) * 14, 26 + Math.sin(i / 18 * TAU) * 14]);
      s.lift(knob).ellipse(x, 26, 14, 14, { w: 2 }).hatch(knob, 0.6, 3.4, { ink: "hb", w: 1.4 }).to(1);
    };
    c.className = "pencil-tick"; c.setAttribute("aria-hidden", "true"); e.after(c); draw();
    document.addEventListener("change", draw); e.redraw = draw; redraws.add(e);
  });
  // The filled part is shaded in, and the handle is a stub of pencil standing up.
  Kit.part(".k-slider input", (e) => {
    const c = document.createElement("canvas"), box = document.createElement("span");
    box.className = "pencil-slider"; c.setAttribute("aria-hidden", "true"); e.replaceWith(box); box.append(c, e);
    let last = "";
    const draw = () => {
      const w = box.clientWidth, h = 86, at = (e.value - (e.min || 0)) / ((e.max || 100) - (e.min || 0)), x = 24 + (w - 48) * at, key = [w, Math.round(x), Pencil.paper].join();
      if (!w || key === last) return;
      last = key;
      const s = new Sketch(c, w, h, 31);
      c.style.cssText = `width:${w}px;height:${h}px`;
      s.hatch([[8, 50], [x, 50], [x, 76], [8, 76]], -0.7, 3.6, { ink: "paint", w: 2.3 });
      s.rect(6, 48, w - 12, 30, { w: 1.8, over: 5 });
      s.lift([[x - 13, 2], [x + 13, 2], [x + 13, 44], [x, 74], [x - 13, 44]]);
      Marks.pencil(s, x, 3, 72, 11);
      s.to(1);
    };
    new ResizeObserver(draw).observe(box); e.addEventListener("input", draw);
    e.redraw = () => { last = ""; draw(); }; redraws.add(e); draw();
  });

  // The largest heading is drawn as shaded block letters. The others are written by hand.
  Kit.part("h1.k-title", (e) => {
    const words = e.textContent.trim().replace(/\s+/g, " "), c = document.createElement("canvas"), read = Object.assign(document.createElement("span"), { className: "k-sr", textContent: words });
    const most = parseFloat(e.dataset.size) || 300;
    e.replaceChildren(read, c); c.setAttribute("aria-hidden", "true");
    let sketch, last = 0, seen = false;
    const make = (animate) => {
      const w = e.clientWidth;
      if (!w || (w === last && !animate)) return;
      last = w;
      const m = document.createElement("canvas").getContext("2d");
      m.font = '900 100px "Londrina Solid", Impact, sans-serif';
      const wide = (t) => m.measureText(t).width / 100;
      // Fewest lines that still let the letters be big.
      let best = null;
      const list = words.split(" ");
      for (let n = 1; n <= Math.min(4, list.length); n++) {
        const target = wide(words) / n, lines = [[]];
        for (const word of list) { const now = lines.at(-1); if (now.length && lines.length < n && wide([...now, word].join(" ")) > target * 1.12) lines.push([word]); else now.push(word); }
        const rows = lines.map((l) => l.join(" ")), size = Math.min(most, (w - 24) / Math.max(...rows.map(wide)), innerHeight * 0.72 / rows.length);
        if (!best || size > best.size * 1.25) best = { rows, size };
      }
      const { rows, size } = best, lead = size * 0.84, h = size * 0.98 + lead * (rows.length - 1);
      c.style.cssText = `width:${w}px;height:${h}px`;
      if (sketch) cancelAnimationFrame(sketch.raf);
      sketch = new Sketch(c, w, h, 12);
      Marks.lettering(sketch, rows, size, lead, 6);
      if (animate && !seen && !e.hasAttribute("data-still")) sketch.play(2600); else sketch.to(1);
      seen = true;
    };
    new ResizeObserver(() => make(!seen)).observe(e);
    e.redraw = () => { last = 0; make(false); }; redraws.add(e);
    make(true);
  });

  // Pencil.on("black") turns the page over to black paper. "white" turns it back.
  Pencil.on = (paper) => {
    Pencil.paper = paper; root.dataset.paper = paper;
    for (const e of redraws) { if (!e.isConnected) { redraws.delete(e); continue; } e.redraw?.(); e.pencil?.fit(true); }
  };
})();
