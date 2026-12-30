/* Frutiger Aero. A living meadow, lake and sky behind glossy glass. Load after parts.js. */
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
  function buttonBase(part, shine) {
    const dark = shade(part, 0.24, 0.08), sunny = part.h > 42 && part.h < 168 && part.v > 35;
    let L = sunny ? (part.h < 80 ? 0.74 : 0.8) : 0.57, base, ratio;
    const text = sunny ? dark : WHITE;
    for (let i = 0; i < 40; i++) {
      base = shade(part, L, 0.21);
      ratio = contrast(text, over(WHITE, base, 0.16 * shine)); // the gloss lies over the label too
      if (ratio >= 4.6) break;
      L += sunny ? 0.01 : -0.01;
    }
    return { base, text, ratio, L };
  }

  /* ---------- everything the stylesheet needs ---------- */
  function tokens(t) {
    const night = t.time === "night", { sky, land, water, gloss } = t.parts, out = {};
    const ramp = (key, part, L) => {
      out[`--${key}-pale`] = css(shade(part, 0.95, 0.05));
      out[`--${key}-light`] = css(shade(part, Math.min(L + 0.19, 0.9), 0.17));
      out[`--${key}`] = css(shade(part, L, 0.21));
      out[`--${key}-dark`] = css(shade(part, L - 0.14, 0.18));
      out[`--${key}-edge`] = css(shade(part, L - 0.27, 0.13));
    };
    ramp("sky", sky, 0.66);
    ramp("land", land, 0.7);
    ramp("water", water, 0.66);
    ramp("gloss", gloss, 0.67);
    const b = buttonBase(gloss, t.shine);
    out["--btn"] = css(b.base);
    out["--btn-light"] = css(shade(gloss, Math.min(b.L + 0.2, 0.93), 0.17));
    out["--btn-dark"] = css(shade(gloss, b.L - 0.09, 0.19));
    out["--btn-edge"] = css(shade(gloss, b.L - 0.24, 0.13));
    out["--btn-text"] = css(b.text);
    out["--btn-shadow"] = b.text === WHITE ? css(shade(gloss, 0.25, 0.1), 0.65) : "rgb(255 255 255 / .55)";

    const ink = night ? shade(sky, 0.97, 0.015) : shade(sky, 0.25, 0.075), soft = night ? shade(sky, 0.88, 0.04) : shade(sky, 0.35, 0.07);
    const pane = night ? shade(sky, 0.19, 0.05) : WHITE, clear = night ? 0.6 + 0.3 * t.frost : 0.62 + 0.3 * t.frost;
    const behind = night ? shade(land, 0.5, 0.17) : shade(land, 0.42, 0.13); // the least helpful thing that can sit behind a panel
    out["--ink"] = css(ink);
    out["--soft"] = css(soft);
    out["--pane"] = css(pane, clear);
    out["--pane-solid"] = css(night ? shade(sky, 0.24, 0.05) : shade(sky, 0.985, 0.01));
    out["--well"] = night ? "rgb(0 0 0 / .3)" : "rgb(255 255 255 / .6)";
    out["--line"] = css(ink, 0.2);
    out["--title-top"] = css(night ? WHITE : shade(sky, 0.46, 0.15));
    out["--title-low"] = css(night ? shade(sky, 0.84, 0.08) : shade(sky, 0.25, 0.1));
    out["--title-glow"] = night ? css(shade(sky, 0.2, 0.08), 0.8) : "rgb(255 255 255 / .9)";
    out["--deep"] = css(shade(water, 0.27, 0.09));
    out["--shine"] = t.shine;
    return { css: out, report: { button: b.ratio, panel: contrast(soft, over(pane, behind, clear)) } };
  }

  /* ---------- everything the landscape needs, as linear light ---------- */
  function scene(t) {
    const { sky, land, water, gloss } = t.parts, S = (L, c) => shade(sky, L, c), G = (L, c) => shade(land, L, c), W = (L, c) => shade(water, L, c);
    const warm = (L, c) => linear(L, Math.min(c, limit(L, 62)), 62);
    const sets = {
      day: { skyA: S(0.56, 0.17), skyB: S(0.77, 0.115), skyC: S(0.95, 0.035), cloudL: [1.05, 1.05, 1.05], cloudD: S(0.83, 0.05), sunC: [1.3, 1.24, 1.08], grassA: G(0.4, 0.13), grassB: G(0.66, 0.2), grassC: G(0.88, 0.2), waterA: W(0.86, 0.1), waterB: W(0.63, 0.15), waterC: W(0.4, 0.13), sun: [0.4, 0.37, -0.84], night: 0 },
      evening: { skyA: S(0.46, 0.15), skyB: mix(S(0.72, 0.13), warm(0.8, 0.12), 0.4), skyC: mix(S(0.9, 0.05), warm(0.88, 0.13), 0.75), cloudL: warm(0.93, 0.08), cloudD: S(0.62, 0.1), sunC: [1.7, 1.0, 0.5], grassA: G(0.32, 0.11), grassB: mix(G(0.55, 0.17), warm(0.6, 0.12), 0.2), grassC: mix(G(0.8, 0.18), warm(0.86, 0.13), 0.45), waterA: mix(W(0.8, 0.1), warm(0.85, 0.12), 0.4), waterB: W(0.52, 0.14), waterC: W(0.32, 0.11), sun: [0.3, 0.15, -0.94], night: 0.12 },
      night: { skyA: S(0.17, 0.08), skyB: S(0.33, 0.13), skyC: S(0.55, 0.13), cloudL: S(0.55, 0.07), cloudD: S(0.27, 0.08), sunC: [0.75, 0.85, 1.0], grassA: G(0.16, 0.05), grassB: G(0.33, 0.1), grassC: G(0.55, 0.14), waterA: W(0.55, 0.12), waterB: W(0.34, 0.12), waterC: W(0.19, 0.08), sun: [0.36, 0.5, -0.79], night: 1 },
    };
    return { ...sets[t.time], glossC: shade(gloss, 0.72, 0.2), landC: shade(land, 0.8, 0.2) };
  }

  return { shade, css, contrast, tokens, scene };
})();

