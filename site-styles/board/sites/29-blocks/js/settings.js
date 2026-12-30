/* Blockhead: the settings drawer. Optional. Any [data-settings] button opens it.
   When you're happy, press "Copy my settings", paste them into your <html> tag and remove this file. */
document.addEventListener("DOMContentLoaded", () => {
  const { theme, set, toast, DEFAULTS, FACES, NAVS, FLOORS, WIPES } = Blockhead, cap = (s) => s[0].toUpperCase() + s.slice(1);
  const NAMES = { munch: "Munch", tower: "Tower", cube: "Cube", "8-bit": "8-bit", mixed: "Mixed" };
  const seg = (name, list) => `<div class="seg">${list.map((v) => `<label><input type="radio" name="${name}" value="${v}">${NAMES[v] || cap(v)}</label>`).join("")}</div>`;
  const field = (label, body) => `<fieldset><legend>${label}</legend>${body}</fieldset>`;
  const range = (id, label, min, max, step) => `<label class="field">${label}<input type="range" name="${id}" min="${min}" max="${max}" step="${step}"></label>`;
  const box = document.createElement("aside");
  box.className = "drawer"; box.dataset.flat = ""; box.hidden = true; box.setAttribute("aria-label", "Settings");
  box.innerHTML = `<header><h3>Settings</h3><button type="button" class="btn small" data-shut>Close</button></header>
<form>
${field("Colours", seg("colour", ["many", "one"]))}
<div class="swatches" role="group" aria-label="Palettes">${Object.entries(Paint.PALETTES).map(([n, [f, p]]) => `<button type="button" data-name="${n}"><span style="background:${Paint.css(Paint.rgb(f))}">${p.map((c) => `<i style="background:${Paint.css(Paint.rgb(c))}"></i>`).join("")}</span>${n}</button>`).join("")}</div>
${range("hue", '<span data-hue>Twist the colours</span>', 0, 359, 1)}${range("strength", "Strength", 0, 100, 1)}
<label class="check switch"><input type="checkbox" role="switch" name="night">Lights off</label>
${field("Floor", seg("floor", ["mixed", ...Object.keys(FLOORS)]))}
${range("size", "Block size", 34, 110, 2)}
${field("Block face", seg("face", FACES))}
${field("Navigation", seg("nav", NAVS))}
${field("Going places", seg("wipe", Object.keys(WIPES)))}
${range("speed", "Speed", 0, 2, 0.1)}
</form>
<p class="hint" role="status"></p>
<div class="row"><button type="button" class="btn small" data-piece="1" data-roll>Surprise me</button><button type="button" class="btn small" data-reset>Reset</button><button type="button" class="link" data-copy-settings>Copy my settings</button></div>`;
  document.body.append(box);
  const form = box.querySelector("form"), openers = () => document.querySelectorAll("[data-settings]");
  const show = () => {
    for (const k in DEFAULTS) { const i = form.elements[k]; if (!i) continue; if (i.type === "checkbox") i.checked = theme[k]; else { i.value = theme[k]; if (i.type === "range") i.dispatchEvent(new Event("sync")); } }
    const one = theme.colour === "one"; box.querySelector(".swatches").hidden = one; box.querySelector("[data-hue]").textContent = one ? "Which colour" : "Twist the colours";
    form.elements.hue.style.setProperty("--track", one ? `linear-gradient(90deg, ${Array.from({ length: 25 }, (_, i) => Paint.css(Paint.rgb([0.72, 0.15, i * 15]))).join(", ")})` : "");
    box.querySelectorAll("[data-name]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.name === theme.palette));
    box.querySelector(".hint").textContent = `Lettering contrast is ${Blockhead.lowest.toFixed(1)} at its lowest. The standard is 4.5.`;
    try { localStorage.setItem("blockhead-theme", JSON.stringify(theme)); } catch { /* private window */ }
  };
  form.addEventListener("input", (e) => { const i = e.target; if (i.name === "wipe") { set({ wipe: i.value }); Blockhead.wipe(); } else set({ [i.name]: i.type === "checkbox" ? i.checked : i.value }); if (i.name === "colour") set({ hue: i.value === "one" ? 145 : 0 }); });
  form.addEventListener("submit", (e) => e.preventDefault());
  box.addEventListener("click", (e) => { const b = e.target.closest("[data-name]"); if (b) set({ palette: b.dataset.name, hue: 0 }); });
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  box.querySelector("[data-roll]").addEventListener("click", () => { const one = Math.random() < 0.3; set({ colour: one ? "one" : "many", palette: any(Object.keys(Paint.PALETTES)), hue: one ? Math.floor(Math.random() * 360) : Math.random() < 0.6 ? 0 : Math.floor(Math.random() * 360), strength: 100, night: Math.random() < 0.3, floor: any(Object.keys(FLOORS)), face: any(FACES), size: any([44, 56, 68, 84]) }); });
  box.querySelector("[data-reset]").addEventListener("click", () => set({ ...DEFAULTS }));
  box.querySelector("[data-copy-settings]").addEventListener("click", () => Blockhead.copy(Object.entries(theme).filter(([k, v]) => v !== DEFAULTS[k]).map(([k, v]) => `data-${k}="${v}"`).join(" ") || 'data-palette="Toybox"', "Copied. Paste it inside your <html> tag."));
  const toggle = (open) => { box.hidden = !open; openers().forEach((b) => b.setAttribute("aria-expanded", open)); if (open) box.querySelector("[data-shut]").focus({ preventScroll: true }); };
  document.addEventListener("click", (e) => { if (e.target.closest("[data-settings]")) toggle(box.hidden); });
  box.querySelector("[data-shut]").addEventListener("click", () => toggle(false));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) toggle(false); });
  document.addEventListener("blockhead", show);
  Blockhead.copy = async (text, done) => {
    try { await navigator.clipboard.writeText(text); } catch { const a = Object.assign(document.createElement("textarea"), { value: text }); document.body.append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); if (!ok) return toast("Your browser wouldn't let me copy that.", 1); }
    toast(done, 3);
  };
  Blockhead.start(box);
  let kept; try { kept = JSON.parse(localStorage.getItem("blockhead-theme")); } catch { /* private window */ }
  if (kept) set(kept); else show();
});
