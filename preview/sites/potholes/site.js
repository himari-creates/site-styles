const main = document.querySelector("main"),
  key = "millbrook.office.1";
const seed = [
  ["The Grand Crater", "18 Mill Pond Road", 14, 2],
  ["Axle Rose", "Market Street by the bakery", 12, 1],
  ["Bottomless Bob", "7 Willow Bend", 10, 0],
  ["Splash Mountain", "Bridge Lane at Dock Street", 9, 2],
  ["", "Elm Street by the school", 8, 1],
  ["The Soup Bowl", "45 Orchard Drive", 7, 0],
  ["Sir Dips-a-Lot", "90 Main Street", 6, 1],
  ["", "22 Church Lane", 5, 0],
  ["Little Dipper", "5 Maple Court", 4, 2],
  ["The Biscuit Tin", "8 Station Road", 8, 3],
  ["Lake Louise", "11 Birch Street", 11, 3],
  ["The Moon", "Library parking entrance", 5, 3],
  ["Gravel Goblin", "3 Oak Avenue", 6, 3],
  ["Old Faithful", "26 Cedar Street", 7, 3],
  ["Puddle Duck", "6 Water Street", 4, 3],
];
const date = (n = 0) =>
  new Date(Date.now() - 86400000 * n).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
let records =
  JSON.parse(localStorage.getItem(key) || "null") ||
  seed.map(([name, place, depth, state], i) => ({
    name,
    place,
    depth,
    id: 326 - i,
    log: ["Reported", "Inspected", "Scheduled", "Filled"]
      .slice(0, state + 1)
      .map((s, j) => [s, date(i + 6 - j * 2)]),
  }));
function save() {
  localStorage.setItem(key, JSON.stringify(records));
}
save();
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const statusOf = (r) => r.log.at(-1)[0],
  filled = (r) => statusOf(r) === "Filled",
  titleOf = (r) => esc(r.name || "Unnamed pothole");
const places = [
  ["", "Home"],
  ["rankings", "Worst holes"],
  ["mine", "My reports"],
  ["filled", "Hall of fame"],
];
const art = [
  `<path fill="#ffbc32" d="M31 28H10Q8 66 46 65M89 28h21Q110 66 74 65"/><path fill="#fff9de" d="M31 38H21Q25 54 38 54M89 38h10Q95 54 82 54"/><path fill="#ffba2a" d="M53 65h14v18l16 7H37l16-7Z"/><path fill="#ffce42" d="M28 17H92Q91 73 60 74Q29 73 28 17Z"/><path fill="#ed8b22" stroke="none" d="M81 21Q82 53 63 71Q87 68 90 21"/><rect x="24" y="12" width="72" height="11" rx="5" fill="#ffdf51"/><path fill="#fff9de" d="m60 30 5 10 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z" stroke-width="3"/><rect x="32" y="89" width="56" height="15" rx="3" fill="#14756e"/><path d="M51 97h18"/>`,
  `<path fill="#ed962c" d="M9 89V23Q9 17 15 17H44L54 28H99V89Z"/><path fill="#fff9de" d="m21 70 5-48 65-10 5 62Z"/><path fill="#ffcd41" d="M10 90 16 41H108L98 90Z"/><path stroke-width="16" d="m82 78 22 24"/><path stroke="#e35029" stroke-width="8" d="m82 78 22 24"/><circle fill="#14756e" cx="67" cy="62" r="27"/><circle fill="#b9ebd8" cx="67" cy="62" r="19"/><path stroke="#fff" d="m55 62 10-10"/>`,
  `<path fill="#eb5428" d="m13 104 21-67 47 46Z"/><path fill="#ffdf51" d="m25 66 20 28 20-6-34-40Z"/><ellipse cx="57" cy="60" rx="13" ry="33" transform="rotate(-46 57 60)" fill="#ff9a3e"/><path fill="none" d="M57 58Q65 30 51 14m17 49q31-20 40-6M65 44q25-10 21-26"/><path fill="#14756e" d="m70 9 9 8-9 10-9-8Zm20 60 15 3-3 12-14-4Z"/><path fill="#ffcf32" d="m100 19 4 9 10 1-8 7 2 10-9-5-10 4 3-10-7-7 10-1Z"/><path stroke="#d83c25" stroke-width="7" d="m27 15 5 9m72 70 6 6"/>`,
];
function icon(i) {
  return `<svg aria-hidden="true" viewBox="0 0 120 116" stroke="#082f34" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="60" cy="106" rx="46" ry="6" fill="#e3c88c" stroke="none"/>${art[i]}</svg>`;
}
const frog = `<img src="inspector.svg" alt="Millbrook’s frog road inspector measuring a pothole">`;
const reportLink =
  '<a class="k-button red" href="#report">Report a pothole</a>';
