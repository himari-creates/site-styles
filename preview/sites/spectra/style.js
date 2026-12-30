/* Prism. Real refraction for ordinary elements. Load after parts.js. */
/* The physics, shared by the text, the 2D diagrams and the shader. Wavelengths are in nm. */
const Optics = (() => {
  const C = 299792.458; // km/s
  const RED = 656.3, VIOLET = 404.7;

  // nd: refractive index at 587.6 nm. V: Abbe number.
  const MATERIALS = {
    water: { name: "Water", nd: 1.333, V: 55.7, text: "The one that makes real rainbows. It barely splits light at all, but a sky full of raindrops adds up." },
    crown: { name: "Crown glass", nd: 1.5168, V: 64.2, text: "Windows, spectacles, camera lenses. Chosen because it keeps the colours together." },
    flint: { name: "Dense flint", nd: 1.7283, V: 28.4, text: "Heavy glass, traditionally made with lead. This is what you want for a prism: it pulls colours apart about five times harder than water." },
    diamond: { name: "Diamond", nd: 2.4175, V: 55.3, text: "Light goes through at less than half its usual speed. Its sparkle comes from trapping light more than from splitting it." },
    titanate: { name: "Strontium titanate", nd: 2.409, V: 13, text: "A lab-grown crystal once sold as fake diamond. It gave itself away by being far too colourful." },
  };

  // Cauchy's equation, fitted to nd and V
  const cauchy = ({ nd, V }, boost = 1) => {
    const B = ((nd - 1) / (V * (1 / 0.4861 ** 2 - 1 / 0.6563 ** 2))) * boost;
    return [nd - B / 0.5876 ** 2, B];
  };
  const index = (m, nm, boost) => { const [A, B] = cauchy(m, boost); return A + B / (nm / 1000) ** 2; };
  // what a pulse of light actually travels at
  const groupIndex = (m, nm) => { const [A, B] = cauchy(m); return A + (3 * B) / (nm / 1000) ** 2; };

  const bell = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2);
  const weight = (nm) => [bell(nm, 605, 38) + 0.3 * bell(nm, 425, 20), bell(nm, 542, 34), bell(nm, 452, 26)];
  const mean = [0, 0, 0];
  for (let i = 0; i < 290; i++) weight(400.5 + i).forEach((v, k) => { mean[k] += v / 290; });

  const linear = (nm) => {
    const w = weight(nm).map((v, k) => v / mean[k]), top = Math.max(...w);
    return w.map((v) => v / top);
  };
  const css = (nm, alpha = 1) => `rgb(${linear(nm).map((v) => Math.round(255 * v ** (1 / 2.2))).join(" ")} / ${alpha})`;

  return { C, RED, VIOLET, MATERIALS, cauchy, index, groupIndex, mean, linear, css };
})();

/* One material for the whole interface. Each element is a distance field with a bevelled edge.
   Light is refracted through that edge separately for each wavelength. Units are CSS pixels, y down. */
