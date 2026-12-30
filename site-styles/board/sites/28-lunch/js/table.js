/* What's on the table: one block per section, then everything is switched on at the bottom. */
const say = (id, text) => { $(id).textContent = text; };
const count = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const kitchenOpen = Kitchen.ok;

/* ---------- the edges between sections ---------- */
function edges() {
  const EDGE = {
    lace: { m: "mochi", up: 1, lam: 7, wave: (x) => -Math.abs(Math.sin(x / 62 * Math.PI)) * 26, holes: true },
    milk: { m: "mochi", up: 1, lam: 9, wave: (x) => -Math.sin(x / 150) * 10 - Math.sin(x / 67 + 1) * 8 },
    butter: { m: "custard", up: 1, lam: 12, wave: (x) => -Math.sin(x / 190) * 16 - Math.sin(x / 83 + 2) * 9 },
    choc: { m: "custard", up: 1, lam: 12, shade: [0.55, 0.42, 0.4], wave: (x) => -Math.sin(x / 170 + 1) * 14 - Math.sin(x / 71) * 12 },
    cream: { m: "custard", up: 1, lam: 13, shade: [0.72, 0.8, 0.92], wave: (x) => -Math.abs(Math.sin(x / 118 * Math.PI)) * 30 - Math.abs(Math.sin(x / 74 * Math.PI + 1)) * 13 },
  };
  all("[data-edge]").forEach((sec) => {
    const e = EDGE[sec.dataset.edge], c = document.createElement("canvas"), want = getComputedStyle(sec).backgroundColor;
    c.className = "rim"; c.setAttribute("aria-hidden", "true");
    sec.prepend(c);
    let last = 0;
    const cut = () => {
      const w = sec.offsetWidth, H = 104, over = 60;
      if (!w || w === last) return;
      last = w;
      const tint = Kitchen.rgb(want).map((v) => Math.round((v / 1.05) * 255)); // the kitchen lights add 5%
      const d = Kitchen.dish(w, H + 90, [{ m: e.m, c: `rgb(${tint})`, lam: e.lam, shade: e.shade, opt: e.opt || [0], bump: 0, sh: [-3, 12, 0.24], p: (x) => {
        x.beginPath(); x.moveTo(-80, H + 200);
        for (let i = -80; i <= w + 80; i += 3) x.lineTo(i, over - 12 + e.wave(i));
        x.lineTo(w + 80, H + 200); x.fill();
        if (e.holes) { x.globalCompositeOperation = "destination-out"; for (let i = 31; i < w; i += 62) { x.beginPath(); x.arc(i, over - 18, 6.5, 0, TAU); x.fill(); x.beginPath(); x.arc(i - 31, over + 2, 4, 0, TAU); x.fill(); } x.globalCompositeOperation = "source-over"; }
      } }], { bleed: 40, dpr: Math.min(devicePixelRatio || 1, 2) });
      let dip = 0;
      for (let i = 0; i <= w; i += 6) dip = Math.max(dip, e.wave(i));
      const r = d.dpr, x = c.getContext("2d");
      c.width = w * r; c.height = H * r; c.style.height = H + "px"; c.style.top = -(over - 6 + dip) + "px"; // even the lowest dip clears the straight edge behind it
      x.drawImage(d, 40 * r, 40 * r, w * r, H * r, 0, 0, w * r, H * r);
      const px = d.getContext("2d").getImageData(40 * r, (40 + H + 6) * r, w * r, 1).data, sum = [0, 0, 0];
      for (let i = 0; i < px.length; i += 4) for (let q = 0; q < 3; q++) sum[q] += px[i + q];
      const [a, b, g] = sum.map((v) => Math.round(v / (px.length / 4))), melt = x.createLinearGradient(0, (H - 30) * r, 0, H * r);
      melt.addColorStop(0, "#000"); melt.addColorStop(1, "transparent");
      x.globalCompositeOperation = "destination-in"; x.fillStyle = melt; x.fillRect(0, 0, w * r, H * r);
      sec.style.background = `rgb(${a} ${b} ${g})`; // so the join can't be seen
    };
    new ResizeObserver(cut).observe(sec);
  });
  all(".milk + .cloth").forEach((sec) => { // and lace hanging down over the cloth
    const c = document.createElement("canvas"), over = sec.previousElementSibling;
    c.className = "rim"; c.setAttribute("aria-hidden", "true");
    sec.prepend(c);
    let last = 0;
    new ResizeObserver(() => {
      const w = sec.offsetWidth, H = 50;
      if (!w || w === last) return;
      last = w;
      const d = Kitchen.dish(w, H, [{ m: "mochi", c: "#fff6ee", lam: 7, opt: [0], bump: 0, sh: [4, 9, 0.26], p: (x) => {
        x.beginPath(); x.moveTo(-80, -80);
        for (let i = -80; i <= w + 80; i += 3) x.lineTo(i, 8 + Math.abs(Math.sin((i / 62) * Math.PI)) * 24);
        x.lineTo(w + 80, -80); x.fill();
        x.globalCompositeOperation = "destination-out"; for (let i = 31; i < w; i += 62) { x.beginPath(); x.arc(i, 15, 6.5, 0, TAU); x.fill(); } x.globalCompositeOperation = "source-over";
      } }], { bleed: 40, dpr: Math.min(devicePixelRatio || 1, 2) }), r = d.dpr, x = c.getContext("2d");
      c.width = w * r; c.height = H * r; c.style.height = H + "px"; c.style.top = "0";
      x.drawImage(d, 40 * r, 40 * r, w * r, H * r, 0, 0, w * r, H * r);
      x.globalCompositeOperation = "destination-over"; x.fillStyle = getComputedStyle(over).backgroundColor; x.globalAlpha = 1; x.fillRect(0, 0, w * r, 1);
    }).observe(sec);
  });
}

/* ---------- start ---------- */
function start() {
  const s = sheet($("#cast")), fork = $("#fork");
  let crew = [];
  s.changed = () => {
    const k = clamp(s.h / 190, 0.6, 1), list = [
      [Pantry.burger(128 * k), { fy: 0.29, fs: 53 * k }], [Pantry.slice(118 * k, 114 * k, 0.4), { fy: 0.54, fs: 58 * k }],
      [Pantry.ball(74 * k, "#ffb3c4"), { fs: 48 * k }], [Pantry.cookie(106 * k, "necessary"), { fs: 44 * k }], [Pantry.meatball(80 * k), { fy: 0.6, fs: 44 * k }],
    ];
    let x = s.w - (innerWidth > 1100 ? 178 : 6);
    crew = [];
    list.forEach(([d, o]) => { x -= d.w; if (x < 4) return; const c = new Critter(d, { ...o, reach: 170 }); c.x = x; c.y = s.h - d.h - 26; if (d.w > 140) c.y += 2; crew.push(c); x -= 8 * k; });
  };
  s.changed();
  Stage.add(s.el, { draw(t, dt) {
    const b = s.at();
    s.clear();
    crew.forEach((c) => { c.update(t, dt, b.left + c.x + c.dish.w / 2, b.top + c.y + c.dish.h * c.fy); c.draw(s.ctx, c.x, c.y, t); });
  } });
  s.el.addEventListener("pointerdown", (e) => { const b = s.at(), c = crew.find((c) => Math.abs(b.left + c.x + c.dish.w / 2 - e.clientX) < c.dish.w / 2); if (c) prod(c, 1 + c.seed * 0.1); });
  let thanked = false;
  fork.addEventListener("click", () => {
    Mood.fork = !Mood.fork;
    root.dataset.fork = Mood.fork ? "on" : "off";
    fork.lastChild.textContent = Mood.fork ? "Put the fork down" : "Pick the fork up";
    if (!Mood.fork) { Mood.nerves = Math.min(Mood.nerves, 0.12); crew.concat($("h1").letters?.all || []).forEach((c, i) => setTimeout(() => { c.poke(0.7); c.show("love", 1.6); }, i * 45)); }
    else Mood.scare(0.35);
    Toast.say(Mood.fork ? "Oh. It's back." : thanked ? "Thanks again." : "Thank you. You can pat us now.", { done: Mood.fork ? 0.85 : 0.3 });
    thanked = true;
    verdict();
  });
}

