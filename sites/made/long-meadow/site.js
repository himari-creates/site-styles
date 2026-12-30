const main = document.querySelector("main"),
  dock = document.querySelector("nav");
const places = [
  ["", "Home", "home"],
  ["pitches", "Pitches", "tent"],
  ["weather", "Weather", "sun"],
  ["lake", "Lake", "boat"],
  ["book", "Book", "calendar"],
];
dock.insertAdjacentHTML(
  "afterbegin",
  places
    .map(
      ([key, name, icon]) =>
        `<a href="#${key}"><i data-icon="${icon}" ${key === "book" ? 'data-tint="land"' : ""}></i><span>${name}</span></a>`,
    )
    .join(""),
);
const tent =
  '<img class="tent" src="tent.png" alt="Orange ridge tent with a lantern and a packed rucksack">';
const boat = '<img class="boat" src="boat.svg" alt="Sailing on the lake">';
const badge = (icon, n, label) =>
  `<a href="#weather" class="k-now" title="Sample conditions · Open forecast"><i data-icon="${icon}"></i><p><b>${n}°C</b>${label}</p></a>`;
const days = [
  ["sun", "Clear", 23, 19, 5, 4, "Calm"],
  ["wind", "Breezy", 20, 18, 14, 3, "Choppy"],
  ["cloud", "Cloudy", 18, 17, 8, 2, "Ripples"],
  ["sun", "Clear", 22, 18, 4, 4, "Calm"],
];
let day = Number(sessionStorage.getItem("meadow.forecast")) || 0;
if (day)
  Aero.set({ wind: days[day][4] / 16, cloud: [0.22, 0.48, 0.95, 0.1][day] });
function home() {
  const [icon, label, temp, water] = days[day];
  return `<section class="view">
<div class="hud"><div class="k-clock"></div>${badge(icon, temp, label)}${badge("wave", water, "Lake")}</div>
<div class="intro"><h1 class="k-title">Long Meadow</h1><p class="k-lead">Twenty pitches beside the lake.</p><a class="k-button" href="#pitches">Choose a pitch</a></div>
<a class="camp" href="#pitches">${tent}</a><a href="#lake" class="sail">${boat}</a></section>`;
}
const groups = ["Lakeside", "Willow row", "Open meadow", "Orchard"];
const notes = [
  "At the quiet end of the jetty",
  "A clear view across the bay",
  "Beside the little pebble beach",
  "Reeds just beyond the tent",
  "Closest to the canoe launch",
  "Morning shade under a willow",
  "A short walk to the tap",
  "A hedge shelters the west side",
  "Faces the evening sun",
  "At the end of the footbridge",
  "Close to the wash house",
  "A level spot for two tents",
  "Open views of the ridge",
  "Wildflowers along the fence",
  "Next to the picnic tables",
  "Beside the old pear tree",
  "Dappled shade until noon",
  "Nearest the parking gate",
  "A sunny patch by the apples",
  "Tucked into the far corner",
];
const get = (k) => JSON.parse(localStorage.getItem("meadow." + k) || "null");
const save = (k, v) => localStorage.setItem("meadow." + k, JSON.stringify(v));
let pitch = get("pitch") || 1,
  draft = get("draft") || {},
  stay = get("stay");
const group = () => Math.floor((pitch - 1) / 5),
  rate = () => [32, 28, 24, 26][group()];
const card = (s, cls = "") =>
  `<article class="k-card ${cls}" ${cls === "details" ? 'aria-live="polite"' : ""}>${s}</article>`;
const action = (link, label) =>
  `<a class="k-button" href="#${link}">${label}</a>`;
const heading = (t) => `<h1 class="k-title">${t}</h1>`;
const choice = (title, key, values, value) =>
  `<fieldset class="k-choice"><legend>${title}</legend><div>${values.map((v) => `<label><input type="radio" name="${key}" value="${v}" ${v == value ? "checked" : ""}>${v}</label>`).join("")}</div></fieldset>`;
