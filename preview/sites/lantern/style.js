/* Gothic. An iron glasshouse at night behind the page and roses in front of it. Load after parts.js. */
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
  function buttonBase(part, shine, deep = 0.57) {
    const dark = shade(part, 0.24, 0.08), sunny = part.h > 42 && part.h < 168 && part.v > 35;
    let L = sunny ? (part.h < 80 ? 0.74 : 0.8) : deep, base, ratio;
    const text = sunny ? dark : WHITE;
    for (let i = 0; i < 40; i++) {
      base = shade(part, L, 0.21);
      ratio = contrast(text, over(WHITE, base, 0.16 * shine)); // the gloss lies over the label too
      if (ratio >= 4.6) break;
      L += sunny ? 0.01 : -0.01;
    }
    return { base, text, ratio, L };
  }

  const turn = (part, by) => ({ h: (part.h + by + 360) % 360, v: part.v });

  /* ---------- everything the stylesheet needs ---------- */
  function tokens(t) {
    const { glass, rose, velvet, metal } = t.parts, out = {};
    const put = (name, part, L, cap) => { out[`--${name}`] = css(shade(part, L, cap)); };
    put("metal-pale", metal, 0.93, 0.06); put("metal-light", metal, 0.84, 0.11); put("metal", metal, 0.66, 0.12); put("metal-dark", metal, 0.42, 0.09); put("metal-edge", metal, 0.2, 0.04);
    put("rose-light", rose, 0.76, 0.16); put("rose", rose, 0.54, 0.2); put("rose-dark", rose, 0.33, 0.14); put("rose-edge", rose, 0.19, 0.08);
    put("glass-light", glass, 0.82, 0.13); put("glass", glass, 0.6, 0.18); put("glass-dark", glass, 0.36, 0.14);
    // darkness and sheerness move inside limits that keep the lettering clear
    const L = 0.27 - 0.12 * t.dark, panel = shade(velvet, L, 0.085), alpha = 1 - 0.16 * t.sheer;
    const soft = shade(metal, 0.84, 0.05);
    out["--ground"] = css(shade(velvet, 0.11, 0.05));
    out["--panel"] = css(panel, alpha);
    out["--panel-solid"] = css(panel);
    out["--panel-low"] = css(shade(velvet, L - 0.06, 0.07));
    out["--panel-high"] = css(shade(velvet, L + 0.07, 0.11));
    out["--fold"] = css(shade(velvet, 0.5, 0.17));
    out["--fold-low"] = css(shade(velvet, 0.34, 0.14));
    out["--weave"] = css(shade(velvet, L + 0.12, 0.13), 0.38);
    out["--ink"] = css(shade(metal, 0.95, 0.025));
    out["--soft"] = css(soft);
    out["--head"] = css(shade(metal, 0.89, 0.09));
    const b = buttonBase(rose, 0, 0.42);
    out["--btn"] = css(b.base);
    out["--btn-light"] = css(shade(rose, Math.min(b.L + 0.1, 0.93), 0.2));
    out["--btn-dark"] = css(shade(rose, b.L - 0.12, 0.16));
    out["--btn-text"] = css(b.text);
    const paper = shade({ h: metal.h, v: metal.v * 0.7 }, 0.91, 0.045), quill = shade(velvet, 0.25, 0.07);
    out["--paper"] = css(paper);
    out["--paper-low"] = css(shade({ h: metal.h, v: metal.v * 0.7 }, 0.8, 0.06));
    out["--quill"] = css(quill);
    const behind = shade(glass, 0.72, 0.15); // brightest thing likely behind a panel
    return { css: out, report: { button: contrast(b.text, b.base), panel: contrast(soft, over(panel, behind, alpha)), paper: contrast(quill, paper) } };
  }

  /* ---------- everything the scene and the roses need, as linear light ---------- */
  function scene(t) {
    const { glass, rose, velvet, metal } = t.parts;
    const hours = {
      dusk: { sky: [1.5, 1.05, 0.8], power: 1.15, slope: 0.52, storm: 0 },
      midnight: { sky: [0.95, 1.0, 1.15], power: 1.0, slope: 0.66, storm: 0 },
      storm: { sky: [0.8, 0.9, 1.05], power: 0.5, slope: 0.66, storm: 1 },
      dawn: { sky: [1.6, 1.45, 1.3], power: 1.7, slope: 0.42, storm: 0 },
    };
    return {
      ...hours[t.hour],
      gA: shade(glass, 0.58, 0.21), gB: shade(turn(glass, 34), 0.68, 0.18), gC: shade(turn(glass, -34), 0.47, 0.19), gR: shade(rose, 0.56, 0.22), gM: shade(metal, 0.86, 0.13),
      stone: shade({ h: velvet.h, v: velvet.v * 0.6 }, 0.6, 0.045), rug: shade(velvet, 0.4, 0.15), brass: shade(metal, 0.7, 0.13),
      petal: shade(rose, 0.46, 0.2), petalLight: shade(rose, 0.66, 0.2), petalDark: shade(rose, 0.22, 0.1),
      leaf: shade({ h: 148, v: 25 + velvet.v * 0.4 }, 0.36, 0.09), leafLight: shade({ h: 135, v: 25 + velvet.v * 0.4 }, 0.6, 0.1),
    };
  }

  return { shade, css, contrast, tokens, scene, turn };
})();