/* ---------- four kinds of menu ---------- */
function menus() {
  const MENU = {
    hamburger(w) {
      const parts = [["top", "Home"], ["patty", "About"], ["base", "Contact"]].map(([k, label]) => { const [h, ink, l] = Pantry.layers[k]; return { d: Kitchen.dish(196, h * 0.86, l, { bleed: 16 }), ink, label }; });
      const who = new Critter(parts[0].d, { fy: 0.58, fs: 66 });
      return (c, o, t, dt, at) => {
        const x = w / 2 - 98, ys = [mix(92, 42, o), mix(152, 144, o), mix(184, 214, o)];
        [2, 1, 0].forEach((i) => {
          const p = parts[i];
          if (i) wobble(c, p.d, x + who.lean.x * 14 * (2 - i), ys[i], {});
          else { who.update(t, dt, at.x, at.y + ys[0] - 130); who.plain = o > 0.5; who.draw(c, x, ys[0], t); }
          label(c, p.label, w / 2, ys[i] + p.d.h * (i ? 0.5 : 0.64), p.ink, clamp(o * 2 - 1, 0, 1), i ? 18 : 22);
        });
      };
    },
    kebab(w) {
      const balls = [["#ffb0c4", "Edit"], ["#fffaf2", "Share"], ["#b7dd8a", "Delete"]].map(([c, label]) => ({ c: new Critter(Pantry.ball(82, c), { fs: 54 }), label }));
      const stick = Kitchen.dish(13, 300, [{ m: "bread", c: "#d9a866", lam: 5, p: shape.rr(6), sh: [4, 5, 0.26] }], { bleed: 12 });
      return (c, o, t, dt, at) => {
        const x = w / 2 - mix(0, 62, o);
        c.drawImage(stick, x - 6.5 - 12, 10, stick.width / stick.dpr, stick.height / stick.dpr);
        balls.forEach((b, i) => { const y = mix(58, 40, o) + i * mix(74, 90, o); b.c.update(t, dt, at.x, at.y + y - 130); b.c.draw(c, x - 41, y, t); label(c, b.label, x + 56, y + 41, Mood.ink, clamp(o * 2 - 1, 0, 1), 20, "left"); });
      };
    },
    meatballs(w) {
      const balls = ["Reply", "Mute", "Report"].map((l) => ({ c: new Critter(Pantry.meatball(84), { fy: 0.62, fs: 48 }), label: l }));
      return (c, o, t, dt, at) => balls.forEach((b, i) => {
        const x = w / 2 + (i - 1) * mix(78, 90, o), y = 142 - Math.sin(clamp(o, 0, 1.2) * Math.PI * 0.5) * (i === 1 ? 62 : 34);
        b.c.update(t, dt, at.x + (i - 1) * 80, at.y + y - 130); b.c.draw(c, x - 42, y, t);
        label(c, b.label, x, y + 112, Mood.ink, clamp(o * 2 - 1, 0, 1), 18);
      });
    },
    bento(w) {
      const box = Pantry.bento(228), lid = new Critter(Pantry.lid(236), { fy: 0.46, fs: 92, wob: 0.35 });
      return (c, o, t, dt, at) => {
        const x = w / 2 - 114, y = 52;
        c.drawImage(box, x - 24, y - 24, box.width / box.dpr, box.height / box.dpr);
        for (let i = 0; i < 9; i++) if (o > 0.5) face(c, x + 48.4 + (i % 3) * 65.6, y + 48.4 + Math.floor(i / 3) * 65.6 + (i % 8 ? 0 : -1), 27, { t: t + i, sweat: false, mood: Mood.name });
        lid.update(t, dt, at.x, at.y);
        c.save(); c.translate(w / 2 + o * 7, y + 232 - o * 226); c.rotate(o * 0.05); c.scale(1, 1 - o * 0.46); lid.draw(c, -118, -236, t); c.restore(); // leans back on its hinge
      };
    },
  };
  function label(c, text, x, y, ink, a, size, align = "center") {
    if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.fillStyle = ink; c.font = `900 ${size}px ${READ}`; c.textAlign = align; c.textBaseline = "middle"; c.fillText(text, x, y); c.restore();
  }
  const mats = { hamburger: "#ffd3dd", kebab: "#cdeccf", meatballs: "#ffe6a6", bento: "#cfe6f8" };
  all(".plate").forEach((el) => {
    const kind = el.dataset.menu, s = sheet($("canvas", el)), open = new Spring(0, 130, 10);
    let paint, mat, kick = 0;
    s.changed = () => { mat = Pantry.doily(Math.min(320, s.w - 24), mats[kind]); paint = MENU[kind](s.w); };
    s.changed();
    Stage.add(s.el, { draw(t, dt) {
      const b = s.at(), head = s.h - 340; // room above the plate for the bento lid
      open.step(dt); s.clear();
      s.ctx.save(); s.ctx.translate(0, head);
      s.ctx.drawImage(mat, s.w / 2 - mat.w / 2 - 12, 170 - mat.h / 2 - 12, mat.width / mat.dpr, mat.height / mat.dpr);
      paint(s.ctx, clamp(open.x, -0.08, 1.25), t, dt, { x: b.left + s.w / 2, y: b.top + head + 130 });
      s.ctx.restore();
    } });
    el.addEventListener("click", () => {
      const now = el.getAttribute("aria-expanded") !== "true";
      el.setAttribute("aria-expanded", now);
      open.to = now ? 1 : 0; kick++;
      Tab.menus.add(kind); Tab.changed(); Squeak.say(now ? 1 : 0.7, 0.16);
    });
  });
}

