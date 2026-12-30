(() => {
  const { MATERIALS, RED, VIOLET, C } = Optics;
  const $ = (q) => document.querySelector(q);
  const all = (q) => [...document.querySelectorAll(q)];
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement, { want } = Glass;
  const onMaterial = [];
  let material = MATERIALS.flint, boost = 4;

  root.classList.add(Glass.ok ? "gl" : "no-gl");

  const canvas2d = (canvas, draw) => {
    const ctx = canvas.getContext("2d");
    const size = () => {
      const k = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = w * k;
      canvas.height = h * k;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      draw(ctx, w, h);
    };
    new ResizeObserver(size).observe(canvas);
    return () => draw(ctx, canvas.clientWidth, canvas.clientHeight);
  };
  const fill = () => {}; // the glass reads slider values itself

  /* ---------- navigation ---------- */
  const sections = all("main > section"), links = all(".track a"), track = $("#track");
  let current = -1;
  function onScroll() {
    const y = scrollY + innerHeight * 0.4;
    let i = sections.length - 1;
    while (i > 0 && sections[i].offsetTop > y) i--;
    if (i === current) return;
    links[current]?.removeAttribute("aria-current");
    links[i].setAttribute("aria-current", "true");
    current = i;
    const a = links[i];
    track.scrollTo({ left: a.offsetLeft + a.offsetWidth / 2 - track.clientWidth / 2, behavior: STILL ? "auto" : "smooth" });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll);

  const lights = $("#lights");
  lights.addEventListener("click", () => {
    const on = lights.getAttribute("aria-checked") !== "true";
    lights.setAttribute("aria-checked", on);
    root.dataset.lights = on ? "on" : "off";
    want.dark = on ? 0 : 1;
  });

  /* ---------- race ---------- */
  (() => {
    const runners = [656, 610, 580, 540, 490, 450, 405], thick = $("#thick");
    let started = performance.now(), on = false;
    const paint = canvas2d($("#lanes"), (ctx, w, h) => {
      const a = w * 0.12, b = w * 0.84, t = STILL ? 1e9 : (performance.now() - started) / 1000;
      const slowest = Optics.groupIndex(material, 405), unit = (b - a) / 3.6; // px per second for the slowest, inside
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(a, 0, b, 0);
      g.addColorStop(0, "rgb(190 205 235 / .20)");
      g.addColorStop(0.5, "rgb(190 205 235 / .08)");
      g.addColorStop(1, "rgb(190 205 235 / .24)");
      ctx.fillStyle = g;
      ctx.fillRect(a, 10, b - a, h - 20);
      ctx.strokeStyle = "rgb(225 232 250 / .55)";
      ctx.strokeRect(a + 0.5, 10.5, b - a - 1, h - 21);
      runners.forEach((nm, i) => {
        const y = 10 + ((h - 20) * (i + 0.7)) / (runners.length + 0.4), n = Optics.groupIndex(material, nm);
        const vin = (unit * slowest) / n, vout = unit * slowest, t1 = a / vout, t2 = t1 + (b - a) / vin;
        let x = t < t1 ? t * vout : t < t2 ? a + (t - t1) * vin : b + (t - t2) * vout;
        if (STILL) x = b - (n - Optics.groupIndex(material, 656)) * w * 0.4;
        x = Math.min(x, w + 60);
        const trail = ctx.createLinearGradient(Math.max(0, x - w * 0.45), 0, x, 0);
        trail.addColorStop(0, Optics.css(nm, 0));
        trail.addColorStop(1, Optics.css(nm));
        ctx.strokeStyle = trail;
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(Math.max(0, x - w * 0.45), y);
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(x, y, 3.6, 0, 7);
        ctx.fill();
      });
      if (t > 6.2) started = performance.now();
    });
    const loop = () => { if (!on) return; paint(); requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting && !STILL; if (on) { started = performance.now(); loop(); } }).observe($("#lanes"));
    const say = () => {
      const cm = +thick.value, gap = (Optics.groupIndex(material, VIOLET) - Optics.groupIndex(material, RED)) * cm * 10; // mm of air
      const ps = gap / 0.299792458;
      $("#thick-out").textContent = cm === 100 ? "1 metre" : `${cm} cm`;
      $("#race-says").innerHTML = `After ${cm === 100 ? "1 metre" : `${cm} cm`} of ${material.name.toLowerCase()}, violet comes out about <strong>${ps < 10 ? ps.toFixed(1) : Math.round(ps)} trillionths of a second</strong> behind red. Red is already ${gap < 10 ? gap.toFixed(1) : Math.round(gap)} mm down the road.`;
      if (STILL) paint();
    };
    thick.addEventListener("input", say);
    $("#rerun").addEventListener("click", () => { started = performance.now(); });
    onMaterial.push(say);
  })();

  /* ---------- bench: Snell's law, one wavelength at a time ---------- */
  (() => {
    const angle = $("#angle"), apex = $("#apex"), canvas = $("#table");
    const trace = (nm, pts, theta, half) => {
      const n = Optics.index(material, nm), start = [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2 - 0.02];
      const base = -half + theta;
      let d = [Math.cos(base), Math.sin(base)], p = start;
      const path = [p], first = base;
      const bend = (d, N, eta) => { // N faces the incoming ray
        const c = -(d[0] * N[0] + d[1] * N[1]), k = 1 - eta * eta * (1 - c * c);
        return k < 0 ? null : [0, 1].map((i) => eta * d[i] + (eta * c - Math.sqrt(k)) * N[i]);
      };
      d = bend(d, [-Math.cos(half), Math.sin(half)], 1 / n);
      for (let hop = 0; hop < 4; hop++) {
        let best = null;
        pts.forEach((a, i) => {
          const b = pts[(i + 1) % 3], e = [b[0] - a[0], b[1] - a[1]], len = Math.hypot(...e), N = [-e[1] / len, e[0] / len];
          const out = N[0] * a[0] + N[1] * a[1] < 0.0001 && i !== 9 ? [-N[0], -N[1]] : N;
          const mid = [pts[0][0] + pts[1][0] + pts[2][0], pts[0][1] + pts[1][1] + pts[2][1]].map((v) => v / 3);
          const O = (a[0] - mid[0]) * out[0] + (a[1] - mid[1]) * out[1] < 0 ? [-out[0], -out[1]] : out;
          const k = d[0] * O[0] + d[1] * O[1];
          if (k < 1e-6) return;
          const t = ((a[0] - p[0]) * O[0] + (a[1] - p[1]) * O[1]) / k;
          if (t > 1e-6 && (!best || t < best.t)) best = { t, O };
        });
        if (!best) break;
        p = [p[0] + d[0] * best.t, p[1] + d[1] * best.t];
        path.push(p);
        const { O } = best, out = bend(d, [-O[0], -O[1]], n);
        if (out) return { path, out, turned: Math.abs((Math.atan2(out[1], out[0]) - first) * 180) / Math.PI, clean: hop === 0 };
        const k = d[0] * O[0] + d[1] * O[1];
        d = [d[0] - 2 * k * O[0], d[1] - 2 * k * O[1]];
      }
      return { path, out: null };
    };

    const paint = canvas2d(canvas, (ctx, w, h) => {
      const half = (apex.value / 2) * (Math.PI / 180), theta = angle.value * (Math.PI / 180);
      const side = 1, X = Math.sin(half) * side, Y = Math.cos(half) * side, pts = [[-X, 0], [0, Y], [X, 0]];
      const k = Math.min((h * 0.72) / Y, w * 0.5), S = ([x, y]) => [w * 0.42 + x * k, h * 0.5 + (Y / 2 - y) * k];
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, w, h);
      const [A, B, D] = pts.map(S), g = ctx.createLinearGradient(...A, ...D);
      g.addColorStop(0, "rgb(190 205 235 / .22)");
      g.addColorStop(0.5, "rgb(190 205 235 / .06)");
      g.addColorStop(1, "rgb(190 205 235 / .2)");
      ctx.beginPath();
      ctx.moveTo(...A);
      ctx.lineTo(...B);
      ctx.lineTo(...D);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "rgb(225 232 250 / .7)";
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";
      ctx.stroke();

      const base = -half + theta, enter = [-X / 2, Y / 2 - 0.02], from = [enter[0] - Math.cos(base) * 4, enter[1] - Math.sin(base) * 4];
      ctx.globalCompositeOperation = "lighter";
      for (const [lw, a] of [[12, 0.07], [6, 0.16], [2.6, 0.95]]) {
        ctx.strokeStyle = `rgb(255 255 255 / ${a})`;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(...S(from));
        ctx.lineTo(...S(enter));
        ctx.stroke();
      }
      const M = 90;
      for (let i = 0; i < M; i++) {
        const nm = 402 + (286 * i) / (M - 1), r = trace(nm, pts, theta, half);
        ctx.strokeStyle = Optics.css(nm, 0.16);
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        r.path.forEach((p) => ctx.lineTo(...S(p)));
        if (r.out) { const p = r.path.at(-1); ctx.lineTo(...S([p[0] + r.out[0] * 5, p[1] + r.out[1] * 5])); }
        ctx.stroke();
      }
      const red = trace(RED, pts, theta, half), violet = trace(VIOLET, pts, theta, half);
      const say = (r) => (r.out && r.clean ? `${r.turned.toFixed(1)}°` : "Trapped");
      $("#angle-out").textContent = `${angle.value}°`;
      $("#apex-out").textContent = `${apex.value}°`;
      $("#bend-red").textContent = say(red);
      $("#bend-violet").textContent = say(violet);
      $("#bend-gap").textContent = red.clean && violet.clean ? `${Math.abs(violet.turned - red.turned).toFixed(1)}°` : "None";
    });
    for (const i of [angle, apex]) i.addEventListener("input", paint);
    canvas.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" && !e.buttons) return;
      const b = canvas.getBoundingClientRect();
      angle.value = 5 + 80 * clamp((e.clientY - b.top) / b.height);
      fill(angle);
      paint();
    });
    onMaterial.push(paint);
  })();

  /* ---------- materials: changes the glass of the whole page ---------- */
  const keys = Object.keys(MATERIALS), spread = (m) => (m.nd - 1) / m.V;
  const tabs = keys.map((key, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.id = `m-${key}`;
    b.setAttribute("role", "tab");
    b.setAttribute("aria-controls", "material-panel");
    b.textContent = MATERIALS[key].name;
    b.addEventListener("click", () => choose(i));
    b.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const n = (i + step + keys.length) % keys.length;
      choose(n);
      tabs[n].focus();
    });
    $("#material-tabs").append(b);
    return b;
  });
  function setGlass() {
    [want.A, want.B] = Optics.cauchy(material, boost);
    showColour();
  }
  function choose(i) {
    material = MATERIALS[keys[i]];
    tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; });
    $("#material-panel").setAttribute("aria-labelledby", tabs[i].id);
    $("#material-text").textContent = material.text;
    $("#m-index").textContent = material.nd.toFixed(3);
    $("#m-speed").textContent = `${Math.round(C / material.nd / 1000)},000`;
    $("#m-spread").textContent = spread(material).toFixed(3);
    $("#m-critical").textContent = `${((Math.asin(1 / material.nd) * 180) / Math.PI).toFixed(1)}°`;
    setGlass();
    onMaterial.forEach((f) => f());
  }

  /* ---------- workshop ---------- */
  const knobs = {
    bevel: (v) => { want.bevel = v; return `${Math.round(v * 100)}%`; },
    frost: (v) => { want.frost = v; return v < 0.05 ? "Clear" : `${Math.round(v * 100)}%`; },
    coat: (v) => { want.coat = v; return v < 0.05 ? "None" : `${Math.round(v * 100)}%`; },
    boost: (v) => { boost = v; setGlass(); return `×${v}`; },
  };
  const turnKnob = (id) => { $(`#${id}-out`).textContent = knobs[id](+$(`#${id}`).value); };
  Object.keys(knobs).forEach((id) => $(`#${id}`).addEventListener("input", () => {
    turnKnob(id);
    all('[name="preset"]').forEach((r) => { r.checked = false; });
  }));
  all('[name="edge"]').forEach((r) => r.addEventListener("change", () => { want.round = +r.value; }));
  const PRESETS = { showroom: [1, 1, 0.6, 4], bathroom: [0.7, 2, 0.1, 1], oil: [1.2, 0.7, 1.5, 3], chandelier: [1.7, 0.6, 0.5, 8] };
  all('[name="preset"]').forEach((r) => r.addEventListener("change", () => {
    Object.keys(knobs).forEach((id, i) => { $(`#${id}`).value = PRESETS[r.value][i]; turnKnob(id); });
  }));
  const word = $("#word"), engraved = $("#engraved");
  word.addEventListener("input", () => { engraved.textContent = word.value.trim() || "Anything"; });

  /* ---------- one colour ---------- */
  const nm = $("#nm"), single = $("#single");
  const LAMPS = [["Mercury lamp", 436], ["Green laser", 532], ["Old street lamp", 589], ["Shop scanner", 650]];
  function showColour() {
    const v = +nm.value;
    $("#nm-out").textContent = `${v} nm`;
    $("#nm-freq").textContent = Math.round(C / v);
    $("#nm-ev").textContent = (1239.84 / v).toFixed(2);
    $("#nm-index").textContent = Optics.index(material, v).toFixed(3);
    want.nm = v;
    want.mono = single.checked ? 1 : 0;
    all("#lamps button").forEach((b) => b.setAttribute("aria-pressed", single.checked && +b.value === v));
  }
  LAMPS.forEach(([name, v]) => {
    const b = document.createElement("button");
    b.type = "button";
    b.value = v;
    b.textContent = name;
    b.dataset.g = "key";
    b.dataset.nm = v;
    b.addEventListener("click", () => { nm.value = v; single.checked = true; showColour(); });
    $("#lamps").append(b);
  });
  nm.addEventListener("input", () => { single.checked = true; showColour(); });
  single.addEventListener("change", showColour);

  /* ---------- play it: light, forty octaves down ---------- */
  (() => {
    const BARS = [[656, "a"], [620, "s"], [589, "d"], [555, "f"], [520, "g"], [486, "h"], [450, "j"], [410, "k"]];
    let audio, out;
    const play = (b) => {
      const v = +b.dataset.nm, hz = (C * 1e12) / v / 2 ** 40;
      if (!audio) {
        audio = new AudioContext();
        out = audio.createDynamicsCompressor();
        out.connect(audio.destination);
      }
      audio.resume();
      [[1, 0.28, 1.9], [2.76, 0.09, 0.7], [5.4, 0.035, 0.3]].forEach(([k, level, length]) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
        o.frequency.value = hz * k;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(level, t + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, t + length);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + length);
      });
      Glass.strike(b);
      $("#note").textContent = `${v} nm is ${Math.round(C / v)} trillion waves a second. Halve that forty times and you hear ${Math.round(hz)} Hz.`;
    };
    const buttons = BARS.map(([v, key]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.g = "bar";
      b.dataset.nm = v;
      b.innerHTML = `<span>${v}</span><kbd>${key.toUpperCase()}</kbd>`;
      b.setAttribute("aria-label", `Play ${v} nanometres, key ${key.toUpperCase()}`);
      b.addEventListener("pointerdown", () => play(b));
      b.addEventListener("click", (e) => { if (!e.detail) play(b); });
      b.addEventListener("pointerenter", (e) => { if (e.buttons) play(b); });
      $("#bars").append(b);
      return b;
    });
    addEventListener("keydown", (e) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input[type="text"]')) return;
      const i = BARS.findIndex(([, k]) => k === e.key.toLowerCase());
      if (i >= 0 && sections[current].id === "play") play(buttons[i]);
    });
  })();

  /* ---------- fogged pane ---------- */
  (() => {
    const pane = $("#pane"), fog = Glass.fog, ctx = fog.getContext("2d");
    let prev = null, timer;
    const breathe = () => {
      cancelAnimationFrame(timer);
      let n = STILL ? 40 : 0;
      const step = () => {
        ctx.globalCompositeOperation = "source-over";
        const r = 60 + n * 16, g = ctx.createRadialGradient(256, 140, 0, 256, 140, r);
        g.addColorStop(0, `rgb(255 255 255 / ${STILL ? 1 : 0.2})`);
        g.addColorStop(0.7, `rgb(255 255 255 / ${STILL ? 1 : 0.14})`);
        g.addColorStop(1, "rgb(255 255 255 / 0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 512, 256);
        Glass.fogChanged();
        if (n++ < 40) timer = requestAnimationFrame(step);
      };
      step();
    };
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, 512, 256);
    pane.addEventListener("pointermove", (e) => {
      const b = pane.getBoundingClientRect(), k = 512 / b.width, p = [(e.clientX - b.left) * k, ((e.clientY - b.top) * 256) / b.height];
      if (prev) {
        ctx.save();
        ctx.globalCompositeOperation = "destination-out";
        ctx.scale(1, (256 / b.height) / k);
        ctx.lineCap = "round";
        const y = k / (256 / b.height);
        for (const [w, a] of [[58, 0.25], [44, 0.5], [30, 0.9]]) {
          ctx.lineWidth = w * k;
          ctx.strokeStyle = `rgb(0 0 0 / ${a})`;
          ctx.beginPath();
          ctx.moveTo(prev[0], prev[1] * y);
          ctx.lineTo(p[0], p[1] * y);
          ctx.stroke();
        }
        ctx.restore();
        Glass.fogChanged();
      }
      prev = p;
    });
    for (const n of ["pointerleave", "pointercancel", "pointerup"]) pane.addEventListener(n, () => { prev = null; });
    $("#breathe").addEventListener("click", breathe);
  })();

  /* ---------- go ---------- */
  Object.keys(knobs).forEach(turnKnob);
  choose(keys.indexOf("flint"));
  onScroll();
  document.fonts.load('80px "Dela Gothic One"').catch(() => {}).then(() => Glass.start());
})();
