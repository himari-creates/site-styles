/* Lunch. Soft food for ordinary elements. Load after parts.js. */
(() => {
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

/* The kitchen. Give it a flat shape and a material and it cooks a soft one.
   1. Inflate: solve Poisson's equation inside the shape. The square root of the answer is a
      height, and for a circle that height is exactly a hemisphere, so everything comes out puffy.
   2. Cook: light that height as custard, jelly, bread, plush and so on.
   3. Plate up: copy the result to an ordinary canvas with a shadow under it. */
const Kitchen = (() => {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return { ok: false };
  const full = gl.getExtension("EXT_color_buffer_float") && gl.getExtension("OES_texture_float_linear");
  if (!full) gl.getExtension("EXT_color_buffer_half_float");

  const VERT = `#version 300 es
  void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;

  const SOLVE = `#version 300 es
  precision highp float;
  uniform sampler2D uU, uM; uniform vec2 uSize; uniform float uCell, uK, uLod; uniform bool uRise;
  out vec4 o;
  float U(ivec2 p){ return any(lessThan(p, ivec2(0))) || any(greaterThanEqual(p, ivec2(uSize))) ? 0. : texelFetch(uU, p, 0).r; }
  void main(){
    float m = textureLod(uM, gl_FragCoord.xy / uSize, uLod).a;
    if (uRise) { o = vec4(texture(uU, gl_FragCoord.xy / uSize).r * m); return; }
    ivec2 p = ivec2(gl_FragCoord.xy);
    float s = U(p + ivec2(1,0)) + U(p - ivec2(1,0)) + U(p + ivec2(0,1)) + U(p - ivec2(0,1));
    o = vec4(m * (s + uCell) / (4. + uK * uCell));
  }`;

  const COOK = `#version 300 es
  precision highp float;
  uniform sampler2D uU, uM;
  uniform vec2 uRes; uniform float uPx, uLam, uSeed, uBump, uGrain; uniform int uMat;
  uniform bool uPaint; uniform vec3 uA, uShade; uniform vec4 uOpt;
  out vec4 o;
  const vec3 L = normalize(vec3(-.42, -.72, .62));
  float hash(vec2 p){ p = fract(p * vec2(123.34, 345.45) + uSeed); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + 1.), f.x), f.y); }
  float fbm(vec2 p){ return noise(p) * .5 + noise(p * 2.03 + 7.) * .27 + noise(p * 4.1 + 3.) * .15 + noise(p * 8.3 + 1.) * .08; }
  float cells(vec2 p, out float id){ vec2 i = floor(p), f = fract(p); float d = 9.; id = 0.;
    for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y); float h = hash(i + g);
      vec2 c = g + vec2(h, hash(i + g + 9.7)) - f; float l = length(c); if (l < d) { d = l; id = h; } }
    return d; }
  // Level 0 by name: inside the fur loop the GPU can't work out a mip level for itself.
  float U(vec2 p){ return textureLod(uU, p / uRes, 0.).r; }
  vec4 M(vec2 p){ return textureLod(uM, p / uRes, 0.); }
  vec2 slope(vec2 p){ float e = 1.25 * max(1., uPx * .6);
    vec2 g = vec2(U(p + vec2(e,0)) - U(p - vec2(e,0)), U(p + vec2(0,e)) - U(p - vec2(0,e))) / (2. * e);
    return g / sqrt(max(U(p), .6)); }
  // A photo studio: one big window up and to the left, a small lamp to the right.
  float pane(vec2 q, vec2 c, vec2 s, float r, float f){ vec2 d = abs(q - c) - s + r;
    return 1. - smoothstep(-f, f, length(max(d, 0.)) + min(max(d.x, d.y), 0.) - r); }
  float studio(vec3 n, float f){ vec2 q = 2. * n.z * n.xy;
    return pane(q, vec2(-.36, -.66), vec2(.3, .15), .1, f) + .55 * pane(q, vec2(.34, -.74), vec2(.1, .08), .06, f); }
  float relief(vec2 p){
    vec2 q = p / uPx;
    if (uMat == 9) { vec2 c = q - uOpt.xy; float r = length(c), a = atan(c.y, c.x); // piped cream
      return uBump * cos(a * uOpt.z + r * uOpt.w) * smoothstep(0., 5., r); }
    return uBump * fbm(q / uGrain + uSeed * 9.); }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y), q = p / uPx;
    vec4 m = M(p);
    if (uMat == 7) { // plush: shells of fur, combed outwards and down
      vec2 g = slope(p); float len = uOpt.x * uPx;
      vec2 dir = -g * .55 + vec2(.1, .5) + (vec2(fbm(q / 11.), fbm(q / 11. + 40.)) - .5) * 1.5;
      dir *= min(1., 1. / max(length(dir), .001));
      vec4 c = vec4(0);
      for (int k = 26; k >= 0; k--) { float t = float(k) / 26.; vec2 r = p - dir * len * t; vec4 a = M(r);
        if (a.a < .5) continue;
        float s = noise(r / (uPx * .85)) * .72 + noise(r / (uPx * 2.4) + 5.) * .28;
        if (s < t * .82 + .06) continue;
        vec3 n = normalize(vec3(-slope(r), 1.));
        float w = smoothstep(-.35, .95, dot(n, L));
        vec3 b = uPaint ? a.rgb : uA;
        c = vec4(min(b * mix(uShade, vec3(1.09), w) * mix(.86, 1.08, t * .7 + s * .4), 1.), 1.); break; }
      o = c; return; }
    if (m.a < .004) { o = vec4(0); return; }
    float h = 2. * sqrt(max(U(p), 0.)), t = clamp(h / (2. * uLam), 0., 1.);
    vec2 g = slope(p);
    vec2 b = vec2(relief(p + vec2(uPx,0)) - relief(p - vec2(uPx,0)), relief(p + vec2(0,uPx)) - relief(p - vec2(0,uPx))) * .5;
    vec3 n = normalize(vec3(-g - b, 1.));
    vec3 a = uPaint ? m.rgb : uA, c;
    float w = dot(n, L) * .5 + .5, al = 1., edge = 1. - n.z;
    vec3 hv = normalize(L + vec3(0,0,1)); float sp = max(dot(n, hv), 0.);
    if (uMat == 1) { // custard, cheese, butter
      c = a * mix(uShade, vec3(1.05), smoothstep(.2, .84, w));
      c += a * vec3(.3,.16,.1) * edge * max(n.y, 0.);
      c += studio(n, .16) * .34 + pow(sp, 50.) * .14;
      c = mix(c, a * .6, uOpt.x * step(.985, noise(q * 1.7)) * .5);
    } else if (uMat == 2) { // jelly: light goes in at the top and comes out at the bottom
      c = a * mix(vec3(1.12), uShade, t * .62);
      float out_ = smoothstep(-.15, .85, dot(n.xy, normalize(vec2(.35, .85))));
      c = mix(c, a * 1.06 + vec3(.24,.2,.2), out_ * .72);
      c *= mix(1., .86, smoothstep(.1, .9, -n.y));
      float id, d = cells(q / 17., id);
      if (id > .8) { float r = .05 + (id - .8) * .35; c += (smoothstep(r, r - .04, d) * .1 + smoothstep(.035, 0., abs(d - r)) * .16) * t; }
      c += edge * edge * .34;
      float s = studio(n, .035); c += s * .82;
      al = min(1., mix(.8, .95, t) + s);
    } else if (uMat == 3) { // mochi, marshmallow, dough
      c = a * mix(uShade, vec3(1.03), smoothstep(.08, .86, w)) + pow(edge, 1.6) * .1;
      float d = smoothstep(.42, .72, fbm(q / 9.)) * smoothstep(.35, .9, noise(q * 1.9));
      c = mix(c, vec3(1), d * uOpt.x);
    } else if (uMat == 4) { // bread
      float f = fbm(q / 22.), k = smoothstep(.12, .8, t * .8 + f * .42 - max(n.y, 0.) * .45);
      c = mix(mix(a, vec3(1.,.93,.74), .62), a, k);
      c = mix(c, a * vec3(.8,.62,.45), smoothstep(.62, 1.05, k * .7 + f * .6) * .5);
      c *= mix(uShade, vec3(1.06), smoothstep(.15, .85, w));
      c += studio(normalize(vec3(-g, 1.)), .22) * .34 * k + pow(sp, 26.) * .08;
      c *= .97 + .06 * noise(q * 1.4);
    } else if (uMat == 5) { // toast; uOpt.x is how done it is
      float id, d = cells(q / 5.2, id), e; float d2 = cells(q / 2.3 + 30., e);
      float hole = smoothstep(.32, .1, d) * step(.45, id) * .8 + smoothstep(.3, .1, d2) * step(.6, e) * .4;
      float done = clamp(uOpt.x * 1.25 - .12 + (fbm(q / 26.) - .5) * .7 * (.3 + uOpt.x) + (1. - t) * .18 * uOpt.x, 0., 1.);
      vec3 crumb = done < .5 ? mix(vec3(1.,.955,.85), vec3(.95,.74,.42), done * 2.) : mix(vec3(.95,.74,.42), vec3(.36,.2,.12), done * 2. - 1.);
      crumb *= 1. - hole * .2;
      float crust = 1. - smoothstep(.5, .78, t);
      c = mix(crumb, mix(vec3(.8,.5,.24), vec3(.3,.15,.09), uOpt.x * uOpt.x), crust);
      c *= mix(vec3(.68,.5,.42), vec3(1.05), smoothstep(.15, .8, w + hole * -.06));
    } else if (uMat == 6) { // biscuit
      float f = fbm(q / 9.), k = smoothstep(.0, .05, abs(fbm(q / 26. + 4.) - .5));
      c = a * (.9 + .2 * f) * mix(vec3(.88,.74,.6), vec3(1.05), smoothstep(.1, .75, t));
      c *= mix(.86, 1., k);
      c *= mix(uShade, vec3(1.08), smoothstep(.18, .82, w));
      c += step(.93, noise(q * 1.1)) * .09;
    } else if (uMat == 9) { // cream
      c = a * mix(uShade, vec3(1.03), smoothstep(.12, .86, w)) * mix(.88, 1., sqrt(t));
      c += studio(n, .2) * .22;
    } else { // glaze, caramel, enamel, china
      c = a * mix(uShade, vec3(1.07), smoothstep(.16, .86, w));
      c += a * .4 * smoothstep(.35, .95, n.y) * edge;
      c += edge * edge * .16 + studio(n, .045) * (.35 + .6 * uOpt.x);
    }
    al *= m.a;
    o = vec4(clamp(c, 0., 1.) * al, al);
  }`;

  const program = (frag) => {
    const p = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].forEach(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    });
    gl.linkProgram(p);
    const u = {};
    for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  };
  const solve = program(SOLVE), cook = program(COOK);
  gl.bindVertexArray(gl.createVertexArray());
  const maskTex = gl.createTexture();
  const wrap = () => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  };

  /* Pans: float textures to solve in, kept for the sizes used most recently. */
  const pans = new Map();
  const pan = (w, h) => {
    const key = w + "x" + h;
    let p = pans.get(key);
    if (p) { pans.delete(key); pans.set(key, p); return p; }
    p = [0, 1].map(() => {
      const tex = gl.createTexture(), fbo = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, full ? gl.R32F : gl.RGBA16F, w, h);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      wrap();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fbo };
    });
    pans.set(key, p);
    if (pans.size > 28) {
      const [old, gone] = pans.entries().next().value;
      gone.forEach((x) => { gl.deleteTexture(x.tex); gl.deleteFramebuffer(x.fbo); });
      pans.delete(old);
    }
    return p;
  };

  const MATS = { custard: 1, jelly: 2, mochi: 3, bread: 4, toast: 5, biscuit: 6, plush: 7, glaze: 8, cream: 9 };
  const SHADE = {
    custard: [0.93, 0.68, 0.42], jelly: [0.86, 0.62, 0.7], mochi: [0.9, 0.74, 0.78], bread: [0.74, 0.5, 0.4], toast: [0.7, 0.5, 0.4],
    biscuit: [0.68, 0.48, 0.4], plush: [0.8, 0.66, 0.7], glaze: [0.62, 0.5, 0.56], cream: [0.9, 0.74, 0.76],
  };
  const LAM = { custard: 16, jelly: 14, mochi: 16, bread: 18, toast: 6, biscuit: 9, plush: 16, glaze: 9, cream: 12 };
  const OPT = { mochi: [0.55], plush: [9], glaze: [0.6], toast: [0.4], cream: [0, 0, 7, 0.12] };
  const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const rgb = (c) => {
    probe.fillStyle = "#000"; probe.fillStyle = c; probe.fillRect(0, 0, 1, 1);
    return [...probe.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => x / 255);
  };

  /* mask: a canvas. d: { m, c, lam, shade, bump, grain, seed, opt, paint, quick } */
  function bake(mask, d, dpr) {
    const W = mask.width, H = mask.height, lam = (d.lam || LAM[d.m]) * dpr;
    gl.disable(gl.BLEND);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, maskTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    wrap();
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.activeTexture(gl.TEXTURE0);

    gl.useProgram(solve.p);
    gl.uniform1i(solve.u.uU, 0);
    gl.uniform1i(solve.u.uM, 1);
    gl.uniform1f(solve.u.uK, 1 / (lam * lam));
    let top = 0;
    while (Math.max(W, H) >> top > 28) top++;
    const last = d.quick || W * H > 1.4e6 ? 1 : 0;
    let from = null;
    for (let l = top; l >= Math.min(last, top); l--) {
      const w = Math.max(1, Math.ceil(W / 2 ** l)), h = Math.max(1, Math.ceil(H / 2 ** l)), pair = pan(w, h);
      gl.viewport(0, 0, w, h);
      gl.uniform2f(solve.u.uSize, w, h);
      gl.uniform1f(solve.u.uLod, l);
      gl.uniform1f(solve.u.uCell, 4 ** l);
      let i = 0;
      gl.bindFramebuffer(gl.FRAMEBUFFER, pair[0].fbo);
      if (from) {
        gl.uniform1i(solve.u.uRise, 1);
        gl.bindTexture(gl.TEXTURE_2D, from);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.uniform1i(solve.u.uRise, 0);
      } else { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
      const passes = l === top ? 60 : l === 0 ? 14 : d.quick ? 14 : 26;
      for (; i < passes; i++) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, pair[1 - (i & 1)].fbo);
        gl.bindTexture(gl.TEXTURE_2D, pair[i & 1].tex);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      from = pair[i & 1].tex;
    }

    if (canvas.width < W || canvas.height < H) { canvas.width = Math.max(canvas.width, W); canvas.height = Math.max(canvas.height, H); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(cook.p);
    const { u } = cook, opt = [...(d.opt || OPT[d.m] || [0]), 0, 0, 0, 0].slice(0, 4);
    gl.bindTexture(gl.TEXTURE_2D, from);
    gl.uniform1i(u.uU, 0);
    gl.uniform1i(u.uM, 1);
    gl.uniform2f(u.uRes, W, H);
    gl.uniform1f(u.uPx, dpr);
    gl.uniform1f(u.uLam, lam);
    gl.uniform1f(u.uSeed, d.seed || 0.13);
    gl.uniform1f(u.uBump, (d.bump ?? { bread: 2.4, biscuit: 2.6, cream: 2.6, toast: 1.4, mochi: 1.2 }[d.m] ?? 0) * dpr);
    gl.uniform1f(u.uGrain, d.grain || { bread: 34, biscuit: 9, toast: 5 }[d.m] || 24);
    gl.uniform1i(u.uMat, MATS[d.m]);
    gl.uniform1i(u.uPaint, d.paint ? 1 : 0);
    gl.uniform3fv(u.uA, rgb(d.c || "#fff"));
    gl.uniform3fv(u.uShade, d.shade || SHADE[d.m]);
    gl.uniform4fv(u.uOpt, opt);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return { W, H, y: canvas.height - H };
  }

  /* A dish is a list of layers, each { m, c, p(ctx, w, h), sh: [drop, blur, strength] }. */
  function dish(w, h, layers, { bleed = 24, dpr = 2, into } = {}) {
    const out = into || document.createElement("canvas"), W = Math.ceil((w + bleed * 2) * dpr), Hh = Math.ceil((h + bleed * 2) * dpr);
    if (out.width !== W || out.height !== Hh) { out.width = W; out.height = Hh; }
    const ctx = out.getContext("2d"), mask = document.createElement("canvas");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, Hh);
    mask.width = W; mask.height = Hh;
    const mc = mask.getContext("2d");
    layers.forEach((l) => {
      if (l.raw) { ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, bleed * dpr, bleed * dpr); l.raw(ctx, w, h); ctx.restore(); return; }
      mc.setTransform(1, 0, 0, 1, 0, 0);
      mc.clearRect(0, 0, W, Hh);
      mc.setTransform(dpr, 0, 0, dpr, bleed * dpr, bleed * dpr);
      mc.fillStyle = mc.strokeStyle = l.paint ? "#000" : "#fff";
      l.p(mc, w, h);
      const o = l.m === "cream" && l.opt ? { ...l, opt: [l.opt[0] + bleed, l.opt[1] + bleed, l.opt[2], l.opt[3]] } : l;
      const b = bake(mask, o, dpr), sh = l.sh === undefined ? [7, 12, 0.26] : l.sh;
      const put = () => ctx.drawImage(canvas, 0, b.y, W, Hh, 0, 0, W, Hh);
      if (sh) {
        ctx.save();
        ctx.shadowColor = `rgb(${l.shc || "112 28 44"} / ${sh[2]})`;
        ctx.shadowOffsetY = sh[0] * dpr;
        ctx.shadowBlur = sh[1] * dpr;
        put();
        ctx.shadowOffsetY = Math.max(1, sh[0] * 0.25) * dpr;
        ctx.shadowBlur = sh[1] * 0.25 * dpr;
        put();
        ctx.restore();
        if (l.m === "jelly") { ctx.save(); ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = 0.55; put(); ctx.restore(); }
      }
      put();
    });
    out.w = w; out.h = h; out.bleed = bleed; out.dpr = dpr;
    return out;
  }
  return { ok: true, bake, dish, canvas, rgb };
})();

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

const all = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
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
    const text = el.textContent.trim().replace(/\s+/g, " ");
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
    this.all.forEach((c, i) => { if (!c.rise) { c.rise = new Spring(STILL ? 0 : -fs * 0.55, 210, 7.5); c.rise.to = 0; c.wait = STILL ? 0 : 0.12 + i * 0.055; c.rest = 0; } });
    this.fs = fs; this.next ??= 7;
    this.dirty = true;
  }
  // A hop runs outwards from one letter, like a dropped plate.
  wave(from = 0, hard = 1) { if (STILL) return; const o = this.all[from]; this.all.forEach((c) => { const far = Math.abs(c.x - o.x) + Math.abs(c.y - o.y); setTimeout(() => this.hop(c, hard * Math.max(0.35, 1 - far / (this.fs * 9))), far * 0.55); }); }
  hop(c, hard = 1) { if (STILL) return; c.rise.v -= this.fs * 5.2 * hard; c.squash.v += 2.4 * hard; c.lean.v += (Math.random() - 0.5) * 3 * hard; c.rest = 0.5; }
  poke(e) {
    const b = this.el.getBoundingClientRect(), c = this.all.reduce((m, l) => (Math.hypot(b.left + l.x + l.w / 2 - e.clientX, b.top + l.y + l.dish.h / 2 - e.clientY) < Math.hypot(b.left + m.x + m.w / 2 - e.clientX, b.top + m.y + m.dish.h / 2 - e.clientY) ? l : m), this.all[0]);
    if (!c) return;
    prod(c, 0.8 + c.seed * 0.12);
    this.wave(this.all.indexOf(c));
  }
  draw(t, dt) {
    if (!this.all.length) return;
    const b = this.el.getBoundingClientRect();
    let go = this.dirty;
    if (this.big && (this.next -= dt) < 0) { this.next = 8 + Math.random() * 5; this.wave(0, 0.42); }
    const p = Mood.pointer;
    this.all.forEach((c) => {
      if (c.wait > 0) { c.wait -= dt; go = true; if (c.wait <= 0) c.squash.v += 3; return; }
      c.rest -= dt;
      if (p.on && c.rest < 0 && Math.abs(p.vx) + Math.abs(p.vy) > 1.5 && p.x > b.left + c.x && p.x < b.left + c.x + c.w && p.y > b.top + c.y && p.y < b.top + c.y + c.dish.h) this.hop(c, 0.6);
      const low = c.rise.x > 0 && c.rise.v > 0; // land with a squash
      if (low) { c.squash.v += Math.min(3, c.rise.v / this.fs) * 0.5; }
      if (c.rise.step(dt)) go = true;
    });
    this.all.forEach((c) => { if (c.update(t, dt, b.left + c.x + c.dish.w * c.fx, b.top + c.y + c.dish.h * c.fy)) go = true; });
    if (!go) return;
    this.dirty = false;
    const { ctx, dpr, pad } = this;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.setTransform(dpr, 0, 0, dpr, pad * dpr, pad * dpr);
    this.all.forEach((c) => { if (c.wait > 0) return; c.draw(ctx, c.x, c.y + Math.min(c.rise.x, this.fs * 0.06), t); });
  }
}
/* Poking anything: rude with a fork, nice with a hand. */
function prod(c, pitch = 1, hard = 1) {
  c.poke(hard);
  if (Mood.fork) { c.show("squeezed", 1.6); Mood.scare(0.09); } else { c.show("love", 1.8); Mood.nerves = Math.max(0, Mood.nerves - 0.05); }
  Squeak.say(pitch * (Mood.fork ? 1.25 : 1));
}

/* ---------- the edges between sections ---------- */
function edges() {
  const EDGE = {
    lace: { m: "mochi", up: 1, lam: 7, wave: (x) => -Math.abs(Math.sin(x / 62 * Math.PI)) * 26, holes: true },
    milk: { m: "mochi", up: 1, lam: 9, wave: (x) => -Math.sin(x / 150) * 10 - Math.sin(x / 67 + 1) * 8 },
    butter: { m: "custard", up: 1, lam: 12, wave: (x) => -Math.sin(x / 190) * 16 - Math.sin(x / 83 + 2) * 9 },
    choc: { m: "custard", up: 1, lam: 12, shade: [0.55, 0.42, 0.4], wave: (x) => -Math.sin(x / 170 + 1) * 14 - Math.sin(x / 71) * 12 },
    cream: { m: "custard", up: 1, lam: 13, shade: [0.72, 0.8, 0.92], wave: (x) => -Math.abs(Math.sin(x / 118 * Math.PI)) * 30 - Math.abs(Math.sin(x / 74 * Math.PI + 1)) * 13 },
  };
  all("[data-edge]").forEach((sec) => {
    const e = EDGE[sec.dataset.edge], c = document.createElement("canvas"), want = getComputedStyle(sec).backgroundColor;
    c.className = "rim"; c.setAttribute("aria-hidden", "true");
    sec.prepend(c);
    let last = 0;
    const cut = () => {
      const w = sec.offsetWidth, H = 104, over = 60;
      if (!w || w === last) return;
      last = w;
      const tint = Kitchen.rgb(want).map((v) => Math.round((v / 1.05) * 255)); // the kitchen lights add 5%
      const d = Kitchen.dish(w, H + 90, [{ m: e.m, c: `rgb(${tint})`, lam: e.lam, shade: e.shade, opt: e.opt || [0], bump: 0, sh: [-3, 12, 0.24], p: (x) => {
        x.beginPath(); x.moveTo(-80, H + 200);
        for (let i = -80; i <= w + 80; i += 3) x.lineTo(i, over - 12 + e.wave(i));
        x.lineTo(w + 80, H + 200); x.fill();
        if (e.holes) { x.globalCompositeOperation = "destination-out"; for (let i = 31; i < w; i += 62) { x.beginPath(); x.arc(i, over - 18, 6.5, 0, TAU); x.fill(); x.beginPath(); x.arc(i - 31, over + 2, 4, 0, TAU); x.fill(); } x.globalCompositeOperation = "source-over"; }
      } }], { bleed: 40, dpr: Math.min(devicePixelRatio || 1, 2) });
      let dip = 0;
      for (let i = 0; i <= w; i += 6) dip = Math.max(dip, e.wave(i));
      const r = d.dpr, x = c.getContext("2d");
      c.width = w * r; c.height = H * r; c.style.height = H + "px"; c.style.top = -(over - 6 + dip) + "px"; // even the lowest dip clears the straight edge behind it
      x.drawImage(d, 40 * r, 40 * r, w * r, H * r, 0, 0, w * r, H * r);
      const px = d.getContext("2d").getImageData(40 * r, (40 + H + 6) * r, w * r, 1).data, sum = [0, 0, 0];
      for (let i = 0; i < px.length; i += 4) for (let q = 0; q < 3; q++) sum[q] += px[i + q];
      const [a, b, g] = sum.map((v) => Math.round(v / (px.length / 4))), melt = x.createLinearGradient(0, (H - 30) * r, 0, H * r);
      melt.addColorStop(0, "#000"); melt.addColorStop(1, "transparent");
      x.globalCompositeOperation = "destination-in"; x.fillStyle = melt; x.fillRect(0, 0, w * r, H * r);
      sec.style.background = `rgb(${a} ${b} ${g})`; // so the join can't be seen
    };
    new ResizeObserver(cut).observe(sec);
  });
  all(".milk + .cloth").forEach((sec) => { // and lace hanging down over the cloth
    const c = document.createElement("canvas"), over = sec.previousElementSibling;
    c.className = "rim"; c.setAttribute("aria-hidden", "true");
    sec.prepend(c);
    let last = 0;
    new ResizeObserver(() => {
      const w = sec.offsetWidth, H = 50;
      if (!w || w === last) return;
      last = w;
      const d = Kitchen.dish(w, H, [{ m: "mochi", c: "#fff6ee", lam: 7, opt: [0], bump: 0, sh: [4, 9, 0.26], p: (x) => {
        x.beginPath(); x.moveTo(-80, -80);
        for (let i = -80; i <= w + 80; i += 3) x.lineTo(i, 8 + Math.abs(Math.sin((i / 62) * Math.PI)) * 24);
        x.lineTo(w + 80, -80); x.fill();
        x.globalCompositeOperation = "destination-out"; for (let i = 31; i < w; i += 62) { x.beginPath(); x.arc(i, 15, 6.5, 0, TAU); x.fill(); } x.globalCompositeOperation = "source-over";
      } }], { bleed: 40, dpr: Math.min(devicePixelRatio || 1, 2) }), r = d.dpr, x = c.getContext("2d");
      c.width = w * r; c.height = H * r; c.style.height = H + "px"; c.style.top = "0";
      x.drawImage(d, 40 * r, 40 * r, w * r, H * r, 0, 0, w * r, H * r);
      x.globalCompositeOperation = "destination-over"; x.fillStyle = getComputedStyle(over).backgroundColor; x.globalAlpha = 1; x.fillRect(0, 0, w * r, 1);
    }).observe(sec);
  });
}


/* ---------- the kit's parts ---------- */
root.classList.toggle("no-kitchen", !Kitchen.ok);
Mood.fork = false; Mood.nerves = 0; Mood.shy = 0.6;
addEventListener("pointermove", (e) => {
  const p = Mood.pointer;
  p.vx = mix(p.vx, e.clientX - p.x, 0.5); p.vy = mix(p.vy, e.clientY - p.y, 0.5);
  p.x = e.clientX; p.y = e.clientY; p.on = true; Mood.idle = 0;
}, { passive: true });
let lastY = scrollY;
addEventListener("scroll", () => { const d = scrollY - lastY; lastY = scrollY; Mood.scroll = clamp(Mood.scroll + d * 0.5, -120, 120); Mood.idle = 0; }, { passive: true });
Kit.needs(`80px ${TYPE}`, `700 18px ${READ}`, `900 18px ${READ}`);

const jelly = () => { const { m, c } = Look.btn; return [{ m, c, lam: 13, opt: m === "plush" ? [6] : undefined, p: shape.rr(40), sh: [6, 10, 0.32] }]; };
const cream = (r = 40) => () => [{ m: "mochi", c: "#fff", lam: 13, opt: [0.2], p: shape.rr(r), sh: [6, 10, 0.24] }];
const slab = () => [{ m: "mochi", c: "#fffaf4", lam: 15, opt: [0], bump: 0, p: shape.rr(46), sh: [9, 18, 0.24] }];
const crust = (w, h) => [{ m: "bread", c: "#e29a48", lam: 9, p: shape.rr(33), sh: [4, 8, 0.24] }, { raw: (c) => { const g = c.createLinearGradient(0, 8, 0, h); g.addColorStop(0, "#f3e2c2"); g.addColorStop(0.25, "#fffaf0"); c.fillStyle = g; c.beginPath(); c.roundRect(8, 8, w - 16, h - 16, 26); c.fill(); } }];
const reskin = [];
const dress = (selector, layers, look) => { if (Kitchen.ok) Kit.part(selector, (e) => { const again = skin(e, layers, { bleed: 26 }); if (look) reskin.push(again); }); };
dress(".k-button:not(.k-second)", jelly, true);
dress(".k-button.k-second", cream());
dress(".k-home", (w, h) => Pantry.chunk(w, h, 3));
dress(".k-card", slab);
dress(".k-badge", () => [{ m: "custard", c: COL.custard, lam: 9, p: shape.rr(30), sh: [3, 6, 0.26] }]);
dress(".k-folded", () => [{ m: "bread", c: "#e8a254", lam: 14, p: shape.rr(42), sh: [6, 11, 0.32] }]);
Kit.part(".k-field :is(input, textarea, select)", (e) => {
  const box = document.createElement("span"); box.className = "crust"; e.replaceWith(box); box.append(e);
  if (Kitchen.ok) skin(box, crust, { bleed: 26 });
});
// A chosen piece turns to jelly, the rest stay mochi.
const pick = (selector) => Kitchen.ok && Kit.part(selector, (e) => {
  let on;
  const chosen = () => e.matches("[aria-current]") || !!e.querySelector("input:checked");
  const again = skin(e, () => ((on = chosen()) ? jelly() : cream()()), { bleed: 26 });
  const look = () => { if (on !== chosen()) again(); };
  document.addEventListener("change", look);
  new MutationObserver(look).observe(e, { attributes: true, attributeFilter: ["aria-current"] });
  reskin.push(again);
});
pick(".k-choice label"); pick(".k-menu :is(a, button)");
Kit.part(".k-check input", (e) => {
  if (!Kitchen.ok) return;
  const c = document.createElement("canvas"); c.className = "bite"; c.setAttribute("aria-hidden", "true"); e.after(c);
  const draw = () => {
    Kitchen.dish(48, 48, [{ m: "biscuit", c: "#eab768", lam: 8, p: e.type === "radio" ? shape.oval : shape.rr(14), sh: [3, 6, 0.3] }, ...(e.checked ? [{ m: "jelly", c: Look.jelly, lam: 7, p: shape.at(9, 9, 30, 30, shape.heart), sh: [1, 2, 0.3] }] : [])], { bleed: 10, into: c });
    c.style.cssText = "width:68px;height:68px;margin:-10px";
  };
  draw(); document.addEventListener("change", draw); reskin.push(draw);
});
// Butter on a groove of toast. The switch is the same, with two ends.
const groove = (e, wide, tall) => {
  const box = document.createElement("span"), c = document.createElement("canvas"), knob = document.createElement("canvas");
  box.className = "groove"; box.style.height = tall + "px"; if (wide) box.style.width = wide + "px";
  c.setAttribute("aria-hidden", "true"); knob.setAttribute("aria-hidden", "true"); knob.className = "butter";
  e.replaceWith(box); box.append(c, knob, e);
  const size = wide ? 42 : 58, eyes = new Eyes(1);
  let last = "", dish;
  const at = () => (e.type === "range" ? (e.value - (e.min || 0)) / ((e.max || 100) - (e.min || 0)) : e.checked ? 1 : 0);
  const draw = () => {
    const w = box.clientWidth, v = at(), key = [w, v.toFixed(3), Look.flavour].join();
    if (!w || key === last) return;
    last = key;
    const x = 7 + (w - size - 14) * v + size / 2, h = wide ? tall - 6 : 34, y = (tall - h) / 2;
    Kitchen.dish(w, tall, [
      { m: "bread", c: "#e29a48", lam: 9, p: shape.at(0, y, w, h, shape.rr(h / 2)), sh: [4, 8, 0.24] },
      ...(v > 0.02 ? [{ m: "jelly", c: Look.jelly, lam: 6, p: shape.at(7, y + 7, Math.max(h - 14, x - 7), h - 14, shape.rr(h / 2)), sh: null }] : []),
    ], { bleed: 14, into: c });
    c.style.cssText = `width:${c.width / c.dpr}px;height:${c.height / c.dpr}px;left:-14px;top:-14px`;
    dish ||= Kitchen.dish(size, size, [{ m: "custard", c: "#ffe07a", lam: 13, p: shape.rr(15), sh: [4, 7, 0.32] }], { bleed: 12 });
    knob.style.left = x - size / 2 - 12 + "px"; knob.style.top = (tall - size) / 2 - 12 + "px";
  };
  new ResizeObserver(draw).observe(box); e.addEventListener("input", draw); e.addEventListener("change", draw);
  reskin.push(() => { last = ""; draw(); });
  draw();
  Stage.add(box, { draw(t, dt) {
    if (!dish) return;
    const b = knob.getBoundingClientRect(), look = eyes.at(b.left + b.width / 2, b.top + b.height / 2, dt), key = [look.look.map((v) => v.toFixed(2)), look.blink.toFixed(1)].join();
    if (key === this.key) return; this.key = key;
    if (knob.width !== dish.width) { knob.width = dish.width; knob.height = dish.height; knob.style.width = dish.width / dish.dpr + "px"; knob.style.height = dish.height / dish.dpr + "px"; }
    const x = knob.getContext("2d"); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, knob.width, knob.height); x.drawImage(dish, 0, 0);
    x.setTransform(dish.dpr, 0, 0, dish.dpr, 0, 0); face(x, 12 + size / 2, 12 + size / 2, size * 0.62, { mood: "happy", look: look.look, blink: look.blink, sweat: false });
  } });
};
if (Kitchen.ok) { Kit.part(".k-slider input", (e) => groove(e, 0, 72)); Kit.part(".k-switch input", (e) => groove(e, 92, 48)); }
/* ---------- menus made of lunch ---------- */
// <nav class="k-burger" aria-label="Main"> with two to nine links. Shut it's a small burger. Open, every layer is a link.
const FILLING = ["leaf", "tomato", "egg", "patty", "cheese", "onion", "pickle", "ham"], TASTIEST = ["patty", "leaf", "cheese", "tomato", "egg", "onion", "pickle", "ham"];
Kit.part(".k-burger", (nav) => {
  const links = all("a, button", nav).slice(0, 9);
  if (!Kitchen.ok || links.length < 2) return;
  const n = links.length, chosen = TASTIEST.slice(0, n - 1), kinds = [...FILLING.filter((k) => chosen.includes(k)), "base"];
  const bun = Object.assign(document.createElement("button"), { type: "button", className: "bun" }), list = document.createElement("ul"), face_ = document.createElement("canvas"), side = nav.matches(".k-left") ? -1 : 1;
  bun.setAttribute("aria-label", "Menu"); bun.setAttribute("aria-expanded", "false");
  const parts = [{ el: bun, kind: "top" }, ...links.map((a, i) => { const li = document.createElement("li"); li.dataset.layer = kinds[i]; a.innerHTML = `<span>${a.textContent}</span>`; li.append(a); list.append(li); return { el: li, a, kind: kinds[i] }; })];
  nav.replaceChildren(bun, list); list.inert = true;
  let open = false;
  parts.forEach((p, i) => {
    const [h, ink, layers] = Pantry.layers[p.kind];
    Object.assign(p, { h, y: new Spring(0, 210, 13), s: new Spring(0.37, 190, 14), x: new Spring(0, 200, 12) });
    p.el.style.height = h + "px"; p.el.style.color = ink; if (i) p.el.style.zIndex = 11 - i;
    skin(p.a || p.el, () => layers, { bleed: 14 });
  });
  Object.assign(face_, { className: "skin", width: 472, height: 164 }); face_.style.cssText = "left:0;top:0;width:236px;height:82px;z-index:3"; bun.append(face_);
  const fc = face_.getContext("2d"), eater = new Critter(null, { plain: true, reach: 180 }); fc.scale(2, 2);
  const place = (now) => {
    const small = innerWidth < 620 ? 0.34 : 0.44, wide = open ? Math.min(1, (innerHeight - 30) / (100 + n * 47), (innerWidth - 20) / 240) : small;
    let deep = 70;
    parts.forEach((p, i) => {
      p.s.to = wide; p.x.to = side * (118 - 118 * wide);
      p.y.to = open ? (i ? 80 + (i - 1) * 47 : 0) * wide : i ? (deep += i === 1 ? 0 : 20) * small : 0;
      if (now) for (const k of ["s", "x", "y"]) p[k].x = p[k].to;
    });
    bun.style.setProperty("--deep", 270 + "px");
  };
  const set = (to) => {
    if (open === to) return;
    open = to; bun.setAttribute("aria-expanded", open); list.inert = !open; nav.style.setProperty("--open", open ? 1 : 0);
    parts.forEach((p, i) => { p.y.v += (open ? 1 : -1) * i * 34; });
    Squeak.say(open ? 0.8 : 0.6, 0.18); eater.poke(0.8); place();
  };
  bun.addEventListener("click", () => set(!open)); list.addEventListener("click", (e) => { if (e.target.closest("a, button")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && open) { set(false); bun.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (open && !nav.contains(e.target)) set(false); });
  addEventListener("resize", () => place());
  place(true);
  let drawn = false;
  Stage.before.push((t, dt) => {
    if (!nav.isConnected || !nav.offsetWidth) return;
    const b = bun.getBoundingClientRect(), moving = eater.update(t, dt, b.left + b.width / 2, b.top + b.height * 0.6), lean = eater.pose.lean;
    parts.forEach((p, i) => {
      p.y.step(dt); p.s.step(dt); p.x.step(dt);
      const cur = p.a?.hasAttribute("aria-current");
      p.el.style.transform = `translate(${(p.x.x + lean * 46 * (1 - i / 10) - side * (cur ? (open ? 26 : 7) : 0)).toFixed(2)}px, ${(p.y.x * (1 - eater.pose.squash * 0.5)).toFixed(2)}px) scale(${p.s.x.toFixed(4)})`;
    });
    if (moving || !drawn) { drawn = true; fc.clearRect(0, 0, 236, 82); face(fc, 118, 48, 104, { mood: eater.mood, look: eater.eyes.look, blink: eater.eyes.blink, t, sweat: false }); }
  });
});

// <nav class="k-plate" data-menu="kebab" aria-label="More"> with links inside. kebab and meatballs take 2 to 4, bento up to 9.
Kit.part(".k-plate", (nav) => {
  const kind = nav.dataset.menu || "kebab", links = all("a, button", nav).slice(0, kind === "bento" ? 9 : 4), n = links.length;
  if (!Kitchen.ok || !n) return;
  const name = nav.getAttribute("aria-label") || "Menu", c = document.createElement("canvas"), lid = Object.assign(document.createElement("button"), { type: "button", className: "lid" }), wrap = document.createElement("div");
  lid.setAttribute("aria-expanded", "false"); lid.setAttribute("aria-label", name); c.setAttribute("aria-hidden", "true"); wrap.className = "on-plate"; wrap.append(...links); wrap.inert = true; nav.replaceChildren(c, lid, wrap);
  const s = sheet(c), open = new Spring(0, 130, 10), MAT = { kebab: "#cdeccf", meatballs: "#ffe6a6", bento: "#cfe6f8" }, HUES = ["#ffb0c4", "#fffaf2", "#b7dd8a", "#ffd76a"], FOOD = [(w) => Pantry.ball(w, "#ffb0c4"), (w) => Pantry.meatball(w), (w) => Pantry.cherry(w), (w) => Pantry.pudding(w), (w) => Pantry.cookie(w, "necessary"), (w) => Pantry.ball(w, "#b7dd8a"), (w) => Pantry.slice(w, w, 0.4), (w) => Pantry.burger(w), (w) => Pantry.ball(w, "#fffaf2")];
  let mat, who, stick, box, top;
  const at = (a, x, y, o, w) => { a.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(${a.dataset.to || "-50%"}, -50%)`; a.style.opacity = clamp(o * 2 - 1, 0, 1); if (w) a.style.width = w + "px"; };
  const cook = () => {
    mat = Pantry.doily(Math.min(320, s.w - 24), MAT[kind]);
    if (kind === "kebab") { who = links.map((_, i) => new Critter(Pantry.ball(82, HUES[i % 4]), { fs: 54 })); stick = Kitchen.dish(13, 300, [{ m: "bread", c: "#d9a866", lam: 5, p: shape.rr(6), sh: [4, 5, 0.26] }], { bleed: 12 }); }
    if (kind === "meatballs") who = links.map(() => new Critter(Pantry.meatball(84), { fy: 0.62, fs: 48 }));
    if (kind === "bento") { box = Pantry.bento(228); top = new Critter(Pantry.lid(236), { fy: 0.46, fs: 92, wob: 0.35 }); }
  };
  s.changed = cook; if (s.w) cook();
  const set = (to) => { open.to = to ? 1 : 0; lid.setAttribute("aria-expanded", to); wrap.inert = !to; Squeak.say(to ? 1 : 0.7, 0.16); who?.forEach((x) => x.poke(0.6)); top?.poke(0.5); };
  lid.addEventListener("click", () => set(!open.to)); wrap.addEventListener("click", (e) => { if (e.target.closest("a, button")) set(false); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && open.to) { set(false); lid.focus(); } });
  document.addEventListener("pointerdown", (e) => { if (open.to && !nav.contains(e.target)) set(false); });
  const drawPlate = (t, dt) => {
    if (!mat) return;
    open.step(dt); s.clear();
    const x0 = s.ctx, w = s.w, b = s.at(), o = clamp(open.x, -0.08, 1.25), head = s.h - 340;
    x0.save(); x0.translate(0, head);
    x0.drawImage(mat, w / 2 - mat.w / 2 - 12, 170 - mat.h / 2 - 12, mat.width / mat.dpr, mat.height / mat.dpr);
    if (kind === "kebab") {
      const x = w / 2 - mix(0, 74, o), gap = Math.min(90, 262 / n);
      x0.drawImage(stick, x - 18.5, 10, stick.width / stick.dpr, stick.height / stick.dpr);
      who.forEach((f, i) => { const y = mix(172 - (n * 74) / 2, 172 - (n * gap) / 2, o) + i * mix(Math.min(74, 240 / n), gap, o) - (82 - 74) / 2; f.update(t, dt, b.left + x, b.top + head + y + 41); f.draw(x0, x - 41, y, t); links[i].dataset.to = "0%"; at(links[i], x + 46, head + y + 41, o); });
    } else if (kind === "meatballs") {
      const gap = Math.min(92, (w - 60) / n);
      who.forEach((f, i) => { const k = i - (n - 1) / 2, x = w / 2 + k * mix(Math.min(78, gap), gap, o), y = 142 - Math.sin(clamp(o, 0, 1.2) * Math.PI * 0.5) * (62 - Math.abs(k) * 28); f.update(t, dt, b.left + x, b.top + head + y + 42); f.draw(x0, x - 42, y, t); at(links[i], x, head + y + 114, o); });
    } else {
      const x = w / 2 - 114, y = 52;
      x0.drawImage(box, x - 24, y - 24, box.width / box.dpr, box.height / box.dpr);
      links.forEach((a, i) => at(a, x + 48.4 + (i % 3) * 65.6, head + y + 62 + Math.floor(i / 3) * 65.6, o));
      top.update(t, dt, b.left + w / 2, b.top + head + 130);
      x0.translate(w / 2 + o * 7, y + 232 - o * 226); x0.rotate(o * 0.05); x0.scale(1, 1 - o * 0.46); top.draw(x0, -118, -236, t);
    }
    x0.restore();
  };
  Stage.add(c, { draw: drawPlate });
});