/* ---------- breadcrumbs ---------- */
function crumbs() {
  const s = sheet($("#table")), bits = [1, 2, 3].map((n) => Kitchen.dish(15 + n * 3, 13 + n * 3, Pantry.chunk(15 + n * 3, 13 + n * 3, n * 3), { bleed: 8 })), eaten = $("#eaten");
  const bird = { x: 0, y: 0, face: -1, hop: 0, from: [0, 0], to: [0, 0], peck: 0, wait: 0 };
  let list = [], had = 0, sprite, held = null;
  const drop = (x, y, spread = 9) => { list.push({ x: x + (Math.random() - 0.5) * spread, y: y + (Math.random() - 0.5) * spread, r: Math.random() * TAU, b: bits[(Math.random() * 3) | 0], z: STILL ? 1 : 0 }); if (list.length > 160) list.shift(); };
  const wide = () => s.w > 900;
  const lay = () => {
    sprite = Pantry.bird(wide() ? 150 : 116);
    list = [];
    const n = 17, x0 = wide() ? s.w * 0.88 : s.w * 0.86, x1 = wide() ? s.w * 0.52 : s.w * 0.12, y0 = wide() ? s.h * 0.36 : s.h * 0.66;
    for (let i = 0; i < n; i++) { const u = i / (n - 1); drop(mix(x0, x1, u), y0 + (wide() ? s.h * 0.4 : s.h * 0.2) * u + Math.sin(u * 7) * (wide() ? 70 : 34)); }
    bird.x = bird.to[0] = wide() ? s.w * 0.8 : s.w * 0.62; bird.y = bird.to[1] = wide() ? s.h * 0.62 : s.h * 0.86;
  };
  s.changed = lay; lay();
  const put = (e) => { const b = s.at(); return [e.clientX - b.left, e.clientY - b.top]; };
  s.el.addEventListener("pointerdown", (e) => { held = put(e); drop(...held); Tab.dropped++; Tab.changed(); });
  addEventListener("pointermove", (e) => { if (!held) return; const [x, y] = put(e); if (Math.hypot(x - held[0], y - held[1]) > 24) { held = [x, y]; drop(x, y); Tab.dropped++; Tab.changed(); } });
  ["pointerup", "pointercancel"].forEach((n) => addEventListener(n, () => { held = null; }));
  $("#scatter").addEventListener("click", () => {
    const x = wide() ? s.w * (0.55 + Math.random() * 0.36) : s.w * (0.2 + Math.random() * 0.6), y = wide() ? s.h * (0.3 + Math.random() * 0.45) : s.h * (0.68 + Math.random() * 0.2);
    for (let i = 0; i < 9; i++) { const a = Math.random() * TAU, r = Math.random() * 90; drop(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7); }
    Tab.dropped += 9; Tab.changed();
  });
  Stage.add(s.el, { draw(t, dt) {
    s.clear();
    const { ctx } = s, k = sprite.w / 120, foot = [54, 98]; // where her beak and feet are, before scaling
    list.forEach((c) => { c.z = Math.min(1, c.z + dt * 6); const z = c.z * (1.6 - c.z * 0.6); ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.scale(z, z); ctx.drawImage(c.b, -c.b.w / 2 - 8, -c.b.h / 2 - 8, c.b.width / c.b.dpr, c.b.height / c.b.dpr); ctx.restore(); });
    if (Mood.name !== "sleep") {
      if (bird.peck > 0) {
        bird.peck -= dt;
        if (bird.peck <= 0 && bird.meal) { list = list.filter((c) => c !== bird.meal); bird.meal = null; had++; Tab.stolen++; Tab.changed(); eaten.textContent = `She's had ${count(had, "crumb")}.`; Squeak.say(1.9, 0.06); }
      } else if (bird.hop > 0) {
        bird.hop = Math.max(0, bird.hop - dt * (list.length > 25 ? 5.5 : 3.6));
        const u = 1 - bird.hop;
        bird.x = mix(bird.from[0], bird.to[0], u); bird.y = mix(bird.from[1], bird.to[1], u);
        if (!bird.hop) { bird.wait = 0.05; }
      } else if ((bird.wait -= dt) <= 0) {
        const reach = 44 * k, near = list.reduce((m, c) => { const d = Math.hypot(c.x - bird.x, c.y - bird.y); return !m || d < m.d ? { c, d } : m; }, null);
        if (near) {
          const side = Math.sign(near.c.x - bird.x) || 1, edge = 72 * k, tx = clamp(near.c.x - side * reach, edge, s.w - edge), ty = clamp(near.c.y, 104 * k, s.h - 8), dx = tx - bird.x, dy = ty - bird.y, d = Math.hypot(dx, dy);
          bird.face = side;
          if (d < 9) { bird.meal = near.c; bird.peck = 0.2; }
          else { const step = Math.min(1, 74 / d); bird.from = [bird.x, bird.y]; bird.to = [bird.x + dx * step, bird.y + dy * step]; bird.hop = 1; if (d > 74) bird.face = Math.sign(dx) || 1; }
        } else {
          const b = s.at(), px = Mood.pointer.x - b.left; bird.face = Math.sign(px - bird.x) || 1; bird.wait = 0.4;
          if (Math.random() < 0.16) { bird.from = [bird.x, bird.y]; bird.to = [bird.x, bird.y]; bird.hop = 1; }
        }
      }
    }
    const up = Math.sin(clamp(bird.hop, 0, 1) * Math.PI) * 26 * k;
    ctx.fillStyle = "rgb(120 30 50 / .16)"; ctx.beginPath(); ctx.ellipse(bird.x, bird.y + 3, 38 * k * (1 - up / 90), 8 * k, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(bird.x, bird.y - up); ctx.scale(bird.face, 1); ctx.translate(-foot[0] * k - 8 * k, -foot[1] * k);
    drawBird(ctx, sprite, bird.peck > 0 ? 0.62 * Math.sin(clamp(bird.peck / 0.2, 0, 1) * Math.PI) : bird.hop ? 0.1 : Math.sin(t * 2) * 0.02, t);
    ctx.restore();
  } });
}

/* ---------- sliders: a native range underneath, something nicer on top ---------- */
function sliders() {
  all("[data-slider]").forEach((el) => {
    const input = $("input", el), c = document.createElement("canvas"), pat = el.dataset.slider === "pat";
    c.setAttribute("aria-hidden", "true"); el.prepend(c);
    const s = sheet(c), x = new Spring(input.value / 100, 170, 9);
    let track, cheese, thumb, ends = 0;
    s.changed = () => {
      const tw = pat ? 62 : clamp(s.h * 0.62, 84, 112), W = s.w - 20;
      const th = pat ? 24 : 34;
      thumb = new Critter(pat ? Kitchen.dish(62, 50, [{ m: "custard", c: "#ffe58a", lam: 12, p: shape.rr(15), sh: [5, 8, 0.32] }]) : Pantry.burger(tw), pat ? { fy: 0.52, fs: 38 } : { fy: 0.29, fs: tw * 0.42 });
      track = Kitchen.dish(W, th, [{ m: pat ? "toast" : "bread", c: "#eaa04a", lam: pat ? 4 : 11, opt: [0.55], p: shape.rr(th / 2), sh: [5, 9, 0.26] }], { bleed: 14 });
      cheese = Kitchen.dish(W, th + 26, [{ m: "custard", c: pat ? "#fff0ae" : COL.cheese, lam: 8, sh: [3, 5, 0.26], p: (x, w) => {
        x.beginPath(); x.moveTo(th / 2, 1); x.lineTo(w - 6, 1); x.lineTo(w - 6, th * 0.62);
        for (let i = w - 6; i > 8; i -= 3) x.lineTo(i, th * 0.66 + Math.max(0, Math.sin(i / 23) + Math.sin(i / 41 + 2) * 0.8 - 0.35) * (pat ? 6 : 15));
        x.quadraticCurveTo(0, th * 0.6, th / 2, 1); x.fill();
      } }], { bleed: 14 });
      ends = thumb.dish.w / 2 + 4;
    };
    s.changed();
    input.addEventListener("input", () => { x.to = input.value / 100; if (Math.random() < 0.3) Squeak.say(0.8 + input.value / 90, 0.05); });
    Stage.add(c, { draw(t, dt) {
      const b = s.at(), v = x.v;
      x.step(dt); s.clear();
      const W = s.w - 20, px = 10 + mix(ends, W - ends, clamp(x.x, -0.02, 1.02)), foot = s.h / 2 + thumb.dish.h / 2 + (pat ? -2 : 4), y = foot - (pat ? 26 : 32);
      s.ctx.drawImage(track, 10 - 14, y - 14, track.width / track.dpr, track.height / track.dpr);
      s.ctx.save(); s.ctx.beginPath(); s.ctx.rect(0, 0, px, s.h); s.ctx.clip(); s.ctx.drawImage(cheese, 10 - 14, y - 16, cheese.width / cheese.dpr, cheese.height / cheese.dpr); s.ctx.restore();
      thumb.lean.v -= v * dt * 26;
      thumb.update(t, dt, b.left + px, b.top + s.h / 2);
      thumb.draw(s.ctx, px - thumb.dish.w / 2, foot - thumb.dish.h, t);
    } });
  });
  const soft = $("#soft"), shy = $("#shy"), pick = (v, w) => w[Math.min(w.length - 1, Math.floor((v / 100.01) * w.length))];
  const onSoft = () => { Mood.soft = soft.value / 100; say("#soft-says", pick(soft.value, ["Day-old", "Firm", "About right", "Soft", "Barely holding together"])); };
  const onShy = () => { Mood.shy = shy.value / 100; say("#shy-says", pick(shy.value, ["Not at all", "A bit", "Quite", "Very", "Bright pink"])); };
  soft.addEventListener("input", onSoft); shy.addEventListener("input", onShy); onSoft(); onShy();

  const sw = $("#squeak"), s = sheet($("canvas", sw)), yolk = new Spring(0, 200, 9);
  const white = Kitchen.dish(136, 72, [{ m: "mochi", c: "#fffdf8", lam: 10, opt: [0], bump: 0, sh: [6, 11, 0.3], p: (x, w, h) => { x.beginPath(); for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU, r = 1 + Math.sin(a * 5 + 1) * 0.035 + Math.sin(a * 3) * 0.04; x.lineTo(w / 2 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.7 * (w / 2) * r, h / 2 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.7 * (h / 2) * r); } x.fill(); } }], { bleed: 18 });
  const egg = new Critter(Kitchen.dish(50, 46, [{ m: "custard", c: "#ffad1f", lam: 15, shade: [0.95, 0.6, 0.3], p: shape.oval, sh: [3, 5, 0.3] }], { bleed: 12 }), { fs: 34, reach: 120 });
  Stage.add(s.el, { draw(t, dt) { const b = s.at(); yolk.step(dt); s.clear(); s.ctx.drawImage(white, 11 - 18, 10 - 18, white.width / white.dpr, white.height / white.dpr); egg.lean.v -= yolk.v * dt * 20; egg.update(t, dt, b.left + 80, b.top + 46); egg.draw(s.ctx, 24 + yolk.x * 58, 22, t); } });
  sw.addEventListener("click", () => { Squeak.on = !Squeak.on; sw.setAttribute("aria-checked", Squeak.on); yolk.to = Squeak.on ? 1 : 0; Squeak.say(1.2); });
}

