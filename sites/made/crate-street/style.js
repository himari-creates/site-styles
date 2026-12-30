/* Blocks. A floor, lettering, cards and buttons made of real 3D blocks. Load after parts.js. */
(() => {
/* Blockhead: colour.
   A palette is a floor and six pieces, each written as [lightness 0-1, strength 0-0.3, hue 0-360].
   In "one colour" mode the palette is ignored and everything is built from a single hue, like an old handheld screen.
   Lettering is worked out from the result, so every combination stays readable. */
const Paint = (() => {
  // add your own here: floor first, then six pieces
  const PALETTES = {
    Toybox: [[0.87, 0.17, 92], [[0.58, 0.22, 27], [0.48, 0.2, 262], [0.6, 0.15, 152], [0.79, 0.13, 350], [0.98, 0.012, 92], [0.3, 0.07, 290]]],
    Rumpus: [[0.7, 0.165, 52], [[0.38, 0.08, 45], [0.94, 0.05, 88], [0.58, 0.09, 195], [0.83, 0.16, 86], [0.52, 0.19, 28], [0.52, 0.1, 118]]],
    Lido: [[0.84, 0.1, 205], [[0.68, 0.19, 44], [0.38, 0.13, 262], [0.98, 0.01, 205], [0.58, 0.21, 25], [0.87, 0.16, 95], [0.56, 0.1, 190]]],
    Arcade: [[0.29, 0.12, 284], [[0.68, 0.24, 355], [0.82, 0.14, 205], [0.88, 0.18, 98], [0.8, 0.2, 145], [0.96, 0.02, 284], [0.71, 0.18, 48]]],
    Lolly: [[0.83, 0.1, 354], [[0.56, 0.22, 18], [0.86, 0.1, 172], [0.92, 0.12, 100], [0.6, 0.15, 248], [0.98, 0.012, 354], [0.43, 0.15, 335]]],
    Console: [[0.86, 0.018, 285], [[0.48, 0.18, 292], [0.6, 0.12, 185], [0.6, 0.21, 25], [0.84, 0.16, 92], [0.37, 0.03, 285], [0.56, 0.16, 256]]],
    Allotment: [[0.77, 0.15, 132], [[0.55, 0.2, 30], [0.95, 0.05, 100], [0.42, 0.11, 152], [0.7, 0.17, 55], [0.47, 0.15, 320], [0.88, 0.17, 98]]],
    Biscuit: [[0.88, 0.045, 76], [[0.55, 0.12, 48], [0.42, 0.07, 40], [0.66, 0.09, 150], [0.7, 0.11, 20], [0.98, 0.012, 80], [0.5, 0.09, 250]]],
  };

  const RAD = Math.PI / 180;
  const raw = (L, C, h) => {
    const a = C * Math.cos(h * RAD), b = C * Math.sin(h * RAD);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  };
  // keep the hue and lightness, give up strength until a screen can show it
  const rgb = ([L, C, h]) => {
    let c = raw(L, C, h);
    if (!c.every((v) => v > -0.0005 && v < 1.0005)) { let lo = 0, hi = C; for (let i = 0; i < 12; i++) { const m = (lo + hi) / 2; if (raw(L, m, h).every((v) => v > -0.0005 && v < 1.0005)) lo = m; else hi = m; } c = raw(L, lo, h); }
    return c.map((v) => Math.max(0, Math.min(1, v)));
  };
  const css = (c, a = 1) => { const n = c.map((v) => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055))); return a < 1 ? `rgb(${n.join(" ")} / ${a})` : `#${n.map((v) => v.toString(16).padStart(2, "0")).join("")}`; };
  const luma = (c) => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const contrast = (a, b) => { const [x, y] = [luma(a), luma(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] * Math.cos(a[2] * RAD) - b[1] * Math.cos(b[2] * RAD), a[1] * Math.sin(a[2] * RAD) - b[1] * Math.sin(b[2] * RAD));

  function mix({ colour, palette, hue, strength, night }) {
    const k = strength / 100, turn = ([L, C, h]) => [L, C * k, (h + hue + 360) % 360];
    let floor, pieces;
    if (colour === "one") {
      floor = night ? [0.27, 0.075 * k, hue] : [0.84, 0.115 * k, hue];
      pieces = (night ? [0.68, 0.5, 0.8, 0.41, 0.94, 0.59] : [0.52, 0.37, 0.66, 0.75, 0.96, 0.27]).map((L) => [L, (L > 0.9 ? 0.03 : 0.16) * k, hue]);
    } else {
      [floor, pieces] = PALETTES[palette] || PALETTES.Toybox;
      floor = turn(floor); pieces = pieces.map(turn);
      if (night && floor[0] > 0.5) { floor = [0.28, Math.min(floor[1] * 0.6, 0.09), floor[2]]; pieces = pieces.map(([L, C, h]) => [L < 0.42 ? L + 0.26 : L, C, h]); }
    }
    const h = floor[2], dark = floor[0] < 0.5, slab = dark ? [0.37, Math.min(floor[1] * 0.75, 0.08), h] : [0.972, Math.min(floor[1] * 0.16, 0.022), h];
    const ink = rgb(dark ? [0.97, 0.015, h] : [0.23, 0.05 * k, colour === "one" ? h : 290]), top = rgb(slab), white = [1, 1, 1], black = rgb([0.19, 0.045 * k, colour === "one" ? h : 290]);
    let soft = [dark ? 0.86 : 0.43, 0.035 * k, h];
    for (let i = 0; i < 30 && contrast(rgb(soft), top) < 5; i++) soft[0] += dark ? 0.01 : -0.01;
    // nudge each piece until its label is easy to read
    const labels = pieces.map((p) => { const text = p[0] < 0.645 ? white : black; for (let i = 0; i < 40 && contrast(rgb(p), text) < 4.7; i++) p[0] += text === white ? -0.008 : 0.008; return text; });
    const link = [...(pieces.find((p) => contrast(rgb(p), top) > 4.7) || [dark ? 0.85 : 0.4, 0.12 * k, h])], linkRgb = rgb(link);
    const lin = { floor: rgb(floor), gap: rgb([floor[0] * 0.55, floor[1] * 0.8, h]), slab: top, screen: rgb([0.25, Math.min(floor[1] * 0.5 + 0.02, 0.075) * (k || 0), colour === "one" ? h : dark ? h : 285]), pieces: pieces.map(rgb) };
    // which pieces stand out on the floor, on a panel, and on the dark screen
    const good = (g, need) => { const list = pieces.map((p, i) => [i, apart(p, g)]).filter(([, d]) => d > need).map(([i]) => i); return list.length ? list : [0]; };
    lin.onFloor = good(floor, 0.21); lin.onSlab = good(slab, 0.24); lin.onScreen = good([0.25, 0.05, h], 0.2);
    const side = (c, L) => rgb([L[0] * 0.72, L[1] * 0.95, L[2]]);
    const vars = { "--floor": css(lin.floor), "--slab": css(top), "--slab-side": css(rgb([slab[0] * (dark ? 0.62 : 0.8), slab[1] * 2 + (dark ? 0 : 0.02), h])), "--well": css(rgb([slab[0] - (dark ? 0.09 : 0.075), slab[1] + 0.012 * k, h])), "--ink": css(ink), "--soft": css(rgb(soft)), "--link": css(linkRgb), "--screen": css(lin.screen), "--shade": css(rgb([floor[0] * 0.4, floor[1] * 0.5, h]), 0.5) };
    pieces.forEach((p, i) => { vars[`--c${i + 1}`] = css(lin.pieces[i]); vars[`--s${i + 1}`] = css(side(null, p)); vars[`--on${i + 1}`] = css(labels[i]); });
    const lowest = Math.min(contrast(ink, top), contrast(rgb(soft), top), contrast(linkRgb, top), ...labels.map((t, i) => contrast(t, lin.pieces[i])));
    return { lin, vars, dark, lowest };
  }
  return { PALETTES, mix, rgb, css, contrast };
})();
/* Blockhead: the block renderer.
   A Stage draws rounded boxes with real shadows onto a canvas. The page, the wipes and the games each have one.
     const s = new Stage(canvas); s.resize(w, h); s.clear();
     s.box(x, y, z, halfX, halfY, halfZ, [r, g, b], { r: radius, q: quaternion, face: 1, flash: 0 });
     s.render({ matrix: Stage.view({...}), bounds: [x, y, w, h] });
   x runs right, y runs down the page and z comes towards you. */
const Stage = (() => {
  const SHADOW = 1536, HIGH = 512, LIGHT = [-0.5, -0.72], FLOATS = 16;
  const shape = `layout(location=0) in vec3 aC; layout(location=1) in vec3 aN; layout(location=2) in vec4 iP; layout(location=3) in vec4 iH; layout(location=4) in vec4 iQ; layout(location=5) in vec4 iC;
vec3 turn(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
vec3 local(){ float r = min(iP.w, min(iH.x, min(iH.y, iH.z))); return aC * (iH.xyz - r) + aN * r; }
`;
  const mainVert = `${shape} uniform mat4 uM; out vec3 w; out vec3 n; out vec3 l; out vec3 ln; flat out vec4 c; flat out vec4 h; flat out vec4 q;
void main(){ l = local(); ln = aN; w = turn(iQ, l) + iP.xyz; n = turn(iQ, aN); c = iC; h = iH; q = iQ; gl_Position = uM * vec4(w, 1.); }`;
  const mapVert = `${shape} uniform vec4 uB; uniform vec2 uShear; out float z;
void main(){ vec3 w = turn(iQ, local()) + iP.xyz; z = w.z; gl_Position = vec4((w.xy - uShear * w.z - uB.xy) * uB.zw * 2. - 1., -w.z / 1600., 1.); }`;
  const mapFrag = `in float z; out vec4 o; void main(){ o = vec4(z, 0., 0., 1.); }`;
  const mainFrag = `in vec3 w; in vec3 n; in vec3 l; in vec3 ln; flat in vec4 c; flat in vec4 h; flat in vec4 q; out vec4 o;
uniform sampler2D uShadow, uHigh; uniform vec4 uB; uniform vec2 uShear; uniform vec3 uView, uBounce; uniform float uUnit; uniform int uFace;
vec3 turn(vec4 q, vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
float encode(float v){ return v <= .0031308 ? v * 12.92 : 1.055 * pow(v, 1. / 2.4) - .055; }
void main(){
  vec3 N = normalize(n), alb = c.rgb, a = abs(ln);
  if (h.w > .5 && uFace > 0 && max(a.x, max(a.y, a.z)) > .996){ // the pattern pressed into each block
    vec3 ax = a.x > .9 ? vec3(1, 0, 0) : a.y > .9 ? vec3(0, 1, 0) : vec3(0, 0, 1); vec3 U = a.x > .9 ? vec3(0, 1, 0) : vec3(1, 0, 0), V = a.z > .9 ? vec3(0, 1, 0) : vec3(0, 0, 1);
    vec2 u = vec2(dot(l, U) / dot(h.xyz, U), dot(l, V) / dot(h.xyz, V)), b = abs(u); float e = 1.6 / (uUnit * .5), d = max(b.x, b.y); vec2 g = vec2(0);
    if (uFace == 1){ float k = smoothstep(.5 - e, .5, d) * smoothstep(.68 + e, .68, d); g = (b.x > b.y ? vec2(sign(u.x), 0) : vec2(0, sign(u.y))) * k * -.75; }
    if (uFace == 2){ float r = length(u), k = smoothstep(.36 - e, .36, r) * smoothstep(.54 + e, .54, r); g = u / max(r, .01) * k * -.85; }
    if (uFace == 3){ vec2 s = step(vec2(.74), b); float up = max(step(u.x, -.74), step(u.y, -.74)), dn = max(step(.74, u.x), step(.74, u.y)); alb = mix(alb, vec3(1), up * (1. - dn) * .38); alb *= 1. - dn * .34; float shine = step(-.58, u.x) * step(u.x, -.34) * step(-.58, u.y) * step(u.y, -.1) + step(-.34, u.x) * step(u.x, -.1) * step(-.58, u.y) * step(u.y, -.34); alb = mix(alb, vec3(1), min(shine, 1.) * .8); }
    N = normalize(turn(q, ln + U * g.x + V * g.y));
  }
  vec3 L = normalize(vec3(uShear, 1.)); float bias = uUnit * .035 + .4;
  float ang = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  vec2 base = (w.xy + N.xy * bias - uShear * (w.z + N.z * bias) - uB.xy); float wide = uUnit * .42, hit = 0., sum = 0.;
  for (int i = 0; i < 6; i++){ float t = float(i) * 2.399963 + ang, r = sqrt((float(i) + .5) / 6.) * wide; float s = texture(uShadow, (base + vec2(cos(t), sin(t)) * r) * uB.zw).r; if (s > w.z + bias){ hit += 1.; sum += s; } }
  float lit = 1.;
  if (hit > 0.){ float soft = clamp((sum / hit - w.z) * .3, 1.2, wide), sh = 0.; for (int i = 0; i < 20; i++){ float t = float(i) * 2.399963 + ang, r = sqrt((float(i) + .5) / 20.) * soft; float s = texture(uShadow, (base + vec2(cos(t), sin(t)) * r) * uB.zw).r; sh += smoothstep(bias * .4, bias * 1.6, s - w.z); } lit = 1. - sh / 20.; }
  float occ = 0., px = ${HIGH}. * uB.z;
  for (int i = 0; i < 3; i++){ float r = uUnit * (i == 0 ? .22 : i == 1 ? .55 : 1.3), s = textureLod(uHigh, (w.xy + N.xy * r * .8 - uB.xy) * uB.zw, max(log2(r * px * 1.2), 0.)).r; occ += clamp((s - w.z) / (r * 1.5), 0., 1.) * (i == 0 ? .3 : i == 1 ? .4 : .3); }
  float ao = 1. - occ * .78, key = .58 * max(dot(N, L), 0.) / L.z, amb = .36 + .06 * N.z + .13 * max(N.y, 0.) + .03 * max(N.x, 0.);
  vec3 col = alb * (amb * ao + key * lit) + alb * uBounce * .2 * (1. - max(N.z, 0.)) * ao;
  float edge = smoothstep(.001, .05, 1. - N.z); vec3 H = normalize(L + uView);
  col += edge * (pow(max(dot(N, H), 0.), 38.) * .55 * lit + pow(1. - max(dot(N, uView), 0.), 4.) * .06 * ao);
  col = mix(col, vec3(1.), c.a);
  o = vec4(encode(min(col.r, 1.)), encode(min(col.g, 1.)), encode(min(col.b, 1.)), 1.);
  o.rgb += (fract(ang * 13.7) - .5) / 255.;
}`;

  // a cube whose corners can be rounded by any amount without stretching
  const S = 2, verts = [], tris = [];
  for (let f = 0; f < 6; f++) {
    const n = 2 * S + 2, at = verts.length / 6, axis = f >> 1, sign = f % 2 ? -1 : 1;
    const side = (i) => (i <= S ? [-1, -(1 - i / S)] : [1, (i - S - 1) / S]);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const [su, lu] = side(i), [sv, lv] = side(j), a = [0, 0, 0], b = [0, 0, 0];
      a[axis] = sign; b[axis] = sign;
      a[(axis + 1) % 3] = su; b[(axis + 1) % 3] = Math.tan((lu * Math.PI) / 4);
      a[(axis + 2) % 3] = sv; b[(axis + 2) % 3] = Math.tan((lv * Math.PI) / 4);
      const len = Math.hypot(...b);
      verts.push(...a, ...b.map((v) => v / len));
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const p = at + j * n + i; tris.push(p, p + 1, p + n, p + n, p + 1, p + n + 1); }
  }
  const NOTURN = [0, 0, 0, 1], NONE = {};

  class Stage {
    constructor(canvas, { alpha = false } = {}) {
      this.canvas = canvas;
      const gl = (this.gl = canvas.getContext("webgl2", { alpha, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" }));
      this.ok = !!(gl && gl.getExtension("EXT_color_buffer_float"));
      if (!this.ok) return;
      this.main = this.program(mainVert, mainFrag);
      this.map = this.program(mapVert, mapFrag);
      this.data = new Float32Array(FLOATS * 2048);
      this.n = 0;
      this.vao = gl.createVertexArray();
      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
      for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tris), gl.STATIC_DRAW);
      this.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW);
      for (let i = 0; i < 4; i++) { gl.enableVertexAttribArray(i + 2); gl.vertexAttribPointer(i + 2, 4, gl.FLOAT, false, FLOATS * 4, i * 16); gl.vertexAttribDivisor(i + 2, 1); }
      this.shadow = this.target(SHADOW, gl.LINEAR);
      this.high = this.target(HIGH, gl.LINEAR_MIPMAP_LINEAR);
    }
    program(v, f) {
      const { gl } = this, p = gl.createProgram(), at = {};
      for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, `#version 300 es\nprecision highp float;\nprecision highp int;\n${src}`);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(p)); this.ok = false; }
      return { p, u: (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) };
    }
    target(size, filter) {
      const { gl } = this, t = gl.createTexture(), f = gl.createFramebuffer(), d = gl.createRenderbuffer();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, size, size, 0, gl.RED, gl.HALF_FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindRenderbuffer(gl.RENDERBUFFER, d);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, size, size);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
      return { t, f, size };
    }
    resize(w, h, quality = 1, most = 5.2e6) {
      const k = Math.min(Math.min(devicePixelRatio || 1, 2) * quality, Math.sqrt(most / (w * h)));
      this.W = w; this.H = h;
      this.canvas.width = Math.max(1, Math.round(w * k));
      this.canvas.height = Math.max(1, Math.round(h * k));
    }
    clear() { this.n = 0; }
    box(x, y, z, hx, hy, hz, c, o = NONE) {
      if ((this.n + 1) * FLOATS > this.data.length) { const d = new Float32Array(this.data.length * 2); d.set(this.data); this.data = d; this.grown = true; }
      const d = this.data, i = this.n++ * FLOATS, q = o.q || NOTURN;
      d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = o.r ?? Math.min(hx, hy, hz) * 0.28;
      d[i + 4] = hx; d[i + 5] = hy; d[i + 6] = hz; d[i + 7] = o.face ?? 0;
      d[i + 8] = q[0]; d[i + 9] = q[1]; d[i + 10] = q[2]; d[i + 11] = q[3];
      d[i + 12] = c[0]; d[i + 13] = c[1]; d[i + 14] = c[2]; d[i + 15] = o.flash || 0;
    }
    render({ matrix, bounds, unit = 50, face = 0, bounce = [1, 1, 1], back = null, low = 0, view = [0, 0.38, 0.92] }) {
      const { gl } = this, B = [bounds[0], bounds[1], 1 / bounds[2], 1 / bounds[3]];
      gl.bindVertexArray(this.vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      if (this.grown) { gl.bufferData(gl.ARRAY_BUFFER, this.data.byteLength, gl.DYNAMIC_DRAW); this.grown = false; }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.data.subarray(0, this.n * FLOATS));
      gl.enable(gl.DEPTH_TEST);
      const draw = () => gl.drawElementsInstanced(gl.TRIANGLES, tris.length, gl.UNSIGNED_SHORT, 0, this.n);
      gl.useProgram(this.map.p);
      gl.uniform4fv(this.map.u("uB"), B);
      for (const [t, shear] of [[this.shadow, LIGHT], [this.high, [0, 0]]]) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, t.f);
        gl.viewport(0, 0, t.size, t.size);
        gl.clearColor(low, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.uniform2fv(this.map.u("uShear"), shear);
        draw();
      }
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.high.t);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.shadow.t);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      const e = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
      if (back) gl.clearColor(...back.map(e), 1); else gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const { p, u } = this.main;
      gl.useProgram(p);
      gl.uniformMatrix4fv(u("uM"), false, matrix);
      gl.uniform4fv(u("uB"), B); gl.uniform2fv(u("uShear"), LIGHT); gl.uniform1f(u("uUnit"), unit); gl.uniform1i(u("uFace"), face);
      gl.uniform3fv(u("uBounce"), bounce); gl.uniform3fv(u("uView"), view); gl.uniform1i(u("uShadow"), 0); gl.uniform1i(u("uHigh"), 1);
      draw();
    }
  }

  // looking down at the page: z = 0 lands exactly on the CSS pixels, and taller things lean up the screen
  Stage.view = ({ W, H, cx = W / 2, cy = H / 2, D = 1500, ox = 0, oy = -0.42, s = 1, tx = 0, ty = 0 }) => {
    const a = 2 / W, b = 2 / H;
    return new Float32Array([a * s, 0, 0, 0, 0, -b * s, 0, 0, s * (a * (ox - cx / D) + 1 / D), -s * (b * (oy - cy / D) + 1 / D), -s / 3000, -s / D, a * tx - 1, 1 - b * ty, 0, 1]);
  };
  // the three-quarter view used by Wobble
  Stage.corner = ({ W, H, s = 1, mx = W / 2, my = H / 2, up = 0 }) => {
    const a = 2 / W, b = 2 / H, k = s * 0.7071;
    return new Float32Array([a * k, -b * k * 0.55, -0.00012, 0, -a * k, -b * k * 0.55, -0.00012, 0, 0, b * s * 0.83, -0.0001, 0, a * mx - 1, 1 - b * (my + up * s * 0.83), 0, 1]);
  };
  // a turn of `v` radians about the direction of v
  Stage.turn = (x, y, z) => { const a = Math.hypot(x, y, z); if (a < 1e-5) return NOTURN; const s = Math.sin(a / 2) / a; return [x * s, y * s, z * s, Math.cos(a / 2)]; };
  return Stage;
})();
/* Blocks: the page itself.
   Everything is switched on by attributes in the HTML. See README.md for the list. */