const Shaders = (() => {
  const common = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uView;       // canvas size
uniform float uScale;     // device pixels per CSS pixel
uniform float uTop;       // page position of the canvas
uniform vec2 uLamp;       // lamp, in canvas space
uniform float uDark, uTime;
uniform vec2 uCauchy, uMono;
uniform vec3 uMean, uMonoRGB;

float bell(float x, float m, float s){ x = (x - m) / s; return exp(-.5 * x * x); }
vec3 weight(float nm){ return vec3(bell(nm, 605., 38.) + .3 * bell(nm, 425., 20.), bell(nm, 542., 34.), bell(nm, 452., 26.)) / uMean; }
vec3 pure(float nm){ vec3 w = weight(nm); return w / max(max(w.r, w.g), max(w.b, .25)); }
float ior(float nm){ float u = mix(nm, uMono.x, uMono.y) * .001; return uCauchy.x + uCauchy.y / (u * u); }
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 here(){ return vec2(gl_FragCoord.x, uView.y * uScale - gl_FragCoord.y) / uScale; }
vec2 toUV(vec2 q){ return vec2(q.x / uView.x, 1. - q.y / uView.y); }
vec3 tone(vec3 c){
  c = mix(c, dot(c, vec3(.3, .5, .2)) * uMonoRGB * 1.5, uMono.y);
  float top = max(c.r, max(c.g, c.b)), knee = .74;
  if (top > knee) c = mix(c * (knee + (1. - knee) * (1. - exp(-(top - knee) / (1. - knee)))) / top, vec3(1.), smoothstep(1.4, 4.5, top) * .85);
  return pow(max(c, 0.), vec3(1. / 2.2)) + (hash(gl_FragCoord.xy) - .5) / 220.;
}
`;

  const shape = `
uniform vec4 uBox;        // centre, half size
uniform float uCorner, uBevel, uRound;
uniform int uKind;        // 0 box, 1 lettering, 2 bead or capsule
uniform sampler2D uSdf;
uniform vec2 uSdfBox;     // half size of the lettering texture

float sdf(vec2 p){
  if (uKind == 1){
    vec2 t = p / uSdfBox * .5 + .5;
    return texture(uSdf, clamp(t, 0., 1.)).r + length(max(abs(p) - uSdfBox, 0.));
  }
  vec2 b = uBox.zw, a = abs(p) - b;
  float r = uKind == 2 ? min(b.x, b.y) : min(uCorner, min(b.x, b.y));
  float o = length(max(a + r, 0.)) + min(max(a.x + r, a.y + r), 0.) - r;
  if (uKind == 2) return o;
  float c = max(max(a.x, a.y), (a.x + a.y + r) * .70710678);
  return mix(c, o, uRound);
}
vec2 slopeDir(vec2 p){
  float e = uKind == 1 ? 1. : .6;
  vec2 g = vec2(sdf(p + vec2(e, 0)) - sdf(p - vec2(e, 0)), sdf(p + vec2(0, e)) - sdf(p - vec2(0, e)));
  float l = length(g);
  return l > 1e-4 ? g / l * min(l / e, 1.) : vec2(0);
}
`;

  const fullVert = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0., 1.); }`;

  const shapeVert = `#version 300 es
precision highp float;
uniform vec4 uBox; uniform vec2 uView; uniform float uPad;
void main(){
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1., q = uBox.xy + c * (uBox.zw + uPad);
  gl_Position = vec4(q.x / uView.x * 2. - 1., 1. - q.y / uView.y * 2., 0., 1.);
}`;

  /* ---------- the wall: engraved rings with a spectrum falling across them ---------- */
  const wallFrag = `${common}
uniform float uPage;      // page width
uniform sampler2D uArt; uniform vec2 uArtSize; // the site's own picture, in page pixels
out vec4 o;
float stroke(float x, float w){ return smoothstep(w + .7, w - .3, abs(x)); }
void main(){
  vec2 q = here(), p = vec2(q.x, q.y + uTop);
  float cell = 1150., k = floor(p.y / cell), side = mod(k, 2.) * 2. - 1.;
  vec2 lp = q - uLamp; float lamp = 1. / (1. + dot(lp, lp) / 420000.);

  // fine engraved rings: something straight-edged for the glass to bend
  float R = min(uPage * .4, 620.);
  vec2 c = vec2(uPage * (.5 - side * .3), (k + .5) * cell), v = p - c;
  float r = length(v), line = stroke(abs(fract(r / 22.) - .5) * 22., .45) * smoothstep(R, R * .45, r) * step(uArtSize.y, 0.);

  // the spectrum
  vec2 d = normalize(vec2(1., .46 * side));
  float s = dot(p - vec2(uPage * .5, (k + .5) * cell), vec2(-d.y, d.x) * side) + (uLamp.x / uView.x - .5) * 130.;
  float W = min(uPage * .17, 230.), t = s / W + .5;
  vec3 light = vec3(0);
  if (t > -.1 && t < 1.1){
    float nm = mix(685., 405., t);
    light = pure(nm) * smoothstep(-.06, .08, t) * smoothstep(1.06, .92, t);
    light *= .8 + .2 * sin(dot(p, d) * .004 + uTime * .25);
    light = mix(light, vec3(dot(light, vec3(.33))), uMono.y);
  }
  float edge = smoothstep(0., 160., mod(p.y, cell)) * smoothstep(cell, cell - 160., mod(p.y, cell));
  light *= edge;

  vec3 day = vec3(.60, .625, .67) * (.74 + .5 * lamp);
  day = day * (1. - .4 * max(light.r, max(light.g, light.b))) + light * .5;
  day = mix(day, vec3(.03, .028, .05), line * .42);
  vec3 night = vec3(.0035, .0035, .006) + vec3(.035, .036, .045) * lamp;
  night += light * .5;
  night = mix(night, night * 1.6 + vec3(.2, .21, .25) * (.25 + .75 * lamp), line * .4);
  if (uArtSize.y > 0. && p.y < uArtSize.y){
    vec4 a = texture(uArt, p / uArtSize); vec3 art = pow(a.rgb, vec3(2.2));
    day = mix(day, art * (.8 + .3 * lamp), a.a * .94);
    night = mix(night, max(art, (1. - dot(art, vec3(.33))) * vec3(.2, .21, .27)) * (.35 + .8 * lamp), a.a * .9);
  }
  o = vec4(mix(day, night, uDark), 1.);
}`;

  /* ---------- what each piece does to the wall behind it ---------- */
  const castFrag = `${common}${shape}
uniform float uDepth, uGlow; uniform vec3 uTint;
out vec4 o;
void main(){
  vec2 p = here() - uBox.xy, away = uBox.xy - uLamp;
  float far = length(away); away /= max(far, 1.);
  vec2 off = away * min(uDepth * .42, far * .09) + vec2(0, uDepth * .09);
  float soft = 5. + uDepth * .16, d = sdf(p - off);
  float shade = smoothstep(soft, -soft, d) * mix(.42, .6, uDark);
  vec2 g = slopeDir(p - off);
  float facing = smoothstep(-.1, .9, dot(g, away));
  vec3 add = vec3(0);
  if (facing > .01 && d < 90.) for (int i = 0; i < 9; i++){
    float nm = 415. + 33. * float(i), n = (ior(nm) - uCauchy.x) * 420.;
    float x = d - uDepth * .05 - n * .3;
    add += weight(nm) * exp(-x * x / (14. + uDepth * .5)) / 9.;
  }
  add *= facing * mix(.42, .34, uDark) * (uKind == 1 ? .35 : 1.) * (.5 + .5 / (1. + far * far / 500000.));
  add += uTint * uGlow * exp(-max(sdf(p), 0.) / 34.) * mix(.9, .7, uDark);
  o = vec4(add, 1. - shade);
}`;

  /* ---------- the glass ---------- */
  const glassFrag = `${common}${shape}
uniform sampler2D uBack, uFog;
uniform float uDepth, uFrost, uMilk, uInk, uHover, uGlow, uCoat, uFogOn, uFinal, uLensX, uSpectrum, uSeed;
uniform vec3 uTint;
out vec4 o;

vec3 back(vec2 q, float lod){ return textureLod(uBack, toUV(q), lod).rgb; }
vec3 soft(vec2 q, float r){
  if (r < .6) return back(q, 0.);
  float lod = max(log2(r * uScale) - .8, 0.); vec3 c = vec3(0); float a = hash(gl_FragCoord.xy) * 1.2;
  for (int i = 0; i < 10; i++){ float f = (float(i) + .5) / 10., t = float(i) * 2.399963 + a; c += back(q + vec2(cos(t), sin(t)) * sqrt(f) * r * 1.5, lod); }
  return c / 10.;
}
float pane(vec2 a, vec2 c, vec2 s, float e){ vec2 q = smoothstep(s + e, s - e, abs(a - c)); return q.x * q.y; }

// the studio reflected in every polished face
vec3 room(vec3 d, vec2 q){
  vec2 l = (uLamp - uView * .5) / uView.y;
  vec2 a = d.xy / (abs(d.z) + .35) + vec2(-l.x, -l.y) * .55;
  float windows = pane(a, vec2(-.75, -.95), vec2(.42, .34), .05) * smoothstep(.015, .04, abs(a.x + .75)) * smoothstep(.015, .04, abs(a.y + .95));
  float strip = pane(a, vec2(1.05, .1), vec2(.09, 1.3), .05) + .8 * pane(a, vec2(-1.5, .2), vec2(.12, .9), .06) + .7 * pane(a, vec2(.1, 1.25), vec2(1.1, .1), .06);
  float sky = smoothstep(1.4, -1.2, a.y);
  vec3 day = mix(vec3(.03, .03, .045), vec3(.95, .98, 1.05), sky * sky) + 2.6 * windows + 2.2 * strip;
  vec3 night = vec3(.006, .006, .012) + vec3(.9, .94, 1.) * (1.5 * windows + 1.3 * strip) + .03 * sky;
  return mix(day, night, uDark);
}

void main(){
  vec2 q = here(), p = q - uBox.xy;
  float d = sdf(p), alpha = clamp(.5 - d * uScale, 0., 1.);
  if (alpha <= 0.) discard;
  float bev = uBevel * (1. - .12 * uHover), t = clamp(-d / bev, 0., 1.), px = 1.1 / bev;
  vec2 g = slopeDir(p);
  float round = uKind == 2 ? 1. : uRound;

  // emerald cut: two flat facets, then the table. pebble: a smooth dome
  float cut = mix(1.35, .62, smoothstep(.44 - px, .44 + px, t)) * smoothstep(1. + px * .2, 1. - px * 1.6, t);
  float x = 1. - t, dome = min(x / sqrt(1.03 - x * x), 2.6);
  float slope = mix(cut, dome, round);
  float high = mix(min(t, .44) * 1.35 + max(t - .44, 0.) * .62, sqrt(1. - x * x), round);
  vec3 n = normalize(vec3(g * slope, 1.));
  vec3 I = normalize(vec3((q - uView * .5) / uView.y * .42, -1.));
  float flatness = smoothstep(.12, .0, slope);

  float fog = uFogOn > .5 ? texture(uFog, p / uBox.zw * .5 + .5).a : 0.;
  float frost = uFogOn > .5 ? fog * 30. : uFrost * mix(.12, 1., flatness), thick = uDepth * (.3 + .9 * high) * (1. + .2 * uHover);

  vec3 through = vec3(0), film = vec3(0), glint = vec3(0), tot = vec3(0);
  vec3 L = normalize(vec3(uLamp - q, 330.)), H = normalize(L - I);
  float nh = dot(n, H);
  float th = 330. + 190. * sin(dot(q + vec2(0, uTop), vec2(.0042, .0031)) + uSeed + slope * 1.7 + (uLamp.x + uLamp.y) * .0016) + 160. * slope;
  float j = hash(gl_FragCoord.xy + 3.);
  int waves = slope > .03 ? 14 : 7;
  for (int i = 0; i < waves; i++){
    float nm = 405. + 280. * (float(i) + j) / float(waves), N = ior(nm);
    vec3 w = weight(nm), r = refract(I, n, 1. / N); tot += w;
    if (slope > .03){ vec2 at = q + r.xy / max(-r.z, .25) * thick * 1.7; through += w * back(at, frost > .6 ? log2(1. + frost * uScale) : 0.); }
    film += w * (.5 - .5 * cos(12.566 * 1.38 * th * max(dot(-I, n), .2) / nm));
    float e = (nh - .955 - (nm - 545.) * .00018) / .013;
    glint += w * exp(-e * e);
  }
  film /= tot; glint /= tot;
  if (slope > .03) through /= tot;
  if (flatness > 0.) through = mix(through, soft(q, frost), flatness);

  vec3 milk = mix(vec3(.80, .825, .87), vec3(.022, .022, .034), uDark);
  vec3 body = mix(through, milk, uFogOn > .5 ? fog * .55 : uMilk * mix(.12, 1., flatness));
  body = mix(body, body * vec3(.02, .02, .03) + vec3(.002, .002, .004), uInk * mix(.75, 1., flatness));
  if (uKind == 1) body *= mix(vec3(.13, .10, .20), vec3(1.25), uDark); // headings: smoked by day, clear by night
  body *= mix(vec3(1.), .25 + 1.1 * uTint, min(length(uTint), 1.) * .62);

  // beam travelling along the bar and splitting at the lens
  if (uLensX > -1e5){
    float y = p.y - uBox.w + 9., dx = p.x - uLensX;
    float beam = exp(-y * y / 1.6) * step(dx, 0.) * smoothstep(-uBox.z, -uBox.z + 60., p.x);
    float fan = 2. + max(dx, 0.) * .021, v = y / fan * .5 + .5;
    vec3 split = dx > 0. && v > 0. && v < 1. ? pure(mix(680., 410., v)) * smoothstep(0., .12, v) * smoothstep(1., .88, v) * exp(-dx / 520.) : vec3(0);
    split = mix(split, vec3(length(split)) * .5, uMono.y);
    body = mix(body, vec3(2.2), beam * .9);
    body = body * (1. - .75 * max(split.r, max(split.g, split.b))) + split * 1.05;
  }
  if (uSpectrum > 0.){ float nm = mix(400., 690., clamp(p.x / uBox.z * .5 + .5, 0., 1.)); float on = step(p.x / uBox.z * .5 + .5, uSpectrum); body = mix(body, pure(nm) * (.7 + .3 * dot(body, vec3(.6))), .88 * on * smoothstep(0., .5, t)); }
  body += uTint * uGlow * (.45 + .75 * high);

  // reflections: brighter on the steep facets, tinted by the coating
  vec3 R = reflect(I, n), env = room(R, q);
  float F = .045 + .62 * pow(clamp(1. - n.z, 0., 1.), .8);
  vec3 tint = mix(vec3(1.), film * 2.1, clamp(uCoat, 0., 1.) * mix(.55, .9, 1. - flatness));
  vec3 c = body * (1. - F * .8) + env * tint * F * (1. + .35 * uHover);
  c += film * film * uCoat * mix(.30, .16, uDark) * (1. - flatness);
  float sweep = exp(-pow((dot(q - uLamp, normalize(vec2(1., .55)))) / 120., 2.));
  c += flatness * (sweep * mix(.09, .035, uDark) * mix(vec3(1.), film * 2., clamp(uCoat, 0., 1.)) + film * uCoat * mix(.035, .012, uDark)) * (1. - uInk * .6);
  c += glint * mix(1.5, 1.9, uDark) * (1. - flatness);

  // polished arrises: hairlines where two faces meet
  float lit = .5 + .5 * dot(g, normalize(uLamp - uBox.xy + .01));
  float rim = smoothstep(2.2, .6, -d) * (.25 + .9 * lit), join = exp(-pow((t - .44) / (px * .9), 2.)) * (1. - round), table = exp(-pow((t - 1. + px) / (px * 1.1), 2.)) * step(.5, length(g)) * step(t, .9995);
  vec3 hair = mix(vec3(1.), film * 2.2, .5 * clamp(uCoat, 0., 1.));
  c += hair * (rim * mix(.75, .55, uDark) + join * .22 * lit + table * .3 * (1.1 - lit)) * mix(1., .8, uDark);
  c *= 1. - .35 * smoothstep(1.2, 0., -d) * (1. - lit) * (1. - uDark);

  o = uFinal > .5 ? vec4(tone(c) * alpha, alpha) : vec4(c * alpha, alpha);
}`;

  /* ---------- letters printed on the wall ---------- */
  const inkFrag = `${common}${shape}
uniform vec3 uTint; out vec4 o;
void main(){ float a = clamp(.5 - sdf(here() - uBox.xy) * uScale, 0., 1.); o = vec4(uTint * a, a); }`;

  const copyFrag = `${common}
uniform sampler2D uBack; out vec4 o;
void main(){ o = vec4(tone(texelFetch(uBack, ivec2(gl_FragCoord.xy), 0).rgb), 1.); }`;

  return { fullVert, shapeVert, wallFrag, castFrag, glassFrag, inkFrag, copyFrag };
})();