/* The landscape: a real 3D meadow, lake and hills with wind in the grass, then the water you sink into. */
const Scene = (() => {
  const canvas = Object.assign(document.createElement("canvas"), { className: "aero-scene" });
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const want = { wind: 0.4, cloud: 0.45, bubbles: 0.5 }, now = { ...want };
  let colours = null, target = null, popped = () => {};
  const api = { ok: !!gl, want, paint(c) { target = c; colours ||= structuredClone(c); }, onPop(f) { popped = f; }, start() {}, burst() {}, pop: () => false };
  if (!gl) return api;

  const NAMES = ["skyA", "skyB", "skyC", "cloudL", "cloudD", "sunC", "grassA", "grassB", "grassC", "waterA", "waterB", "waterC", "glossC", "landC"];
  const common = `#version 300 es
precision highp float;
precision highp int;
uniform vec3 uEye, uR, uU, uF, uSun;
uniform float uAsp, uTan, uT, uGust, uWind, uCloud, uNight;
uniform vec2 uRes;
${NAMES.map((n) => `uniform vec3 ${n};`).join("\n")}
float hash(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 6; i++){ s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
// ground height. p.x is sideways, p.y is distance ahead
float ground(vec2 p){
  float x = p.x, d = p.y;
  float shore = smoothstep(9., 27., d + 3.5 * sin(x * .13 + .4) - abs(x + 3.) * .32);
  float near = 1.75 + .55 * sin(x * .16 + .9) + .25 * sin(x * .33 + d * .24) + min(x * x * .006, 3.);
  float far = smoothstep(72., 140., d + 17. * sin(x * .027 + 1.)) * (9.5 + 6. * sin(x * .036 + 2.4) + 3.6 * sin(x * .083 + d * .031) + 1. * sin(x * .19 - d * .07));
  float mid = 5.5 * exp(-pow((x - 46.) / 24., 2.) - pow((d - 62.) / 17., 2.)) + 4.8 * exp(-pow((x + 50.) / 26., 2.) - pow((d - 70.) / 15., 2.));
  return mix(near, -2.2, shore) + far + mid * 1.5;
}
vec4 project(vec3 p){ p -= uEye; float z = dot(p, uF), n = .1, f = 420.; return vec4(dot(p, uR) / (uAsp * uTan), dot(p, uU) / uTan, (f + n) / (f - n) * z - 2. * f * n / (f - n), z); }
vec3 sky(vec3 d, bool clouds){
  float y = max(d.y, 0.);
  vec3 c = mix(skyC, skyB, smoothstep(0., .22, y)); c = mix(c, skyA, smoothstep(.12, .72, y));
  float s = max(dot(d, uSun), 0.);
  c += sunC * (pow(s, 900.) * 5. + pow(s, 60.) * .34 + pow(s, 7.) * .13) * mix(1., .45, uNight);
  if (uNight > .01){
    vec2 g = d.xy / (1. - d.z) * 150.; vec2 i = floor(g); float h = hash(i);
    c += uNight * step(.965, h) * smoothstep(.32, 0., length(fract(g) - .5)) * (.35 + .65 * fract(h * 91.)) * smoothstep(.05, .3, y);
    // aurora in the colours of the land and the buttons
    for (int k = 0; k < 2; k++){
      float f = float(k), x = d.x * (1.6 + f * .5) + f * 2., yy = .26 + f * .12 + .1 * sin(x * 2.1 + uT * .1 + f) + .05 * sin(x * 5. - uT * .13);
      float v = (y - yy), a = smoothstep(-.012, .012, v) * exp(-max(v, 0.) * 9.) * (.45 + .55 * noise(vec2(x * 16., uT * .3)));
      c += uNight * a * mix(landC, glossC, f) * .55 * smoothstep(1.5, .3, abs(d.x));
    }
  }
  if (clouds && d.y > .0){
    vec2 p = vec2(d.x * 1.25, d.y * 2.1 + .1) / (d.y * .9 + .42) * 2.3; p.x -= uGust * .02;
    float warp = noise(p * 1.7 + 9.) * .35, th = mix(.74, .36, uCloud);
    float a = fbm(p + warp), b = fbm(p + warp + vec2(.10, .16));
    float dens = smoothstep(th, th + .13, a), thick = smoothstep(th, th + .4, a);
    float lit = clamp(.72 + (a - b) * 3.2 - thick * .28, 0., 1.);
    vec3 cl = mix(cloudD, cloudL, lit) + sunC * pow(s, 8.) * .16;
    c = mix(c, cl, dens * smoothstep(.0, .09, d.y) * .97);
  }
  return c;
}
vec3 encode(vec3 c){ vec3 hot = .8 + .2 * (1. - exp(-(c - .8) / .2)); c = mix(c, hot, step(.8, c)); return pow(max(c, 0.), vec3(1. / 2.2)); }
vec3 haze(vec3 c, float d){ return mix(c, mix(skyC, skyB, .35), 1. - exp(-pow(max(d - 14., 0.) / 175., 1.25))); }
`;
  const full = `#version 300 es
void main(){ gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., .9999, 1.); }`;

  const skyFrag = `${common} out vec4 o;
void main(){ vec2 n = gl_FragCoord.xy / uRes * 2. - 1.; vec3 d = normalize(uF + uR * n.x * uAsp * uTan + uU * n.y * uTan);
  o = vec4(encode(sky(d, true)) + (hash(gl_FragCoord.xy) - .5) / 180., 1.); }`;

  const landVert = `${common} layout(location=0) in vec2 a; out vec3 w;
void main(){ float d = -7. + 235. * pow(a.y, 2.3); float x = a.x * ((d + 9.) * uTan * max(uAsp, 1.) * 1.35 + 9.); w = vec3(x, ground(vec2(x, d)), -d); gl_Position = project(w); }`;
  const landFrag = `${common} in vec3 w; out vec4 o;
void main(){
  vec2 p = vec2(w.x, -w.z); float d = p.y, e = .12 + d * .004;
  vec3 n = normalize(vec3(ground(p - vec2(e, 0)) - ground(p + vec2(e, 0)), 2. * e, -(ground(p - vec2(0, e)) - ground(p + vec2(0, e)))));
  float sun = max(dot(n, uSun), 0.), fine = noise(p * vec2(9., 3.5)) * .6 + noise(p * vec2(2.2, .8)) * .4, broad = noise(p * .06 + uGust * .015);
  float t = .28 + sun * .62 + (fine - .5) * .5 * exp(-d * .012) + (broad - .5) * .5;
  vec3 c = mix(grassA, grassB, smoothstep(.05, .75, t)); c = mix(c, grassC, smoothstep(.62, 1.25, t) * .85);
  c *= mix(.62, 1., smoothstep(0., 16., d + 4.)); // under the blades it is darker
  c = mix(c, mix(waterA, vec3(1), .35) * mix(1., .4, uNight), smoothstep(.34, .05, w.y) * .55);
  float s = pow(max(dot(normalize(w - uEye), uSun), 0.), 4.);
  c += grassC * s * .22;
  o = vec4(encode(haze(c, d)), 1.);
}`;

  const lakeVert = `${common} out vec3 w;
void main(){ vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1); w = vec3((c.x * 2. - 1.) * 330., 0., -mix(4., 260., c.y)); gl_Position = project(w); }`;
  const lakeFrag = `${common} in vec3 w; out vec4 o;
void main(){
  vec2 p = vec2(w.x, -w.z); vec3 v = normalize(w - uEye); float d = length(w - uEye), k = .5 + uWind;
  vec2 q = p * vec2(.55, 1.1), s = vec2(uT * .35, uT * .22);
  vec2 g = vec2(noise(q + s) - noise(q + s + vec2(.35, 0)), noise(q - s.yx) - noise(q - s.yx + vec2(0, .35))) + .6 * vec2(noise(q * 3.1 - s) - .5, noise(q * 2.7 + s) - .5);
  vec3 n = normalize(vec3(g.x * .16 * k, 1., g.y * .16 * k) * vec3(exp(-d * .008), 1., exp(-d * .008)));
  vec3 r = reflect(v, n); r.y = abs(r.y);
  float F = .05 + .95 * pow(1. - max(dot(-v, n), 0.), 4.);
  vec3 ref = sky(r, true); ref = mix(haze(mix(grassA, grassB, .55), 70.), ref, smoothstep(.035, .1, r.y + g.x * .02));
  float bed = smoothstep(-2., 0., ground(p));
  vec3 body = mix(waterB, waterA, bed * .8); body = mix(body, waterC, smoothstep(60., 10., d) * (1. - bed) * .3);
  vec3 c = mix(body, ref, clamp(F * .85, 0., .8));
  c += sunC * pow(max(dot(r, uSun), 0.), 260.) * 2.5 * mix(1., .5, uNight);
  float foam = smoothstep(-.16, -.02, ground(p) + .05 * sin(uT * .9 + p.x)); c = mix(c, vec3(1) * mix(1., .4, uNight), foam * .5);
  o = vec4(encode(haze(c, d * .6)), 1.);
}`;

  const bladeVert = `${common} layout(location=0) in vec4 i; out vec4 c; out float dist;
void main(){
  float t = gl_VertexID == 6 ? 1. : float(gl_VertexID / 2) / 3., side = gl_VertexID == 6 ? 0. : float(gl_VertexID % 2) * 2. - 1.;
  vec2 p = i.xy; float y = ground(p);
  float r = i.z, q = i.w;
  float size = (.24 + .34 * r * r + .1 * q) * smoothstep(31., 22., p.y) * smoothstep(.12, .5, y);
  float a = q * 6.283, gust = noise(p * .22 + vec2(-uGust * .5, uGust * .18));
  vec2 lean = vec2(cos(a), sin(a)) * (.22 + .4 * fract(r * 7.)) + vec2(1., .25) * (gust * gust * 1.5 * uWind + .07 * sin(uT * (2. + r * 2.) + a * 3.) * (.3 + uWind));
  float b = t * t; vec3 w = vec3(p.x, y, -p.y); w.xz += vec2(lean.x, -lean.y) * b * size; w.y += (t - .32 * b * min(dot(lean, lean), 1.2)) * size;
  float wide = (.013 + .0011 * max(p.y, 0.)) * (1. - t * .75) * (.7 + r * .6);
  w += uR * side * wide;
  gl_Position = size < .02 ? vec4(9, 9, 9, 1) : project(w);
  vec3 v = normalize(w - uEye); float back = pow(max(dot(v, uSun), 0.), 5.);
  vec3 g = mix(grassA * .75, grassB, smoothstep(.0, .62, t)); g = mix(g, grassC, smoothstep(.45, 1., t) * (.35 + .55 * q));
  g *= .8 + .35 * noise(p * .5) + .12 * fract(q * 17.);
  g += grassC * back * t * .55 + sunC * gust * uWind * t * .07;
  c = vec4(g, side); dist = p.y;
}`;
  const bladeFrag = `${common} in vec4 c; in float dist; out vec4 o;
void main(){ o = vec4(encode(haze(c.rgb * (1. + c.a * .12), dist)), 1.); }`;

  // kind 0 daisies, 1 wind turbines
  const standVert = `${common} layout(location=0) in vec4 i; uniform int uKind; out vec2 c; out vec2 k;
void main(){ c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vec2 p = i.xy; vec3 w = vec3(p.x, ground(p), -p.y); k = vec2(i.w, p.y);
  if (uKind == 0){ float gust = noise(p * .22 + vec2(-uGust * .5, uGust * .18)); w.y += .38 + i.w * .14; w.x += gust * gust * .4 * uWind; w += (uR * c.x + uU * c.y * .72) * i.z * step(.5, w.y); }
  else { w.y += i.z * .98; w += (uR * c.x + uU * c.y) * i.z; }
  gl_Position = project(w); }`;
  const standFrag = `${common} in vec2 c; in vec2 k; uniform int uKind; out vec4 o;
float seg(vec2 p, vec2 a, vec2 b, float r0, float r1){ vec2 d = b - a; float h = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return length(p - a - d * h) - mix(r0, r1, h); }
void main(){
  vec3 col; float a;
  if (uKind == 0){
    float r = length(c), t = atan(c.y, c.x) + k.x * 6., pet = .62 + .34 * pow(abs(cos(t * 5.5)), .6), e = fwidth(r) * 1.2;
    a = smoothstep(pet + e, pet - e, r); float eye = smoothstep(.3 + e, .3 - e, r);
    col = mix(vec3(1.) * (.74 + .3 * r) , vec3(1., .66, .03) * (1.15 - r), eye) * mix(1., .38, uNight);
  } else {
    float e = fwidth(c.x) * 1.1, d = seg(c, vec2(0), vec2(0, -1.), .014, .028), t = uGust * .45 + k.x * 6.;
    for (int j = 0; j < 3; j++){ float q = t + float(j) * 2.0944; vec2 u = vec2(sin(q), cos(q)); d = min(d, seg(c, u * .03, u * .78, .026, .005)); }
    d = min(d, length(c) - .04); a = smoothstep(e, -e, d);
    col = haze(mix(vec3(.80, .86, .92), vec3(1.05), smoothstep(-.03, .03, c.x)) * mix(1., .4, uNight), k.y * .35);
  }
  if (a < .01) discard; o = vec4(encode(col) * a, a);
}`;

  const seaFrag = `${common} uniform float uLine, uDeep; out vec4 o;
float light(vec2 p){ float s = 0.; for (int i = 0; i < 3; i++){ p = mat2(.8, .6, -.6, .8) * p * 1.35 + 2.; vec2 q = p + vec2(sin(p.y * 1.3 + uT * .5), cos(p.x * 1.1 - uT * .4)) * .7; s += pow(1. - abs(sin(q.x) * .5 + sin(q.y) * .5), 5.); } return s / 3.; }
void main(){
  vec2 uv = gl_FragCoord.xy / uRes; float x = uv.x * uAsp;
  float edge = uLine + (.012 * sin(x * 3.1 + uT * .9) + .008 * sin(x * 6.7 - uT * 1.3) + .005 * sin(x * 13. + uT * 1.7)) * (.7 + uWind);
  float v = edge - uv.y; if (v < -.004) discard;
  float depth = max(v, 0.) + uDeep * .42;
  vec3 c = mix(waterA, waterB, smoothstep(0., .42, depth)); c = mix(c, waterC, smoothstep(.3, 1.5, depth)); c *= mix(1., .7, smoothstep(1.2, 2.6, depth));
  vec2 src = vec2(uAsp * .68, edge + .55 + uDeep * .5); vec2 r = vec2(x, uv.y) - src; float a = atan(r.x, -r.y);
  float rays = noise(vec2(a * 9. + uT * .06, uT * .11)) * noise(vec2(a * 23. - uT * .09, 4. + uT * .07));
  c += mix(waterA, mix(waterB, waterA, .4), smoothstep(.2, 1.4, depth)) * pow(rays, 1.4) * 1.25 * exp(-depth * .8) * mix(1., .45, uNight);
  float near = exp(-max(v, 0.) * 7.) * exp(-uDeep * 2.);
  c += vec3(1) * light(vec2(x * 7., v * 26.)) * near * .55 * mix(1., .4, uNight);
  vec2 g = vec2(x, uv.y - uT * .008 + uDeep * .6) * 46.; float h = hash(floor(g)); c += waterA * step(.95, h) * smoothstep(.16, 0., length(fract(g) - .5 + (fract(h * 53.) - .5) * .5)) * .4;
  c = mix(c, mix(waterA, vec3(1), .75) * mix(1., .55, uNight), exp(-pow((v - .003) / .0032, 2.)) * .95);
  c = mix(c, waterC, exp(-pow((v - .017) / .009, 2.)) * .35);
  float al = smoothstep(-.004, .0, v); o = vec4(encode(c) * al, al);
}`;

  // kind 0 bubbles, 1 fish, 2 lens flare. i = x, y, radius in px, state
  const floatVert = `#version 300 es
precision highp float; layout(location=0) in vec4 i; uniform vec2 uRes; uniform int uKind; out vec2 c; out float k; out float px;
void main(){ c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; k = i.w; px = 1. / abs(i.z); vec2 s = uKind == 1 ? vec2(i.z, abs(i.z) * .62) : vec2(i.z) * (i.w > 1. ? 1.7 : 1.04); vec2 q = i.xy + c * s; if (uKind == 0) c *= (i.w > 1. ? 1.7 : 1.04); gl_Position = vec4(q / uRes * 2. - 1., 0., 1.); }`;
  const floatFrag = `${common} uniform int uKind; in vec2 c; in float k; in float px; out vec4 o;
void main(){
  if (uKind == 2){ float r = length(c), a = smoothstep(1., .94, r) * (.35 + .65 * smoothstep(.3, 1., r)) * k; o = vec4(mix(vec3(1), k > .1 ? glossC : waterA, .5) * a, 0.); return; }
  if (uKind == 1){
    vec2 p = c; p.y += sin(p.x * 2.6 - uT * 7. + k * 20.) * .09 * (p.x + .75);
    float u = (p.x + .22) / .66, body = abs(u) < 1. ? .54 * pow(1. - u * u, .62) * (1. - .28 * u) : -1.;
    float e = px * 2.4, d = abs(p.y) - body, tail = max(abs(p.y) - (p.x - .28) * 1.05, p.x - .86 + .2 * cos(p.y * 3.));
    if (p.x < .28) tail = 1.; float fin = max(abs(p.x + .05 - (p.y - .4) * .5) - .3 * (1. - (p.y - .3) * 1.9), .3 - p.y);
    float a = smoothstep(e, -e, min(min(d, tail), fin));
    vec3 g = mix(glossC * .55, glossC * 1.25, smoothstep(-.5, .45, p.y)); if (d > 0.) g *= .85;
    g = mix(g, vec3(1.02), smoothstep(.055, .035, abs(p.x + .3 - p.y * p.y * .4)) + smoothstep(.055, .035, abs(p.x - .1 - p.y * p.y * .4)));
    g += .55 * smoothstep(.12, 0., abs(p.y - body * .55)) * smoothstep(.55, .1, abs(u));
    float eye = length(p - vec2(-.62, .08)); g = mix(g, vec3(1), smoothstep(.085, .07, eye)); g = mix(g, vec3(.01), smoothstep(.055, .04, eye));
    a *= .55 + .45 * k; g = mix(waterB, g, .55 + .45 * k); o = vec4(encode(g) * a, a); return;
  }
  float r = length(c);
  if (k > 1.){ // popping
    float t = k - 1., a = 0.; for (int j = 0; j < 11; j++){ float q = float(j) * .571 + 1.; vec2 at = vec2(cos(q), sin(q)) * (.95 + t * .55 * (.6 + .4 * sin(q * 7.))) - vec2(0, t * t * .3); a += smoothstep(.09 * (1. - t), .05 * (1. - t), length(c - at)); }
    a = min(a, 1.) * (1. - t) + smoothstep(.05, 0., abs(r - 1. - t * .2)) * (1. - t) * .4; o = vec4(vec3(a), a * .8); return;
  }
  if (r > 1.02) discard;
  float in1 = smoothstep(1., 1. - px * 2.2, r), z = sqrt(max(1. - r * r, 0.)), rim = pow(r, 5.);
  float a1 = atan(c.y, c.x), film = r * r * 7. + sin(a1 * 2. + uT * .4) * 1.1;
  vec3 iris = .5 + .5 * cos(film + vec3(0., 2.1, 4.2)); vec3 tint = mix(mix(waterA, glossC, .35), iris, .38);
  float hot = smoothstep(.26, .06, length((c - vec2(-.36, .5)) * mat2(.8, -.6, .6, .8) * vec2(.8, 1.7))), dot2 = smoothstep(.09, .03, length(c - vec2(-.62, .16)));
  float bow = smoothstep(.13, 0., abs(length(c - vec2(-.05, .06)) - .84)) * smoothstep(.1, .9, dot(normalize(c + 1e-4), normalize(vec2(.55, -.8))));
  float top = smoothstep(.95, .2, length((c - vec2(0., .42)) * vec2(1.15, 1.9))) * .16;
  float A = (rim * .62 + .07) * in1; vec3 col = tint * A * 1.15 + vec3(1) * (hot * .92 + dot2 * .8 + bow * .62 + top) * in1;
  col *= mix(1., .7, uNight); o = vec4(col, clamp(A * .55 + hot * .85 + dot2 * .7 + bow * .4 + top * .5, 0., 1.) * in1) * k;
}`;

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
  const P = { sky: program(full, skyFrag), land: program(landVert, landFrag), lake: program(lakeVert, lakeFrag), blade: program(bladeVert, bladeFrag), stand: program(standVert, standFrag), sea: program(full, seaFrag), float: program(floatVert, floatFrag) };
  if (!api.ok) return api;

  const bare = gl.createVertexArray();
  const list = (data, size, per, usage = gl.STATIC_DRAW) => {
    const vao = gl.createVertexArray(), buf = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(0, per);
    return { vao, buf, n: data.length / size };
  };
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const small = Math.min(innerWidth, innerHeight) < 600;
  const field = (n, near, far, power, size) => new Float32Array(Array.from({ length: n }, () => {
    const d = near + (far - near) * rnd() ** power;
    return [(rnd() * 2 - 1) * ((d + 9) * 0.95 + 3), d, size ? size * (0.7 + rnd() * 0.6) : rnd(), rnd()];
  }).flat());
  const blades = list(field(small ? 42000 : 88000, -3.5, 31, 1.35), 4, 1), daisies = list(field(230, -1.5, 15, 1.2, 0.085), 4, 1);
  const turbines = list(new Float32Array([-37, 134, 13, 0.1, -20, 150, 12, 0.5, 44, 140, 14, 0.3, 62, 128, 12, 0.8]), 4, 1);
  const NX = 150, NZ = 230, grid = [], tri = [];
  for (let z = 0; z <= NZ; z++) for (let x = 0; x <= NX; x++) grid.push((x / NX) * 2 - 1, z / NZ);
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) { const a = z * (NX + 1) + x, b = a + NX + 1; tri.push(a, a + 1, b, b, a + 1, b + 1); }
  const land = list(new Float32Array(grid), 2, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(tri), gl.STATIC_DRAW);
  const floats = list(new Float32Array(4 * 90), 4, 1, gl.DYNAMIC_DRAW);

  let W = 1, H = 1, scale = 1, quality = 1;
  const resize = () => {
    W = innerWidth; H = innerHeight;
    scale = Math.min(Math.min(devicePixelRatio || 1, 1.75) * quality, Math.sqrt(4.2e6 / (W * H)));
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
  };

  /* ---------- bubbles and fish, in CSS pixels from the bottom left ---------- */
  const bubble = (sea, first) => ({ x: Math.random() * W, y: first ? Math.random() * H : -60, r: (sea ? 5 + 26 * Math.random() ** 2.5 : 9 + 36 * Math.random() ** 2), sp: 0.5 + Math.random(), ph: Math.random() * 9, pop: 0, a: first ? 1 : 0 });
  let bubbles = [];
  const fish = Array.from({ length: 22 }, (_, i) => { const g = i % 2, k = Math.random(); return { g, ox: (Math.random() - 0.5) * 420, oy: (Math.random() - 0.5) * 190, r: 20 + 26 * k, k, ph: Math.random() * 9 }; });
  // Give one section data-water and the view sinks below the surface as it arrives.
  const water = () => [...document.querySelectorAll("[data-water]")].find((e) => e.offsetHeight);
  let t = 0, gust = 0, last = 0, slow = 0, frames = 0, line = -1;

  api.pop = (x, y) => {
    const hit = bubbles.find((b) => !b.pop && Math.hypot(b.x - x, b.y - (H - y)) < b.r + 7);
    if (!hit) return false;
    hit.pop = 0.001;
    popped(hit.r);
    return true;
  };
  api.burst = (n, x = W / 2, y = H * 0.3) => { for (let i = 0; i < n && bubbles.length < 80; i++) bubbles.push({ ...bubble(false, true), x: x + (Math.random() - 0.5) * 260, y: y + (Math.random() - 0.5) * 80, sp: 1.6 + Math.random() * 2, a: 0, extra: true }); };

  const norm = (v) => { const l = Math.hypot(...v); return v.map((k) => k / l); };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  let cam = 0;

  function frame(ts) {
    requestAnimationFrame(frame);
    const raw = ts - last, dt = Math.min(0.05, raw / 1000);
    last = ts;
    if (document.hidden) return;
    if (frames++ > 50 && raw < 200) {
      slow = slow * 0.95 + raw * 0.05;
      if (slow > 25 && quality > 0.5) { quality *= 0.84; frames = 0; slow = 16; resize(); }
    }
    const ease = 1 - Math.exp(-dt * 4);
    for (const k in want) now[k] += (want[k] - now[k]) * ease;
    for (const k in target) colours[k] = Array.isArray(target[k]) ? colours[k].map((v, i) => v + (target[k][i] - v) * ease) : colours[k] + (target[k] - colours[k]) * ease;
    if (!STILL) { t += dt; gust += dt * (0.25 + now.wind * 3.4); }

    // the surface of the water is pinned to the top of the swim section
    const swim = water(), top = swim ? swim.getBoundingClientRect().top / H : 2, deep = Math.max(0, -top);
    line = 1 - top;
    const p = Math.max(0, Math.min(1, scrollY / Math.max(1, (swim ? swim.offsetTop : document.documentElement.scrollHeight) - H)));
    cam += (p - cam) * (STILL ? 1 : 1 - Math.exp(-dt * 6));
    const yaw = -0.1 + cam * 0.3 + (STILL ? 0 : Math.sin(t * 0.07) * 0.01), pitch = 0.105 - cam * 0.05;
    const F = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)], R = norm(cross(F, [0, 1, 0])), U = cross(R, F);
    const eye = [-1 + cam * 2.5, 4.15 - cam * 0.6, 5.2 - cam * 2.2], asp = W / H, tan = 0.44, sun = norm(colours.sun);

    const use = ({ p: prog, u }) => {
      gl.useProgram(prog);
      gl.uniform3fv(u("uEye"), eye); gl.uniform3fv(u("uR"), R); gl.uniform3fv(u("uU"), U); gl.uniform3fv(u("uF"), F); gl.uniform3fv(u("uSun"), sun);
      gl.uniform1f(u("uAsp"), asp); gl.uniform1f(u("uTan"), tan); gl.uniform1f(u("uT"), t); gl.uniform1f(u("uGust"), gust);
      gl.uniform1f(u("uWind"), now.wind); gl.uniform1f(u("uCloud"), now.cloud); gl.uniform1f(u("uNight"), colours.night);
      gl.uniform2f(u("uRes"), canvas.width, canvas.height);
      for (const n of NAMES) gl.uniform3fv(u(n), colours[n]);
      return u;
    };
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    if (line < 1.05) {
      gl.bindVertexArray(bare);
      use(P.sky); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.DEPTH_TEST);
      gl.bindVertexArray(land.vao); use(P.land); gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_INT, 0);
      gl.bindVertexArray(bare); use(P.lake); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.bindVertexArray(blades.vao); use(P.blade); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 7, blades.n);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      const u = use(P.stand);
      gl.uniform1i(u("uKind"), 1); gl.bindVertexArray(turbines.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, turbines.n);
      gl.uniform1i(u("uKind"), 0); gl.bindVertexArray(daisies.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, daisies.n);
      gl.disable(gl.DEPTH_TEST);
    }
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (line > -0.05) {
      const u = use(P.sea);
      gl.uniform1f(u("uLine"), Math.min(line, 1.3)); gl.uniform1f(u("uDeep"), deep);
      gl.bindVertexArray(bare); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    const u = use(P.float), send = (kind, rows) => {
      if (!rows.length) return;
      gl.uniform1i(u("uKind"), kind);
      gl.bindVertexArray(floats.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, floats.buf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(rows.flat()));
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, rows.length);
    };
    if (line > 0.5) send(1, fish.map((f) => {
      const dir = f.g ? 1 : -1, span = W + 900, x = ((((dir > 0 ? -t : t) * (26 + f.g * 14) + f.g * 700) % span) + span) % span - 450;
      return [(x + f.ox + Math.sin(t * 0.7 + f.ph) * 12) * scale, ((f.g ? 0.68 : 0.3) * H + f.oy + Math.sin(t * 0.9 + f.ph) * 9 + (top + 0.2) * -60) * scale, f.r * scale * dir * (small ? 0.75 : 1), f.k];
    }).filter((r) => r[1] < (line * H - 30) * scale));

    const sea = line > 0.5, count = Math.round((sea ? 40 : 20) * now.bubbles * (small ? 0.6 : 1));
    while (bubbles.length < count) bubbles.push(bubble(sea, frames < 5 || STILL));
    bubbles = bubbles.filter((b, i) => {
      if (b.pop) b.pop += dt * 3.2;
      else if (!STILL) { b.y += dt * (sea ? 34 : 13) * b.sp * (1.3 - b.r / 80); b.x += dt * (Math.sin(t * 0.8 + b.ph) * 9 + (sea ? 0 : now.wind * 34)); b.a = Math.min(1, b.a + dt * 1.5); } else b.a = 1;
      if (b.x > W + 60) b.x = -50;
      return b.pop < 1 && b.y < H + 70 && !(i >= count && !b.extra && b.y > H);
    });
    if (now.bubbles < 0.02) bubbles = bubbles.filter((b) => b.pop || b.extra);
    send(0, bubbles.slice(0, 90).map((b) => [b.x * scale, b.y * scale, b.r * scale, b.pop ? 1 + b.pop : b.a]));

    // lens flare, along the line from the sun through the middle
    const z = sun.reduce((s, v, i) => s + v * F[i], 0), sx = sun.reduce((s, v, i) => s + v * R[i], 0) / z / (asp * tan), sy = sun.reduce((s, v, i) => s + v * U[i], 0) / z / tan;
    const power = (1 - Math.min(1, colours.night * 1.2)) * Math.max(0, 1 - Math.max(0, line) * 1.6) * (1 - now.cloud * 0.6);
    if (power > 0.02 && Math.abs(sx) < 1.3) {
      gl.blendFunc(gl.ONE, gl.ONE);
      send(2, [[0.55, 34, 0.09], [0.2, 60, 0.05], [-0.25, 22, 0.13], [-0.5, 90, 0.05], [-0.85, 46, 0.08]].map(([k, r, a]) => [(sx * k * 0.5 + 0.5) * canvas.width, (sy * k * 0.5 + 0.5) * canvas.height, r * scale, a * power]));
    }
  }

  api.start = () => { resize(); addEventListener("resize", resize); requestAnimationFrame((ts) => { last = ts; frame(ts); }); };
  return api;
})();

