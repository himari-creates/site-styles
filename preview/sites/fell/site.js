const $ = (s) => document.querySelector(s),
  names = [
    "Glen Beck",
    "Pine Fold",
    "Tarn Head",
    "Grey Crag",
    "High Fell",
    "Rowan Gill",
    "Fell End",
  ],
  heights = [320, 920, 1450, 1210, 1860, 1020, 280],
  km = [13, 15, 12, 16, 14, 14],
  gain = [740, 890, 560, 1140, 720, 570],
  hours = [5, 6, 4.5, 7, 5.5, 5],
  high = [985, 1600, 1710, 2110, 1990, 1290];
const weather = [
  ["Clear", 15, 9, 12],
  ["Cloudy", 11, 5, 19],
  ["Showers", 10, 6, 16],
  ["Windy", 6, 1, 36],
  ["Partly cloudy", 12, 7, 17],
  ["Clear", 17, 10, 9],
];
const notes = [
  "Follow the beck out of the village. The path climbs through larch woods before crossing the stile into Pine Fold.",
  "Take the old quarry track to the shoulder of Tarn Head. The last mile follows the rim of the corrie.",
  "Cross the saddle above Long Tarn. A stone staircase winds down to the pasture below Grey Crag.",
  "Climb the western spur to the high point of the walk. The cairns lead east along the exposed ridge to High Fell.",
  "Follow the ridge to the split rock, then descend through the rowans beside the gill.",
  "Leave the woods by the sheep bridge. A final climb over the moor gives way to a long descent into Fell End.",
];
const choices = [
    "Birch Bank",
    "Kestrel Lodge",
    "Tarn View",
    "West Saddle",
    "Mill Croft",
  ],
  price = [28, 32, 30, 38, 29],
  gear = [
    ["Rucksack", 1200],
    ["Water", 2000],
    ["Food", 1800],
    ["Sleeping liner", 320],
    ["Rain shell", 450],
    ["Warm layer", 560],
    ["Spare clothes", 850],
    ["First aid kit", 240],
    ["Head torch", 110],
    ["Map and compass", 140],
    ["Camera", 720],
    ["Walking poles", 490],
    ["Stove and fuel", 650],
    ["Binoculars", 510],
  ];
let plan = {
  extra: 0,
  huts: [0, 0, 0, 0, 0],
  bag: [0, 1, 2, 3, 4, 5, 7, 8, 9],
  limit: 8,
  ...JSON.parse(localStorage.longFell || "{}"),
};
function save() {
  localStorage.longFell = JSON.stringify(plan);
}
const hut = (i) => (plan.huts[i] ? choices[i] : names[i + 1]),
  cost = (i) => price[i] + plan.huts[i] * 7,
  total = () => price.reduce((s, _, i) => s + cost(i), 0);
const icons = [
  "M2 6L9 3L16 6L23 3V20L16 23L9 20L2 23Z M9 3V20M16 6V23",
  "M12 6Q7 2 1 4V21Q7 19 12 23Q17 19 23 21V4Q17 2 12 6V23M5 9L9 10M5 13L9 14M16 10L20 9M16 14L20 13",
  "M10 20H6A5 5 0 1 1 8 10A6 6 0 0 1 19 13A3.7 3.7 0 0 1 19 20ZM5 10A6 6 0 1 1 16 7M9 1V3M1 4L3 6M18 2L16 4",
  "M1 13L12 3L23 13M4 11V22H20V11M10 22V15H14V22M17 7V3H20V10M5 13H8M16 13H19",
  "M5 9Q5 4 12 4Q19 4 19 9V22H5ZM9 4Q9 0 12 1Q15 0 15 4M5 9Q12 14 19 9M8 15H16V20H8ZM5 12H2V20H5M19 12H22V20H19M9 10V13M15 10V13",
  "M2 4V21M2 17H23V21M2 12H23V17M4 9A2 2 0 1 1 8 9A2 2 0 1 1 4 9M11 12V7H19Q23 7 23 12",
];
const icon = (i) =>
  `<svg viewBox="0 0 25 25" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[i]}"/></svg>`;