/* The night glasshouse: sky, moon and mist painted once, then ironwork, briars and ferns in front, with fireflies.
   Every layer moves by its own amount when you walk, so the house has depth. */
const Night = (() => {
  const here = document.currentScript?.src || "", art = (f) => new URL("night/" + f, here || location.href).href;
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches, small = matchMedia("(max-aspect-ratio: 1/1)");
  const box = Object.assign(document.createElement("div"), { className: "night" });
  box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<canvas data-depth=".25"></canvas><div class="moon" data-depth=".4"><canvas width="400" height="400"></canvas></div><div class="mist"></div><img class="briar b2" data-depth="1.25" alt=""><img class="iron" data-depth=".8" alt=""><div class="shade"></div><img class="briar b1" data-depth="1.5" alt=""><img class="briar b3" data-depth="1.6" alt=""><img class="ferns" data-depth="1.9" alt=""><div class="bolt"></div><canvas class="sparks"></canvas><div class="lamp"></div>';
  document.body.prepend(box);
  box.querySelector(".iron").src = art("arch.webp"); box.querySelector(".ferns").src = art("pot.webp"); box.querySelectorAll(".briar").forEach((i) => { i.src = art("vine.webp"); });
  const [sky, luna, sparks] = box.querySelectorAll("canvas"), layers = [...box.querySelectorAll("[data-depth]")].map((e) => [e, +e.dataset.depth]), lamp = box.querySelector(".lamp"), bolt = box.querySelector(".bolt");
  const want = { mist: 0.5, candle: 0.8, cam: [0, 0, 1] }, now = structuredClone(want);
  const rnd = ((a) => () => { a = (a * 16807) % 2147483647; return a / 2147483647; })(7);
  const api = { ok: true, want, flash: 0, start() {}, paint() {}, swell(v) { swell = Math.max(swell, v); } };
  let swell = 0, storm = false, strike = 5, W = 1, H = 1, seen = "";
  // the moon, once
  (() => { const c = luna.getContext("2d"); c.fillStyle = "#fffae0"; c.fillRect(0, 0, 400, 400); for (let i = 0; i < 4500; i++) { const x = rnd() * 400, y = rnd() * 400; c.fillStyle = `rgba(65,99,128,${rnd() * (0.015 + 0.075 * (Math.sin(x / 31) + Math.cos(y / 35) > 0))})`; c.beginPath(); c.arc(x, y, rnd() ** 5 * 29, 0, 7); c.fill(); } })();
  const stars = Array.from({ length: 1700 }, () => [rnd(), rnd(), rnd() ** 5 * 1.7 + 0.25, rnd() * 0.8]);
  const flies = Array.from({ length: 70 }, () => ({ x: rnd(), y: 0.12 + rnd() * 0.9, s: 0.9 + rnd() * 2.4, a: rnd() * 7, b: 0.3 + rnd() * 0.7 }));
  const resize = () => {
    W = innerWidth; H = innerHeight;
    const k = Math.min(devicePixelRatio || 1, 2);
    sky.width = W * 1.2 * k; sky.height = H * 1.2 * k; sparks.width = W * k; sparks.height = H * k;
    const c = sky.getContext("2d"); c.scale(k, k);
    for (const [x, y, r, o] of stars) { c.fillStyle = `rgba(220,243,255,${o})`; c.beginPath(); c.arc(x * W * 1.2, y * H * 1.2, r, 0, 7); c.fill(); }
    sparks.getContext("2d").scale(k, k); seen = "";
  };
  api.paint = (c) => { storm = c.storm > 0.6; };
  const glow = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const p = c.getContext("2d"), g = p.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "#fffcd0"); g.addColorStop(0.1, "#ffd873"); g.addColorStop(0.28, "#ff9e1966"); g.addColorStop(1, "#ff8a0000"); p.fillStyle = g; p.fillRect(0, 0, 64, 64); return c; })();
  let last = 0, t = 0;
  function frame(ts) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    const ease = STILL ? 1 : 1 - Math.exp(-dt * 3.2);
    if (!STILL) t += dt;
    now.cam = now.cam.map((v, i) => v + (want.cam[i] - v) * ease); now.candle += (want.candle - now.candle) * ease; now.mist += (want.mist - now.mist) * ease;
    swell *= Math.exp(-dt * 1.6);
    strike -= dt;
    if (storm && strike < 0 && !STILL) { api.flash = 0.6; strike = 7 + Math.random() * 9; }
    api.flash *= Math.exp(-dt * 2.2);
    bolt.style.opacity = (api.flash * 0.55).toFixed(3);
    box.style.setProperty("--lit", (now.candle * (1 + swell * 0.6)).toFixed(3)); box.style.setProperty("--fog", now.mist.toFixed(3));
    const key = now.cam.map((v) => v.toFixed(4)).join();
    if (key !== seen) { seen = key; const [x, y, z] = now.cam; for (const [e, d] of layers) { const s = 1 + (z - 1) * d; e.style.transform = `translate3d(${(-x * d * W * 0.12).toFixed(1)}px, ${(y * d * H * 0.16).toFixed(1)}px, 0) scale(${s.toFixed(4)})`; } }
    const c = sparks.getContext("2d"), n = Math.round(flies.length * Math.min(1, now.candle) * (W < 700 ? 0.5 : 1));
    c.clearRect(0, 0, W, H); c.globalCompositeOperation = "lighter";
    for (let i = 0; i < n; i++) { const f = flies[i], x = f.x * W + Math.sin(t * f.b + f.a) * 22 - now.cam[0] * W * 0.2, y = f.y * H + Math.cos(t * f.b * 0.8 + f.a * 2) * 16, r = f.s * 7; c.globalAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * (0.7 + f.b) + f.a * 3)); c.drawImage(glow, ((x % W) + W) % W - r, y - r, r * 2, r * 2); }
    c.globalAlpha = 1;
  }
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", (e) => { lamp.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`; lamp.style.opacity = 1; }, { passive: true });
  api.start = () => { now.cam = [...want.cam]; now.candle = want.candle; resize(); addEventListener("resize", resize); requestAnimationFrame((ts) => { last = ts; frame(ts); }); };
  return api;
})();
/* Roses, leaves and loose petals, in front of the page. A rose is one spiral surface cut into 30 petals.
   Put <i class="bloom"> anywhere and a rose grows there, as big as the element. */