/* ---------- toast ---------- */
function toast() {
  const s = sheet($("#slice")), text = $("#message"), done = $("#done");
  let it, stale = true;
  const words = (v) => (v < 0.16 ? "Still bread" : v < 0.36 ? "Barely" : v < 0.58 ? "Golden" : v < 0.8 ? "Well done" : "Burnt");
  function bakeIt() {
    stale = false;
    const w = s.w * 0.82, h = w * 0.96, v = done.value / 100, msg = text.value.trim() || "...";
    const d = Pantry.slice(w, h, v, [{ raw: (c) => {
      let size = w * 0.125; const lines = [];
      do { c.font = `${size}px ${TYPE}`; lines.length = 0; let l = ""; msg.split(/\s+/).forEach((q) => { const n = l ? l + " " + q : q; if (l && c.measureText(n).width > w * 0.68) { lines.push(l); l = q; } else l = n; }); lines.push(l); size *= 0.93; } while ((lines.length > 3 || lines.some((l) => c.measureText(l).width > w * 0.7)) && size > 9);
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillStyle = v > 0.72 ? "#ffe2ae" : "#5b2a10"; c.globalAlpha = 0.92;
      lines.forEach((l, i) => c.fillText(l, w / 2, h * 0.7 + (i - (lines.length - 1) / 2) * size * 1.12));
    } }], { bleed: 34 });
    if (!it) it = new Critter(d, { fy: 0.35, fs: w * 0.34, reach: 300, wob: 0.8 });
    it.dish = d; it.fs = w * 0.34; it.ink = v > 0.72 ? "#1d0a04" : Mood.ink;
    say("#done-says", words(v));
  }
  s.changed = () => { stale = true; };
  [text, done].forEach((n) => n.addEventListener("input", () => { stale = true; }));
  done.addEventListener("input", () => { if (done.value > 85) it?.show("squeezed", 1); });
  Stage.add(s.el, { draw(t, dt) { if (stale) bakeIt(); const b = s.at(); s.clear(); it.update(t, dt, b.left + s.w / 2, b.top + s.h * 0.4); it.draw(s.ctx, (s.w - it.dish.w) / 2, (s.h - it.dish.h) / 2, t); } });
  $("#toast-form").addEventListener("submit", (e) => { e.preventDefault(); it?.poke(1.5); Tab.toasts++; Tab.changed(); Toast.say(text.value.trim(), { done: done.value / 100, hold: 5 }); });
}

