/* Shared soft things: springs, faces, a drawing loop, and how nervous everyone is. */
const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const TAU = Math.PI * 2;

class Spring {
  constructor(x = 0, k = 120, c = 9) { this.x = x; this.to = x; this.v = 0; this.k = k; this.c = c; }
  step(dt) {
    const soft = Mood.soft; // 0 firm, 1 very soft
    if (STILL) { this.x = this.to; this.v = 0; return false; }
    const k = this.k * (1.7 - 1.15 * soft), c = this.c * (1.9 - 1.4 * soft);
    for (let i = 0; i < 2; i++) { this.v += ((this.to - this.x) * k - this.v * c) * dt * 0.5; this.x += this.v * dt * 0.5; }
    return Math.abs(this.v) > 0.002 || Math.abs(this.to - this.x) > 0.002;
  }
}

/* How everyone feels. nerves runs from 0 (fine) to 1 (beside themselves). */
const Mood = {
  nerves: 0.42, fork: true, soft: 0.5, shy: 0.5, nap: false, idle: 0, eaten: 0, ink: "#4a1a0c",
  pointer: { x: innerWidth * 0.62, y: innerHeight * 0.4, vx: 0, vy: 0, on: false },
  scroll: 0,
  scare(n) { this.nerves = clamp(this.nerves + n, 0, 1); this.idle = 0; },
  get rest() { return this.nap ? 0 : this.fork ? 0.42 : 0; },
  get name() {
    if (this.nap || this.idle > 25) return "sleep";
    return this.nerves > 0.85 ? "squeezed" : this.nerves > 0.6 ? "dizzy" : this.nerves > 0.26 ? "worried" : this.nerves > 0.1 ? "calm" : "happy";
  },
  get words() {
    return { sleep: "Asleep", squeezed: "Terrified", dizzy: "Queasy", worried: "Nervous", calm: "Coping", happy: "Happy" }[this.name];
  },
};