const seal = `<svg viewBox="0 0 180 155" aria-hidden="true"><defs><clipPath id="disk"><circle cx="90" cy="78" r="68"/></clipPath><pattern id="cut" width="3" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(29)"><path d="M0 0V4" stroke="#432f20" stroke-width="1.7"/></pattern></defs><g stroke="#493622" fill="none"><circle cx="90" cy="78" r="71" stroke-width="2"/><circle cx="90" cy="78" r="68"/><g clip-path="url(#disk)"><circle cx="111" cy="53" r="20" fill="#c74320" stroke="none"/>${Array.from({ length: 55 }, (_, i) => `<path d="M111 29V-55" transform="rotate(${(i * 360) / 55} 111 53)" stroke="#aa613a" stroke-width=".7"/>`).join("")}<path fill="#fff6dc" stroke-width="2" d="M8 103L44 64 53 68 75 32 91 57 99 54 116 78 128 63 163 99V162H9Z"/><path fill="url(#cut)" d="M75 32L69 62 76 59 64 92 85 78 99 54 119 86 107 85 129 107 154 97 128 63 167 98 162 160H10L18 104 44 64 40 84 54 68Z"/><path fill="#483723" d="M75 33L81 64 87 61 98 85 83 73 77 81 78 66 73 70 76 55 66 64ZM28 111L77 91 101 99 135 88 160 94V160H26Z"/><path d="M25 121Q87 88 142 103M30 128Q78 107 152 110M46 136Q90 112 155 116M66 143Q95 123 144 122" stroke="#f9edce" stroke-width="2"/></g>${[26, 40, 50, 133, 145, 155].map((x, i) => `<path transform="translate(${x} ${121 - (i % 3) * 4}) scale(${0.76 + (i % 3) * 0.17})" fill="#3f3322" d="M0 -48L-7 -28 -3 -29 -10 -17 -5 -19 -13 -4 -1 -7V1H1V-7L13 -4 5 -19 10 -17 3 -29 7 -28Z"/>`).join("")}</g></svg>`;
const cabin = `<svg viewBox="0 0 90 66" aria-hidden="true"><g stroke="#362719" stroke-width="1.8" stroke-linejoin="round"><path fill="#48332066" stroke="none" d="M0 56L46 65 90 50 39 43Z"/><path fill="#b58856" d="M37 32L80 26V52L37 62Z"/><path fill="#fff0c9" d="M8 32L24 12 43 35V61L8 55Z"/><path fill="#bf321a" d="M2 34L22 7 63 3 86 30 42 38 22 14 6 36Z"/><path fill="#8d2717" d="M22 7L42 38 86 30 44 34Z"/><path d="M28 9L46 33M35 9L53 32M42 8L60 31M49 7L67 29M56 6L74 29" stroke="#f4945c" stroke-width="1.2"/><path fill="#e9ce9b" d="M52 12V1H61V18L56 17Z"/><path d="M44 42L80 35M44 47L80 40M44 52L80 45M44 57L80 50M9 39L42 44M9 45L42 50M9 51L42 56" stroke-width=".95"/><path fill="#392a1f" d="M20 57V39L30 41V59ZM20 26H26V32H20ZM50 43L58 41V50L50 52ZM67 40L74 38V47L67 49Z"/><path stroke="#ffd078" d="M54 44V49M70 41V46"/></g></svg>`;
const flag = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M19 55V3" stroke="#3d2c1b" stroke-width="3"/><path d="M20 6Q30 0 40 6T59 6L55 27Q45 30 37 26T20 27Z" fill="#bf301c" stroke="#652714" stroke-width="1.6"/><ellipse cx="19" cy="55" rx="8" ry="3" fill="#503e24"/></svg>`;
const compass = `<svg viewBox="-60 -70 120 130" aria-hidden="true"><text y="-49" text-anchor="middle" font-family="Fell" font-size="20">N</text><g fill="none" stroke="#452e1a"><circle r="36"/><circle r="32"/><circle r="30" stroke-width="3" stroke-dasharray="1 3"/>${Array.from({ length: 8 }, (_, i) => `<g transform="rotate(${45 * i}) scale(${i % 2 ? 0.61 : 1})"><path fill="#fff6dc" d="M0 -46L8 0H-8Z"/><path fill="${i ? "#442f1c" : "#bf301c"}" d="M0 -46V0H-8Z"/></g>`).join("")}<circle r="5" fill="#f8eacc"/></g></svg>`;
const places = [
  [95, 639],
  [245, 493],
  [407, 322],
  [599, 414],
  [772, 226],
  [976, 373],
  [1090, 585],
];
const trail =
  "M95 639C190 611 111 576 187 561S182 517 245 493S334 455 304 422S392 398 372 365Q360 342 407 322C478 330 429 374 493 371S531 440 599 414S628 364 683 343S639 300 699 282S725 231 772 226C858 226 789 286 868 291S891 359 976 373S1032 429 1000 449S1105 471 1084 509S1039 555 1090 585";