const Blockhead = (() => {
  const root = document.documentElement, $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const hash = (a, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 1.3) * 43758.5453; return v - Math.floor(v); };
  const outBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, outCubic = (t) => 1 - (1 - t) ** 3;
  const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };

  /* ---------- settings, read from <html data-...> ---------- */
  const DEFAULTS = { colour: "many", palette: "Toybox", hue: 0, strength: 100, night: false, floor: "mixed", size: 56, face: "smooth", wipe: "none", nav: "munch", speed: 1 };
  const FACES = ["smooth", "cut", "dimple", "8-bit"], NAVS = ["munch", "tower", "cube"];
  const parse = (k, v) => (typeof DEFAULTS[k] === "number" ? (Number.isFinite(+v) ? +v : DEFAULTS[k]) : typeof DEFAULTS[k] === "boolean" ? v === true || v === "true" || v === "" || v === "on" : v);
  const theme = Object.fromEntries(Object.entries(DEFAULTS).map(([k, v]) => [k, k in root.dataset ? parse(k, root.dataset[k]) : v]));
  let paint, pal; // pal is what is on screen, easing towards paint.lin

  /* ---------- floors: height, piece (0 = floor colour) and turn for every cell ----------
     Add your own: it gets the column, row and time, and fills in `o`. */
  const PIECES = [[0, 1, 1, 1, 2, 1, 3, 1], [0, 0, 1, 0, 0, 1, 1, 1], [1, 0, 0, 1, 1, 1, 2, 1], [1, 0, 2, 0, 0, 1, 1, 1], [0, 0, 1, 0, 1, 1, 2, 1], [0, 0, 0, 1, 1, 1, 2, 1], [2, 0, 0, 1, 1, 1, 2, 1]];
  const FLOORS = {
    swell(i, j, t, o) { o.h = 22 + 13 * Math.sin(i * 0.42 + t * 0.9) + 10 * Math.sin(j * 0.36 - t * 0.7 + i * 0.22); if (hash(i, j) < 0.03) o.c = 1 + Math.floor(hash(j, i) * 6); },
    city(i, j, t, o) { const r = hash(i, j, 3); o.h = (r > 0.72 ? 26 + 36 * hash(j, i, 5) : 5 + r * 20) * (0.86 + 0.14 * Math.sin(t * 0.6 + r * 40)); if (r > 0.94) o.c = 1 + Math.floor(hash(i, j, 9) * 6); },
    ripple(i, j, t, o) {
      o.h = 18;
      for (let k = 0; k < 3; k++) { const p = t / 4.2 + k / 3, n = Math.floor(p), age = (p - n) * 4.2, x = hash(n, k) * o.cols, y = o.row + hash(n, k, 4) * o.rows, d = Math.hypot(i - x, j - y), ring = Math.exp(-((d - age * 5) ** 2) * 0.4) * (1 - age / 4.2); o.h += ring * 34; if (ring > 0.42) o.c = 1 + ((n + k) % 6); }
    },
    flip(i, j, t, o) { const p = (i + j) * 0.09 - t * 0.28, n = Math.floor(p), f = clamp((p - n) * 5), e = f * f * (3 - 2 * f), look = (m) => (m % 2 ? 0 : hash(i >> 1, j >> 1, m) < 0.55 ? 1 + Math.floor(hash(i >> 1, j >> 1, m + 7) * 6) : 0); o.h = 16 + Math.sin(e * Math.PI) * 34; o.rx = e * Math.PI; o.c = look(e < 0.5 ? n - 1 : n); },
    pieces(i, j, t, o) {
      const lane = Math.floor(i / 5), li = i - lane * 5, move = Math.floor(t * (1.3 + hash(lane) * 1.6) + hash(lane, 8) * 30), y = j - move, slot = Math.floor(y / 7), lj = y - slot * 7, id = Math.floor(hash(lane, slot) * 7), p = PIECES[id];
      o.h = 7;
      for (let k = 0; k < 8; k += 2) if (p[k] === li - (hash(slot, lane) > 0.5 ? 1 : 0) && p[k + 1] === lj - 2) { o.h = 42; o.c = 1 + (id % 6); }
      o.fast = true;
    },
    stairs(i, j, t, o) { const v = i + j - t * 1.1, n = Math.floor(v / 7), f = Math.floor(v - n * 7); o.h = 4 + f * 7.5; if (f === 6) o.c = 1 + ((((n % 6) + 6) % 6)); o.fast = true; },
    maze(i, j, t, o) { const a = i % 2 === 0, b = j % 2 === 0, wall = a && b ? true : b && !a ? hash(i - 1, j) < 0.5 : a && !b ? hash(i, j - 1) >= 0.5 : false; o.h = wall ? 40 : 5; if (wall && hash(i >> 3, j >> 3, Math.floor(t / 5)) < 0.2) o.c = 1 + Math.floor(hash(i >> 3, j >> 3) * 6); },
    plain(i, j, t, o) { o.h = 14; },
  };

  /* ---------- letters and pictures ---------- */
  const G = { A: ".##./#..#/####/#..#/#..#", B: "###./#..#/###./#..#/###.", C: ".###/#.../#.../#.../.###", D: "###./#..#/#..#/#..#/###.", E: "####/#.../###./#.../####", F: "####/#.../###./#.../#...", G: ".###/#.../#.##/#..#/.###", H: "#..#/#..#/####/#..#/#..#", I: "#/#/#/#/#", J: "...#/...#/...#/#..#/.##.", K: "#..#/#.#./##../#.#./#..#", L: "#.../#.../#.../#.../####", M: "#...#/##.##/#.#.#/#...#/#...#", N: "#..#/##.#/####/#.##/#..#", O: "####/#..#/#..#/#..#/####", P: "###./#..#/###./#.../#...", Q: "####/#..#/#..#/#.##/####", R: "###./#..#/###./#.#./#..#", S: ".###/#.../.##./...#/###.", T: "###/.#./.#./.#./.#.", U: "#..#/#..#/#..#/#..#/####", V: "#..#/#..#/#..#/#..#/.##.", W: "#...#/#...#/#.#.#/##.##/#...#", X: "#..#/#..#/.##./#..#/#..#", Y: "#.#/#.#/.#./.#./.#.", Z: "####/...#/.##./#.../####", 0: ".##./#..#/#..#/#..#/.##.", 1: ".#/##/.#/.#/.#", 2: "###./...#/.##./#.../####", 3: "###./...#/.##./...#/###.", 4: "#..#/#..#/####/...#/...#", 5: "####/#.../###./...#/###.", 6: ".##./#.../###./#..#/.##.", 7: "####/...#/..#./.#../.#..", 8: ".##./#..#/.##./#..#/.##.", 9: ".##./#..#/.###/...#/.##.", "!": "#/#/#/./#", "?": "###./...#/.##./..../.#..", ".": "././././#", ",": "././././#", "'": "#/#/././.", "-": ".../.../###/.../...", "+": ".../.#./###/.#./...", ":": "./#/./#/." };
  // digits are pieces 1 to 6, dots are gaps, slashes start a new row
  const PICTURES = {
    heart: ".11...11./1441.1111/144111111/111111111/.1111111./..11111../...111.../....1....",
    star: "....4..../....4..../...444.../444444444/.4444444./..44444../..44444../.444.444./.4.....4.",
    cup: ".6..6..../..6..6.../.6..6..../2222222../222222222/2222222.2/222222222/.22222.../..222....",
    key: ".444...../44444..../4...4..../4...44444/44444.4.4/.444..4..",
    cat: "6.....6./66...66./6666666./6466646./6666666./6664666./.66666../.666666./.666666.",
    boat: "....1..../...11..../..111.4../.1111.44./11111.444/....6..../222222222/.2222222./..22222..",
    bolt: "...444/..444./.444../444444/..444./.444../.44.../.4....",
    head: "11111111/11111111/15511551/15611561/11111111/11666611/11111111/11111111",
    grump: ".333333./33333333/35533553/35633563/33333333/33666633/33333333/3.33.33.",
    house: "....1..../...111.../..11111../.1111111./111111111/.3333333./.3443663./.3443663./.3333663.",
  };

  const SHUFFLE = (list, seed) => list.map((v, i) => [hash(i, seed), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  // split the squares of a letter into pieces of up to four, so it can fall like a puzzle
  function pieces(cells, seed) {
    const at = new Map(cells.map((c) => [`${c.x},${c.y}`, c]));
    let g = seed * 100;
    for (const c of cells) {
      if (c.g !== undefined) continue;
      const list = [c]; c.g = ++g;
      for (let k = 0; list.length < 4 && k < 14; k++) { const from = list[Math.floor(hash(g, k) * list.length)], [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(hash(k, g) * 4)], n = at.get(`${from.x + dx},${from.y + dy}`); if (n && n.g === undefined) { n.g = g; list.push(n); } }
    }
    return cells;
  }

  /* ---------- how blocks arrive ----------
     u goes from 0 to 1. Set x, y, z (in blocks) and turns rx, ry, rz. */
  const MOVES = {
    drop: { time: 0.62, gap: 0.05, by: "piece", at(b, u, p) { const n = 12, s = u * n, step = Math.floor(s) + clamp((s % 1) * 2.4); p.y = -(n - Math.min(step, n)); p.z = u < 1 ? 1.1 * (1 - clamp((u - 0.9) * 10)) : 0; } },
    rain: { time: 0.8, gap: 0.5, by: "random", at(b, u, p) { p.z = (1 - bounce(u)) * 13; p.rz = (1 - u) ** 2 * (hash(b.i) - 0.5) * 5; } },
    flip: { time: 0.6, gap: 0.7, by: "x", at(b, u, p) { const e = outCubic(u); p.rx = (1 - e) * -Math.PI * 1.5; p.z = Math.sin(e * Math.PI) * 1.6 - (1 - e) * 1.2; } },
    slide: { time: 0.6, gap: 0.045, by: "piece", at(b, u, p) { p.x = (1 - outBack(u)) * (b.g % 2 ? -16 : 16); p.z = Math.sin(u * Math.PI) * 0.5; } },
    spin: { time: 0.9, gap: 0.5, by: "middle", at(b, u, p) { const e = outCubic(u), a = (1 - e) * 5, r = (1 - e) * 9; p.x = Math.cos(a + b.i) * r; p.y = Math.sin(a + b.i) * r; p.z = Math.sin(e * Math.PI) * 3; p.rz = (1 - e) * 7; p.s = clamp(u * 3); } },
    pop: { time: 0.55, gap: 0.6, by: "random", at(b, u, p) { const e = outBack(u); p.z = (e - 1) * 2.2; p.s = clamp(e, 0.01, 1.3); } },
  };

  /* ---------- a cluster: a heading, picture or chart made of blocks ---------- */
  const clusters = new Map();
  class Cluster {
    constructor(el) {
      this.el = el; this.blocks = []; this.seen = false; this.count = 0;
      this.kind = el.hasAttribute("data-picture") ? "picture" : el.hasAttribute("data-chart") ? "chart" : "text";
      this.value = this.kind === "picture" ? el.dataset.picture.split(",")[0].trim() : this.kind === "chart" ? el.dataset.chart : el.textContent.trim();
      if (this.kind === "text") { const s = document.createElement("span"); s.className = "words"; s.append(...el.childNodes); el.append(s); }
      this.list = this.kind === "picture" ? el.dataset.picture.split(",").map((s) => s.trim()) : [];
      this.wait = 3; this.home = el.closest("[data-slab]");
      this.layout();
    }
    cells() {
      const wide = this.el.clientWidth, max = parseFloat(getComputedStyle(this.el).getPropertyValue("--cell")) || 16, out = [];
      let cols = 0, rows = 0, cell = max;
      if (this.kind === "text") {
        const words = this.value.toUpperCase().split(/\s+/).map((w) => [...w].map((c) => (G[c] || G["?"]).split("/"))), size = (w) => w.reduce((n, g) => n + g[0].length + 1, -1);
        const longest = Math.max(...words.map(size), 1);
        cell = this.el.hasAttribute("data-fit") ? Math.min(wide / longest, innerHeight * 0.056, max > 20 ? max : 99) : Math.min(max, wide / longest);
        const limit = Math.max(longest, Math.floor(wide / cell + 0.01));
        let x = 0, y = 0, k = 0;
        for (const w of words) {
          if (x && x + size(w) > limit) { x = 0; y += 6; }
          for (const g of w) { pieces(g.flatMap((r, j) => [...r].flatMap((c, i) => (c === "#" ? [{ x: x + i, y: y + j }] : []))), ++k).forEach((c) => { c.c = this.el.hasAttribute("data-fit") ? -1 - Math.floor(hash(c.g, 5) * 60) : -k; out.push(c); }); x += g[0].length + 1; }
          cols = Math.max(cols, x - 1); x += 1; rows = y + 5;
        }
      } else if (this.kind === "picture") {
        const map = (PICTURES[this.value] || this.value).split("/");
        rows = map.length; cols = Math.max(...map.map((r) => r.length));
        const most = Math.max(cols, 9); cell = Math.min(max, wide / most);
        map.forEach((r, y) => [...r].forEach((c, x) => { if (c > "0" && c < "7") out.push({ x: x + (most - cols) / 2, y: y + Math.max(0, 9 - rows), c: +c, g: y }); }));
        cols = most; rows = Math.max(rows, 9);
      } else {
        const v = this.value.split(",").map(Number); rows = +this.el.dataset.rows || Math.max(...v); cols = v.length * 3 - 1; cell = Math.min(max, wide / cols);
        v.forEach((n, i) => { for (let y = 0; y < n; y++) for (let x = 0; x < 2; x++) out.push({ x: i * 3 + x, y: rows - 1 - y, c: 1 + (i % 6), g: i * 40 + y }); });
      }
      return { out, cols, rows, cell };
    }
    layout() {
      const { out, cols, rows, cell } = this.cells();
      this.cell = cell; this.cols = cols; this.rows = rows; this.width = this.el.clientWidth;
      this.el.style.height = `${rows * cell}px`;
      this.indent = this.kind === "text" ? 0 : (this.width - cols * cell) / 2;
      if (this.blocks.length !== out.length || !this.seen) this.blocks = out.map((c) => this.make(c)); else this.blocks.forEach((b, i) => Object.assign(b, { hx: out[i].x, hy: out[i].y }));
    }
    make(c) { return { i: this.count++, hx: c.x, hy: c.y, c: c.c, g: c.g, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, lift: 0, mode: "rest", t: 0 }; }
    // blocks arrive using one of MOVES
    play(name) {
      const m = MOVES[name] || MOVES.drop, { blocks } = this;
      this.seen = true;
      if (STILL || theme.speed === 0) { blocks.forEach((b) => { b.mode = "rest"; b.x = b.y = b.z = b.rx = b.ry = b.rz = 0; b.s = 1; }); return; }
      const groups = [...new Set(blocks.map((b) => b.g))].map((g) => { const l = blocks.filter((b) => b.g === g); return [g, Math.max(...l.map((b) => b.hy)) * -100 + hash(g) * 260 + l[0].hx]; }).sort((a, b) => a[1] - b[1]).map((p) => p[0]), order = new Map(groups.map((g, i) => [g, i]));
      const gap = m.by === "piece" ? Math.min(m.gap, 1.3 / groups.length) : m.gap;
      blocks.forEach((b) => { b.mode = "in"; b.move = m; b.t = -(m.by === "piece" ? order.get(b.g) * gap : m.by === "x" ? (b.hx / this.cols) * gap + b.hy * 0.02 : m.by === "middle" ? Math.hypot(b.hx - this.cols / 2, b.hy - this.rows / 2) / this.cols * gap : hash(b.i, 2) * gap); });
    }
    // turn into something else, reusing the blocks that are already here
    set(value, move) {
      this.value = String(value);
      if (this.kind === "text") $(".words", this.el).textContent = this.value;
      if (this.kind === "picture") this.el.dataset.picture = this.value;
      if (this.kind === "chart") this.el.dataset.chart = this.value;
      if (!this.seen || move) { this.blocks = []; this.seen = false; this.layout(); if (move || this.el.isConnected) this.play(move || this.el.dataset.move); return; }
      const { out, cols, rows, cell } = this.cells(), old = SHUFFLE(this.blocks.filter((b) => b.mode !== "gone"), out.length), shift = cell / this.cell;
      const oldIndent = this.indent / this.cell;
      this.cell = cell; this.cols = cols; this.rows = rows; this.el.style.height = `${rows * cell}px`; this.indent = this.kind === "text" ? 0 : (this.width - cols * cell) / 2;
      const dx = oldIndent / shift - this.indent / cell;
      const next = SHUFFLE(out, 3).map((c, i) => {
        const from = old[i] || old[Math.floor(hash(i, 8) * old.length)], b = this.make(c);
        if (from) Object.assign(b, { x: from.hx + from.x - c.x + dx, y: from.hy + from.y - c.y, z: from.z, rx: from.rx, ry: from.ry, rz: from.rz, s: old[i] ? 1 : 0.01, was: from.c });
        return this.return(b, hash(i, 1) * 0.25);
      });
      old.slice(out.length).forEach((b) => { b.mode = "gone"; b.t = 0; next.push(b); });
      this.blocks = next;
    }
    return(b, delay = 0) { b.mode = "home"; b.t = -delay; b.from = [b.x, b.y, b.z, b.rx, b.ry, b.rz, b.s]; if (STILL) { b.mode = "rest"; b.x = b.y = b.z = b.rx = b.ry = b.rz = 0; b.s = 1; } return b; }
    // knock blocks over, from a point measured in blocks
    knock(px, py, reach = 99) {
      if (STILL) return;
      for (const b of this.blocks) {
        const dx = b.hx + b.x + 0.5 - px, dy = b.hy + b.y + 0.5 - py, d = Math.hypot(dx, dy) || 1;
        if (d > reach || b.mode === "in" || b.mode === "gone") continue;
        const k = 1 - (d / reach) * 0.6, f = (5 + Math.random() * 13) * k;
        Object.assign(b, { mode: "loose", t: 1.1 + Math.random() * 0.9, vx: (dx / d) * f + (Math.random() - 0.5) * 5, vy: (dy / d) * f + (Math.random() - 0.5) * 5, vz: (8 + Math.random() * 13) * k, wx: (Math.random() - 0.5) * 16, wy: (Math.random() - 0.5) * 16, wz: (Math.random() - 0.5) * 12 });
      }
    }
    step(dt, mx, my) {
      const p = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }, k = 1 - Math.exp(-dt * 14);
      if (this.list.length > 1 && (this.wait -= dt) < 0) { this.wait = 3.6; this.n = ((this.n || 0) + 1) % this.list.length; this.set(this.list[this.n]); }
      this.clock = (this.clock || 0) + dt;
      let gone = false;
      for (const b of this.blocks) {
        if (b.mode === "in") {
          b.t += dt; const u = clamp(b.t / b.move.time);
          p.x = p.y = p.z = p.rx = p.ry = p.rz = 0; p.s = 1;
          b.move.at(b, u, p); Object.assign(b, p);
          if (u === 1) { b.mode = "rest"; b.x = b.y = b.z = b.rx = b.ry = b.rz = 0; b.s = 1; }
        } else if (b.mode === "loose") {
          b.vz -= dt * 42; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rx += b.wx * dt; b.ry += b.wy * dt; b.rz += b.wz * dt;
          if (b.z < 0) { b.z = 0; b.vz = Math.abs(b.vz) * 0.42; b.vx *= 0.7; b.vy *= 0.7; b.wx *= 0.6; b.wy *= 0.6; b.wz *= 0.6; if (b.vz < 1.5) { b.vz = 0; for (const a of ["rx", "ry"]) b[a] += (Math.round(b[a] / (Math.PI / 2)) * (Math.PI / 2) - b[a]) * k; b.wx = b.wy = 0; } }
          if ((b.t -= dt) < 0) { for (const a of ["rx", "ry", "rz"]) b[a] = Math.atan2(Math.sin(b[a]), Math.cos(b[a])); this.return(b); }
        } else if (b.mode === "home") {
          b.t += dt; const u = clamp(b.t / 0.65), e = u * u * (3 - 2 * u), f = b.from;
          b.x = f[0] * (1 - e); b.y = f[1] * (1 - e); b.z = f[2] * (1 - e) + Math.sin(e * Math.PI) * 2.4; b.rx = f[3] * (1 - e); b.ry = f[4] * (1 - e) + (e < 1 && b.was ? e * Math.PI * 2 : 0); b.rz = f[5] * (1 - e); b.s = lerp(f[6], 1, clamp(e * 1.6));
          if (e > 0.5) b.was = 0;
          if (u === 1) { b.mode = "rest"; b.x = b.y = b.z = b.rx = b.ry = b.rz = 0; }
        } else if (b.mode === "gone") { b.t += dt * 3; b.s = Math.max(0.01, 1 - b.t); if (b.t > 1) gone = true; }
        let up = 0;
        if (b.mode === "rest") {
          const d = (b.hx + 0.5 - mx) ** 2 + (b.hy + 0.5 - my) ** 2; up = Math.exp(-d / 5) * 1.05;
          if (this.kind === "picture" && !STILL) up += Math.exp(-((((this.clock * 5) % 26) - (b.hx + b.hy) * 0.7) ** 2)) * 0.7;
        }
        b.lift += (up - b.lift) * k;
      }
      if (gone) this.blocks = this.blocks.filter((b) => b.mode !== "gone" || b.t <= 1);
    }
  }

  /* ---------- the page's stage ---------- */
  let page, W = 1, H = 1, over = 0, quality = 1, doc = 1, S = 56, cols = 0, x0 = 0, high = new Float32Array(0), tint = new Float32Array(0), t = 0, last = 0, frames = 0, slow = 0, born = 0, top = 0;
  const D = 1500, OY = -0.42, mouse = { x: -9999, y: -9999 }, rings = [];
  let slabs = [], areas = [], calm = [];
  const PANEL = 58, KEY = 26;

  function measure() {
    doc = document.documentElement.scrollHeight;
    areas = $$("[data-floor]").filter((el) => el !== root).map((el) => { const r = el.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY, el.dataset.floor]; });
    const n = cols * Math.ceil(doc / S + 4);
    if (high.length < n) { const h = new Float32Array(n + cols * 40).fill(-140), c = new Float32Array(n + cols * 40); h.set(high); c.set(tint); high = h; tint = c; }
  }
  function resize() {
    W = root.clientWidth; over = Math.round(innerHeight * 0.14); H = innerHeight + over * 2;
    const size = clamp(theme.size, 28, 140) * (W < 700 ? 0.78 : 1);
    if (size !== S || cols !== Math.ceil(W / size) + 2) { S = size; cols = Math.ceil(W / S) + 2; x0 = (W - cols * S) / 2; high = new Float32Array(0); tint = new Float32Array(0); born = 0; }
    page.resize(W, H, quality);
    page.canvas.style.width = `${W}px`; page.canvas.style.height = `${H}px`;
    clusters.forEach((c) => { if (Math.abs(c.width - c.el.clientWidth) > 1 || c.el.hasAttribute("data-fit")) c.layout(); });
    measure();
  }
  const floorAt = (y) => { if (theme.floor !== "mixed") return FLOORS[theme.floor] || FLOORS.swell; for (const a of areas) if (y >= a[0] && y < a[1]) return FLOORS[a[2]] || FLOORS.plain; return FLOORS.plain; };

  function frame(ts) {
    requestAnimationFrame(frame);
    const raw = ts - last, dt = Math.min(0.05, raw / 1000);
    last = ts;
    if (document.hidden) return;
    if (frames++ > 60 && raw < 200) { slow = slow * 0.95 + raw * 0.05; if (slow > 25 && quality > 0.45) { quality *= 0.82; frames = 0; slow = 16; resize(); } }
    if (frames % 20 === 0) measure();
    const pace = STILL ? 0 : dt * theme.speed, ease = (r) => (STILL ? 1 : 1 - Math.exp(-dt * r));
    t += pace; born += dt;
    blend(ease(6));
    top = clamp(scrollY - over, 0, Math.max(0, doc - H));
    page.canvas.style.transform = `translateY(${top}px)`;
    const shift = scrollY - top, cx = W / 2, cy = shift + innerHeight / 2, flat = (sx, sy, z) => { const w = 1 - z / D; return [sx * w + z * (cx / D), sy * w - z * (OY - cy / D), w]; };
    page.clear();

    // panels and keys: real blocks, placed so their top face sits exactly behind the HTML
    const holes = [];
    for (const s of slabs) {
      const r = s.el.getBoundingClientRect(), y = r.top + shift;
      s.on = r.width > 0 && y < H + 90 && y + r.height > -90;
      const a = s.el.classList.contains("in") ? 1 : 0;
      s.a = STILL ? 1 : s.a + (a - s.a) * ease(7);
      if (!s.on) continue;
      const inside = s.parent && s.parent.on ? s.parent : null, show = inside ? inside.a : s.a, low = inside ? inside.z : 0;
      let deep = s.key ? KEY : PANEL;
      if (s.key) { const down = s.el.matches(":active") || s.el.getAttribute("aria-pressed") === "true" || s.el.getAttribute("aria-selected") === "true"; deep = down ? 9 : s.el.matches(":hover, :focus-visible") ? KEY + 8 : KEY; if (s.el.disabled) deep = 6; }
      s.d += (deep - s.d) * ease(20);
      s.z = low + s.d * (s.key ? 1 : 1) * outBack(clamp(show)) - (1 - show) * 30;
      if (show < 0.02) continue;
      const [x, yy, w] = flat(r.left + r.width / 2, y + r.height / 2, s.z), foot = inside ? low - 3 : -24;
      page.box(x, yy, (s.z + foot) / 2, (r.width / 2) * w, (r.height / 2) * w, (s.z - foot) / 2, s.piece ? pal.pieces[s.piece - 1] : pal.slab, { r: s.key ? 11 : 15 });
      if (!inside) holes.push([r.left - S * 0.42, y - S * 0.42, r.right + S * 0.42, y + r.height + S * 0.5]);
    }
    // headings, pictures and charts
    clusters.forEach((c) => {
      const r = c.el.getBoundingClientRect(), y = r.top + shift;
      if (!r.width || y > H + 80 || y + r.height < -80) return;
      const home = c.home && slabs.find((s) => s.el === c.home);
      if (!c.seen && (r.top < innerHeight * 0.88 || r.top < innerHeight && scrollY + innerHeight > root.scrollHeight - 40) && r.bottom > 0 && (!home || home.a > 0.8) && born > 0.35) c.play(c.el.dataset.move);
      const z0 = home ? home.z - 1 : 6, { cell } = c, left = r.left + c.indent;
      if (!home) holes.push([r.left - S * 0.6, y - S * 0.5, Math.min(r.right, left + c.cols * cell) + S * 0.6, y + r.height + S * 1.3]);
      if (!c.seen) return;
      c.step(STILL ? 0 : dt * Math.max(theme.speed, 0.3), (mouse.x - left) / cell, (mouse.y + shift - y) / cell);
      const good = home ? pal.onSlab : pal.onFloor, own = +c.el.dataset.piece || 0, half = cell / 2 - 0.35;
      for (const b of c.blocks) {
        if (b.mode === "in" && b.t < 0) continue;
        const [x, yy, w] = flat(left + (b.hx + b.x + 0.5) * cell, y + (b.hy + b.y + 0.5) * cell, z0 + cell * 0.8), h = half * w * b.s, id = b.was || b.c;
        page.box(x, yy, z0 + half + (b.z + b.lift) * cell, h, h, h, pal.pieces[own ? own - 1 : id < 0 ? good[-id % good.length] : id - 1], { r: cell * 0.13, face: 1, q: b.rx || b.ry || b.rz ? Stage.turn(b.rx, b.ry, b.rz) : undefined });
      }
    });
    // the floor lies flat and plain under loose words
    for (const el of calm) { const r = el.getBoundingClientRect(), y = r.top + shift; if (r.width && y < H + 80 && y + r.height > -80) holes.push([r.left - S * 0.62, y - S * 0.55, r.right + S * 0.62, y + r.height + S * 0.55]); }
    // the floor
    const first = Math.max(0, Math.floor(top / S) - 1), end = Math.ceil((top + H) / S) + 2, o = { cols, rows: Math.ceil(innerHeight / S), row: Math.floor(scrollY / S) }, half = S / 2 - 0.7;
    for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 1.6) rings.splice(i, 1);
    for (let j = first; j < end; j++) {
      const py = (j + 0.5) * S, y = py - top, make = floorAt(py);
      for (let i = 0; i < cols; i++) {
        const x = x0 + (i + 0.5) * S, n = j * cols + i;
        if (n >= high.length) continue;
        o.h = 14; o.c = 0; o.rx = 0; o.fast = false;
        make(i, j, t, o);
        const d2 = (x - mouse.x) ** 2 + (y - mouse.y - shift) ** 2;
        o.h += 22 * Math.exp(-d2 / (S * S * 3.2));
        for (const g of rings) { const d = Math.hypot(x - g.x, py - g.y) / S; o.h += Math.exp(-((d - g.t * 9) ** 2) * 0.5) * 38 * (1 - g.t / 1.6); }
        for (const q of holes) if (x > q[0] && x < q[2] && y > q[1] && y < q[3]) { o.h = 1; o.c = 0; o.rx = 0; break; }
        if (born > 0.02 + (Math.hypot(x - W / 2, y - shift - innerHeight / 2) / 1700)) high[n] += (o.h - high[n]) * ease(o.fast ? 13 : 7);
        if (o.c) tint[n] = o.c; else if (tint[n] > 0) tint[n] = 0;
        const v = 0.955 + hash(i, j, 1) * 0.07, c = tint[n] ? pal.pieces[tint[n] - 1] : null, g = pal.floor;
        page.box(x, y, high[n] - half, half, half, half, c || [g[0] * v, g[1] * v, g[2] * v], { r: S * 0.09, face: 1, q: o.rx ? Stage.turn(o.rx, 0, 0) : undefined });
      }
    }
    page.render({ matrix: Stage.view({ W, H, cx, cy, D, oy: OY }), bounds: [-120, -120, W + 240, H + 240], unit: Math.max(S, 34), face: FACES.indexOf(theme.face), bounce: pal.floor, back: pal.gap, low: -60 });
  }

  function blend(k) {
    const to = paint.lin, mix = (a, b) => a.forEach((v, i) => { a[i] = v + (b[i] - v) * k; });
    for (const n of ["floor", "gap", "slab", "screen"]) mix(pal[n], to[n]);
    pal.pieces.forEach((p, i) => mix(p, to.pieces[i]));
    pal.onFloor = to.onFloor; pal.onSlab = to.onSlab; pal.onScreen = to.onScreen;
  }

  /* ---------- wipes between places ---------- */
  const WIPES = {
    stack: { in: 0.75, out: 0.6, order: (i, j, c, r) => ((r - 1 - j) / r) * 0.62 + hash(i, j) * 0.38 * (1 / r) * 4, enter(u, o, H) { o.y = -(1 - u * u) * H; }, leave(u, o) { o.s = 1 - u; o.flash = u < 0.5 ? 0.9 : 0; }, back: (i, j, c, r) => (j / r) * 0.75 + (Math.abs(i - c / 2) / c) * 0.4 },
    flip: { in: 0.7, out: 0.7, order: (i, j, c, r) => (i + j) / (c + r), enter(u, o) { o.rx = (1 - u) * 2.6; o.s = clamp(u * 1.6); }, leave(u, o) { o.rx = -u * 2.6; o.s = 1 - u; } },
    spiral: { in: 0.9, out: 0.7, order(i, j, c, r) { let a = 0, b = 0, n = 0, x1 = c - 1, y1 = r - 1; while (a <= x1 && b <= y1) { if (j === b) return (n + i - a) / (c * r); n += x1 - a + 1; if (i === x1) return (n + j - b - 1) / (c * r); n += y1 - b; if (j === y1) return (n + x1 - i - 1) / (c * r); n += x1 - a; if (i === a) return (n + y1 - j - 1) / (c * r); n += y1 - b - 1; a++; b++; x1--; y1--; } return 1; }, enter(u, o) { o.s = outBack(u); o.rz = (1 - u) * 2; }, leave(u, o) { o.s = 1 - u; o.rz = u * 2; } },
    shutter: { in: 0.65, out: 0.65, order: (i, j, c, r) => (j / r) * 0.6, enter(u, o, H, W, j) { o.x = (1 - outCubic(u)) * W * (j % 2 ? 1.1 : -1.1); }, leave(u, o, H, W, j) { o.x = u * u * W * (j % 2 ? -1.1 : 1.1); } },
    none: null,
  };
  const Wipe = (() => {
    let stage, busy = false;
    function run(action, half) {
      const w = WIPES[theme.wipe];
      if (busy) return;
      if (!w || STILL || !page?.ok) { action?.(); return; }
      if (!stage) { const c = Object.assign(document.createElement("canvas"), { className: "wipe" }); c.setAttribute("aria-hidden", "true"); document.body.append(c); stage = new Stage(c, { alpha: true }); }
      if (!stage.ok) { action?.(); return; }
      busy = true;
      const { canvas } = stage, vw = innerWidth, vh = innerHeight;
      canvas.style.display = "block";
      stage.resize(vw, vh, 0.8, 2.6e6);
      const c = Math.max(5, Math.min(14, Math.round(vw / 105))), cs = vw / c, r = Math.ceil(vh / cs) + 1, y0 = (vh - r * cs) / 2 + cs * 0.12, salt = Math.random() * 99;
      const list = []; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) list.push({ i, j, a: w.order(i, j, c, r), b: (w.back || w.order)(i, j, c, r), p: Math.floor(hash(i, j, salt) * 6) });
      let phase = half === "out" ? 1 : 0, start = 0, hold = 0;
      const tick = (now) => {
        start ||= now;
        const len = phase ? w.out : w.in, T = (now - start) / 1000, full = phase === 0 && T >= len + 0.3;
        stage.clear();
        for (const b of list) {
          const u = clamp((T - (phase ? b.b : b.a) * len * 0.72) / (len * 0.42)), o = { x: 0, y: 0, s: 1, rx: 0, rz: 0, flash: 0 };
          if (phase ? u === 1 : u === 0) continue;
          (phase ? w.leave : w.enter)(u, o, vh + cs, vw, b.j);
          const s = Math.max(o.s, 0.001) * cs * 0.5;
          stage.box((b.i + 0.5) * cs + o.x, y0 + (b.j + 0.5) * cs + o.y, 0, s, s, s, pal.pieces[b.p], { r: cs * 0.09, face: 1, flash: o.flash, q: o.rx || o.rz ? Stage.turn(o.rx, 0, o.rz) : undefined });
        }
        stage.render({ matrix: Stage.view({ W: vw, H: vh, oy: -0.1 }), bounds: [-cs, -cs, vw + cs * 2, vh + cs * 2], unit: cs * 0.7, face: FACES.indexOf(theme.face), bounce: pal.floor, back: full ? pal.pieces[0] : null, low: -200 });
        if (full) { hold++; if (hold === 1) { action?.(); if (half === "in") return; } if (hold > 3) { phase = 1; start = now; } }
        else if (phase && T > len * 1.2 + 0.1) { busy = false; canvas.style.display = "none"; return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    return { run };
  })();
  function go(id) {
    const el = id === "#" || id === "" ? document.body : $(id);
    if (!el) return;
    const land = () => { root.style.scrollBehavior = "auto"; el === document.body ? scrollTo(0, 0) : el.scrollIntoView(); root.style.scrollBehavior = ""; if (el !== document.body) { el.tabIndex = -1; el.focus({ preventScroll: true }); } history.replaceState(null, "", id); };
    if (Math.abs(el.getBoundingClientRect().top) < 60) return;
    Wipe.run(land);
  }

  /* ---------- navigation: one list of links, three ways to show it ---------- */
  function buildNav(nav) {
    const links = $$("ul a", nav), spots = links.map((a) => $(a.getAttribute("href"))).filter(Boolean), list = $("ul", nav);
    if (!links.length) return;
    links.forEach((a, i) => { a.dataset.piece = 1 + (i % 6); a.style.setProperty("--i", i); });
    // munch: a corridor of dots
    const lane = document.createElement("div"); lane.className = "lane"; list.before(lane); lane.append(list);
    const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); lane.append(c);
    const x = c.getContext("2d");
    // cube: rolls to the name of where you are, and opens the big menu
    const cube = document.createElement("button"); cube.type = "button"; cube.className = "cube-nav"; cube.setAttribute("aria-haspopup", "dialog");
    cube.innerHTML = `<span class="cube">${"<i></i>".repeat(4)}</span><span class="sr">Open the menu</span>`; nav.append(cube);
    const menu = document.createElement("dialog"); menu.className = "menu"; menu.dataset.flat = ""; menu.setAttribute("aria-label", "Menu");
    menu.innerHTML = `<div class="menu-grid">${links.map((a, i) => `<a class="btn" data-piece="${1 + (i % 6)}" style="--i:${i}" href="${a.getAttribute("href")}">${a.textContent}</a>`).join("")}<button type="button" class="btn" style="--i:${links.length}">Close</button></div>`;
    document.body.append(menu);
    cube.addEventListener("click", () => menu.showModal());
    menu.addEventListener("click", (e) => { if (e.target === menu || e.target.closest("a, button")) menu.close(); });
    let now = -1, roll = 0, px = 0, dir = 1, still = 0, chomp = 0, old = 0;
    const faces = $$("i", cube);
    const show = (i) => {
      if (i === now) return;
      const down = i > now; links[now]?.removeAttribute("aria-current"); now = i;
      links[i]?.setAttribute("aria-current", "true");
      roll += down ? 1 : -1;
      const f = ((roll % 4) + 4) % 4; faces[f].textContent = i < 0 ? $(".brand", nav)?.textContent || "Menu" : links[i].textContent; faces[f].dataset.piece = i < 0 ? 1 : 1 + (i % 6);
      cube.style.setProperty("--roll", roll);
    };
    show(-1); faces[((roll % 4) + 4) % 4].textContent = $(".brand", nav)?.textContent || "Menu"; faces[((roll % 4) + 4) % 4].dataset.piece = 1;
    const tick = (ts) => {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, (ts - old) / 1000); old = ts;
      const y = scrollY + innerHeight * 0.42, tops = spots.map((s) => s.getBoundingClientRect().top + scrollY);
      let i = -1; const shown = spots.some((s) => s.getClientRects().length);
      if (shown) while (i < tops.length - 1 && tops[i + 1] <= y) i++; else i = links.findIndex((a) => { const u = new URL(a.href); return u.pathname === location.pathname && u.hash.split("/")[0] === location.hash.split("/")[0]; });
      if (i !== now || roll === 0) show(i);
      if (theme.nav !== "munch") return;
      const mid = (k) => (k < 0 ? 18 : k >= links.length ? list.scrollWidth - 8 : links[k].offsetLeft + links[k].offsetWidth / 2), from = !shown ? y : i < 0 ? innerHeight * 0.42 : tops[i], end = tops[i + 1] ?? doc;
      const goal = lerp(mid(i), mid(i + 1), clamp((y - from) / (end - from))), k = STILL ? 1 : 1 - Math.exp(-dt * 7), move = (goal - px) * k;
      px += move;
      if (Math.abs(move) > 0.12) { dir = Math.sign(move); still = 0; chomp += Math.abs(move) * 0.11 + dt * 9; } else still += dt;
      if (lane.scrollWidth > lane.clientWidth + 2 && still < 0.3) lane.scrollLeft = px - lane.clientWidth / 2;
      const w = list.scrollWidth, h = 26, q = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== Math.round(w * q)) { c.width = Math.round(w * q); c.height = h * q; c.style.width = `${w}px`; }
      x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, w, h);
      const v = (n) => paint.vars[n], dot = (a, s) => { x.beginPath(); x.roundRect(a - s / 2, h / 2 - s / 2, s, s, s * 0.28); x.fill(); };
      x.fillStyle = "#fff"; for (let a = 16; a < w - 6; a += 15) if (a > px + 6 && !links.some((_, n) => Math.abs(mid(n) - a) < 13)) { x.globalAlpha = 0.75; dot(a, 4); }
      x.globalAlpha = 1; links.forEach((_, n) => { if (mid(n) > px + 8) { x.fillStyle = v(`--c${pal.onScreen[n % pal.onScreen.length] + 1}`); dot(mid(n), 11); } });
      // the grump that never quite catches you
      const gx = px - dir * (34 + Math.min(still, 3) * 8), hop = still > 0.2 ? 0 : Math.abs(Math.sin(chomp * 0.5)) * 2;
      if (gx > -14) { x.fillStyle = v(`--c${pal.onScreen[1 % pal.onScreen.length] + 1}`); x.beginPath(); x.roundRect(gx - 9, h / 2 - 9 - hop, 18, 18, 4); x.fill(); x.fillStyle = "#fff"; x.fillRect(gx - 6 + dir, h / 2 - 5 - hop, 5, 6); x.fillRect(gx + 1 + dir, h / 2 - 5 - hop, 5, 6); x.fillStyle = "#17121f"; x.fillRect(gx - 5 + dir * 2, h / 2 - 3 - hop, 3, 4); x.fillRect(gx + 2 + dir * 2, h / 2 - 3 - hop, 3, 4); }
      const open = still > 0.25 ? 0.1 : Math.abs(Math.sin(chomp)) * 0.62;
      x.save(); x.translate(px, h / 2); x.scale(dir, 1); x.fillStyle = v(`--c${pal.onScreen[0] + 1}`);
      for (const s of [-1, 1]) { x.save(); x.translate(-10, 0); x.rotate(s * open * 0.7); x.beginPath(); x.roundRect(0, s < 0 ? -11 : -0.5, 21, 11.5, s < 0 ? [5, 5, 1, 1] : [1, 1, 5, 5]); x.fill(); if (s < 0) { x.fillStyle = "#fff"; x.fillRect(9, -8.5, 5, 5); x.fillStyle = "#17121f"; x.fillRect(11, -7.5, 3, 3.5); x.fillStyle = v(`--c${pal.onScreen[0] + 1}`); } x.restore(); }
      x.restore();
    };
    requestAnimationFrame(tick);
  }

  /* ---------- parts ---------- */
  function toast(text, piece = 2) {
    let box = $(".toasts"); if (!box) { box = Object.assign(document.createElement("div"), { className: "toasts" }); box.setAttribute("role", "status"); document.body.append(box); }
    const el = Object.assign(document.createElement("p"), { className: "toast", textContent: text }); el.dataset.piece = piece; box.replaceChildren(el);
    setTimeout(() => { el.classList.add("bye"); setTimeout(() => el.remove(), 350); }, 4200);
  }
  const PARTS = {
    'input[type="range"]'(i) { const f = () => i.style.setProperty("--level", (i.value - i.min) / ((i.max || 100) - i.min)); i.addEventListener("input", f); i.addEventListener("sync", f); f(); },
    "[data-tabs]"(box) {
      const tabs = $$('[role="tab"]', box), panels = tabs.map((x) => document.getElementById(x.getAttribute("aria-controls")));
      const pick = (n, focus) => { tabs.forEach((x, k) => { x.setAttribute("aria-selected", k === n); x.tabIndex = k === n ? 0 : -1; if (panels[k]) panels[k].hidden = k !== n; }); if (focus) tabs[n].focus(); };
      tabs.forEach((x, n) => { x.addEventListener("click", () => pick(n)); x.addEventListener("keydown", (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); pick((n + s + tabs.length) % tabs.length, true); } }); });
      pick(Math.max(0, tabs.findIndex((x) => x.getAttribute("aria-selected") === "true")));
    },
    "[data-cube]"(box) { // four faces, turned by two buttons
      const cube = $(".solid", box), faces = $$(".solid > *", box), [prev, next] = $$("[data-turn]", box), n = faces.length; let k = 0;
      const turn = (d) => { k += d; cube.style.setProperty("--k", k); const now = ((k % n) + n) % n; faces.forEach((f, i) => { f.inert = i !== now; f.setAttribute("aria-hidden", i !== now); }); };
      faces.forEach((f, i) => f.style.setProperty("--n", i)); prev.addEventListener("click", () => turn(-1)); next.addEventListener("click", () => turn(1)); turn(0);
    },
    "[data-meter]"(m) { // a row of blocks. When it's full, it clears
      const n = +m.dataset.cells || 10; m.setAttribute("role", "progressbar"); m.setAttribute("aria-valuemin", 0); m.setAttribute("aria-valuemax", 100); m.innerHTML = "<i></i>".repeat(n);
      m.fill = (v) => { m.dataset.meter = v; m.setAttribute("aria-valuenow", v); $$("i", m).forEach((b, i) => b.classList.toggle("on", i < Math.round((v / 100) * n))); m.classList.toggle("full", v >= 100); };
      m.fill(+m.dataset.meter || 0);
    },
    "[data-count]"(box) { const i = $("input", box), [a, b] = $$("button", box), f = (d) => () => { d < 0 ? i.stepDown() : i.stepUp(); i.dispatchEvent(new Event("input", { bubbles: true })); }; a.addEventListener("click", f(-1)); b.addEventListener("click", f(1)); },
    "[data-avatar]"(el) { // a face made from a name
      const name = el.dataset.avatar, s = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7), r = (n) => hash(s, n), hat = Math.floor(r(1) * 4), mouth = Math.floor(r(2) * 3), a = 1 + Math.floor(r(3) * 6), b = 1 + ((a + 1 + Math.floor(r(4) * 4)) % 6);
      const px = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
      el.setAttribute("role", "img"); el.setAttribute("aria-label", name); el.dataset.piece = a;
      el.innerHTML = `<svg viewBox="0 0 8 8" shape-rendering="crispEdges">${hat === 0 ? px(0, 0, 8, 2, `var(--c${b})`) : hat === 1 ? px(1, 0, 6, 1, `var(--c${b})`) + px(0, 1, 2, 2, `var(--c${b})`) + px(6, 1, 2, 2, `var(--c${b})`) : hat === 2 ? px(2, 0, 4, 1, `var(--c${b})`) + px(0, 1, 8, 1, `var(--c${b})`) : px(0, 0, 3, 2, `var(--c${b})`)}${px(1, 3, 2, 2, "#fff")}${px(5, 3, 2, 2, "#fff")}${px(2, r(5) > 0.5 ? 3 : 4, 1, 1, "#17121f")}${px(r(6) > 0.3 ? 6 : 5, r(5) > 0.5 ? 3 : 4, 1, 1, "#17121f")}${mouth === 0 ? px(2, 6, 4, 1, "#17121f") : mouth === 1 ? px(3, 6, 2, 1, "#17121f") : px(2, 6, 4, 1, "#17121f") + px(5, 5, 1, 1, "#17121f")}</svg>`;
    },
    "[data-toast]"(b) { b.addEventListener("click", () => toast(b.dataset.toast, b.dataset.piece)); },
    "[data-open]"(b) { b.addEventListener("click", () => $(b.dataset.open)?.showModal()); },
    "[data-play]"(b) { b.addEventListener("click", () => { const c = clusters.get($(b.dataset.on)); if (!c) return; if (b.dataset.play === "knock") c.knock(c.cols / 2, c.rows / 2); else c.play(b.dataset.play); }); },
    "form[data-thanks]"(f) { f.addEventListener("submit", (e) => { e.preventDefault(); toast(f.dataset.thanks); f.reset(); $$('input[type="range"]', f).forEach((i) => i.dispatchEvent(new Event("sync"))); }); },
    ".nav": buildNav,
  };
  const fitted = new ResizeObserver((l) => l.forEach((e) => { const c = clusters.get(e.target); if (c && Math.abs(c.width - e.target.clientWidth) > 1) c.layout(); }));
  const started = new WeakMap(), arrive = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); arrive.unobserve(e.target); } }), { rootMargin: "0px" });
  // run again on any HTML you add later: Blockhead.start(element)
  function start(scope = document) {
    for (const q in PARTS) $$(q, scope).forEach((el) => { const d = started.get(el) || new Set(); if (!d.has(q)) { d.add(q); started.set(el, d); PARTS[q](el); } });
    if (!page?.ok) return;
    clusters.forEach((c, el) => { if (!el.isConnected) { clusters.delete(el); fitted.unobserve(el); } });
    $$(".panel, .btn", scope).forEach((el) => { if (!el.closest("[data-flat]") && !el.dataset.slab) { el.dataset.slab = el.classList.contains("btn") ? "key" : "panel"; arrive.observe(el); } });
    slabs = $$("[data-slab]").map((el) => slabs.find((s) => s.el === el) || { el, key: el.dataset.slab === "key", piece: +el.dataset.piece || 0, a: 0, d: 0, z: 0 });
    slabs.forEach((s) => { const p = s.el.parentElement?.closest("[data-slab]"); s.parent = p ? slabs.find((o) => o.el === p) : null; });
    slabs.sort((a, b) => a.key - b.key);
    $$("[data-blocks], [data-picture], [data-chart]", scope).forEach((el) => { if (!clusters.has(el)) { clusters.set(el, new Cluster(el)); fitted.observe(el); } });
    calm = $$(".k-lead, .k-text, .k-field, .k-check, .k-switch, .k-slider, .k-choice, [data-calm]").filter((el) => !el.closest(".panel, dialog, [data-flat]"));
    measure();
  }

  /* ---------- theme ---------- */
  function set(next = {}) {
    for (const k in next) if (k in DEFAULTS) theme[k] = parse(k, next[k]);
    paint = Paint.mix(theme);
    if (!pal) pal = structuredClone(paint.lin);
    for (const k in paint.vars) root.style.setProperty(k, paint.vars[k]);
    root.style.colorScheme = paint.dark ? "dark" : "light";
    root.dataset.nav = theme.nav;
    root.classList.toggle("dark", paint.dark);
    if (page?.ok && "size" in next) resize();
    document.dispatchEvent(new CustomEvent("blockhead", { detail: theme }));
  }

  (() => {
    const wrap = document.createElement("div"), canvas = document.createElement("canvas");
    wrap.className = "stage"; wrap.setAttribute("aria-hidden", "true"); wrap.append(canvas); document.body.prepend(wrap);
    page = new Stage(canvas);
    root.classList.add(page.ok ? "gl" : "no-gl");
    set();
    if (page.ok) { resize(); addEventListener("resize", resize); requestAnimationFrame((ts) => { last = ts; frame(ts); }); document.fonts.ready.then(resize); }
    addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button, input, select, textarea, label, summary, canvas, dialog, .panel, [data-flat]")) return;
      const el = e.target.closest("[data-blocks], [data-picture]"), c = el && clusters.get(el);
      if (c) { const r = el.getBoundingClientRect(); c.knock((e.clientX - r.left - c.indent) / c.cell, (e.clientY - r.top) / c.cell, el.hasAttribute("data-fit") ? 9 : 14); }
      rings.push({ x: e.clientX, y: e.clientY + scrollY, t: 0 });
    });
    // pages come and go, so the floor and the lettering keep measuring themselves
    new ResizeObserver(() => { if (page.ok) measure(); }).observe(document.body);
    for (const n of ["hashchange", "popstate"]) addEventListener(n, () => requestAnimationFrame(() => page.ok && measure()));
  })();

  return { theme, set, start, go, toast, DEFAULTS, FACES, NAVS, FLOORS, WIPES, MOVES, PICTURES, still: STILL, hash, clamp, lerp, wipe(f, kind = "stack") { const was = theme.wipe; theme.wipe = kind; Wipe.run(f); theme.wipe = was; }, palettes: Object.keys(Paint.PALETTES), cluster: (el) => clusters.get(typeof el === "string" ? $(el) : el), get pal() { return pal; }, get lowest() { return paint.lowest; } };
})();
/* Blockhead: the arcade. Put <div data-arcade="stack,munch,wobble"></div> anywhere.
   Each game plays itself until someone presses Play. */
