/* Finds every element that should be glass, measures it, and draws it.
   The canvas scrolls with the page (with some spare above and below) so glass and text never drift apart.
   The nav is fixed, so its glass is copied to a small canvas of its own. */
const Glass = (() => {
  const $ = (q) => document.querySelector(q);
  const canvas = $("#glass"), navCanvas = $("#nav-glass"), nav = $("#nav"), navPen = navCanvas.getContext("2d");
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
  const fogTex = texture();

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
    pen.font = `${size}px "Dela Gothic One"`;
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
  let shapes = [];
  const make = (type, el, extra) => ({ ...TYPES[type], type, el, hover: 0, glow: 0, seed: Math.random() * 6, ...extra });
  function collect() {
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
      shapes.push(make("tube", el, { range: "body", spectrum }), make("bead", el, { range: "thumb" }));
    }
    for (const el of document.querySelectorAll("[data-lens]")) shapes.push(make("lens", el, { follow: true, box: null, ...(el.dataset.lens === "nav" && { layer: 3, bevel: 11 }) }));
    shapes.unshift(make("nav", nav, {}));
    shapes.sort((a, b) => a.layer - b.layer);
  }

  const SELECTED = '[aria-selected="true"], [aria-current], label:has(input:checked)';
  // returns [left, top, width, height] in canvas space, or null
  function measure(s, origin, ease) {
    const r = s.el.getBoundingClientRect();
    if (!r.width || r.bottom - origin.top < -120 || r.top - origin.top > H + 120) { if (s.follow) s.box = null; return null; }
    let x = r.left - origin.left, y = r.top - origin.top, w = r.width, h = r.height;
    if (s.range) {
      const f = (s.el.value - s.el.min) / (s.el.max - s.el.min), mid = y + h / 2;
      return s.range === "body" ? [x, mid - (s.spectrum ? 10 : 7), w, s.spectrum ? 20 : 14, f] : [x + (w - 40) * f, mid - 20, 40, 40];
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
      gl.uniform1f(u("uSpectrum"), s.range === "body" ? (s.spectrum ? 1 : Math.max(0.001, (s.r[4] * (s.r[2] - 40) + 20) / s.r[2])) : 0);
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