const nav = ["", "days", "weather", "huts", "pack", "book"],
  titles = [
    "Route map",
    "Day by day",
    "Weather",
    "Mountain huts",
    "Packing list",
    "Book beds",
  ];
const chart = () => {
  let shape = "M0 102";
  for (let i = 0; i < 6; i++) {
    let x = i * 160,
      y = 118 - heights[i] * 0.05,
      h = 118 - high[i] * 0.05,
      b = 118 - heights[i + 1] * 0.05;
    shape += ` L${x + 23} ${y - 10} l10 3 L${x + 60} ${h + 11} l9 4 L${x + 89} ${h} L${x + 106} ${h + 8} l10 -3 L${x + 140} ${b - 7} L${x + 160} ${b}`;
  }
  return `<svg viewBox="0 0 960 120" preserveAspectRatio="none"><defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 0V5" stroke="#345666" stroke-width="1.4"/></pattern></defs>${[18, 68, 118].map((y) => `<path d="M0 ${y}H960" stroke="#836c50" opacity=".45" stroke-dasharray="5 4"/>`).join("")}<path d="${shape}V118H0Z" fill="#bac3b5"/><path d="${shape}V118H0Z" fill="url(#hatch)"/><path d="${shape}" fill="none" stroke="#254f62" stroke-width="2.3"/>${heights.map((h, i) => `<path d="M${160 * i} 10V118" stroke="#604327" stroke-dasharray="3 3" opacity=".6"/>`).join("")}</svg>`;
};
$("main").innerHTML =
  `<div class="u-railed"><nav class="u-rail k-card" aria-label="Trail guide"><a href="#" data-home class="seal" aria-label="The Long Fell">${seal}</a><div class="k-menu">${nav
    .slice(0, 5)
    .map((v, i) => `<a href="#${v}">${icon(i)}${titles[i]}</a>`)
    .join(
      "",
    )}</div><a href="#book" class="k-button book">${icon(5)}Book beds</a></nav><div class="atlas"><header class="u-tabletop"><canvas class="relief" width="2400" height="1520" aria-hidden="true"></canvas><div class="mast"><a href="#" data-home><h1 class="k-title">The Long Fell</h1></a><p>6 days &nbsp; / &nbsp; 84 km &nbsp; / &nbsp; 4,620 m ascent</p></div><aside>${compass}</aside><svg class="trail" viewBox="0 0 1200 760" preserveAspectRatio="none"><path d="${trail}" fill="none" stroke="#fff4d8" stroke-width="8"/><path d="${trail}" fill="none" stroke="#bc2c18" stroke-width="4.7" stroke-linecap="round" stroke-dasharray="10 9"/></svg>${places.map(([x, y], i) => `<a class="place p${i}" href="#day${i || 1}" style="left:${x / 12}%;top:${y / 7.6}%" aria-label="${names[i]}, day ${i || 1}">${i && i < 6 ? cabin : flag}<span>${names[i]}<em>${heights[i].toLocaleString("en-US")} m</em></span></a>`).join("")}<i class="tarn">Long Tarn</i></header><section class="profile"><div class="axis"><span>2,000 m</span><span>1,000 m</span><span>0 m</span></div><div class="plot">${chart()}${km.map((k, i) => `<a href="#day${i + 1}"><b>Day ${i + 1}</b><span>${k} km</span></a>`).join("")}</div></section></div></div><dialog class="k-card" id="sheet" aria-labelledby="heading"></dialog>`;