(() => {
  const { clamp, lerp, still: STILL } = Blockhead, rand = (n) => Math.floor(Math.random() * n), INK = [0.012, 0.009, 0.02], WHITE = [0.95, 0.95, 0.97];
  const pieceColour = (i) => { const p = Blockhead.pal; return p.pieces[p.onScreen[i % p.onScreen.length]]; };
  const tone = (c, k) => c.map((v) => Math.min(1, v * k));

  // bits that fly off
  class Bits {
    list = [];
    add(x, y, z, s, c, f = 1) { if (this.list.length < 260) this.list.push({ x, y, z, s, c, vx: (Math.random() - 0.5) * 320 * f, vy: (Math.random() - 0.5) * 320 * f, vz: (120 + Math.random() * 340) * f, r: [0, 0, 0], w: [0, 0, 0].map(() => (Math.random() - 0.5) * 16), life: 1.1 + Math.random() * 0.5 }); }
    step(dt) { for (const b of this.list) { b.vz -= dt * 1000; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.z < b.s && b.vz < 0) { b.z = b.s; b.vz *= -0.45; b.vx *= 0.7; b.vy *= 0.7; } b.r = b.r.map((v, i) => v + b.w[i] * dt); b.life -= dt; } this.list = this.list.filter((b) => b.life > 0); }
    draw(S) { for (const b of this.list) { const s = b.s * clamp(b.life * 3); S.box(b.x, b.y, b.z, s, s, s, b.c, { q: Stage.turn(...b.r), face: 1 }); } }
  }

  /* ---------- Stack: falling pieces ---------- */
  const SHAPES = [[4, 0, 1, 1, 1, 2, 1, 3, 1], [2, 0, 0, 1, 0, 0, 1, 1, 1], [3, 1, 0, 0, 1, 1, 1, 2, 1], [3, 1, 0, 2, 0, 0, 1, 1, 1], [3, 0, 0, 1, 0, 1, 1, 2, 1], [3, 0, 0, 0, 1, 1, 1, 2, 1], [3, 2, 0, 0, 1, 1, 1, 2, 1]].map(([n, ...c]) => { const turns = [[]]; for (let i = 0; i < 8; i += 2) turns[0].push([c[i], c[i + 1]]); for (let k = 1; k < 4; k++) turns.push(turns[k - 1].map(([x, y]) => [n - 1 - y, x])); return turns; });
  class Stack {
    static title = "Stack"; static how = "Fill a row and it's gone. Reach the top and so are you."; static keys = "Arrows move and turn. Space drops.";
    W = 560; H = 680; C = 30; ox = 80; oy = 44;
    constructor(demo) { this.demo = demo; this.grid = Array.from({ length: 20 }, () => Array(10).fill(-1)); this.fall = Array(20).fill(0); this.bits = new Bits(); this.bag = []; this.next = [this.draw7(), this.draw7(), this.draw7()]; this.score = 0; this.lines = 0; this.t = 0; this.lock = 0; this.spawn(); }
    get info() { return `Level ${this.level + 1}`; }
    get level() { return Math.floor(this.lines / 8); }
    draw7() { if (!this.bag.length) { this.bag = [0, 1, 2, 3, 4, 5, 6]; for (let i = 6; i > 0; i--) { const j = rand(i + 1); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return this.bag.pop(); }
    free(k, r, x, y) { return SHAPES[k][r].every(([a, b]) => x + a >= 0 && x + a < 10 && y + b < 20 && (y + b < 0 || this.grid[y + b][x + a] < 0)); }
    spawn() {
      this.k = this.next.shift(); this.next.push(this.draw7()); this.r = 0; this.x = this.k === 1 ? 4 : 3; this.y = -1; this.vx = this.x; this.vy = this.y - 1; this.vr = 0; this.lock = 0; this.used = false;
      if (!this.free(this.k, 0, this.x, this.y)) { this.over = true; this.grid.forEach((row, j) => row.forEach((c, i) => { if (c >= 0 && Math.random() < 0.6) { this.bits.add(this.ox + (i + 0.5) * this.C, this.oy + (j + 0.5) * this.C, 30, 13, pieceColour(c)); row[i] = -1; } })); }
      if (this.demo) this.plan();
    }
    plan() { // try every landing place and keep the tidiest
      let best = 1e9;
      for (let r = 0; r < 4; r++) for (let x = -2; x < 10; x++) {
        if (!this.free(this.k, r, x, this.y)) continue;
        let y = this.y; while (this.free(this.k, r, x, y + 1)) y++;
        const g = this.grid.map((row) => [...row]); SHAPES[this.k][r].forEach(([a, b]) => { if (y + b >= 0) g[y + b][x + a] = 1; });
        let holes = 0, sum = 0, rough = 0, prev = null, full = g.filter((row) => row.every((c) => c >= 0)).length;
        for (let i = 0; i < 10; i++) { let h = 0; for (let j = 0; j < 20; j++) { if (g[j][i] >= 0) h = Math.max(h, 20 - j); else if (h) holes++; } sum += h; if (prev !== null) rough += Math.abs(h - prev); prev = h; }
        const v = holes * 7 + sum * 0.5 + rough * 0.35 - full * 8; if (v < best) { best = v; this.goal = [r, x]; }
      }
      this.think = 0.2;
    }
    move(d) { if (this.free(this.k, this.r, this.x + d, this.y)) { this.x += d; this.lock = 0; return true; } return false; }
    turn() { const r = (this.r + 1) % 4; for (const [a, b] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]]) if (this.free(this.k, r, this.x + a, this.y + b)) { this.r = r; this.x += a; this.y += b; this.vr = 1; this.lock = 0; return; } }
    down() { if (this.free(this.k, this.r, this.x, this.y + 1)) { this.y++; return true; } return false; }
    drop() { let n = 0; while (this.down()) n++; this.score += n * 2; this.shake = 6; this.land(); }
    land() {
      SHAPES[this.k][this.r].forEach(([a, b]) => { if (this.y + b >= 0) this.grid[this.y + b][this.x + a] = this.k; });
      const rows = this.grid.flatMap((row, j) => (row.every((c) => c >= 0) ? [j] : []));
      for (const j of rows) { this.grid[j].forEach((c, i) => { for (let n = 0; n < 2; n++) this.bits.add(this.ox + (i + 0.5) * this.C, this.oy + (j + 0.5) * this.C, 20, 8, pieceColour(c)); }); this.grid.splice(j, 1); this.grid.unshift(Array(10).fill(-1)); this.fall.splice(j, 1); this.fall.unshift(0); for (let k = 0; k <= j; k++) this.fall[k] += 1; }
      if (rows.length) { this.lines += rows.length; this.score += [0, 100, 300, 500, 800][rows.length] * (this.level + 1); this.shake = 5 + rows.length * 5; }
      this.spawn();
    }
    press(k) { if (k === "left") this.move(-1); if (k === "right") this.move(1); if (k === "up") this.turn(); if (k === "down" && this.down()) this.score++; if (k === "fire") this.drop(); }
    step(dt, held) {
      this.bits.step(dt); this.shake = (this.shake || 0) * Math.exp(-dt * 12);
      this.fall = this.fall.map((v) => Math.max(0, v - dt * 9)); const e = 1 - Math.exp(-dt * 26); this.vx += (this.x - this.vx) * e; this.vy += (this.y - this.vy) * e; this.vr *= Math.exp(-dt * 20);
      if (this.over) return;
      if (this.demo && (this.think -= dt) < 0) { this.think = 0.09; if (this.r !== this.goal[0]) this.turn(); else if (this.x !== this.goal[1]) { if (!this.move(Math.sign(this.goal[1] - this.x))) this.goal[1] = this.x; } else if (this.y < 1) this.down(); else { this.drop(); return; } }
      for (const [k, f] of [["left", -1], ["right", 1]]) { if (held[k] > 0.17) { held[k] -= 0.045; this.move(f); } }
      this.t += dt * (held.down > 0.12 ? 14 : 1);
      const gap = Math.max(0.06, 0.78 * 0.8 ** this.level);
      if (this.t > gap) { this.t = 0; if (!this.down()) this.lock += 0.001; }
      if (!this.free(this.k, this.r, this.x, this.y + 1)) { this.lock += dt; if (this.lock > 0.45) this.land(); } else this.lock = 0;
    }
    render(S) {
      const { C, ox, oy } = this, h = C / 2 - 0.5, pal = Blockhead.pal, y0 = oy + (this.shake || 0), cube = (i, j, c, z = h, o) => S.box(ox + (i + 0.5) * C, y0 + (j + 0.5) * C, z, h, h, h, c, { r: 4, face: 1, ...o });
      S.box(ox + 5 * C, y0 + 10 * C, -8, 5 * C + 2, 10 * C + 2, 8, tone(pal.screen, 1.5), { r: 2 });
      for (let i = 0; i < 10; i++) for (let j = i % 2; j < 20; j += 2) S.box(ox + (i + 0.5) * C, y0 + (j + 0.5) * C, 0, h, h, 1.2, tone(pal.screen, 1.9), { r: 1 });
      const wall = pal.slab;
      for (const x of [-1, 10]) for (let j = -1; j < 21; j += 1) cube(x, j, wall, 6);
      for (let i = 0; i < 10; i++) cube(i, 20, wall, 6);
      this.grid.forEach((row, j) => row.forEach((c, i) => { if (c >= 0) cube(i, j - this.fall[j], pieceColour(c)); }));
      if (!this.over) {
        let g = this.y; while (this.free(this.k, this.r, this.x, g + 1)) g++;
        const c = pieceColour(this.k);
        SHAPES[this.k][this.r].forEach(([a, b]) => { if (g + b >= 0 && g > this.y) S.box(ox + (this.x + a + 0.5) * C, y0 + (g + b + 0.5) * C, 1.5, h * 0.82, h * 0.82, 1.5, tone(c, 0.6), { r: 1 }); if (this.vy + b > -1.2) cube(this.vx + a, this.vy + b, c, h + 5 + this.vr * 16, { flash: this.lock > 0.2 ? 0.25 : 0 }); });
      }
      this.next.forEach((k, n) => { const w = k === 0 ? 4 : k === 1 ? 2 : 3; SHAPES[k][0].forEach(([a, b]) => { const s = n ? 7.5 : 10.5; S.box(480 + (a - w / 2 + 0.5) * s * 2.05, 96 + n * 78 + (b - 0.5) * s * 2.05, 14, s, s, s, pieceColour(k), { r: 3, face: 1 }); }); });
      this.bits.draw(S);
    }
  }

  /* ---------- Munch: eat the dots, mind the grumps ---------- */
  const HALF = ["###########", "#.........#", "#.###.###.#", "#o#........", "#.#.###.###", "#...#......", "###.#.#.##-", "......#.#__", "###.#.#.###", "#...#......", "#.#.###.###", "#o#........", "#.###.###.#", "#.........#", "###########"];
  const MAZE = HALF.map((r) => r + [...r.slice(0, 10)].reverse().join("")), MW = 21, MH = 15, DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  class Munch {
    static title = "Munch"; static how = "Eat every dot. A big one turns the grumps soft for a while."; static keys = "Arrows to steer.";
    C = 34; W = 21 * 34 + 20; H = 15 * 34 + 40;
    constructor(demo) { this.demo = demo; this.score = 0; this.lives = 3; this.level = 0; this.bits = new Bits(); this.fill(); }
    get info() { return `${this.lives} ${this.lives === 1 ? "life" : "lives"}`; }
    fill() { this.dots = new Map(); MAZE.forEach((r, y) => [...r].forEach((c, x) => { if (c === "." || c === "o") this.dots.set(y * MW + x, c); })); this.dots.delete(11 * MW + 10); this.place(); }
    place() {
      this.me = { x: 10, y: 11, d: 2, p: 0, want: 2, go: false }; this.fear = 0; this.clock = 0; this.ready = this.demo ? 0.2 : 1.1; this.dead = 0;
      this.grumps = [0, 1, 2, 3].map((i) => ({ i, x: 10, y: 5, d: i % 2 ? 0 : 2, p: 0, wait: i * 2.4, sx: [10, 10, 9, 11][i], out: i === 0 ? 1 : 0, eaten: false }));
    }
    open(x, y, door) { const c = MAZE[y]?.[(x + MW) % MW]; return c !== undefined && c !== "#" && (door || (c !== "-" && c !== "_")); }
    can(e, d) { return this.open(e.x + DIRS[d][0], e.y + DIRS[d][1]); }
    at(e) { const [a, b] = DIRS[e.d]; return [e.x + a * e.p, e.y + b * e.p]; }
    press(k) { const d = { right: 0, down: 1, left: 2, up: 3 }[k]; if (d !== undefined) this.steer(d); }
    steer(d) { const m = this.me; m.want = d; if ((d + 2) % 4 === m.d && m.p > 0) { const [a, b] = DIRS[m.d]; m.x = (m.x + a + MW) % MW; m.y += b; m.p = 1 - m.p; m.d = d; } }
    auto() { // walk to the nearest dot that isn't past a grump
      const m = this.me, bad = new Set(), q = [[m.x, m.y, -1]], seen = new Set([m.y * MW + m.x]);
      if (this.fear < 1) for (const g of this.grumps) if (g.out >= 1 && !g.eaten) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 4) bad.add((g.y + b) * MW + ((g.x + a + MW) % MW));
      for (let n = 0; n < q.length; n++) { const [x, y, f] = q[n]; if (f >= 0 && this.dots.has(y * MW + x)) return f; for (let d = 0; d < 4; d++) { const a = (x + DIRS[d][0] + MW) % MW, b = y + DIRS[d][1], id = b * MW + a; if (!this.open(a, b) || seen.has(id) || bad.has(id)) continue; seen.add(id); q.push([a, b, f < 0 ? d : f]); } }
      return [0, 1, 2, 3].filter((d) => this.can(m, d)).sort((a, b) => this.risk(a) - this.risk(b))[0];
    }
    risk(d) { const x = this.me.x + DIRS[d][0], y = this.me.y + DIRS[d][1]; return -Math.min(...this.grumps.map((g) => Math.abs(g.x - x) + Math.abs(g.y - y))); }
    walk(e, speed, dt, choose) {
      let left = speed * dt;
      while (left > 0) {
        if (e.p === 0) { const d = choose(e); if (d === undefined || d < 0) return; e.d = d; }
        const s = Math.min(left, 1 - e.p); e.p += s; left -= s;
        if (e.p > 0.9999) { e.x = (e.x + DIRS[e.d][0] + MW) % MW; e.y += DIRS[e.d][1]; e.p = 0; if (e === this.me) this.eat(); }
      }
    }
    eat() {
      const id = this.me.y * MW + this.me.x, c = this.dots.get(id); if (!c) return;
      this.dots.delete(id); this.score += c === "o" ? 50 : 10; if (c === "o") { this.fear = Math.max(3, 6.5 - this.level * 0.6); this.combo = 0; }
      if (!this.dots.size) { this.level++; this.win = 1.3; for (let i = 0; i < 60; i++) this.bits.add(Math.random() * this.W, Math.random() * this.H, 30, 6, pieceColour(rand(6))); }
    }
    aim(g) {
      const m = this.me, [a, b] = DIRS[m.d];
      if (g.eaten) return [10, 5];
      if (this.clock % 24 < 6) return [[19, 1], [1, 1], [19, 13], [1, 13]][g.i];
      return g.i === 0 ? [m.x, m.y] : g.i === 1 ? [m.x + a * 4, m.y + b * 4] : g.i === 2 ? [2 * m.x - this.grumps[0].x, 2 * m.y - this.grumps[0].y] : Math.hypot(m.x - g.x, m.y - g.y) > 6 ? [m.x, m.y] : [1, 13];
    }
    step(dt) {
      this.bits.step(dt); this.time = (this.time || 0) + dt;
      if (this.win) { this.win -= dt; if (this.win <= 0) { this.win = 0; this.fill(); } return; }
      if (this.dead) { this.dead -= dt; if (this.dead <= 0) { this.dead = 0; if (this.lives <= 0) this.over = true; else this.place(); } return; }
      if (this.over) return;
      if ((this.ready -= dt) > 0) return;
      this.clock += dt; this.fear = Math.max(0, this.fear - dt);
      const m = this.me;
      this.walk(m, 6.6, dt, (e) => { if (this.demo) e.want = this.auto() ?? e.want; return this.can(e, e.want) ? e.want : this.can(e, e.d) ? e.d : -1; });
      m.moving = m.p > 0 || this.can(m, m.d);
      const [mx, my] = this.at(m);
      for (const g of this.grumps) {
        if (g.out < 1) { if (this.clock > g.wait) g.out = Math.min(1, g.out + dt * 1.1); continue; }
        this.walk(g, g.eaten ? 13 : this.fear ? 3.3 : Math.min(6.4, 5.1 + this.level * 0.35), dt, (e) => {
          if (e.eaten && e.x === 10 && e.y === 5) e.eaten = false;
          const all = [0, 1, 2, 3].filter((d) => this.can(e, d)), on = all.filter((d) => d !== (e.d + 2) % 4), list = on.length ? on : all;
          if (this.fear && !e.eaten) return list[rand(list.length)];
          const [tx, ty] = this.aim(e); return list.sort((p, q) => Math.hypot(e.x + DIRS[p][0] - tx, e.y + DIRS[p][1] - ty) - Math.hypot(e.x + DIRS[q][0] - tx, e.y + DIRS[q][1] - ty))[0];
        });
        const [gx, gy] = this.at(g);
        if (!g.eaten && Math.hypot(gx - mx, gy - my) < 0.62) {
          const [px, py] = this.px(gx, gy);
          if (this.fear) { g.eaten = true; this.combo = (this.combo || 0) + 1; this.score += 100 * 2 ** this.combo; for (let i = 0; i < 10; i++) this.bits.add(px, py, 20, 5, WHITE); }
          else { this.lives--; this.dead = 1.3; const [ax, ay] = this.px(mx, my); for (let i = 0; i < 22; i++) this.bits.add(ax, ay, 20, 5, pieceColour(0)); return; }
        }
      }
    }
    px(x, y) { return [10 + (x + 0.5) * this.C, 26 + (y + 0.5) * this.C]; }
    render(S) {
      const { C } = this, pal = Blockhead.pal, h = C / 2 - 0.5, wall = pieceColour(1), T = this.time || 0;
      S.box(this.W / 2, 26 + (MH * C) / 2, -10, (MW * C) / 2 + 4, (MH * C) / 2 + 4, 10, tone(pal.screen, 1.4), { r: 4 });
      MAZE.forEach((r, y) => [...r].forEach((c, x) => { const [a, b] = this.px(x, y); if (c === "#") S.box(a, b, this.win ? 6 + 8 * Math.abs(Math.sin(this.win * 9 + x * 0.5)) : 6, h, h, 8, wall, { r: 4, face: 1, flash: this.win ? 0.2 : 0 }); if (c === "-") S.box(a, b, 3, h, 3, 3, WHITE, { r: 1 }); }));
      for (const [id, c] of this.dots) { const [a, b] = this.px(id % MW, Math.floor(id / MW)), big = c === "o"; const s = big ? 7.5 + Math.sin(T * 6) : 3; S.box(a, b, big ? 12 : 6, s, s, s, big ? pieceColour(3) : WHITE, { r: s * 0.35, q: Stage.turn(0, 0, big ? T * 2 : 0.78) }); }
      const fear = this.fear > 0;
      for (const g of this.grumps) {
        let [gx, gy] = this.at(g); if (g.out < 1) { const o = g.out; [gx, gy] = o < 0.4 ? [lerp(g.sx, 10, o / 0.4), 7 - Math.abs(Math.sin(T * 4 + g.i)) * 0.12] : [10, lerp(7, 5, (o - 0.4) / 0.6)]; }
        const [a, b] = this.px(gx, gy), s = C * 0.4, soft = fear && !g.eaten, blink = soft && this.fear < 1.8 && Math.sin(T * 18) > 0, col = soft ? (blink ? WHITE : tone(pal.slab, 0.45)) : pieceColour(g.i + 2), hop = Math.abs(Math.sin(T * 9 + g.i * 2)) * 3, [lx, ly] = DIRS[g.d];
        if (!g.eaten) { S.box(a, b, s + 4 + hop, s, s, s, col, { r: 5, q: soft ? Stage.turn(0, 0, Math.sin(T * 22 + g.i) * 0.12) : undefined }); for (const f of [-1, 0, 1]) S.box(a + f * s * 0.66, b + s * 0.5, 4 + (f ? hop : 3 - hop) * 0.5, s * 0.24, s * 0.5, 4, tone(col, 0.8), { r: 2 }); }
        for (const e of [-1, 1]) { const z = g.eaten ? 14 : 2 * s + 4 + hop; S.box(a + e * 6 + lx * 1.5, b - 3 + ly * 1.5, z, 4, 5, 2, WHITE, { r: 1.2 }); S.box(a + e * 6 + lx * 3.4, b - 2 + ly * 3.6, z + 1.8, 2.1, 2.6, 1.2, INK, { r: 0.6 }); }
      }
      if (!this.dead && !this.over) {
        const m = this.me, [mx, my] = this.at(m), [a, b] = this.px(mx, my), k = C * 0.42, ang = [0, Math.PI / 2, Math.PI, -Math.PI / 2][m.d], open = m.moving && this.ready <= 0 ? Math.abs(Math.sin(T * 13)) * 0.62 : 0.12, eye = m.d === 2 ? 1 : -1, c = pieceColour(0);
        for (const s of [-1, 1]) {
          const q = ang + s * open, lx = k, ly = (s * k) / 2, hx = a - Math.cos(ang) * k, hy = b - Math.sin(ang) * k, wx = (u, v) => hx + u * Math.cos(q) - v * Math.sin(q), wy = (u, v) => hy + u * Math.sin(q) + v * Math.cos(q), t = Stage.turn(0, 0, q);
          S.box(wx(lx, ly), wy(lx, ly), k + 3, k, k / 2, k, c, { r: 3.5, q: t });
          if (s === eye) { S.box(wx(k * 0.95, s * k * 0.55), wy(k * 0.95, s * k * 0.55), 2 * k + 3, 4, 4, 1.6, WHITE, { r: 1, q: t }); S.box(wx(k * 1.12, s * k * 0.55), wy(k * 1.12, s * k * 0.55), 2 * k + 4.6, 2, 2.4, 1, INK, { r: 0.5, q: t }); }
        }
      }
      this.bits.draw(S);
    }
  }

  /* ---------- Wobble: one button ---------- */
  class Wobble {
    static title = "Wobble"; static how = "Drop each block on the one below. Whatever hangs over falls off."; static keys = "Space, or tap.";
    W = 560; H = 620; corner = true; T = 40;
    constructor(demo) { this.demo = demo; this.score = 0; this.stack = [{ x: 0, y: 0, w: 170, d: 170, c: 0 }]; this.bits = new Bits(); this.cut = []; this.up = 0; this.run = 0; this.nextBlock(); }
    get info() { return this.run > 1 ? `${this.run} perfect` : "Steady"; }
    nextBlock() { const b = this.stack.at(-1), n = this.stack.length; this.live = { x: b.x, y: b.y, w: b.w, d: b.d, c: n % 6, side: n % 2, t: -Math.PI / 2, v: Math.min(1.35 + n * 0.045, 3) }; this.aim = (Math.random() - 0.5) * 26; this.move(0); }
    move(dt) { const l = this.live, b = this.stack.at(-1); l.t += dt * l.v; const o = Math.sin(l.t) * 210; if (l.side) l.x = b.x + o; else l.y = b.y + o; l.off = o; }
    press(k) {
      if ((k !== "fire" && k !== "down") || this.over) return;
      const l = this.live, b = this.stack.at(-1), key = l.side ? "x" : "y", size = l.side ? "w" : "d", z = this.stack.length * this.T; let off = l[key] - b[key]; const near = Math.abs(off) < 7;
      if (near) { off = 0; l[key] = b[key]; this.run++; if (this.run > 2) l[size] = Math.min(170, l[size] + 8); this.ring = 1; } else this.run = 0;
      const keep = near ? l[size] : l[size] - Math.abs(off);
      if (keep <= 0) { this.cut.push({ ...l, z, vz: 0, r: 0, key }); this.over = true; this.live = null; return; }
      if (!near) { const gone = l[size] - keep, side = Math.sign(off), mid = b[key] + off / 2; this.cut.push({ ...l, [size]: gone, [key]: mid + side * (keep / 2 + gone / 2), z, vz: 60, r: 0, key, side2: side }); l[key] = mid; l[size] = keep; }
      this.stack.push({ x: l.x, y: l.y, w: l.w, d: l.d, c: l.c, flash: near ? 0.8 : 0.25 }); this.score = this.stack.length - 1; this.nextBlock();
    }
    step(dt) {
      this.up += (Math.max(0, this.stack.length - 5) * this.T - this.up) * (1 - Math.exp(-dt * 5)); this.bits.step(dt); this.ring = Math.max(0, (this.ring || 0) - dt * 2);
      for (const c of this.cut) { c.vz -= dt * 1100; c.z += c.vz * dt; c.r += dt * 3; } this.cut = this.cut.filter((c) => c.z > this.up - 500);
      for (const b of this.stack) b.flash = Math.max(0, (b.flash || 0) - dt * 3);
      if (this.over) return;
      this.move(dt); if (this.demo && this.live.t > 0.4 && Math.abs(this.live.off - this.aim) < 6) this.press("fire");
      if (this.demo && this.stack.length > 16) this.over = true;
    }
    render(S) {
      const { T } = this, pal = Blockhead.pal, box = (b, z, o) => S.box(b.x, b.y, z, b.w / 2, b.d / 2, T / 2 - 0.4, pieceColour(b.c), { r: 5, ...o });
      S.box(0, 0, -30 - T / 2, 330, 330, 30, tone(pal.screen, 1.7), { r: 8 });
      this.stack.forEach((b, i) => { if (i * T > this.up - 420) box(b, i * T, { flash: b.flash }); });
      if (this.live) box(this.live, this.stack.length * T);
      for (const c of this.cut) box(c, c.z, { q: c.key === "x" ? Stage.turn(0, c.r * (c.side2 || 1), 0) : Stage.turn(-c.r * (c.side2 || 1), 0, 0) });
      if (this.ring) { const b = this.stack.at(-1), k = 1 + (1 - this.ring) * 0.5, z = (this.stack.length - 1.45) * T; for (const [x, y, w, d] of [[0, 1, 1, 0], [0, -1, 1, 0], [1, 0, 0, 1], [-1, 0, 0, 1]]) S.box(b.x + x * b.w * 0.5 * k, b.y + y * b.d * 0.5 * k, z, w ? b.w * 0.5 * k : 3 * this.ring, d ? b.d * 0.5 * k : 3 * this.ring, 3 * this.ring, WHITE, { r: 1 }); }
    }
  }

  const GAMES = { stack: Stack, munch: Munch, wobble: Wobble };
  const KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", " ": "fire", a: "left", d: "right", w: "up", s: "down" };
  const best = { get(k) { try { return +localStorage.getItem(`blockhead-${k}`) || 0; } catch { return 0; } }, set(k, v) { try { localStorage.setItem(`blockhead-${k}`, v); } catch { /* private window */ } } };

  function arcade(el) {
    const names = (el.dataset.arcade || "stack,munch,wobble").split(",").map((s) => s.trim()).filter((s) => GAMES[s]);
    el.classList.add("arcade");
    el.innerHTML = `<div class="picker" role="group" aria-label="Game">${names.map((n, i) => `<button type="button" class="btn" data-game="${n}" data-piece="${[1, 2, 4][i] || 3}" aria-pressed="false">${GAMES[n].title}</button>`).join("")}</div>
<div class="screen"><canvas tabindex="0" role="application"></canvas><div class="card"><h3></h3><p class="how"></p><button type="button" class="btn" data-flat data-piece="1" data-start>Play</button><p class="keys"></p></div></div>
<dl class="scores"><div><dt>Score</dt><dd data-score>0</dd></div><div><dt>Best</dt><dd data-best>0</dd></div><div><dt>Now</dt><dd data-info></dd></div><div><button type="button" class="btn" data-pause disabled>Pause</button></div></dl>
<div class="pad" aria-label="Controls">${[["left", "Left", "M15 5 7 12l8 7z"], ["up", "Up", "M5 15l7-8 7 8z"], ["down", "Down", "M5 9l7 8 7-8z"], ["right", "Right", "M9 5l8 7-8 7z"], ["fire", "Drop", "M5 5h14v14H5z"]].map(([k, n, d]) => `<button type="button" class="btn" data-key="${k}" >${n}</button>`).join("")}</div>`;
    const q = (s) => el.querySelector(s), canvas = q("canvas"), card = q(".card"), S = new Stage(canvas), held = {};
    if (!S.ok) { card.innerHTML = "<p>The games need WebGL 2, which this browser doesn't have.</p>"; return; }
    let name = names[0], game, playing = false, paused = false, on = false, last = 0, wait = 0, w = 0, h = 0;
    const show = () => { q("[data-score]").textContent = game.score; q("[data-best]").textContent = best.get(name); q("[data-info]").textContent = playing ? (paused ? "Paused" : game.info) : "Demo"; };
    const pick = (n) => { name = n; playing = paused = false; game = new GAMES[n](true); el.dataset.now = n; el.querySelectorAll("[data-game]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.game === n)); const G = GAMES[n]; q("h3").textContent = G.title; q(".how").textContent = G.how; q(".keys").textContent = G.keys; q("[data-start]").textContent = "Play"; canvas.setAttribute("aria-label", `${G.title}. ${G.keys}`); card.hidden = false; q("[data-pause]").disabled = true; q("[data-pause]").textContent = "Pause"; show(); };
    const start = () => { game = new GAMES[name](false); playing = true; paused = false; card.hidden = true; for (const k in held) delete held[k]; q("[data-pause]").disabled = false; q("[data-pause]").textContent = "Pause"; canvas.focus({ preventScroll: true }); show(); };
    const pause = (v = !paused) => { if (!playing) return; paused = v; q("[data-pause]").textContent = v ? "Carry on" : "Pause"; if (!v) canvas.focus({ preventScroll: true }); show(); };
    const end = () => { playing = false; const top = game.score > best.get(name); if (top) best.set(name, game.score); q("h3").textContent = top ? "New best!" : "Game over"; q(".how").textContent = `You scored ${game.score}.${top ? "" : ` Your best is ${best.get(name)}.`}`; q("[data-start]").textContent = "Again"; card.hidden = false; q("[data-pause]").disabled = true; wait = 6; show(); };
    q(".picker").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.game); });
    q("[data-start]").addEventListener("click", start);
    q("[data-pause]").addEventListener("click", () => pause());
    const press = (k) => { if (playing && !paused && !game.over) { held[k] = 0.0001; game.press(k); } };
    canvas.addEventListener("keydown", (e) => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (e.key === "p" || e.key === "Escape") return pause(); if (!k || !playing) return; e.preventDefault(); if (!e.repeat) press(k); });
    canvas.addEventListener("keyup", (e) => { delete held[KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]]; });
    canvas.addEventListener("blur", () => { for (const k in held) delete held[k]; });
    el.querySelectorAll("[data-key]").forEach((b) => { b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(b.dataset.key); }); for (const n of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(n, () => { delete held[b.dataset.key]; }); b.addEventListener("click", (e) => { if (!e.detail) { press(b.dataset.key); delete held[b.dataset.key]; } }); });
    let from = null; // swipe on the screen itself, or tap for Wobble
    canvas.addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; if (name === "wobble") press("fire"); });
    canvas.addEventListener("pointermove", (e) => { if (!from || name === "wobble") return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; from = [e.clientX, e.clientY]; const k = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"; if (name === "stack" && k === "up") return; press(k); delete held[k]; });
    canvas.addEventListener("pointerup", (e) => { if (from && name === "stack" && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) { press("up"); delete held.up; } from = null; });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (!on) pause(true); }, { threshold: 0.15 }).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); });
    const loop = (ts) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.04, (ts - last) / 1000); last = ts;
      if (!on || !game) return;
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (cw !== w || ch !== h) { w = cw; h = ch; S.resize(w, h, 1, 2.4e6); }
      if (!w) return;
      for (const k in held) held[k] += dt;
      if (!paused && !(STILL && !playing)) game.step(dt, held);
      if (playing && game.over && (game.endWait = (game.endWait || 0) + dt) > 0.9) end();
      if (!playing && game.over && (wait -= dt) < 0) { game = new GAMES[name](true); wait = 1.5; }
      if (playing) show();
      const s = Math.min(w / game.W, h / game.H), pal = Blockhead.pal; S.clear(); game.render(S);
      const matrix = game.corner ? Stage.corner({ W: w, H: h, s, my: h * 0.56, up: game.up }) : Stage.view({ W: w, H: h, D: 1700, s, tx: (w - game.W * s) / 2, ty: (h - game.H * s) / 2, oy: -0.3 });
      S.render({ matrix, bounds: game.corner ? [-480, -480, 960, 960] : [-80, -80, game.W + 160, game.H + 160], unit: game.corner ? 60 : 30, face: Blockhead.FACES.indexOf(Blockhead.theme.face), bounce: pal.screen, back: pal.screen, low: -60, view: game.corner ? [0.45, 0.45, 0.77] : undefined });
    };
    pick(name);
    requestAnimationFrame(loop);
    Blockhead.start(el);
  }
  Kit.part("[data-arcade]", arcade);
})();

