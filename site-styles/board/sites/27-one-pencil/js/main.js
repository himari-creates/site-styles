(() => {
  const { Sketch, fit, pattern, rng, STILL, TAU } = Pencil;
  const $ = (q) => document.querySelector(q);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const redraws = [];

  const visible = (el, fn, margin = "0px") => new IntersectionObserver((es) => es.forEach((e) => fn(e.isIntersecting)), { rootMargin: margin }).observe(el);

  const local = (e, el) => {
    const b = el.getBoundingClientRect();
    return [((e.clientX - b.left) * el.clientWidth) / b.width, ((e.clientY - b.top) * el.clientHeight) / b.height];
  };

  // Draws once when scrolled into view, and redraws finished when the size changes.
  function scene(canvas, build, ms, seed) {
    let sketch, played = false;
    const make = () => {
      cancelAnimationFrame(sketch?.raf);
      sketch = new Sketch(canvas, canvas.clientWidth, canvas.clientHeight, seed);
      build(sketch);
      if (played) sketch.to(1);
    };
    make();
    redraws.push(make);
    visible(canvas, (on) => {
      if (on && !played) { played = true; sketch.play(ms); }
    }, "0px 0px -18% 0px");
  }

  /* ---------- how much pencil is left ---------- */
  const life = { scrolled: 0, drawn: 0 };
  const milesLeft = () => 35 - life.scrolled - life.drawn;
  const gauge = $("#gauge"), milesText = $("#miles");
  let gaugeLength = 0;

  function drawGauge(force) {
    const small = innerWidth < 760, half = small ? 8 : 13;
    const full = innerHeight * (small ? 0.5 : 0.68), stub = half * 5.6;
    const length = Math.round(stub + (full - stub) * (milesLeft() / 35));
    milesText.textContent = Math.max(0, milesLeft()).toFixed(1);
    if (!force && length === gaugeLength) return;
    gaugeLength = length;
    const s = new Sketch(gauge, half * 2 + 14, length + 26, 5);
    gauge.style.width = `${s.w}px`;
    gauge.style.height = `${s.h}px`;
    Drawings.pencil(s, s.w / 2, 18, length, half);
    s.to(1);
  }

  /* ---------- hero ---------- */
  const title = $("#title"), tip = $("#tip");
  let heroSketch;

  function drawTitle(animate) {
    heroSketch?.restart();
    tip.style.opacity = 0;
    const w = title.parentElement.clientWidth;
    const lines = w < 620 ? ["35", "miles"] : ["35 miles"];
    const m = document.createElement("canvas").getContext("2d");
    m.font = '900 100px "Londrina Solid", Impact, sans-serif';
    const widest = Math.max(...lines.map((t) => m.measureText(t).width));
    const size = Math.min(((w - 22) / widest) * 100, (innerHeight * 0.78) / lines.length);
    const lead = size * 0.84, h = size * 0.98 + lead * (lines.length - 1);
    title.style.width = `${w}px`;
    title.style.height = `${h}px`;
    heroSketch = new Sketch(title, w, h, 12);
    Drawings.lettering(heroSketch, lines, size, lead, 6);
    if (!animate || STILL) return heroSketch.to(1);

    const p = new Sketch(tip, 60, 290, 3);
    tip.style.width = "60px";
    tip.style.height = "290px";
    Drawings.pencil(p, 30, 10, 270, 12);
    p.to(1);
    tip.style.transformOrigin = "30px 280px";
    tip.style.opacity = 1;
    const ox = title.offsetLeft - 30, oy = title.offsetTop - 280;
    let x = 0, y = 0;
    heroSketch.play(6500, (at, t) => {
      x += (at[0] - x) * 0.35;
      y += (at[1] - y) * 0.35;
      tip.style.transform = `translate(${ox + x}px, ${oy + y}px) rotate(${32 + Math.sin(t * 160) * 4}deg)`;
      if (t === 1) tip.style.opacity = 0;
    });
  }

  /* ---------- lines between chapters: drawn by scrolling, never undrawn ---------- */
  const threads = [...document.querySelectorAll(".thread")].map((canvas, i) => {
    const t = { canvas, most: 0 };
    t.make = () => {
      t.sketch = new Sketch(canvas, canvas.clientWidth, canvas.clientHeight, 20 + i);
      Drawings.thread(t.sketch, canvas.dataset.thread);
      t.sketch.to(t.most);
    };
    t.make();
    redraws.push(t.make);
    return t;
  });

  function onScroll() {
    const vh = innerHeight;
    const reach = $("#last").offsetTop - vh * 0.25;
    life.scrolled = Math.max(life.scrolled, 34 * clamp(scrollY / reach));
    drawGauge();
    for (const t of threads) {
      const b = t.canvas.getBoundingClientRect();
      const p = STILL ? 1 : clamp((vh * 0.96 - b.top) / (vh * 0.62));
      if (b.bottom > -vh && p > t.most) { t.most = p; t.sketch.to(p); }
    }
    ending();
  }

  /* ---------- the street ---------- */
  const street = $("#houses");
  const plots = innerWidth < 760 ? ["cottage", "tree", "tower"] : ["tower", "cottage", "tree", "stack", "observatory", "cottage", "tower"];
  const widths = { cottage: 1.35, tower: 1, tree: 1, stack: 1.05, observatory: 1.3 };

  plots.forEach((first, i) => {
    const button = document.createElement("button"), canvas = document.createElement("canvas");
    button.type = "button";
    button.style.setProperty("--w", widths[first]);
    button.append(canvas);
    street.append(button);
    let kind = first, seed = 31 + i * 17, busy = false, sketch, played = false;
    const label = () => button.setAttribute("aria-label", `Rub out this ${kind === "stack" ? "stack of rooms" : kind} and draw another`);
    const build = () => {
      sketch = new Sketch(canvas, canvas.clientWidth, canvas.clientHeight, seed);
      Drawings.house(sketch, kind);
      if (played) sketch.to(1);
    };
    label();
    requestAnimationFrame(() => {
      build();
      visible(canvas, (on) => {
        if (on && !played) { played = true; setTimeout(() => sketch.play(2600), STILL ? 0 : i * 220); }
      }, "0px 0px -25% 0px");
    });
    redraws.push(build);

    button.addEventListener("click", () => {
      if (busy) return;
      busy = played = true;
      cancelAnimationFrame(sketch.raf);
      const { ctx, w, h } = sketch, start = performance.now();
      const others = Drawings.HOUSES.filter((k) => k !== kind);
      const redraw = () => {
        kind = others[Math.floor(Math.random() * others.length)];
        seed = Math.floor(Math.random() * 1e6);
        sketch.restart();
        sketch.r = rng(seed);
        Drawings.house(sketch, kind);
        sketch.play(1500);
        label();
        busy = false;
      };
      if (STILL) { ctx.clearRect(0, 0, w, h); return redraw(); }
      let done = 0;
      const rub = (now) => {
        const t = clamp((now - start) / 700);
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = 44;
        for (; done < t * 60; done++) {
          const y = (k) => h * (k / 58), x = (k) => (k % 2 ? w + 6 : -6);
          ctx.beginPath();
          ctx.moveTo(x(done), y(done));
          ctx.lineTo(x(done + 1), y(done + 1));
          ctx.stroke();
        }
        ctx.restore();
        if (t < 1) requestAnimationFrame(rub);
        else redraw();
      };
      requestAnimationFrame(rub);
    });
  });

  /* ---------- three solids and a sun ---------- */
  (() => {
    const canvas = $("#solids"), slider = $("#sun");
    let ctx, w, h, shapes, ink, on = false, raf, auto = !STILL, sun = null, goal = null, frame = 0;
    const layers = [[0.3, -0.85, "faint", 1.1], [0.5, -0.8, "hb", 1.2], [0.66, 0.45, "hb", 1.2], [0.82, 0.02, "dark", 1.3]];
    const wob = rng(8), jitter = Array.from({ length: 512 }, () => wob() - 0.5);
    const arc = (v) => [w * (0.06 + 0.88 * v), h * (0.36 - 0.24 * Math.sin(v * Math.PI))];

    const setup = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      ctx = fit(canvas, w, h);
      const u = Math.min(w / 8.2, h / 4.6), y = h * 0.8;
      const cone = { x: w * 0.2, y, top: y - u * 2.5, r: u * 0.95 };
      const ball = { x: w * 0.5, y: y + u * 0.22, r: u * 1.02 };
      const tube = { x: w * 0.8, y, top: y - u * 1.9, r: u * 0.8 };
      const e = 0.24;
      shapes = [
        { ...cone, h: u * 2.5, cx: cone.x, cy: y - u * 1.2, R: u * 1.7, normal(px, py) {
          const t = (py - cone.top) / (y - cone.top), half = cone.r * t, d = (px - cone.x) / half;
          if (t <= 0 || Math.abs(d) > 1 || py > y + cone.r * e * Math.sqrt(1 - d * d)) return null;
          return [d * 0.93, -0.36, Math.sqrt(1 - d * d) * 0.93];
        } },
        { ...ball, h: ball.r * 2, cx: ball.x, cy: ball.y - ball.r, R: ball.r, normal(px, py) {
          const a = (px - ball.x) / ball.r, b = (py - ball.y + ball.r) / ball.r, q = a * a + b * b;
          return q > 1 ? null : [a, b, Math.sqrt(1 - q)];
        } },
        { ...tube, h: u * 1.9, cx: tube.x, cy: y - u * 0.95, R: u * 1.45, normal(px, py) {
          const d = (px - tube.x) / tube.r;
          if (Math.abs(d) > 1) return null;
          const k = tube.r * e * Math.sqrt(1 - d * d);
          if (py < tube.top - k || py > y + k) return null;
          return py < tube.top + k ? [0, -0.96, 0.28] : [d, 0, Math.sqrt(1 - d * d)];
        } },
      ];
      ink = document.createElement("canvas");
      const s = new Sketch(ink, w, h, 41);
      s.line(0, h * 0.62, w, h * 0.62, { ink: "blue" });
      for (const q of [cone, tube]) s.line(q.x, q.top - 26, q.x, y + 34, { ink: "blue" });
      s.line(ball.x - ball.r * 1.3, ball.y - ball.r, ball.x + ball.r * 1.3, ball.y - ball.r, { ink: "blue" });
      const half = (q) => Array.from({ length: 13 }, (_, i) => [q.x - Math.cos((i / 12) * Math.PI) * q.r, y + Math.sin((i / 12) * Math.PI) * q.r * e]);
      s.line(cone.x - cone.r, y, cone.x, cone.top, { w: 1.8 }).line(cone.x + cone.r, y, cone.x, cone.top, { w: 1.8 });
      s.line(cone.x - cone.r, y, cone.x, cone.top).curve(half(cone), { amp: 0.6 });
      s.ellipse(ball.x, ball.y - ball.r, ball.r, ball.r, { w: 1.7 });
      s.line(tube.x - tube.r, tube.top, tube.x - tube.r, y, { w: 1.8 }).line(tube.x + tube.r, tube.top, tube.x + tube.r, y, { w: 1.8 });
      s.ellipse(tube.x, tube.top, tube.r, tube.r * e, { w: 1.6 }).curve(half(tube), { amp: 0.6 });
      s.to(1);
      sun = goal = arc(slider.value / 100);
    };

    const batch = (name, lw, draw) => {
      ctx.strokeStyle = pattern(ctx, name);
      ctx.lineWidth = lw;
      ctx.beginPath();
      draw();
      ctx.stroke();
    };

    const render = () => {
      ctx.clearRect(0, 0, w, h);
      const gap = Math.max(4.5, w / 170), [sx, sy] = sun;

      // cast shadows, longer as the sun drops
      const night = Pencil.paper === "black"; // white pencil draws the light, not the shade
      if (!night) batch("hb", 1.4, () => shapes.forEach((q, n) => {
        const reach = clamp(((q.x - sx) * q.h) / Math.max(q.h * 0.6, q.y - sy - q.h * 0.35), -q.h * 1.9, q.h * 1.9);
        const depth = q.r * 0.3;
        for (let i = -6; i <= 6; i++) {
          const v = i / 6, bulge = Math.sqrt(1 - v * v * 0.98), y = q.y + (n === 1 ? -q.r * 0.1 : 0) + v * depth + 3;
          const a = q.x - q.r * bulge * 0.9, b = q.x + q.r * bulge * 0.9, taper = n === 0 ? 0.25 : 0.9;
          const far = q.x + reach + Math.sign(reach) * q.r * bulge * taper;
          const j = jitter[i + 60 + n * 20] * 14;
          const inset = 10 + Math.abs(j) * 4;
          const from = Math.max(inset, Math.min(a, reach < 0 ? far + j : a)), to = Math.min(w - inset, Math.max(b, reach > 0 ? far + j : b));
          ctx.moveTo(from, y);
          ctx.quadraticCurveTo((from + to) / 2, y + j * 0.12, to, y + j * 0.05);
        }
      }));

      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      const [c, b, t] = shapes, e = 0.24;
      ctx.beginPath(); ctx.moveTo(c.x, c.top); ctx.lineTo(c.x + c.r, c.y); ctx.ellipse(c.x, c.y, c.r, c.r * e, 0, 0, Math.PI); ctx.fill();
      ctx.beginPath(); ctx.arc(b.x, b.y - b.r, b.r, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(t.x, t.top, t.r, t.r * e, 0, Math.PI, TAU); ctx.ellipse(t.x, t.y, t.r, t.r * e, 0, 0, Math.PI); ctx.fill();
      ctx.restore();

      layers.forEach(([limit, angle, name, lw], l) => batch(name, lw, () => {
        const co = Math.cos(angle), si = Math.sin(angle);
        for (const q of shapes) {
          let n = 0;
          for (let v = -q.R; v < q.R; v += gap) {
            const j = jitter[(n++ * 7 + l * 90) % 512];
            let down = false;
            for (let p = -q.R; p <= q.R; p += 5) {
              const vv = v + j * 2 + (p * p) / (q.R * 16);
              const x = q.cx + p * co - vv * si, y = q.cy + p * si + vv * co, m = q.normal(x, y);
              let dark = 0;
              if (m) {
                const lx = sx - x, ly = sy - y, lz = w * 0.2, d = Math.hypot(lx, ly, lz);
                dark = 1 - Math.max(0, (m[0] * lx + m[1] * ly + m[2] * lz) / d) - (1 - m[2]) * 0.1;
                if (night) dark = 1.05 - dark;
              }
              if (m && dark > limit + j * 0.12) { down ? ctx.lineTo(x, y) : ctx.moveTo(x, y); down = true; } else down = false;
            }
          }
        }
      }));

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(ink, 0, 0);
      ctx.restore();

      // the sun wobbles between a few hand-drawn versions
      const r = Math.max(15, w * 0.024), f = STILL ? 0 : Math.floor(frame / 9) % 4;
      batch("dark", 1.8, () => {
        for (let i = 0; i <= 44; i++) {
          const a = (i / 40) * TAU + f, k = r + jitter[(i + f * 50) % 512] * 2;
          ctx[i ? "lineTo" : "moveTo"](sx + Math.cos(a) * k, sy + Math.sin(a) * k);
        }
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU + jitter[i + f * 13] * 0.12, o = r * (1.75 + jitter[i + 30 + f * 9] * 0.5);
          ctx.moveTo(sx + Math.cos(a) * r * 1.35, sy + Math.sin(a) * r * 1.35);
          ctx.lineTo(sx + Math.cos(a) * o, sy + Math.sin(a) * o);
        }
      });
    };

    const loop = (now) => {
      frame++;
      if (auto) {
        const v = 0.5 + 0.38 * Math.sin(now / 2600 - 1);
        goal = arc(v);
        slider.value = v * 100;
      }
      sun = [sun[0] + (goal[0] - sun[0]) * 0.18, sun[1] + (goal[1] - sun[1]) * 0.18];
      render();
      if (on && !STILL) raf = requestAnimationFrame(loop);
    };
    const nudge = () => { if (STILL) { sun = goal; render(); } };

    setup();
    render();
    redraws.push(() => { setup(); render(); });
    visible(canvas, (v) => { on = v; cancelAnimationFrame(raf); if (on && !STILL) raf = requestAnimationFrame(loop); });
    const steer = (e) => {
      auto = false;
      const [x, y] = local(e, canvas);
      goal = [clamp(x, 0, w), clamp(y, 20, h * 0.72)];
      slider.value = clamp((x / w - 0.06) / 0.88) * 100;
      nudge();
    };
    canvas.addEventListener("pointermove", steer);
    canvas.addEventListener("pointerdown", steer);
    slider.addEventListener("input", () => { auto = false; goal = arc(slider.value / 100); nudge(); });
  })();

  /* ---------- cat ---------- */
  (() => {
    const button = $("#cat"), canvas = button.querySelector("canvas");
    let ctx, w, h, k, frames, on = false, raf, last = -1, look = [0, 0], want = [0, 0], joy = 0, dirty = true, blink = 0;

    const setup = () => {
      w = canvas.clientWidth; h = canvas.clientHeight; k = w / 420;
      ctx = fit(canvas, w, h);
      frames = [1, 2, 3].map((seed) => {
        const c = document.createElement("canvas"), s = new Sketch(c, w, h, seed * 7);
        Drawings.cat(s, k);
        s.to(1);
        return c;
      });
      dirty = true;
    };

    const render = (now) => {
      const f = STILL ? 0 : Math.floor(now / 190) % 3;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(frames[f], joy > 0.3 && !STILL ? Math.sin(now / 14) * 1.2 : 0, 0);
      ctx.restore();
      ctx.save();
      ctx.scale(k, k);
      const shut = joy > 0.3 || now < blink;
      for (const x of [167, 233]) {
        ctx.strokeStyle = ctx.fillStyle = pattern(ctx, "dark");
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        if (shut) {
          ctx.arc(x, 140, 15, Math.PI * 1.12, Math.PI * 1.88);
          ctx.stroke();
        } else {
          ctx.ellipse(x, 130, 17, 16, 0, 0, TAU);
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(x + look[0] * 8, 130 + look[1] * 5, 6.5, 11, 0, 0, TAU);
          ctx.fill();
          ctx.fill();
        }
      }
      if (joy > 0.3) {
        ctx.font = '46px "Reenie Beanie", cursive';
        ctx.fillStyle = pattern(ctx, "dark");
        [..."prrrrr"].forEach((c, i) => ctx.fillText(c, 292 + i * 17, 96 - i * 9 + (STILL ? 0 : Math.sin(now / 70 + i) * 4)));
      }
      ctx.restore();
    };

    const loop = (now) => {
      look = look.map((v, i) => v + (want[i] - v) * 0.2);
      joy = Math.max(0, joy - 0.006);
      if (now > blink + 3800) blink = now + 130;
      if (now - last > 40) { last = now; render(now); }
      if (on) raf = requestAnimationFrame(loop);
    };

    setup();
    redraws.push(setup);
    visible(button, (v) => { on = v; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); });
    addEventListener("pointermove", (e) => {
      if (!on) return;
      const b = canvas.getBoundingClientRect();
      const dx = e.clientX - b.left - b.width * 0.476, dy = e.clientY - b.top - b.height * 0.28, d = Math.hypot(dx, dy) || 1, m = Math.min(1, d / 160);
      want = [(dx / d) * m, (dy / d) * m];
    }, { passive: true });
    button.addEventListener("pointermove", (e) => { joy = Math.min(1.2, joy + Math.hypot(e.movementX, e.movementY) / 420); });
    button.addEventListener("click", () => { joy = 1.2; });
  })();

  /* ---------- the mistake ---------- */
  scene($("#horse"), Drawings.horse, 10, 6);
  (() => {
    const canvas = $("#scribble"), crumbs = $("#crumbs");
    let ctx, dust, w, h, prev = null, cleared = false;
    const setup = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      dust = fit(crumbs, w, h);
      const s = new Sketch(canvas, w, h, 90);
      ctx = s.ctx;
      if (cleared) return;
      const cx = w / 2, cy = h / 2, rx = Math.min(w / 2 - 34, 460), ry = h / 2 - 34;
      for (let pass = 0; pass < 7; pass++) {
        const a = [-0.5, 0.35, -1.1, 0.05, 0.9, -0.25, -0.75][pass], co = Math.cos(a), si = Math.sin(a), R = Math.hypot(rx, ry), pts = [];
        let side = 1;
        for (let v = -R; v < R; v += 5 + s.r() * 5) {
          const A = (co * co) / (rx * rx) + (si * si) / (ry * ry), B = 2 * v * co * si * (1 / (ry * ry) - 1 / (rx * rx));
          const C = v * v * ((si * si) / (rx * rx) + (co * co) / (ry * ry)) - 1, D = B * B - 4 * A * C;
          if (D <= 0) continue;
          side = -side;
          const u = (-B + side * Math.sqrt(D)) / (2 * A) + s.j(24);
          pts.push([cx + u * co - v * si, cy + u * si + v * co]);
        }
        s.curve(pts, { passes: 1, ink: "dark", w: 5 });
      }
      s.to(1);
    };
    const rub = (a, b) => {
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      // soft overlapping dabs, so the rubber fades out instead of leaving hard edges
      const steps = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 6));
      for (let i = 1; i <= steps; i++) {
        const x = a[0] + ((b[0] - a[0]) * i) / steps, y = a[1] + ((b[1] - a[1]) * i) / steps;
        const g = ctx.createRadialGradient(x, y, 4, x, y, 32);
        g.addColorStop(0, "rgb(0 0 0 / .4)");
        g.addColorStop(0.6, "rgb(0 0 0 / .25)");
        g.addColorStop(1, "rgb(0 0 0 / 0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - 32, y - 32, 64, 64);
      }
      ctx.restore();
      if (Math.random() < 0.35) {
        const x = b[0] + (Math.random() - 0.5) * 60, y = b[1] + 14 + Math.random() * 26, d = Math.random() * 6 - 3;
        dust.strokeStyle = pattern(dust, Math.random() < 0.7 ? "pink" : "hb");
        dust.lineWidth = 2.6;
        dust.beginPath();
        dust.moveTo(x, y);
        dust.quadraticCurveTo(x + 3, y + d, x + 7, y + d / 2);
        dust.stroke();
      }
    };
    setup();
    redraws.push(setup);
    canvas.addEventListener("pointermove", (e) => {
      const p = local(e, canvas);
      if (prev) rub(prev, p);
      prev = p;
    });
    for (const n of ["pointerleave", "pointercancel", "pointerup"]) canvas.addEventListener(n, () => { prev = null; });
    $("#rub-all").addEventListener("click", () => {
      if (cleared) return;
      cleared = true;
      let i = 0;
      const n = Math.ceil(h / 9), x = (q) => (q % 2 ? w : 0);
      const step = () => {
        for (let q = 0; q < (STILL ? n : 2) && i <= n; q++, i++) { rub([x(i), i * 9], [x(i + 1), (i + 1) * 9]); rub([x(i), i * 9], [x(i + 1), (i + 1) * 9]); }
        if (i <= n) requestAnimationFrame(step);
        else ctx.clearRect(0, 0, w, h);
      };
      step();
    });
  })();

  /* ---------- the last mile ---------- */
  const MILE = 14000; // px of drawing that finish the pencil off
  (() => {
    const pad = $("#pad");
    const tools = { "2H": ["faint", 1.3], HB: ["hb", 2.2], "6B": ["dark", 5.5] };
    let ctx, tool = "HB", prev = null, width = 2;
    const setup = () => {
      const old = pad.width && ctx ? Object.assign(document.createElement("canvas"), { width: pad.width, height: pad.height }) : null;
      old?.getContext("2d").drawImage(pad, 0, 0);
      ctx = fit(pad, pad.clientWidth, pad.clientHeight);
      ctx._paper = "white";
      if (old) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(old, 0, 0);
        ctx.restore();
      }
    };
    setup();
    redraws.push(setup);

    const mark = (e) => {
      const p = local(e, pad), a = prev || [p[0] - 0.3, p[1]], d = Math.hypot(p[0] - a[0], p[1] - a[1]);
      ctx.save();
      if (tool === "rubber") {
        ctx.globalCompositeOperation = "destination-out";
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 30;
      } else {
        const [ink, base] = tools[tool];
        const press = e.pointerType === "pen" ? 0.4 + e.pressure * 1.4 : clamp(1.25 - d / 50, 0.55, 1.25);
        width += (base * press - width) * 0.35;
        ctx.strokeStyle = pattern(ctx, ink);
        ctx.lineWidth = width;
        life.drawn = Math.min(1, life.drawn + d / MILE);
      }
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...p);
      ctx.stroke();
      ctx.restore();
      prev = p;
    };
    pad.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      pad.setPointerCapture(e.pointerId);
      prev = null;
      mark(e);
    });
    pad.addEventListener("pointermove", (e) => {
      if (!prev) return;
      const all = e.getCoalescedEvents?.() ?? [];
      (all.length ? all : [e]).forEach(mark);
      drawGauge();
      ending();
    });
    for (const n of ["pointerup", "pointercancel"]) pad.addEventListener(n, () => { prev = null; });

    const buttons = document.querySelectorAll("[data-tool]");
    buttons.forEach((b) => b.addEventListener("click", () => {
      tool = b.dataset.tool;
      buttons.forEach((o) => o.setAttribute("aria-pressed", o === b));
      pad.classList.toggle("rubbing", tool === "rubber");
      document.dispatchEvent(new Event("restyle"));
    }));
    $("#tear").addEventListener("click", () => ctx.clearRect(0, 0, pad.clientWidth, pad.clientHeight));
    $("#save").addEventListener("click", () => {
      const out = Object.assign(document.createElement("canvas"), { width: pad.width, height: pad.height }), o = out.getContext("2d");
      o.fillStyle = "#f9faf9";
      o.fillRect(0, 0, out.width, out.height);
      o.drawImage(pad, 0, 0);
      out.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        Object.assign(document.createElement("a"), { href: url, download: "last-mile.png" }).click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    });

    const ideas = ["a bicycle, from memory", "your kitchen, from above", "a horse, to show me how it's done", "the hand you're not using", "whoever is nearest", "a dog that knows a secret", "your street in 100 years"];
    let i = 0;
    $("#another").addEventListener("click", () => { $("#prompt").textContent = ideas[++i % ideas.length]; });
  })();

  /* ---------- the end depends on whether you used the last mile ---------- */
  let endState = "", stubLength = 0;
  function ending() {
    const state = life.drawn >= 1 ? "gone" : life.drawn > 0.02 ? "some" : "none";
    if (state !== endState) {
      endState = state;
      const [t, c] = {
        none: ["You left me a mile", "Nobody ever does that. Put me behind your ear and we'll call it even."],
        some: ["Not quite finished", "There's a bit of me left. Go back up and draw something else, or keep me in a drawer for ten years like everyone does."],
        gone: ["That's me done", "Thirty-five miles, and you drew the best one. I'm a stub now, but pinch me and I'll still write a shopping list."],
      }[state];
      $("#end-title").textContent = t;
      $("#end-copy").textContent = c;
    }
    const length = Math.round(150 - life.drawn * 40);
    if (length === stubLength) return;
    stubLength = length;
    drawStub();
  }
  function drawStub() {
    const canvas = $("#stub"), s = new Sketch(canvas, canvas.clientWidth, canvas.clientHeight, 5);
    Drawings.pencil(s, s.w / 2, s.h - 20 - stubLength * 1.7, stubLength * 1.7, 25);
    s.to(1);
  }
  redraws.push(drawStub);
  history.scrollRestoration = "manual";
  $("#again").addEventListener("click", () => { scrollTo(0, 0); location.reload(); });

  /* ---------- pencilled buttons ---------- */
  document.querySelectorAll(".btn").forEach((b, i) => {
    const canvas = document.createElement("canvas");
    b.append(canvas);
    let hover = false;
    const draw = () => {
      const w = b.offsetWidth + 12, h = b.offsetHeight + 12, s = new Sketch(canvas, w, h, 60 + i + (hover ? 40 : 0));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const pressed = b.getAttribute("aria-pressed") === "true";
      if (pressed || hover) s.hatch([[7, 7], [w - 7, 7], [w - 7, h - 7], [7, h - 7]], -0.7, pressed ? 4 : 7, { ink: "blue", w: pressed ? 2.2 : 1.6 });
      s.rect(6, 6, w - 12, h - 12, { w: 1.5, over: 7 });
      s.to(1);
    };
    draw();
    redraws.push(draw);
    b.addEventListener("pointerenter", () => { hover = true; draw(); });
    b.addEventListener("pointerleave", () => { hover = false; draw(); });
    document.addEventListener("restyle", draw);
  });

  function redrawAll() {
    drawGauge(true);
    drawTitle(false);
    redraws.forEach((f) => f());
  }
  window.Page = { $, clamp, visible, scene, redraws, redrawAll };

  /* ---------- go ---------- */
  addEventListener("scroll", onScroll, { passive: true });
  let width = innerWidth, timer;
  addEventListener("resize", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      drawGauge(true);
      if (innerWidth === width) return;
      width = innerWidth;
      drawTitle(false);
      redraws.forEach((f) => f());
      onScroll();
    }, 180);
  });

  drawGauge(true);
  onScroll();
  Promise.all([document.fonts.load('900 100px "Londrina Solid"'), document.fonts.load('46px "Reenie Beanie"')])
    .catch(() => {})
    .then(() => {
      drawTitle(true);
      document.fonts.ready.then(() => document.dispatchEvent(new Event("restyle")));
    });
})();
