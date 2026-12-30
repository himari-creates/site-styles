const main = document.querySelector("main"),
  nav = document.querySelector("nav");
const pages = {
  times: "Start times",
  course: "Course",
  riders: "Riders",
  live: "Live places",
};
const races = ["Novice", "Women’s", "Open"],
  times = ["18:30", "19:15", "20:15"],
  laps = [10, 18, 24];
let timing = sessionStorage.hmTiming === "true",
  race = Number(sessionStorage.hmRace || 0),
  timer,
  corner = Number(sessionStorage.hmCorner || 0);
function crane(x, s) {
  return `<g transform="translate(${x} 165) scale(${s})" stroke="currentColor">
<path d="M-24 0L-10-54H10L24 0H15L4-37H-4L-16 0ZM-15-57h31v8h-31zM-8-57v-17h14v17M-22-75h42v7h-42zM-17-87H3v13h-20z"/>
<path fill="none" stroke-width="2" d="M-13-86L1-116L16-75L103-153L5-75M1-116L103-153M-18-82L103-153M-16-9L12-29H-12L15-9M-12-39H12M-9-66H9"/>
<path fill="none" d="M101-150v69l-3 5v4h5M96-145l-7 2 1 7-9-2 1 10-10-3 1 11-11-3 1 12-10-5v13l-11-6v15l-12-8v17L19-94v19"/><path d="M97-84h7l-2 5h-3z"/></g>`;
}
function docks() {
  let seed = 25;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return `<svg class="docks" viewBox="0 0 1440 215" aria-hidden="true" fill="currentColor">
${crane(42, 0.61)}${crane(566, 0.96)}${crane(689, 0.66)}${crane(432, 0.45)}
<path d="M0 168v-22l46-8 45 8v8h47v-23h6v23h31v-9l26-9 26 9v8h64v-16h10v-33h5v33h12v-19h5v19h29v13h36v-10l28-5 28 5v12h54v-21l21 7v-7l21 7v-7l21 7v20h67v-10h93v20Z"/>
<path d="M0 163H1440v14H0zM192 152h91l-14 14h-65zM231 152v-12h24v12M244 140v-28h2v28M600 155h91l-12 12h-70z"/>
${Array.from({ length: 235 }, () => `<rect x="${rand() * 1080 - 60}" y="${176 + rand() * 39}" width="${rand() * 90}" height="${0.5 + rand() * 3}"/>`).join("")}
<path fill="none" stroke="currentColor" stroke-width="2.4" d="M367 86q9-2 14 5q3-8 12-9M402 69q7-2 11 3q3-6 9-7M332 95q6-1 10 3q2-6 8-7"/></svg>`;
}
function home() {
  main.innerHTML = `<section class="poster"><div class="sun"></div>${docks()}
<div class="bill"><h1 class="k-title block">Harbour<br><span>Mile</span><i class="check"></i></h1>
<div class="details"><strong>Saturday 12 June 2027</strong><br>Bristol Docks, UK</div>
<a class="k-button k-second" href="#times">View start times</a></div>
<button data-object aria-label="Replay the sprint" class="sprinter"><img src="sprint.webp" alt="Road cyclist sprinting on the drops"></button></section>`;
  const rider = main.querySelector("button");
  rider.onclick = () => {
    if (!Kit.still)
      rider.animate(
        [
          { translate: "0" },
          { translate: "-11% 3%", offset: 0.3 },
          { translate: "0" },
        ],
        { duration: 1100, easing: "cubic-bezier(.18,.78,.18,1)" },
      );
  };
}
function programme() {
  main.innerHTML = `<section class="room programme"><div><h1 class="k-title">Start times</h1><p>Saturday 12 June 2027<br>Princes Wharf, Bristol Docks<br>All times in BST</p><a class="k-button" href="#course">See the course</a></div><div class="agenda">${[["17:00", "Sign-on opens", "Collect your bib at M Shed."], ["18:00", "Practice", "One neutral lap behind the lead bike."], ...races.map((r, i) => [times[i], r + " race", laps[i] + " laps, " + laps[i] + " miles"]), ["21:30", "Podium", "Prizes on Princes Wharf."]].map(([time, name, info]) => `<article><time class="block">${time}</time><div><h2 class="k-title">${name}</h2>${info}</div></article>`).join("")}</div></section>`;
}
const turns = [
  [
    "Crane Bend",
    230,
    "Turn left at the last crane. Leave room for the outside line as the quay narrows.",
    540,
    290,
  ],
  [
    "Swing Bridge",
    410,
    "Turn left onto the bridge approach. Cross the metal joint square on.",
    601,
    139,
  ],
  [
    "Dry Dock",
    650,
    "Sweep left along the dock wall. The wind comes across the water here.",
    421,
    62,
  ],
  [
    "The Cut",
    850,
    "Turn right past the workshop and head back towards the boats.",
    330,
    179,
  ],
  [
    "Ferry Gate",
    1110,
    "Turn left through the ferry gates. Hold your line past the bollards.",
    92,
    114,
  ],
  [
    "Warehouse Bend",
    1370,
    "A tight left takes you onto the 239 m home straight. The finish is level with M Shed.",
    67,
    290,
  ],
];
function choice(name, items, selected) {
  return `<div class="k-choice" role="radiogroup" aria-label="${name}"><div>${items.map((r, i) => `<label><input type="radio" name="${name}" value="${i}" ${selected === i ? "checked" : ""}>${r}</label>`).join("")}</div></div>`;
}
function course() {
  main.innerHTML = `<section class="room"><h1 class="k-title">The course</h1><div class="tour"><div class="map"><svg viewBox="0 0 670 370" role="img" aria-label="One mile from Princes Wharf around six bends">
<defs><pattern id="sea" width="6" height="6" patternUnits="userSpaceOnUse"><circle r="1.4" cx="2" cy="2"/></pattern></defs>
<path fill="url(#sea)" d="M0 0H670V92L408 14 310 128 0 50ZM125 166L351 227 443 113 545 158 511 243 125 243Z"/>
<path d="M300 290H540L601 139 421 62 330 179 92 114 67 290Z" stroke="#10100f" stroke-width="19" stroke-linejoin="round" fill="none"/>
<path d="M300 290H540L601 139 421 62 330 179 92 114 67 290Z" stroke="#ff3825" stroke-width="6" fill="none"/>
<path d="M293 265v50" stroke="black" stroke-width="24" stroke-dasharray="8 6"/><text x="293" y="349" text-anchor="middle" font-weight="850" font-size="24">Start / Finish</text></svg>
${turns.map(([name, , , x, y], i) => `<button class="k-button pin" aria-label="${name}" style="left:${x / 6.7}%;top:${y / 3.7}%">${i + 1}</button>`).join("")}</div>
<div class="k-card"><h2 class="k-title">One mile, six turns</h2><p>Start east along Princes Wharf.</p>${choice(
    "Corner",
    turns.map((_, i) => i + 1),
    corner,
  )}<div id="turn" aria-live="polite"></div></div></div></section>`;
  function select(i) {
    corner = i;
    sessionStorage.hmCorner = i;
    let [name, m, info] = turns[i];
    main
      .querySelectorAll(".pin")
      .forEach((el, j) => el.setAttribute("aria-pressed", i === j));
    main.querySelectorAll("input")[i].checked = true;
    main.querySelector("#turn").innerHTML =
      `<h3 class="k-title">${name} / ${m} m</h3><p>${info}</p>`;
  }
  main
    .querySelectorAll(".pin")
    .forEach((b, i) => (b.onclick = () => select(i)));
  main.onchange = (e) => select(+e.target.value);
  select(corner);
}
const names = [
  "Kit Price,Nia Davies,Adam West,Joe Hart,Emil Costa,Molly Watts,Jen Moss,Oli Beard,Tess Lee,Will Shaw,Jon Gray,Zara Malik,Tom Reed,Pip Dunn,Idris Shah,Lucy Gill",
  "Ella Finch,Ruby Cole,Aisha Khan,Leah Ellis,Maya Reed,Anna Yu,Beth Fox,Em Grant,Sara Long,Nell Kim,Zoe Smith,Rosie Hill,Joanna Ball,Isla Brooks,Freya Hall,Amy Evans",
  "Noah Ward,Dan Webb,Sam Rowe,Finn Marsh,Joel Lane,Jude Ford,Luca Rossi,Theo Byrne,Will Cook,Ali Hussain,Jay Chan,Alex Fry,Leo Knight,Ben Clarke,Matt Bell,Oscar King",
].map((list) => list.split(","));
function board(live) {
  main.innerHTML = `<section class="room board"><div class="k-row"><h1 class="k-title">${live ? "Live places" : "Riders"}</h1>${choice("Race", races, race)}</div>${live ? choice("Timing", ["Demo", "Race night"], +timing) : ""}<div id="info"></div><div id="results"></div></section>`;
  let lap = 1,
    paused = false;
  function draw() {
    const rows = names[race].map((name, i) => ({
      name,
      bib: race * 20 + i + 1,
      place: [3, 1, 7, 4, 0, 2, 8, 14, 6, 9, 5, 0, 11, 12, 10, 0][i],
      time: Math.round(
        10 *
          (lap * [163, 141, 131][race] +
            i * 1.2 +
            4 * Math.sin(lap + i * 5 + race)),
      ),
    }));
    if (live) rows.sort((a, b) => a.time - b.time);
    const clock = (t) =>
      Math.floor(t / 600) + ":" + ((t % 600) / 10).toFixed(1).padStart(4, "0");
    main.querySelector("#results").innerHTML =
      `<table><thead><tr>${(live ? ["Place", "Rider", "Bib", "Time / gap"] : ["Bib", "Rider", "2026 place", "2026 time"]).map((v) => "<th>" + v + "</th>").join("")}</tr></thead><tbody>${rows.map(({ name, bib, place, time }, i) => `<tr><td>${live ? i + 1 : bib}</td><td>${name}</td><td>${live ? bib : place || "Debut"}</td><td>${live ? (i ? "+" + ((time - rows[0].time) / 10).toFixed(1) + " s" : clock(time)) : place ? clock([16300, 25380, 31440][race] + place * 31 + place * place) : "—"}</td></tr>`).join("")}</tbody></table>`;
    if (live) {
      main.querySelector("output").textContent =
        lap === laps[race] ? "Finish" : "Lap " + lap + " of " + laps[race];
      main.querySelector("button").textContent =
        lap === laps[race] ? "Replay" : paused ? "Resume" : "Pause";
    }
  }
  function record() {
    const key = "harbourCrossings" + race;
    let log = JSON.parse(localStorage.getItem(key) || "[]");
    const start = race * 20 + 1;
    main.querySelector("#info").innerHTML =
      `<p>Record each lap at the finish line. Places update on this device and save in this browser.</p>
<form class="k-row"><label class="k-field">Bib number<input required inputmode="numeric" type="number" min="${start}" max="${start + 15}"></label><button class="k-button">Record lap</button><button type="button" class="k-button k-second">Undo last</button></form><p role="status"></p>`;
    const f = main.querySelector("form"),
      bib = f.querySelector("input");
    function paint() {
      const order = names[race]
        .map((name, i) => {
          const hits = log.filter((x) => x.bib === start + i);
          return {
            name,
            bib: start + i,
            count: hits.length,
            last: hits.at(-1)?.time || 0,
          };
        })
        .sort((a, b) => b.count - a.count || a.last - b.last);
      main.querySelector("#info [role=status]").textContent = log.length
        ? "Last crossing by bib " + log.at(-1).bib
        : "Waiting for the first crossing.";
      main.querySelector("#results").innerHTML =
        "<table><thead><tr><th>Place</th><th>Rider</th><th>Bib</th><th>Laps</th></tr></thead><tbody>" +
        order
          .map(
            (r, i) =>
              `<tr><td>${r.count ? i + 1 : "—"}</td><td>${r.name}</td><td>${r.bib}</td><td>${r.count === laps[race] ? "Finish" : r.count}</td></tr>`,
          )
          .join("") +
        "</tbody></table>";
      f.lastElementChild.disabled = !log.length;
    }
    function save() {
      localStorage.setItem(key, JSON.stringify(log));
      paint();
      bib.value = "";
      bib.focus();
    }
    f.onsubmit = (e) => {
      e.preventDefault();
      const n = +bib.value;
      if (log.filter((x) => x.bib === n).length >= laps[race])
        return notice("That rider has finished.");
      log.push({ bib: n, time: Date.now() });
      save();
    };
    f.lastElementChild.onclick = () => {
      log.pop();
      save();
    };
    paint();
  }
  function reset() {
    if (live && timing) return record();

    lap = 1;
    paused = false;
    main.querySelector("#info").innerHTML =
      times[race] +
      " start / " +
      laps[race] +
      " miles" +
      (live
        ? ' / Timing demo, one lap every five seconds.<br><output></output> <button class="k-button k-second">Pause</button>'
        : " / Last year’s results by bib");
    if (live)
      main.querySelector("button").onclick = () => {
        if (lap === laps[race]) {
          lap = 1;
          paused = false;
        } else paused = !paused;
        draw();
      };
    draw();
  }
  main.onchange = (e) => {
    if (e.target.name === "Timing") timing = !!+e.target.value;
    else if (e.target.name === "Race") race = +e.target.value;
    else return;
    sessionStorage.hmRace = race;
    sessionStorage.hmTiming = timing;
    reset();
  };
  reset();
  if (live)
    timer = setInterval(() => {
      if (!timing && !paused && lap < laps[race]) {
        lap++;
        draw();
      }
    }, 5000);
}
function entry() {
  const saved = JSON.parse(localStorage.getItem("harbourEntry") || "null");
  main.innerHTML = `<section class="room programme"><div><h1 class="k-title">Enter race</h1><p>Save your entry on this device. Show it at the M Shed desk to register in person.</p><form class="k-stack"><label class="k-field">Full name<input name="rider" required maxlength="60" pattern=".*\\S.*" autocomplete="name"></label><label class="k-field">Email<input name="email" required type="email" autocomplete="email"></label>${choice("Race", races, saved?.race ?? race)}<button class="k-button k-second">Save entry</button></form></div><article class="k-card slip"><h2 class="k-title">Harbour Mile</h2><p>Saturday 12 June 2027</p><h3 class="k-title"></h3><p id="summary"></p><strong></strong></article></section>`;
  const f = main.querySelector("form");
  f.rider.value = saved?.rider || "";
  f.email.value = saved?.email || "";
  function preview() {
    race = +f.Race.value;
    main.querySelector("h3").textContent = f.rider.value || "Your name";
    main.querySelector("#summary").textContent =
      races[race] + " race at " + times[race] + ", " + laps[race] + " miles";
    main.querySelector("strong").textContent =
      saved &&
      saved.rider === f.rider.value &&
      saved.email === f.email.value &&
      saved.race === race
        ? "Saved on this device"
        : "Entry preview";
  }
  preview();
  f.oninput = preview;
  f.onsubmit = (e) => {
    e.preventDefault();
    localStorage.setItem(
      "harbourEntry",
      JSON.stringify({ rider: f.rider.value, email: f.email.value, race }),
    );
    entry();
    news("Entry saved on this device.");
  };
}
routes((page) => {
  clearInterval(timer);
  main.onchange = null;
  nav.innerHTML = Object.entries(pages)
    .map(
      ([key, label]) =>
        `<a href="#${key}" ${page === key ? 'aria-current="page"' : ""}>${label}</a>`,
    )
    .join("");
  (
    ({
      times: programme,
      course,
      riders: () => board(false),
      live: () => board(true),
      enter: entry,
    })[page] || home
  )();
  return {
    title:
      (pages[page] || (page === "enter" ? "Enter race" : "Bristol Docks")) +
      " | Harbour Mile",
    focus: main,
  };
});