/* ---------- cookies ---------- */
function cookies() {
  const LIST = [
    ["necessary", "Strictly necessary", "Holds the others together."], ["preferences", "Preferences", "Would like to be your favourite."],
    ["statistics", "Statistics", "Has fourteen raisins. Counted twice."], ["marketing", "Marketing", "Follows you around."],
    ["thirdparty", "Third party", "Nobody knows who brought this."], ["session", "Session", "Gone as soon as you leave."],
  ];
  const jar = $("#jar"), left = () => all(".cookie:not([disabled])").length;
  const plates = LIST.map(([kind, name, about]) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "cookie";
    b.innerHTML = `<canvas aria-hidden="true"></canvas><span><b>${name}</b>${about}</span>`;
    jar.append(b);
    const s = sheet($("canvas", b)), bites = [], bits = [], PAD = 56, W = () => s.w - PAD * 2; // the canvas hangs 40px outside its cell
    let it, drift = [new Spring(0, 60, 9), new Spring(0, 60, 9)];
    const bakeIt = () => { const d = Pantry.cookie(W(), kind, bites); if (it) it.dish = d; else it = new Critter(d, { fs: W() * 0.4, keen: kind === "marketing" ? 1.9 : 1, wob: 0.8, reach: 170 }); it.fs = W() * 0.4; };
    s.changed = bakeIt; bakeIt();
    const bite = (x, y) => {
      if (b.disabled) return;
      const w = W(), a = x === undefined ? [-0.7, 0.5, 2.4][bites.length] : Math.atan2(y - w / 2, x - w / 2);
      bites.push([w / 2 + Math.cos(a) * w * 0.44, w / 2 + Math.sin(a) * w * 0.44]);
      const col = kind === "thirdparty" ? "#93bd77" : kind === "session" ? "#8a5230" : "#dba05a";
      for (let i = 0; i < 12; i++) bits.push({ x: PAD + w / 2 + Math.cos(a) * w * 0.4, y: PAD + w / 2 + Math.sin(a) * w * 0.4, vx: Math.cos(a) * 60 + (Math.random() - 0.5) * 190, vy: -Math.random() * 190, r: 2 + Math.random() * 4, c: col, l: 1 });
      Tab.bites++; Mood.scare(0.2); Squeak.say(1.6 - bites.length * 0.2, 0.09);
      if (bites.length > 2) { b.disabled = true; it.gone = true; if (kind === "statistics") Toast.say("Statistics is down to zero.", { done: 0.6 }); else if (kind === "necessary") Toast.say("That one was necessary.", { done: 0.7 }); }
      else { bakeIt(); it.poke(1.3); it.show("squeezed", 2); }
      Tab.changed();
      say("#jar-says", b.disabled ? `${name} is gone. ${count(left(), "cookie")} left.` : `You bit ${name}.`);
      if (!left()) Toast.say("You accepted all of them.", { done: 0.9 });
    };
    b.addEventListener("click", (e) => { const r = s.at(); e.detail && e.clientX < r.right - 40 ? bite(e.clientX - r.left - PAD, e.clientY - r.top - PAD) : bite(); });
    Stage.add(s.el, { draw(t, dt) {
      const r = s.at(), p = Mood.pointer;
      s.clear();
      if (kind === "marketing" && p.on) { const dx = p.x - r.left - s.w / 2, dy = p.y - r.top - s.h / 2, d = Math.hypot(dx, dy) || 1, m = Math.min(24, d * 0.08); drift[0].to = (dx / d) * m; drift[1].to = (dy / d) * m; }
      drift.forEach((d) => d.step(dt));
      if (!it.gone) { it.update(t, dt, r.left + s.w / 2, r.top + s.h / 2); it.draw(s.ctx, PAD + drift[0].x, PAD + drift[1].x, t); }
      else { s.ctx.fillStyle = "#c98f4e"; [[62, 96, 5], [84, 110, 4], [104, 92, 6], [120, 112, 3], [92, 84, 3]].forEach(([x, y, q]) => { s.ctx.beginPath(); s.ctx.arc(40 + (x * (s.w - 80)) / 180, 40 + (y * (s.w - 80)) / 180, q, 0, TAU); s.ctx.fill(); }); }
      for (let i = bits.length - 1; i >= 0; i--) { const q = bits[i]; q.vy += 620 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.l -= dt * 1.3; if (q.l <= 0) { bits.splice(i, 1); continue; } s.ctx.globalAlpha = q.l; s.ctx.fillStyle = q.c; s.ctx.beginPath(); s.ctx.arc(q.x, q.y, q.r, 0, TAU); s.ctx.fill(); }
      s.ctx.globalAlpha = 1;
    } });
    return { b, bite, get it() { return it; } };
  });
  $("#accept").addEventListener("click", () => { let i = 0; const live = plates.filter((p) => !p.b.disabled), chew = () => { const p = live[i % live.length]; if (!live.some((q) => !q.b.disabled)) return; p.bite(); i++; setTimeout(chew, 85); }; if (live.length) chew(); });
  $("#reject").addEventListener("click", () => {
    const live = plates.filter((p) => !p.b.disabled);
    live.forEach((p, i) => setTimeout(() => { p.it.poke(1.2); p.it.show("love", 2.4); }, i * 80));
    Mood.nerves *= 0.4;
    Toast.say(live.length ? "They're so relieved." : "It's a bit late for that.", { done: live.length ? 0.35 : 0.8 });
  });
}

/* ---------- pie menu ---------- */
function pie() {
  const el = $("#pie-menu"), s = sheet($("canvas", el)), keys = Object.keys(FLAVOURS), n = keys.length;
  const slices = keys.map((key, i) => {
    const b = document.createElement("button"), a = ((i + 0.5) / n) * TAU - Math.PI / 2;
    b.type = "button"; b.setAttribute("role", "radio"); b.textContent = FLAVOURS[key][0];
    el.append(b);
    b.addEventListener("click", () => choose(i, true));
    b.addEventListener("pointerenter", () => { over = i; }); b.addEventListener("pointerleave", () => { over = -1; });
    return { key, b, out: new Spring(0, 200, 8), u: [Math.cos(a), Math.sin(a)] };
  });
  let over = -1, chosen = 0, hub, size = 0;
  s.changed = () => { size = s.w * 0.86; slices.forEach((p, i) => { p.d = Pantry.pie(size, i, n, FLAVOURS[p.key][3]); }); hub = new Critter(Pantry.cherry(size * 0.17), { fy: 0.54, fs: size * 0.115 }); };
  s.changed();
  function choose(i, focus) {
    chosen = (i + n) % n;
    slices.forEach((p, k) => { p.b.setAttribute("aria-checked", k === chosen); p.b.tabIndex = k === chosen ? 0 : -1; });
    if (focus === undefined) return;
    slices[chosen].b.focus({ preventScroll: true });
    const key = slices[chosen].key;
    if (key !== Look.flavour) {
      Look.flavour = key; root.dataset.flavour = key;
      weave(FLAVOURS[key][1]); relook(); hub.poke(1.3); Squeak.say(0.8 + chosen * 0.12, 0.15);
      $('meta[name="theme-color"]').content = FLAVOURS[key][1];
      Tab.flavours.add(key); Tab.changed();
      say("#flavour-says", `It's ${FLAVOURS[key][0].toLowerCase()} now.`);
    }
  }
  const hit = (e) => { const b = s.at(), x = e.clientX - b.left - b.width / 2, y = e.clientY - b.top - b.height / 2, r = Math.hypot(x, y); return r < size * 0.09 || r > size * 0.52 ? -1 : Math.floor((((Math.atan2(y, x) + Math.PI / 2 + TAU) % TAU) / TAU) * n); };
  s.el.addEventListener("pointermove", (e) => { over = hit(e); });
  s.el.addEventListener("pointerleave", () => { over = -1; });
  s.el.addEventListener("click", (e) => { const i = hit(e); if (i >= 0) choose(i, true); else prod(hub, 1.4); });
  el.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); choose(chosen + d, true); } });
  choose(0);
  Stage.add(s.el, { draw(t, dt) {
    const b = s.at(), c = s.w / 2;
    s.clear();
    slices.forEach((p, i) => {
      p.out.to = i === chosen ? size * 0.055 : i === over ? size * 0.028 : 0;
      p.out.step(dt);
      const x = p.u[0] * p.out.x, y = p.u[1] * p.out.x, r = size * 0.33 + p.out.x;
      s.ctx.drawImage(p.d, c - size / 2 - p.d.bleed + x, c - size / 2 - p.d.bleed + y, p.d.width / p.d.dpr, p.d.height / p.d.dpr);
      p.b.style.left = c + p.u[0] * r + "px"; p.b.style.top = c + p.u[1] * r + "px";
    });
    hub.update(t, dt, b.left + c, b.top + c);
    hub.draw(s.ctx, c - hub.dish.w / 2, c - hub.dish.h / 2, t);
  } });
}