/* One face. s is its width in pixels; look is where the eyes point, from -1 to 1. */
function face(ctx, x, y, s, { mood = Mood.name, look = [0, 0], blink = 0, ink = Mood.ink, blush = "255 92 120", t = 0, sweat = true } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 100, s / 100);
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.strokeStyle = ctx.fillStyle = ink;
  const ex = 30, shy = Mood.shy;
  if (shy > 0.02) {
    ctx.fillStyle = `rgb(${blush} / ${0.2 + shy * 0.5})`;
    [-1, 1].forEach((d) => { ctx.beginPath(); ctx.ellipse(d * (ex + 13), 17, 10 + shy * 7, 6 + shy * 5, 0, 0, TAU); ctx.fill(); });
    ctx.fillStyle = ink;
  }
  const lx = look[0] * 5, ly = look[1] * 4, line = (w) => { ctx.lineWidth = w; };
  [-1, 1].forEach((d) => {
    ctx.save();
    ctx.translate(d * ex + lx, ly);
    if (mood === "sleep") { line(6.5); ctx.beginPath(); ctx.arc(0, -4, 10, 0.35, Math.PI - 0.35); ctx.stroke(); }
    else if (mood === "squeezed") { line(6.5); ctx.beginPath(); ctx.moveTo(9 * d, -10); ctx.lineTo(-8 * d, 0); ctx.lineTo(9 * d, 10); ctx.stroke(); }
    else if (mood === "dizzy") {
      line(4.5); ctx.beginPath();
      for (let a = 0; a < 13; a += 0.35) ctx.lineTo(Math.cos(a * d + t * 5) * a * 1.05, Math.sin(a * d + t * 5) * a * 1.05);
      ctx.stroke();
    } else if (mood === "love") { line(7); ctx.beginPath(); ctx.arc(0, 6, 11, Math.PI + 0.3, -0.3); ctx.stroke(); }
    else {
      const big = mood === "worried" ? 1.1 : 1, sq = 1 - blink * 0.92;
      ctx.beginPath(); ctx.ellipse(0, 0, 11 * big, 14.5 * big * sq, 0, 0, TAU); ctx.fill();
      if (sq > 0.5) {
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.ellipse(-3.2, -5.5 * big, 4.6, 5.2, 0, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(4, 5.5, 2.3, 0, TAU); ctx.fill();
        ctx.fillStyle = ink;
      }
      if (mood === "worried") { line(4.5); ctx.beginPath(); ctx.moveTo(-8 * d - 1, -25); ctx.quadraticCurveTo(0, -25, 8 * d, -19); ctx.stroke(); }
    }
    ctx.restore();
  });
  ctx.translate(lx * 0.7, ly * 0.7);
  line(5);
  ctx.beginPath();
  if (mood === "happy" || mood === "love") {
    ctx.moveTo(-9, 7); ctx.quadraticCurveTo(0, 9, 9, 7); ctx.quadraticCurveTo(8, 21, 0, 21); ctx.quadraticCurveTo(-8, 21, -9, 7);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ff7d8f"; ctx.beginPath(); ctx.ellipse(0, 18, 5, 3.4, 0, 0, TAU); ctx.fill();
  } else if (mood === "calm") { ctx.arc(-5.5, 7, 5.5, 0.1, Math.PI - 0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(5.5, 7, 5.5, 0.3, Math.PI - 0.1); ctx.stroke(); }
  else if (mood === "sleep") { ctx.ellipse(0, 11, 3.6, 4.4, 0, 0, TAU); ctx.fill(); }
  else if (mood === "worried") { ctx.moveTo(-10, 13); ctx.bezierCurveTo(-6, 6, -3, 7, 0, 11); ctx.bezierCurveTo(3, 15, 6, 14, 10, 9); ctx.stroke(); }
  else { ctx.moveTo(-9, 16); ctx.quadraticCurveTo(0, 2, 9, 16); ctx.quadraticCurveTo(0, 12, -9, 16); ctx.fill(); ctx.stroke(); }
  if (sweat && mood === "worried") {
    const d = (t * 0.45) % 1;
    ctx.translate(ex + 26 - lx, -22 + d * 14);
    ctx.globalAlpha = Math.sin(d * Math.PI);
    ctx.fillStyle = "#8fd3f7";
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.quadraticCurveTo(7, 1, 0, 6); ctx.quadraticCurveTo(-7, 1, 0, -9); ctx.fill();
  }
  ctx.restore();
}

/* The loop. Anything on stage has draw(t, dt) and an element; it only runs while on screen. */
const Stage = (() => {
  const cast = new Set(), seen = new WeakMap();
  const io = new IntersectionObserver((es) => es.forEach((e) => { seen.get(e.target).forEach((a) => { a.on = e.isIntersecting; }); }), { rootMargin: "60px" });
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.04, (now - last) / 1000), t = now / 1000, p = Mood.pointer;
    last = now;
    Mood.idle += dt;
    Mood.nerves += (Mood.rest - Mood.nerves) * dt * 0.38;
    before.forEach((f) => f(t, dt));
    cast.forEach((a) => { if (a.on) a.draw(t, dt); });
    p.vx *= 0.86; p.vy *= 0.86; Mood.scroll *= 0.86;
    requestAnimationFrame(tick);
  }
  const before = [];
  requestAnimationFrame((now) => { last = now; tick(now); });
  return {
    add(el, actor) {
      actor.on = false;
      if (!seen.has(el)) { seen.set(el, []); io.observe(el); }
      seen.get(el).push(actor);
      cast.add(actor);
      return actor;
    },
    drop(actor) { cast.delete(actor); },
    before,
  };
})();

/* Blinks, and eyes that follow the pointer. */
class Eyes {
  constructor(keen = 1) { this.next = 1 + Math.random() * 5; this.look = [0, 0]; this.blink = 0; this.keen = keen; }
  at(cx, cy, dt) {
    const p = Mood.pointer, dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy) || 1, r = Math.min(1, d / 160) * this.keen;
    this.look[0] += ((dx / d) * r - this.look[0]) * Math.min(1, dt * 9);
    this.look[1] += ((dy / d) * r - this.look[1]) * Math.min(1, dt * 9);
    this.next -= dt;
    if (this.next < 0) this.next = 1.6 + Math.random() * 4.5;
    this.blink = this.next < 0.13 && !STILL ? Math.sin((this.next / 0.13) * Math.PI) : 0;
    this.near = d;
    return this;
  }
}

