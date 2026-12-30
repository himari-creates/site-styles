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
