/* Only for index.html: the demo word, floor picker, chart, copy buttons and countdown. Your own pages don't need this file. */
document.addEventListener("DOMContentLoaded", () => {
  const $ = (q) => document.querySelector(q), $$ = (q) => [...document.querySelectorAll(q)];
  // give every part a title and a button that copies its HTML, before anything else changes it
  $$("[data-part]").forEach((p) => {
    const html = p.innerHTML.trim(), h = document.createElement("header"), b = Object.assign(document.createElement("button"), { type: "button", className: "link", textContent: "Copy" });
    b.setAttribute("aria-label", `Copy the HTML for ${p.dataset.part}`);
    b.addEventListener("click", () => Blockhead.copy(html, `${p.dataset.part} copied.`));
    h.append(Object.assign(document.createElement("h3"), { textContent: p.dataset.part }), b);
    p.prepend(h);
  });
  $("#floor-list").innerHTML = ["swell", "city", "ripple", "flip", "pieces", "stairs", "maze", "plain"].map((f, i) => `<button type="button" class="btn" data-choose="${f}" data-piece="${1 + (i % 6)}" aria-pressed="${f === "pieces"}">${f[0].toUpperCase()}${f.slice(1)}</button>`).join("");
  $("#floor-list").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (Blockhead.theme.floor !== "mixed") Blockhead.set({ floor: "mixed" });
    $("#floors").dataset.floor = b.dataset.choose;
    $$("#floor-list button").forEach((o) => o.setAttribute("aria-pressed", o === b));
  });
  $("#demo-input").addEventListener("input", (e) => Blockhead.cluster("#demo-word")?.set(e.target.value.trim() || "?"));
  $("#chart-week").addEventListener("change", (e) => Blockhead.cluster("#chart")?.set(e.target.value));
  const meter = $("[data-meter]");
  $("[data-fill]").addEventListener("click", () => { const v = +meter.dataset.meter; if (v >= 100) return; meter.fill(v + 10); if (v + 10 >= 100) setTimeout(() => meter.fill(0), 900); });
  // counts down while you look at it
  let n = 9, seen = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }, { threshold: 0.6 }).observe($("#countdown"));
  setInterval(() => {
    if (!seen || Blockhead.still || document.hidden) return;
    n = n > 0 ? n - 1 : 9;
    Blockhead.cluster("#countdown")?.set(n);
    $("#count-says").textContent = n === 0 ? "Nothing happens at zero. We checked." : n < 4 ? "No pressure." : "There's no coin slot. Just press the button.";
  }, 1300);
});