/* Draw a dish so it can lean, squash and bend. It's cut into a few strips and each one is sheared to
   meet the next, so the outline stays smooth. Strip edges sit on whole device pixels so no seams show. */
function wobble(ctx, d, x, y, { lean = 0, bend = 0, squash = 0 } = {}) {
  const { width: W, height: H, bleed: b, dpr, h } = d, w = W / dpr;
  if (Math.abs(lean) + Math.abs(bend) + Math.abs(squash) < 0.004) { ctx.drawImage(d, x - b, y - b, w, H / dpr); return; }
  const m = ctx.getTransform(), px = m.d, part = m.f - Math.floor(m.f), base = b + h, sy = 1 - squash, floor = y + h;
  const flat = Math.abs(lean) + Math.abs(bend) * 2 < 0.004, n = m.b ? 1 : flat ? 4 : clamp(Math.round(h / 9), 8, 18); // a turned canvas can't line strips up with pixels
  const off = (dy) => { const u = clamp(-dy / h, 0, 1.25); return lean * h * Math.pow(u, 1.5) + bend * h * Math.sin(u * Math.PI) * 0.5; };
  const top = -base * sy, bottom = H / dpr - base, snap = (v) => (Math.round((floor + v) * px + part) - part) / px - floor; // strips meet on whole pixels, so no seams
  let y0 = snap(top);
  for (let i = 1; i <= n && y0 < bottom; i++) {
    const y1 = i === n ? 0 : snap(top * (1 - i / n)), s0 = Math.max(0, (y0 / sy + base) * dpr), s1 = Math.min(H, (y1 / sy + base) * dpr);
    if (y1 > y0 && s1 > s0) {
      const o0 = off(y0), k = (off(y1) - o0) / (y1 - y0), u = clamp(-(y0 + y1) / 2 / h, 0, 1.25), wide = 1 + squash * 0.55 * (1 - Math.abs(u - 0.4) * 0.5);
      ctx.save();
      ctx.transform(1, 0, k, 1, x - b + o0 - (w * (wide - 1)) / 2, floor + y0);
      ctx.drawImage(d, 0, s0, W, s1 - s0, 0, 0, w * wide, y1 - y0);
      ctx.restore();
    }
    y0 = y1;
  }
  const wide = 1 + squash * 0.44, s0 = base * dpr;
  if (s0 < H) ctx.drawImage(d, 0, s0, W, H - s0, x - b - (w * (wide - 1)) / 2, floor, w * wide, (H - s0) / dpr); // the shadow underneath stays put
}
/* Where a point on a wobbling dish has got to, so the face can go with it. */
const follow = (px, py, d, { lean = 0, bend = 0, squash = 0 }) => {
  const u = clamp((d.h - py) / d.h, 0, 1.25) * (1 - squash);
  return [px + lean * d.h * Math.pow(u, 1.5) + bend * d.h * Math.sin(u * Math.PI) * 0.5, d.h - (d.h - py) * (1 - squash)];
};

/* A tiny squeaky voice. Off until someone turns it on. */
const Squeak = (() => {
  let ac;
  const api = {
    on: false,
    say(pitch = 1, long = 0.12) {
      if (!api.on) return;
      ac = ac || new AudioContext();
      const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter();
      o.type = "triangle";
      o.frequency.setValueAtTime(520 * pitch, t);
      o.frequency.exponentialRampToValueAtTime(980 * pitch, t + long * 0.4);
      o.frequency.exponentialRampToValueAtTime(640 * pitch, t + long);
      f.type = "lowpass"; f.frequency.value = 2600;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + long + 0.05);
      o.connect(f).connect(g).connect(ac.destination);
      o.start(t); o.stop(t + long + 0.08);
    },
  };
  return api;
})();