/* ---------- texture: a real soft body, inflated and lit again on every frame ---------- */
function texture() {
  const FEEL = { jelly: [105, 1.3], custard: [70, 3.2], mochi: [20, 4.2], bread: [190, 9], plush: [120, 11], glaze: [420, 15] }; // how hard it pulls back, how fast it settles
  const s = sheet($("#blob")), chips = $("#chips"), N = 40, keys = Object.keys(TEXTURES), mask = document.createElement("canvas"), mc = mask.getContext("2d");
  let pts, S, dpr, side, grip = null, spin = 0, area0;
  s.changed = () => {
    dpr = Math.min(1.5, devicePixelRatio || 1); S = clamp(Math.min(s.w * 0.33, s.h * 0.29), 90, 165); side = Math.round(S * 3.5);
    mask.width = mask.height = side * dpr;
    pts = Array.from({ length: N }, (_, i) => { const a = (i / N) * TAU, e = 0.86, x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e * S * 1.08, y = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e * S * 0.9; return { rx: x, ry: y, x: s.w / 2 + x, y: s.h - 74 - S * 0.9 + y, vx: 0, vy: 0 }; });
    area0 = area();
  };
  const area = () => pts.reduce((a, p, i) => { const q = pts[(i + 1) % N]; return a + p.x * q.y - q.x * p.y; }, 0) / 2;
  const mid = () => { let x = 0, y = 0; pts.forEach((p) => { x += p.x; y += p.y; }); return [x / N, y / N]; };
  s.changed();
  const eyes = new Eyes();
  function step(dt) {
    const [k0, c0] = FEEL[Look.texture], k = k0 * (1.6 - 1.1 * Mood.soft), damp = c0 * (1.6 - 1.1 * Mood.soft), floor = s.h - 70, [cx, cy] = mid();
    let sn = 0, cs = 0;
    pts.forEach((p) => { const x = p.x - cx, y = p.y - cy; cs += p.rx * x + p.ry * y; sn += p.rx * y - p.ry * x; });
    spin = Math.atan2(sn, cs);
    const c = Math.cos(spin), n = Math.sin(spin), push = clamp((area0 - area()) / area0, -0.6, 0.6) * k * 0.9;
    pts.forEach((p, i) => {
      const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], gx = cx + p.rx * c - p.ry * n, gy = cy + p.rx * n + p.ry * c;
      p.vx += (gx - p.x) * k * dt + ((a.vx + b.vx) / 2 - p.vx) * 0.12; p.vy += (gy - p.y) * k * dt + ((a.vy + b.vy) / 2 - p.vy) * 0.12;
      p.vx += (b.y - a.y) * push * dt; p.vy -= (b.x - a.x) * push * dt;
      p.vy += 1000 * dt - Mood.scroll * 1.1 * dt * 60 * 0.1;
      p.vx -= p.vx * damp * dt * 0.5; p.vy -= p.vy * damp * dt * 0.5;
      if (grip) { const [w, ox, oy] = grip.w[i]; p.vx += ((grip.x + ox - p.x) * 420 - p.vx * 22) * w * dt; p.vy += ((grip.y + oy - p.y) * 420 - p.vy * 22) * w * dt; }
    });
    pts.forEach((p) => {
      p.x += clamp(p.vx, -2600, 2600) * dt; p.y += clamp(p.vy, -2600, 2600) * dt;
      if (p.y > floor) { p.y = floor; p.vy *= -0.1; p.vx *= 0.86; }
      p.vy += Math.max(0, 34 - p.y) * 260 * dt; p.y = Math.max(8, p.y);
      const over = Math.max(0, 34 - p.x) - Math.max(0, p.x - s.w + 34); p.vx += over * 260 * dt; p.x = clamp(p.x, 8, s.w - 8); // the sides and top are soft, so it never goes flat against them
    });
  }
  Stage.add(s.el, { draw(t, dt) {
    for (let i = 0; i < 4; i++) step(Math.min(dt, 0.02) / 4);
    const [cx, cy] = mid(), b = s.at(), { m, c } = Look.btn;
    let lo = 1e9, hi = -1e9, le = 1e9, ri = -1e9;
    pts.forEach((p) => { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); le = Math.min(le, p.x); ri = Math.max(ri, p.x); });
    const mx = (le + ri) / 2, my = (lo + hi) / 2; // the middle of the box it fills, so a long stretch still fits the mould
    mc.setTransform(1, 0, 0, 1, 0, 0); mc.clearRect(0, 0, mask.width, mask.height);
    mc.setTransform(dpr, 0, 0, dpr, (side / 2 - mx) * dpr, (side / 2 - my) * dpr);
    mc.fillStyle = "#fff"; mc.beginPath();
    pts.forEach((p, i) => { const q = pts[(i + 1) % N], x = (p.x + q.x) / 2, y = (p.y + q.y) / 2; i ? mc.quadraticCurveTo(p.x, p.y, x, y) : mc.moveTo((pts[N - 1].x + p.x) / 2, (pts[N - 1].y + p.y) / 2) || mc.quadraticCurveTo(p.x, p.y, x, y); });
    mc.fill();
    const r = Kitchen.bake(mask, { m, c, lam: S * 0.36, quick: true, opt: m === "plush" ? [15] : undefined }, dpr);
    s.clear();
    const { ctx } = s, wide = ri - le, lift = clamp((s.h - 70 - hi) / 160, 0, 1);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    const tint = m === "jelly" ? Kitchen.rgb(c).map((v) => Math.round(v * 200)).join(" ") : "22 60 96";
    g.addColorStop(0, `rgb(${tint} / ${0.42 - lift * 0.26})`); g.addColorStop(0.62, `rgb(${tint} / ${0.26 - lift * 0.18})`); g.addColorStop(1, `rgb(${tint} / 0)`);
    ctx.save(); ctx.translate((le + ri) / 2, s.h - 64); ctx.scale(wide * 0.6, 26); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fill(); ctx.restore();
    ctx.drawImage(Kitchen.canvas, 0, r.y, r.W, r.H, mx - side / 2, my - side / 2, side, side);
    eyes.at(b.left + cx, b.top + cy, dt);
    const flat = clamp((ri - le) / (hi - lo) / 1.2, 0.6, 1.7);
    ctx.save(); ctx.translate(cx, cy + S * 0.08); ctx.rotate(spin); ctx.scale(Math.sqrt(flat), 1 / Math.sqrt(flat));
    face(ctx, 0, 0, S * 0.86, { mood: grip ? (Mood.fork ? "squeezed" : "love") : Mood.name === "worried" && !Mood.pointer.on ? "calm" : Mood.name, look: eyes.look, blink: eyes.blink, t, ink: m === "glaze" ? "#1d0a04" : Mood.ink });
    ctx.restore();
  } });
  s.el.addEventListener("pointerdown", (e) => {
    const b = s.at(), x = e.clientX - b.left, y = e.clientY - b.top, [cx, cy] = mid();
    if (Math.hypot(x - cx, y - cy) > S * 1.7) return;
    e.preventDefault(); s.el.setPointerCapture(e.pointerId);
    const xs = pts.map((p) => p.x), top = y - Math.min(...pts.map((p) => p.y)) + 34, room = (v) => clamp(v, x - Math.min(...xs) + 34, s.w - 34 - (Math.max(...xs) - x));
    grip = { x, y, room, top, w: pts.map((p) => { const d = Math.hypot(p.x - x, p.y - y); return [Math.exp(-(d * d) / (2 * (S * 0.62) ** 2)), p.x - x, p.y - y]; }) };
    Tab.squeezed++; Tab.changed(); Squeak.say(0.7, 0.2); if (Mood.fork) Mood.scare(0.06);
  });
  s.el.addEventListener("touchmove", (e) => { if (grip) e.preventDefault(); }, { passive: false });
  s.el.addEventListener("pointermove", (e) => { if (grip) { const b = s.at(); grip.x = grip.room(e.clientX - b.left); grip.y = clamp(e.clientY - b.top, grip.top, s.h - 60); } });
  ["pointerup", "pointercancel"].forEach((n) => s.el.addEventListener(n, () => { if (grip) Squeak.say(1.1, 0.14); grip = null; }));

  keys.forEach((k, i) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.setAttribute("role", "radio"); b.innerHTML = `<span>${TEXTURES[k][0]}</span>`;
    chips.append(b);
    skin(b, (w, h) => [{ m: "custard", c: "#ffdf86", lam: 7, seed: 0.2 + i * 0.13, bump: 2.2, grain: 13, shade: [0.86, 0.62, 0.32], sh: [5, 8, 0.26], shc: "20 60 100", p: (x) => { x.beginPath(); for (let q = 0; q < 70; q++) { const a = (q / 70) * TAU, r = 1 + Math.sin(a * 3 + i) * 0.03 + Math.sin(a * 7 + i * 2) * 0.012; x.lineTo(w / 2 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.72 * (w / 2) * r, h / 2 + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.72 * (h / 2) * r); } x.fill(); } }], { bleed: 18 });
    b.addEventListener("click", () => use(i, true));
  });
  function use(i, live) {
    i = (i + keys.length) % keys.length;
    Look.texture = keys[i];
    all(".chip", chips).forEach((b, k) => { b.setAttribute("aria-checked", k === i); b.tabIndex = k === i ? 0 : -1; });
    say("#texture-says", TEXTURES[keys[i]][3] + (live ? " The buttons are made of it too now." : ""));
    if (!live) return;
    chips.children[i].focus({ preventScroll: true });
    pts.forEach((p) => { p.vy -= 260; }); relook(); Squeak.say(0.8 + i * 0.1);
  }
  chips.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); use(keys.indexOf(Look.texture) + d, true); } });
  use(0);
}