// <nav class="k-pie" aria-label="Flavours"> with three to eight links or buttons. Each is a slice. aria-current or aria-pressed pulls one out.
Kit.part(".k-pie", (nav) => {
  const links = all("a, button", nav).slice(0, 8), n = links.length, keys = Object.keys(FLAVOURS);
  if (!Kitchen.ok || n < 3) return;
  const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); nav.prepend(c);
  const s = sheet(c), slices = links.map((a, i) => { const q = ((i + 0.5) / n) * TAU - Math.PI / 2; return { a, out: new Spring(0, 200, 8), u: [Math.cos(q), Math.sin(q)] }; });
  let over = -1, hub, size = 0;
  s.changed = () => { size = s.w * 0.86; slices.forEach((p, i) => { p.d = Pantry.pie(size, i, n, p.a.dataset.colour || FLAVOURS[keys[i % keys.length]][3]); }); hub = new Critter(Pantry.cherry(size * 0.17), { fy: 0.54, fs: size * 0.115 }); };
  if (s.w) s.changed();
  const hit = (e) => { const b = s.at(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2, r = Math.hypot(x, y); return r < size * 0.09 || r > size * 0.52 ? -1 : Math.floor((((Math.atan2(y, x) + Math.PI / 2 + TAU) % TAU) / TAU) * n); };
  c.addEventListener("pointermove", (e) => { over = hit(e); c.style.cursor = over < 0 ? "" : "pointer"; }); c.addEventListener("pointerleave", () => { over = -1; });
  c.addEventListener("click", (e) => { const i = hit(e); if (i >= 0) links[i].click(); else prod(hub, 1.4); });
  links.forEach((a, i) => { a.addEventListener("pointerenter", () => { over = i; }); a.addEventListener("focus", () => { over = i; }); a.addEventListener("blur", () => { over = -1; }); a.addEventListener("click", () => hub?.poke(1.3)); });
  Stage.add(c, { draw(t, dt) {
    if (!hub) return;
    const b = s.at(), m = s.w / 2;
    s.clear();
    slices.forEach((p, i) => {
      const on = p.a.hasAttribute("aria-current") || p.a.getAttribute("aria-pressed") === "true";
      p.out.to = on ? size * 0.055 : i === over ? size * 0.034 : 0; p.out.step(dt);
      const x = p.u[0] * p.out.x, y = p.u[1] * p.out.x, r = size * 0.33 + p.out.x;
      s.ctx.drawImage(p.d, m - size / 2 - p.d.bleed + x, m - size / 2 - p.d.bleed + y, p.d.width / p.d.dpr, p.d.height / p.d.dpr);
      p.a.style.left = m + p.u[0] * r + "px"; p.a.style.top = m + p.u[1] * r + "px";
    });
    hub.update(t, dt, b.left + m, b.top + m); hub.draw(s.ctx, m - hub.dish.w / 2, m - hub.dish.h / 2, t);
  } });
});