/* Finds every element that should be glass, measures it, and draws it.
   The canvas scrolls with the page (with some spare above and below) so glass and text never drift apart.
   The nav is fixed, so its glass is copied to a small canvas of its own. */
const Glass = (() => {
  const $ = (q) => document.querySelector(q);
  const stage = Object.assign(document.createElement("div"), { className: "prism-stage" }), canvas = document.createElement("canvas");
  stage.setAttribute("aria-hidden", "true");
  stage.append(canvas);
  document.body.prepend(stage);
  // The menu is fixed to the window, so its glass goes on a small canvas of its own.
  const nav = $(".k-menu"), navCanvas = document.createElement("canvas"), navPen = navCanvas.getContext("2d");
  if (nav) { navCanvas.className = "prism-menu"; navCanvas.setAttribute("aria-hidden", "true"); nav.prepend(navCanvas); }
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fog = Object.assign(document.createElement("canvas"), { width: 512, height: 256 });
  const want = { dark: 0, mono: 0, nm: 589, A: 1.7, B: 0.05, round: 0, bevel: 1, frost: 1, coat: 0.6 };
  const now = { ...want }, struck = new Map();
  let fogDirty = true;
  const api = { ok: !!gl, want, now, fog, canvas, fogChanged() { fogDirty = true; }, strike(el) { struck.set(el, 1); }, start() {} };
  if (!gl) return api;

  // layer 0 sits on the wall, 1 is set into layer 0, 2 sits on top of both
  const TYPES = {
    panel: { layer: 0, bevel: 24, depth: 58, frost: 26, milk: 0.6, corner: 34 },
    pane: { layer: 0, bevel: 34, depth: 70, frost: 0, milk: 0, corner: 48 },
    letters: { layer: 0, bevel: 20, depth: 44, frost: 0, milk: 0.1, corner: 0 },
    rail: { layer: 1, bevel: 9, depth: 18, frost: 12, milk: 0.3, corner: 20 },
    screen: { layer: 1, bevel: 12, depth: 22, frost: 14, milk: 0, corner: 22, ink: 1 },
    well: { layer: 1, bevel: 10, depth: 20, frost: 12, milk: 0.45, corner: 20 },
    tube: { layer: 1, bevel: 7, depth: 16, frost: 0, milk: 0, corner: 7, kind: 2 },
    key: { layer: 2, bevel: 15, depth: 40, frost: 5, milk: 0.34, corner: 20 },
    bar: { layer: 0, bevel: 22, depth: 56, frost: 4, milk: 0.12, corner: 26 },
    lens: { layer: 2, bevel: 12, depth: 34, frost: 4, milk: 0.42, corner: 15 },
    bead: { layer: 2, bevel: 20, depth: 40, frost: 0, milk: 0, corner: 20, kind: 2 },
    nav: { layer: 3, bevel: 16, depth: 44, frost: 20, milk: 0.5, corner: 22 },
  };

  /* ---------- set-up ---------- */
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
  const S = Shaders;
  const wall = program(S.fullVert, S.wallFrag), copy = program(S.fullVert, S.copyFrag);
  const cast = program(S.shapeVert, S.castFrag), glass = program(S.shapeVert, S.glassFrag), ink = program(S.shapeVert, S.inkFrag);
  if (!api.ok) return api;
  gl.bindVertexArray(gl.createVertexArray());
  const float = gl.getExtension("EXT_color_buffer_float");
  gl.getExtension("OES_texture_float_linear");

  const texture = (min = gl.LINEAR) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const targets = [0, 1].map(() => ({ t: texture(gl.LINEAR_MIPMAP_LINEAR), f: gl.createFramebuffer() }));
  const fogTex = texture(), artTex = texture(), art = document.createElement("canvas");
  let paint = null, artSize = [0, 0], artDirty = false;
  // The site's own drawing on the wall. Glass bends it like everything else behind it.
  api.wall = (draw, height) => { paint = draw && { draw, height }; artSize = [0, 0]; artDirty = true; signature = ""; };
  const hang = () => {
    artDirty = false;
    if (!paint) return;
    const w = W, h = Math.min(paint.height || document.documentElement.scrollHeight, 9000), k = Math.min(devicePixelRatio || 1, 2, 4096 / w, 8192 / h, Math.sqrt(12e6 / (w * h)));
    art.width = Math.round(w * k); art.height = Math.round(h * k);
    const pen = art.getContext("2d"); pen.scale(k, k); paint.draw(pen, w, h);
    gl.bindTexture(gl.TEXTURE_2D, artTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    artSize = [w, h];
  };

  let W = 1, H = 1, scale = 1, quality = 1, over = 0;
  function resize() {
    W = document.documentElement.clientWidth;
    over = Math.round(innerHeight * 0.14);
    H = innerHeight + over * 2;
    scale = Math.min(Math.min(devicePixelRatio || 1, 2) * quality, Math.sqrt(6.5e6 / (W * H)));
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    if (paint) artDirty = true;
    for (const { t, f } of targets) {
      gl.bindTexture(gl.TEXTURE_2D, t);
      if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, canvas.width, canvas.height, 0, gl.RGBA, gl.HALF_FLOAT, null);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    }
  }

  /* ---------- lettering as distance fields ---------- */
  const INF = 1e20;
  function edt(data, w, h) {
    const n = Math.max(w, h), f = new Float64Array(n), v = new Uint16Array(n), z = new Float64Array(n + 1);
    const pass = (offset, stride, length) => {
      v[0] = 0; z[0] = -INF; z[1] = INF; f[0] = data[offset];
      for (let q = 1, k = 0, s = 0; q < length; q++) {
        f[q] = data[offset + q * stride];
        do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1);
        k++;
        v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      for (let q = 0, k = 0; q < length; q++) {
        while (z[k + 1] < q) k++;
        data[offset + q * stride] = f[v[k]] + (q - v[k]) ** 2;
      }
    };
    for (let x = 0; x < w; x++) pass(x, w, h);
    for (let y = 0; y < h; y++) pass(y * w, 1, w);
  }
  const PAD = 26;
  function letters(shape) {
    const { el } = shape, css = getComputedStyle(el), size = parseFloat(css.fontSize), text = el.textContent, key = `${text}|${size}`;
    if (shape.key === key) return;
    shape.key = key;
    const w = el.offsetWidth, h = el.offsetHeight, k = Math.min(2, Math.max(1, 900 / Math.max(w, 1))), tw = Math.ceil((w + PAD * 2) * k), th = Math.ceil((h + PAD * 2) * k);
    const c = Object.assign(document.createElement("canvas"), { width: tw, height: th }), pen = c.getContext("2d", { willReadFrequently: true });
    pen.scale(k, k);
    pen.font = `${css.fontWeight} ${size}px ${css.fontFamily}`;
    const m = pen.measureText(text), up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
    let x = PAD;
    const gap = pen.measureText(" ").width + (parseFloat(css.wordSpacing) || 0);
    for (const part of text.split(" ")) { pen.fillText(part, x, PAD + (h - up - down) / 2 + up); x += pen.measureText(part).width + gap; }
    const px = pen.getImageData(0, 0, tw, th).data, n = tw * th, out = new Float64Array(n), inn = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const a = px[i * 4 + 3] / 255;
      if (a === 1) { out[i] = 0; inn[i] = INF; } else if (a === 0) { out[i] = INF; inn[i] = 0; } else { const d = 0.5 - a; out[i] = d > 0 ? d * d : 0; inn[i] = d < 0 ? d * d : 0; }
    }
    edt(out, tw, th);
    edt(inn, tw, th);
    let field = Float32Array.from(out, (v, i) => (Math.sqrt(v) - Math.sqrt(inn[i])) / k);
    for (let r = 0; r < 2; r++) { // takes the pixel noise out of the facets
      const b = field.slice();
      for (let y = 1; y < th - 1; y++) for (let x = 1; x < tw - 1; x++) {
        const i = y * tw + x;
        b[i] = field[i] * 0.25 + (field[i - 1] + field[i + 1] + field[i - tw] + field[i + tw]) * 0.125 + (field[i - tw - 1] + field[i - tw + 1] + field[i + tw - 1] + field[i + tw + 1]) * 0.0625;
      }
      field = b;
    }
    shape.sdf ||= texture();
    gl.bindTexture(gl.TEXTURE_2D, shape.sdf);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, tw, th, 0, gl.RED, gl.FLOAT, field);
    shape.sdfBox = [tw / k / 2, th / k / 2];
    shape.em = size;
  }

  /* ---------- elements ---------- */
  let shapes = [], kept = new Map();
  const make = (type, el, extra = {}) => {
    const key = type + (extra?.range || "") + (extra?.sw || ""), was = kept.get(el)?.[key];
    return was || { ...TYPES[type], type, el, hover: 0, glow: 0, seed: Math.random() * 6, slot: key, ...extra };
  };
  function collect() {
    kept = new Map();
    for (const s of shapes) if (s.el.isConnected) kept.set(s.el, { ...kept.get(s.el), [s.slot]: s }); else if (s.sdf) gl.deleteTexture(s.sdf);
    shapes = [];
    for (const el of document.querySelectorAll(".l")) shapes.push(make("letters", el, { kind: 1 }));
    for (const el of document.querySelectorAll(".ink")) shapes.push(make("letters", el, { kind: 1, print: true }));
    for (const el of document.querySelectorAll("[data-g]")) {
      const type = el.dataset.g;
      if (type === "switch") {
        const layer = el.hasAttribute("data-nav") ? 3 : null;
        shapes.push(make("tube", el, { bevel: 12, depth: 22, sw: "body", ...(layer && { layer }) }), make("bead", el, { bevel: 14, sw: "knob", at: null, ...(layer && { layer }) }));
      } else shapes.push(make(type, el, el.dataset.nm && { tint: Optics.linear(+el.dataset.nm), nm: true }));
    }
    for (const el of document.querySelectorAll('input[type="range"]')) {
      const spectrum = el.hasAttribute("data-spectrum");
      shapes.push(make("tube", el, { range: "body", spectrum, bevel: 13, depth: 24, corner: 13 }), make("bead", el, { range: "thumb" }));
    }
    for (const el of document.querySelectorAll("[data-lens]")) shapes.push(make("lens", el, { follow: true, box: null, ...(el.dataset.lens === "nav" && { layer: 3, bevel: 11 }) }));
    if (nav) shapes.unshift(make("nav", nav, {}));
    shapes.sort((a, b) => a.layer - b.layer);
  }

  api.collect = collect;
  const SELECTED = '[aria-selected="true"], [aria-current], label:has(input:checked)';
  // returns [left, top, width, height] in canvas space, or null
  function measure(s, origin, ease) {
    const r = s.el.getBoundingClientRect();
    if (!r.width || r.bottom - origin.top < -120 || r.top - origin.top > H + 120) { if (s.follow) s.box = null; return null; }
    let x = r.left - origin.left, y = r.top - origin.top, w = r.width, h = r.height;
    if (s.range) {
      const f = (s.el.value - s.el.min) / (s.el.max - s.el.min), mid = y + h / 2;
      return s.range === "body" ? [x, mid - 13, w, 26, f] : [x + (w - 54) * f, mid - 27, 54, 54];
    }
    if (s.sw) {
      const on = s.el.matches(":checked") || s.el.closest('[aria-checked="true"]');
      s.on = on ? 1 : 0;
      if (s.sw === "body") return [x, y, w, h];
      s.at = s.at === null ? s.on : s.at + (s.on - s.at) * ease(12);
      return [x + 1 + (w - h - 2) * s.at + 1, y + 1, h - 2, h - 2];
    }
    if (s.follow) {
      const pick = s.el.querySelector(SELECTED);
      if (!pick) { s.box = null; return null; }
      const b = pick.getBoundingClientRect(), t = [b.left - r.left, b.top - r.top, b.width, b.height];
      s.box = s.box ? s.box.map((v, i) => { const n = v + (t[i] - v) * ease(11); return Math.abs(t[i] - n) < 0.05 ? t[i] : n; }) : t;
      let [bx, by, bw, bh] = s.box;
      const lo = Math.max(bx, 0), hi = Math.min(bx + bw, r.width); // keep it inside scrolling strips
      if (hi - lo < 24) return null;
      return [x + lo, y + by, hi - lo, bh];
    }
    return [x, y, w, h];
  }

  /* ---------- lamp ---------- */
  let pointer = null, lamp = [0.7, 0.2], lampWant = [0.7, 0.2];
  addEventListener("pointermove", (e) => { pointer = e; lampWant = [e.clientX / innerWidth, e.clientY / innerHeight]; }, { passive: true });

  /* ---------- frame ---------- */
  const shared = ({ p, u }, L, top) => {
    gl.useProgram(p);
    gl.uniform2f(u("uView"), W, H);
    gl.uniform1f(u("uScale"), scale);
    gl.uniform1f(u("uTop"), top);
    gl.uniform2fv(u("uLamp"), L);
    gl.uniform1f(u("uDark"), now.dark);
    gl.uniform1f(u("uTime"), time);
    gl.uniform2f(u("uCauchy"), now.A, now.B);
    gl.uniform2f(u("uMono"), now.nm, now.mono);
    gl.uniform3fv(u("uMean"), Optics.mean);
    gl.uniform3fv(u("uMonoRGB"), Optics.linear(now.nm));
    gl.uniform1i(u("uBack"), 0);
    gl.uniform1i(u("uSdf"), 1);
    gl.uniform1i(u("uFog"), 2);
  };
  const ZERO = [0, 0, 0];
  const put = ({ u }, s, pad) => {
    const [x, y, w, h] = s.r, half = Math.min(w, h) / 2;
    const bevel = s.kind === 1 ? s.em * 0.085 * (0.6 + 0.4 * now.bevel) : s.kind === 2 ? (s.type === "bead" ? half : Math.min(s.bevel, half)) : Math.min(s.bevel * now.bevel, half * 0.8);
    gl.uniform4f(u("uBox"), x + w / 2, y + h / 2, w / 2, h / 2);
    gl.uniform1f(u("uPad"), pad + (s.kind === 1 ? 14 : 0));
    gl.uniform1f(u("uCorner"), s.corner);
    gl.uniform1f(u("uBevel"), Math.max(bevel, 2));
    gl.uniform1f(u("uRound"), now.round);
    gl.uniform1i(u("uKind"), s.kind || 0);
    gl.uniform1f(u("uDepth"), s.kind === 1 ? Math.min(70, 14 + s.em * 0.17) : s.depth);
    gl.uniform3fv(u("uTint"), s.tint || ZERO);
    gl.uniform1f(u("uGlow"), s.glow);
    if (s.kind === 1) {
      gl.uniform2fv(u("uSdfBox"), s.sdfBox);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, s.sdf);
      gl.activeTexture(gl.TEXTURE0);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const drawCast = (list, L, top) => {
    shared(cast, L, top);
    gl.blendFunc(gl.ONE, gl.SRC_ALPHA);
    list.forEach((s) => put(cast, s, 90));
  };
  const drawGlass = (list, L, top, back, final, lensX) => {
    shared(glass, L, top);
    gl.bindTexture(gl.TEXTURE_2D, back);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const { u } = glass;
    gl.uniform1f(u("uFinal"), final ? 1 : 0);
    gl.uniform1f(u("uCoat"), now.coat);
    for (const s of list) {
      gl.uniform1f(u("uFrost"), s.frost * now.frost);
      gl.uniform1f(u("uMilk"), s.milk * (s.type === "panel" || s.type === "nav" ? 0.8 + 0.2 * Math.min(now.frost, 1) : 1));
      gl.uniform1f(u("uInk"), s.ink || 0);
      gl.uniform1f(u("uHover"), s.hover);
      gl.uniform1f(u("uFogOn"), s.type === "pane" ? 1 : 0);
      gl.uniform1f(u("uLensX"), s.type === "nav" ? lensX : -1e6);
      gl.uniform1f(u("uSpectrum"), s.range === "body" ? (s.spectrum ? 1 : Math.max(0.001, (s.r[4] * (s.r[2] - 54) + 27) / s.r[2])) : 0);
      gl.uniform1f(u("uSeed"), s.seed);
      put(glass, s, 2);
    }
  };

  let time = 0, last = 0, frames = 0, slow = 0, signature = "";
  function frame(t) {
    requestAnimationFrame(frame);
    const raw = t - last, dt = Math.min(0.05, raw / 1000);
    last = t;
    const ease = (rate) => (STILL ? 1 : 1 - Math.exp(-dt * rate));
    for (const k in want) { now[k] += (want[k] - now[k]) * ease(k === "nm" ? 12 : 6); if (Math.abs(want[k] - now[k]) < 1e-4) now[k] = want[k]; }
    if (!pointer && !STILL) { time += dt; lampWant = [0.5 + 0.42 * Math.sin(time * 0.5 + 0.6), 0.32 + 0.22 * Math.sin(time * 0.37)]; }
    lamp = lamp.map((v, i) => { const n = v + (lampWant[i] - v) * ease(7); return Math.abs(lampWant[i] - n) < 2e-4 ? lampWant[i] : n; });

    const top = Math.max(0, Math.min(scrollY - over, document.documentElement.scrollHeight - H));
    canvas.style.transform = `translateY(${top}px)`;
    const origin = canvas.getBoundingClientRect(), L = [lamp[0] * W, lamp[1] * innerHeight - origin.top];
    const seen = [];
    let sum = "";
    for (const s of shapes) {
      s.r = measure(s, origin, ease);
      if (!s.r) continue;
      if (s.kind === 1) letters(s);
      const hot = ["key", "bar", "bead", "well"].includes(s.type) && (s.el.matches(":hover") || s.el.matches(":focus-visible")), down = hot && s.el.matches(":active");
      s.hover += ((down ? -0.8 : hot ? 1 : 0) - s.hover) * ease(12);
      if (Math.abs(s.hover) < 1e-3) s.hover = 0;
      if (s.sw === "body") { s.tint = [1, 0.72, 0.3]; s.glow += (s.on * 0.75 - s.glow) * ease(10); if (s.glow < 1e-3) s.glow = 0; }
      if (s.nm) {
        const lit = struck.get(s.el) || 0;
        if (lit) struck.set(s.el, lit < 0.01 ? 0 : lit * (1 - ease(2.6)));
        s.glow = Math.max(lit * 1.3, s.el.getAttribute("aria-pressed") === "true" ? 0.6 : 0, s.type === "bar" ? 0.16 * now.dark : 0);
      }
      sum += s.r.map((v) => v.toFixed(2)) + s.hover.toFixed(3) + s.glow.toFixed(3) + (s.key || "");
      seen.push(s);
    }
    // nothing moved: leave the picture alone and let the machine rest
    sum += lamp + Object.values(now).map((v) => v.toFixed(4)) + top + canvas.width + fogDirty + time;
    if (sum === signature) { frames = 0; return; }
    signature = sum;
    if (frames++ > 30 && raw < 200) {
      slow = slow * 0.94 + raw * 0.06;
      if (slow > 25 && quality > 0.5) { quality *= 0.84; frames = 0; slow = 16; resize(); }
    }
    if (fogDirty) {
      gl.bindTexture(gl.TEXTURE_2D, fogTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fog);
      fogDirty = false;
    }
    if (artDirty) hang();
    gl.activeTexture(gl.TEXTURE3);
    gl.bindTexture(gl.TEXTURE_2D, artTex);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, fogTex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, fogTex);
    gl.activeTexture(gl.TEXTURE0);

    const on = (n) => seen.filter((s) => s.layer === n && !s.print), [A, B] = targets;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, null);

    // 1. wall, print, and the shadows and rainbows of everything standing on it
    gl.bindFramebuffer(gl.FRAMEBUFFER, A.f);
    gl.disable(gl.BLEND);
    shared(wall, L, top);
    gl.uniform1f(wall.u("uPage"), W);
    gl.uniform1i(wall.u("uArt"), 3);
    gl.uniform2f(wall.u("uArtSize"), ...artSize);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND);
    drawCast(on(0), L, top);
    const prints = seen.filter((s) => s.print);
    if (prints.length) {
      shared(ink, L, top);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      prints.forEach((s) => { s.tint = now.dark > 0.5 ? [0.42, 0.2, 1.1] : [0.09, 0.01, 0.3]; put(ink, s, 2); });
    }
    gl.bindTexture(gl.TEXTURE_2D, A.t);
    gl.generateMipmap(gl.TEXTURE_2D);

    // 2. panels and letters, then the parts let into them
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, A.f);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, B.f);
    gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, B.f);
    drawGlass(on(0), L, top, A.t, false);
    drawGlass(on(1), L, top, A.t, false);
    gl.bindTexture(gl.TEXTURE_2D, null);
    drawCast(on(2), L, top);
    gl.bindTexture(gl.TEXTURE_2D, B.t);
    gl.generateMipmap(gl.TEXTURE_2D);

    const show = () => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      shared(copy, L, top);
      gl.bindTexture(gl.TEXTURE_2D, B.t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
    };

    // 3. the nav, copied out to its own fixed canvas
    const bar = on(3), body = bar.find((s) => s.type === "nav");
    if (body) {
      const lens = bar.find((s) => s.follow), [x, y, w, h] = body.r;
      show();
      drawGlass(bar, L, top, B.t, true, lens ? lens.r[0] + lens.r[2] / 2 - x - w / 2 : -w / 2);
      const cw = Math.round(w * scale), ch = Math.round(h * scale), c = body.corner * scale;
      if (navCanvas.width !== cw || navCanvas.height !== ch) { navCanvas.width = cw; navCanvas.height = ch; }
      navPen.save();
      navPen.clearRect(0, 0, cw, ch);
      navPen.beginPath();
      if (now.round > 0.5) navPen.roundRect(0, 0, cw, ch, c);
      else [[c, 0], [cw - c, 0], [cw, c], [cw, ch - c], [cw - c, ch], [c, ch], [0, ch - c], [0, c]].forEach((q) => navPen.lineTo(...q));
      navPen.clip();
      navPen.drawImage(canvas, x * scale, y * scale, cw, ch, 0, 0, cw, ch);
      navPen.restore();
    }

    // 4. the finished page
    show();
    drawGlass(on(2), L, top, B.t, true);
  }

  api.start = () => {
    collect();
    resize();
    addEventListener("resize", resize);
    requestAnimationFrame((t) => { last = t; frame(t); });
  };
  return api;
})();