function home() {
  return `<header class="hero"><div><h1 class="k-title">Pothole <br>Office</h1><p class="k-lead">Spot a hole in Millbrook? Give it a name, report its depth and track the fix.</p>${reportLink}</div><a class="inspector" href="#report" aria-label="Report a pothole with the inspector">${frog}</a></header>
<section class="services">${["Worst holes", "My reports", "Hall of fame"].map((s, i) => `<a class="k-card" href="#${places[i + 1][0]}">${icon(i)}<div><h2 class="k-title">${s}</h2><p>${["Ranked by depth", "Track your holes", "Celebrate fixes"][i]}</p></div></a>`).join("")}</section>`;
}
const heading = (s) => `<h1 class="k-title">${s}</h1>`;
const privacy =
  '<p class="privacy">Reports stay in this browser. Nothing is sent to the town.</p>';
const nameField =
  '<label class="k-field">Pothole name (optional)<input name="nickname" maxlength="45" placeholder="The Big Dip"></label>';
function report() {
  return `<section class="formpage"><div>${heading("Report a pothole")}<p>Estimate from a safe spot off the road.</p>${frog}</div><form id="report" class="k-card k-stack" novalidate><label class="k-field">Street address or landmark<input name="place" maxlength="95" placeholder="12 Main Street by the bus stop"></label><div class="k-slider"><label for="depth">Estimated depth</label><output for="depth">5 inches</output><div class="ruler" aria-hidden="true"><div><i></i></div></div></div>${nameField}<button class="k-button red">File my report</button>${privacy}</form></section>`;
}
function rows(list, rank = false) {
  if (rank && !list.length)
    return "<p>Every reported hole has been filled!</p>" + reportLink;
  return list
    .map(
      (r, i) =>
        `<a class="record k-card" href="#case-${r.id}">${rank ? `<strong>#${i + 1}</strong>` : ""}<div><h3 class="k-title">${titleOf(r)}</h3><span>${esc(r.place)}</span></div><b>${r.depth} in</b><span class="k-badge">${statusOf(r)}</span></a>`,
    )
    .join("");
}
function mine() {
  let own = records.filter((r) => r.mine || r.follow);
  return `${heading("My reports")}<form class="brass lookup" id="lookup"><label class="k-field"><input aria-label="Search all reports" placeholder="Street, name or report number" name="query"></label><button class="k-button">Find a report</button></form><div id="matches"></div><h2 class="k-title sub">Filed or followed</h2>${own.length ? rows(own) : "<p>No saved reports yet. Find a hole to follow or file your own.</p>"}${reportLink}${privacy}`;
}
function hall() {
  return `${heading("Hall of fame")}<p>Fresh asphalt for Millbrook. Give a cheer for a filled pothole!</p><section class="gallery">${records
    .filter(filled)
    .map(
      (r) =>
        `<article class="k-card">${icon(2)}<a href="#case-${r.id}"><h3 class="k-title">${titleOf(r)}</h3>${esc(r.place)}</a><p>Filled ${r.log.at(-1)[1]}</p><button class="k-button" data-cheer="${r.id}">Celebrate</button></article>`,
    )
    .join("")}</section>`;
}
function file(r) {
  return `<section class="file"><div>${heading("Report #" + r.id)}<p>${r.mine ? "Filed by you" : "Millbrook road register"}</p><div class="k-row"><a href="#mine" class="k-button">My reports</a>${!r.mine ? `<button class="k-button k-second" id="follow">${r.follow ? "Unfollow" : "Follow report"}</button>` : ""}</div></div><article class="k-card k-stack"><h2 class="k-title sub">${titleOf(r)}</h2><div>${esc(r.place)}<br>${r.depth} inch${r.depth === 1 ? "" : "es"} deep</div>${!r.name || r.mine ? `<details class="k-fold"><summary>${r.name ? "Rename" : "Name this pothole"}</summary><form class="k-stack" id="rename"><label class="k-field">Pothole name<input name="nickname" value="${esc(r.name)}" maxlength="45"></label><button class="k-button">Save name</button></form></details>` : ""}<h3 class="k-title">Repair history</h3><div>${r.log.map(([s, d]) => `<div class="event"><b>${s}</b><span>${d}</span></div>`).join("")}</div>${filled(r) ? `<button class="k-button" data-cheer="${r.id}">Celebrate</button>` : `<details class="k-fold"><summary>Has it been filled?</summary><p>Confirm only if you’ve seen the repair. This moves the report to the Hall of fame on this device.</p><button id="fill" class="k-button">Confirm repair</button></details>`}${privacy}</article></section>`;
}
function search(query) {
  let q = query.trim().toLowerCase(),
    list = records.filter((r) =>
      [r.name, r.place, "#" + r.id].some((s) => s.toLowerCase().includes(q)),
    );
  main.querySelector("#matches").innerHTML = list.length
    ? rows(list)
    : "<p>No matching report. Try the street name alone.</p>";
}
let active;
function render(hash) {
  active = records.find((r) => hash === "case-" + r.id);
  let content = active
    ? file(active)
    : hash === "report"
      ? report()
      : hash === "rankings"
        ? heading("Worst holes") +
          "<p>Open potholes, deepest first. Pick one to see its history or give it a name.</p>" +
          rows(
            records.filter((r) => !filled(r)).sort((a, b) => b.depth - a.depth),
            true,
          )
        : hash === "mine"
          ? mine()
          : hash === "filled"
            ? hall()
            : home();
  main.innerHTML = `<nav class="k-card top"><a class="brand" href="#" data-home>Town of Millbrook</a><div class="k-menu">${places.map(([p, s]) => `<a href="#${p}" ${hash === p ? 'aria-current="page"' : ""}>${s}</a>`).join("")}</div></nav><div class="page">${content}</div>`;
  if (hash === "report") {
    const surface = main.querySelector(".ruler");
    const range = adjust(
      surface,
      "Estimated depth in inches",
      (inches, input) => {
        surface.style.setProperty("--reading", ((inches - 1) / 35) * 100 + "%");
        const value = inches + (inches === 1 ? " inch" : " inches");
        main.querySelector("output").textContent = value;
        input.setAttribute("aria-valuetext", value);
      },
      {
        min: 1,
        max: 36,
        value: 5,
        at: (x) => (x * surface.clientWidth - 18) / (surface.clientWidth - 36),
      },
    );
    range.id = range.name = "depth";
  }
  if (hash === "mine" && history.state?.query !== undefined) {
    main.querySelector("[name=query]").value = history.state.query;
    search(history.state.query);
  }
  return {
    title:
      main.querySelector("h1").innerText.replace("\n", " ") + " | Millbrook",
    focus: main.querySelector("h1"),
  };
}
const go = routes(render);
main.onsubmit = (e) => {
  e.preventDefault();
  let f = e.target,
    name = f.elements.nickname?.value.trim(),
    place = f.elements.place?.value.trim();
  if (f.id === "lookup") {
    const query = f.elements.query.value;
    history.replaceState({ ...history.state, query }, "");
    search(query);
    return;
  }
  if (f.id === "rename") {
    if (!name) return notice("Enter a name for this pothole.");
    active.name = name;
    save();
    render(location.hash.slice(1));
    news("Name saved.");
    return;
  }
  if (!place) {
    f.elements.place.focus();
    return notice(
      "Add a street address or landmark so you can find this hole again.",
    );
  }
  let id = records[0].id + 1;
  records.unshift({
    id,
    name,
    place,
    depth: +f.elements.depth.value,
    mine: true,
    log: [["Reported", date()]],
  });
  save();
  go("case-" + id);
  news("Report #" + id + " saved in My reports.");
};
function cheer() {
  news("Three cheers for smoother roads!");
  if (Kit.still) return;
  for (let i = 0; i < 80; i++) {
    let bit = document.createElement("i");
    bit.style.cssText =
      "position:fixed;pointer-events:none;z-index:30;width:11px;height:20px;top:-25px;left:" +
      Math.random() * 100 +
      "%;background:" +
      ["#d83c25", "#14756e", "#fff9de", "#f48a27"][i % 4];
    document.body.append(bit);
    bit.animate(
      [
        { transform: "none" },
        { transform: "translate(60px,110vh) rotate(680deg)" },
      ],
      { duration: 1300 + Math.random() * 1100, delay: Math.random() * 400 },
    ).onfinish = () => bit.remove();
  }
}
main.onclick = (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.cheer) cheer();
  if (b.id === "follow" || b.id === "fill") {
    if (b.id === "follow") active.follow = !active.follow;
    else active.log.push(["Filled", date()]);
    save();
    render(location.hash.slice(1));
    if (b.id === "fill") cheer();
    else
      news(active.follow ? "Saved in My reports." : "Removed from My reports.");
  }
};