// Short news arrives as toast. The toaster stays out of the way until there is some.
const Toaster = (() => {
  if (!Kitchen.ok) return null;
  const el = document.createElement("div"); el.className = "toaster"; el.innerHTML = '<div class="slot"><div class="pop"><p role="status"></p></div></div><canvas aria-hidden="true"></canvas>';
  const pop = el.querySelector(".pop"), says = el.querySelector("p"), body = el.querySelector("canvas"), y = new Spring(180, 170, 11), duck = new Spring(130, 150, 13), queue = [];
  let it, busy = 0, slice, done = 0.4;
  const next = () => { const n = queue.shift(); if (!n) return; done = n.done; slice(true); says.textContent = n.text; says.style.color = done > 0.72 ? "#ffe9c4" : "#4a1a0c"; y.to = 0; y.v = -900; it.poke(1.1); Squeak.say(1.5, 0.08); busy = n.hold; };
  const build = () => {
    document.body.append(el);
    const d = Pantry.toaster(172, 92); it = new Critter(d, { fy: 0.6, fs: 58, wob: 0.5, reach: 190 });
    slice = skin(pop, () => [{ m: "toast", c: "#fff", lam: 6, opt: [done], p: shape.slice, sh: [2, 5, 0.3] }], { bleed: 12 });
    Object.assign(body.style, { left: -d.bleed + "px", top: 4 - d.bleed + "px", width: d.width / d.dpr + "px", height: d.height / d.dpr + "px" });
    const s = sheet(body);
    Stage.before.push((t, dt) => {
      y.step(dt); duck.to = busy > 0 || queue.length ? 0 : 130; duck.step(dt);
      el.style.transform = `translateY(${duck.x.toFixed(1)}px)`; el.style.visibility = duck.x > 125 ? "hidden" : ""; pop.style.transform = `translateY(${Math.max(-60, y.x).toFixed(1)}px)`;
      if (busy > 0) { busy -= dt; if (busy <= 0) { y.to = 180; setTimeout(next, 450); } }
      const b = body.getBoundingClientRect(); if (b.top > innerHeight) return;
      it.update(t, dt, b.left + b.width / 2, b.top + b.height * 0.6); s.clear(); it.draw(s.ctx, d.bleed, d.bleed, t);
    });
  };
  return { say(text, { done: how = 0.38, hold = 4.4 } = {}) { if (!it) build(); if (queue.length > 1) queue.shift(); queue.push({ text, done: how, hold }); if (busy <= 0) setTimeout(next, 60); else busy = Math.min(busy, 0.7); } };
})();
if (Toaster && window.news) { const plain = window.news; window.news = (text, ...rest) => (String(text).length <= 64 ? Toaster.say(String(text)) : plain(text, ...rest)); }

