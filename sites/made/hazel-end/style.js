/* The kit's part names, handed to the glass cutter below. */
(() => {
  const cut = (e, name, sort = "") => { if (name) e.classList.add(name); if (!e.hasAttribute("data-sg")) e.setAttribute("data-sg", sort); };
  const wrap = (input, name) => {
    if (input.parentElement.hasAttribute("data-sg")) return;
    const span = document.createElement("span");
    input.replaceWith(span); span.append(input); cut(span, name);
  };
  Kit.part(".k-button, .k-home", (e) => cut(e, "sg-button"));
  Kit.part(".k-badge", (e) => cut(e, "sg-badge"));
  Kit.part(".k-card", (e) => cut(e, "sg-card"));
  Kit.part(".k-fold", (e) => cut(e, "sg-panel"));
  Kit.part(".k-menu", (e) => cut(e, "sg-nav"));
  Kit.part(".k-field :is(input, textarea, select)", (e) => wrap(e, "sg-field"));
  Kit.part(".k-slider input", (e) => wrap(e, "sg-slider"));
  Kit.part(".k-switch", (e) => { e.classList.add("sg-toggle"); wrap(e.querySelector("input")); });
  Kit.part(".k-check", (e) => { e.classList.add("sg-check"); wrap(e.querySelector("input")); });
  Kit.part(".k-choice > div", (e) => { cut(e, "sg-tabs", "lancets"); });
  Kit.part("h1.k-title", (e) => cut(e, "", "letters"));
  Kit.part(".k-window", (e) => cut(e, "", "quarries"));
  Kit.part(".k-picture:has(img)", (e) => cut(e, "", "picture"));
})();
/* stained-glass.js
   Turns any element into leaded glass. No dependencies, no build step.

     <link rel="stylesheet" href="stained-glass.css">
     <script src="stained-glass.js" defer></script>
     <div data-sg="quarries">Anything you like in here</div>

   data-sg names the cut (how the lead runs). Everything else is a CSS variable, so your
   stylesheet stays in charge: --sg-1 to --sg-6 are the colours, --sg-glass the kind of
   glass, --sg-came the metal. The full list is in README.md.

   One WebGL context draws every window on the page. A window is only redrawn when it's
   on screen and the light on it has changed. */