/* ---------- questions ---------- */
function stack() {
  const jug = sheet($("#guest"));
  let pud, mat;
  jug.changed = () => { const w = Math.min(290, jug.w * 0.62); pud = new Critter(Pantry.pudding(w), { fy: 0.62, fs: w * 0.52, reach: 300, wob: 1.25 }); mat = Pantry.doily(Math.min(400, jug.w - 24), "#ffc6d3"); };
  jug.changed();
  Stage.add(jug.el, { draw(t, dt) {
    const b = jug.at(), x = (jug.w - pud.dish.w) / 2, y = 96;
    jug.clear();
    jug.ctx.save(); jug.ctx.translate(jug.w / 2, y + pud.dish.h - 16); jug.ctx.scale(1, 0.36); jug.ctx.drawImage(mat, -mat.w / 2 - 12, -mat.h / 2 - 12, mat.width / mat.dpr, mat.height / mat.dpr); jug.ctx.restore();
    pud.update(t, dt, b.left + jug.w / 2, b.top + y + pud.dish.h * 0.6); pud.draw(jug.ctx, x, y, t);
  } });
  jug.el.addEventListener("pointerdown", () => prod(pud, 0.6, 1.5));
  all("summary").forEach((el, i) => skin(el, () => [{ m: "bread", c: "#d98a3c", lam: 14, seed: 0.1 + i * 0.21, p: shape.rr(42), sh: [6, 11, 0.32] }], { bleed: 24 }));
  all("details").forEach((d) => d.addEventListener("toggle", () => { if (d.open) Squeak.say(0.9, 0.1); }));
  const s = sheet($("#butter")), pat = new Critter(Kitchen.dish(96, 62, [{ m: "custard", c: "#ffe27a", lam: 14, p: shape.rr(17), sh: [5, 8, 0.32] }]), { fs: 54, fy: 0.5 });
  const syrup = Kitchen.dish(230, 78, [{ m: "glaze", c: "#a3480f", lam: 8, shade: [0.6, 0.45, 0.35], opt: [1], sh: [3, 5, 0.3], p: (x, w, h) => { x.beginPath(); x.moveTo(20, 8); x.bezierCurveTo(60, -4, 170, -4, 212, 8); x.bezierCurveTo(238, 18, 226, 34, 206, 32); x.bezierCurveTo(196, 34, 198, 74, 186, 74); x.bezierCurveTo(174, 74, 178, 36, 164, 36); x.lineTo(82, 36); x.bezierCurveTo(70, 38, 74, 56, 62, 56); x.bezierCurveTo(50, 56, 54, 34, 40, 34); x.bezierCurveTo(4, 36, -4, 18, 20, 8); x.fill(); } }], { bleed: 14 });
  Stage.add(s.el, { draw(t, dt) { const b = s.at(); s.clear(); s.ctx.drawImage(syrup, 15 - 14, 62 - 14 + 6, syrup.width / syrup.dpr, syrup.height / syrup.dpr); pat.update(t, dt, b.left + 130, b.top + 50); pat.draw(s.ctx, 82, 22, t); } });
}

