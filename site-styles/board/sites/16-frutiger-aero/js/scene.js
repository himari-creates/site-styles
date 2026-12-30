/* The landscape: a real 3D meadow, lake and hills with wind in the grass, then the water you sink into. */
const Scene = (() => {
  const canvas = document.querySelector("#scene");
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
  const swim = document.querySelector("#swim");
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
    const top = swim.getBoundingClientRect().top / H, deep = Math.max(0, -top);
    line = 1 - top;
    const p = Math.max(0, Math.min(1, scrollY / Math.max(1, swim.offsetTop - H)));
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