/* ---------- the kit's parts ---------- */
(() => {
  const root = document.documentElement;
  root.classList.add(Glass.ok ? "gl" : "no-gl");
  Kit.needs('80px "Dela Gothic One"');
  const g = (selector, type) => Kit.part(selector, (e) => { e.dataset.g ||= type; });
  g(".k-card", "panel");
  g(".k-fold", "panel");
  g(".k-button, .k-home", "key");
  g(".k-field :is(input, textarea, select)", "well");
  g(".k-badge", "well");
  g(".k-switch input", "switch");
  g(".k-check input", "well");
  g(".k-screen", "screen");
  g(".k-pane", "pane");
  Kit.part(".k-choice > div", (e) => { e.dataset.g = "rail"; e.dataset.lens = "seg"; });
  Kit.part(".k-menu", (e) => { e.dataset.lens = "nav"; });

  // Every line of a heading is one casting, so split it where it would wrap.
  const cast = (e) => {
    const text = e.dataset.words ||= e.textContent.trim().replace(/\s+/g, " ");
    const css = getComputedStyle(e), pen = document.createElement("canvas").getContext("2d"), room = e.clientWidth;
    if (!room) return;
    pen.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
    const lines = [], gap = pen.measureText(" ").width + parseFloat(css.fontSize) * 0.16;
    let line = [], wide = 0;
    for (const word of text.split(" ")) {
      const w = pen.measureText(word).width;
      if (line.length && wide + gap + w > room) { lines.push(line.join(" ")); line = []; wide = 0; }
      wide += (line.length ? gap : 0) + w;
      line.push(word);
    }
    lines.push(line.join(" "));
    if (e.dataset.cast === lines.join("|")) return;
    e.dataset.cast = lines.join("|");
    e.replaceChildren(...lines.flatMap((l, i) => [i ? " " : "", Object.assign(document.createElement("span"), { className: "l", textContent: l })]));
    Glass.collect?.();
  };
  const sizes = new ResizeObserver((all) => all.forEach(({ target }) => cast(target)));
  if (Glass.ok) Kit.part(".k-title", (e) => { if (e.closest(".k-card, .k-fold, .k-pane, dialog")) return; cast(e); sizes.observe(e); });

  let on = false;
  Kit.after(() => { if (on) Glass.collect?.(); else { on = true; Glass.start(); } });

  // Prism.set({ dark: true, material: "diamond", round: 1, bevel: 1, frost: 1, coat: .6, single: 589 })
  const boost = 4;
  window.Prism = {
    set({ dark, material, single, ...rest }) {
      const { want } = Glass;
      if (dark !== undefined) { root.dataset.lights = dark ? "off" : "on"; want.dark = dark ? 1 : 0; }
      if (material) [want.A, want.B] = Optics.cauchy(Optics.MATERIALS[material], boost);
      if (single !== undefined) { want.mono = single ? 1 : 0; if (single) want.nm = single; }
      for (const k of ["round", "bevel", "frost", "coat"]) if (rest[k] !== undefined) want[k] = +rest[k];
    },
    // Draw on the wall behind the glass: Prism.wall((pen, w, h) => { ... }). Page pixels, from the top. null brings the rings back.
    wall: (draw, height) => Glass.wall?.(draw, height),
    // Change a heading's words. Setting textContent would drop the casting.
    say(e, words) { e.dataset.words = words; delete e.dataset.cast; cast(e); },
    strike: (e) => Glass.strike(e), colour: (nm, alpha) => Optics.css(nm, alpha), materials: Optics.MATERIALS,
  };
  Prism.set({ material: "flint", dark: root.dataset.lights === "off" });
})();