function detail() {
  return `<h2 class="k-title">Pitch ${pitch}</h2><strong>${groups[group()]} · £${rate()} per night</strong><p>${notes[pitch - 1]}. Room for up to four people.</p>${action("book", "Book pitch " + pitch)}`;
}
function pitches() {
  return `<div class="mapPage"><div>${heading("Choose a pitch")}<div class="field">${notes.map((_, i) => `<button class="k-orb" data-pitch="${i + 1}" aria-label="Pitch ${i + 1}, ${groups[Math.floor(i / 5)]}" aria-pressed="${pitch === i + 1}"><img src="tent.png" alt="" style="--h:${[0, 151, 62, 295][Math.floor(i / 5)]}deg">${i + 1}</button>`).join("")}</div></div>${card(detail(), "details")}</div>`;
}
function readings() {
  const [, label, temp, water, wind, vis, waves] = days[day];
  return `<h2 class="k-title">${waves} · ${water}°C</h2><p>Visibility ${vis} m in the shallows. ${label} skies, ${temp}°C on shore and a ${wind} mph westerly wind.</p><p>Sample forecast. Check conditions at the jetty before entering the water.</p>`;
}
function weather() {
  return `<div class="forecast">${heading("Weather & water")}${card(`<div class="k-days" aria-label="Sample forecast">${days.map(([icon, label, t], i) => `<button aria-pressed="${i === day}" data-air='{"wind":${days[i][4] / 16},"cloud":${[0.22, 0.48, 0.95, 0.1][i]}}'><b>${i ? new Date(Date.now() + i * 86400000).toLocaleDateString("en-GB", { weekday: "short" }) : "Today"}</b><i data-icon="${icon}"></i>${label}<span>${t}°C</span></button>`).join("")}</div><div id="readings">${readings()}</div>`)} </div><div class="weatherClock"><div class="k-clock"></div></div>`;
}
const activities = {
  Sailing: [
    "Sail the bay",
    "Meet at the jetty at 10 am for an hour with a sailing instructor. Two people share a dinghy.",
    "£18 each, including buoyancy aids.",
  ],
  Canoeing: [
    "Paddle to the reeds",
    "Pick up a two-seat canoe at the boathouse between 9 am and 4 pm. Follow the west bank to Willow Cove.",
    "£12 per canoe for an hour, including buoyancy aids.",
  ],
  Swimming: [
    "Swim by the beach",
    "The marked swimming area starts at the pebble beach beside pitch 3. Stay inside the floats and swim with a friend.",
    "Free for campers. There is no lifeguard.",
  ],
  Snorkelling: [
    "Explore the shallows",
    "Join the 11 am guided snorkel from the pebble beach. Look for shoals of perch among the pondweed.",
    "£8 per person for 30 minutes. Masks and fins included.",
  ],
  Diving: [
    "Dive the old jetty",
    "Certified divers can join a guide at the boathouse at 2 pm. The old jetty posts reach down six metres.",
    "£35 per diver. Bring your certification and equipment.",
  ],
};
function activity(key) {
  const [title, body, cost] = activities[key];
  return `<h2 class="k-title">${title}</h2><p>${body}</p><p>${cost}</p>`;
}
function lake(deep) {
  const keys = Object.keys(activities).slice(...(deep ? [3] : [0, 3]));
  const last = sessionStorage.getItem(deep ? "meadow.under" : "meadow.lake");
  const selected = keys.includes(last) ? last : keys[0];
  return `<div class="outing">${heading(deep ? "Under the lake" : "On the lake")}${card(choice("Activities", "activity", keys, selected) + '<div id="activity">' + activity(selected) + "</div>" + action(deep ? "lake" : "under", deep ? "Back to the surface" : "Explore underwater"))}</div>${deep ? '<div class="shoal"><img src="perch.svg" alt="Perch"><img src="perch.svg" alt=""><img src="perch.svg" alt=""></div>' : '<div class="lakeBoat">' + boat + "</div>"}`;
}
const date = (d) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
const today = () => date(new Date());
const nights = () =>
  Math.round((Date.parse(draft.leave) - Date.parse(draft.arrive)) / 86400000);