const Roses = (() => {
  const canvas = document.createElement("canvas"), layer = Object.assign(document.createElement("div"), { className: "rose-layer" });
  layer.setAttribute("aria-hidden", "true"); layer.append(canvas); document.body.append(layer);
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true });
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches, PETALS = 30;
  const want = { fall: 0.4 };
  let colours = null, target = null;
  const pulls = new Float32Array(PETALS), going = new Set();
  const api = { ok: !!gl, want, paint(c) { target = c; colours ||= structuredClone(c); }, start() {}, pull() { return 0; }, regrow() {}, burst() {}, find() {}, left: PETALS };
  if (!gl) return api;

  const head = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uView; uniform vec4 uAt; uniform vec3 uRot; uniform float uOpen, uT, uLayer;
mat3 turn(vec3 r){ vec3 c = cos(r), s = sin(r); return mat3(c.z, s.z, 0, -s.z, c.z, 0, 0, 0, 1) * mat3(1, 0, 0, 0, c.x, s.x, 0, -s.x, c.x) * mat3(c.y, 0, -s.y, 0, 1, 0, s.y, 0, c.y); }
vec4 place(vec3 p){ vec2 q = uAt.xy + vec2(p.x, -p.y) * uAt.z; return vec4(q.x / uView.x * 2. - 1., 1. - q.y / uView.y * 2., uLayer - p.z * .02, 1.); }
`;
  const roseVert = `${head} layout(location=0) in vec3 a; uniform float uPull[${PETALS}]; out vec3 n; out vec3 k; out vec3 w;
vec3 rose(float x, float s, float i){
  float th = (i + s) * 1.7453293, phi = 1.5707963 * exp(-th / 25.132741) * uOpen, m = 1. - 2. * s, e = 1.25 * m * m - .25, X = 1. - .5 * e * e;
  float y = 1.95653 * x * x * pow(1.27689 * x - 1., 2.) * sin(phi), r = X * (x * sin(phi) + y * cos(phi));
  float curl = .05 * sin(s * 9. + i * 2.) * x * x * (1. - i / 40.);
  return vec3(r * sin(th), r * cos(th), X * (x * cos(phi) - y * sin(phi)) + curl);
}
void main(){
  float x = a.x, s = a.y, i = a.z; vec3 p = rose(x, s, i), u = rose(x + .01, s, i) - p, v = rose(x, s + .01, i) - p; vec3 N = normalize(cross(u, v));
  mat3 M = turn(uRot); p.z -= .35; p = M * p; N = M * N;
  float g = uPull[int(i) + 3];
  if (g > 0.){ float th = (i + .5) * 1.7453293; vec3 o = M * vec3(sin(th), cos(th), 0); mat3 T = turn(vec3(g * 3.1 + i, g * 2.3, g * 2.7 * sin(i))); vec3 c = M * rose(.55, .5, i); vec3 q = T * (p - c); p = c + mix(p - c, q, min(g * 3., 1.)) + o * g * .7 + vec3(.5 * sin(g * 4. + i) * g, -g * g * 3.4, .6 * g); N = normalize(mix(N, T * N, min(g * 3., 1.))); }
  gl_Position = place(p); n = N; k = a; w = p;
}`;
  const light = `
