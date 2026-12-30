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