function price() {
  let n = nights();
  return n > 0
    ? `${n} night${n === 1 ? "" : "s"} for ${draft.guests || 2} · £${rate() * n}`
    : `£${rate()} per night`;
}
function book() {
  return `<div class="booking"><div>${heading("Book a stay")}<div class="bookTent">${tent}</div></div>
<form class="k-card" novalidate><div class="bookingHead"><h2 class="k-title">Pitch ${pitch}</h2><a class="k-button k-second" href="#pitches">Change pitch</a></div>
<p>${groups[group()]} · ${notes[pitch - 1]}.</p>
<div class="dates">${["arrive", "leave"].map((k, i) => `<label class="k-field">${i ? "Departure" : "Arrival"}<input type="date" min="${today()}" name="${k}" value="${draft[k] || ""}" required></label>`).join("")}</div>
${choice("Guests", "guests", [1, 2, 3, 4], draft.guests || 2)}
<label class="k-field">Your name<input name="guest" autocomplete="name" maxlength="70" required></label>
<strong id="price" aria-live="polite">${price()}</strong><p class="small">This demo saves your details on this device only. No booking is sent or payment taken.</p>
<button class="k-button">${stay ? "Replace saved booking" : "Save booking"}</button> ${stay ? action("stay", "Saved stay") : ""}</form></div>`;
}
function saved() {
  return `<div class="booking"><div>${heading("Your stay")}<div class="bookTent">${tent}</div></div>${card(`<h2 class="k-title">Pitch ${stay.pitch}</h2><p id="guest"></p><p>${stay.arrive} to ${stay.leave}</p><strong>${stay.summary}</strong><p>Saved on this device only. The campsite hasn’t received a reservation.</p>${action("book", "Edit booking")} <button class="k-button k-second" id="remove">Remove</button>`)}</div>`;
}
const pages = {
  pitches,
  weather,
  lake: () => lake(false),
  under: () => lake(true),
  book,
  stay: () => (stay ? saved() : book()),
};
const go = routes((page) => {
  document.querySelector(".k-mixbox")?.close();
  if (!Object.hasOwn(pages, page)) page = "";
  if (page === "stay" && !stay) page = "book";
  main.innerHTML = page
    ? `<section class="inside ${page}" ${page === "under" ? "data-water" : ""}><a href="#" class="k-home">Back to Long Meadow</a>${pages[page]()}</section>`
    : home();
  main
    .querySelectorAll(".k-card,.k-clock")
    .forEach((el) => el.classList.add("glass"));
  main
    .querySelectorAll(".k-button,.k-home")
    .forEach((el) => el.classList.add("btn"));
  if (page === "book")
    main.querySelector("[name=guest]").value = draft.guest || "";
  if (page === "stay") main.querySelector("#guest").textContent = stay.guest;
  let current = { under: "lake", stay: "book" }[page] || page;
  dock
    .querySelectorAll("a")
    .forEach((a) =>
      a.hash.slice(1) === current
        ? a.setAttribute("aria-current", "page")
        : a.removeAttribute("aria-current"),
    );
  return {
    title:
      (page ? main.querySelector("h1").textContent + " | " : "") +
      "Long Meadow",
    focus: main.querySelector("h1"),
  };
});
main.addEventListener("click", (e) => {
  const b = e.target.closest("[data-pitch]");
  if (b) {
    pitch = +b.dataset.pitch;
    save("pitch", pitch);
    main
      .querySelectorAll("[data-pitch]")
      .forEach((el) => el.setAttribute("aria-pressed", el === b));
    main.querySelector(".details").innerHTML = detail();
  }
  if (e.target.closest("#remove")) {
    stay = null;
    save("stay", null);
    draft = {};
    save("draft", draft);
    go("book");
    news("Saved booking removed.");
  }
  if (e.target.closest('.stay a[href="#book"]')) {
    pitch = stay.pitch;
    save("pitch", pitch);
    draft = { ...stay };
    save("draft", draft);
  }
});
main.addEventListener("pick", (e) => {
  if (!e.target.matches(".k-days")) return;
  day = e.detail;
  sessionStorage.setItem("meadow.forecast", day);
  main.querySelector("#readings").innerHTML = readings();
});
main.addEventListener("input", (e) => {
  if (e.target.name === "activity") {
    sessionStorage.setItem("meadow." + location.hash.slice(1), e.target.value);
    main.querySelector("#activity").innerHTML = activity(e.target.value);
  }
  if (e.target.form) {
    draft = Object.fromEntries(new FormData(e.target.form));
    save("draft", draft);
    main.querySelector("#price").textContent = price();
  }
});
main.addEventListener("submit", (e) => {
  e.preventDefault();
  draft = Object.fromEntries(new FormData(e.target));
  if (!draft.arrive || draft.arrive < today())
    return notice("Choose an arrival date from today onwards.");
  if (!(nights() > 0)) return notice("Choose a departure after your arrival.");
  if (!draft.guest.trim()) return notice("Enter your name for the booking.");
  stay = { ...draft, pitch, summary: price() };
  save("stay", stay);
  go("stay");
  news("Booking saved on this device.");
});

// The segmented controls finish measuring after the route is mounted.
window.addEventListener("popstate", () => {
  const { xy, routeKey } = history.state || {};
  if (!xy) return;
  requestAnimationFrame(() => {
    if (history.state?.routeKey === routeKey)
      scrollTo({ left: xy[0], top: xy[1], behavior: "instant" });
  });
});
