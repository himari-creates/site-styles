(() => {
  const $ = (q) => document.querySelector(q), all = (q) => [...document.querySelectorAll(q)];
  const root = document.documentElement, STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const memory = { get(k) { try { return JSON.parse(localStorage.getItem(`lovely-${k}`)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(`lovely-${k}`, JSON.stringify(v)); } catch { /* private window */ } } };
  const icon = (n) => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const fill = (i) => i.style.setProperty("--at", `${((i.value - i.min) / (i.max - i.min)) * 100}%`);
  all('input[type="range"]').forEach((i) => i.addEventListener("input", () => fill(i)));
  const set = (id, v) => { const i = $(`#${id}`); i.value = v; fill(i); };

  let toastTimer;
  const toast = (text) => { const t = $("#toast"); t.textContent = text; t.classList.add("on"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 3600); };

  /* ---------- colour ---------- */
  const PARTS = [["sky", "Sky"], ["land", "Land"], ["water", "Water"], ["gloss", "Buttons"]], KEYS = PARTS.map((p) => p[0]);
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
  const pack = () => KEYS.flatMap((k) => [Math.round(theme.parts[k].h), Math.round(theme.parts[k].v)]);
  const theme = { parts: unpack(PRESETS.Meadow), time: "day", shine: 1, frost: 0.3 };
  const locked = new Set();
  let part = "sky", report = null;

  const read = (text) => { const n = (text || "").split("-").map(Number); return n.length === 8 && n.every((v, i) => Number.isFinite(v) && v >= 0 && v <= (i % 2 ? 100 : 360)) ? n : null; };
  const saved = memory.get("theme"), linked = read(new URLSearchParams(location.search).get("mix"));
  if (saved && read(saved.mix)) { theme.parts = unpack(read(saved.mix)); theme.shine = Math.min(1.2, Math.max(0, +saved.shine || 0)); theme.frost = Math.min(1, Math.max(0, +saved.frost || 0)); }
  if (linked) theme.parts = unpack(linked);

  $("#parts").innerHTML = PARTS.map(([k, name]) => `<label data-k="${k}" style="--i:var(--${k});--il:var(--${k}-light);--id:var(--${k}-dark);--ie:var(--${k}-edge)"><input type="radio" name="part" value="${k}"><span class="ball">${icon("lock")}</span>${name}</label>`).join("");
  $("#presets").innerHTML = Object.entries(PRESETS).map(([name, a]) => {
    const p = unpack(a), c = (k, L, cap) => Colour.css(Colour.shade(p[k], L, cap));
    return `<button type="button" data-preset="${name}" style="--a:${c("sky", 0.58, 0.17)};--b:${c("sky", 0.94, 0.04)};--c:${c("land", 0.85, 0.2)};--d:${c("land", 0.5, 0.17)};--e:${c("water", 0.8, 0.12)};--f:${c("water", 0.45, 0.14)};--g:${c("gloss", 0.67, 0.21)}"><span class="view"><i></i><b></b></span>${name}</button>`;
  }).join("");

  function paint() {
    const { css, report: r } = Colour.tokens(theme);
    for (const k in css) root.style.setProperty(k, css[k]);
    root.dataset.time = theme.time;
    root.style.colorScheme = theme.time === "night" ? "dark" : "light";
    Scene.paint(Colour.scene(theme));
    report = css;
    const mix = pack().join("-"), p = theme.parts[part];
    $("#report").textContent = `Lettering contrast: panels ${r.panel.toFixed(1)}, buttons ${r.button.toFixed(1)}. ${Math.min(r.panel, r.button) >= 4.5 ? "Comfortable to read (4.5 is the standard)." : "Below the 4.5 standard."}`;
    all("[data-preset]").forEach((b) => b.setAttribute("aria-pressed", PRESETS[b.dataset.preset].join("-") === mix));
    $("#hue").style.setProperty("--hues", `linear-gradient(90deg, ${Array.from({ length: 25 }, (_, i) => Colour.css(Colour.shade({ h: i * 15, v: Math.max(p.v, 35) }, part === "land" ? 0.72 : 0.67, 0.2))).join(", ")})`);
    $("#vivid-out").textContent = `${Math.round(p.v)}%`;
    $("#shine-out").textContent = `${Math.round(theme.shine * 100)}%`;
    $("#frost-out").textContent = `${Math.round(theme.frost * 100)}%`;
    $("#night").setAttribute("aria-pressed", theme.time === "night");
    $(`[name="time"][value="${theme.time}"]`).checked = true;
    memory.set("theme", { mix, shine: theme.shine, frost: theme.frost });
  }
  function choosePart(k) {
    part = k;
    $(`[name="part"][value="${k}"]`).checked = true;
    all("[data-part-name]").forEach((s) => { s.textContent = PARTS.find((p) => p[0] === k)[1].toLowerCase(); });
    $("#lock").checked = locked.has(k);
    sync();
  }
  const sync = () => { set("hue", theme.parts[part].h % 360); set("vivid", theme.parts[part].v); set("shine", theme.shine); set("frost", theme.frost); paint(); };

  // glide between mixes the short way round the colour wheel
  let glide;
  function moveTo(next) {
    cancelAnimationFrame(glide);
    const from = structuredClone(theme.parts), start = performance.now();
    const step = (now) => {
      const t = STILL ? 1 : Math.min(1, Math.max(0, (now - start) / 550)), e = 1 - (1 - t) ** 3;
      for (const k of KEYS) {
        const d = ((next[k].h - from[k].h + 540) % 360) - 180;
        theme.parts[k] = t === 1 ? { ...next[k] } : { h: (from[k].h + d * e + 360) % 360, v: from[k].v + (next[k].v - from[k].v) * e };
      }
      sync();
      if (t < 1) glide = requestAnimationFrame(step);
    };
    step(start);
  }
  const wrap = (h) => ((h % 360) + 360) % 360, jitter = (n) => (Math.random() - 0.5) * 2 * n, pick = (a) => a[Math.floor(Math.random() * a.length)];
  // relationships that work for a landscape, measured from the sky
  const harmony = (sky, loose) => ({
    sky, water: { h: wrap(sky.h - 18 + jitter(loose * 22)), v: Math.min(100, sky.v + 5) },
    land: { h: wrap(sky.h + (loose ? pick([-110, -75, 110, -40]) : -110) + jitter(loose * 12)), v: sky.v },
    gloss: { h: wrap(sky.h + (loose ? pick([0, 180, 150, -110, 30]) : 0) + jitter(loose * 12)), v: Math.min(100, sky.v + 10) },
  });
  const shuffle = () => { const next = harmony({ h: Math.random() * 360, v: 75 + Math.random() * 25 }, 1); locked.forEach((k) => { next[k] = { ...theme.parts[k] }; }); moveTo(next); };

  $("#parts").addEventListener("change", (e) => choosePart(e.target.value));
  $("#hue").addEventListener("input", (e) => { cancelAnimationFrame(glide); theme.parts[part].h = +e.target.value; paint(); });
  $("#vivid").addEventListener("input", (e) => { cancelAnimationFrame(glide); theme.parts[part].v = +e.target.value; paint(); });
  for (const id of ["shine", "frost"]) $(`#${id}`).addEventListener("input", (e) => { theme[id] = +e.target.value; paint(); });
  $("#presets").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) moveTo(unpack(PRESETS[b.dataset.preset])); });
  all("[data-shuffle]").forEach((b) => b.addEventListener("click", shuffle));
  $("#lock").addEventListener("change", (e) => { e.target.checked ? locked.add(part) : locked.delete(part); $(`[data-k="${part}"]`).classList.toggle("locked", e.target.checked); });
  $("#match").addEventListener("click", () => {
    const p = { ...theme.parts[part] }, back = { sky: 0, water: 18, land: 110, gloss: 0 }[part], next = harmony({ h: wrap(p.h + back), v: p.v }, 0);
    next[part] = p;
    locked.forEach((k) => { next[k] = { ...theme.parts[k] }; });
    moveTo(next);
  });
  const copy = async (text, done) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const a = Object.assign(document.createElement("textarea"), { value: text });
      document.body.append(a); a.select();
      const ok = document.execCommand("copy"); a.remove();
      if (!ok) return toast("Your browser wouldn't let me copy that.");
    }
    toast(done);
  };
  $("#copy-link").addEventListener("click", () => copy(`${location.href.split(/[?#]/)[0]}?mix=${pack().join("-")}`, "Link copied. It opens with these colours."));
  $("#copy-css").addEventListener("click", () => copy(`:root {\n${Object.entries(report).map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}`, "CSS copied."));

  /* ---------- weather ---------- */
  const DAYS = [["Clear", "sun", "day", 0.3, 0.3, 0.5], ["Breezy", "wind", "day", 0.9, 0.5, 0.6], ["Fluffy", "cloud", "day", 0.35, 0.9, 0.4], ["Golden", "sun", "evening", 0.25, 0.5, 0.45], ["Starry", "moon", "night", 0.2, 0.15, 0.4]];
  let day = 0;
  const LABELS = { wind: ["Still", "Light", "Breezy", "Hold your hat"], cloud: ["None", "A few", "Plenty", "Full"], bubbles: ["None", "Some", "Lots", "Bath time"] };
  $("#days").innerHTML = DAYS.map(([name, ic], i) => { const d = new Date(); d.setDate(d.getDate() + i); return `<button type="button"><b>${i ? d.toLocaleDateString("en", { weekday: "short" }) : "Today"}</b>${icon(ic)}<span>${name}</span><span>22°</span></button>`; }).join("");
  const weather = () => {
    for (const k in LABELS) { set(k, Scene.want[k]); $(`#${k}-out`).textContent = LABELS[k][Math.min(3, Math.floor(Scene.want[k] * 3.99))]; }
    all("#days button").forEach((b, i) => b.setAttribute("aria-pressed", i === day));
    $("#now-text").textContent = day < 0 ? "Your own mix" : DAYS[day][0];
    $("#now-icon").setAttribute("href", `#i-${day < 0 ? (theme.time === "night" ? "moon" : "sun") : DAYS[day][1]}`);
  };
  const chooseDay = (i) => { day = i; const [, , time, wind, cloud, bubbles] = DAYS[i]; Object.assign(Scene.want, { wind, cloud, bubbles }); theme.time = time; paint(); weather(); };
  $("#days").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) chooseDay([...b.parentNode.children].indexOf(b)); });
  for (const k in LABELS) $(`#${k}`).addEventListener("input", (e) => { Scene.want[k] = +e.target.value; day = -1; weather(); });
  const setTime = (t) => { theme.time = t; day = -1; paint(); weather(); };
  $("#time").addEventListener("change", (e) => setTime(e.target.value));
  $("#night").addEventListener("click", () => setTime(theme.time === "night" ? "day" : "night"));

  /* ---------- clock ---------- */
  $("#ticks").innerHTML = Array.from({ length: 12 }, (_, i) => `<path d="M100 ${i % 3 ? 26 : 25}v${i % 3 ? 6 : 12}" stroke-width="${i % 3 ? 2.5 : 5}" transform="rotate(${i * 30} 100 100)"/>`).join("");
  const tick = () => {
    const d = new Date(), turn = (id, a) => $(id).setAttribute("transform", `rotate(${a} 100 100)`);
    turn("#ss", d.getSeconds() * 6); turn("#mm", d.getMinutes() * 6 + d.getSeconds() / 10); turn("#hh", d.getHours() * 30 + d.getMinutes() / 2);
    $("#clock").setAttribute("aria-label", `The time is ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`);
  };
  tick();
  setInterval(tick, 1000);

  /* ---------- player ---------- */
  (() => {
    let track = 0, playing = false, on = false;
    $("#tracks").innerHTML = Sound.TRACKS.map((t) => `<li><button type="button"><b>${t.name}</b><span>${t.note}</span></button></li>`).join("");
    const rows = all("#tracks button");
    const show = () => {
      $("#track-name").textContent = `${playing ? "" : "Stopped: "}${Sound.TRACKS[track].name}`;
      $("#play").setAttribute("aria-label", playing ? "Stop" : "Play");
      $("#play-icon").setAttribute("href", playing ? "#i-pause" : "#i-play");
      rows.forEach((r, i) => (i === track ? r.setAttribute("aria-current", "true") : r.removeAttribute("aria-current")));
    };
    const go = (i, start = playing) => { track = (i + rows.length) % rows.length; playing = start; start ? Sound.play(track) : Sound.stop(); show(); };
    rows.forEach((r, i) => r.addEventListener("click", () => go(i, true)));
    $("#play").addEventListener("click", () => go(track, !playing));
    $("#prev").addEventListener("click", () => go(track - 1));
    $("#next").addEventListener("click", () => go(track + 1));
    $("#volume").addEventListener("input", (e) => Sound.volume(+e.target.value));
    fill($("#volume"));
    show();

    const c = $("#vis"), x = c.getContext("2d"), N = 40, bars = new Float32Array(N), data = new Uint8Array(256);
    const draw = (now) => {
      if (!on) return;
      requestAnimationFrame(draw);
      const k = Math.min(devicePixelRatio || 1, 2), w = c.clientWidth, h = c.clientHeight, t = STILL ? 0 : now / 1000, floor = h * 0.72;
      if (c.width !== Math.round(w * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); }
      x.setTransform(k, 0, 0, k, 0, 0);
      x.globalCompositeOperation = "source-over";
      x.fillStyle = "#04070c";
      x.fillRect(0, 0, w, h);
      if (playing && Sound.analyser) Sound.analyser.getByteFrequencyData(data); else data.fill(0);
      const css = getComputedStyle(root), col = (n) => css.getPropertyValue(n);
      let loud = 0;
      for (let i = 0; i < N; i++) { const a = Math.floor(1.5 * 1.135 ** i), v = data[Math.min(255, a)] / 255; loud += v / N; bars[i] += (v - bars[i]) * (v > bars[i] ? 0.5 : 0.12); }
      x.globalCompositeOperation = "lighter";
      ["--sky", "--land", "--gloss", "--water"].forEach((n, j) => { // aurora ribbons
        const g = x.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, "transparent"); g.addColorStop(0.5, col(n)); g.addColorStop(1, "transparent");
        x.strokeStyle = g;
        for (let r = 0; r < 9; r++) {
          x.globalAlpha = 0.13 + loud * 0.2;
          x.lineWidth = 7;
          x.beginPath();
          for (let p = 0; p <= w; p += 12) { const u = p / w; x.lineTo(p, h * 0.42 + Math.sin(u * 5 + t * (0.5 + j * 0.13) + j * 1.7 + r * 0.07) * h * (0.13 + loud * 0.5) + r * 4 * Math.sin(u * 3 + t * 0.4 + j)); }
          x.stroke();
        }
      });
      x.globalAlpha = 1;
      x.globalCompositeOperation = "source-over";
      const bw = w / N, top = x.createLinearGradient(0, floor - h * 0.6, 0, floor);
      top.addColorStop(0, "#fff"); top.addColorStop(0.35, col("--gloss-light")); top.addColorStop(1, col("--gloss"));
      for (let i = 0; i < N; i++) {
        const b = Math.max(2, bars[i] * h * 0.6);
        x.fillStyle = top;
        x.fillRect(i * bw + 2, floor - b, bw - 4, b);
        x.fillStyle = "rgb(255 255 255 / .3)";
        x.fillRect(i * bw + 2, floor - b, (bw - 4) / 2, b);
        x.globalAlpha = 0.22;
        x.fillStyle = col("--gloss-light");
        x.fillRect(i * bw + 2, floor + 3, bw - 4, b * 0.35);
        x.globalAlpha = 1;
      }
    };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) requestAnimationFrame(draw); }).observe(c);
  })();

  /* ---------- to do ---------- */
  (() => {
    const THINGS = ["Take the long way round", "Say hello to a dog", "Sit on something that isn't a chair", "Find a cloud that looks like someone", "Leave the phone at home", "Come back with grass on you"];
    const done = new Set(memory.get("done") || []);
    $("#todo").innerHTML = THINGS.map((t, i) => `<li><label><input type="checkbox" value="${i}" ${done.has(i) ? "checked" : ""}><span>${t}</span></label></li>`).join("");
    const show = () => {
      const n = done.size;
      $("#bar").style.setProperty("--done", n / THINGS.length);
      $("#bar").setAttribute("aria-valuemax", THINGS.length);
      $("#bar").setAttribute("aria-valuenow", n);
      $("#bar-text").textContent = n === THINGS.length ? "All done. You can go back in now." : n ? `${n} of ${THINGS.length} done` : "Installing fresh air: not started";
    };
    $("#todo").addEventListener("change", (e) => {
      const i = +e.target.value, b = e.target.getBoundingClientRect();
      e.target.checked ? done.add(i) : done.delete(i);
      if (e.target.checked && !STILL) Scene.burst(done.size === THINGS.length ? 34 : 7, b.left - 120, innerHeight - b.top);
      memory.set("done", [...done]);
      show();
    });
    show();
  })();

  /* ---------- breathing and bubbles ---------- */
  (() => {
    const STEPS = [["Breathe in", 4, 1], ["Hold", 4, 1], ["Breathe out", 6, 0.62]], air = $("#air"), text = $("#air-text"), button = $("#breath");
    let timer, running = false, breaths = 0;
    const step = (i) => {
      const [word, secs, size] = STEPS[i];
      text.textContent = word;
      air.style.transition = `scale ${secs}s cubic-bezier(.4, 0, .4, 1)`;
      air.style.scale = size;
      timer = setTimeout(() => { if (i === 2) breaths++; step((i + 1) % 3); }, secs * 1000);
    };
    button.addEventListener("click", () => {
      running = !running;
      clearTimeout(timer);
      button.textContent = running ? "That's enough" : "Start breathing";
      if (running) { breaths = 0; step(0); } else { air.style.transition = "scale 1s"; air.style.scale = 0.62; text.textContent = breaths ? `${breaths} good breath${breaths > 1 ? "s" : ""}` : "Ready when you are"; }
    });
    let pops = 0;
    Scene.onPop((r) => { pops++; Sound.pop(r); $("#pops").textContent = `${pops} bubble${pops > 1 ? "s" : ""} popped.`; });
    addEventListener("pointerdown", (e) => { if (!e.target.closest("a, button, input, label, .glass, .dock, dialog")) Scene.pop(e.clientX, e.clientY); });
  })();

  /* ---------- dock, log off ---------- */
  const links = all("#dock a"), spots = links.map((a) => $(a.getAttribute("href")));
  let current = -1;
  const follow = () => {
    const y = innerHeight * 0.45;
    let i = spots.length - 1;
    while (i > 0 && spots[i].getBoundingClientRect().top > y) i--;
    if (i === current) return;
    links[current]?.removeAttribute("aria-current");
    links[i].setAttribute("aria-current", "true");
    current = i;
    const d = $("#dock");
    if (d.scrollWidth > d.clientWidth) d.scrollTo({ left: links[i].offsetLeft - d.clientWidth / 2 + 34, behavior: STILL ? "auto" : "smooth" });
  };
  addEventListener("scroll", follow, { passive: true });
  follow();
  $("#logoff").addEventListener("click", () => $("#off").showModal());
  $("#wake").addEventListener("click", () => { $("#off").close(); scrollTo(0, 0); });

  choosePart("sky");
  chooseDay(0);
  Scene.start();
})();