/* ---------- the kit's parts ---------- */
(() => {
  const root = document.documentElement, KEYS = ["sky", "land", "water", "gloss"];
  // hue and vividness for sky, land, water, buttons
  const PRESETS = {
    Meadow: [245, 100, 134, 100, 225, 100, 240, 100],
    Lagoon: [218, 95, 162, 90, 192, 100, 188, 100],
    Citrus: [236, 90, 122, 100, 205, 95, 58, 100],
    Blossom: [345, 80, 148, 85, 305, 75, 0, 95],
    Grape: [295, 90, 158, 80, 280, 95, 312, 100],
    Peach: [45, 85, 105, 90, 22, 80, 32, 100],
    Mint: [178, 85, 150, 90, 170, 90, 155, 95],
    Heather: [262, 85, 335, 85, 250, 90, 330, 95],
    Lemon: [215, 80, 106, 100, 195, 80, 98, 100],
    Steel: [245, 22, 140, 35, 235, 28, 245, 20],
  };
  const unpack = (a) => Object.fromEntries(KEYS.map((k, i) => [k, { h: a[i * 2], v: a[i * 2 + 1] }]));
  const theme = { parts: unpack(PRESETS.Meadow), time: "day", shine: 1, frost: 0.3 };
  const paint = () => {
    const { css } = Colour.tokens(theme);
    for (const k in css) root.style.setProperty(k, css[k]);
    root.dataset.time = theme.time;
    root.style.colorScheme = theme.time === "night" ? "dark" : "light";
    Scene.paint(Colour.scene(theme));
    document.dispatchEvent(new CustomEvent("aero", { detail: theme }));
  };
  const put = (selector, name) => Kit.part(selector, (e) => e.classList.add(...name.split(" ")));
  put(".k-card, .k-fold", "glass");
  put(".k-button, .k-home", "btn");
  put(".k-switch", "switch");
  put(".k-choice > div", "seg");
  put(".k-menu", "shelf");
  Kit.part(".k-progress", (e) => { e.classList.add("bar"); if (!e.firstElementChild) e.append(document.createElement("i")); });
  // Aero.set({ mix: "Lagoon", time: "evening", wind: .4, cloud: .45, bubbles: .5 })
  window.Aero = {
    mixes: Object.keys(PRESETS),
    set({ mix, parts, time, shine, ...air }) {
      if (mix) theme.parts = unpack(PRESETS[mix]);
      if (parts) theme.parts = unpack(parts);
      if (time) theme.time = time;
      if (shine !== undefined) theme.shine = shine;
      for (const k of ["wind", "cloud", "bubbles"]) if (air[k] !== undefined) Scene.want[k] = air[k];
      paint();
    },
    burst: (n, x, y) => Scene.burst(n, x, y),
  };
  /* ---------- symbols: one white set, all cut on the same square ---------- */
  const ICONS = {"sun": "<circle cx=\"16\" cy=\"16\" r=\"6.500\"/><path d=\"M16 2.500v4M16 25.500v4M2.500 16h4M25.500 16h4M6.500 6.500l2.800 2.800M22.700 22.700l2.800 2.800M25.500 6.500l-2.800 2.800M9.300 22.700l-2.800 2.800\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\"/>", "moon": "<path d=\"M20.500 4A12.300 12.300 0 1 0 28 19.500 10.300 10.300 0 0 1 20.500 4z\"/>", "cloud": "<path d=\"M9 25a6 6 0 0 1-.8-12A8.500 8.500 0 0 1 24.600 14 5.700 5.700 0 0 1 24 25z\"/>", "wind": "<path d=\"M3 12.500h15.500a4 4 0 1 0-3.800-5.200M3 18h22a4 4 0 1 1-3.800 5.200M3 23.500h9.500\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\"/>", "drop": "<path d=\"M12 3c4 6 7 9.500 7 13.500a7 7 0 0 1-14 0C5 12.500 8 9 12 3z\"/><path d=\"M22.500 14c2.700 4 4.700 6.300 4.700 9.200a4.700 4.700 0 0 1-9.400 0l.1-.9c2-1.400 3.300-3.500 3.500-6z\"/>", "note": "<path d=\"M12 6.500 26 3.500v17.200a4.200 3.600 0 1 1-3-3.400V9.600l-8 1.700v12.900a4.200 3.600 0 1 1-3-3.400z\"/>", "fish": "<path d=\"M2.500 16C6 9.500 11 7.500 15.500 7.500c4.500 0 7.500 3 9 5.500L30 8.500c-1 5-1 10 0 15L24.500 19c-1.500 2.500-4.500 5.500-9 5.500C11 24.500 6 22.500 2.500 16zM9.500 12.800a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400z\" fill-rule=\"evenodd\"/>", "check": "<path d=\"m6 17 7 7L26.500 8.500\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "ask": "<path d=\"M10 11.500C10 7.800 12.600 5.500 16.200 5.500S22.500 7.700 22.500 11c0 4.600-6 4.700-6 9.300\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4.500\" stroke-linecap=\"round\"/><circle cx=\"16.500\" cy=\"26.500\" r=\"2.900\"/>", "shuffle": "<path d=\"M3.500 9.500H8c7 0 8.500 13 15.500 13H27M3.500 22.500H8c2.400 0 4.100-1.500 5.500-3.500M17.700 13c1.500-2 3.300-3.500 5.800-3.500H27\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.200\" stroke-linecap=\"round\"/><path d=\"m24.500 4.500 5.500 5-5.500 5zM24.500 17.500l5.500 5-5.500 5z\"/>", "lock": "<path d=\"M7 14h18v13H7zM10.500 14v-4a5.500 5.500 0 0 1 11 0v4\" stroke=\"currentColor\" stroke-width=\"2.600\" stroke-linejoin=\"round\" fill=\"none\"/><path d=\"M7 14h18v13H7z\"/>", "play": "<path d=\"M10 5.500v21a1 1 0 0 0 1.600.8l15-10.500a1 1 0 0 0 0-1.600l-15-10.500a1 1 0 0 0-1.600.8z\"/>", "pause": "<rect x=\"8\" y=\"6\" width=\"6\" height=\"20\" rx=\"1.500\"/><rect x=\"18\" y=\"6\" width=\"6\" height=\"20\" rx=\"1.500\"/>", "home": "<path d=\"M3.500 15.500 16 4.500l12.500 11\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M7.500 15.200 16 7.800l8.500 7.400V27h-6v-7h-5v7h-6z\"/>", "pin": "<path d=\"M16 2.500a10 10 0 0 0-10 10c0 7 10 17 10 17s10-10 10-17a10 10 0 0 0-10-10zm0 6a4 4 0 1 1 0 8 4 4 0 0 1 0-8z\" fill-rule=\"evenodd\"/>", "tent": "<path d=\"M13.300 3.500 16 7.600l2.700-4.100\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M16 6 2.500 27.500h8.300L16 17.500l5.200 10h8.300z\"/>", "calendar": "<path d=\"M9.500 3v5M22.500 3v5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M6 6h20a2 2 0 0 1 2 2v17.500a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm1.500 7v11h17V13z\" fill-rule=\"evenodd\"/><path d=\"M10 15.500h4v3.500h-4zM18 15.500h4v3.500h-4z\"/>", "heart": "<path d=\"M16 28S3 20 3 11.500A6.700 6.700 0 0 1 16 8.700a6.700 6.700 0 0 1 13 2.800C29 20 16 28 16 28z\"/>", "star": "<path d=\"m16 2.500 4 8.600 9.400 1.200-6.900 6.500 1.700 9.300-8.200-4.600-8.200 4.600 1.700-9.300-6.900-6.500 9.400-1.200z\"/>", "bell": "<path d=\"M16 3a8 8 0 0 0-8 8c0 7-3.500 8.500-3.500 11h23c0-2.500-3.500-4-3.500-11a8 8 0 0 0-8-8zM12 24.500a4 4 0 0 0 8 0z\"/>", "mail": "<path d=\"M5 7h22a2 2 0 0 1 2 1.600L16 18 3 8.600A2 2 0 0 1 5 7zM3 12.500l13 9.200 13-9.200V24a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>", "camera": "<path d=\"M11.500 5h9l2.500 4h4a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V11a2 2 0 0 1 2-2h4zm4.500 6.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z\" fill-rule=\"evenodd\"/><circle cx=\"16\" cy=\"17\" r=\"2.800\"/>", "book": "<path d=\"M3 6c5-1.500 9-1 12 1.500v19C12 24 8 23.500 3 25zM29 6c-5-1.500-9-1-12 1.500v19c3-2.500 7-3 12-1.500z\"/>", "bag": "<path d=\"M11 12V9a5 5 0 0 1 10 0v3\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M6 11h20l1.700 15.500a1.500 1.500 0 0 1-1.500 1.500H5.800a1.500 1.500 0 0 1-1.500-1.500z\"/>", "cup": "<path d=\"M22 13h2.500a4 4 0 0 1 0 8H22M11 3.500c-1.500 2 1.500 3 0 5M17 3.500c-1.500 2 1.500 3 0 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M5 11h18v9a7 7 0 0 1-7 7h-4a7 7 0 0 1-7-7z\"/>", "leaf": "<path d=\"M28 4C13 4 5 9 5 18c0 2 .5 3.800 1.500 5.300C10 17.500 15 14 21 12c-5.500 3.500-9.700 7.500-12.300 13.600A10 10 0 0 0 14 27C24 27 28 17 28 4z\"/><path d=\"M8.700 23.500 6 29\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "tree": "<path d=\"M16 2.500 6.500 14H10l-5.500 8.500h9.700V29h3.600v-6.500h9.700L22 14h3.500z\"/>", "boat": "<path d=\"M15 3v16H4.500zM18 7v12h8.500zM3 21.500h26c-1 4-4 6.500-7.500 6.500h-11C7 28 4 25.500 3 21.500z\"/>", "wave": "<path d=\"M2.500 10.500c4.500-4 7.500 4 13.500 0s9 4 13.500 0M2.500 17.500c4.500-4 7.500 4 13.500 0s9 4 13.500 0M2.500 24.500c4.500-4 7.500 4 13.500 0s9 4 13.500 0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "bike": "<path d=\"M8 22.500 13 12h8l3 10.500M13 12l4 10.500 4-10.500M10.500 9.500H15M21 12l-1.500-5H23\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.600\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"22\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\"/><circle cx=\"24\" cy=\"22\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\"/>", "walk": "<circle cx=\"17.500\" cy=\"5\" r=\"3\"/><path d=\"M16 11.500 14 19l5.500 4 1 6M14 19l-1.500 5-4 4.500M16 11.500l-5 2.500-1.500 4.500M17 11.500l3 4 4.500 1.500\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3.300\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "bed": "<path d=\"M3 6v21M3 23h26M29 27v-8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M5.500 14h23a2 2 0 0 1 2 2v5h-25z\"/><circle cx=\"9.500\" cy=\"10.500\" r=\"2.800\"/>", "key": "<path d=\"M11 3.500a7.500 7.500 0 1 0 5.700 12.400L19 18.300v3h3v3h3.300l1 1V28H29v-5.200L18 11.500A7.500 7.500 0 0 0 11 3.500zM9.500 7a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z\" fill-rule=\"evenodd\"/>", "person": "<circle cx=\"16\" cy=\"9.500\" r=\"6\"/><path d=\"M4 28c0-7 5-10.500 12-10.500S28 21 28 28z\"/>", "people": "<circle cx=\"11.500\" cy=\"10.500\" r=\"5\"/><path d=\"M2 26.500c0-6 4-9 9.500-9s9.500 3 9.500 9z\"/><circle cx=\"22.500\" cy=\"11.500\" r=\"4\"/><path d=\"M23.300 26.500H30c0-5-3-8-7.500-8-.8 0-1.600.1-2.300.3 2 1.700 3.100 4.200 3.100 7.700z\"/>", "phone": "<path d=\"M10.500 3.500 6 5.500C3.500 15 17 28.500 26.500 26l2-4.500-6.500-4-3 2.800c-3-1.400-5.900-4.300-7.300-7.300l2.800-3z\"/>", "search": "<circle cx=\"13.500\" cy=\"13.500\" r=\"8.500\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"4\"/><path d=\"m20.500 20.500 7 7\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/>", "clock": "<path d=\"M16 3a13 13 0 1 0 0 26 13 13 0 0 0 0-26zm-1.700 5.500h3.400v7l5 3-1.700 2.900-6.700-4z\" fill-rule=\"evenodd\"/>", "gift": "<path d=\"M16 9C12 2 6.500 4 8 7.500 9 9.500 13 9 16 9zM16 9c4-7 9.500-5 8-1.500C23 9.500 19 9 16 9z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.600\"/><path d=\"M3.500 9.500h11V15h-11zM17.500 9.500h11V15h-11zM5 17h9.500v11H5zM17.500 17H27v11h-9.500z\"/>", "flame": "<path d=\"M17 2.500c1 6 8.500 9 8.500 17a9.500 9.500 0 0 1-19 0c0-4 2-6.500 3.500-8.500.5 2 1.300 3 2.500 3.500C12 9.500 13 5.500 17 2.500zm-1 15c-2.500 2-4 3.800-4 6a4 4 0 0 0 8 0c0-2.200-1.500-4-4-6z\" fill-rule=\"evenodd\"/>", "snow": "<path d=\"M16 3v26M4.700 9.500l22.600 13M27.300 9.500l-22.600 13M12 5l4 3.500L20 5M12 27l4-3.500 4 3.500\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "rain": "<path d=\"M9 19.500a5.500 5.500 0 0 1-.7-11A8 8 0 0 1 23.700 10 4.900 4.900 0 0 1 24 19.500z\"/><path d=\"m10 23-1.500 5M16.500 23 15 28M23 23l-1.500 5\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "umbrella": "<path d=\"M16 3a13 13 0 0 0-13 13c2-2 5-2 6.500 0 1.500-2 5-2 6.500 0 1.500-2 5-2 6.500 0 1.500-2 4.500-2 6.500 0A13 13 0 0 0 16 3z\"/><path d=\"M16 14v11a3 3 0 0 1-6 0\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>", "globe": "<circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\"/><path d=\"M4.500 16h23M16 4c-7 7-7 17 0 24M16 4c7 7 7 17 0 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.600\"/>", "chart": "<path d=\"M4 17h6v11H4zM13 10h6v18h-6zM22 4h6v24h-6z\"/>", "ticket": "<path d=\"M3 9h26v4.500a2.700 2.700 0 0 0 0 5V23H3v-4.500a2.700 2.700 0 0 0 0-5zm16.500 2.500v2h2v-2zm0 3.700v2h2v-2zm0 3.700v2h2v-2z\" fill-rule=\"evenodd\"/>", "plus": "<path d=\"M16 5v22M5 16h22\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"5\" stroke-linecap=\"round\"/>", "fork": "<path d=\"M8 3v7a3.500 3.500 0 0 0 7 0V3M11.500 3v26\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M21 3c5 2 6 9 3.500 14.500V29H21z\"/>", "paw": "<path d=\"M16 15c-4.500 0-8.500 5-8.500 9 0 3 2.500 4 4.500 3.500 2.500-.7 5.500-.7 8 0 2 .5 4.500-.5 4.500-3.500 0-4-4-9-8.500-9z\"/><ellipse cx=\"6\" cy=\"14\" rx=\"2.800\" ry=\"3.800\"/><ellipse cx=\"12\" cy=\"7.500\" rx=\"2.900\" ry=\"4\"/><ellipse cx=\"20\" cy=\"7.500\" rx=\"2.900\" ry=\"4\"/><ellipse cx=\"26\" cy=\"14\" rx=\"2.800\" ry=\"3.800\"/>", "flower": "<circle cx=\"16\" cy=\"7.800\" r=\"5\"/><circle cx=\"24\" cy=\"13.600\" r=\"5\"/><circle cx=\"21\" cy=\"23\" r=\"5\"/><circle cx=\"11\" cy=\"23\" r=\"5\"/><circle cx=\"8\" cy=\"13.600\" r=\"5\"/><circle cx=\"16\" cy=\"16.500\" r=\"3.400\" fill=\"var(--ie, #0006)\"/>", "film": "<path d=\"M4 6h24a1.500 1.500 0 0 1 1.500 1.500v17A1.500 1.500 0 0 1 28 26H4a1.500 1.500 0 0 1-1.500-1.500v-17A1.500 1.500 0 0 1 4 6zm1.500 3v3h3V9zm0 5.500v3h3v-3zm0 5.500v3h3v-3zm18-11v3h3V9zm0 5.500v3h3v-3zm0 5.500v3h3v-3z\" fill-rule=\"evenodd\"/>"};
  const symbol = (n) => `<svg viewBox="0 0 32 32" aria-hidden="true">${ICONS[n] || ICONS.star}</svg>`;
  Aero.icons = Object.keys(ICONS); Aero.icon = symbol;
  // <i data-icon="tent"></i>. data-tint is gloss, sky, land or water.
  Kit.part("[data-icon]", (e) => {
    const draw = () => { e.querySelector(":scope > svg")?.remove(); e.insertAdjacentHTML("afterbegin", symbol(e.dataset.icon === "sun" && e.matches(".k-now > *") && theme.time === "night" ? "moon" : e.dataset.icon)); }; draw();
    if (e.matches(".k-now > *")) document.addEventListener("aero", draw);
    const t = e.dataset.tint; if (t) for (const [v, end] of [["--i", ""], ["--il", "-light"], ["--id", "-dark"], ["--ie", "-edge"]]) e.style.setProperty(v, `var(--${t}${end})`);
    new MutationObserver(draw).observe(e, { attributes: true, attributeFilter: ["data-icon"] });
  });

  /* ---------- the light on the glass follows the pointer ---------- */
  addEventListener("pointermove", (e) => {
    const el = e.target.closest?.(".btn, .orb, .shelf :is(a, button), .k-days button, a.k-card, button.k-card"); if (!el) return;
    const r = el.getBoundingClientRect(); el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`); el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  }, { passive: true });
  Kit.part(".k-choice > div", Kit.mark);
  put(".k-orb", "orb");

  // colours glide from one mix to the next, the short way round the wheel
  const KEY = "aero " + location.pathname.replace(/[^/]*$/, ""), pack = (p) => KEYS.flatMap((k) => [Math.round(p[k].h) % 360, Math.round(p[k].v)]);
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify({ parts: pack(theme.parts), time: theme.time, shine: theme.shine })); } catch { /* private window */ } };
  let gliding;
  function glide(next) {
    cancelAnimationFrame(gliding); const from = structuredClone(theme.parts), start = performance.now();
    const step = (now) => {
      const t = Kit.still ? 1 : Math.min(1, Math.max(0, (now - start) / 600)), e = 1 - (1 - t) ** 3;
      for (const k of KEYS) theme.parts[k] = t === 1 ? { ...next[k] } : { h: (from[k].h + (((next[k].h - from[k].h + 540) % 360) - 180) * e + 360) % 360, v: from[k].v + (next[k].v - from[k].v) * e };
      paint(); if (t < 1) gliding = requestAnimationFrame(step); else keep();
    };
    step(start);
  }
  Aero.glide = (mix) => glide(unpack(PRESETS[mix] || PRESETS.Meadow));
  Aero.shuffle = () => { const h = Math.random() * 360, v = 75 + Math.random() * 25, one = (a) => a[Math.floor(Math.random() * a.length)], turn = (n) => (h + n + Math.random() * 20 + 350) % 360; glide({ sky: { h, v }, water: { h: turn(-18), v: Math.min(100, v + 5) }, land: { h: turn(one([-110, -75, 110, -40])), v }, gloss: { h: turn(one([0, 180, 150, -110, 30])), v: Math.min(100, v + 10) } }); };

  /* ---------- the instruments ---------- */
  Kit.part(".k-clock", (e) => {
    e.classList.add("glass"); e.setAttribute("role", "img");
    const ticks = Array.from({ length: 12 }, (_, i) => `<path d="M100 ${i % 3 ? 24 : 22}v${i % 3 ? 7 : 14}" stroke-width="${i % 3 ? 3 : 6}" transform="rotate(${i * 30} 100 100)"/>`).join("");
    e.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="k-rim" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="var(--sky-light)"/><stop offset="1" stop-color="var(--sky-edge)"/></linearGradient><radialGradient id="k-face" cy="1" r="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="var(--sky-pale, #eef7fd)"/><stop offset="1" stop-color="var(--sky-light)"/></radialGradient></defs><circle cx="100" cy="100" r="97" fill="url(#k-rim)"/><circle cx="100" cy="100" r="86" fill="url(#k-face)" stroke="var(--sky-edge)" stroke-opacity=".5"/><g stroke="var(--sky-edge)" stroke-linecap="round">${ticks}<path class="hh" d="M100 108V58" stroke-width="8"/><path class="mm" d="M100 110V34" stroke-width="5"/><path class="ss" d="M100 116V28" stroke="var(--gloss)" stroke-width="2.500"/></g><circle cx="100" cy="100" r="6" fill="var(--gloss)" stroke="#fff" stroke-width="1.500"/><path d="M100 17c40 0 72 25 77 60-28 14-50 9-77 9s-49 5-77-9c5-35 37-60 77-60z" fill="#fff" style="opacity:calc(.5 * var(--shine))"/></svg>`;
    const tick = () => {
      const n = new Date(), zone = e.dataset.zone && new Date(n.toLocaleString("en-US", { timeZone: e.dataset.zone })), d = zone || n, turn = (c, a) => e.querySelector(c).setAttribute("transform", `rotate(${a} 100 100)`);
      turn(".ss", d.getSeconds() * 6); turn(".mm", d.getMinutes() * 6 + d.getSeconds() / 10); turn(".hh", d.getHours() * 30 + d.getMinutes() / 2);
      e.setAttribute("aria-label", `The time is ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`);
      if (e.isConnected) setTimeout(tick, 1000 - (Date.now() % 1000));
    }; tick();
  });
  put(".k-now", "glass");
  // Forecast tiles. data-air is what Aero.set takes, so a tile can change the weather behind the page.
  Kit.part(".k-days", (e) => e.addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    for (const o of e.querySelectorAll("button")) o.setAttribute("aria-pressed", o === b);
    if (b.dataset.air) Aero.set(JSON.parse(b.dataset.air)); e.dispatchEvent(new CustomEvent("pick", { detail: [...e.querySelectorAll("button")].indexOf(b), bubbles: true }));
  }));

  /* ---------- the colour studio ---------- */
  const PARTS = { sky: "Sky", land: "Land", water: "Water", gloss: "Buttons" }, DAYS = [["day", "Day"], ["evening", "Evening"], ["night", "Night"]];
  let studios = 0;
  Kit.part(".k-mixer", (box) => {
    const id = `aero${studios++}`; let part = "sky"; const tint = (k) => `--i:var(--${k});--il:var(--${k}-light);--id:var(--${k}-dark);--ie:var(--${k}-edge)`;
    const view = (a) => { const p = unpack(a), c = (k, L, cap) => Colour.css(Colour.shade(p[k], L, cap)); return `--a:${c("sky", 0.58, 0.17)};--b:${c("sky", 0.94, 0.04)};--c:${c("land", 0.85, 0.2)};--d:${c("land", 0.5, 0.17)};--e:${c("water", 0.8, 0.12)};--f:${c("water", 0.45, 0.14)};--g:${c("gloss", 0.67, 0.21)}`; };
    box.innerHTML = `<div class="k-balls" role="radiogroup" aria-label="Part to colour">${KEYS.map((k) => `<label style="${tint(k)}"><input type="radio" name="${id}" value="${k}" ${k === part ? "checked" : ""}><span class="k-ball"></span>${PARTS[k]}</label>`).join("")}</div>
      <div class="k-studio"><label class="k-slider k-hue">Colour<input type="range" min="0" max="359"></label><label class="k-slider k-vivid">Vividness<input type="range" min="0" max="100"></label><label class="k-slider k-shine">Shine<input type="range" min="0" max="120"></label>
      <fieldset class="k-choice"><legend>Time of day</legend><div>${DAYS.map(([v, n]) => `<label><input type="radio" name="${id}t" value="${v}">${n}</label>`).join("")}</div></fieldset></div>
      <div class="k-views" role="group" aria-label="Ready-made colours">${Object.entries(PRESETS).map(([n, a]) => `<button type="button" data-mix="${n}" style="${view(a)}"><span class="k-view"><i></i><b></b></span>${n}</button>`).join("")}</div>`;
    const q = (s) => box.querySelector(s), hue = q(".k-hue input"), vivid = q(".k-vivid input"), shine = q(".k-shine input"); hue.classList.add("hue");
    const put = (i, v) => { i.value = v; i.style.setProperty("--at", `${((i.value - i.min) / (i.max - i.min)) * 100}%`); };
    const show = () => {
      const p = theme.parts[part], mix = pack(theme.parts).join("-"); if (document.activeElement !== hue || !hue.matches(":active")) put(hue, p.h % 360); if (!vivid.matches(":active")) put(vivid, p.v); if (!shine.matches(":active")) put(shine, theme.shine * 100);
      hue.style.setProperty("--hues", `linear-gradient(90deg, ${Array.from({ length: 25 }, (_, i) => Colour.css(Colour.shade({ h: i * 15, v: Math.max(p.v, 35) }, part === "land" ? 0.72 : 0.67, 0.2))).join(", ")})`);
      for (const b of box.querySelectorAll("[data-mix]")) b.setAttribute("aria-pressed", PRESETS[b.dataset.mix].join("-") === mix);
      const t = q(`[value="${theme.time}"]`); if (!t.checked) { t.checked = true; t.dispatchEvent(new Event("change", { bubbles: true })); }
    };
    q(".k-balls").addEventListener("change", (e) => { part = e.target.value; show(); });
    hue.addEventListener("input", () => { cancelAnimationFrame(gliding); theme.parts[part].h = +hue.value; paint(); }); vivid.addEventListener("input", () => { cancelAnimationFrame(gliding); theme.parts[part].v = +vivid.value; paint(); }); shine.addEventListener("input", () => { theme.shine = shine.value / 100; paint(); });
    for (const i of [hue, vivid, shine]) i.addEventListener("change", keep);
    q(".k-choice").addEventListener("change", (e) => { if (theme.time !== e.target.value) { theme.time = e.target.value; paint(); keep(); } });
    q(".k-views").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) Aero.glide(b.dataset.mix); });
    document.addEventListener("aero", show); show(); requestAnimationFrame(() => Kit.refresh());
  });
  // <button data-aero="night | shuffle | colours">, for the round ones at the end of the dock
  Kit.part("[data-aero]", (b) => {
    const kind = b.dataset.aero, show = () => { if (kind === "night") b.setAttribute("aria-pressed", theme.time === "night"); }; document.addEventListener("aero", show); show();
    b.addEventListener("click", () => {
      if (kind === "night") { Aero.set({ time: theme.time === "night" ? "day" : "night" }); keep(); } else if (kind === "shuffle") Aero.shuffle();
      else {
        let d = document.querySelector("dialog.k-mixbox");
        if (!d) { d = document.createElement("dialog"); d.className = "k-mixbox glass"; d.setAttribute("aria-label", "Colours"); d.innerHTML = '<h2>Colours</h2><button type="button" class="k-shut" aria-label="Close">×</button><div class="k-mixer"></div>'; document.body.append(d); d.querySelector(".k-shut").onclick = () => d.close(); d.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); d.close(); } }); d.addEventListener("close", () => { b.setAttribute("aria-expanded", "false"); b.focus({ preventScroll: true }); }); }
        if (d.open) d.close(); else { d.show(); b.setAttribute("aria-expanded", "true"); }
      }
    });
  });
  const { mix, time } = root.dataset;
  Aero.set({ mix: PRESETS[mix] ? mix : "Meadow", time: time || "day" });
  try { const old = JSON.parse(localStorage.getItem(KEY)); if (old && document.querySelector("[data-aero], .k-mixer")) Aero.set(old); } catch { /* nothing kept */ }
  addEventListener("pointerdown", (e) => { if (!e.target.closest("a, button, input, label, textarea, select, .glass, .shelf, dialog")) Scene.pop(e.clientX, e.clientY); });
  Scene.start();
})();