const sheet = $("#sheet");
const link = (href, t, secondary = false) =>
  `<a class="k-button ${secondary ? "k-second" : ""}" href="#${href}">${t}</a>`;
const stay = (i) =>
  `<fieldset class="k-choice"><legend>Night ${i + 1} near ${names[i + 1]}</legend><div>${[names[i + 1], choices[i]].map((h, j) => `<label><input type="radio" name="stay${i}" value="${j}" ${plan.huts[i] === j ? "checked" : ""}>${h} £${price[i] + j * 7}</label>`).join("")}</div></fieldset>`;
const dayLink = (i) =>
  `<a class="entry" href="#day${i + 1}"><b>Day ${i + 1}</b><div>${names[i]} to ${names[i + 1]}<small>${km[i]} km, ${hours[i]} hours, ${gain[i]} m ascent</small></div></a>`;
const local = "Your choices are saved in this browser.";
const forecast =
  "Sample weather for the six stages. Check a current mountain forecast before walking.";
const formatDate = (d, i = 0) => {
  let t = new Date(d + "T12:00:00");
  t.setDate(t.getDate() + i);
  return t.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
const today = new Date(),
  minDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
function nights(b) {
  return b.stays
    .map(
      ([h, p], i) =>
        `<div class="night"><span>${b.date ? formatDate(b.date, i) : "Night " + (i + 1)}</span><b>${h}</b><span>£${p * b.party}</span></div>`,
    )
    .join("");
}
const list = () => price.map((_, i) => [hut(i), cost(i)]);
function contents(view, i) {
  if (i >= 0) {
    let [sky, temp, low, wind] = weather[i];
    return `<p class="journey">${km[i]} km &nbsp; / &nbsp; ${hours[i]} hours &nbsp; / &nbsp; ${gain[i]} m ascent</p><p>${notes[i]}</p><p>Start at ${heights[i]} m, climb to ${high[i]} m and finish at ${heights[i + 1]} m.</p><p><b>Sample weather</b><br>${sky}, ${low}–${temp} °C, wind ${wind} km/h</p>${i < 5 ? stay(i) + "<p>Both huts are within a short walk of the trail. Prices are per person.</p>" : ""}<div class="k-row">${i < 5 ? link("day" + (i + 2), "Day " + (i + 2)) : link("book", "Book beds")}${link("days", "All six days", true)}</div>`;
  }
  switch (view) {
    case "days":
      return (
        km.map((_, i) => dayLink(i)).join("") +
        "<p>This illustrated route is fictional. Distances and heights are for planning practice.</p>"
      );
    case "weather":
      return `<p>${forecast}</p><table><thead><tr><th>Day</th><th>Sky</th><th>Range</th><th>Wind</th></tr></thead><tbody>${weather.map(([s, h, l, w], i) => `<tr><td><a href="#day${i + 1}">${i + 1}</a></td><td>${s}</td><td>${l}–${h} °C</td><td>${w} km/h</td></tr>`).join("")}</tbody></table>${link("days", "Day by day")}`;
    case "huts":
      return `<p>Choose one bunkhouse at each stop. Prices cover a bed and breakfast for one walker. ${local}</p><div class="stays">${price.map((_, i) => stay(i)).join("")}</div><div class="actions"><b id="bill">£${total()} per walker</b>${link("book", "Book beds")}</div>`;
    case "pack":
      return `<div class="scale"><label class="k-field">Limit in kg<input name="limit" type="number" min="0.1" required step="any" inputmode="decimal" value="${plan.limit}"></label><b id="weight" aria-live="polite"></b></div><div class="gear">${gear.map(([g, w], j) => `<label class="k-check"><input type="checkbox" value="${j}" ${plan.bag.includes(j) ? "checked" : ""}>${g}<span>${w} g</span></label>`).join("")}</div><label class="k-field extra">Other gear in grams<input type="number" min="0" step="1" inputmode="numeric" value="${plan.extra}" name="extra"></label><p>${local}</p>`;
    case "book":
      if (plan.booking) {
        let b = plan.booking;
        return `<p>Demo booking saved for ${b.party} ${b.party === 1 ? "walker" : "walkers"} in this browser. No beds have been reserved with the huts.</p>${nights(b)}<p><b>Five nights for £${b.amount}</b></p><button class="k-button k-second" id="cancel">Cancel demo booking</button>`;
      }
      return `<p>This offline demo saves your booking in this browser. It does not reserve real beds or take payment.</p><form id="booking"><label class="k-field">First night<input type="date" required min="${minDate}" name="start" value="${plan.start || ""}"></label><fieldset class="k-choice"><legend>Walkers</legend><div>${[1, 2, 3, 4, 5, 6].map((n) => `<label><input type="radio" name="party" value="${n}" ${n === (plan.party || 1) ? "checked" : ""}>${n}</label>`).join("")}</div></fieldset><div id="summary"></div><div class="actions">${link("huts", "Change huts", true)}<button class="k-button">Save demo booking</button></div></form>`;
  }
}
function weigh() {
  let w = plan.bag.reduce((sum, j) => sum + gear[j][1], plan.extra) / 1000,
    d = plan.limit - w;

  $("#weight").textContent =
    w.toFixed(2) +
    " kg packed, " +
    Math.abs(d).toFixed(2) +
    " kg " +
    (d < 0 ? "over the limit" : "left");
  $("#weight").style.color = d < 0 ? "var(--red)" : "var(--lake)";
}
function review() {
  const party = plan.party || 1;
  $("#summary").innerHTML =
    nights({ stays: list(), date: plan.start, party }) +
    `<p><b>Five nights for £${party * total()}</b></p>`;
}
function render(v) {
  const i = /^day[1-6]$/.test(v) ? Number(v.slice(-1)) - 1 : -1,
    id = i >= 0 ? 1 : Math.max(0, nav.indexOf(v));
  document
    .querySelectorAll(".k-menu a")
    .forEach((a, j) =>
      j === id
        ? a.setAttribute("aria-current", "page")
        : a.removeAttribute("aria-current"),
    );
  if (!id) {
    sheet.close();
    for (let j = 0; j < 5; j++) {
      const marker = $(".p" + (j + 1));
      marker.querySelector("span").firstChild.textContent = hut(j);
      marker.setAttribute("aria-label", hut(j) + ", day " + (j + 1));
    }
    return { title: "The Long Fell | Route map", focus: $(".mast a") };
  }
  const heading =
    i >= 0
      ? "Day " + (i + 1) + " from " + names[i] + " to " + names[i + 1]
      : titles[id];
  sheet.innerHTML = `<button data-close aria-label="Close">×</button><h2 id="heading" class="k-title" tabindex="-1">${heading}</h2>${contents(v, i)}`;
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
  if (v === "pack") weigh();
  if ($("#booking")) review();
  return { title: heading + " | The Long Fell", focus: $("#heading") };
}
const go = routes(render);
sheet.oncancel = (e) => {
  e.preventDefault();
  go("");
};
sheet.onclick = (e) => {
  if (e.target.closest("[data-close]")) go("");
  if (e.target.id === "cancel") {
    delete plan.booking;
    save();
    render("book");
    news("Demo booking cancelled");
  }
  if (e.target === sheet) {
    let b = sheet.getBoundingClientRect();
    if (
      e.clientX < b.left ||
      e.clientX > b.right ||
      e.clientY < b.top ||
      e.clientY > b.bottom
    )
      go("");
  }
};
sheet.oninput = (e) => {
  let t = e.target;
  if (t.name.startsWith("stay")) {
    plan.huts[+t.name.slice(-1)] = +t.value;
    if ($("#bill")) $("#bill").textContent = "£" + total() + " per walker";
  }
  if (t.name === "extra") {
    plan.extra = Math.max(0, Math.round(+t.value));
    weigh();
  }
  if (t.type === "checkbox") {
    plan.bag = Array.from(sheet.querySelectorAll(":checked"), (x) => +x.value);
    weigh();
  }
  if (t.name === "limit") {
    if (!t.validity.valid) {
      $("#weight").textContent = "Enter a positive weight limit.";
      return;
    }
    plan.limit = +t.value;
    weigh();
  }
  if (t.name === "party") {
    plan.party = +t.value;
    review();
  }
  if (t.name === "start") {
    plan.start = t.value;
    review();
  }
  save();
};
sheet.onsubmit = (e) => {
  e.preventDefault();
  plan.booking = {
    stays: list(),
    party: plan.party || 1,
    date: plan.start,
    amount: total() * (plan.party || 1),
  };
  save();
  render("book");
  $("#heading").focus();
};
const mobile = matchMedia("(max-width:600px)");
function fit() {
  const points = mobile.matches
    ? [
        [156, 646],
        [409, 523],
        [196, 320],
        [560, 383],
        [785, 188],
        [1010, 377],
        [1020, 610],
      ]
    : places;
  document.querySelectorAll(".place").forEach((p, i) => {
    p.style.left = points[i][0] / 12 + "%";
    p.style.top = points[i][1] / 7.6 + "%";
  });
  document.querySelectorAll(".trail path").forEach((p) => {
    p.setAttribute(
      "d",
      mobile.matches
        ? "M156 646C420 630 161 560 409 523S526 462 322 433S57 391 196 320S324 373 560 383S438 294 613 269S527 193 785 188S785 296 995 304S882 354 1010 377S1187 460 1008 473S835 530 1020 610"
        : trail,
    );
    p.style.strokeWidth = mobile.matches
      ? p === document.querySelector(".trail path")
        ? 14
        : 7
      : "";
  });
}
mobile.onchange = fit;
fit();
// Share the current stage between the two projections of the walk.
for (const target of document.querySelectorAll(".place, .plot a")) {
  const peers = document.querySelectorAll(
    '.atlas a[href="' + target.hash + '"]',
  );
  for (const type of ["pointerenter", "pointerleave", "focus", "blur"]) {
    target.addEventListener(type, () =>
      peers.forEach((a) =>
        a.classList.toggle(
          "tracing",
          type === "pointerenter" || type === "focus",
        ),
      ),
    );
  }
}
// The saved engraving is the base plate. Light the ground between each pair of stops.
const plate = new Image(),
  relief = $(".relief").getContext("2d");
function lightStage(day) {
  if (!plate.naturalWidth) return;
  relief.drawImage(plate, 0, 0);
  if (!day) return;
  const stop = $(".p" + day),
    start = $(".p" + (day - 1));
  const bounds = $(".relief").getBoundingClientRect();
  function anchor(place) {
    const box = place.getBoundingClientRect();
    return [
      ((box.x + box.width / 2 - bounds.x) * 2400) / bounds.width,
      ((box.bottom - bounds.y) * 1520) / bounds.height,
    ];
  }
  const [x, y] = anchor(stop),
    [u, v] = anchor(start);
  const cx = (x + u) / 2,
    cy = (y + v) / 2,
    r = Math.hypot(x - u, y - v) * 0.53 + 160;
  const glow = relief.createRadialGradient(cx, cy, 0, cx, cy, r);
  glow.addColorStop(0, "#ffdb7480");
  glow.addColorStop(1, "#ffed9d00");
  relief.fillStyle = glow;
  relief.fillRect(0, 0, 2400, 1520);
}
plate.onload = () => lightStage();
plate.src = "relief.webp";
for (const a of document.querySelectorAll(".place,.plot a")) {
  for (const event of ["focus", "pointerenter"])
    a.addEventListener(event, () => lightStage(+a.hash.slice(-1)));
  for (const event of ["blur", "pointerleave"])
    a.addEventListener(event, () => lightStage());
}