(() => {
  "use strict";
  const root = document.documentElement;
  const STILL = matchMedia("(prefers-reduced-motion: reduce)");
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;

  /* the kinds of glass, in the order the shader knows them */
  const GLASS = ["wavy", "antique", "cathedral", "hammered", "seedy", "ripple", "granite", "crackle", "opal", "drapery", "reeded", "chipped"];
  const OUTSIDE = GLASS.length;

  /* metal: colour, then how shiny, how tarnished, how lumpy */
  const CAMES = {
    lead: [0.026, 0.028, 0.032, 0.62, 0.6, 0.45],
    tin: [0.27, 0.285, 0.31, 0.9, 0.3, 0.25],
    copper: [0.27, 0.088, 0.036, 0.95, 0.55, 0.7],
    brass: [0.36, 0.205, 0.045, 1.0, 0.3, 0.12],
    iron: [0.014, 0.014, 0.016, 0.3, 0.3, 0.5],
    white: [0.72, 0.70, 0.66, 0.25, 0.1, 0.1],
  };
  const FRAMES = { none: 0, stone: 1, oak: 2, iron: 3 };
  const FRAME_COLOUR = { stone: "#b9ab92", oak: "#6e4526", iron: "#26262a" };

  /* ------------------------------------------------------------------ shaders */

  const FULL = `#version 300 es
in vec2 q; uniform vec2 uSize; out vec2 uv; out vec2 p;
void main(){ uv = q; p = vec2(q.x, 1. - q.y) * uSize; gl_Position = vec4(q * 2. - 1., 0., 1.); }`;

  /* Sheets of glass. Each layer tiles. Out: slope x, slope y, thickness, milkiness. */
  const SHEET = `#version 300 es
precision highp float; precision highp int;
in vec2 uv; out vec4 o; uniform int uLayer;
uint hh(uvec3 v){ v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; return v.x ^ v.y; }
vec2 h2(ivec2 c, int s){ uint a = hh(uvec3(uint(c.x), uint(c.y), uint(s))), b = hh(uvec3(uint(c.y) + 77u, uint(c.x) + 31u, uint(s) + 9u)); return vec2(a & 0xffffffu, b & 0xffffffu) / 16777215.; }
ivec2 wrap(ivec2 c, ivec2 n){ return ((c % n) + n) % n; }
float gn(vec2 p, vec2 per, int s){ // gradient noise that repeats
  ivec2 i = ivec2(floor(p)), n = ivec2(per); vec2 f = fract(p), u = f*f*f*(f*(f*6.-15.)+10.); float v[4];
  for (int k = 0; k < 4; k++){ ivec2 c = ivec2(k & 1, k >> 1); float a = h2(wrap(i + c, n), s).x * 6.2831853; v[k] = dot(vec2(cos(a), sin(a)), f - vec2(c)); }
  return mix(mix(v[0], v[1], u.x), mix(v[2], v[3], u.x), u.y) * 1.5; }
float fb(vec2 u, vec2 n, int s, int oct){ float a = .5, r = 0.; for (int k = 0; k < oct; k++){ r += a * gn(u * n, n, s + k); n *= 2.; a *= .5; } return r; }
vec4 cell(vec2 u, vec2 n, int s, float jit){ // nearest, second nearest, and a number for the cell
  vec2 p = u * n; ivec2 i = ivec2(floor(p)); float a = 9., b = 9.; vec2 id = vec2(0);
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){ ivec2 c = i + ivec2(x, y); vec2 r = h2(wrap(c, ivec2(n)), s); float d = length(vec2(c) + .5 + (r - .5) * jit - p); if (d < a){ b = a; a = d; id = r; } else if (d < b) b = d; }
  return vec4(a, b, id); }
float bubbles(vec2 u, vec2 n, int s, float share, vec2 stretch){
  vec2 p = u * n; ivec2 i = ivec2(floor(p)); float h = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){ ivec2 c = i + ivec2(x, y), w = wrap(c, ivec2(n)); vec2 r = h2(w, s), z = h2(w, s + 40); if (z.x > share) continue;
    float R = mix(.06, .22, z.y * z.y * z.y), d = length((vec2(c) + .3 + r * .4 - p) * stretch) / R; if (d < 1.) h = max(h, (1. - d * d) * R); }
  return h; }
float height(vec2 u){
  if (uLayer == 0) return .030 * gn(u * vec2(2, 5) + .35 * gn(u * vec2(2), vec2(2), 3), vec2(2, 5), 1) + .008 * gn(u * vec2(3, 13), vec2(3, 13), 2) + bubbles(u, vec2(7), 5, .12, vec2(1)) * .05;
  if (uLayer == 1){ float w = .3 * gn(u * 3., vec2(3), 7); return .016 * gn(u * vec2(4, 26) + w, vec2(4, 26), 8) + .026 * gn(u * vec2(3, 6), vec2(3, 6), 9) + bubbles(u, vec2(16, 26), 11, .26, vec2(.42, 1.)) * .034 + bubbles(u, vec2(31, 47), 12, .2, vec2(.5, 1.)) * .026; }
  if (uLayer == 2) return .034 * gn(u * 9., vec2(9), 12) + .014 * gn(u * 19., vec2(19), 13);
  if (uLayer == 3){ vec4 c = cell(u, vec2(17), 14, .75); float d = c.x * 1.25; return .034 * (1. - d * d); }
  if (uLayer == 4) return .018 * gn(u * 4., vec2(4), 15) + bubbles(u, vec2(13), 16, .55, vec2(1)) * .085 + bubbles(u, vec2(29), 17, .4, vec2(1)) * .055;
  if (uLayer == 5){ float w = .55 * gn(u * 3., vec2(3), 18) + .22 * gn(u * vec2(9, 5), vec2(9, 5), 19); return .0125 * sin(6.2831853 * (u.y * 15. + w * 1.6)); }
  if (uLayer == 6) return .017 * fb(u, vec2(38), 20, 3);
  if (uLayer == 7){ vec2 w = u + .012 * vec2(gn(u * 11., vec2(11), 21), gn(u * 11., vec2(11), 22)); vec4 c = cell(w, vec2(9), 23, 1.); return .020 * smoothstep(0., .16, c.y - c.x) + .010 * gn(u * 7., vec2(7), 24); }
  if (uLayer == 8) return .016 * gn(u * vec2(4, 8), vec2(4, 8), 25) + .006 * gn(u * 20., vec2(20), 26);
  if (uLayer == 9){ float w = gn(u * vec2(2, 3), vec2(2, 3), 27), k = gn(u * vec2(3, 8) + w * .9, vec2(3, 8), 28); return .075 * (1. - abs(k) * 1.7) + .02 * gn(u * vec2(7, 18) + w, vec2(7, 18), 29); }
  if (uLayer == 10){ float x = fract(u.x * 20.) * 2. - 1.; return .020 * sqrt(max(0., 1. - x * x * .93)); }
  if (uLayer == 11){ // flat facets, each leaning its own way
    vec2 q = u * 11.; ivec2 i = ivec2(floor(q)); float b = -9.;
    for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++){ ivec2 c = i + ivec2(x, y), w = wrap(c, ivec2(11)); vec2 r = h2(w, 30), t = h2(w, 31) - .5; vec2 d = q - vec2(c) - r; b = max(b, .55 - dot(d, d) * .32 + dot(d, t) * .9); }
    return .052 * floor(b * 60. + .5) / 60. * .15 + .044 * b; }
  return 0.; }
void main(){
  vec2 e = vec2(1. / 1024., 0.); vec2 s = vec2(height(uv + e.xy) - height(uv - e.xy), height(uv + e.yx) - height(uv - e.yx)) / (2. * e.x);
  float th = .5 + .75 * gn(uv * 2., vec2(2), 50) + .3 * gn(uv * vec2(3, 9), vec2(3, 9), 51), milk = 0.;
  if (uLayer == 8){ vec2 w = vec2(fb(uv, vec2(3), 60, 3), fb(uv, vec2(3), 64, 3)); float k = gn(uv * vec2(3, 7) + w * 2.4, vec2(3, 7), 68) + .5 * gn(uv * vec2(6, 15) + w * 3., vec2(6, 15), 69); milk = .30 + .62 * smoothstep(-.35, .75, k); th = .5 + 1.1 * w.x; }
  if (uLayer == 9) milk = .16 + .2 * smoothstep(-.4, .6, gn(uv * vec2(2, 5), vec2(2, 5), 70));
  if (uLayer == ${OUTSIDE}){ float a = fb(uv, vec2(3), 80, 4), b = cell(uv, vec2(9), 86, 1.).x; o = vec4(0, 0, clamp(.55 + 1.05 * a, 0., 1.), smoothstep(.55, .1, b)); return; }
  o = vec4(s, clamp(th, 0., 1.), milk); }`;

  /* How far is it to the nearest strip of lead? Every strip is drawn as a wide capsule and the smallest answer wins. */
  const LINE_V = `#version 300 es
in vec2 q; in vec4 ab; in vec3 k; uniform vec2 uSize; out vec2 p; flat out vec4 s; flat out vec3 z;
void main(){ vec2 d = ab.zw - ab.xy; float l = length(d); d = l < 1e-4 ? vec2(1, 0) : d / l; p = mix(ab.xy, ab.zw, q.x) + d * (q.x * 2. - 1.) * k.y + vec2(-d.y, d.x) * (q.y * 2. - 1.) * k.y; s = ab; z = k; gl_Position = vec4(p.x / uSize.x * 2. - 1., 1. - p.y / uSize.y * 2., 0, 1); }`;
  const LINE_F = `#version 300 es
precision highp float; in vec2 p; flat in vec4 s; flat in vec3 z; out vec4 o;
void main(){ vec2 a = p - s.xy, b = s.zw - s.xy; float d = length(a - b * clamp(dot(a, b) / max(dot(b, b), 1e-6), 0., 1.));
  o = z.z > 1.5 ? vec4(64, 64, d / z.x, 64) : vec4(d - z.x, d / z.x, 64, z.z > .5 ? d : 64.); }`;

  const COMMON = `
uniform sampler2D uId, uTable, uField;
int pane(vec2 u){ vec4 i = texture(uId, u); return int(i.r * 255. + .5) + 256 * int(i.g * 255. + .5); }
vec4 row(int id, int k){ return texelFetch(uTable, ivec2((id % 341) * 3 + k, id / 341), 0); }`;

  /* A small blurry copy of the window: for the halo round bright glass, and for the colour it throws on the page. */
  const GLOW = `#version 300 es
precision highp float; precision highp int; in vec2 uv; in vec2 p; out vec4 o;` + COMMON + `
void main(){ int id = pane(uv); if (id == 0){ o = vec4(0); return; } vec4 c = row(id, 0); float lead = smoothstep(-1., 1., texture(uField, uv).r); o = vec4(c.rgb * c.a * lead, 1.); }`;

  const WINDOW = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DArray;
in vec2 uv; in vec2 p; out vec4 o;
uniform sampler2D uGlow, uPaint; uniform sampler2DArray uSheet;
uniform vec2 uSize, uFrom, uView; uniform float uPx, uScale, uFrameW, uPaintOn, uEdge, uRoom, uBox, uInset, uBendK, uBloom, uCalm;
uniform vec3 uSun, uSunC, uTop, uLow, uLamp, uFrameC, uRoomC; uniform vec4 uMetal; uniform vec2 uMetal2; uniform int uFrame;` + COMMON + `
vec3 sky(vec2 q, float lod){ float v = q.y / uView.y; vec3 c = mix(uTop, uLow, smoothstep(-.15, 1.1, v)); vec4 t = textureLod(uSheet, vec3(q / 1500., ${OUTSIDE}.), lod); return c * mix(mix(.40, 1.30, smoothstep(.12, .88, t.z)) * (1. + .25 * t.w), .98, uCalm * .85); }
vec3 sun(vec2 q){ float d = length(q - uSun.xy) / 900.; return uSunC * uSun.z * ((2.6 * exp(-d * d * 190.) + .85 * exp(-d * d * 16.)) * (1. - .8 * uCalm) + .30 * exp(-d * 3.)); }
vec3 metal(vec2 g, float t, vec3 base, float shine, float tarnish, float lump, vec3 glow, float curve){
  vec4 r = texture(uSheet, vec3(p / 150., 6.)), b = texture(uSheet, vec3(p / 330., 2.));
  vec3 N = normalize(vec3(g * t * curve + (r.xy * .16 + b.xy * .30) * lump, 1. - .45 * t * t)), K = normalize(vec3(-.42, -.78, .62));
  float d = max(dot(N, K), 0.), s = pow(max(dot(N, normalize(K + vec3(0, 0, 1))), 0.), 22.);
  vec3 a = base * mix(1., .55 + .9 * b.z, tarnish);
  return (a * (.30 + 1.15 * d) + mix(vec3(1), base / max(max(base.r, base.g), base.b), .55) * s * shine * .55 * mix(1., b.z * 1.3, tarnish)) * uRoomC + glow * (.035 + .55 * t * t * t) * mix(1., .5 + max(a.r, max(a.g, a.b)), .5); }
void main(){
  vec2 e = uPx / uSize; vec4 f = texture(uField, uv); int id = pane(uv); vec2 at = uFrom + p; vec3 broad = sky(at, 5.) + sun(at) * .55 + uLamp, c = vec3(0); float a = 0.;
  vec3 glow = textureLod(uGlow, uv, 2.6).rgb * broad;
  if (id > 0){
    vec4 t0 = row(id, 0), t1 = row(id, 1), t2 = row(id, 2); mat2 R = mat2(cos(t1.y), -sin(t1.y), sin(t1.y), cos(t1.y));
    vec4 g = texture(uSheet, vec3(R * (p - t2.xy) / (300. * uScale) + t1.zw, t1.x)); vec2 n = g.xy * R; float th = g.z, milk = g.w;
    if (t2.w > .5){ // spun glass: rings, and the lump where the rod came away
      vec2 r = p - t2.xy; float l = length(r), k = l / t2.z, w = (g.z - .5) * 5. + atan(r.y, r.x); vec2 d = r / max(l, .01);
      n = n * .3 + d * (sin(k * 26. + w * .35) * .55 * smoothstep(.14, .34, k) - 1.5 * smoothstep(0., .10, k) * smoothstep(.23, .12, k)); th = mix(1.05, .3 + .25 * sin(k * 26.), smoothstep(.05, .3, k)); }
    th = mix(th, .5, uCalm * .7);
    n += (fract(t1.zw * 7.31) - .5) * .34; // no two pieces sit quite flat
    vec2 q = at + n * 210. * uBendK; float dull = clamp(milk * 1.1 + .16, 0., .92);
    vec3 L = mix(sky(q, 1.5) + sun(q) + uLamp, broad, dull) * t0.a;
    vec3 T = pow(max(t0.rgb, vec3(.0015)), vec3(.70 + 1.15 * th)); vec3 drift = texture(uSheet, vec3(R * (p - t2.xy) / 520. + t1.wz, 2.)).xyz; T *= 1. + vec3(drift.x, drift.y * .4, -drift.x) * .22; T = mix(T, mix(vec3(.95, .89, .77), sqrt(t0.rgb), .55) * .82, milk * .72);
    T *= 1. - .30 * smoothstep(.55, 1.4, length(n)); // steep places lose light
    float out_ = max(f.r, 0.); float soot = texture(uSheet, vec3(p / 210., 2.)).z, far = min(t2.z * .30, 13.); T *= (1. - (.35 + .55 * soot) * exp(-out_ / 2.6) * .9) * (1. - (.12 + .62 * soot * soot) * exp(-out_ / far) * smoothstep(25., 6., out_)); // a century of dirt in the corners
    if (uEdge > 0.) T *= 1. - uEdge * exp(-out_ / 11.) * smoothstep(25., 6., out_) * (.75 + .3 * texture(uSheet, vec3(p / 90., 6.)).z);
    if (uPaintOn > 0.){ float k = texture(uPaint, uv).r; T *= mix(1., .02, k * (.93 + .07 * texture(uSheet, vec3(p / 60., 6.)).z)); }
    c = L * T;
    vec3 N = normalize(vec3(n * .55, 1.)); c += uRoomC * (pow(max(dot(N, normalize(vec3(-.36, -.62, 1.25))), 0.), 70.) * .06 + t0.rgb * .02); // the room, in the front of the glass
    a = 1.;
  }
  if (id == 0 && uFrame > 0){ // the frame, outside the glass
    float d = f.a; vec2 g = normalize(vec2(texture(uField, uv + vec2(e.x, 0)).a - texture(uField, uv - vec2(e.x, 0)).a, texture(uField, uv - vec2(0, e.y)).a - texture(uField, uv + vec2(0, e.y)).a) + 1e-5);
    if (uBox > .5){ vec2 x = vec2(max(uInset - p.x, p.x - uSize.x + uInset), max(uInset - p.y, p.y - uSize.y + uInset)); d = max(x.x, x.y); g = x.x > x.y ? vec2(p.x < uSize.x * .5 ? -1. : 1., 0) : vec2(0, p.y < uSize.y * .5 ? -1. : 1.); }
    float u = d / uFrameW, in_ = clamp(.5 - (d - uFrameW) / uPx, 0., 1.); vec2 al = vec2(dot(p, vec2(-g.y, g.x)), d); vec3 K = normalize(vec3(-.42, -.78, .62));
    if (in_ > 0. && u >= -.2){ vec3 m; u = clamp(u, 0., 1.);
      if (uFrame == 1){ float s = mix(1.1, 0., smoothstep(.40, .52, u)) - 1.3 * smoothstep(.90, 1., u); vec4 r = texture(uSheet, vec3(p / 190., 6.)), b = texture(uSheet, vec3(p / 420., 2.)); vec3 N = normalize(vec3(-g * s + r.xy * .34 + b.xy * .5, 1.)); m = uFrameC * (.62 + .55 * b.z + .22 * (r.z - .5)) * (.34 + .95 * max(dot(N, K), 0.)) * uRoomC * 1.25 * mix(.45, 1., smoothstep(0., .42, u)) + glow * .30 * uFrameC * (1. - smoothstep(0., .55, u)); }
      else if (uFrame == 2){ float s = 1.25 * sin(u * 9.4) * smoothstep(1., .55, u) - 1.5 * smoothstep(.86, 1., u); float gr = texture(uSheet, vec3(al.x / 900., al.y / 46., 1.)).x, gr2 = texture(uSheet, vec3(al.x / 260., al.y / 17. + .3, 6.)).z; vec3 N = normalize(vec3(-g * s, 1.)); vec3 b = uFrameC * (.80 + .42 * gr + .45 * (gr2 - .5)); m = (b * (.32 + 1.05 * max(dot(N, K), 0.)) + pow(max(dot(N, normalize(K + vec3(0, 0, 1))), 0.), 30.) * .16) * uRoomC * 1.2 * mix(.5, 1., smoothstep(0., .25, u)) + glow * .22 * uFrameC * (1. - smoothstep(0., .4, u)); }
      else m = metal(g * (u * 2. - 1.) / max(abs(u * 2. - 1.), .01), abs(u * 2. - 1.), uFrameC, .3, .35, .45, glow, 1.25);
      c = m; a = in_; } }
  // the lead
  float cover = clamp(.5 - f.r / uPx, 0., 1.), t = clamp(f.g, 0., 1.);
  if (cover > 0.){ vec2 g = vec2(texture(uField, uv + vec2(e.x, 0)).g - texture(uField, uv - vec2(e.x, 0)).g, texture(uField, uv - vec2(0, e.y)).g - texture(uField, uv + vec2(0, e.y)).g); g /= max(length(g), 1e-4);
    vec3 m = metal(g, t, uMetal.rgb, uMetal.a, uMetal2.x, uMetal2.y, glow, 1.12); c = mix(c, m, cover); a = max(a, cover); }
  float w = (texture(uSheet, vec3(p / 70., 2.)).z - .5) * .8, j = f.b + w; // blobs of solder where strips meet
  if (j < 1.25 && f.b < 4.){ vec2 g = vec2(texture(uField, uv + vec2(e.x, 0)).b - texture(uField, uv - vec2(e.x, 0)).b, texture(uField, uv - vec2(0, e.y)).b - texture(uField, uv + vec2(0, e.y)).b); g /= max(length(g), 1e-4); float k = smoothstep(1.05, .85, j) * smoothstep(1.6, 1.0, f.g);
    vec3 m = metal(g, pow(clamp(j, 0., 1.), 3.), mix(uMetal.rgb, vec3(.11, .115, .125), .35), .75, .6, .7, glow, .75); c = mix(c, m, k); a = max(a, k); }
  if (id > 0 || cover > 0.) c += glow * uBloom * a; // bright glass spills over the lead
  c = 1. - exp(-c * 1.42); c = mix(c * 12.92, 1.055 * pow(max(c, 1e-5), vec3(1. / 2.4)) - .055, step(.0031308, c)); // to screen
  c += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5) / 255.;
  o = vec4(clamp(c, 0., 1.) * a, a); }`;

  /* The colour a window throws on whatever's below it. */
  const CAST = `#version 300 es
precision highp float; in vec2 uv; in vec2 p; out vec4 o; uniform sampler2D uGlow; uniform vec2 uSize; uniform float uW, uPad, uSlant, uPow, uDark; uniform vec3 uTint;
void main(){ float v = p.y / uSize.y, x = p.x - uPad - uSlant * v; x = ((x / uW) - .5) / (1. + .22 * v) + .5; float s = .02 + .16 * v;
  float m = smoothstep(-s, s, x) * smoothstep(-s, s, 1. - x) * smoothstep(0., .03, v) * pow(1. - v, 1.5);
  vec3 L = vec3(0), D = vec3(0); float R = .012 + .05 * v;
  for (int i = 0; i < 28; i++){ float k = sqrt((float(i) + .5) / 28.) * R, t = float(i) * 2.39996; vec4 g = textureLod(uGlow, clamp(vec2(x, v) + vec2(cos(t) * uSize.y / uW, sin(t)) * k, .001, .999), 1.4 + 2.4 * v);
    vec3 c = g.rgb * uTint; float hi = max(c.r, max(c.g, c.b)) + 1e-4; L += mix(vec3(1), pow(c / hi, vec3(.4545)), smoothstep(0., .4, sqrt(hi)) * g.a); D += pow(1. - exp(-c * 1.5), vec3(.4545)); }
  L /= 28.; D /= 28.; m *= uPow;
  // the same colour on the page can be had with a lot of paint or a little. A little, so words under it keep their contrast.
  if (uDark > .5){ vec3 c = D * m * .8; o = vec4(c, max(c.r, max(c.g, c.b))); }
  else { vec3 c = mix(vec3(1), L, m * .54); float a = 1. - min(c.r, min(c.g, c.b)); o = vec4(c - (1. - a), a); } }`;

  /* ------------------------------------------------------------------ webgl */

  const board = document.createElement("canvas");
  const gl = board.getContext("webgl2", { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
  const able = !!(gl && gl.getExtension("EXT_color_buffer_float"));

  const SG = (window.StainedGlass = {
    glass: [...GLASS, "crown"], came: Object.keys(CAMES), frames: Object.keys(FRAMES), cuts: {}, shapes: {}, able,
    windows: new Map(), hour: 13, sun: { x: 0.32, y: 0.22 }, follow: true, quality: 1,
    refresh() { SG.windows.forEach((w) => { w.stale = true; }); wake(); },
    setHour(h) { SG.hour = ((h % 24) + 24) % 24; daylight(); SG.windows.forEach((w) => { w.stale = true; }); wake(); root.dispatchEvent(new CustomEvent("sg-hour", { detail: SG.hour })); },
    sheet: null,
  });

  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); }
    gl.bindAttribLocation(p, 0, "q"); gl.bindAttribLocation(p, 1, "ab"); gl.bindAttribLocation(p, 2, "k"); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) console.error(gl.getProgramInfoLog(p));
    const at = {}; return { p, u: (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) };
  };
  const tex = (min, mag, target = gl.TEXTURE_2D, wrap = gl.CLAMP_TO_EDGE) => { const t = gl.createTexture(); gl.bindTexture(target, t); gl.texParameteri(target, gl.TEXTURE_MIN_FILTER, min); gl.texParameteri(target, gl.TEXTURE_MAG_FILTER, mag); gl.texParameteri(target, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(target, gl.TEXTURE_WRAP_T, wrap); return t; };
  const bind = (unit, t, target = gl.TEXTURE_2D) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(target, t); };
  let P, sheets, quad, lines, fbo, lineVao, quadVao;

  function setUp() {
    P = { sheet: prog(FULL, SHEET), line: prog(LINE_V, LINE_F), glow: prog(FULL, GLOW), win: prog(FULL, WINDOW), cast: prog(FULL, CAST) };
    fbo = gl.createFramebuffer(); quad = gl.createBuffer(); lines = gl.createBuffer(); quadVao = gl.createVertexArray(); lineVao = gl.createVertexArray();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    for (const v of [quadVao, lineVao]) { gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); }
    gl.bindBuffer(gl.ARRAY_BUFFER, lines); [[1, 4, 0], [2, 3, 16]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, o); gl.vertexAttribDivisor(i, 1); });
    const N = 1024, n = GLASS.length + 1; sheets = tex(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR, gl.TEXTURE_2D_ARRAY, gl.REPEAT);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 11, gl.RGBA16F, N, N, n); gl.bindVertexArray(quadVao); gl.useProgram(P.sheet.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, N, N); gl.disable(gl.BLEND);
    for (let i = 0; i < n; i++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, sheets, 0, i); gl.uniform1i(P.sheet.u("uLayer"), i); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, sheets); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic"); if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  }

  /* ------------------------------------------------------------------ colour and daylight */

  const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const dot1 = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true }), known = new Map();
  const colour = (css) => { // any CSS colour to linear rgb
    if (!known.has(css)) { if (known.size > 3000) known.clear(); dot1.clearRect(0, 0, 1, 1); dot1.fillStyle = "#888"; dot1.fillStyle = css; dot1.fillRect(0, 0, 1, 1); known.set(css, [...dot1.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => lin(v / 255))); }
    return known.get(css);
  };
  const lum = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  // hour: top of the sky, bottom of the sky, the sun, how strong, a lamp behind the glass, the light in the room
  const DAY = [
    [0, [0.02, 0.035, 0.10], [0.015, 0.022, 0.05], [0.30, 0.40, 0.70], 0.35, [0.56, 0.36, 0.17], [0.50, 0.40, 0.30]],
    [5, [0.03, 0.05, 0.13], [0.05, 0.04, 0.07], [0.35, 0.40, 0.60], 0.3, [0.50, 0.32, 0.15], [0.46, 0.38, 0.30]],
    [6.8, [0.34, 0.42, 0.66], [1.00, 0.60, 0.46], [1.70, 0.80, 0.45], 0.8, [0.06, 0.04, 0.02], [0.50, 0.46, 0.44]],
    [9, [0.72, 0.84, 1.02], [1.00, 0.90, 0.74], [1.60, 1.30, 0.92], 0.95, [0, 0, 0], [0.62, 0.61, 0.60]],
    [13, [0.86, 0.96, 1.10], [0.98, 0.97, 0.90], [1.55, 1.44, 1.24], 1, [0, 0, 0], [0.68, 0.68, 0.69]],
    [17, [0.70, 0.74, 0.86], [1.12, 0.82, 0.54], [1.85, 1.15, 0.58], 1.05, [0, 0, 0], [0.60, 0.56, 0.52]],
    [19.3, [0.28, 0.26, 0.44], [1.12, 0.46, 0.24], [2.00, 0.75, 0.28], 0.95, [0.10, 0.06, 0.03], [0.48, 0.40, 0.36]],
    [21, [0.05, 0.07, 0.20], [0.12, 0.07, 0.12], [0.40, 0.42, 0.62], 0.35, [0.48, 0.31, 0.15], [0.48, 0.39, 0.30]],
    [24, [0.02, 0.035, 0.10], [0.015, 0.022, 0.05], [0.30, 0.40, 0.70], 0.35, [0.56, 0.36, 0.17], [0.50, 0.40, 0.30]],
  ];
  let sky;
  function daylight() { const h = SG.hour, i = Math.max(1, DAY.findIndex((d) => d[0] >= h)), a = DAY[i - 1], b = DAY[i], t = (h - a[0]) / (b[0] - a[0]), m = (k) => (Array.isArray(a[k]) ? a[k].map((v, j) => mix(v, b[k][j], t)) : mix(a[k], b[k], t)); sky = { top: m(1), low: m(2), sun: m(3), power: m(4), lamp: m(5), room: m(6) }; }
  daylight();

  /* ------------------------------------------------------------------ geometry */

  const dice = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const arc = (x, y, rx, ry, a, b, n) => Array.from({ length: n + 1 }, (_, i) => { const t = a + ((b - a) * i) / n; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; });
  const circle = (x, y, r, n = 80) => arc(x, y, r, r, 0, TAU, n).slice(0, n);
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const middle = (P) => { let x = 0, y = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [a, b] of P) { x += a; y += b; x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); } return [x / P.length, y / P.length, Math.min(x1 - x0, y1 - y0) / 2]; };
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c; } return c; };

  /* window shapes. Each takes a width, a height, an inset and a corner radius. */
  Object.assign(SG.shapes, {
    rect: (w, h, i, r) => { r = Math.max(0, Math.min(r - i, (w - i * 2) / 2, (h - i * 2) / 2)); if (r < 1) return box(i, i, w - i * 2, h - i * 2); const n = 12; return [...arc(w - i - r, i + r, r, r, -TAU / 4, 0, n), ...arc(w - i - r, h - i - r, r, r, 0, TAU / 4, n), ...arc(i + r, h - i - r, r, r, TAU / 4, TAU / 2, n), ...arc(i + r, i + r, r, r, TAU / 2, TAU * 0.75, n)]; },
    round: (w, h, i) => arc(w / 2, h / 2, w / 2 - i, h / 2 - i, 0, TAU, 96).slice(0, 96),
    arch: (w, h, i) => { const r = Math.min(w / 2, h) - i, rx = w / 2 - i; return [[w - i, h - i], [i, h - i], ...arc(w / 2, i + r, rx, r, Math.PI, TAU, 48)]; },
    lancet: (w, h, i) => { const s = w / 2 - i, R = s * 2.5, rise = Math.sqrt(R * R - (R - s) ** 2), k = Math.min(1, (h * 0.62) / rise), y = i + rise * k, a = Math.acos((R - s) / R), n = 26; return [[w - i, h - i], [i, h - i], ...arc(i + R, y, R, R * k, Math.PI, Math.PI + a, n), ...arc(w - i - R, y, R, R * k, TAU - a, TAU, n).slice(1)]; },
    ogee: (w, h, i) => { const s = w / 2 - i, t = Math.min(w * 0.55, h * 0.5), S = (q) => Array.from({ length: 27 }, (_, k) => { const v = k / 26, u = v < 0.6 ? Math.cos((v / 0.6) * 1.15) : Math.cos(1.15) * (1 - (v - 0.6) / 0.4) ** 1.5; return [w / 2 + q * s * u, i + t * (1 - v)]; }); return [[w - i, h - i], [i, h - i], ...S(-1), ...S(1).reverse().slice(1)]; },
    octagon: (w, h, i) => { const c = Math.min(w, h) * 0.29; return [[c, i], [w - c, i], [w - i, c], [w - i, h - c], [w - c, h - i], [c, h - i], [i, h - c], [i, c]]; },
    quatrefoil: (w, h, i) => { const r = Math.min(w, h) / 4 - i * 0.5, X = w / 2, Y = h / 2, d = Math.min(w, h) / 2 - i - r, o = []; for (let k = 0; k < 4; k++) { const a = (k * TAU) / 4 - TAU / 4, half = Math.PI - Math.acos(Math.min(1, (d * Math.SQRT1_2) / r)) - TAU / 8 + TAU / 4 * 0; o.push(...arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, r, r, a - Math.max(half, TAU / 4 * 1.02), a + Math.max(half, TAU / 4 * 1.02), 20)); } return o; },
    shield: (w, h, i) => { const n = 20, L = Array.from({ length: n + 1 }, (_, k) => { const t = k / n; return [i + (w / 2 - i) * (1 - Math.cos((t * TAU) / 4)), h * 0.42 + (h * 0.58 - i) * Math.sin((t * TAU) / 4)]; }); return [[i, i], ...L, ...L.slice(0, -1).reverse().map(([x, y]) => [w - x, y]), [w - i, i]]; },
  });

  function voronoi(w, h, size, rnd) {
    const nx = Math.max(2, Math.round(w / size)), ny = Math.max(2, Math.round(h / size)); let S = []; if (w < size * 1.2) return [box(0, 0, w, h)];
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) S.push([((x + 0.1 + rnd() * 0.8) / nx) * w, ((y + 0.1 + rnd() * 0.8) / ny) * h]);
    const cells = () => S.map(([x, y]) => { let P = box(0, 0, w, h); for (const [a, b] of S) { const dx = a - x, dy = b - y, d = dx * dx + dy * dy; if (!d || d > size * size * 12) continue; const mx = (a + x) / 2, my = (b + y) / 2, s = (p) => (p[0] - mx) * dx + (p[1] - my) * dy, o = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], sp = s(p), sq = s(q); if (sp <= 0) o.push(p); if (sp * sq < 0) { const t = sp / (sp - sq); o.push([mix(p[0], q[0], t), mix(p[1], q[1], t)]); } } P = o; if (!P.length) break; } return P; });
    let C = cells(); for (let k = 0; k < 1; k++) { S = C.map((P, i) => { const m = middle(P); return P.length ? [mix(S[i][0], m[0], 0.7), mix(S[i][1], m[1], 0.7)] : S[i]; }); C = cells(); }
    return C.filter((P) => P.length > 2);
  }

  /* The cuts. Each is given the size of the window and returns pieces of glass, in the order they're laid:
       poly   the outline
       c      which colour: 0 is the first, the plain one. A number, or null to let the kit choose.
       crown  spun glass, with rings
       quiet  no lead round this one (something else covers its edges)
       child  the element this piece belongs to
     Add your own: StainedGlass.cuts.mine = ({ w, h, size, rnd }) => [{ poly: [[0,0], ...] }] */
  Object.assign(SG.cuts, {
    plain: ({ w, h }) => [{ poly: box(0, 0, w, h), c: 0 }],
    quarries({ w, h, size }) { // diamonds
      const n = Math.max(1, Math.round(w / size)), a = w / n, m = Math.max(1, Math.round(h / (a * 1.5))), b = h / m, o = [];
      for (let j = 0; j <= m * 2; j++) for (let i = 0; i <= n; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * a, y = (j * b) / 2; if (x - a / 2 < w) o.push({ poly: [[x, y - b / 2], [x + a / 2, y], [x, y + b / 2], [x - a / 2, y]], c: null, motif: true }); }
      return o;
    },
    panes({ w, h, size }) { const n = Math.max(1, Math.round(w / size)), m = Math.max(1, Math.round(h / (size * 1.25))), o = []; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) o.push({ poly: box((i * w) / n, (j * h) / m, w / n, h / m), c: null, motif: true }); return o; },
    brick({ w, h, size }) { const m = Math.max(1, Math.round(h / (size * 0.6))), b = h / m, n = Math.max(1, Math.round(w / size)), a = w / n, o = []; for (let j = 0; j < m; j++) for (let i = -1; i < n + 1; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * a; o.push({ poly: [[x, j * b], [x + a / 2, j * b], [x + a, j * b], [x + a, (j + 1) * b], [x + a / 2, (j + 1) * b], [x, (j + 1) * b]], c: null }); } return o; },
    hex({ w, h, size }) { const n = Math.max(1, Math.round(w / size)), a = w / n, s = a / Math.sqrt(3), o = []; for (let j = 0; j * s * 1.5 < h + s; j++) for (let i = 0; i <= n; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * a, y = j * s * 1.5; o.push({ poly: [0, 1, 2, 3, 4, 5].map((k) => { const t = (k * TAU) / 6 + TAU / 12; return [x + Math.cos(t) * s, y + Math.sin(t) * s]; }), c: null, motif: true }); } return o; },
    scales({ w, h, size }) { const n = Math.max(1, Math.round(w / size)), r = w / n / 2, o = [], k = 10; for (let j = -1; j * r < h + r; j++) for (let i = -1; i <= n; i++) { const x = (i * 2 + (((j % 2) + 2) % 2 ? 1 : 0)) * r + r, y = j * r; o.push({ poly: [...arc(x, y, r, r, 0, Math.PI, k * 2), ...arc(x - r, y - r, r, r, TAU / 4, 0, k).slice(1), ...arc(x + r, y - r, r, r, Math.PI, TAU / 4, k).slice(1, -1)], c: null, turn: TAU / 4 }); } return o; },
    roundels({ w, h, size }) { // spun discs, and the little triangles between them
      const n = Math.max(1, Math.round(w / size)), a = w / n, r = a / 2, v = r * Math.sqrt(3), o = [], C = (i, j) => [(i + (((j % 2) + 2) % 2 ? 1 : 0.5)) * a, j * v + r]; 
      for (let j = -1; j * v < h + r; j++) for (let i = -2; i <= n; i++) { const p = C(i, j), q = C(i + 1, j), d = C(((j % 2) + 2) % 2 ? i + 1 : i, j + 1), e = C(((j % 2) + 2) % 2 ? i : i - 1, j + 1); o.push({ poly: [p, q, d], c: null, quiet: true, small: true }, { poly: [p, d, e], c: null, quiet: true, small: true }); }
      for (let j = -1; j * v < h + r; j++) for (let i = -1; i <= n; i++) { const [x, y] = C(i, j); o.push({ poly: circle(x, y, r), c: 0, crown: true }); } return o; },
    rays({ w, h, size }) { const x = w / 2, y = h * 1.02, R = Math.hypot(w / 2, h) * 1.05, n = Math.max(6, Math.round((Math.PI * Math.min(R, w)) / size / 1.6)), rings = [0.16, 0.44, 0.72, 1.02], o = [{ poly: [...arc(x, y, R * rings[0], R * rings[0], Math.PI, TAU, 24)], c: 1 }]; for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const a = Math.PI * (1 + i / n), b = Math.PI * (1 + (i + 1) / n), s = 6; o.push({ poly: [...arc(x, y, R * rings[k], R * rings[k], a, b, s), ...arc(x, y, R * rings[k + 1], R * rings[k + 1], b, a, s)], c: (i + k) % 2 ? null : 0, turn: (a + b) / 2, s: i + k }); } return o; },
    crazy: ({ w, h, size, rnd }) => voronoi(w, h, size, rnd).map((poly) => ({ poly, c: null })),
    waves({ w, h, size, rnd }) { const m = Math.max(2, Math.round(h / (size * 0.62))), n = Math.max(2, Math.round(w / 12)), b = h / m, p = Array.from({ length: m + 1 }, () => [rnd() * TAU, rnd() * TAU, 0.7 + rnd() * 0.6]), Y = (j, x) => (j <= 0 ? 0 : j >= m ? h : j * b + Math.sin((x / (size * 4.2)) * p[j][2] + p[j][0] + j * 0.4) * b * 0.62 + Math.sin((x / (size * 1.7)) + p[j][1]) * b * 0.10), o = [];
      for (let j = 0; j < m; j++) { let i = 0; while (i < n) { const e = i ? Math.round((size * (1.3 + rnd() * 2.2)) / 12) : Math.round((size * (0.4 + rnd() * 2)) / 12), k = n - i - e < 4 ? n : Math.min(n, i + Math.max(3, e)), top = [], low = []; for (let q = i; q <= k; q++) { const x = (q / n) * w; top.push([x, Y(j, x)]); low.push([x, Y(j + 1, x)]); } o.push({ poly: [...top, ...low.reverse()], c: null, band: j / Math.max(1, m - 1), turn: 0 }); i = k; } } return o; },
    prairie({ w, h, size }) { // straight lines, small squares: the 1900s American kind
      const s = clamp(size * 0.3, 8, Math.min(w, h) / 7), n = Math.max(1, Math.round((w - s * 2) / (size * 2.6))), bay = (w - s * 2) / n, o = [], put = (x, y, a, b, c) => { if (a > 0.5 && b > 0.5) o.push({ poly: box(x, y, a, b), c, turn: 0 }); };
      for (const x of [0, w - s]) { put(x, 0, s, s, 1); put(x, s, s, s * 2.4, 0); put(x, s * 3.4, s, s, 2); put(x, s * 4.4, s, h - s * 5.4, 0); put(x, h - s, s, s, 1); }
      for (let i = 0; i < n; i++) { const x = s + i * bay, c = x + bay / 2, k = s * 0.62, d = [[c - k * 2.5, k, 0], [c - k * 1.5, k, 1], [c - k / 2, k, 2], [c + k / 2, k, 1], [c + k * 1.5, k, 0]], side = c - k * 2.5 - x; put(x, 0, side, s, 0); put(x + bay - side, 0, side, s, 0); put(x, s, side, h - s * 2, 0); put(x + bay - side, s, side, h - s * 2, 0); put(x, h - s, side, s, 0); put(x + bay - side, h - s, side, s, 0);
        d.forEach(([X, W, t]) => { const y1 = s * (1 + t), y2 = y1 + s, foot = h - s * (t === 2 ? 1 : t ? 2 : 3); put(X, 0, W, y1, 0); put(X, y1, W, s, t === 2 ? 1 : t ? 3 : 4); put(X, y2, W, s * 0.8, t === 2 ? 4 : 0); put(X, y2 + s * 0.8, W, foot - y2 - s * 0.8, 0); put(X, foot, W, h - foot, t === 2 ? 2 : 0); }); } return o; },
    border(k) { // a patterned edge and one calm piece in the middle, for things you have to read
      const { w, h, size, shape, radius, inset } = k, b = clamp(size, 6, Math.min(w, h) / 3.2);
      if (shape !== "rect" || radius > b * 0.6) { const n = 240, walk = (P) => { const L = [0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; L.push(L[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); }); return P.length < 30 || true ? Array.from({ length: n }, (_, i) => { const d = (i / n) * L.at(-1); let j = 0; while (L[j + 1] < d) j++; const t = (d - L[j]) / (L[j + 1] - L[j] || 1), p = P[j], q = P[(j + 1) % P.length]; return [mix(p[0], q[0], t), mix(p[1], q[1], t)]; }) : P; };
        const A = walk(SG.shapes[shape](w, h, inset, radius)), I = SG.shapes[shape](w, h, inset + b, radius), B = A.map((p) => { let m = 1e9, r; I.forEach((a, i) => { const c = I[(i + 1) % I.length], dx = c[0] - a[0], dy = c[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1), x = a[0] + dx * t, y = a[1] + dy * t, d = (x - p[0]) ** 2 + (y - p[1]) ** 2; if (d < m) { m = d; r = [x, y]; } }); return r; });
        const N = Math.max(4, Math.round((w + h) / b / 1.7)) * 2, o = [{ poly: I, c: 0, field: true }]; for (let i = 0; i < N; i++) { const s = Math.round((i / N) * n), e = Math.round(((i + 1) / N) * n), id = Array.from({ length: e - s + 1 }, (_, j) => (s + j) % n); o.push({ poly: [...id.map((j) => A[j]), ...id.reverse().map((j) => B[j])], c: 1 + (i % 2), s: i }); } return o; }
      const i = inset, W = w - i * 2, H = h - i * 2, o = [{ poly: box(i + b, i + b, W - b * 2, H - b * 2), c: 0, field: true }], run = (len, f) => { const n = Math.max(1, Math.round(len / (b * 2.1))) * 2 - 1 + 0, d = [], big = 1.9, tot = ((n + 1) / 2) * big + (n - 1) / 2; let at = 0; for (let q = 0; q < n; q++) { const l = ((q % 2 ? 1 : big) / tot) * len; d.push([at, l, q % 2]); at += l; } d.forEach(([a, l, odd]) => f(a, l, odd)); };
      [[0, 0], [W - b, 0], [0, H - b], [W - b, H - b]].forEach(([x, y]) => o.push({ poly: box(i + x, i + y, b, b), c: 3 }, ...(b >= 13 ? [{ poly: circle(i + x + b / 2, i + y + b / 2, b * 0.3, 20), c: 4, round: true }] : [])));
      run(W - b * 2, (a, l, odd) => { for (const y of [0, H - b]) o.push({ poly: box(i + b + a, i + y, l, b), c: odd ? 2 : 1, turn: 0 }); }); run(H - b * 2, (a, l, odd) => { for (const x of [0, W - b]) o.push({ poly: box(i + x, i + b + a, b, l), c: odd ? 2 : 1, turn: TAU / 4 }); }); return o; },
    band({ w, h }) { const n = Math.max(1, Math.round(w / (h * 1.7))), a = w / n, o = []; for (let i = 0; i < n; i++) { const x = i * a, r = Math.min(h * 0.2, a * 0.2), m = [x + a / 2, h / 2]; o.push({ poly: [[x, 0], [x + a / 2, 0], [x, h / 2]], c: 1 }, { poly: [[x + a / 2, 0], [x + a, 0], [x + a, h / 2]], c: 1 }, { poly: [[x, h / 2], [x + a / 2, h], [x, h]], c: 2 }, { poly: [[x + a, h / 2], [x + a, h], [x + a / 2, h]], c: 2 }, { poly: [[x + a / 2, 0], [x + a, h / 2], [x + a / 2, h], [x, h / 2]], c: 0 }); if (r > 5) o.push({ poly: circle(m[0], m[1], r, 24), c: 3 + (i % 2), round: true }); } return o; },
    rose({ w, h, kids, size, inset }) { // a wheel. Give it links and each one gets a petal.
      const X = w / 2, Y = h / 2, R = Math.min(w, h) / 2 - inset, n = kids.length || clamp(Math.round((TAU * R * 0.6) / size), 6, 16), r0 = R * (n > 9 ? 0.26 : 0.24), r1 = R * 0.80, o = [], P = (a, r) => [X + Math.cos(a) * r, Y + Math.sin(a) * r];
      for (let i = 0; i < n; i++) { const a = (i / n) * TAU - TAU / 4, g = TAU / n / 2, half = r1 * Math.sin(g), cy = r1 * Math.cos(g) - half * 0.2, m = [Math.cos(a), Math.sin(a)], s = [-m[1], m[0]], cap = arc(0, 0, half, half * 0.92, -TAU / 4, TAU / 4, 18).map(([u, v]) => [X + m[0] * (cy + u) + s[0] * v, Y + m[1] * (cy + u) + s[1] * v]);
        o.push({ poly: [...arc(X, Y, r1 * 0.98, r1 * 0.98, a - g, a + g, 8), ...arc(X, Y, r0, r0, a + g, a - g, 6)], c: 0, quiet: true, small: true, s: i }, { poly: [...arc(X, Y, r0, r0, a - g, a + g, 6).reverse(), ...cap], c: 1 + (i % Math.min(n % 2 ? 3 : 2, 5)), child: kids[i], over: true, turn: a, s: i }); }
      const m = n * 2; for (let i = 0; i < m; i++) { const a = (i / m) * TAU - TAU / 4 - TAU / m / 2, b = a + TAU / m; o.push({ poly: [...arc(X, Y, r1 * 0.98, r1 * 0.98, a, b, 5), ...arc(X, Y, R * 1.1, R * 1.1, b, a, 3)], c: i % 2 ? 3 : 2, s: i }); }
      const hub = n > 9 ? n / 2 : n; for (let i = 0; i < hub; i++) { const a = (i / hub) * TAU - TAU / 4, b = a + TAU / hub; o.push({ poly: [P(0, 0), ...arc(X, Y, r0, r0, a, b, 6)], c: i % 2 ? 4 : 0, s: i }); } o.push({ poly: circle(X, Y, r0 * 0.46), c: 4, crown: true }); o.edge = circle(X, Y, R, 96); return o; },
    lancets({ w, h, kids, size }) { // a row of pointed windows, one per child
      const L = kids.length ? kids.map((k) => ({ k, x: k.offsetLeft, w: k.offsetWidth })) : (() => { const n = Math.max(1, Math.round(w / size)); return Array.from({ length: n }, (_, i) => ({ x: (i * w) / n, w: w / n })); })(), o = [];
      L.forEach(({ k, x, w: W }, i) => { const a = i ? (L[i - 1].x + L[i - 1].w + x) / 2 : 0, b = i < L.length - 1 ? (x + W + L[i + 1].x) / 2 : w, g = Math.min(6, (b - a) * 0.06), Q = SG.shapes.lancet(b - a - g * 2, h, 0).map(([u, v]) => [a + g + u, v]), rise = Math.min(h * 0.62, (b - a) * 1.0); o.push({ poly: box(a, 0, (b - a) / 2, h), c: 0, small: true, s: i }, { poly: box((a + b) / 2, 0, (b - a) / 2, h), c: 0, small: true, s: i }, { poly: Q, c: k ? 1 + (i % 5) : 1 + (i % 2), over: true, child: k, turn: TAU / 4, s: i }); }); return o; },
    fit({ w, h, kids }) { // the lead runs between whatever's inside: a row, a column, a grid
      const R = kids.map((k) => [k.offsetLeft, k.offsetTop, k.offsetLeft + k.offsetWidth, k.offsetTop + k.offsetHeight]), o = [{ poly: box(0, 0, w, h), c: 0, small: true }];
      R.forEach((r, i) => { let [a, b, c, d] = [0, 0, w, h]; R.forEach((q, j) => { if (i === j) return; const over = q[1] < r[3] - 1 && q[3] > r[1] + 1, across = q[0] < r[2] - 1 && q[2] > r[0] + 1; if (over && q[2] <= r[0] + 1) a = Math.max(a, (q[2] + r[0]) / 2); if (over && q[0] >= r[2] - 1) c = Math.min(c, (q[0] + r[2]) / 2); if (across && q[3] <= r[1] + 1) b = Math.max(b, (q[3] + r[1]) / 2); if (across && q[1] >= r[3] - 1) d = Math.min(d, (q[1] + r[3]) / 2); }); o.push({ poly: box(a, b, c - a, d - b), c: null, child: kids[i], s: i }); }); return o; },
    steps({ w, h, size }) { const tall = h > w, L = tall ? h : w, n = Math.max(3, Math.round(L / size)), o = []; for (let i = 0; i < n; i++) o.push({ poly: tall ? box(0, h - ((i + 1) * h) / n, w, h / n) : box((i * w) / n, 0, w / n, h), c: 1, step: (i + 0.5) / n, s: i }); return o; },
    slide({ w, h, value }) { const r = h / 2, x = r + (w - h) * value, y = h / 2, n = Math.max(1, Math.round(w / (h * 1.5))), o = []; for (let i = 0; i < n; i++) { const a = (i * w) / n, b = ((i + 1) * w) / n; if (b <= x) o.push({ poly: box(a, 0, b - a, h), c: 1, step: 0 }); else if (a >= x) o.push({ poly: box(a, 0, b - a, h), c: 0, step: 2 }); else o.push({ poly: box(a, 0, x - a, h), c: 1, step: 0 }, { poly: box(x, 0, b - x, h), c: 0, step: 2 }); } o.push({ poly: circle(x, y, r * 0.98), c: 2, crown: h > 30, round: true, knob: true }); return o; },
    fanlight({ w, h, value, inset }) { // half a wheel, with the sun going over it
      const X = w / 2, Y = h - inset, R = Math.min(w / 2, h - inset) - inset, n = 7, o = [], a0 = Math.PI; for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI, b = a0 + ((i + 1) / n) * Math.PI; o.push({ poly: [...arc(X, Y, R * 0.30, R * 0.30, a, b, 6), ...arc(X, Y, R * 1.12, R * 1.12, b, a, 4)], c: 1 + (i % 2), turn: (a + b) / 2, s: i }); } o.push({ poly: arc(X, Y, R * 0.30, R * 0.30, Math.PI, TAU, 24), c: 0 }); const t = Math.PI * (1.09 + 0.82 * value); o.push({ poly: circle(X + Math.cos(t) * R * 0.70, Y + Math.sin(t) * R * 0.70, R * 0.17), c: 3, crown: true, knob: true }); o.edge = arc(X, Y, R, R, Math.PI, TAU, 72); return o; },
  });

  /* ---------- letters, drawings and pictures ---------- */

  const scrap = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) }).getContext("2d", { willReadFrequently: true });
  function trace(A, w, h, k) { // walk round the edge of a mask
    const v = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : A[(y * w + x) * 4 + 3]) - 127.5, next = new Map(), key = (p) => p[2];
    const E = { 0: (x, y) => [x + v(x, y) / (v(x, y) - v(x + 1, y)), y, `h${x},${y}`], 1: (x, y) => [x + 1, y + v(x + 1, y) / (v(x + 1, y) - v(x + 1, y + 1)), `v${x + 1},${y}`], 2: (x, y) => [x + v(x, y + 1) / (v(x, y + 1) - v(x + 1, y + 1)), y + 1, `h${x},${y + 1}`], 3: (x, y) => [x, y + v(x, y) / (v(x, y) - v(x, y + 1)), `v${x},${y}`] };
    const T = { 1: [[3, 2]], 2: [[2, 1]], 3: [[3, 1]], 4: [[1, 0]], 5: [[3, 0], [1, 2]], 6: [[2, 0]], 7: [[3, 0]], 8: [[0, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]], 11: [[0, 1]], 12: [[1, 3]], 13: [[1, 2]], 14: [[2, 3]] };
    for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) { const c = (v(x, y) > 0 ? 8 : 0) | (v(x + 1, y) > 0 ? 4 : 0) | (v(x + 1, y + 1) > 0 ? 2 : 0) | (v(x, y + 1) > 0 ? 1 : 0); if (T[c]) for (const [a, b] of T[c]) { const p = E[a](x, y), q = E[b](x, y); next.set(key(p), [p, q]); } }
    const out = []; while (next.size) { let [k0, [p, q]] = next.entries().next().value; const L = [p]; next.delete(k0); while (q && key(q) !== k0) { L.push(q); const n = next.get(key(q)); if (!n) break; next.delete(key(q)); q = n[1]; } if (L.length > 6) out.push(thin(L.map(([x, y]) => [(x + 0.5) / k, (y + 0.5) / k]), 0.12)); } return out;
  }
  function thin(P, tol) { // drop the points a straight line doesn't need
    const keep = new Uint8Array(P.length), go = (a, b) => { let m = 0, k = 0; const [x, y] = P[a], dx = P[b][0] - x, dy = P[b][1] - y, l = Math.hypot(dx, dy) || 1e-9; for (let i = a + 1; i < b; i++) { const d = l < 1e-6 ? Math.hypot(P[i][0] - x, P[i][1] - y) : Math.abs((P[i][0] - x) * dy - (P[i][1] - y) * dx) / l; if (d > m) { m = d; k = i; } } if (m > tol) { keep[k] = 1; go(a, k); go(k, b); } }, n = P.length - 1, half = n >> 1; keep[0] = keep[n] = keep[half] = 1; go(0, half); go(half, n); return P.filter((_, i) => keep[i]);
  }
  const groundOf = (k) => { if (!k.ground || !SG.cuts[k.ground]) return []; let L = SG.cuts[k.ground](k); if (!Array.isArray(L)) L = L.panes; return L.map((p) => ({ ...p, c: p.c === null || k.ground === "plain" ? 0 : p.c, small: false })); }; // what's behind letters and drawings
  /* text in glass. The words stay in the page, only see-through, so they can still be read out, selected and found. */
  function letters(k) {
    const { el, w, h, dpr, rnd } = k, cs = getComputedStyle(el), base = el.getBoundingClientRect(), sx = el.offsetWidth / (base.width || 1), s = Math.min(3, Math.max(2, dpr)), x = scrap(w * s, h * s), marks = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), R = document.createRange();
    let node; while ((node = walk.nextNode())) { const st = getComputedStyle(node.parentElement), up = st.textTransform === "uppercase"; for (let i = 0; i < node.length; i++) { const ch = node.data[i]; if (!ch.trim()) continue; R.setStart(node, i); R.setEnd(node, i + 1); const r = R.getClientRects()[0]; if (r) marks.push({ ch: up ? ch.toUpperCase() : ch, x: (r.left - base.left) * sx, y: (r.top - base.top) * sx, h: r.height * sx, font: `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}` }); } }
    x.scale(s, s); x.textBaseline = "alphabetic"; marks.forEach((m) => { x.font = m.font; const b = x.measureText(m.ch); m.y += (m.h - b.fontBoundingBoxAscent - b.fontBoundingBoxDescent) / 2 + b.fontBoundingBoxAscent; x.fillText(m.ch, m.x, m.y); });
    const mask = x.getImageData(0, 0, x.canvas.width, x.canvas.height), over = (px, py) => { const i = (Math.round(py * s) * mask.width + Math.round(px * s)) * 4 + 3; return mask.data[i] > 127; };
    const ground = groundOf(k);
    return { panes: [...ground, ...marks.map((m, i) => ({ mark: m, poly: box(m.x, m.y - m.h * 0.6, m.h * 0.5, m.h * 0.7), c: 1 + (i % Math.max(1, k.pals - 1)), quiet: true, s: i }))], lines: trace(mask.data, mask.width, mask.height, s), over, bare: !ground.length };
  }
  /* any inline <svg>: each filled shape becomes a piece of glass in that colour, each stroke-only line becomes lead */
  function art(k) {
    const svg = k.el.matches("svg") ? k.el : k.el.querySelector("svg"); if (!svg) return { panes: [] }; const B = k.el.getBoundingClientRect(), sc = k.el.offsetWidth / (B.width || 1) || 1, panes = [], lines = [];
    for (const g of svg.querySelectorAll("path, rect, circle, ellipse, polygon, polyline, line")) { if (g.closest("defs, clipPath, mask")) continue; const cs = getComputedStyle(g), M = g.getScreenCTM(), T = (p) => { const q = p.matrixTransform(M); return [(q.x - B.left) * sc, (q.y - B.top) * sc]; }, subs = []; let from = 0;
      const parts = g.matches("path") ? (g.getAttribute("d").match(/[Mm][^Mm]*/g) || []) : [null]; let d = "";
      for (const part of parts) { let to; if (part) { d += part; const t = document.createElementNS("http://www.w3.org/2000/svg", "path"); t.setAttribute("d", d); to = t.getTotalLength(); } else to = g.getTotalLength(); const len = to - from, n = Math.max(3, Math.min(600, Math.ceil((len * Math.abs(M.a || M.b)) / 2.5))); if (len > 0.01) subs.push(thin(Array.from({ length: n + 1 }, (_, i) => T(g.getPointAtLength(from + Math.min(len * 0.99999, (len * i) / n) + (part && from ? 1e-3 : 0)))), 0.06)); from = to; }
      const fill = cs.fill !== "none" && !g.matches("line, polyline"); if (fill && subs.length) panes.push({ poly: subs[0], more: subs.slice(1), rgb: colour(cs.fill), glass: g.dataset.glass, quiet: g.dataset.lead === "none", crown: g.dataset.glass === "crown", child: g.closest("a, button") || undefined }); else if (cs.stroke !== "none") lines.push(...subs.map((s) => Object.assign(s, { open: true }))); }
    const under = groundOf(k); if (under.length) panes.forEach((p) => { p.over = !p.quiet; }); return { panes: [...under, ...panes], lines, bare: !under.length };
  }
  /* join the two neighbours most alike, again and again, until the pieces are the size asked for. Plain sky ends up in big pieces and faces in small ones. */
  function join(lab, L, W, H, T) {
    const N = W * H, id = new Int32Array(N).fill(-1), A = []; // the patches, each in one bit
    for (let o = 0; o < N; o++) { if (id[o] >= 0) continue; const me = A.length, q = [o], a = { n: 0, c: [0, 0, 0], edge: 0, by: new Map(), v: 0 }; id[o] = me; A.push(a); for (let i = 0; i < q.length; i++) { const p = q[i], x = p % W; a.n++; for (let k = 0; k < 3; k++) a.c[k] += L[p * 3 + k]; for (const t of [x ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W]) if (t >= 0 && t < N && id[t] < 0 && lab[t] === lab[o]) { id[t] = me; q.push(t); } } }
    const touch = (a, b) => { A[a].by.set(b, (A[a].by.get(b) || 0) + 1); A[b].by.set(a, (A[b].by.get(a) || 0) + 1); A[a].edge++; A[b].edge++; };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * W + x; if (x < W - 1 && id[o] !== id[o + 1]) touch(id[o], id[o + 1]); if (y < H - 1 && id[o] !== id[o + W]) touch(id[o], id[o + W]); }
    const big = T * T, up = A.map((_, i) => i), heap = [], less = (i, j) => heap[i][0] < heap[j][0], swap = (i, j) => { const t = heap[i]; heap[i] = heap[j]; heap[j] = t; };
    const push = (e) => { heap.push(e); let i = heap.length - 1; while (i && less(i, (i - 1) >> 1)) { swap(i, (i - 1) >> 1); i = (i - 1) >> 1; } }, pop = () => { const e = heap[0], z = heap.pop(); if (heap.length) { heap[0] = z; let i = 0; while (true) { let m = i; for (const c of [i * 2 + 1, i * 2 + 2]) if (c < heap.length && less(c, m)) m = c; if (m === i) break; swap(i, m); i = m; } } return e; };
    const offer = (a, b) => { const p = A[a], q = A[b], n = p.n + q.n; if (n > big * 7) return; let d = 0; for (let k = 0; k < 3; k++) d += (p.c[k] / p.n - q.c[k] / q.n) ** 2; const e = p.edge + q.edge - 2 * p.by.get(b), round = Math.max(0, (e * e) / (n * 16) - 1); push([((p.n * q.n) / (n * big)) * (d + 0.0011 * round + 0.00035 * (n / big)), a, b, p.v, q.v]); }; // alike in colour, and a shape you could cut
    A.forEach((p, a) => p.by.forEach((_, b) => { if (a < b) offer(a, b); }));
    let left = A.length; const want = N / big; while (left > want && heap.length) { const [, a, b, va, vb] = pop(), p = A[a], q = A[b]; if (!p || !q || p.v !== va || q.v !== vb) continue; const s = p.by.get(b); p.edge += q.edge - 2 * s; p.n += q.n; for (let k = 0; k < 3; k++) p.c[k] += q.c[k]; p.v++; p.by.delete(b); q.by.forEach((n, c) => { if (c === a) return; A[c].by.delete(b); A[c].by.set(a, (A[c].by.get(a) || 0) + n); p.by.set(c, (p.by.get(c) || 0) + n); }); A[b] = null; up[b] = a; left--; p.by.forEach((_, c) => offer(a, c)); }
    const root_ = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }; for (let o = 0; o < N; o++) lab[o] = root_(id[o]);
  }
  /* any picture: sorted into patches of near enough one colour, then cut along the joins */
  function picture(k) {
    const { el, w, h, size } = k, img = el.querySelector("img, canvas:not(.sg-glass, .sg-cast), video"); if (!img || (img.complete === false) || (img.tagName === "IMG" && !img.naturalWidth)) return null;
    const iw = img.naturalWidth || img.videoWidth || img.width, ih = img.naturalHeight || img.videoHeight || img.height, q = Math.min(1, Math.sqrt(110000 / (w * h))), W = Math.max(8, Math.round(w * q)), H = Math.max(8, Math.round(h * q)), x = scrap(W, H), z = Math.max(w / iw, h / ih); x.imageSmoothingQuality = "high"; x.drawImage(img, (W - iw * z * q) / 2, (H - ih * z * q) / 2, iw * z * q, ih * z * q);
    let D; try { D = x.getImageData(0, 0, W, H).data; } catch { console.warn("stained-glass: that picture is from another site and won't let itself be read. Serve it from yours, or add crossorigin.", img); el.dataset.sgBare = ""; return { panes: [], lines: SG.cuts.crazy(k).map((p) => p.poly) }; } delete el.dataset.sgBare;
    const T = Math.max(5, size * q), S = Math.max(3.5, T * 0.5), nx = Math.max(2, Math.round(W / S)), ny = Math.max(2, Math.round(H / S)), C = []; const L = new Float32Array(W * H * 3); for (let i = 0; i < W * H; i++) { const r = Math.cbrt(lin(D[i * 4] / 255)), g = Math.cbrt(lin(D[i * 4 + 1] / 255)), b = Math.cbrt(lin(D[i * 4 + 2] / 255)); L[i * 3] = 0.3 * r + 0.6 * g + 0.1 * b; L[i * 3 + 1] = (r - g) * 1.5; L[i * 3 + 2] = (0.5 * (r + g) - b) * 0.9; }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = Math.round(((i + (j % 2 ? 0.7 : 0.3)) / nx) * (W - 1)), b = Math.round(((j + 0.5) / ny) * (H - 1)), o = (b * W + a) * 3; C.push([a, b, L[o], L[o + 1], L[o + 2]]); }
    const lab = new Int32Array(W * H), dist = new Float32Array(W * H), wt = (0.16 / S) ** 2; for (let it = 0; it < 7; it++) { dist.fill(1e9); C.forEach(([a, b, l, u, v], c) => { for (let y = Math.max(0, (b - S * 1.6) | 0); y < Math.min(H, b + S * 1.6); y++) for (let X = Math.max(0, (a - S * 1.6) | 0); X < Math.min(W, a + S * 1.6); X++) { const o = y * W + X, e = (L[o * 3] - l) ** 2 + (L[o * 3 + 1] - u) ** 2 + (L[o * 3 + 2] - v) ** 2 + wt * ((X - a) ** 2 + (y - b) ** 2); if (e < dist[o]) { dist[o] = e; lab[o] = c; } } }); const sum = C.map(() => [0, 0, 0, 0, 0, 0]); for (let o = 0; o < W * H; o++) { const s = sum[lab[o]]; s[0] += o % W; s[1] += (o / W) | 0; s[2] += L[o * 3]; s[3] += L[o * 3 + 1]; s[4] += L[o * 3 + 2]; s[5]++; } sum.forEach((s, i) => { if (s[5]) C[i] = [s[0] / s[5], s[1] / s[5], s[2] / s[5], s[3] / s[5], s[4] / s[5]]; }); }
    join(lab, L, W, H, T);
    for (let it = 0; it < 4; it++) { const src = lab.slice(), l = new Int32Array(25), c = new Uint8Array(25); for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const o = y * W + X, me = src[o]; if ((!X || src[o - 1] === me) && (X === W - 1 || src[o + 1] === me) && (!y || src[o - W] === me) && (y === H - 1 || src[o + W] === me)) continue; let n = 0, best = me, top = 0; for (let j = Math.max(0, y - 2); j <= Math.min(H - 1, y + 2); j++) for (let i = Math.max(0, X - 2); i <= Math.min(W - 1, X + 2); i++) { const v = src[j * W + i]; let e = 0; while (e < n && l[e] !== v) e++; if (e === n) { l[n] = v; c[n++] = 0; } if (++c[e] > top) { top = c[e]; best = v; } } lab[o] = best; } } // smooth the joins
    // bits that came loose get handed to a neighbour
    const seen = new Int32Array(W * H).fill(-1), min = T * T * 0.09; let parts = 0; for (let o = 0; o < W * H; o++) { if (seen[o] >= 0) continue; const q2 = [o], l = lab[o], id = parts++; seen[o] = id; let near = -1; for (let i = 0; i < q2.length; i++) { const p = q2[i], X = p % W; for (const t of [X ? p - 1 : -1, X < W - 1 ? p + 1 : -1, p - W, p + W]) { if (t < 0 || t >= W * H) continue; if (lab[t] === l) { if (seen[t] < 0) { seen[t] = id; q2.push(t); } } else near = lab[t]; } } if (q2.length < min && near >= 0) { q2.forEach((p) => { lab[p] = near; seen[p] = -2; }); } }
    seen.fill(-1); parts = 0; for (let o = 0; o < W * H; o++) { if (seen[o] >= 0) continue; const q2 = [o], l = lab[o], id = parts++; seen[o] = id; for (let i = 0; i < q2.length; i++) { const p = q2[i], X = p % W; for (const t of [X ? p - 1 : -1, X < W - 1 ? p + 1 : -1, p - W, p + W]) if (t >= 0 && t < W * H && seen[t] < 0 && lab[t] === l) { seen[t] = id; q2.push(t); } } }
    // the joins, as chains running from one meeting point to the next, then eased into curves
    const at = (X, y) => (X < 0 || y < 0 || X >= W || y >= H ? -1 : seen[y * W + X]), G = new Map(), link = (a, b, c, d) => { for (const [p, q3] of [[a, b], [b, a]]) { if (!G.has(p)) G.set(p, []); G.get(p).push([q3, c, d]); } }, K = (X, y) => y * (W + 1) + X;
    for (let y = 0; y <= H; y++) for (let X = 0; X <= W; X++) { if (X < W && at(X, y) !== at(X, y - 1)) link(K(X, y), K(X + 1, y), at(X, y), at(X, y - 1)); if (y < H && at(X, y) !== at(X - 1, y)) link(K(X, y), K(X, y + 1), at(X, y), at(X - 1, y)); }
    const chains = [], used = new Set(), ek = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`), run = (a, e) => { const P = [a]; let p = a, n = e[0]; used.add(ek(p, n)); while (true) { P.push(n); const L2 = G.get(n); if (L2.length !== 2 || n === a) break; const f = L2[0][0] === p ? L2[1] : L2[0]; if (used.has(ek(n, f[0]))) break; p = n; n = f[0]; used.add(ek(p, n)); } let Q = P.map((v) => [v % (W + 1), (v / (W + 1)) | 0]); const ring = P[0] === P.at(-1), edge = e[1] < 0 || e[2] < 0; if (!edge) for (let i = 0; i < 6; i++) Q = Q.map((p2, j) => { const l = j ? Q[j - 1] : ring ? Q.at(-2) : null, r = j < Q.length - 1 ? Q[j + 1] : ring ? Q[1] : null; return l && r ? [(l[0] + r[0]) / 4 + p2[0] / 2, (l[1] + r[1]) / 4 + p2[1] / 2] : p2; }); chains.push({ P, Q: edge ? thin(Q, 0.01) : thin(Q, 0.12), a: e[1], b: e[2], ring, edge }); };
    for (const [n, L2] of G) if (L2.length !== 2) for (const e of L2) if (!used.has(ek(n, e[0]))) run(n, e); for (const [n, L2] of G) for (const e of L2) if (!used.has(ek(n, e[0]))) run(n, e);
    const mean = Array.from({ length: parts }, () => [0, 0, 0, 0, 0]); for (let o = 0; o < W * H; o++) { const m = mean[seen[o]]; m[0] += lin(D[o * 4] / 255); m[1] += lin(D[o * 4 + 1] / 255); m[2] += lin(D[o * 4 + 2] / 255); m[3]++; }
    const panes = []; for (let l = 0; l < parts; l++) { const own = chains.filter((c) => c.a === l || c.b === l), left = new Set(own), loops = []; while (left.size) { const c = left.values().next().value; left.delete(c); let L3 = [...c.Q], end = c.P.at(-1); const st = c.P[0]; let guard = 0; while (end !== st && guard++ < 200) { let hit = null; for (const d of left) if (d.P[0] === end || d.P.at(-1) === end) { hit = d; break; } if (!hit) break; left.delete(hit); const f = hit.P[0] === end; L3.push(...(f ? hit.Q : [...hit.Q].reverse()).slice(1)); end = f ? hit.P.at(-1) : hit.P[0]; } if (L3.length > 2) loops.push(L3.map(([a, b]) => [(a / W) * w, (b / H) * h])); } loops.sort((a, b) => b.length - a.length); if (!loops.length) continue;
      let c = mean[l].slice(0, 3).map((v) => v / mean[l][3]); const Y = lum(c); c = c.map((v) => clamp(Y + (v - Y) * k.vivid, 0.004, 0.97)); panes.push({ poly: loops[0], more: loops.slice(1), rgb: c.map((v) => Math.min(0.97, v * 1.12)), quiet: true, exact: true }); }
    // what's left over is painted on, the way faces and folds are
    const fine = scrap(W, H), I = fine.createImageData(W, H), Y = new Float32Array(W * H), dark = mean.map((m) => lum(m) / m[3]); for (let o = 0; o < W * H; o++) Y[o] = lum([lin(D[o * 4] / 255), lin(D[o * 4 + 1] / 255), lin(D[o * 4 + 2] / 255)]);
    for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { const o = y * W + X, a = X ? 1 : 0, b = X < W - 1 ? 1 : 0, c = y ? W : 0, d = y < H - 1 ? W : 0, near = (Y[o] * 2 + Y[o - a] + Y[o + b] + Y[o - c] + Y[o + d]) / 6, v = 1 - Math.pow(clamp((near + 0.01) / (dark[seen[o]] + 0.01), 0, 1), 0.85); I.data[o * 4] = I.data[o * 4 + 1] = I.data[o * 4 + 2] = clamp((v - 0.14) * 1.1, 0, 0.85) * 255; I.data[o * 4 + 3] = 255; } fine.putImageData(I, 0, 0);
    return { panes, lines: chains.filter((c) => !c.edge).map((c) => Object.assign(c.Q.map(([a, b]) => [(a / W) * w, (b / H) * h]), { open: true })), paint: fine.canvas };
  }

  /* little things painted on the glass */
  const MOTIF = {
    daisy(x, r) { for (let i = 0; i < 8; i++) { x.rotate(TAU / 8); x.beginPath(); x.ellipse(0, -r * 0.62, r * 0.15, r * 0.3, 0, 0, TAU); x.stroke(); } x.beginPath(); x.arc(0, 0, r * 0.2, 0, TAU); x.fill(); },
    star(x, r) { x.beginPath(); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12 - TAU / 4, q = i % 2 ? r * 0.26 : r * 0.85; x[i ? "lineTo" : "moveTo"](Math.cos(a) * q, Math.sin(a) * q); } x.closePath(); x.stroke(); x.beginPath(); x.arc(0, 0, r * 0.12, 0, TAU); x.fill(); },
    leaf(x, r) { x.beginPath(); x.moveTo(0, r); x.lineTo(0, -r * 0.8); x.stroke(); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const y = r * (0.55 - i * 0.5), q = r * (0.62 - i * 0.12); x.beginPath(); x.moveTo(0, y); x.quadraticCurveTo(s * q * 0.8, y + q * 0.1, s * q * 0.8, y - q * 0.62); x.quadraticCurveTo(s * q * 0.1, y - q * 0.5, 0, y); x.stroke(); } },
    fleur(x, r) { for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * r * 0.12, r * 0.25); x.bezierCurveTo(s * r * 0.3, -r * 0.35, s * r * 0.95, -r * 0.5, s * r * 0.72, r * 0.12); x.stroke(); x.beginPath(); x.moveTo(s * r * 0.1, r * 0.35); x.quadraticCurveTo(s * r * 0.2, r * 0.75, s * r * 0.5, r * 0.8); x.stroke(); } x.beginPath(); x.moveTo(0, -r * 0.95); x.quadraticCurveTo(r * 0.42, -r * 0.35, r * 0.1, r * 0.25); x.lineTo(-r * 0.1, r * 0.25); x.quadraticCurveTo(-r * 0.42, -r * 0.35, 0, -r * 0.95); x.fill(); x.fillRect(-r * 0.36, r * 0.24, r * 0.72, r * 0.13); x.beginPath(); x.moveTo(0, r * 0.35); x.lineTo(0, r * 0.95); x.stroke(); },
  };

  /* ------------------------------------------------------------------ one window */

  const NUM = (cs, n, d) => { const v = parseFloat(cs.getPropertyValue(n)); return Number.isFinite(v) ? v : d; };
  const STR = (cs, n, d) => cs.getPropertyValue(n).trim() || d;
  let count = 0;

  class Window {
    constructor(el) {
      this.el = el; this.n = count++; this.stale = this.dirty = true; this.seen = false; this.awake = 0;
      this.view = document.createElement("canvas"); this.view.className = "sg-glass"; this.view.setAttribute("aria-hidden", "true"); this.pen = this.view.getContext("2d");
      el.append(this.view); sizes.observe(el); sight.observe(el);
      el.querySelectorAll("img").forEach((i) => { if (!i.complete) i.addEventListener("load", () => { this.key = ""; this.stale = true; wake(); }, { once: true }); });
    }
    leave() { sizes.unobserve(this.el); sight.unobserve(this.el); this.free(); this.view.remove(); this.shade?.remove(); }
    free() { if (this.t) Object.values(this.t).forEach((t) => gl.deleteTexture(t)); this.t = null; this.key = ""; }
    kids() { return [...this.el.children].filter((c) => !c.matches(".sg-glass, .sg-cast, script, style, [hidden], [data-sg-skip]")); }

    read() {
      const el = this.el, cs = getComputedStyle(el), w = el.offsetWidth ?? el.clientWidth, h = el.offsetHeight ?? el.clientHeight, cut = el.dataset.sg || STR(cs, "--sg-cut", "plain"), range = el.querySelector('input[type="range"]'), box_ = el.querySelector('input[type="checkbox"]');
      let value = NUM(cs, "--sg-value", 0); if (range) value = (range.value - range.min) / ((range.max || 100) - range.min || 1); this.aim = value; if (this.value === undefined || !["slide", "fanlight"].includes(cut) || range || STILL.matches) this.value = value;
      const list = STR(cs, "--sg-colours", ""), all = list ? list.split(/,(?![^(]*\))/) : [1, 2, 3, 4, 5, 6].map((i) => STR(cs, `--sg-${i}`, "#ccc")), use = STR(cs, "--sg-use", "").split(/[\s,]+/).filter(Boolean), pal = (use.length ? use.map((i) => all[i - 1] || i) : all).map((c) => colour(c.trim()));
      const frame = STR(cs, "--sg-frame-kind", "none"), fw = frame === "none" ? 0 : NUM(cs, "--sg-frame", 16), lead = NUM(cs, "--sg-lead", 5), rim = NUM(cs, "--sg-rim", lead * 1.35);
      this.o = { w, h, cut, pal, value: this.value, glass: STR(cs, "--sg-glass", "antique").split(/[\s,]+/), size: NUM(cs, "--sg-size", 60), lead, rim, fw, frame, frameC: colour(STR(cs, "--sg-frame-colour", FRAME_COLOUR[frame] || "#888")), came: CAMES[STR(cs, "--sg-came", "lead")] || CAMES.lead, shape: SG.shapes[STR(cs, "--sg-shape", "rect")] ? STR(cs, "--sg-shape", "rect") : "rect", radius: parseFloat(cs.borderTopLeftRadius) || 0, accent: NUM(cs, "--sg-accent", 0.22), seed: NUM(cs, "--sg-seed", 0) || this.n * 7 + 3, lit: NUM(cs, "--sg-lit", 1), dim: NUM(cs, "--sg-dim", 0.3), scale: NUM(cs, "--sg-scale", 1), cast: NUM(cs, "--sg-cast", 0), on: STR(cs, "--sg-on", ""), paint: STR(cs, "--sg-paint", "none"), ground: STR(cs, "--sg-ground", ""), vary: NUM(cs, "--sg-vary", 0.2), vivid: NUM(cs, "--sg-vivid", 1.45), bend: NUM(cs, "--sg-bend", 1), calm: clamp(NUM(cs, "--sg-calm", 0), 0, 1), ink: STR(cs, "--sg-ink", "auto") };
      if (cs.borderTopLeftRadius.includes("%")) this.o.radius = (parseFloat(cs.borderTopLeftRadius) / 100) * Math.min(w, h); this.checks = !!box_;
      const kids = ["fit", "lancets", "rose"].includes(cut) ? this.kids() : [], o = this.o; this.kin = kids;
      const text = cut === "letters" ? el.textContent + cs.fontFamily + cs.fontSize + cs.fontWeight + fontsIn : "";
      return [w, h, cut, o.size, lead, rim, o.fw, o.frame, o.shape, o.radius, o.seed, o.ground, o.paint, o.dpr = this.dpr(w, h), ["slide", "fanlight"].includes(cut) ? this.value.toFixed(4) : "", kids.map((k) => [k.offsetLeft, k.offsetTop, k.offsetWidth, k.offsetHeight]).join(), text, cut === "letters" ? pal.length : 0].join("|");
    }
    dpr(w, h) { return Math.min(Math.min(devicePixelRatio || 1, 2) * SG.quality, Math.sqrt(7e6 / Math.max(1, w * h))); }

    /* work out the pieces and send them to the graphics card */
    cut() {
      const o = this.o, { w, h, dpr } = o, inset = o.fw + (o.rim ? o.rim * 0.5 : 0), rnd = dice(o.seed * 7919 + 11), k = { ...o, el: this.el, rnd, inset, kids: this.kin, pals: o.pal.length, value: this.value };
      let made = o.cut === "letters" ? letters(k) : o.cut === "art" ? art(k) : o.cut === "picture" ? picture(k) : (SG.cuts[o.cut] || SG.cuts.plain)(k); if (!made) return false; if (Array.isArray(made)) made = { panes: made, edge: made.edge };
      const outline = made.bare ? null : o.cut === "slide" ? SG.shapes.rect(w, h, inset, h) : made.edge && o.shape === "rect" ? made.edge : SG.shapes[o.shape](w, h, inset, o.radius), S = [], J = new Map(), done = new Set(), hw = o.lead / 2, near = (a) => `${Math.round(a[0] * 4)},${Math.round(a[1] * 4)}`, r4 = (a) => `${Math.round(a[0] * 2)},${Math.round(a[1] * 2)}`;
      const add = (a, b, half, kind = 0) => { S.push(a[0], a[1], b[0], b[1], half, kind === 1 ? Math.max(half + 26, o.fw + 3) : half + 26, kind); }, meet = (p, n = 1) => { const q = r4(p), e = J.get(q); if (e) e[2] += n; else J.set(q, [p[0], p[1], n]); };
      const seg = (a, b, half) => { const m = near(a), n = near(b), q = m < n ? m + n : n + m; if (m === n || done.has(q)) return; done.add(q); // cut each strip where it leaves the window
        if (!outline) { add(a, b, half); meet(a); meet(b); return; }
        const ts = [0, 1]; for (let i = 0; i < outline.length; i++) { const c = outline[i], d = outline[(i + 1) % outline.length], x = b[0] - a[0], y = b[1] - a[1], u = d[0] - c[0], v = d[1] - c[1], z = x * v - y * u; if (Math.abs(z) < 1e-9) continue; const t = ((c[0] - a[0]) * v - (c[1] - a[1]) * u) / z, s = ((c[0] - a[0]) * y - (c[1] - a[1]) * x) / z; if (t > 0 && t < 1 && s >= 0 && s <= 1) ts.push(t); }
        ts.sort((p, q2) => p - q2); for (let i = 0; i < ts.length - 1; i++) { const t0 = ts[i], t1 = ts[i + 1], tm = (t0 + t1) / 2, P0 = [mix(a[0], b[0], t0), mix(a[1], b[1], t0)], P1 = [mix(a[0], b[0], t1), mix(a[1], b[1], t1)]; if (t1 - t0 < 1e-6 || !inside(outline, mix(a[0], b[0], tm), mix(a[1], b[1], tm))) continue; add(P0, P1, half); meet(P0, t0 > 0 ? 3 : 1); meet(P1, t1 < 1 ? 3 : 1); } };
      const walk = (P, half, open) => { for (let i = 0; i < P.length - (open ? 1 : 0); i++) seg(P[i], P[(i + 1) % P.length], half); };
      if (o.lead > 0) { const tops = made.panes.filter((p) => p.round || p.crown || p.knob || p.over);
        for (const p of made.panes) { if (p.quiet) continue; const above = tops.filter((q) => q !== p && made.panes.indexOf(q) > made.panes.indexOf(p)); let poly = p.poly;
          if (above.length || made.over) { const cutUp = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(l / (made.over ? 1.5 : 2.5))); let st = null; for (let q = 0; q < n; q++) { const t0 = q / n, t1 = (q + 1) / n, x = mix(a[0], b[0], (t0 + t1) / 2), y = mix(a[1], b[1], (t0 + t1) / 2), hid = above.some((s) => inside(s.poly, x, y)) || made.over?.(x, y); if (!hid && st === null) st = t0; if (st !== null && (hid || q === n - 1)) { const e = hid ? t0 : 1; cutUp.push([[mix(a[0], b[0], st), mix(a[1], b[1], st)], [mix(a[0], b[0], e), mix(a[1], b[1], e)]]); st = null; } } } cutUp.forEach(([a, b]) => seg(a, b, hw)); }
          else walk(poly, hw); (p.more || []).forEach((m) => walk(m, hw)); }
        (made.lines || []).forEach((l) => walk(l, hw, l.open)); }
      if (outline && (o.rim > 0 || o.fw)) outline.forEach((a, i) => add(a, outline[(i + 1) % outline.length], Math.max(0.01, o.rim / 2), 1));
      if (o.lead > 2.2) J.forEach(([x, y, n]) => { if (n >= 3) S.push(x, y, x, y, hw * 1.2 + 0.3, hw * 2.6 + 3, 2); });
      // which piece is under each pixel
      const s = w * h * dpr * dpr > 1.6e6 ? Math.max(1, dpr * 0.6) : dpr, W = Math.max(1, Math.round(w * s)), H = Math.max(1, Math.round(h * s)), x = scrap(W, H); x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.scale(W / w, H / h); if (outline) { x.beginPath(); outline.forEach(([a, b], i) => x[i ? "lineTo" : "moveTo"](a, b)); x.closePath(); x.clip(); }
      this.panes = made.panes.slice(0, 65000); this.panes.forEach((p, i) => { const id = i + 1; x.fillStyle = `rgb(${id & 255},${id >> 8},0)`; if (p.mark) { x.font = p.mark.font; x.fillText(p.mark.ch, p.mark.x, p.mark.y); } else { x.beginPath(); [p.poly, ...(p.more || [])].forEach((P2) => { P2.forEach(([a, b], j) => x[j ? "lineTo" : "moveTo"](a, b)); x.closePath(); }); x.fill("evenodd"); } p.mid = middle(p.poly); });
      // what's painted on
      let ink = null; if (made.paint) ink = made.paint; else if (!["none", "edge", "black"].includes(o.paint)) { const y = scrap(w * dpr, h * dpr); y.fillStyle = "#000"; y.fillRect(0, 0, 1e5, 1e5); y.scale(dpr, dpr); y.fillStyle = y.strokeStyle = "#fff"; if (MOTIF[o.paint]) { this.panes.forEach((p) => { if (!p.motif) return; const [a, b, r] = p.mid; y.save(); y.translate(a, b); y.lineWidth = Math.max(1, r * 0.075); y.lineCap = y.lineJoin = "round"; MOTIF[o.paint](y, r * 0.54); y.restore(); }); } ink = y.canvas; }
      this.send(x.canvas, new Float32Array(S), ink); this.hasInk = !!ink; this.outline = outline; this.ready = true; return true;
    }
    send(ids, S, ink) {
      const { w, h, dpr } = this.o, W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr)); if (this.t) Object.values(this.t).forEach((t) => gl.deleteTexture(t)); this.t = {}; gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.activeTexture(gl.TEXTURE0);
      this.t.id = tex(gl.NEAREST, gl.NEAREST); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, ids); if (ink) { this.t.paint = tex(gl.LINEAR, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, ink); } gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      this.t.field = tex(gl.LINEAR, gl.LINEAR); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.t.field, 0); gl.viewport(0, 0, W, H); gl.clearColor(64, 64, 64, 64); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendEquation(gl.MIN); gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(P.line.p); gl.uniform2f(P.line.u("uSize"), w, h); gl.bindVertexArray(lineVao); gl.bindBuffer(gl.ARRAY_BUFFER, lines); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STREAM_DRAW); if (S.length) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, S.length / 7); gl.disable(gl.BLEND); gl.blendEquation(gl.FUNC_ADD);
      const gw = Math.max(2, Math.ceil(w / 3)), gh = Math.max(2, Math.ceil(h / 3)); this.g = [gw, gh]; this.t.glow = tex(gl.LINEAR_MIPMAP_LINEAR, gl.LINEAR); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(gw, gh))) + 1, gl.RGBA16F, gw, gh); this.t.table = tex(gl.NEAREST, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      this.W = W; this.H = H; if (this.view.width !== W || this.view.height !== H) { this.view.width = W; this.view.height = H; }
    }

    /* choose the colour and the kind of glass for each piece */
    glaze() {
      const o = this.o, n = this.panes.length + 1, rows = Math.ceil(n / 341), T = new Float32Array(341 * 3 * rows * 4), rnd = dice(o.seed * 131 + 5), pal = o.pal, inks = (this.inks = new Map());
      this.panes.forEach((p, i) => { const r = [rnd(), rnd(), rnd(), rnd(), rnd(), rnd(), rnd()], at = (i + 1) * 12; let ci = p.c; if (ci === null || ci === undefined) { if (p.child) ci = 1 + ((p.s || 0) % Math.max(1, pal.length - 1)); else if (p.band !== undefined) ci = Math.min(pal.length - 1, Math.floor(clamp(p.band + (r[0] - 0.5) * 0.3, 0, 0.999) * pal.length)); else ci = r[0] < (p.small ? Math.max(o.accent, 0.5) : o.accent) && pal.length > 1 ? 1 + Math.floor(r[1] * (pal.length - 1)) : 0; }
        if (o.cut === "steps" && p.step >= this.value) ci = 0;
        let c = p.rgb || pal[ci % pal.length], lit = o.lit, g = p.glass || o.glass[p.field ? 0 : o.glass.length > 1 ? (p.field === undefined && o.cut === "border" ? 1 : Math.floor(r[2] * o.glass.length)) : 0];
        if (p.child) { const cs = getComputedStyle(p.child), own = cs.getPropertyValue("--sg-colour").trim(); if (own) c = colour(own); lit = NUM(cs, "--sg-lit", 1) * o.lit; } if (p.step !== undefined) lit *= p.step < this.value || (p.step === 0 && o.cut === "slide") ? 1 : o.dim; if (p.knob) lit *= 1.35; if (o.paint === "black" && !p.mark && !p.rgb) lit *= 0.045;
        const vary = p.mark ? o.vary * 0.3 : o.vary, v = 1 + (r[3] - 0.5) * 2 * vary, d = p.field ? 0 : (r[4] - 0.5) * vary; c = [c[0] * (v + d), c[1] * v, c[2] * (v - d)]; const crown = p.crown || g === "crown", gi = GLASS.indexOf(g);
        const says = o.ink !== "auto" ? null : p.child || (p.field || (this.panes.length === 1 && o.cut !== "letters") ? this.el : null); if (says) lit = this.settle(says, c, lit);
        T.set([...c.map((q) => clamp(q, 0.001, 0.985)), lit, gi < 0 ? 1 : gi, p.turn !== undefined ? p.turn : g === "reeded" ? 0 : p.exact ? (r[5] - 0.5) * 0.5 : r[5] * TAU, r[5] * 9.7, r[6] * 9.3, p.mid[0], p.mid[1], Math.max(4, p.mid[2]), crown ? 1 : 0], at); });
      if (o.ink === "auto" && !inks.size && !["letters", "art", "picture"].includes(o.cut)) { const m = [0, 0, 0]; this.panes.forEach((p, i) => { for (let q = 0; q < 3; q++) m[q] += T[(i + 1) * 12 + q] / this.panes.length; }); this.settle(this.el, m, o.lit); }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.t.table); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 341 * 3, rows, 0, gl.RGBA, gl.FLOAT, T);
      const u = P.glow.u; gl.useProgram(P.glow.p); gl.bindVertexArray(quadVao); gl.uniform2f(u("uSize"), o.w, o.h); bind(0, this.t.id); bind(1, this.t.table); bind(2, this.t.field); gl.uniform1i(u("uId"), 0); gl.uniform1i(u("uTable"), 1); gl.uniform1i(u("uField"), 2); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.t.glow, 0); gl.viewport(0, 0, ...this.g); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindFramebuffer(gl.FRAMEBUFFER, null); bind(3, this.t.glow); gl.generateMipmap(gl.TEXTURE_2D); this.write();
    }
    /* Dark letters on pale glass, pale letters on dark glass. Where a colour is in between, the light behind it is nudged until the letters read. */
    settle(el, c, lit) {
      const L = [0, 1, 2].map((i) => (sky.top[i] + sky.low[i]) * 0.5 * 0.95 + sky.sun[i] * sky.power * 0.14 + sky.lamp[i]), bright = (l) => lum(c.map((v, i) => 1 - Math.exp(-1.42 * L[i] * l * Math.pow(Math.max(v, 0.0015), 1.28)))) + 0.05, pale = 1.01 / bright(lit), dark = bright(lit) / 0.058;
      let ink = pale > dark ? "light" : "dark"; const was = el.dataset.sgInk; if (was && was !== ink && Math.max(pale, dark) < Math.min(pale, dark) * 2) ink = was; // don't flip for a small change, such as hover
      for (let i = 0; i < 16 && (ink === "light" ? 1.01 / bright(lit) : bright(lit) / 0.058) < 6; i++) lit *= ink === "light" ? 0.94 : 1.07;
      this.inks.set(el, ink); return lit;
    }
    write() { this.inks?.forEach((ink, el) => { if (el.dataset.sgInk !== ink) el.dataset.sgInk = ink; }); }

    draw(rect) {
      const o = this.o, u = P.win.u; fit(this.W, this.H); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.W, this.H); gl.disable(gl.BLEND); gl.useProgram(P.win.p); gl.bindVertexArray(quadVao);
      bind(0, this.t.id); bind(1, this.t.table); bind(2, this.t.field); bind(3, this.t.glow); bind(4, sheets, gl.TEXTURE_2D_ARRAY); bind(5, this.t.paint || null); ["uId", "uTable", "uField", "uGlow", "uSheet", "uPaint"].forEach((n, i) => gl.uniform1i(u(n), i));
      gl.uniform2f(u("uSize"), o.w, o.h); gl.uniform2f(u("uFrom"), rect.left, rect.top); gl.uniform2f(u("uView"), innerWidth, innerHeight); gl.uniform1f(u("uPx"), 1 / o.dpr); gl.uniform1f(u("uScale"), o.scale); gl.uniform1f(u("uBendK"), o.bend); gl.uniform1f(u("uBloom"), 0.07); gl.uniform1f(u("uCalm"), o.calm); gl.uniform1f(u("uFrameW"), Math.max(0.01, o.fw)); gl.uniform1i(u("uFrame"), FRAMES[o.frame] || 0); gl.uniform1f(u("uPaintOn"), this.hasInk ? 1 : 0); gl.uniform1f(u("uEdge"), o.paint === "edge" ? 0.92 : 0);
      gl.uniform1f(u("uBox"), o.shape === "rect" && o.radius < 1 ? 1 : 0); gl.uniform1f(u("uInset"), o.fw); gl.uniform3f(u("uSun"), now.x * innerWidth, now.y * innerHeight, sky.power); gl.uniform3fv(u("uSunC"), sky.sun); gl.uniform3fv(u("uTop"), sky.top); gl.uniform3fv(u("uLow"), sky.low); gl.uniform3fv(u("uLamp"), sky.lamp); gl.uniform3fv(u("uRoomC"), sky.room); gl.uniform3fv(u("uFrameC"), o.frameC); gl.uniform4f(u("uMetal"), o.came[0], o.came[1], o.came[2], o.came[3]); gl.uniform2f(u("uMetal2"), o.came[4], o.came[5]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.pen.globalCompositeOperation = "copy"; this.pen.drawImage(board, 0, board.height - this.H, this.W, this.H, 0, 0, this.W, this.H);
      if (o.cast > 0) this.throw(rect); else if (this.shade) { this.shade.remove(); this.shade = null; }
    }
    throw(rect) { // colour on the floor
      const o = this.o, len = clamp(o.h * 0.75, 40, 460), slant = clamp(((rect.left + o.w / 2 - now.x * innerWidth) / innerWidth) * 1.1, -0.8, 0.8) * len, wide = root.clientWidth, most = Math.round(len * 0.8 + o.w * 0.12), pad = Math.round(clamp(rect.left, 0, most)), w = Math.max(2, Math.floor(o.w + pad + clamp(wide - rect.right, 0, most))), k = Math.min(0.5, 700 / w), W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(len * k)), u = P.cast.u;
      if (!this.shade) { this.shade = document.createElement("canvas"); this.shade.className = "sg-cast"; this.shade.setAttribute("aria-hidden", "true"); this.el.append(this.shade); this.ps = this.shade.getContext("2d"); } const s = this.shade; if (s.width !== W || s.height !== H) { s.width = W; s.height = H; Object.assign(s.style, { width: `${w}px`, height: `${len}px`, left: `${-pad}px` }); }
      fit(W, H); gl.viewport(0, 0, W, H); gl.useProgram(P.cast.p); bind(0, this.t.glow); gl.uniform1i(u("uGlow"), 0); gl.uniform2f(u("uSize"), w, len); gl.uniform1f(u("uW"), o.w); gl.uniform1f(u("uPad"), pad); gl.uniform1f(u("uSlant"), slant); gl.uniform1f(u("uPow"), o.cast * clamp(lum(sky.top) + lum(sky.sun) * 0.4 + lum(sky.lamp), 0.2, 1)); gl.uniform1f(u("uDark"), (o.on || pageIs()) === "dark" ? 1 : 0); const m = Math.max(...sky.sun, 0.1); gl.uniform3f(u("uTint"), ...sky.sun.map((v) => mix(1, v / m, 0.6)));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.ps.globalCompositeOperation = "copy"; this.ps.drawImage(board, 0, board.height - H, W, H, 0, 0, W, H);
    }
  }
  const fit = (w, h) => { if (board.width < w || board.height < h) { board.width = Math.max(board.width, w); board.height = Math.max(board.height, h); } };
  const pageIs = () => { for (const e of [document.body, root]) { const c = getComputedStyle(e).backgroundColor; if (!/, 0\)|transparent/.test(c)) return lum(colour(c)) < 0.2 ? "dark" : "light"; } return "light"; };

  /* ------------------------------------------------------------------ running it */

  let ticking = false, fontsIn = 0, moved = true; const now = { x: 0.32, y: 0.22 }, slow = [];
  function wake() { if (!ticking && able) { ticking = true; requestAnimationFrame(frame); } }
  /* A window that's new or changed is drawn straight away. When only the light has moved, the windows take turns, so a
     page full of glass still scrolls smoothly. How many get a turn drops when frames run late and creeps back after. */
  let turns = 9, before = 0;
  function frame(t) {
    ticking = false; let again = false; const gap = t - before; before = t; if (gap < 100) turns = gap > 24 ? Math.max(3, turns * 0.93) : gap < 18.5 ? Math.min(12, turns * 1.02) : turns;
    const g = STILL.matches ? 1 : 1 - Math.pow(0.86, Math.min(gap, 50) / 16.7), dx = SG.sun.x - now.x, dy = SG.sun.y - now.y; if (Math.abs(dx) + Math.abs(dy) > 0.0006) { now.x += dx * g; now.y += dy * g; moved = again = true; }
    if (moved) { SG.windows.forEach((w) => { w.behind = true; }); moved = false; }
    const start = performance.now(), waiting = []; let cuts = 0, spent = 0;
    const paint = (w, r) => { w.draw(r); w.dirty = w.behind = false; w.drawn = t; spent += 0.6 + (w.W * w.H) / 3e5; if (!w.el.hasAttribute("data-sg-on")) w.el.setAttribute("data-sg-on", ""); };
    for (const w of SG.windows.values()) {
      if (!w.seen) continue; const r = w.el.getBoundingClientRect(); if (r.bottom < -80 || r.top > innerHeight + 80 || !r.width) continue;
      if (w.awake > t || w.stale) { if (w.awake > t) again = true; if (!w.t || cuts < 1 || performance.now() - start < 24) { const key = w.read(); if (key !== w.key || !w.t) { cuts++; if (w.o.w < 2 || w.o.h < 2) continue; if (!w.cut()) { w.stale = false; continue; } w.key = key; } if (w.glide()) again = true; w.glaze(); w.stale = false; w.dirty = true; } else { again = true; } }
      if (w.t && w.dirty) paint(w, r); else if (w.t && w.behind) waiting.push([w, r]);
      if (cuts && performance.now() - start > 40) { again = true; break; }
    }
    waiting.sort((a, b) => (a[0].drawn || 0) - (b[0].drawn || 0)); for (const [w, r] of waiting) { if (spent > turns) { again = true; break; } paint(w, r); }
    if (again) wake();
  }
  /* sliders and switches ease to where they're going */
  Window.prototype.glide = function () { if (this.aim === undefined || Math.abs(this.aim - this.value) < 0.002) { this.value = this.aim ?? this.value; return false; } this.value += (this.aim - this.value) * 0.28; this.awake = performance.now() + 60; return true; };

  const sizes = new ResizeObserver((L) => { L.forEach((e) => { const w = SG.windows.get(e.target); if (w) w.stale = true; }); wake(); });
  const sight = new IntersectionObserver((L) => { L.forEach((e) => { const w = SG.windows.get(e.target); if (!w) return; w.seen = e.isIntersecting; if (w.seen) w.dirty = true; else if (w.t && w.W * w.H > 4e5) { w.free(); w.stale = true; } }); wake(); }, { rootMargin: "160px" });
  const told = new WeakSet(), tell = (el, words) => { if (!told.has(el)) { told.add(el); console.warn("stained-glass: " + words, el); } };
  function look(scope = document) { if (!able) return; scope.querySelectorAll?.("[data-sg]").forEach((el) => { if (el.matches("input, textarea, select, img, video, canvas, hr, svg, iframe")) return tell(el, `<${el.localName}> can't hold glass. Wrap it in a <span data-sg>.`); if (el.dataset.sg && !SG.cuts[el.dataset.sg] && !/^(letters|art|picture)$/.test(el.dataset.sg)) tell(el, `there's no cut called "${el.dataset.sg}", so this one is plain.`); if (!SG.windows.has(el)) SG.windows.set(el, new Window(el)); }); SG.windows.forEach((w, el) => { if (!el.isConnected) { w.leave(); SG.windows.delete(el); } }); wake(); }
  const hosts = (e) => { const L = []; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const w = SG.windows.get(n); if (w) L.push(w); } return L; };
  const stir = (e) => { if (e.target?.nodeType !== 1) return; const till = performance.now() + 650; hosts(e.target).forEach((w) => { w.awake = till; }); if (e.type === "change" || e.type === "click") e.target.closest("form, fieldset, nav, [role=radiogroup], [role=tablist]")?.querySelectorAll("[data-sg]").forEach((x) => { const w = SG.windows.get(x); if (w) w.awake = till; }); wake(); };

  function start() {
    if (!able) { root.classList.add("sg-flat"); document.querySelectorAll("[data-sg]").forEach((el) => { const cs = getComputedStyle(el), use = parseInt(cs.getPropertyValue("--sg-use")); if (!use) return; el.style.setProperty("--flat", `var(--sg-${use})`); if (lum(colour(STR(cs, `--sg-${use}`, "#000"))) > 0.3) { el.style.color = "var(--sg-dark)"; el.style.textShadow = "none"; } }); return; } setUp(); root.classList.add("sg-lit"); if (root.dataset.sgHour) SG.hour = +root.dataset.sgHour || SG.hour, daylight();
    ["pointerover", "pointerout", "focusin", "focusout", "input", "change", "click", "transitionend"].forEach((n) => document.addEventListener(n, stir, { passive: true }));
    addEventListener("scroll", () => { moved = true; wake(); }, { passive: true, capture: true }); addEventListener("resize", () => { moved = true; SG.refresh(); });
    addEventListener("pointermove", (e) => { if (!SG.follow || root.dataset.sgSun === "still" || e.pointerType === "touch" || STILL.matches) return; SG.sun.x = e.clientX / innerWidth; SG.sun.y = e.clientY / innerHeight; wake(); }, { passive: true });
    new MutationObserver((L) => { let fresh = false; for (const m of L) { if (m.type === "childList") { if ([...m.addedNodes, ...m.removedNodes].some((n) => n.nodeType === 1 && !n.matches(".sg-glass, .sg-cast"))) { fresh = true; hosts(m.target).slice(0, 1).forEach((w) => { w.stale = true; }); } } else if (m.type === "characterData") hosts(m.target.parentElement).slice(0, 1).forEach((w) => { w.stale = true; }); else if (m.target === root || m.target === document.body) { SG.windows.forEach((w) => { w.stale = true; }); } else if (!m.target.matches?.(".sg-glass, .sg-cast")) { hosts(m.target).forEach((w) => { w.awake = performance.now() + 500; }); m.target.querySelectorAll?.("[data-sg]").forEach((e) => { const w = SG.windows.get(e); if (w) w.stale = true; }); } } fresh ? look() : wake(); }).observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "data-sg", "data-theme", "hidden", "open", "aria-current", "aria-selected", "aria-pressed", "aria-checked"] });
    document.fonts?.ready.then(() => { fontsIn++; SG.refresh(); }); document.fonts?.addEventListener?.("loadingdone", () => { fontsIn++; SG.windows.forEach((w) => { if (w.o?.cut === "letters") w.stale = true; }); wake(); });
    board.addEventListener("webglcontextlost", (e) => { e.preventDefault(); SG.windows.forEach((w) => { w.t = null; w.key = ""; }); }); board.addEventListener("webglcontextrestored", () => { setUp(); SG.refresh(); });
    look();
  }
  SG.look = look; SG.gl = gl; SG.sheets = () => sheets; SG.programs = () => P;
  // wait for the other deferred scripts, which may add cuts of their own
  let begun = false; const begin = () => { if (!begun) { begun = true; start(); } };
  if (document.readyState === "complete") begin(); else { document.addEventListener("DOMContentLoaded", begin); addEventListener("load", begin); }
})();
