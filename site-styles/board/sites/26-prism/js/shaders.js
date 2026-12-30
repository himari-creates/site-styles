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
out vec4 o;
float stroke(float x, float w){ return smoothstep(w + .7, w - .3, abs(x)); }
void main(){
  vec2 q = here(), p = vec2(q.x, q.y + uTop);
  float cell = 1150., k = floor(p.y / cell), side = mod(k, 2.) * 2. - 1.;
  vec2 lp = q - uLamp; float lamp = 1. / (1. + dot(lp, lp) / 420000.);

  // fine engraved rings: something straight-edged for the glass to bend
  float R = min(uPage * .4, 620.);
  vec2 c = vec2(uPage * (.5 - side * .3), (k + .5) * cell), v = p - c;
  float r = length(v), line = stroke(abs(fract(r / 22.) - .5) * 22., .45) * smoothstep(R, R * .45, r);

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
