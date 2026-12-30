/* What the pencil knows how to draw. Each function adds strokes to a Sketch. */
const Drawings = (() => {
  const { TAU } = Pencil;

  /* ---------- the pencil itself, point down ---------- */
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

  /* ---------- giant shaded lettering ---------- */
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
      const b = base(i);
      for (const y of [b, b - cap, b - cap * 0.52]) s.line(0, y, w, y, { ink: "blue", w: 1 });
      const width = m.measureText(t).width;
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

  /* ---------- houses ---------- */
  function pane(s, x, y, w, h, lit) {
    s.rect(x, y, w, h, { passes: 1 });
    if (!lit) s.hatch([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], -0.8, 2.8, { ink: "dark", w: 1.3, jitter: 0.6 });
    s.line(x + w / 2, y, x + w / 2, y + h, { w: 1 }).line(x, y + h * 0.45, x + w, y + h * 0.45, { w: 1 });
    s.line(x - 3, y + h + 2, x + w + 3, y + h + 2);
  }

  function door(s, x, ground, w, h) {
    s.lift([[x, ground - h], [x + w, ground - h], [x + w, ground], [x, ground]]);
    s.curve([[x, ground], [x, ground - h * 0.7], [x + w / 2, ground - h], [x + w, ground - h * 0.7], [x + w, ground]], { amp: 0.6 });
    s.hatch([[x, ground], [x, ground - h * 0.7], [x + w / 2, ground - h], [x + w, ground - h * 0.7], [x + w, ground]], 1.5, 4);
    s.ellipse(x + w * 0.78, ground - h * 0.4, 1.8, 1.8, { ink: "dark" });
  }

  function smoke(s, x, y) {
    const pts = [];
    for (let i = 0; i < 34; i++) {
      const t = i / 33, a = i * 0.85;
      pts.push([x + t * 26 + Math.cos(a) * (4 + t * 11), y - t * 62 + Math.sin(a) * (4 + t * 8)]);
    }
    s.curve(pts, { ink: "faint", passes: 1 });
  }

  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

  const HOUSES = {
    cottage(s, w, h, g) {
      const bw = w * 0.76, x = (w - bw) / 2, bh = h * (0.24 + s.r() * 0.14), top = g - bh, peak = top - h * (0.18 + s.r() * 0.1);
      const cx = w / 2 + s.j(w * 0.1), chim = x + bw * 0.74;
      s.line(x, g, cx, peak - 12, { ink: "blue" }).line(x + bw, g, cx, peak - 12, { ink: "blue" });
      const roofY = top + (peak - top) * ((x + bw + 8 - chim) / (x + bw + 8 - cx));
      s.rect(chim - 8, roofY - 28, 16, 34, { passes: 1 });
      smoke(s, chim, roofY - 32);
      const roof = [[x - 9, top], [cx, peak], [x + bw + 9, top]];
      s.lift(roof).poly(roof);
      s.hatch(roof, 0.95, 6).hatch([[cx, peak], [x + bw + 9, top], [cx + 6, top]], -0.5, 6);
      s.poly(box(x, top, bw, bh));
      s.hatch(box(x + bw * 0.8, top, bw * 0.2, bh), 1.1, 5, { ink: "faint" });
      const u = Math.min(bw * 0.2, 30);
      pane(s, x + bw * 0.1, top + bh * 0.22, u, u * 1.2, s.r() > 0.4);
      pane(s, x + bw * 0.88 - u, top + bh * 0.22, u, u * 1.2, s.r() > 0.4);
      door(s, x + bw * 0.42, g, Math.min(bw * 0.2, 32), bh * 0.6);
    },

    tower(s, w, h, g) {
      const bw = w * 0.6, x = (w - bw) / 2, bh = h * (0.5 + s.r() * 0.2), top = g - bh, lean = s.j(9);
      const wall = [[x + lean, top], [x + bw + lean, top], [x + bw, g], [x, g]];
      s.line(w / 2, g, w / 2 + lean, top - 50, { ink: "blue" });
      s.poly(wall);
      s.hatch([[x + bw * 0.78 + lean, top], [x + bw + lean, top], [x + bw, g], [x + bw * 0.78, g]], 1.2, 4.5);
      s.rect(x - 6 + lean, top - 9, bw + 12, 9);
      const rows = Math.floor(bh / 52), u = Math.min(bw * 0.2, 22);
      for (let r = 0; r < rows - 1; r++) {
        const o = lean * (1 - r / rows);
        for (const f of [0.14, 0.5]) pane(s, x + bw * f + o, top + 20 + r * 50, u, 28, s.r() > 0.45);
      }
      door(s, x + bw * 0.34, g, Math.min(bw * 0.3, 30), 42);
      if (s.r() > 0.5) {
        const a = x + bw * 0.3 + lean;
        s.line(a, top - 9, a + 2, top - 52).line(a - 13, top - 42, a + 15, top - 46).line(a - 9, top - 33, a + 11, top - 36);
      } else {
        const a = x + bw * 0.24 + lean, tw = bw * 0.44;
        s.rect(a, top - 46, tw, 26).poly([[a - 4, top - 46], [a + tw / 2, top - 63], [a + tw + 4, top - 46]]);
        s.hatch(box(a, top - 46, tw, 26), 1.57, 4).line(a + 4, top - 20, a, top - 9).line(a + tw - 4, top - 20, a + tw, top - 9);
      }
    },

    observatory(s, w, h, g) {
      const r = w * 0.33, cx = w / 2, bh = h * (0.18 + s.r() * 0.14), top = g - bh, dome = [];
      s.ellipse(cx, top, r, r, { ink: "blue", passes: 1 });
      const a = -0.85, ux = Math.cos(a), uy = Math.sin(a), n = [-uy * 9, ux * 9];
      const p = (d, k) => [cx + ux * d + n[0] * k, top + uy * d + n[1] * k];
      s.poly([p(r * 0.7, 1), p(r * 1.5, 1.3), p(r * 1.5, -1.3), p(r * 0.7, -1)]);
      for (let i = 0; i <= 18; i++) dome.push([cx - Math.cos((i / 18) * Math.PI) * r, top - Math.sin((i / 18) * Math.PI) * r]);
      s.lift(dome).curve(dome, { amp: 0.5 });
      s.hatch(dome.filter((q) => q[0] > cx + r * 0.1).concat([[cx + r * 0.35, top]]), 0.9, 4.5);
      for (const k of [0.35, 0.7]) s.curve([[cx - r * k, top], [cx - r * k * 0.8, top - r * 0.6], [cx, top - r]], { ink: "faint", passes: 1 });
      s.rect(cx - r - 5, top, r * 2 + 10, 9);
      s.rect(cx - r + 3, top + 9, r * 2 - 6, bh - 9);
      s.hatch(box(cx + r * 0.45, top + 9, r * 0.5, bh - 9), 1.2, 5);
      door(s, cx - 14, g, 28, Math.min(48, bh * 0.75));
      for (let i = 0; i < 3; i++) {
        const x = w * (0.12 + s.r() * 0.7), y = top - r * 1.75 - s.r() * h * 0.2;
        s.line(x - 5, y, x + 5, y).line(x, y - 6, x, y + 6).line(x - 3, y - 3, x + 3, y + 3);
      }
    },

    tree(s, w, h, g) {
      const cx = w / 2, th = h * (0.24 + s.r() * 0.1), R = Math.min(w * 0.4, h * 0.22), cy = g - th - R * 0.6;
      s.ellipse(cx, cy, R, R * 1.05, { ink: "blue", passes: 1 });
      s.curve([[cx - 17, g], [cx - 8, g - th * 0.4], [cx - 8, cy + R * 0.4]]).curve([[cx + 18, g], [cx + 9, g - th * 0.4], [cx + 9, cy + R * 0.4]]);
      s.hatch(box(cx, cy + R * 0.7, 9, g - cy - R * 0.7), 1.3, 3);
      for (let ring = 0; ring < 3; ring++) {
        const pts = [], q = R * (1 - ring * 0.27), n = Math.round(q * 0.75);
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * TAU + ring, loop = i * 1.9;
          pts.push([cx + Math.cos(a) * q + Math.cos(loop) * 7 + ring * 5, cy + Math.sin(a) * q + Math.sin(loop) * 7 + ring * 5]);
        }
        s.curve(pts, { passes: 1 });
      }
      s.hatch([[cx + R * 0.2, cy + R * 0.9], [cx + R * 0.95, cy + R * 0.2], [cx + R * 0.8, cy - R * 0.4], [cx + R * 0.1, cy + R * 0.4], [cx - R * 0.5, cy + R * 0.8]], -0.8, 5);
      if (s.r() > 0.4) {
        const x = cx - R * 0.62, y = g - th * 0.32;
        s.line(x - 11, cy + R * 0.6, x - 11, y).line(x + 11, cy + R * 0.6, x + 11, y).rect(x - 15, y, 30, 5);
      }
    },

    stack(s, w, h, g) {
      let y = g, n = 3 + (s.r() > 0.5 ? 1 : 0), cx = w / 2;
      for (let i = 0; i < n; i++) {
        const bw = w * (0.68 - i * 0.09 + s.r() * 0.06), bh = h * (0.12 + s.r() * 0.045), x = cx - bw / 2 + s.j(w * 0.07), t = s.j(4);
        const b = [[x, y - bh + t], [x + bw, y - bh - t], [x + bw, y], [x, y]];
        s.poly(b);
        if (i % 2) s.hatch(b, 0.06, 7, { ink: "faint" });
        else s.hatch([[x + bw * 0.75, y - bh], [x + bw, y - bh], [x + bw, y], [x + bw * 0.75, y]], 1.1, 4.5);
        const u = Math.min(22, bw * 0.22);
        if (i) {
          for (const f of [0.2, 0.55]) {
            s.lift(box(x + bw * f, y - bh * 0.72, u, bh * 0.44));
            pane(s, x + bw * f, y - bh * 0.72, u, bh * 0.44, s.r() > 0.5);
          }
        } else door(s, x + bw * 0.3, g, u * 1.2, bh * 0.75);
        y -= bh - Math.min(0, t);
      }
      const roof = [[cx - w * 0.26, y], [cx + s.j(10), y - h * 0.13], [cx + w * 0.26, y]];
      s.poly(roof).hatch(roof, 1.1, 4);
      s.line(cx, y - h * 0.12, cx, y - h * 0.19).poly([[cx, y - h * 0.19], [cx + 20, y - h * 0.175], [cx, y - h * 0.155]], { ink: "paint" });
    },
  };

  function house(s, kind) {
    const g = s.h - 16;
    HOUSES[kind](s, s.w, s.h, g);
    s.line(-6, g, s.w + 6, g, { over: 0 }).line(-6, g + 1.5, s.w + 6, g + 0.5, { over: 0 });
    for (let i = 0; i < 4; i++) {
      const x = s.r() * s.w;
      s.line(x, g + 7 + s.r() * 5, x + 20 + s.r() * 24, g + 7 + s.r() * 5, { ink: "faint" });
    }
    if (s.r() > 0.4) {
      const x = s.w * (s.r() > 0.5 ? 0.06 : 0.9);
      for (let i = 0; i < 6; i++) s.line(x + i * 2, g, x + i * 3.4 - 5, g - 9 - s.r() * 9, { w: 1.1 });
    }
  }

  /* ---------- the cat, in a 420 x 470 box ---------- */
  function cat(s, k) {
    const at = (p) => p.map(([x, y]) => [x * k, y * k]);
    const c = (p, o) => s.curve(at(p), { amp: 0.9 * k, w: 1.8, ...o });
    const h = (p, a, g, o) => s.hatch(at(p), a, g * k, { w: 1.1, ...o });
    s.ellipse(200 * k, 134 * k, 80 * k, 68 * k, { ink: "blue", passes: 1 });
    s.ellipse(200 * k, 325 * k, 104 * k, 112 * k, { ink: "blue", passes: 1 });
    s.line(200 * k, 46 * k, 200 * k, 440 * k, { ink: "blue" });
    h([[70, 432], [130, 422], [330, 420], [400, 432], [330, 446], [110, 448]], 0.03, 4, { ink: "hb", jitter: 9 });

    // tail
    c([[292, 412], [336, 416], [376, 386], [380, 332], [356, 292], [338, 276]]);
    c([[298, 388], [330, 390], [352, 370], [354, 334], [336, 306], [322, 290]]);
    c([[338, 276], [324, 272], [318, 280], [322, 290]]);
    h([[338, 276], [318, 278], [336, 306], [362, 302]], 0.4, 3.2, { ink: "dark" });
    for (const [a, b] of [[[354, 326], [379, 318]], [[354, 346], [381, 346]], [[346, 374], [370, 392]], [[326, 390], [334, 416]]]) {
      h([a, b, [b[0] + 1, b[1] + 9], [a[0] - 1, a[1] + 9]], 0.2, 3, { ink: "dark" });
    }

    // body
    c([[146, 188], [124, 234], [100, 304], [94, 372], [108, 416], [138, 428]]);
    c([[254, 188], [276, 234], [300, 304], [306, 372], [292, 416], [262, 428]]);
    c([[176, 292], [174, 350], [168, 404]]);
    c([[224, 292], [226, 350], [232, 404]]);
    c([[106, 398], [112, 354], [142, 336], [160, 352]], { passes: 1 });
    c([[294, 398], [288, 354], [258, 336], [240, 352]], { passes: 1 });
    c([[136, 428], [134, 410], [154, 402], [176, 404], [186, 416], [180, 429], [136, 429]]);
    c([[264, 428], [266, 410], [246, 402], [224, 404], [214, 416], [220, 429], [264, 429]]);
    for (const x of [152, 166, 234, 248]) c([[x, 414], [x, 428]], { passes: 1 });
    for (const [y, l] of [[232, 30], [258, 38], [286, 42], [314, 40]]) {
      const e = 126 - (y - 232) * 0.29;
      h([[e, y], [e + l, y + 9], [e + l * 0.7, y + 16], [e - 3, y + 11]], 0.3, 2.8, { ink: "dark" });
      h([[400 - e, y], [400 - e - l, y + 9], [400 - e - l * 0.7, y + 16], [403 - e, y + 11]], -0.3, 2.8, { ink: "dark" });
    }
    h([[258, 210], [300, 310], [302, 400], [270, 330]], -0.9, 5);
    for (let i = 0; i < 9; i++) {
      const x = 172 + i * 7;
      c([[x, 214 + Math.sin(i * 0.4) * 12], [x + 2, 232 + Math.sin(i * 0.4) * 14]], { passes: 1, w: 1.2 });
    }

    // head
    c([[128, 100], [120, 132], [130, 166], [160, 192], [200, 200], [240, 192], [270, 166], [280, 132], [272, 100]]);
    c([[128, 100], [122, 66], [126, 30]]);
    c([[126, 30], [150, 46], [172, 72]]);
    c([[172, 72], [200, 67], [228, 72]]);
    c([[228, 72], [250, 46], [274, 30]]);
    c([[274, 30], [278, 66], [272, 100]]);
    h([[134, 84], [132, 46], [158, 70]], 1.1, 3);
    h([[266, 84], [268, 46], [242, 70]], -1.1, 3);
    for (const [x, l] of [[184, 24], [200, 31], [216, 24]]) h([[x - 4, 73], [x + 4, 73], [x + 1, 73 + l], [x - 1, 73 + l]], 1.5, 2, { ink: "dark" });
    for (const m of [1, -1]) {
      const X = (x) => 200 + (x - 200) * m;
      h([[X(124), 140], [X(144), 146], [X(144), 151], [X(124), 149]], 0.2 * m, 2.4, { ink: "dark" });
      h([[X(130), 160], [X(148), 162], [X(148), 167], [X(133), 168]], 0.1 * m, 2.4, { ink: "dark" });
      for (const [y1, y2] of [[158, 144], [164, 163], [170, 182]]) c([[X(166), y1], [X(120), (y1 + y2) / 2 - 3], [X(76), y2]], { passes: 1, w: 1 });
      c([[200, 169], [X(191), 178], [X(180), 174]], { passes: 2 });
    }
    s.lift(at([[191, 154], [209, 154], [200, 164]]));
    h([[191, 154], [209, 154], [200, 164]], 0.2, 1.8, { ink: "pink", w: 2 });
    c([[191, 154], [209, 154], [200, 164], [191, 154]], { passes: 1 });
    c([[200, 164], [200, 170]], { passes: 1 });
  }

  /* ---------- the horse. it is supposed to look like this ---------- */
  function horse(s) {
    const k = Math.min(s.w / 460, s.h / 330), ox = (s.w - 460 * k) / 2, oy = (s.h - 330 * k) / 2;
    const at = (p) => p.map(([x, y]) => [ox + x * k, oy + y * k]);
    const c = (p, o) => s.curve(at(p), { w: 2, ...o });
    c([[120, 130], [230, 118], [330, 134], [350, 176], [320, 212], [200, 214], [120, 206], [104, 168]], { closed: true });
    c([[134, 130], [112, 92], [96, 66]]);
    c([[106, 172], [84, 132], [68, 108]]);
    c([[96, 66], [70, 48], [34, 72], [12, 92], [20, 110], [48, 108], [68, 108]]);
    c([[78, 52], [76, 30], [88, 54]]).curve(at([[94, 60], [98, 36], [104, 72]]), { w: 2 });
    s.ellipse(ox + 54 * k, oy + 74 * k, 9 * k, 9 * k).ellipse(ox + 51 * k, oy + 75 * k, 2.5 * k, 2.5 * k, { ink: "dark", w: 3 });
    c([[18, 102], [30, 96], [42, 101]]);
    for (const [x, b, kx] of [[130, 300, -8], [168, 312, 12], [286, 292, 10], [322, 308, -14]]) {
      c([[x, 208], [x + kx, 252], [x, b]]).curve(at([[x + 14, 210], [x + 14 + kx, 252], [x + 13, b]]), { w: 2 });
      c([[x - 5, b], [x + 18, b], [x + 20, b + 10], [x - 8, b + 10], [x - 5, b]]);
    }
    for (let i = 0; i < 9; i++) c([[100 + i * 4, 66 + i * 7], [118 + i * 4, 62 + i * 8], [122 + i * 3, 82 + i * 7]], { passes: 1 });
    for (let i = 0; i < 5; i++) c([[346, 160 + i], [384 + i * 6, 150 + i * 6], [402 + i * 5, 220 + i * 5]], { passes: 1 });
    s.line(ox + 60 * k, oy + 322 * k, ox + 430 * k, oy + 320 * k);
  }

  /* ---------- one-line drawings that link the chapters, 1200 x 240 ---------- */
  const THREADS = {
    hills: "M-20 200 C120 200 150 204 210 190 C290 168 330 60 390 60 C440 60 450 150 490 150 C520 150 540 100 570 100 C620 100 640 196 700 198 L742 198 L742 150 L728 152 L770 112 L812 152 L798 150 L798 198 C850 200 880 190 900 150 C880 142 868 118 884 100 C876 76 902 56 922 70 C946 56 972 78 962 100 C980 120 964 146 938 146 C924 148 912 150 908 150 L912 198 C1000 206 1100 196 1220 200",
    coil: "M-20 200 C100 200 170 190 230 150 C300 100 360 30 330 30 C295 30 300 190 380 170 C450 150 450 40 415 40 C380 40 390 190 470 170 C540 150 540 50 505 50 C470 50 480 190 560 170 C630 150 625 60 592 60 C560 60 570 190 650 170 C716 150 705 70 676 70 C648 70 660 190 740 175 C860 150 870 80 940 80 C1010 80 1000 180 1080 190 C1130 196 1180 200 1220 200",
    fish: "M-20 200 C60 200 70 150 120 150 C170 150 180 200 240 200 C300 200 310 150 360 150 C420 150 420 170 470 140 C540 50 690 40 760 110 C790 90 820 60 860 50 C846 90 846 130 862 172 C820 166 790 140 760 118 C700 190 560 200 474 146 C500 140 520 136 530 130 C550 118 566 124 562 100 C558 88 542 94 546 104 C552 116 580 90 596 84 C620 100 620 140 596 158 C680 210 800 210 880 200 C940 190 950 150 1000 150 C1060 150 1060 200 1120 200 C1160 200 1180 200 1220 200",
  };

  function thread(s, name) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", THREADS[name]);
    const len = path.getTotalLength(), kx = s.w / 1200, ky = Math.min(1, (s.h - 10) / 240);
    const kShape = Math.max(kx, ky * 0.62), ox = (s.w - 1200 * kShape) / 2, pts = [];
    for (let d = 0; d <= len; d += 6) {
      const p = path.getPointAtLength(d);
      pts.push([ox + p.x * kShape, s.h - 6 + (p.y - 230) * Math.min(kShape, ky) + s.j(0.5)]);
    }
    s.stroke(pts, { ink: "dark", w: 2.2 });
  }

  /* ---------- a pear, shaded in one grade ---------- */
  function pear(s, grade) {
    const k = Math.min(s.w / 300, s.h / 320), ox = s.w / 2 - 150 * k, oy = s.h / 2 - 165 * k;
    const at = (p) => p.map(([x, y]) => [ox + x * k, oy + y * k]);
    const ink = `grade${grade}`, w = 0.9 + grade * 0.42, gap = (3.6 + grade * 0.35) * k;
    const body = [[150, 58], [120, 72], [112, 112], [84, 158], [66, 212], [90, 272], [150, 290], [212, 270], [234, 212], [214, 158], [188, 112], [180, 72]];
    const edge = Pencil.spline(at(body), true);
    s.hatch(at([[60, 284], [240, 270], [300, 284], [240, 302], [110, 300]]), 0.04, gap, { ink, w, jitter: 8 });
    s.lift(edge);
    s.stroke(edge, { ink, w: w * 1.3 }).curve(at(body), { ink, w, closed: true, passes: 1 });
    const inner = (t, dx, dy) => Pencil.spline(at(body.map(([x, y]) => [150 + (x - 150) * t + dx, 190 + (y - 190) * t + dy])), true);
    s.hatch(inner(0.9, 5, 6), -0.9, gap * 1.6, { ink, w: w * 0.8 });
    s.hatch(inner(0.68, 26, 24), -0.9, gap, { ink, w });
    s.hatch(inner(0.5, 36, 42), -0.35, gap, { ink, w });
    s.hatch(inner(0.3, 44, 58), 0.4, gap * 0.8, { ink, w: w * 1.1 });
    s.curve(at([[150, 62], [152, 40], [166, 18]]), { ink, w: w * 1.8, passes: 3 });
    const leaf = at([[158, 38], [190, 16], [228, 22], [200, 44], [158, 38]]);
    s.curve(leaf, { ink, w }).hatch(leaf, 0.5, gap, { ink, w });
  }

  /* ---------- flip book: one page of a running figure ---------- */
  function runner(s, t) {
    const { w, h } = s, g = h * 0.82, H = h * 0.4, ph = t * TAU * 5;
    const hop = t > 0.36 && t < 0.64 ? Math.sin(((t - 0.36) / 0.28) * Math.PI) : 0;
    const x = w * (0.06 + 0.88 * t), hip = [x, g - H * 0.46 - hop * h * 0.26 - Math.abs(Math.sin(ph)) * H * 0.04];
    const limb = (from, a, b, l) => {
      const mid = [from[0] + Math.sin(a) * l, from[1] + Math.cos(a) * l], end = [mid[0] + Math.sin(b) * l, mid[1] + Math.cos(b) * l];
      s.curve([from, mid, end], { w: 2.4, amp: 0.8 });
    };
    s.line(0, g, w, g + s.j(1), { over: 0 });
    // the cat, asleep in the way
    const c = w * 0.5, r = h * 0.1;
    s.curve([[c - r * 1.5, g], [c - r * 1.4, g - r * 0.7], [c - r * 0.3, g - r * 1.15], [c + r * 0.9, g - r * 0.8], [c + r * 1.4, g]], { w: 1.9 });
    s.poly([[c - r * 1.4, g - r * 0.65], [c - r * 1.35, g - r * 1.2], [c - r * 0.95, g - r * 0.9]], { passes: 1 });
    s.hatch([[c - r * 0.2, g - r * 1.1], [c + r * 0.8, g - r * 0.8], [c + r * 1.2, g - 2], [c, g - 2]], 1.2, 6);
    const zy = g - r * (1.7 + (t * 4) % 1);
    s.line(c - 6, zy, c + 5, zy).line(c + 5, zy, c - 6, zy + 11).line(c - 6, zy + 11, c + 6, zy + 11);
    const chest = [hip[0] + H * 0.1, hip[1] - H * 0.33], sw = hop ? 1.15 : Math.sin(ph) * 0.95;
    s.line(hip[0], hip[1], chest[0], chest[1], { w: 2.6 }).line(hip[0], hip[1], chest[0], chest[1], { w: 2 });
    s.ellipse(chest[0] + H * 0.05, chest[1] - H * 0.13, H * 0.1, H * 0.11, { w: 1.9 });
    limb(hip, sw, sw - 0.5 - Math.max(0, -Math.cos(ph)) * 0.9 * !hop, H * 0.23);
    limb(hip, -sw, -sw - 0.5 - Math.max(0, Math.cos(ph)) * 0.9 * !hop, H * 0.23);
    limb(chest, -sw, -sw + 1.2, H * 0.17);
    limb(chest, sw, sw + 1.2, H * 0.17);
    if (!hop) for (let i = 0; i < 3; i++) s.line(x - H * (0.4 + i * 0.06), chest[1] + i * H * 0.16, x - H * (0.65 + s.r() * 0.2), chest[1] + i * H * 0.16, { ink: "faint" });
  }

  function plane(s) {
    const k = s.w / 200, at = (p) => p.map(([x, y]) => [x * k, y * k]);
    s.poly(at([[6, 62], [194, 14], [92, 88]]), { w: 1.8 }).poly(at([[92, 88], [194, 14], [84, 122]]), { w: 1.8 });
    s.hatch(at([[92, 88], [194, 14], [84, 122]]), 0.9, 4).line(6 * k, 62 * k, 70 * k, 76 * k);
  }

  return { pear, runner, plane, pencil, lettering, house, cat, horse, thread, HOUSES: Object.keys(HOUSES) };
})();
