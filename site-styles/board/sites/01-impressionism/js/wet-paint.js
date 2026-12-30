/* Wet Paint: settings and behaviour. Everything starts by itself from attributes in the HTML.
   On <html>:      data-palette="Lilies"  or  data-mix="262-72-168-62-312-55-5-80"     data-light="day | dusk"     data-brush="1"
   On .painting:   data-scene  data-seed  data-brush  data-bare  data-bleed            (see README.md)
   From a script:  WetPaint.set({ palette: "Poppies", light: "dusk" }) */
const WetPaint = (() => {
  const root = document.documentElement, STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const theme = { parts: Pigment.unpack(Pigment.read(root.dataset.mix) || Pigment.PALETTES[root.dataset.palette] || Pigment.PALETTES.Lilies), light: root.dataset.light === "dusk" ? "dusk" : "day", brush: +root.dataset.brush || 1 };
  let ramp, info;

  /* ---------- paintings ---------- */
  const paintings = new Map(), jobs = new Set();
  const near = new IntersectionObserver((list) => list.forEach((e) => { const p = paintings.get(e.target); if (p) { p.near = e.isIntersecting; if (p.near && p.stale) begin(p, p.stale); } }), { rootMargin: "120px" });
  const sized = new ResizeObserver((list) => list.forEach((e) => { const p = paintings.get(e.target); if (p && (Math.abs(p.w - e.target.clientWidth) > 1 || Math.abs(p.h - e.target.clientHeight) > 1)) { p.strokes = null; ask(p, p.w ? "now" : "slow"); } }));

  const ask = (p, how) => { p.stale = how; if (p.near) begin(p, how); };
  function begin(p, how) {
    const { el } = p, w = el.clientWidth, h = el.clientHeight;
    if (!w || !h || !Painter.ok) return;
    p.stale = null;
    if (!p.strokes || p.w !== w || p.h !== h) {
      const narrow = innerWidth < 760, d = el.dataset;
      p.w = w; p.h = h;
      p.scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.6e6 / (w * h)));
      // a painting with bare canvas also keeps clear of the words laid over it
      const o = el.getBoundingClientRect(), words = d.bare ? $$(":scope > .stack > *", el.parentNode).map((x) => x.getBoundingClientRect()).map((r) => [r.left - o.left - 14, r.top - o.top - 6, r.right - o.left + 14, r.bottom - o.top + 6]) : [];
      p.strokes = Painter.compose({ avoid: words, w, h, scene: d.scene, seed: +d.seed || 1, brush: (+d.brush || 1) * theme.brush, bare: narrow && d.bareNarrow !== undefined ? d.bareNarrow : d.bare, bleed: narrow && d.bleedNarrow !== undefined ? d.bleedNarrow : d.bleed });
      p.canvas.width = Math.round(w * p.scale);
      p.canvas.height = Math.round(h * p.scale);
      p.under = null;
    } else if (how === "slow") { // new colours go on over the old ones
      p.under = Object.assign(document.createElement("canvas"), { width: p.canvas.width, height: p.canvas.height });
      p.under.getContext("2d").drawImage(p.canvas, 0, 0);
    }
    p.t = how === "slow" && !STILL ? 0 : 1;
    if (!jobs.size) requestAnimationFrame(work);
    jobs.add(p);
  }
  let last = 0;
  function work(now) {
    const gap = now - last, dt = Math.min(0.05, gap / 1000);
    last = now;
    for (const p of jobs) {
      const n = p.strokes.length / 12;
      p.t = gap > 90 && p.t > 0 ? 1 : Math.min(1, p.t + dt / (0.7 + n / 9000));
      Painter.draw(p.canvas.getContext("2d"), p.strokes, { w: p.w, h: p.h, scale: p.scale, ramp, count: n * (1 - (1 - p.t) ** 2), under: p.t < 1 ? p.under : null });
      if (p.t === 1) { p.under = null; jobs.delete(p); }
    }
    if (jobs.size) requestAnimationFrame(work);
  }
  function hang(el) {
    if (paintings.has(el)) return;
    const canvas = document.createElement("canvas");
    el.prepend(canvas);
    if (el.getAttribute("aria-label")) el.setAttribute("role", "img"); else canvas.setAttribute("aria-hidden", "true");
    const p = { el, canvas, w: 0, h: 0, near: false };
    paintings.set(el, p);
    near.observe(el);
    sized.observe(el);
  }
  // call after changing data-scene, data-seed, data-brush, data-bare or data-bleed
  const repaint = (el, how = "slow") => { const p = paintings.get(el); if (p) { p.strokes = null; ask(p, how); } };

  /* ---------- theme ---------- */
  function apply(how = "slow") {
    info = Pigment.tokens(theme.parts, theme.light === "dusk");
    for (const k in info.css) root.style.setProperty(k, info.css[k]);
    root.style.colorScheme = theme.light === "dusk" ? "dark" : "light";
    root.dataset.light = theme.light;
    ramp = Pigment.ramps(theme.parts, theme.light === "dusk");
    paintings.forEach((p) => p.strokes && ask(p, how));
    document.dispatchEvent(new CustomEvent("wetpaint", { detail: theme }));
  }
  function set({ palette, mix, light, brush, part }, how) {
    if (palette && Pigment.PALETTES[palette]) theme.parts = Pigment.unpack(Pigment.PALETTES[palette]);
    if (mix) theme.parts = Pigment.unpack(mix);
    if (part) theme.parts[part.name] = { h: part.h, v: part.v };
    if (light) theme.light = light;
    if (brush) { theme.brush = brush; paintings.forEach((p) => { p.strokes = null; ask(p, "now"); }); }
    apply(how);
  }

  // a picture as a file: { w, h, scene, seed, brush, clear }
  function wallpaper({ w, h, clear = false, ...rest }) {
    const scale = Math.max(w, h) / 1440, c = Object.assign(document.createElement("canvas"), { width: w, height: h }), W = w / scale, H = h / scale;
    const back = clear ? null : [...info.css["--ground"].slice(1).match(/../g).map((x) => parseInt(x, 16) / 255), 1];
    Painter.draw(c.getContext("2d"), Painter.compose({ w: W, h: H, bleed: "all", ...rest }), { w: W, h: H, scale, ramp, back });
    return c;
  }

  /* ---------- behaviour ---------- */
  let toastTimer;
  function toast(text) {
    let t = document.querySelector(".toast");
    if (!t) { t = Object.assign(document.createElement("div"), { className: "toast" }); t.setAttribute("role", "status"); document.body.append(t); }
    requestAnimationFrame(() => { t.textContent = text; t.classList.add("on"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("on"), 4200);
  }

  const parts = {
    ".painting": hang,
    'input[type="range"]'(i) {
      const wrap = Object.assign(document.createElement("span"), { className: "range" }), show = () => wrap.style.setProperty("--at", (i.value - i.min) / ((i.max || 100) - i.min));
      i.replaceWith(wrap);
      wrap.append(i);
      i.addEventListener("input", show);
      i.addEventListener("sync", show);
      show();
    },
    "[data-tabs]"(box) {
      const tabs = $$('[role="tab"]', box), panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
      const pick = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute("aria-selected", k === i); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; }); if (focus) tabs[i].focus(); };
      tabs.forEach((t, i) => { t.addEventListener("click", () => pick(i)); t.addEventListener("keydown", (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); pick((i + s + tabs.length) % tabs.length, true); } }); });
      pick(Math.max(0, tabs.findIndex((t) => t.getAttribute("aria-selected") === "true")));
    },
    "[data-carousel]"(box) {
      const track = box.querySelector(".track"), go = (d) => track.scrollBy({ left: d * track.clientWidth * 0.9, behavior: STILL ? "auto" : "smooth" });
      const [prev, next] = $$("[data-step]", box), ends = () => { prev.disabled = track.scrollLeft < 4; next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4; };
      prev.addEventListener("click", () => go(-1));
      next.addEventListener("click", () => go(1));
      track.addEventListener("scroll", ends, { passive: true });
      ends();
    },
    "[data-filter]"(box) { // buttons with data-show, items with data-kind
      const buttons = $$("[data-show]", box);
      buttons.forEach((b) => b.addEventListener("click", () => { buttons.forEach((o) => o.setAttribute("aria-pressed", o === b)); $$("[data-kind]", box).forEach((i) => { i.hidden = b.dataset.show !== "all" && i.dataset.kind !== b.dataset.show; }); }));
    },
    "[data-enlarge]"(b) { // opens the painting inside it, bigger
      b.addEventListener("click", () => {
        const from = b.querySelector(".painting"), d = Object.assign(document.createElement("dialog"), { className: "lightbox" });
        d.innerHTML = '<div class="painting"></div><p></p><button type="button" class="btn quiet">Close</button>';
        const big = d.querySelector(".painting");
        Object.assign(big.dataset, { scene: from.dataset.scene, seed: from.dataset.seed || 1 });
        d.querySelector("p").textContent = b.dataset.enlarge;
        document.body.append(d);
        d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("button")) d.close(); });
        d.addEventListener("close", () => { near.unobserve(big); sized.unobserve(big); paintings.delete(big); d.remove(); });
        d.showModal();
        hang(big);
      });
    },
    "[data-open]"(b) { b.addEventListener("click", () => document.querySelector(b.dataset.open)?.showModal()); },
    "[data-toast]"(b) { b.addEventListener("click", () => toast(b.dataset.toast)); },
    "[data-close]"(b) { b.addEventListener("click", () => b.closest(".notice")?.remove()); },
    "[data-count]"(box) { // minus and plus around a number field
      const i = box.querySelector("input"), [less, more] = $$("button", box);
      less.addEventListener("click", () => { i.stepDown(); i.dispatchEvent(new Event("input", { bubbles: true })); });
      more.addEventListener("click", () => { i.stepUp(); i.dispatchEvent(new Event("input", { bubbles: true })); });
    },
    "form[data-thanks]"(f) { // a stand-in until the form has somewhere to go: remove data-thanks and set action
      f.addEventListener("submit", (e) => { e.preventDefault(); toast(f.dataset.thanks); f.reset(); $$('input[type="range"]', f).forEach((i) => i.dispatchEvent(new Event("sync"))); });
    },
    ".menu"(m) { document.addEventListener("click", (e) => { if (m.open && (!m.contains(e.target) || e.target.closest("a, button"))) m.open = false; }); m.addEventListener("keydown", (e) => { if (e.key === "Escape") { m.open = false; m.querySelector("summary").focus(); } }); },
    ".nav"(n) {
      const b = n.querySelector(".nav-toggle");
      new ResizeObserver(() => { n.style.marginBottom = `${-14 - n.offsetHeight}px`; }).observe(n); // the menu opens over the page, not above it
      b?.addEventListener("click", () => b.setAttribute("aria-expanded", n.classList.toggle("open")));
      n.addEventListener("click", (e) => { if (e.target.closest("a")) { n.classList.remove("open"); b?.setAttribute("aria-expanded", "false"); } });
    },
  };
  // run again on any HTML you add later: WetPaint.start(element)
  const started = new WeakMap();
  function start(scope = document) {
    for (const q in parts) $$(q, scope).forEach((el) => { const done = started.get(el) || new Set(); if (done.has(q)) return; done.add(q); started.set(el, done); parts[q](el); });
  }

  document.addEventListener("DOMContentLoaded", () => { root.classList.toggle("no-paint", !Painter.ok); apply("now"); Painter.sprites(); start(); });
  document.fonts.ready.then(() => paintings.forEach((p) => { if (p.el.dataset.bare && p.strokes) { p.strokes = null; ask(p, "slow"); } }));
  return { theme, set, start, repaint, wallpaper, toast, get lowest() { return info.lowest; }, get css() { return info.css; } };
})();