uniform vec3 petal, petalLight, petalDark, leaf, leafLight, gA, sky; uniform float uCandle, uDim;
vec3 encode(vec3 c){ float t = max(c.r, max(c.g, c.b)); if (t > .6) c *= (.6 + .4 * (1. - exp(-(t - .6) / .4))) / t; return pow(max(c, 0.), vec3(1. / 2.2)); }
vec3 velvet(vec3 dark, vec3 mid, vec3 pale, vec3 n, float ao, float edge){
  if (n.z < 0.) n = -n; vec3 K = normalize(vec3(-.45, .65, .62)), B = normalize(vec3(.8, .15, .35));
  float k = max(dot(n, K) * .7 + .3, 0.), b = max(dot(n, B), 0.), rim = pow(1. - n.z, 2.6), hi = pow(max(dot(n, normalize(K + vec3(0, 0, 1))), 0.), 22.);
  vec3 c = mix(dark, mid, smoothstep(.1, .75, k * ao)); c = mix(c, pale, clamp(smoothstep(.72, 1.25, k * ao) * .6 + edge, 0., 1.));
  c *= .22 + 1.05 * ao * (.35 + .75 * k); c += mix(mid, pale, .5) * rim * ao * .5 + pale * hi * .13 * ao;
  c += (mid + .08) * vec3(1., .55, .25) * b * uCandle * .75 * ao + (gA * .5 + mid * .25) * sky * rim * .28; return c * uDim;
}`;
  const roseFrag = `${head}${light} in vec3 n; in vec3 k; in vec3 w; out vec4 o;
void main(){
  float x = k.x, deep = smoothstep(-3., 24., k.z), ao = mix(.1, 1., smoothstep(.2, .98, x)) * mix(1., .74, deep); ao *= mix(.75, 1., smoothstep(-.35, .35, w.z));
  float edge = smoothstep(.93, 1., x) * .22;
  o = vec4(encode(velvet(petalDark, petal, petalLight, normalize(n), ao, edge)), 1.);
}`;
  // kind 0 leaf, 1 loose petal, 2 thorny stem, 3 soft shadow
  const partVert = `${head} layout(location=0) in vec2 a; uniform int uKind; out vec3 n; out vec2 k;
vec3 shape(vec2 q){
  float u = q.x, v = q.y * 2. - 1.;
  if (uKind == 0){ float w = .33 * sin(3.14159 * pow(u, .72)) * (1. - .2 * u); return vec3(v * w + .06 * sin(u * 3.), .45 + u * 1.12, -.5 + abs(v) * w * .55 - .5 * u * u + .03 * sin(u * 26.) * abs(v)); }
  if (uKind == 1){ float w = .62 * pow(sin(3.14159 * pow(u * .9 + .04, .62)), .8); return vec3(v * w, u * 1.2 - .6, .38 * v * v * w + .35 * u * u - .1 + .05 * sin(v * 5.) * u); }
  float t = u * 3.6, g = q.y * 6.2831853, r = .055 - .008 * u; for (int i = 0; i < 7; i++){ float f = float(i), at = .4 + f * .46; r += .2 * pow(max(1. - abs(t - at - r * .3) * 13., 0.), 1.5) * pow(max(cos(g - (mod(f, 2.) < .5 ? .2 : 3.3)), 0.), 10.); }
  return vec3(.16 * sin(t * 1.1) + r * cos(g), -.15 - t, -.55 + r * sin(g));
}
void main(){
  k = a; if (uKind == 3){ vec2 q = a * 2. - 1.; k = q; gl_Position = place(vec3(q * 1.5 + vec2(.05, -.14), -20.)); n = vec3(0, 0, 1); return; }
  vec3 p = shape(a), u = shape(a + vec2(.01, 0)) - p, v = shape(a + vec2(0, .01)) - p; mat3 M = turn(uRot); n = M * normalize(cross(v, u) + 1e-6); gl_Position = place(M * p);
}`;
  const partFrag = `${head}${light} uniform int uKind; uniform float uFade; in vec3 n; in vec2 k; out vec4 o;