/* ---------- the kit's parts ---------- */
const flatOnes = ".panel, dialog, [data-flat], .k-card, .k-folded";
Kit.part(".k-card", (e) => e.classList.add("panel"));
Kit.part(".k-folded", (e) => { if (!e.parentElement.closest(".panel, .k-card")) e.classList.add("panel"); });
Kit.part(".k-button", (e) => { e.classList.add("btn"); if (!e.dataset.piece && !e.matches(".k-second")) e.dataset.piece = 1; });
Kit.part(".k-home", (e) => { e.classList.add("btn"); e.dataset.piece ||= 2; });
Kit.part(".k-menu :is(a, button)", (e) => { e.classList.add("btn"); e.dataset.piece ||= 1 + ([...e.parentElement.children].indexOf(e) % 6); });
Kit.part(".k-check", (e) => e.classList.add("check")); Kit.part(".k-switch", (e) => e.classList.add("check", "switch"));
Kit.part(".k-choice > div", (e) => e.classList.add("seg"));
Kit.part(".k-slider input", (e) => { const f = () => e.style.setProperty("--level", (e.value - (e.min || 0)) / ((e.max || 100) - (e.min || 0))); e.addEventListener("input", f); f(); });
// Loose headings are built from blocks. Inside a card, or with data-plain, they are plain bold type.
const ARRIVE = ["drop", "slide", "rain", "flip", "pop", "spin"]; let nth = 0;
Kit.part("h1.k-title, h2.k-title, [data-build]", (e) => {
  if (e.closest(flatOnes) && !e.hasAttribute("data-build") || e.hasAttribute("data-plain")) return;
  e.setAttribute("data-blocks", ""); if (e.tagName === "H1") e.setAttribute("data-fit", ""); e.dataset.move ||= ARRIVE[nth++ % 6];
});
// Nothing is printed straight on the floor. Loose reading, fields and plain headings get a slab of their own.
Kit.part("main :is(p, ul, ol, dl, table, blockquote, .k-lead, .k-text, .k-field, .k-choice, .k-slider, .k-check, .k-switch, h1[data-plain], h2[data-plain], h3)", (e) => {
  if (!e.closest(flatOnes + ", .btn, a, button, nav, [data-build], [data-arcade], [data-loose]")) e.classList.add("panel", "plate");
});
// <nav class="k-nav" aria-label="Main"> with links. The first may be data-brand.
Kit.part(".k-nav", (n) => {
  const links = [...n.querySelectorAll("a")], brand = links.find((a) => a.hasAttribute("data-brand")), ul = document.createElement("ul");
  if (brand) { brand.classList.add("brand", "brick"); brand.dataset.piece ||= 1; }
  links.filter((a) => a !== brand).forEach((a) => { const li = document.createElement("li"); li.append(a); ul.append(li); });
  n.dataset.flat = ""; n.replaceChildren(...(brand ? [brand] : []), ul); n.classList.add("nav");
});
// <div class="k-cube"> with four articles inside turns when it's dragged, or with the arrow keys.
Kit.part(".k-cube", (box) => {
  const faces = [...box.children].slice(0, 4), n = faces.length, wrap = Object.assign(document.createElement("div"), { className: "solid-wrap" }), solid = Object.assign(document.createElement("div"), { className: "solid" });
  let k = 0, from = null, drag = 0;
  faces.forEach((f, i) => { f.style.setProperty("--n", i); f.dataset.piece ||= 1 + i; solid.append(f); }); wrap.append(solid); box.replaceChildren(wrap);
  box.tabIndex = 0; box.setAttribute("role", "group"); box.style.touchAction = "pan-y"; box.style.cursor = "grab";
  const show = () => { const now = ((k % 4) + 4) % 4; faces.forEach((f, i) => { f.inert = i !== now; f.setAttribute("aria-hidden", i !== now); }); solid.style.setProperty("--k", k); box.dispatchEvent(new CustomEvent("turn", { detail: now })); };
  const step = (d) => { k += d; if (n < 4) k = Math.max(0, Math.min(n - 1, k)); show(); };
  box.addEventListener("pointerdown", (e) => { if (e.target.closest("a, button, input")) return; from = e.clientX; drag = 0; box.setPointerCapture(e.pointerId); solid.style.transition = "none"; });
  box.addEventListener("pointermove", (e) => { if (from === null) return; drag = (e.clientX - from) / solid.clientWidth; solid.style.setProperty("--k", k - drag); });
  const end = () => { if (from === null) return; from = null; solid.style.transition = ""; step(Math.abs(drag) > 0.16 ? -Math.sign(drag) : 0); };
  box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
  box.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); step(d); } });
  box.turn = step; show();
});
// A page can have its own colours: data-palette or data-night on the thing put inside main.
const own = { palette: Blockhead.theme.palette, night: Blockhead.theme.night }, mix = Blockhead.set;
const mood = () => { const e = [...document.querySelectorAll("main[data-palette], main[data-night], main > :is([data-palette], [data-night])")].find((x) => x.getClientRects().length), want = { palette: e?.dataset.palette || own.palette, night: e?.dataset.night ? e.dataset.night === "true" : own.night };
  if (want.palette !== Blockhead.theme.palette || want.night !== Blockhead.theme.night) mix(want); };
