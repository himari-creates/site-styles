/* Only for index.html: the colour mixer, wallpaper tools and page builder. Your own pages don't need this file. */
(() => {
  const $ = (q) => document.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const { theme } = WetPaint, { PALETTES, PARTS, pack, shade, css } = Pigment;

  // keep clean copies of the HTML before anything touches it
  const main = $("#blocks"), blocks = $$("[data-block]"), order = [...main.children];
  const tidy = (el) => { const c = el.cloneNode(true); c.removeAttribute("data-block"); $$("[data-studio]", c).forEach((x) => x.remove()); return c.outerHTML.replace(/^ {4}/gm, "").replace(/\n\s*\n/g, "\n"); };
  const source = new Map(blocks.map((b) => [b, tidy(b)])), navSource = $(".nav").cloneNode(true);
  const save = (blob, name) => { const url = URL.createObjectURL(blob); Object.assign(document.createElement("a"), { href: url, download: name }).click(); setTimeout(() => URL.revokeObjectURL(url), 2000); };
  const copy = async (text, done) => {
    try { await navigator.clipboard.writeText(text); } catch {
      const a = Object.assign(document.createElement("textarea"), { value: text });
      document.body.append(a); a.select();
      const ok = document.execCommand("copy"); a.remove();
      if (!ok) return WetPaint.toast("Your browser wouldn't let me copy that.");
    }
    WetPaint.toast(done);
  };
  const attributes = () => { const mix = pack(theme.parts).join("-"), name = Object.keys(PALETTES).find((k) => PALETTES[k].join("-") === mix); return `${name ? `data-palette="${name}"` : `data-mix="${mix}"`} data-light="${theme.light}"`; };

  /* ---------- mixer ---------- */
  const NOTES = { wash: "Most of the picture.", shade: "Shadows, and the lettering.", light: "Highlights, and the bare canvas.", accent: "Small touches, and the buttons." };
  let pot = "wash";
  $("#pots").innerHTML = PARTS.map((k) => `<label><input type="radio" name="pot" value="${k}" ${k === pot ? "checked" : ""}><i style="--c:var(--${k})"></i><span>${k[0].toUpperCase()}${k.slice(1)}</span></label>`).join("");
  $("#palettes").innerHTML = Object.entries(PALETTES).map(([name, a]) => { const p = Pigment.unpack(a), c = [shade(p.wash, 0.72, 0.13), shade(p.shade, 0.5, 0.11), shade(p.light, 0.86, 0.09), shade(p.accent, 0.66, 0.18)]; return `<button type="button" data-name="${name}"><span>${c.map((x) => `<i style="--c:${css(x)}"></i>`).join("")}</span>${name}</button>`; }).join("");
  const put = (id, v) => { const i = $(id); i.value = v; i.dispatchEvent(new Event("sync")); };
  function show() {
    const p = theme.parts[pot], mix = pack(theme.parts).join("-");
    put("#hue", p.h % 360);
    put("#strength", p.v);
    $("#pot-note").textContent = NOTES[pot];
    $("#dusk").checked = theme.light === "dusk";
    $("#hue").parentNode.style.setProperty("--spectrum", `linear-gradient(90deg, ${Array.from({ length: 25 }, (_, i) => css(shade({ h: i * 15, v: Math.max(p.v, 40) }, 0.7, 0.14))).join(", ")})`);
    $$("#palettes button").forEach((b) => b.setAttribute("aria-pressed", PALETTES[b.dataset.name].join("-") === mix));
    $("#readable").textContent = `Lettering contrast: ${WetPaint.lowest.toFixed(1)} or better. The standard is 4.5.`;
    try { localStorage.setItem("wet-paint", JSON.stringify({ mix, light: theme.light })); } catch { /* private window */ }
  }
  document.addEventListener("wetpaint", show);
  $("#pots").addEventListener("change", (e) => { pot = e.target.value; show(); });
  let queued = false; // one repaint per frame, however fast the slider moves
  const live = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; WetPaint.set({ part: { name: pot, h: +$("#hue").value, v: +$("#strength").value } }, "now"); }); };
  $("#hue").addEventListener("input", live);
  $("#strength").addEventListener("input", live);
  $("#dusk").addEventListener("change", (e) => WetPaint.set({ light: e.target.checked ? "dusk" : "day" }));
  $("#palettes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) WetPaint.set({ palette: b.dataset.name }); });
  $("#shuffle").addEventListener("click", () => {
    const h = Math.random() * 360, near = (n) => (Math.random() - 0.5) * 2 * n, pick = (a) => a[Math.floor(Math.random() * a.length)], turn = (d, n) => (((h + d + near(n)) % 360) + 360) % 360, v = (a, b) => a + Math.random() * (b - a);
    WetPaint.set({ mix: [h, v(50, 90), turn(pick([-80, 70, -30, 40]), 15), v(45, 70), turn(pick([50, -60, 120, 180]), 20), v(45, 75), turn(pick([180, 150, -140, 100]), 20), v(75, 100)].map(Math.round) });
  });
  $("#copy-mix").addEventListener("click", () => copy(attributes(), "Copied. Paste it inside the <html> tag of your page."));

  const mixer = $("#mixer"), opener = $("#mixer-open");
  const toggle = (open) => { mixer.hidden = !open; opener.setAttribute("aria-expanded", open); };
  opener.addEventListener("click", () => toggle(mixer.hidden));
  $("#mixer-close").addEventListener("click", () => { toggle(false); opener.focus(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !mixer.hidden && !document.querySelector("dialog[open]")) toggle(false); });

  /* ---------- wallpaper ---------- */
  const wall = $("#wall"), NAMES = { water: "Water", meadow: "Meadow", sky: "Sky", garden: "Garden", sunrise: "Sunrise", willow: "Willow" };
  $("#scenes").innerHTML = Painter.SCENES.map((s) => `<button type="button" data-scene-name="${s}" aria-pressed="${s === wall.dataset.scene}">${NAMES[s] || s}</button>`).join("");
  $("#scenes").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; $$("#scenes button").forEach((o) => o.setAttribute("aria-pressed", o === b)); wall.dataset.scene = b.dataset.sceneName; WetPaint.repaint(wall); });
  $("#wall-again").addEventListener("click", () => { wall.dataset.seed = 1 + Math.floor(Math.random() * 9999); WetPaint.repaint(wall); });
  let brushing = false;
  $("#wall-brush").addEventListener("input", (e) => { wall.dataset.brush = e.target.value; if (brushing) return; brushing = true; requestAnimationFrame(() => { brushing = false; WetPaint.repaint(wall, "now"); }); });
  $("#wall-hero").addEventListener("click", () => { const hero = $(".hero > .painting"); for (const k of ["scene", "seed", "brush"]) if (wall.dataset[k]) hero.dataset[k] = wall.dataset[k]; const b = $(".hero"); source.set(b, source.get(b).replace(/data-scene="[^"]*" data-seed="[^"]*"( data-brush="[^"]*")?/, `data-scene="${wall.dataset.scene}" data-seed="${wall.dataset.seed}"${wall.dataset.brush ? ` data-brush="${wall.dataset.brush}"` : ""}`)); WetPaint.repaint(hero); $("#top").scrollIntoView(); });
  $("#wall-save").addEventListener("click", () => {
    const [w, h] = $("#wall-size").value.split("x").map(Number), d = wall.dataset;
    WetPaint.wallpaper({ w, h, scene: d.scene, seed: +d.seed, brush: +d.brush || 1 }).toBlob((b) => { save(b, `wet-paint-${d.scene}-${w}x${h}.png`); WetPaint.toast("Saved. It's in your downloads."); });
  });

  /* ---------- builder ---------- */
  blocks.forEach((b) => { // a small "copy" link on every block
    const bar = Object.assign(document.createElement("div"), { className: "block-bar" }), c = Object.assign(document.createElement("button"), { type: "button", className: b.id === "top" ? "btn quiet small" : "link", textContent: "Copy this block" });
    c.setAttribute("aria-label", `Copy the ${b.dataset.block} block`);
    c.addEventListener("click", () => copy(source.get(b), `${b.dataset.block} copied. Paste it into any page that uses the template.`));
    bar.append(c);
    b.prepend(bar);
  });
  const list = $("#builder");
  const current = () => $$("[data-block]", main);
  function build() {
    const all = current();
    list.replaceChildren(...all.map((b, i) => {
      const li = document.createElement("li"), name = b.dataset.block;
      li.innerHTML = `<label class="check"><input type="checkbox" ${b.hidden ? "" : "checked"}>${name}</label><button type="button" class="link" aria-label="Move ${name} up" ${i ? "" : "disabled"}>Up</button><button type="button" class="link" aria-label="Move ${name} down" ${i < all.length - 1 ? "" : "disabled"}>Down</button>`;
      const [up, down] = $$("button", li), move = (d) => { const o = all[i + d], y = list.getBoundingClientRect().top; d < 0 ? o.before(b) : o.after(b); build(); scrollBy({ top: list.getBoundingClientRect().top - y, behavior: "instant" }); $$("li", list)[i + d].querySelectorAll("button")[d < 0 ? 0 : 1].focus({ preventScroll: true }); };
      li.querySelector("input").addEventListener("change", (e) => { const y = list.getBoundingClientRect().top; b.hidden = !e.target.checked; scrollBy({ top: list.getBoundingClientRect().top - y, behavior: "instant" }); });
      up.addEventListener("click", () => move(-1));
      down.addEventListener("click", () => move(1));
      return li;
    }));
  }
  build();
  $("#reset").addEventListener("click", () => { blocks.forEach((b) => { b.hidden = false; }); main.append(...order); build(); $("#build").scrollIntoView(); });

  function page() {
    const kept = current().filter((b) => !b.hidden), ids = new Set(kept.map((b) => b.id)), nav = navSource.cloneNode(true);
    $$("[data-studio]", nav).forEach((x) => (x.closest("li") || x).remove());
    nav.querySelector("ul").innerHTML = kept.filter((b) => ["cards", "gallery", "prices", "questions", "contact"].includes(b.id)).map((b) => `\n      <li><a href="#${b.id}">${b.dataset.block}</a></li>`).join("") + "\n    ";
    const doc = new DOMParser().parseFromString(kept.map((b) => source.get(b)).join("\n\n"), "text/html");
    $$('a[href^="#"]', doc).forEach((a) => { const id = a.getAttribute("href").slice(1); if (id && !ids.has(id)) a.setAttribute("href", "#"); }); // no links to blocks you left out
    return `<!doctype html>\n<html lang="en" ${attributes()}>\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>My page</title>\n  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">\n  <link rel="stylesheet" href="css/wet-paint.css">\n</head>\n<body>\n${nav.outerHTML}\n\n<main>\n${doc.body.innerHTML.trim()}\n</main>\n\n<script src="js/colour.js"><\/script>\n<script src="js/painter.js"><\/script>\n<script src="js/wet-paint.js"><\/script>\n</body>\n</html>\n`;
  }
  $("#download").addEventListener("click", () => { save(new Blob([page()], { type: "text/html" }), "my-page.html"); WetPaint.toast("Downloaded. Move my-page.html into the wet-paint folder."); });
  window.Studio = { page };

  document.addEventListener("DOMContentLoaded", () => {
    $("#hue").parentNode.classList.add("spectrum");
    let kept; try { kept = JSON.parse(localStorage.getItem("wet-paint")); } catch { /* private window */ }
    const mix = Pigment.read(kept?.mix);
    if (mix) WetPaint.set({ mix, light: kept.light === "dusk" ? "dusk" : "day" }, "now"); else show();
  });
})();