void main(){
  if (uKind == 3){ float a = smoothstep(1., .25, length(k)) * .62; o = vec4(0, 0, 0, a); return; }
  float v = abs(k.y * 2. - 1.), u = k.x; vec3 c;
  if (uKind == 0){ if (v > .9 + .1 * abs(fract(u * 15.) * 2. - 1.) * step(.04, u)) discard;
    float side = abs(fract((u - v * .22) * 9.) - .5), vein = smoothstep(.05, .0, v) + .55 * smoothstep(.09, .02, side) * step(.04, v); c = velvet(leaf * .3, leaf, leafLight, normalize(n), .45 + .55 * smoothstep(.0, .5, u), vein * .35); }
  else if (uKind == 1) c = velvet(petalDark, petal, petalLight, normalize(n), .5 + .5 * u, smoothstep(.9, 1., u) * .3);
  else c = velvet(leaf * .3, leaf * 1.1, leafLight, normalize(n), .8, 0.);
  o = vec4(encode(c), 1.) * uFade;
}`;

  const program = (v, f) => {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); api.ok = false; }
    const at = {};
    return { p, u: (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) };
  };
  const R = program(roseVert, roseFrag), Q = program(partVert, partFrag);
  if (!api.ok) return api;
  const mesh = (points, size, nx, ny, copies = 1) => {
    const vao = gl.createVertexArray(), tri = [];
    for (let c = 0; c < copies; c++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const a = c * (nx + 1) * (ny + 1) + y * (nx + 1) + x, b = a + nx + 1; tri.push(a, a + 1, b, b, a + 1, b + 1); }
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(tri), gl.STATIC_DRAW);
    return { vao, n: tri.length };
  };
  const NX = 14, NS = 22, pts = [];
  for (let k = -3; k < PETALS - 3; k++) for (let s = 0; s <= NS; s++) for (let x = 0; x <= NX; x++) pts.push(x / NX, s / NS, k);
  const rose = mesh(pts, 3, NX, NS, PETALS);
  const sheet = (nx, ny) => { const a = []; for (let y = 0; y <= ny; y++) for (let x = 0; x <= nx; x++) a.push(x / nx, y / ny); return mesh(a, 2, nx, ny); };
  const leafMesh = sheet(26, 10), stemMesh = sheet(320, 16);

  let W = 1, H = 1, over = 0, scale = 1;
  const resize = () => {
    W = document.documentElement.clientWidth;
    over = Math.round(innerHeight * 0.12);
    H = innerHeight + over * 2;
    scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(6e6 / (W * H)));
    canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
    canvas.style.width = `${W}px`; canvas.style.height = `${H}px`;
  };

  const rnd = (seed) => { const v = Math.sin(seed * 127.1) * 43758.5453; return v - Math.floor(v); };
  const loose = [];
  const drop = (x, y, s, extra) => loose.push({ x, y, s: s ?? 9 + Math.random() * 13, a: Math.random() * 6, b: Math.random() * 6, sp: 0.6 + Math.random() * 0.8, vx: 0, extra });
  api.burst = (n, x, y) => { if (STILL) return; for (let i = 0; i < n && loose.length < 60; i++) { drop(x + (Math.random() - 0.5) * 160, y + (Math.random() - 0.5) * 60, 10 + Math.random() * 14, true); loose.at(-1).vx = (Math.random() - 0.5) * 260; loose.at(-1).vy = -160 * Math.random(); } };
  api.pull = () => { // outermost petals go first
    const i = pulls.findIndex((v, k) => v === 0 && !going.has(k));
    if (i < 0) return 0;
    going.add(i);
    if (STILL) pulls[i] = 9;
    api.left = PETALS - going.size;
    return api.left + 1;
  };
  api.regrow = () => { going.clear(); pulls.fill(0); grown = STILL ? 1 : 0; api.left = PETALS; };

  let last = 0, t = 0, grown = 1, blooms = [], pages = [];
  function frame(ts) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    const ease = STILL ? 1 : 1 - Math.exp(-dt * 5);
    for (const k in target) if (Array.isArray(target[k])) colours[k] = colours[k].map((v, i) => v + (target[k][i] - v) * ease);
    if (!STILL) t += dt;
    grown += (1 - grown) * (STILL ? 1 : 1 - Math.exp(-dt * 1.4));
    going.forEach((i) => { if (pulls[i] < 9) pulls[i] += dt * (0.5 + pulls[i] * 1.3) + 0.0001; });

    const top = Math.max(0, Math.min(scrollY - over, document.documentElement.scrollHeight - H));
    canvas.style.transform = `translateY(${top}px)`;
    const o = canvas.getBoundingClientRect(), eye = -o.top;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const candle = Night.want.candle, dim = 0.55 + 0.5 * candle + Night.flash * 0.3;
    for (const { p, u } of [R, Q]) {
      gl.useProgram(p);
      gl.uniform2f(u("uView"), W, H); gl.uniform1f(u("uT"), t); gl.uniform1f(u("uCandle"), candle * (0.9 + 0.1 * Math.sin(t * 6))); gl.uniform1f(u("uDim"), dim);
      for (const k of ["petal", "petalLight", "petalDark", "leaf", "leafLight", "gA", "sky"]) gl.uniform3fv(u(k), colours[k]);
    }
    const part = (kind, m, x, y, s, rot, layer, fade = 1) => {
      const { u } = Q;
      gl.uniform1i(u("uKind"), kind); gl.uniform4f(u("uAt"), x, y, s, 0); gl.uniform3fv(u("uRot"), rot); gl.uniform1f(u("uLayer"), layer); gl.uniform1f(u("uFade"), fade);
      gl.bindVertexArray(m.vao);
      gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
    };
    const seen = [];
    blooms.forEach((el, i) => {
      const b = el.getBoundingClientRect(), s = b.width / 2, y = b.top + s - o.top;
      if (!s || y < -s * 5 || y > H + s * 2) return;
      const main = el.matches("[data-great]"), seed = i * 3.7 + 1, sway = STILL ? 0 : Math.sin(t * 0.7 + i) * 0.03;
      seen.push({ x: b.left + s, y, s, main, seed, layer: 0.6 - (i % 20) * 0.045, rot: main ? [-0.42 + sway, 0.12 + sway, 0.3] : [(rnd(seed) - 0.5) * 0.9 + sway, (rnd(seed + 1) - 0.5) * 0.9 + sway, rnd(seed + 2) * 6.28], open: main ? 0.35 + 0.65 * grown : 0.72 + 0.3 * rnd(seed + 3), leaves: el.dataset.leaves ?? 4 });
    });
    gl.useProgram(Q.p);
    gl.depthMask(false);
    seen.forEach((r) => { if (!r.main) part(3, leafMesh, r.x, r.y, r.s, [0, 0, 0], r.layer + 0.4); });
    gl.depthMask(true);
    seen.forEach((r) => {
      if (r.main) { part(2, stemMesh, r.x, r.y, r.s, [0, 0, 0], r.layer); part(0, leafMesh, r.x + r.s * 0.12, r.y + r.s * 1.75, r.s * 0.8, [0.3, 0.2, -1.1], r.layer); part(0, leafMesh, r.x + r.s * 0.06, r.y + r.s * 2.4, r.s * 0.75, [0.3, -0.2, 1.2], r.layer); }
      const n = r.main ? 5 : +r.leaves;
      for (let j = 0; j < n; j++) part(0, leafMesh, r.x, r.y, r.s * (r.main ? 0.62 : 0.8 + 0.25 * rnd(r.seed + j)), [0.15 + 0.35 * rnd(r.seed + j * 2), (rnd(r.seed + j * 3) - 0.5) * 0.7, (j / n) * 6.28 + rnd(r.seed + 9) * 6 + rnd(r.seed + j) * 0.5], r.layer);
    });
    gl.useProgram(R.p);
    gl.bindVertexArray(rose.vao);
    seen.forEach((r) => {
      const { u } = R;
      gl.uniform4f(u("uAt"), r.x, r.y, r.s * (r.main ? 0.5 + 0.5 * grown : 1), 0); gl.uniform3fv(u("uRot"), r.rot); gl.uniform1f(u("uOpen"), r.open); gl.uniform1f(u("uLayer"), r.layer);
      gl.uniform1fv(u("uPull"), r.main ? pulls : new Float32Array(PETALS));
      gl.drawElements(gl.TRIANGLES, rose.n, gl.UNSIGNED_INT, 0);
    });

    // loose petals fall through the visible part of the page
    if (!STILL) {
      const count = Math.round(want.fall * (W < 700 ? 14 : 26));
      while (loose.filter((p) => !p.extra).length < count) drop(Math.random() * W, t < 2 ? Math.random() * innerHeight : -30 - Math.random() * innerHeight * 0.6);
      gl.useProgram(Q.p);
      // petals fade as they pass in front of anything you might be reading
      const boxes = pages.map((el) => el.getBoundingClientRect()).filter((b) => b.bottom > 0 && b.top < innerHeight);
      for (let i = loose.length - 1; i >= 0; i--) {
        const p = loose[i];
        p.a += dt * 1.3 * p.sp; p.b += dt * 0.9 * p.sp; p.vx *= Math.exp(-dt * 1.6); p.vy = (p.vy || 0) * Math.exp(-dt * 2);
        p.x += dt * (Math.sin(p.a * 1.2) * 34 + 9 + p.vx); p.y += dt * (34 + 26 * Math.sin(p.b) ** 2 + p.vy) * p.sp;
        if (p.y > innerHeight + 40) { if (p.extra || i >= count + 6 || count === 0) { loose.splice(i, 1); continue; } p.y = -40; p.x = Math.random() * W; }
        part(1, leafMesh, p.x, p.y + eye, p.s, [p.a, p.b, p.a * 0.6], -0.7 + i * 0.003, boxes.reduce((f, b) => Math.min(f, Math.max(0, Math.max(b.left - p.x, p.x - b.right, b.top - p.y, p.y - b.bottom) / 40)), 1));
      }
    }
  }
  api.find = () => { blooms = [...document.querySelectorAll(".bloom")]; pages = [...document.querySelectorAll(".k-card, .k-folded, .letter, .k-lead, .k-text, .k-field, .k-choice, .k-slider, dialog")]; };
  api.start = () => { api.find(); resize(); addEventListener("resize", resize); requestAnimationFrame((ts) => { last = ts; frame(ts); }); };
  return api;
})();
/* A small pipe organ in a large room. No audio files: the echo is made here too. */
const Organ = (() => {
  let ctx, dry, wet, level = 0.6, out;
  const wake = () => {
    if (ctx) return ctx.resume();
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = level;
    const squash = ctx.createDynamicsCompressor(), room = ctx.createConvolver(), n = Math.floor(ctx.sampleRate * 4), ir = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let low = 0; for (let i = 0; i < n; i++) { const k = i / n; low += (Math.random() * 2 - 1 - low) * (0.55 - 0.45 * k); d[i] = low * (1 - k) ** 3.2; } }
    room.buffer = ir;
    dry = ctx.createGain(); dry.gain.value = 0.55;
    wet = ctx.createGain(); wet.gain.value = 0.5;
    dry.connect(squash); wet.connect(room).connect(squash);
    squash.connect(out).connect(ctx.destination);
  };
  // stopped pipe, octave, twelfth, fifteenth
  const RANKS = [[1, 0.2], [2, 0.09], [3, 0.045], [4, 0.035], [0.5, 0.07]];
  function note(midi, length = 0.9, delay = 0) {
    wake();
    const f = 440 * 2 ** ((midi - 69) / 12), at = ctx.currentTime + delay + 0.01, g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.75, at + 0.05);
    g.gain.setValueAtTime(0.75, at + length);
    g.gain.linearRampToValueAtTime(0, at + length + 0.16);
    g.connect(dry); g.connect(wet);
    for (const [k, v] of RANKS) { const o = ctx.createOscillator(), h = ctx.createGain(); o.frequency.value = f * k * (1 + (Math.random() - 0.5) * 0.0016); h.gain.value = v; o.connect(h).connect(g); o.start(at); o.stop(at + length + 0.2); }
  }
  return { note, wake, volume(v) { level = v; out?.gain.setTargetAtTime(v, ctx.currentTime, 0.03); } };
})();

/* ---------- the kit's parts ---------- */
(() => {
  const root = document.documentElement, STILL = Kit.still, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const all = (q) => [...document.querySelectorAll(q)];
  const KEYS = ["glass", "rose", "velvet", "metal"];
  // hue and strength for each of the four
  const PRESETS = {
    Midnight: [235, 90, 18, 95, 256, 80, 76, 90], Vespers: [264, 100, 16, 95, 330, 75, 82, 85], Claret: [18, 95, 12, 100, 14, 90, 74, 85], Absinthe: [150, 90, 352, 85, 168, 75, 98, 80], Nightshade: [304, 95, 322, 95, 298, 85, 290, 16], Verdigris: [190, 90, 32, 90, 208, 75, 48, 80],
    Rosewater: [352, 75, 0, 70, 344, 65, 44, 65], Ember: [48, 100, 34, 100, 30, 70, 68, 90], Frost: [240, 70, 262, 45, 256, 60, 240, 10], Moth: [78, 55, 48, 50, 62, 40, 80, 50], Widow: [280, 14, 18, 100, 290, 12, 270, 6],
  };
  // where you stand: across (-1 left, 1 right), up (1 high, -1 low), and how close
  const VIEWS = { door: [0, 0, 1], left: [-0.7, 0.05, 1.08], right: [0.7, 0.05, 1.08], middle: [0, 0.1, 1.14], high: [0.15, 0.9, 1.12], near: [0.35, 0.2, 1.4], aisle: [-0.9, -0.1, 1.24], candles: [0.9, -0.3, 1.22], under: [-0.1, -0.7, 1.3] };
  const unpack = (a) => Object.fromEntries(KEYS.map((k, i) => [k, { h: a[i * 2], v: a[i * 2 + 1] }]));
  const theme = { parts: unpack(PRESETS.Midnight), hour: "midnight", dark: 0.6, sheer: 0.35 };
  const paint = () => {
    const { css } = Colour.tokens(theme), scene = Colour.scene(theme);
    for (const k in css) root.style.setProperty(k, css[k]);
    // the sky keeps the velvet's hue, so a new mix is a new night
    const v = theme.parts.velvet, sky = (L, c) => Colour.css(Colour.shade(v, L, c)), h = theme.hour;
    const [a, b, c, d] = { midnight: [0.48, 0.32, 0.2, 0.12], dusk: [0.36, 0.3, 0.22, 0.13], storm: [0.32, 0.23, 0.15, 0.1], dawn: [0.6, 0.46, 0.31, 0.18] }[h] || [0.48, 0.32, 0.2, 0.12];
    root.style.setProperty("--sky-1", sky(a, 0.1)); root.style.setProperty("--sky-2", sky(b, 0.09)); root.style.setProperty("--sky-3", sky(c, 0.07)); root.style.setProperty("--sky-4", sky(d, 0.05));
    root.style.setProperty("--horizon", { dusk: "#ff7a3a66", dawn: "#ffc9a066" }[h] || "transparent");
    root.dataset.hour = h;
    Night.paint(scene); Roses.paint(scene);
  };

  document.body.insertAdjacentHTML("afterbegin", '<svg style="position:absolute;width:0;height:0" aria-hidden="true" focusable="false"><g id="gilt-lines"><path d="M4 100V4h96M12 100V12h88M12 96C12 48 48 12 96 12"/><path d="M27 18a6.5 6.5 0 0 1 6.5 9 6.5 6.5 0 0 1-6.5 6.5 6.5 6.5 0 0 1-9-6.5A6.5 6.5 0 0 1 27 18z"/><path d="M58 13c0 4 2 6 5 6M13 58c4 0 6 2 6 5"/></g><symbol id="gilt" viewBox="0 0 100 100"><use href="#gilt-lines" fill="none" stroke="var(--metal-edge)" stroke-width="6.5"/><use href="#gilt-lines" fill="none" stroke="var(--metal)" stroke-width="3.6"/><use href="#gilt-lines" fill="none" stroke="var(--metal-pale)" stroke-width="1" transform="translate(-.8 -.8)"/><circle cx="26" cy="26" r="3.4" fill="var(--rose)" stroke="var(--metal-edge)"/></symbol></svg>');
  Kit.part(".k-card, .k-folded", (e) => { e.classList.add("velvet"); if (e.matches(".k-card")) e.insertAdjacentHTML("beforeend", '<svg class="corner" aria-hidden="true"><use href="#gilt"/></svg>'.repeat(4)); });
  Kit.part(".k-menu :is(a, button)", (e) => {
    const n = [...e.parentElement.children].indexOf(e), b = document.createElement("b"), f = document.createElement("i");
    b.setAttribute("aria-hidden", "true"); b.style.setProperty("--h", 18 + ((n * 7) % 11) + "px"); f.className = "flame"; f.style.animationDelay = -n * 0.37 + "s"; b.append(f); e.prepend(b);
  });
  const SCALE = [50, 52, 53, 55, 57, 58, 60, 62, 64, 65, 67, 69, 70, 72, 74];
  Kit.part(".k-pipes", (box) => {
    const n = clamp(+box.dataset.pipes || 11, 5, 15), mid = (n - 1) / 2;
    for (let i = 0; i < n; i++) {
      const b = Object.assign(document.createElement("button"), { type: "button" });
      b.setAttribute("aria-label", "Pipe " + (i + 1)); b.style.setProperty("--h", 96 - (i % 2 ? 7 : 0) - Math.abs(Math.abs(i - mid) - mid / 2) * -4 - (mid / 2) * 4 + "%");
      b.onclick = () => { Gothic.note(SCALE[i]); b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 700); };
      box.append(b);
    }
  });

  // Stand where the section in view says. Between sections you walk.
  const place = (v) => {
    const n = Array.isArray(v) ? v : String(v).split(/[ ,]+/).map(Number);
    return VIEWS[v] || (n.length === 3 && n.every(Number.isFinite) ? [clamp(n[0], -1, 1), clamp(n[1], -1, 1), clamp(n[2], 1, 1.5)] : VIEWS.middle);
  };
  let forced = null;
  const follow = () => {
    if (forced) { Night.want.cam = forced; return; }
    const stops = all("[data-view]").filter((s) => s.getClientRects().length);
    if (!stops.length) return;
    const y = innerHeight * 0.5, tops = stops.map((s) => s.getBoundingClientRect().top), cam = (s) => place(s.dataset.view);
    let i = tops.length - 1;
    while (i > 0 && tops[i] > y) i--;
    const end = tops[i + 1] ?? stops[i].getBoundingClientRect().bottom, t = tops[i + 1] === undefined ? 0 : clamp(((y - tops[i]) / (end - tops[i]) - 0.62) / 0.38), e = t * t * (3 - 2 * t), a = cam(stops[i]), b = cam(stops[Math.min(i + 1, stops.length - 1)]);
    Night.want.cam = a.map((v, k) => v + (b[k] - v) * e);
  };
  addEventListener("scroll", follow, { passive: true }); addEventListener("resize", follow); addEventListener("hashchange", () => requestAnimationFrame(follow));

  window.Gothic = {
    mixes: Object.keys(PRESETS), views: Object.keys(VIEWS), petals: 30,
    // Gothic.set({ mix: "Claret", hour: "storm", candle: .8, mist: .5, fall: .4 }). parts: { rose: { h: 300, v: 90 } } changes one hue.
    set({ mix, parts, hour, candle, mist, fall, dark, sheer }) {
      if (PRESETS[mix]) theme.parts = unpack(PRESETS[mix]);
      if (parts) Object.assign(theme.parts, parts);
      if (hour) theme.hour = hour;
      if (dark !== undefined) theme.dark = clamp(dark);
      if (sheer !== undefined) theme.sheer = clamp(sheer);
      if (candle !== undefined) Night.want.candle = clamp(candle);
      if (mist !== undefined) Night.want.mist = clamp(mist);
      if (fall !== undefined) Roses.want.fall = clamp(fall);
      paint();
    },
    // Go somewhere, by name or as [across, up, closeness]. null goes back to following the sections.
    look(view) { forced = view ? place(view) : null; follow(); },
    swell: (v = 0.8) => Night.swell(v),
    note(midi, length = 0.7) { Organ.note(midi, length); Night.swell(0.7); },
    volume: (v) => Organ.volume(v),
    // The great rose: <i class="bloom" data-great></i>. pull() returns how many petals are left.
    pull() { const n = Roses.pull(); return n ? n - 1 : 0; }, regrow: () => Roses.regrow(), burst: (n, x, y) => Roses.burst(n, x, y),
  };
  const { mix, hour } = root.dataset;
  Gothic.set({ mix: PRESETS[mix] ? mix : "Midnight", hour: hour || "midnight" });
  let on = false;
  Kit.after(() => { follow(); if (on) Roses.find(); else { on = true; Night.start(); Roses.start(); } });
  new MutationObserver(() => { follow(); Roses.find(); }).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["hidden", "data-view", "open"] });
})();