Blockhead.set = (next = {}) => { for (const k in own) if (k in next) own[k] = next[k]; mix(next); mood(); };
Kit.after(() => { Blockhead.start(); mood(); });
for (const n of ["hashchange", "popstate"]) addEventListener(n, () => requestAnimationFrame(mood));
// Your own colours: Blocks.palette("Harbour", "#floor", ["#six", ...]) then data-palette="Harbour".
Blockhead.palette = (name, floor, six) => {
  const lch = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), n = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * n, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * n;
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * n, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; };
  Paint.PALETTES[name] = [lch(floor), Array.from({ length: 6 }, (_, i) => lch(six[i % six.length]))];
  if (!Blockhead.palettes.includes(name)) Blockhead.palettes.push(name);
};
Blockhead.colours = (name) => { const v = Paint.mix({ ...Blockhead.theme, palette: name }).vars; return ["--floor", "--c1", "--c2", "--c3", "--c4", "--c5", "--c6"].map((k) => v[k]); };
// Your own scene or game out of the same blocks, with the same light. See "Your own scene" in KIT.md.
Blockhead.scene = (box, { width = 600, height = 480, corner = false, back = null, lift = 0.56, draw }) => {
  if (!box.style.aspectRatio && box.clientHeight < 40) box.style.aspectRatio = width + "/" + height;
  const canvas = document.createElement("canvas"); canvas.style.cssText = "display:block;width:100%;height:100%;position:absolute;inset:0;touch-action:pan-y"; if (getComputedStyle(box).position === "static") box.style.position = "relative"; box.append(canvas);
  const S = new Stage(canvas, back === null ? { alpha: true } : undefined); let w = 0, h = 0, k = 1, on = true, last = 0, t = 0;
  if (S.ok === false) return { canvas, ok: false, point: () => [0, 0] };
  const colour = (c) => (c === "slab" ? Blockhead.pal.slab : c === "floor" ? Blockhead.pal.floor : c === "dark" ? Blockhead.pal.screen : Blockhead.pal.pieces[(c - 1 + 600) % 6]);
  // x, y and z are the middle of the block; w, h and d are its full size
  const put = (x, y, z, w, h, d, c = 1, o = {}) => S.box(x, y, z, w / 2, h / 2, d / 2, colour(c), { r: o.round ?? Math.min(w, h, d) * 0.12, flash: o.flash || 0, ...(o.turn ? { q: Stage.turn(...o.turn) } : {}), ...(o.plain ? {} : { face: 1 }) });
  new IntersectionObserver(([e]) => { on = e.isIntersecting; }).observe(canvas);
  const loop = (now) => {
    if (!canvas.isConnected) return; requestAnimationFrame(loop);
    const dt = Math.min(0.04, (now - last) / 1000); last = now; if (!on || document.hidden || !canvas.clientWidth) return;
    if (canvas.clientWidth !== w || canvas.clientHeight !== h) { w = canvas.clientWidth; h = canvas.clientHeight; S.resize(w, h, 1, 2.4e6); }
    k = Math.min(w / width, h / height); if (!Blockhead.still) t += dt; S.clear(); draw(put, t, dt);
    const m = Math.max(width, height);
    S.render({ matrix: corner ? Stage.corner({ W: w, H: h, s: k, my: h * lift }) : Stage.view({ W: w, H: h, D: 1700, s: k, tx: (w - width * k) / 2, ty: (h - height * k) / 2, oy: -0.3 }), bounds: corner ? [-m, -m, m * 2, m * 2] : [-80, -80, width + 160, height + 160], unit: corner ? 60 : 30, face: Blockhead.FACES.indexOf(Blockhead.theme.face), bounce: Blockhead.pal.floor, back: back === null ? null : colour(back), low: -60, view: corner ? [0.45, 0.45, 0.77] : undefined });
  };
  requestAnimationFrame(loop);
  return { canvas, ok: true, point(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - (w - width * k) / 2) / k, (e.clientY - r.top - (h - height * k) / 2) / k]; } };
};
if (window.news) window.news = (text, piece) => Blockhead.toast(String(text), piece);
window.Blocks = Blockhead;
})();