if (Kitchen.ok) Kit.part(".k-title", (e) => {
  if (e.closest("dialog")) return;
  e.dataset.letters ||= e.tagName === "H1" ? "pudding" : "flavour";
  e.letters = new Letters(e);
});

// Put a soft character in a canvas: Lunch.friend(canvas, "burger"). It looks at the pointer and can be poked.
const DISHES = { burger: (w) => Pantry.burger(w), pudding: (w) => Pantry.pudding(w), toast: (w) => Pantry.slice(w, w, 0.5), mochi: (w) => Pantry.ball(w, "#ffc3d2"), melon: (w) => Pantry.ball(w, "#a8e0a0"), cookie: (w) => Pantry.cookie(w, "necessary"), bird: (w) => Pantry.bird(w), cherry: (w) => Pantry.cherry(w), meatball: (w) => Pantry.meatball(w) };
const FACE = { burger: [0.5, 0.3, 0.42], pudding: [0.5, 0.62, 0.4], toast: [0.5, 0.52, 0.42], cookie: [0.5, 0.5, 0.42], bird: [0.66, 0.42, 0.26] };
window.Lunch = {
  dishes: Object.keys(DISHES), flavours: Object.keys(FLAVOURS), textures: Object.keys(TEXTURES),
  friend(canvas, what, { mood } = {}) {
    const box = sheet(canvas), eyes = [];
    let c;
    const cook = () => {
      const w = Math.min(box.w * 0.78, box.h * 0.8); if (w < 10 || !Kitchen.ok) return;
      const dish = typeof what === "function" ? what(w, { Kitchen, Pantry, shape, COL }) : DISHES[what](w), [fx, fy, k] = FACE[what] || [0.5, 0.52, 0.44];
      c = new Critter(dish, { fx, fy, fs: w * k, reach: Math.max(200, w) });
    };
    box.changed = cook; cook();
    const actor = Stage.add(canvas, { draw(t, dt) {
      if (!c) return;
      const b = box.at(), x = (box.w - c.dish.w) / 2, y = box.h - c.dish.h - box.h * 0.08;
      c.update(t, dt, b.left + box.w / 2, b.top + y + c.dish.h * c.fy);
      if (mood) c.show(mood, 1);
      box.clear(); c.draw(box.ctx, x, y, t);
    } });
    canvas.addEventListener("pointerdown", () => c && prod(c, 1));
    return { poke: () => c && prod(c, 1), feel: (m, s) => { mood = null; c?.show(m, s); }, change(next) { what = next; cook(); }, leave: () => Stage.drop(actor) };
  },
  // Lunch.set({ flavour: "melon", texture: "custard" }) recooks the buttons and the cloth.
  set({ flavour, texture }) {
    if (flavour) { Look.flavour = flavour; root.dataset.flavour = flavour; if (Kitchen.ok) weave(FLAVOURS[flavour][1]); }
    if (texture) Look.texture = texture;
    root.style.setProperty("--btn-ink", Look.btn.ink);
    reskin.forEach((f) => f());
    all("[data-letters=texture], [data-letters=flavour]").forEach((h) => { if (h.letters?.all.length) h.letters.set(true); });
  },
  squeak: (on) => { Squeak.on = on; },
  // Every letter of a heading hops in turn: Lunch.bounce(heading). They also hop on arrival, under the pointer and when poked.
  bounce: (heading) => heading?.letters?.wave(0, 1),
  // Lunch.toast("Saved.", { done: 0.9 }) pops a slice out of the toaster. done is how brown it is. news() does this by itself.
  toast: (text, options) => Toaster?.say(text, options),
};
if (Kitchen.ok) { weave(FLAVOURS.strawberry[1]); Kit.after(() => { if (!edges.done) { edges.done = true; edges(); } }); }
Lunch.set({ flavour: root.dataset.flavour || "strawberry" });
})();
