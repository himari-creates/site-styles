/* This page only: the bench, the copy buttons and the clock. The kit doesn't need any of it. */
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], root = document.documentElement;
  const make = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const say = (t) => { $("#say").textContent = ""; requestAnimationFrame(() => { $("#say").textContent = t; }); };
  const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ---- copy ---- */
  async function copy(text, button) {
    try { await navigator.clipboard.writeText(text); } catch { const a = Object.assign(document.createElement("textarea"), { value: text }); a.style.cssText = "position:fixed;opacity:0"; document.body.append(a); a.select(); document.execCommand("copy"); a.remove(); button.focus(); }
    clearTimeout(button.t); button.textContent = "Copied"; say("Copied"); button.t = setTimeout(() => { button.textContent = "Copy"; }, 1600);
  }
  $$("[data-copy]").forEach((b) => b.addEventListener("click", () => copy($(b.dataset.copy).textContent, b)));

  /* ---- ready-made parts: the code is whatever is really in the page ---- */
  $$(".part").forEach((p) => {
    const live = $(".live", p), c = document.implementation.createHTMLDocument("").importNode(live, true); /* a spare document, so nothing loads */ $$("img", c).forEach((i) => { i.removeAttribute("data-picture"); i.setAttribute("src", "me.jpg"); });
    const code = c.innerHTML.trim().replace(/ data-sg=""/g, " data-sg").replace(/=""/g, ""), head = make(`<div class="part-head"><h3>${p.dataset.name}</h3><button class="copy" aria-label="Copy ${p.dataset.name.toLowerCase()} code">Copy</button></div>`);
    p.prepend(head); $("button", head).addEventListener("click", (e) => copy(code, e.currentTarget));
    $$('[role="tab"]', live).forEach((t, i, all) => { t.tabIndex = i ? -1 : 0; const pick = (n) => { all.forEach((x) => { x.setAttribute("aria-selected", x === n); x.tabIndex = x === n ? 0 : -1; }); n.focus(); }; t.addEventListener("click", () => pick(t)); t.addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick(all[(i + d + all.length) % all.length]); } }); });
    $$("nav a", live).forEach((a, i, all) => a.addEventListener("click", (e) => { e.preventDefault(); all.forEach((x) => x.removeAttribute("aria-current")); a.setAttribute("aria-current", "page"); }));
  });

  /* ---- the bench ---- */
  const TULIP = `<svg viewBox="0 0 100 100" aria-hidden="true">
  <path fill="#2f8f5c" d="M50 98C46 70 47 60 50 50c3 10 4 20 0 48z"/>
  <path fill="#2f8f5c" d="M49 80C30 82 20 72 14 58c18-2 32 6 35 22z"/>
  <path fill="#58a86a" d="M51 80c19 2 29-8 35-22-18-2-32 6-35 22z"/>
  <path fill="#c01f30" d="M49 52C30 50 22 32 28 12c12 6 20 18 21 40z"/>
  <path fill="#c01f30" d="M51 52c19-2 27-20 21-40-12 6-20 18-21 40z"/>
  <path fill="#e2566a" d="M50 52C38 36 40 18 50 4c10 14 12 32 0 48z"/>
</svg>`;
  const S = { kind: "window", cut: "quarries", ground: "quarries", glass: "antique", came: "", frame: "none", shape: "rect", paint: "none", palette: "sg-chartres", brand: "#5b4bd6", size: 60, lead: 5, accent: 22, cast: 80, words: "Hello", picture: "girl", src: "", ratio: "", svg: TULIP };
  const LEAD = { window: 5, button: 4, menu: 4, card: 3.4, words: 5, picture: 3, drawing: 5 }, SIZE = { window: 60, card: 16, words: 48, picture: 34, drawing: 54 };
  const KINDS = {
    window: ["Window", ["cut", "glass", "came", "frame", "shape", "paint", "palette", "dials"], () => `<div class="piece-window"></div>`],
    button: ["Button", ["glass", "came", "palette", "dials"], () => `<button class="sg-button">Book a table</button>`],
    menu: ["Menu", ["glass", "came", "palette", "dials"], () => `<nav class="sg-nav">\n  <a href="/" aria-current="page">Home</a>\n  <a href="/rooms">Rooms</a>\n  <a href="/food">Food</a>\n</nav>`],
    card: ["Card", ["came", "frame", "palette", "dials"], () => `<article class="sg-card">\n  <h3>Opening hours</h3>\n  <p>Tuesday to Sunday, ten until six.</p>\n</article>`],
    words: ["Words", ["ground", "glass", "came", "frame", "palette", "dials"], () => `<h2 class="piece-words">${esc(S.words || " ")}</h2>`],
    picture: ["Picture", ["glass", "came", "frame", "shape", "dials"], () => `<div class="piece-picture"><img alt=""></div>`],
    drawing: ["Drawing", ["ground", "glass", "came", "frame", "dials"], () => `<div class="piece-drawing">\n${S.svg}\n</div>`],
  };
  const DIALS = { size: ["Piece size", 14, 140, 1, ["window", "card", "words", "picture", "drawing"]], lead: ["Lead width", 1, 12, 0.5, Object.keys(LEAD)], accent: ["Mixed colour", 0, 100, 1, ["window", "words", "drawing"]], cast: ["Light below", 0, 100, 5, Object.keys(LEAD)] };

  function look() { // what the piece needs, as attributes
    const k = S.kind, on = KINDS[k][1], bare = ["words", "drawing"].includes(k) && S.ground === "none", v = [], cls = [], add = (n, x) => v.push(`${n}: ${x}`);
    if (on.includes("palette") && S.palette !== "sg-chartres") { cls.push(S.palette); if (S.palette === "sg-brand") add("--sg-brand", S.brand); }
    if (["words", "drawing"].includes(k) && S.ground !== "none") add("--sg-ground", S.ground);
    if (on.includes("glass") && S.glass !== "antique") add("--sg-glass", S.glass);
    if (S.came) add("--sg-came", S.came);
    if (on.includes("frame") && S.frame !== "none") add("--sg-frame-kind", S.frame);
    if (on.includes("shape") && S.shape !== "rect") add("--sg-shape", S.shape);
    if (on.includes("paint") && S.paint !== "none") add("--sg-paint", S.paint);
    if (!bare && DIALS.size[4].includes(k) && S.size !== (k === "card" ? 16 : 60)) add("--sg-size", S.size);
    if (S.lead !== { button: 4, menu: 4, card: 3.4 }[k] && !(S.lead === 5 && !["button", "menu", "card"].includes(k))) add("--sg-lead", S.lead);
    if (!bare && DIALS.accent[4].includes(k) && S.accent !== 22) add("--sg-accent", S.accent / 100);
    if (S.cast) add("--sg-cast", S.cast / 100);
    return { bare, sg: { window: S.cut, words: "letters", picture: "picture", drawing: "art" }[k] || "", cls, css: v.join("; ") };
  }
  const stage = $("#stage"), code = $("#code code");
  let piece;
  function build() {
    stage.replaceChildren(); piece = make(KINDS[S.kind][2]()); piece.dataset.base = piece.className; const img = $("img", piece); if (img) img.src = S.src || window.PICTURES.girl;
    if (S.kind === "picture") piece.style.setProperty("--ratio", S.ratio || 0.845); $$("a", piece).forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); $$("a", piece).forEach((x) => x.removeAttribute("aria-current")); a.setAttribute("aria-current", "page"); }));
    dress(); stage.append(piece);
  }
  function dress() {
    const L = look(), base = piece.dataset.base; for (const n of ["size", "accent"]) { const d = $(`[data-dial="${n}"]`); if (d && !d.hidden) d.style.display = L.bare ? "none" : ""; } piece.dataset.sg = L.sg; piece.className = [base, ...L.cls].join(" "); piece.style.cssText = L.css + (S.kind === "picture" ? `; --ratio: ${S.ratio || 0.845}` : "");
    const mine = [base.replace(/piece-\w+/, ""), ...L.cls].filter(Boolean).join(" "), at = (mine ? ` class="${mine}"` : "") + ` data-sg${L.sg ? `="${L.sg}"` : ""}` + (L.css ? ` style="${L.css}"` : "");
    let html = KINDS[S.kind][2]().replace(/ class="(piece-|sg-)[\w-]+"/, at); if (S.kind === "picture") html = html.replace("<img", '<img src="photo.jpg"'); if (S.kind === "drawing" && html.length > 1500) html = html.replace(/<svg[\s\S]*<\/svg>/, "  <svg>…your drawing…</svg>");
    code.textContent = html; $$("[data-set]", shelf).forEach((b) => { const [k, v] = b.dataset.set.split(":"); b.setAttribute("aria-pressed", k === "came" ? v === (S.came || getComputedStyle(piece).getPropertyValue("--sg-came").trim() || "lead") : S[k] === v); });
  }

  /* ---- the catalogue, which is also the controls ---- */
  const shelf = $("#shelf"), SET = [
    ["cut", "Cuts", "How the glass is divided up.", "quarries panes brick hex scales roundels crazy waves rays border band prairie lancets rose fanlight steps plain".split(" "), (v) => [v, `--sg-size: ${{ border: 13, prairie: 40, rose: 44, band: 60 }[v] || 30}; --sg-lead: 3; --sg-value: .5`]],
    ["ground", "Background", "What sits behind it. None leaves it see-through.", "none quarries panes brick hex scales crazy rays plain".split(" "), (v) => [v === "none" ? "" : v, v === "none" ? "display: none" : "--sg-size: 30; --sg-lead: 3; --sg-accent: 0"]],
    ["glass", "Glass", "The surface. It bends the light behind it.", "antique wavy cathedral hammered seedy ripple granite crackle opal drapery reeded chipped crown".split(" "), (v, i) => ["plain", `--sg-glass: ${v}; --sg-lead: 3; --sg-use: ${[1, 2, 3, 4, 5, 6][(i * 5 + 2) % 6]}`]],
    ["came", "Metal", "What holds the pieces together.", "lead tin copper brass iron white".split(" "), (v) => ["panes", `--sg-came: ${v}; --sg-lead: 6; --sg-size: 46; --sg-accent: .5`]],
    ["frame", "Frame", "What the window sits in.", "none stone oak iron".split(" "), (v) => ["quarries", `--sg-frame-kind: ${v}; --sg-frame: 14; --sg-size: 24; --sg-lead: 3`]],
    ["shape", "Shape", "Rect also follows any border-radius you set.", "rect round arch lancet ogee octagon quatrefoil shield".split(" "), (v) => ["border", `--sg-shape: ${v}; --sg-size: 9; --sg-lead: 2.4`]],
    ["paint", "Paint", "Brushed on, then fired. Small motifs go on quarries, panes and hexagons.", "none edge black daisy star leaf fleur".split(" "), (v) => ["quarries", `--sg-paint: ${v}; --sg-size: 46; --sg-lead: 3; --sg-colours: #e9dfb8; --sg-accent: 0`]],
    ["palette", "Colours", "One class sets all six, on a page, a section or one piece.", "chartres tudor tiffany prairie parlour sea blush clear brand".split(" ").map((v) => "sg-" + v), (v) => ["crazy", `--sg-size: 26; --sg-lead: 3; --sg-accent: .85; --sg-brand: var(--picked, ${S.brand})`, v]],
  ];
  for (const [key, title, note, list, how] of SET) {
    const s = make(`<section class="set" data-group="${key}"><h3>${title}</h3><p>${note}</p><div class="swatches"></div></section>`), box = $(".swatches", s);
    list.forEach((v, i) => { const [cut, css, cls = ""] = how(v, i), name = v.replace("sg-", "").replace("brand", "your own"); const b = make(`<button type="button" class="swatch" data-set="${key}:${v}"><i class="${cls}" ${cut ? `data-sg="${cut}"` : ""} style="${css}"></i><span>${name}</span></button>`); if (!cut) $("i", b).outerHTML = `<i style="border: 2px dashed var(--soft); border-radius: 3px"></i>`;
      b.addEventListener("click", () => { S[key] = v; if (key === "came" && v === "lead" && ["sg-chartres", "sg-tudor", "sg-clear", "sg-brand"].includes(S.palette)) S.came = ""; if (key === "palette") S.came = ""; dress(); }); box.append(b); });
    if (key === "palette") { const l = make(`<label class="brand"><input type="color" value="${S.brand}"> Your brand colour. The other five are worked out from it.</label>`); $("input", l).addEventListener("input", (e) => { S.brand = e.target.value; S.palette = "sg-brand"; S.came = ""; s.style.setProperty("--picked", S.brand); dress(); }); s.append(l); }
    shelf.append(s);
  }
  const dials = make(`<section class="set" data-group="dials"><h3>Sizes and light</h3><p>Also plain CSS variables, so media queries and hover work on them.</p><div class="dials"></div></section>`);
  for (const [k, [name, min, max, step]] of Object.entries(DIALS)) { const d = make(`<label class="dial" data-dial="${k}"><span>${name}</span><span class="sg-slider" data-sg><input type="range" min="${min}" max="${max}" step="${step}" value="${S[k]}"></span><output></output></label>`), i = $("input", d); i.addEventListener("input", () => { S[k] = +i.value; $("output", d).textContent = S[k] + (["accent", "cast"].includes(k) ? "%" : ""); dress(); }); $(".dials", dials).append(d); }
  shelf.prepend(dials);

  const extra = $("#extra");
  function choose(kind) {
    S.kind = kind; S.lead = LEAD[kind]; if (SIZE[kind]) S.size = SIZE[kind]; S.accent = kind === "window" ? 22 : kind === "words" || kind === "drawing" ? 0 : S.accent;
    $$("button", kinds).forEach((b) => b.setAttribute("aria-pressed", b.dataset.kind === kind)); $$("[data-group]", shelf).forEach((g) => { g.hidden = !KINDS[kind][1].includes(g.dataset.group); });
    $$("[data-dial]", dials).forEach((d) => { const k = d.dataset.dial; d.hidden = !DIALS[k][4].includes(kind); d.style.display = d.hidden ? "none" : ""; const i = $("input", d); i.value = S[k]; $("output", d).textContent = S[k] + (["accent", "cast"].includes(k) ? "%" : ""); });
    extra.replaceChildren();
    if (kind === "words") { const i = make(`<input type="text" maxlength="14" aria-label="Your words" value="${esc(S.words)}">`); i.addEventListener("input", () => { S.words = i.value; build(); }); extra.append(i); }
    if (kind === "picture") { const l = make(`<label class="pick">Use your own picture<input type="file" accept="image/*"></label>`), w = make(`<button class="copy" type="button">Swap to the wave</button>`), use = (src) => { const im = new Image(); im.onload = () => { S.src = src; S.ratio = (im.naturalWidth / im.naturalHeight).toFixed(3); build(); }; im.onerror = () => say("That file isn’t a picture this browser can open."); im.src = src; };
      $("input", l).addEventListener("change", (e) => { const f = e.target.files[0]; if (f) use(URL.createObjectURL(f)); }); w.addEventListener("click", () => { S.picture = S.picture === "girl" ? "wave" : "girl"; w.textContent = S.picture === "girl" ? "Swap to the wave" : "Swap to the portrait"; use(window.PICTURES[S.picture]); }); extra.append(l, w); }
    if (kind === "drawing") { const l = make(`<label class="pick">Use your own SVG<input type="file" accept=".svg,image/svg+xml"></label>`); $("input", l).addEventListener("change", async (e) => { const f = e.target.files[0]; if (!f) return; const d = new DOMParser().parseFromString(await f.text(), "image/svg+xml").documentElement; if (d.nodeName !== "svg") return say("That file isn’t an SVG."); $$("script, foreignObject, image, use", d).forEach((n) => n.remove()); [d, ...$$("*", d)].forEach((n) => [...n.attributes].forEach((a) => { if (/^on|href$/i.test(a.name)) n.removeAttribute(a.name); })); if (!d.hasAttribute("viewBox")) d.setAttribute("viewBox", `0 0 ${parseFloat(d.getAttribute("width")) || 100} ${parseFloat(d.getAttribute("height")) || 100}`); d.removeAttribute("width"); d.removeAttribute("height"); S.svg = d.outerHTML; build(); }); extra.append(l); }
    build();
  }
  const kinds = $(".kinds"); for (const [k, [name]] of Object.entries(KINDS)) { const b = make(`<button type="button" data-kind="${k}">${name}</button>`); b.addEventListener("click", () => choose(k)); kinds.append(b); }
  choose("window");

  /* ---- just the images ---- */
  const T = "antique wavy cathedral hammered seedy ripple granite crackle opal drapery reeded chipped".split(" "), TONE = ["#3568cc", "#c01f30", "#eeb23a", "#2f8f5c", "#7440a4", "#8fc0c2"], tiles = $("#tiles");
  const css = { glass: (n, c) => `background: url(kit/textures/${n}.webp) 0 0 / 300px, ${c};\nbackground-blend-mode: hard-light;`, lead: (n, c) => `background: url(kit/textures/lead-${n}.webp) 0 0 / 160px, url(kit/textures/antique.webp) 0 0 / 300px, ${c};\nbackground-blend-mode: normal, hard-light;`, edge: (n) => `border: 9px solid;\nborder-image: url(kit/textures/edge-${n}.webp) 18 / 9px stretch;`, frame: (n) => `border: 34px solid;\nborder-image: url(kit/textures/frame-${n}.webp) 68 / 34px stretch;` };
  [...T.map((n, i) => ["glass", n, TONE[i % 6]]), ...["quarries", "panes", "brick", "hex", "scales"].map((n, i) => ["lead", n, TONE[(i + 1) % 6]]), ...["lead", "copper", "brass"].map((n) => ["edge", n]), ...["stone", "oak", "iron"].map((n) => ["frame", n])].forEach(([k, n, c], i) => {
    const text = css[k](n, c), b = make(`<button type="button" class="swatch tile" aria-pressed="${!i}"><i></i><span>${{ glass: "", lead: "lead, ", edge: "edge, ", frame: "frame, " }[k]}${n}</span></button>`); $("i", b).style.cssText = text; b.addEventListener("click", () => { $$(".tile", tiles).forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#tile-code code").textContent = text; }); tiles.append(b); if (!i) $("#tile-code code").textContent = text;
  });

  /* ---- the clock ---- */
  const hour = $("#hour"), clock = (h) => { const m = Math.round((h % 1) * 60), H = Math.floor(h) % 24; if (H === 0 && !m) return "midnight"; if (H === 12 && !m) return "noon"; return `${H % 12 || 12}${m ? ":" + String(m).padStart(2, "0") : ""} ${H < 12 ? "am" : "pm"}`; };
  const tick = () => { const h = +hour.value; $("#hour-out").textContent = clock(h); hour.setAttribute("aria-valuetext", clock(h)); root.classList.toggle("night", h >= 20 || h < 6); window.StainedGlass?.setHour(h); };
  hour.addEventListener("input", tick); tick();
})();