/* ---------- the bill, and bed ---------- */
let verdict = () => {};
function bill() {
  const s = sheet($("#bed")), nap = $("#nap"), cover = new Spring(0, 60, 11);
  let crew = [], quilt;
  Tab.changed = () => {
    const rows = [["Menus opened", Tab.menus.size], ["Crumbs dropped", Tab.dropped], ["Crumbs the bird ate", Tab.stolen], ["Toast made", Tab.toasts], ["Bites of cookie", Tab.bites], ["Flavours tried", Tab.flavours.size], ["Squeezes", Tab.squeezed], ["Pokes", Tab.pokes]];
    $("#items").innerHTML = rows.map(([k, n]) => `<div><dt>${k}</dt><dd>${n}</dd></div>`).join("");
    verdict();
  };
  verdict = () => {
    const eaten = all(".cookie[disabled]").length;
    say("#verdict span", Mood.nap ? "They're all asleep. Your pointer is the night light, so go gently." : eaten > 5 ? "You ate every cookie. We're not angry. We're just going to sit over here." : Tab.bites ? `You took ${count(Tab.bites, "bite")} out of us. It's fine. It grows back when you reload.` : Mood.fork ? "You kept hold of the fork the whole time and didn't eat anyone. That took restraint." : "You put the fork down and nobody got eaten. That's the best lunch we've had.");
  };
  s.changed = () => {
    const room = s.w - (s.w > 900 ? 215 : 0), k = clamp((room - 42) / 1110, 0.62, 1.1), list = [
      [Pantry.slice(172 * k, 166 * k, 0.36), 0.42, 80 * k], [Pantry.pudding(188 * k), 0.6, 88 * k], [Pantry.burger(206 * k), 0.29, 84 * k], [Pantry.ball(124 * k, "#ffb3c4"), 0.46, 76 * k], [Pantry.cookie(166 * k, "necessary"), 0.5, 68 * k], [Pantry.meatball(130 * k), 0.58, 70 * k], [Pantry.ball(116 * k, "#c5e59b"), 0.46, 72 * k],
    ];
    const gap = 6, total = (n) => list.slice(0, n).reduce((a, [d]) => a + d.w + gap, 0);
    let n = list.length; while (n > 2 && total(n) > room - 10) n--;
    let x = (room - total(n)) / 2; // the toaster has the corner
    crew = list.slice(0, n).map(([d, fy, fs]) => { const c = new Critter(d, { fy, fs, reach: 220 }); c.x = x; c.y = s.h - d.h - 64 - 58 * k; x += d.w + gap; return c; });
    const H = 260;
    quilt = Kitchen.dish(s.w + 60, H, [{ m: "plush", c: "#ff9db4", paint: true, lam: 16, opt: [8], sh: [-2, 14, 0.3], p: (c, w, h) => {
      const top = (x) => 22 + Math.sin(x / 120) * 9 + Math.sin(x / 47) * 3, col = ["#ff9db4", "#fff3ea"];
      c.save(); c.beginPath(); c.moveTo(0, h + 40); for (let i = 0; i <= w; i += 6) c.lineTo(i, top(i)); c.lineTo(w, h + 40); c.clip();
      for (let j = 0; j * 58 < h + 60; j++) for (let i = 0; i * 58 < w; i++) { c.fillStyle = col[(i + j) & 1]; c.fillRect(i * 58, j * 58 - 20, 59, 59); }
      c.restore();
    } }], { bleed: 24, dpr: Math.min(1.5, devicePixelRatio || 1) });
  };
  s.changed();
  Stage.add(s.el, { draw(t, dt) {
    const b = s.at();
    s.clear();
    crew.forEach((c, i) => {
      c.update(t, dt, b.left + c.x + c.dish.w / 2, b.top + c.y + c.dish.h * c.fy);
      const breath = Mood.nap && !STILL ? Math.sin(t * 1.5 + i) * 0.018 : 0;
      c.pose.squash += breath; c.draw(s.ctx, c.x, c.y, t);
      if (Mood.nap && !STILL) { const u = (t * 0.28 + i * 0.31) % 1; s.ctx.save(); s.ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9; s.ctx.fillStyle = "#fff"; s.ctx.font = `${16 + u * 16}px ${TYPE}`; s.ctx.fillText("z", c.x + c.dish.w * 0.7 + Math.sin(u * 6) * 8, c.y + 20 - u * 60); s.ctx.restore(); }
    });
    cover.to = Mood.nap ? 1 : 0; cover.step(dt);
    s.ctx.drawImage(quilt, -30 - 24, s.h - mix(104, 216, cover.x) - 24, quilt.width / quilt.dpr, quilt.height / quilt.dpr);
  } });
  s.el.addEventListener("pointerdown", (e) => { const b = s.at(), c = crew.find((c) => Math.abs(b.left + c.x + c.dish.w / 2 - e.clientX) < c.dish.w / 2); if (c) prod(c, 0.9 + c.seed * 0.1); });
  nap.addEventListener("click", () => {
    Mood.nap = !Mood.nap;
    root.toggleAttribute("data-nap", Mood.nap);
    nap.setAttribute("aria-pressed", Mood.nap);
    nap.lastChild.textContent = Mood.nap ? "Wake everyone up" : "Tuck everyone in";
    Mood.nerves = 0; Mood.idle = 0;
    nightlight();
    Toast.say(Mood.nap ? "Shh." : "Morning!", { done: 0.3 });
    verdict();
  });
  $("#again").addEventListener("click", () => { scrollTo({ top: 0, behavior: "auto" }); location.reload(); });
  Tab.changed();
}

/* ---------- serve ---------- */
function where() {
  const secs = all("main > section"), y = scrollY + innerHeight * 0.45;
  let now = secs[0];
  secs.forEach((s) => { if (s.offsetTop <= y) now = s; });
  if (scrollY + innerHeight > document.documentElement.scrollHeight - 80) now = secs.at(-1);
  if (where.last === now) return;
  where.last = now;
  Burger.now(now.id);
  clearTimeout(where.wait);
  where.wait = setTimeout(() => Trail.add(now.id, now.dataset.name), where.first ? 380 : 0); // passing through doesn't count
  where.first = true;
}
Promise.all([document.fonts.load(`80px ${TYPE}`), document.fonts.load(`700 18px ${READ}`), document.fonts.load(`900 18px ${READ}`)]).finally(() => {
  if (!kitchenOpen) { Tab.changed(); return; }
  root.style.setProperty("--btn-ink", Look.btn.ink);
  dress();
  Burger.build(); nerves(); Toast.build(); Trail.build();
  all("[data-letters]").forEach((h) => { h.letters = new Letters(h); });
  start(); edges(); menus(); crumbs(); sliders(); toast(); cookies(); pie(); texture(); stack(); bill();
  Stage.before.push((t, dt) => Burger.draw(t, dt));
  addEventListener("scroll", where, { passive: true });
  where();
  setTimeout(() => Toast.say("Please mind your fork.", { hold: 6 }), 900);
});
