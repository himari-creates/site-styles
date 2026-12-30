const $ = (s) => document.querySelector(s),
  reduced = matchMedia("(prefers-reduced-motion: reduce)"),
  phone = matchMedia("(max-width: 760px)");
const islands = [
  [
    "Sandy Island",
    "Coral Sea",
    "sandy",
    "In 1876 the whaling ship <i>Velocity</i> reported land between Australia and New Caledonia. A British chart of 1908 gave the island a long, narrow shoreline. Later charts added two small letters, <i>ED</i>, for “existence doubtful.”",
    "A raft of pumice, surely?",
    "Or just a slip of the pen.",
    "No bottom in sight",
    "In 2012 the crew of <i>Southern Surveyor</i> looked out from the bridge and saw sea. Soundings in the area put the bottom at least 1,488 metres down. The island had survived in digital coastlines long after hydrographers dropped it. Floating volcanic rock could explain the sighting. Nobody knows what the whalers saw.",
    "Seton and colleagues, Eos",
    "https://earthbyte.org/Resources/Pdf/Seton_etal_SandyIsland_EOS2013.pdf",
    "West of New Caledonia",
  ],
  [
    "Hy-Brasil",
    "North Atlantic",
    "island0",
    "The Irish story allowed a glimpse of this island on one day every seven years. Chartmakers, perhaps working from sailors’ tales, were more generous. A chart of 1325 shows <i>Bracile</i>. In 1436 Andrea Bianco put <i>Insula de Brasil</i> in the Atlantic.",
    "Try again in seven years.",
    "You said that last time.",
    "A rock at last",
    "The island wandered up and down the Irish coast on paper. In 1753 Thomas Jefferys called it imaginary. In 1769 a French map allowed it the much reduced rank of rock. It lingered on a British Admiralty chart as late as 1873. No expedition found the promised shore.",
    "Library of Congress",
    "https://blogs.loc.gov/maps/2020/06/hy-brasil-the-supernatural-island/",
    "West of Ireland",
  ],
  [
    "Frisland",
    "North Atlantic",
    "island1",
    "In 1558 a Venetian printer issued a map and letters said to record the northern voyages of the Zeno brothers. Their descendant claimed to have found the papers. There, just south of Iceland, lay a large and remarkably well supplied island.",
    "Too many ports for a fiction.",
    "Ink is cheap.",
    "Two Icelands?",
    "Abraham Ortelius gave Frisland room in his atlas in 1570. Repetition lent the family story authority for generations. Some historians suspect a hoax. Others think the voyagers may have seen Iceland itself. There is no second great island south of it.",
    "Library of Congress",
    "https://blogs.loc.gov/maps/2019/10/the-mysterious-island/",
    "South of Iceland",
  ],
  [
    "Bermeja",
    "Gulf of Mexico",
    "island2",
    "A sixteenth-century Portuguese chart gives a small island off Yucatán a Spanish name the colour of reddish earth. Was Bermeja a separate island, or had a familiar reef acquired a second address? In 2009 a Mexican university sent the research vessel <i>Justo Sierra</i> to the plotted spot.",
    "The sea took it.",
    "That deep? Look again.",
    "An empty address",
    "The team surveyed 223 square kilometres of seabed and found deep marine sediments. At the reported site the water was 1,472 metres deep. The survey rules out an island here. Historical evidence left the researchers open to the possibility that the name once belonged somewhere else.",
    "UNAM expedition report (Spanish)",
    "https://www.dgcs.unam.mx/boletin/bdboletin/2009_374.html",
    "Northwest of Yucatán",
  ],
];
function compass() {
  let s =
    '<svg aria-hidden="true" viewBox="-110 -110 220 220" fill="none" stroke="currentColor">';
  for (let r of [35, 38, 57, 60, 67, 69]) s += '<circle r="' + r + '"/>';
  for (let i = 0; i < 120; i++)
    s +=
      '<path transform="rotate(' +
      i * 3 +
      ')" d="M0 -67V-' +
      (i % 5 ? 64 : 60) +
      '" stroke-width=".8"/>';
  for (let i = 0; i < 16; i++) {
    let a = i % 2 ? 49 : i % 4 ? 73 : 89,
      b = i % 2 ? 6 : 10;
    s +=
      '<g transform="rotate(' +
      22.5 * i +
      ')"><path d="M0 0L-' +
      b +
      " -11 0 -" +
      a +
      " " +
      b +
      ' -11Z"/><path fill="currentColor" d="M0 0L-' +
      b +
      " -11 0 -" +
      a +
      'Z"/></g>';
  }
  return (
    s +
    '<circle r="8" fill="var(--stock)"/><circle r="4" fill="currentColor"/><g fill="currentColor" stroke="none" text-anchor="middle" font-family="EB" font-size="19"><text y="-92">N</text><text y="107">S</text><text x="-99" y="6">W</text><text x="99" y="6">E</text></g></svg>'
  );
}
const book = $("#book"),
  pages = $("#pages"),
  chart = $("#chart"),
  roman = ["I", "II", "III", "IV"];
let page = 0,
  turn = null,
  stage = 0,
  spins = 0;
const menu = islands
  .map(
    ([n, sea, file], i) =>
      '<button data-page="' +
      (i + 1) +
      '"><img alt="" src="'+file+'.webp"><small>' +
      roman[i] +
      ".</small>" +
      n +
      "<b></b><i>" +
      sea +
      "</i></button>",
  )
  .join("");
$("#sources").innerHTML = islands
  .map(
    ([n, , , , , , , , src, url]) =>
      '<a target="_blank" rel="noopener" href="' +
      url +
      '">' +
      n +
      " · " +
      src +
      "</a>",
  )
  .join("");
function spread(n) {
  const s = document.createElement("section");
  s.className = "spread leaf" + n;
  const title =
    '<h1 class="press">Phantom<br><i>Islands</i></h1><p class="subtitle">An atlas of islands that never were</p>';
  const divider =
    '<div class="divider"><button class="rose" aria-label="Spin the compass">' +
    compass() +
    "</button></div>";
  let [name, sea, file, story, note, reply] = islands[Math.max(0, n - 1)];
  const picture =
    '<span class="print tipped"><img class="picture" alt="Imagined view of ' +
    name +
    '" src="' +
    file +
    '.webp"></span>';
  const label = [
    "Open Sandy Island",
    "Unfold chart",
    "Open chart",
    "Lift the tracing",
    "Open chart",
  ][n];
  const plate =
    '<button class="plate rag loose" aria-label="' +
    label +
    '">' +
    picture +
    (n === 3
      ? '<span class="tracing vellum"><span class="pencil">Another Iceland?</span></span>'
      : "") +
    '<span class="caption"><i>' +
    (n
      ? "Plate " + roman[n - 1] + " — " + sea
      : "Frontispiece — Sandy Island") +
    "</i><span>" +
    label +
    "</span></span></button>";
  const heading = '<h2 class="press">' + name + "</h2>",
    prose = '<p class="story">' + story + "</p>",
    notes =
      '<div class="notes"><p class="pencil">' +
      note +
      '</p><p class="pencil">' +
      reply +
      "</p></div>";
  let l, r;
  if (!n) {
    l =
      title +
      divider +
      '<nav aria-label="Contents">' +
      menu +
      '</nav><button class="about">A note on the plates</button>';
    r =
      plate +
      '<p class="pencil dedication">“I make it out quite plainly.”</p><p class="pencil correction">What, the water?</p><img class="beast" src="dragon.webp" alt="">';
  } else if (n === 1) {
    l =
      heading +
      prose +
      notes +
      '<img class="engraving" src="ship.webp" alt="">';
    r =
      plate +
      '<button class="inset rag loose" aria-label="Unfold Sandy Island chart"><span class="preview deckle"></span><span class="fold"></span><i>Unfold the Coral Sea</i></button>';
  } else if (n === 2) {
    l =
      '<div class="theatre">' +
      plate +
      '<div class="popup"><img src="island0.webp" alt=""></div><div class="foot"></div></div>' +
      notes;
    r = heading + prose + '<img class="engraving" src="whale.webp" alt="">';
  } else if (n === 3) {
    l = '<img class="engraving" src="dragon.webp" alt="">' + heading + prose;
    r = '<div class="traceWrap">' + plate + "</div>" + notes;
  } else {
    l =
      heading +
      '<div class="argument">' +
      notes +
      '<p class="pencil">Then where did the name come from?</p><p class="pencil">A red rock will do. Any red rock.</p></div>';
    r = prose + plate;
  }
  s.innerHTML =
    '<div class="left rag">' +
    l +
    '</div><div class="right rag">' +
    r +
    '</div><div class="spine gutter"><span class="stitch"></span></div>';
  if (!n)
    s.querySelector(".rose").onclick = (e) => {
      e.currentTarget.style.transform = "rotate(" + ++spins * 720 + "deg)";
      s.querySelector(".correction").textContent = [
        "North again.",
        "Still north.",
        "Have you tried turning the book?",
      ][(spins - 1) % 3];
    };
  if (n === 1) s.querySelector(".preview").innerHTML = mapArt(0, true);
  return s;
}
pages.append(spread(0));
function controls() {
  $("#tag").hidden = !page;
  $(".corner").setAttribute(
    "aria-label",
    page === 4 ? "Turn back to contents" : "Turn to " + islands[page][0],
  );
  $("#announce").textContent = page ? islands[page - 1][0] : "Contents";
}
controls();
function begin(n, forward) {
  if (turn || n === page || stage) return;
  const old = pages.firstElementChild,
    next = spread(n);
  next.inert = true;
  pages.prepend(next);
  book.classList.add("turning");
  pages.style.height = Math.max(old.offsetHeight, next.offsetHeight) + "px";
  if (n === 1) clearSoundings(next.querySelector(".preview"), 0, true);
  const curl = pageCurl(old, next, forward, phone.matches);
  turn = { old, next, curl, n, p: 0, lift: 0, forward };
  curl.update(0.0001, 0);
}
function settle(commit) {
  if (!turn || turn.running) return;
  const t = turn;
  t.running = true;
  const start = performance.now(),
    p0 = t.p,
    end = commit ? 1 : 0;
  const duration = reduced.matches
    ? 0
    : Math.max(260, Math.abs(end - p0) * 1050);
  function frame(now) {
    const u = duration ? Math.min(1, (now - start) / duration) : 1,
      p = p0 + (end - p0) * (0.5 - 0.5 * Math.cos(Math.PI * u));
    if (u < 1) {
      t.curl.update(
        p,
        t.lift * (1 - u) +
          Math.sin(Math.PI * p) *
            Math.min(155, innerWidth * 0.17) *
            Math.min(1, u * 5),
      );
      requestAnimationFrame(frame);
      return;
    }
    t.curl.remove();
    (commit ? t.old : t.next).remove();
    pages.style.height = "";
    book.classList.remove("turning");
    if (commit) {
      page = t.n;
      sceneHistory(page ? 1 : 0);
      t.next.inert = false;
      t.next.classList.add("arrive");

      scrollTo(0, 0);
      controls();
      (page
        ? t.next.querySelector(".plate")
        : t.next.querySelector("nav button")
      ).focus({ preventScroll: true, focusVisible: false });
    }
    turn = null;
  }
  requestAnimationFrame(frame);
}
function go(n) {
  if(turn || stage || n===page)return;
  page=n;
  pages.replaceChildren(spread(n));
  if(n===1)clearSoundings($('.preview'),0,true);
  sceneHistory(page ? 1 : 0);
  scrollTo(0,0);
  controls();
  $(page ? '.plate' : 'nav button')?.focus({preventScroll:true,focusVisible:false});
}
for (const edge of document.querySelectorAll(".corner")) {
  const forward = true, dest = () => (page + 1) % 5;
  let start;
  edge.onpointerdown = (e) => {
    if (turn || e.button !== 0) return;
    e.preventDefault();
    edge.setPointerCapture(e.pointerId);
    start = { x: e.clientX, y: e.clientY };
  };
  edge.onpointermove = (e) => {
    if (!start || !edge.hasPointerCapture(e.pointerId)) return;
    if (!turn && start.x - e.clientX > 4) {
      begin(dest(), forward);
      if (turn) Object.assign(turn, start);
    }
    if (!turn || turn.running) return;
    turn.p = Math.max(
      0.0001,
      Math.min(
        0.999,
        ((turn.x - e.clientX) * (forward ? 1 : -1)) / pages.offsetWidth,
      ),
    );
    turn.lift =
      Math.max(0, turn.y - e.clientY) + Math.sin(turn.p * Math.PI) * 55;
    turn.curl.update(turn.p, turn.lift);
  };
  edge.onpointerup = () => {
    if(!start)return;
    start=null;
    if(!turn)return go(dest());
    if(turn.p<.012){
      const {curl,next,n}=turn;
      curl.remove();next.remove();turn=null;pages.style.height="";book.classList.remove("turning");go(n);
    }else settle(turn.p>.28);
  };
  edge.onpointercancel = () => {start=null;settle(false)};
  edge.onclick = (e) => {
    if (!e.detail) go(dest(), forward);
  };
}
const ribbon = $('#tag');
const chartRibbon = ribbon.cloneNode(true);
chartRibbon.removeAttribute('id');
chartRibbon.hidden=false;
const noteRibbon = chartRibbon.cloneNode(true);
$('#chart').prepend(chartRibbon);
$('dialog').prepend(noteRibbon);
ribbon.onclick = () => go(0);
noteRibbon.onclick = () => $('dialog').close();
chartRibbon.onclick = () => {
  restoring = true;
  try { if(step)position(0); back(); }
  finally { restoring = false; }
  go(0);
};
pages.onclick = (e) => {
  if (turn) return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.page) go(+b.dataset.page);
  if (b.matches(".about")) { sceneHistory(true); $("dialog").showModal(); }
  if (!b.matches(".plate,.inset")) return;
  if (!page) return go(1);
  if (page === 3 && !b.classList.contains("lifted")) {
    b.classList.add("lifted");
    b.setAttribute("aria-label", "Open Frisland chart");
    b.querySelector(".caption span").textContent = "Open chart";
    return;
  }
  unfold(b);
};
const charts = [
  {
    date: 1908,
    shores: [
      ["New Caledonia", 842, 573, 32],
      ["Vanuatu", 1020, 159, 57],
      ["Australia", 81, 662, 0],
      ["Chesterfield Reefs", 434, 588, -8],
    ],
    water: "Coral Sea",
    route: [
      [250, 535],
      [344, 465],
      [404, 359],
      [488, 329],
      [600, 384],
    ],
    shape:
      "-19,101 -25,89 -25,65 -19,40 -18,21 -19,0 -15,-23 -14,-59 -9,-87 1,-101 13,-102 19,-95 24,-66 22,-44 18,-23 19,10 15,35 13,65 4,89 -8,99",
    logs: [
      "October 2012 · The Southern Surveyor is mapping the floor of the Coral Sea between dredge sites.",
      "The researchers see a strip of land in their data. The master’s navigation chart shows open water.",
      "The ship passes five kilometres south of the reported position. No island breaks the horizon.",
    ],
  },
  {
    date: 1570,
    shores: [
      ["Ireland", 893, 285, -17],
      ["Britain", 1112, 290, 69],
      ["Celtic Sea", 756, 473, -8],
    ],
    water: "Atlantic Ocean",
    route: [
      [995, 525],
      [833, 551],
      [699, 533],
      [588, 482],
      [600, 380],
    ],
    shape:
      "-72,50 -68,29 -49,9 -44,-8 -23,-21 -13,-42 7,-54 14,-67 35,-62 57,-72 63,-61 49,-34 60,-14 43,4 32,25 7,36 -7,53 -32,49 -49,62",
    logs: [
      "15 July 1480 · An eighty-ton ship sets out from King Road, Bristol. William Worcester records the voyage.",
      "The master, Lloyd, is looking for an island called Brazil somewhere west of Ireland.",
      "18 September · Word reaches Bristol. Storms drove the crew to an Irish port to rest. They found no island.",
    ],
  },
  {
    date: 1570,
    shores: [
      ["Greenland", 208, 142, -24],
      ["Iceland", 736, 171, 0],
      ["Ireland", 965, 660, -65],
      ["Shetland", 1155, 350, 90],
    ],
    water: "North Atlantic",
    route: [
      [1005, 373],
      [895, 366],
      [805, 404],
      [699, 413],
      [600, 380],
    ],
    shape:
      "-79,43 -63,27 -44,26 -59,11 -29,0 -58,-5 -61,-19 -39,-24 -54,-43 -32,-53 -18,-52 -7,-81 12,-70 22,-76 32,-64 39,-43 57,-25 54,-14 68,-7 52,6 50,31 37,37 44,54 35,72 10,66 -5,74 -22,60 -43,58",
    logs: [
      "7 June 1576 · Martin Frobisher sails from Ratcliffe in search of a northwest passage.",
      "26 June · After delays from the wind, the fleet reaches Shetland and turns west.",
      "1 July · Frobisher sees eastern Greenland and takes it for Frisland. The land he saw lies beyond our charted island.",
    ],
  },
  {
    date: 2009,
    shores: [
      ["Yucatán", 876, 620, -10],
      ["Campeche", 786, 693, 18],
      ["Campeche Bank", 810, 444, -9],
    ],
    water: "Gulf of Mexico",
    route: [
      [204, 475],
      [314, 431],
      [422, 407],
      [502, 366],
      [600, 380],
    ],
    shape:
      "-41,16 -32,-11 -22,-16 -11,-27 13,-23 30,-22 44,-8 39,8 25,18 9,21 -15,28 -37,21",
    logs: [
      "March 2009 · The National Autonomous University of Mexico sends Justo Sierra into the Gulf.",
      "The ship surveys 223 square kilometres around 22°33′ N, 91°22′ W. An aerial search complements the soundings.",
      "The echo comes back from a depth of 1,472 metres. The team finds deep-sea sediment at the site.",
    ],
  },
];
function mapArt(i, preview = false) {
  const c = charts[i],
    [coast, depths] = geography[i];
  let seed = 717 + i,
    rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const [labelX, labelY, seaX, seaY, angle] = [
    [763, 371, 645, preview ? 212 : 185, -8],
    [410, 363, 605, 194, -8],
    [403, 382, 595, 268, 0],
    [758, 358, 625, 193, -8],
  ][i];
  let id = preview ? "mini" : "large";
  let s =
    '<svg viewBox="0 0 1200 760" preserveAspectRatio="' +
    (preview ? "xMidYMid slice" : "none") +
    '" aria-hidden="true"><defs><pattern id="' +
    id +
    'lines" width="9" height="7" patternUnits="userSpaceOnUse"><path d="M0 6l5 -4m-1 5 4 -3" stroke="#674924" opacity=".37" stroke-width=".7"/></pattern></defs>';
  let grid = "",
    wind = "",
    waves = "",
    ticks = "";
  for (let k = 0; k < 1200; k += 60)
    grid += "M" + k + " 0v760M0 " + k + "h1200";
  for (let [x, y] of [
    [345, 212],
    [857, 592],
    [1087, 88],
  ])
    for (let k = 0; k < 32; k++) {
      let a = (k * Math.PI) / 16;
      wind +=
        "M" +
        x +
        " " +
        y +
        "l" +
        Math.round(Math.cos(a) * 1540) +
        " " +
        Math.round(Math.sin(a) * 1540);
    }
  for (let k = 0; k < 760; k++) {
    let x = (rand() * 1200) | 0,
      y = (rand() * 760) | 0;
    waves += "M" + x + " " + y + "q3 2 6 0t6 0m-9 3q3 2 7 0";
  }
  for (let k = 0; k < 1200; k += 5) {
    let v = k % 30 ? 4 : 9;
    ticks +=
      "M" +
      k +
      " 0v" +
      v +
      "M" +
      k +
      " 760v-" +
      v +
      "M0 " +
      k +
      "h" +
      v +
      "M1200 " +
      k +
      "h-" +
      v;
  }
  s +=
    '<g class="atlasInk"><g fill="none"><path stroke="#644420" opacity=".24" stroke-width=".65" d="' +
    grid +
    '"/><path stroke="#8d3c23" stroke-width=".58" opacity=".37" d="' +
    wind +
    '"/><path stroke="#326571" opacity=".36" stroke-width=".65" d="' +
    waves +
    '"/></g>';
  s += '<g class="soundings">';
  for (let [x, y, d] of depths)
    if (
      Math.hypot(x - 600, y - 380) > 118 &&
      !(x < 272 && y < 310) &&
      !(x < 292 && y > 480 && i === 2)
    )
      s +=
        '<text x="' +
        x +
        '" y="' +
        y +
        '" fill="#365760" font-size="11.5" font-style="italic">' +
        d +
        "</text>";
  s += "</g>";
  function land(pts, phantom) {
    const path = "M" + pts.join(" ") + "Z";
    let a = '<g stroke-linejoin="round">';
    for (let k = 5; k >= 1; k--)
      a +=
        '<path d="' +
        path +
        '" fill="none" stroke="#296577" stroke-opacity="' +
        (0.1 + 0.052 * (5 - k)) +
        '" stroke-width="' +
        k * 6 +
        '"/><path d="' +
        path +
        '" fill="none" stroke="#f5e8c9" stroke-width="' +
        (k * 6 - 1.4) +
        '"/>';
    a +=
      '<path fill="' +
      (phantom ? "#c6a759" : "#bdbe91") +
      '" stroke="#593c20" stroke-width="1.6" d="' +
      path +
      '"/><path fill="url(#' +
      id +
      'lines)" d="' +
      path +
      '"/>';
    let hatch = "";
    const area = pts.reduce((sum, [x, y], j) => {
        let [u, v] = pts[(j + 1) % pts.length];
        return sum + x * v - u * y;
      }, 0),
      dir = area > 0 ? 1 : -1;
    pts.forEach(([x, y], j) => {
      let [u, v] = pts[(j + 1) % pts.length],
        dx = u - x,
        dy = v - y,
        d = Math.hypot(dx, dy);
      for (let k = 0; k < d; k += 2.2) {
        let l = (2 + rand() * 8) * dir;
        hatch +=
          "M" +
          (x + (dx * k) / d).toFixed(1) +
          " " +
          (y + (dy * k) / d).toFixed(1) +
          "l" +
          ((-dy * l) / d).toFixed(1) +
          " " +
          ((dx * l) / d).toFixed(1);
      }
    });
    return (
      a +
      '<path d="' +
      hatch +
      '" stroke="#5e4428" stroke-width=".67" opacity=".85"/></g>'
    );
  }
  for (let p of coast) s += land(p, false);
  for (let [label, x, y, r] of c.shores)
    s +=
      '<text text-anchor="middle" transform="translate(' +
      x +
      " " +
      y +
      ") rotate(" +
      r +
      ')" class="geo shore">' +
      label +
      "</text>";
  s +=
    `<text class="oceanName" transform="translate(${seaX} ${seaY}) rotate(${angle})" text-anchor="middle">` +
    c.water +
    "</text>";
  const monsters = [
    [897, 225, 180, preview ? 626 : 636, preview ? 442 : 564],
    [300, 437, 206, 590, 580],
    [425, 527, 187, 846, 108],
    [897, 191, 194, 435, 457],
  ][i];
  const [ax, ay, aw, bx, by] = monsters;
  s +=
    '<image href="dragon.webp" x="' +
    ax +
    '" y="' +
    ay +
    '" width="' +
    aw +
    '" height="' +
    aw +
    '" style="mix-blend-mode:multiply"/><image href="whale.webp" x="' +
    bx +
    '" y="' +
    by +
    '" width="132" height="132" style="mix-blend-mode:multiply"/>';
  s += compass().replace(
    "<svg ",
    '<svg x="260" y="127" width="170" height="170" color="#7f3233" ',
  );
  s += '<path stroke="#604421" fill="none" d="' + ticks + '"/></g>';
  const pts = c.shape.split(" ").map((t) => t.split(",").map(Number)),
    rough = [];
  pts.forEach(([x, y], j) => {
    let [u, v] = pts[(j + 1) % pts.length];
    for (let k = 0; k < 6; k++)
      rough.push([
        Math.round(x + ((u - x) * k) / 6 + rand() * 4),
        Math.round(y + ((v - y) * k) / 6 + rand() * 4),
      ]);
  });
  s +=
    '<g class="phantom" transform="translate(600 380)">' +
    land(rough, true) +
    `<text x="${labelX - 600}" y="${labelY - 380}" class="geo" text-anchor="middle">` +
    islands[i][0] +
    "</text></g>";
  s +=
    '<g class="track"><polyline points="' +
    c.route.join(" ") +
    '" stroke="#8e2331" fill="none" stroke-dasharray="6 5" stroke-width="2"/>';
  for (let [x, y] of c.route.slice(1, 4))
    s +=
      '<circle cx="' +
      x +
      '" cy="' +
      y +
      '" fill="#922c31" stroke="#fff1ce" stroke-width="2" r="5"/>';
  return s + "</g></svg>";
}
// Reserve the printed bounds of each legend, creature and compass. Work in
// chart units so fold, tilt and viewport scaling do not displace the reserves.
function clearSoundings(root, index, miniature = false) {
  const svg = root.querySelector("svg");
  const inverse = svg.getCTM().inverse();
  const boxes = [...svg.querySelectorAll(".geo, .oceanName, image, svg")].map(el => {
    const {x, y, width, height} = el.getBBox();
    const m = inverse.multiply(el.getCTM());
    const corners = [[x,y],[x+width,y],[x,y+height],[x+width,y+height]]
      .map(([x,y]) => new DOMPoint(x,y).matrixTransform(m));
    const xs = corners.map(p=>p.x), ys = corners.map(p=>p.y);
    return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
  });
  if (!miniature) {
    const sx = 1200 * vessel.offsetWidth / root.clientWidth;
    const sy = 760 * vessel.offsetHeight / root.clientHeight;
    const route = charts[index].route;
    for (let j=1; j<route.length; j++) {
      const [x,y] = route[j-1], [u,v] = route[j];
      for(let k=0;k<=8;k++){
        const a=x+(u-x)*k/8,b=y+(v-y)*k/8;
        boxes.push([a-sx/2,b-sy*.82,a+sx/2,b+sy*.18]);
      }
    }
  }
  for (const n of svg.querySelectorAll(".soundings text")) {
    const {x,y,width,height}=n.getBBox();
    n.style.visibility=boxes.some(([l,t,r,b]) =>
      x+width+7>l && x-7<r && y+height+7>t && y-7<b) ? "hidden" : "";
  }
}
let lastPlate,
  step = 0,
  drag = null,
  oceanFrame,
  waterProgram;
const vessel = $("#vessel"),
  map = $("#map"),
  log = $("#log"),
  journal = $("#journal");
function unfold(b) {
  chart.dataset.page = page;
  lastPlate = b;
  stage = 1;
  step = 0;
  book.inert = true;
  chart.hidden = false;
  chart.inert = false;
  document.body.style.overflow = "hidden";
  const i = page - 1;
  map.innerHTML = mapArt(i);
  $("#cartouche").innerHTML =
    "<strong>" +
    islands[i][0] +
    "</strong><i>" +
    ["Admiralty · 1908", "Ortelius · 1570", "Ortelius · 1570", "Survey · 2009"][
      i
    ] +
    "</i>";
  $("#guide").innerHTML =
    "<strong>Steer the ship</strong><br>Drag along the red course, or tap to sail.<small>Illustrative route · Island enlarged · Depths in metres</small>";
  position(0);
  clearSoundings(map,i);

  vessel.focus({ preventScroll: true, focusVisible: false });
}
function back() {
  if (stage === 2 || step > 0) {
    position(0);
    vessel.focus({ preventScroll: true });
    return;
  }
  if (!stage) return;
  sceneHistory(1);
  stage = 0;
  chart.inert = true;
  book.inert = false;
  document.body.style.overflow = "";
  lastPlate.focus({ preventScroll: true });
  chart.hidden=true;
}
$("#back").onclick = back;
function moveTo(x, y) {
  let rect = map.getBoundingClientRect();
  vessel.style.left = rect.left + (rect.width * x) / 1200 + "px";
  vessel.style.top = rect.top + (rect.height * y) / 760 + "px";
}
function position(k) {
  sceneHistory(k ? 3 : 2,k);
  step = k;
  stage = k === 4 ? 2 : 1;
  const i = page - 1,
    c = charts[i],
    p = k / 4;
  moveTo(...c.route[k]);
  chart.style.setProperty("--tide", p);
  chart.classList.toggle("arrived", k === 4);
  $("#back").textContent = k ? "Close log" : "Fold chart";
  $("#guide").hidden = k > 0;
  journal.hidden = !k || k === 4;
  journal.textContent = c.logs[k - 1] || "";
  log.hidden = k !== 4;
  if (k === 4) {
    const [, , , , , , title, account, source, url] = islands[i];
    log.innerHTML =
      '<h2 class="press">' +
      title +
      "</h2><p>" +
      account +
      '</p><a href="' +
      url +
      '" target="_blank" rel="noopener">' +
      source +
      "</a>";
    $("#announce").textContent =
      title + " " + log.querySelector("p").textContent;
  }
  vessel.setAttribute(
    "aria-label",
    k === 4
      ? "Replay the voyage"
      : "Steer the ship. Drag along the course or press Enter to advance.",
  );
  if (k) seaMotion();
  else cancelAnimationFrame(oceanFrame);
  chart.classList.toggle("offshore", k >= 2);
}
vessel.onpointerdown = (e) => {
  if (e.button !== 0) return;
  if (stage === 2) {
    position(0);
    return;
  }
  if (stage !== 1) return;
  vessel.setPointerCapture(e.pointerId);
  drag = { x: e.clientX, y: e.clientY, moved: false };
  vessel.classList.add("dragging");
};
vessel.onpointermove = (e) => {
  if (!drag || stage !== 1) return;
  const { left, top, width, height } = map.getBoundingClientRect(),
    x = ((e.clientX - left) * 1200) / width,
    y = ((e.clientY - top) * 760) / height;
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) drag.moved = true;
  if (!drag.moved) return;
  const [u, v] = charts[page - 1].route[step + 1];
  if (
    Math.hypot(((x - u) * width) / 1200, ((y - v) * height) / 760) <
    Math.min(65, width * 0.055)
  )
    position(step + 1);
  if (stage === 1)
    moveTo(Math.max(25, Math.min(x, 1175)), Math.max(35, Math.min(y, 735)));
};
function drop(e) {
  if (!drag) return;
  const moved = drag.moved;
  drag = null;
  vessel.classList.remove("dragging");
  if (stage !== 1) return;
  position(!moved && e.type === "pointerup" ? step + 1 : step);
}
vessel.onpointerup = vessel.onpointercancel = drop;
vessel.onclick = (e) => {
  if (!e.detail) position((step + 1) % 5);
};

window.addEventListener("resize", () => {
  const preview = pages.querySelector(".preview");
  if (preview) clearSoundings(preview, 0, true);
  if (stage) {
    moveTo(...charts[page - 1].route[step]);
    clearSoundings(map, page-1);
  }
});
document.addEventListener("keydown", (e) => {
  if ($("dialog").open) return;
  if (e.key === "Escape") {
    if (stage) back();
    else if (turn && !turn.running) settle(false);
    else if ($(".lifted")) {
      $(".lifted .caption span").textContent = "Lift the tracing";
      $(".lifted").setAttribute("aria-label", "Lift the tracing");
      $(".lifted").classList.remove("lifted");
    } else if (page) go(0);
    return;
  }
  if (stage) {
    if (e.key === "ArrowRight" && step < 4) position(step + 1);
    if (e.key === "ArrowLeft" && step) position(step - 1);
    return;
  }
  if (e.key === "ArrowRight") go((page + 1) % 5, true);
  if (e.key === "ArrowLeft" && page) go(page - 1);
  if (e.key === "Home" && page) go(0);
});
// The sea is shaded from a moving height field. Adjacent samples give the
// surface normal for skylight, reflected sun and the white tips of waves.
function waterRenderer(canvas) {
  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    preserveDrawingBuffer: true,
  });
  if (!gl) return fallbackSea(canvas);
  const program = gl.createProgram();
  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",
  );
  shader(
    gl.FRAGMENT_SHADER,
    `precision highp float;
 uniform float t;uniform vec2 size;
 float hash(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 float heightAt(vec2 p){
  float a=.57,h=0.;vec2 drift=vec2(t*.24,t*.15);
  for(int j=0;j<6;j++){
   float r=noise(p+drift),s=noise(p.yx-drift);
   h+=a*(1.-abs(r+s-1.));
   p=mat2(1.76,1.03,-1.03,1.76)*p+3.5;
   a*=.46;drift*=1.23;
  }
  return h;
 }
 void main(){
  vec2 uv=gl_FragCoord.xy/size;
  vec2 p=vec2((uv.x-.5)*size.x/size.y,uv.y*1.75)*5.2/(1.42-uv.y*.78);
  float h=heightAt(p),dx=heightAt(p+vec2(.006,0.))-h,dy=heightAt(p+vec2(0.,.006))-h;
  vec3 n=normalize(vec3(dx*35.,dy*37.,1.));
  float gleam=pow(max(0.,dot(n,normalize(vec3(-.34,.72,1.)))),17.);
  float shine=exp(-pow(abs(uv.x-.31)*4.,2.))*.85+.12;
  vec3 col=mix(vec3(.018,.115,.16),vec3(.07,.47,.49),smoothstep(.24,1.08,h));
  col+=vec3(.36,.49,.51)*max(n.y,0.)*.66+vec3(1.,.90,.64)*gleam*shine;
  col+=vec3(.68,.8,.8)*smoothstep(.99,1.14,h);
  gl_FragColor=vec4(col,1.);
 }`,
  );
  gl.linkProgram(program);
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const attr = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
  const time = gl.getUniformLocation(program, "t"),
    size = gl.getUniformLocation(program, "size");
  return (now) => {
    const w = Math.min(innerWidth, 980),
      h = Math.round((w * innerHeight) / innerWidth);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(size, w, h);
    }
    gl.uniform1f(time, now * 0.00065);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
function fallbackSea(canvas) {
  const ctx = canvas.getContext("2d");
  canvas.width = 850;
  canvas.height = 600;
  return (t) => {
    ctx.clearRect(0, 0, 850, 600);
    ctx.strokeStyle = "#d5f6ef66";
    for (let j = 0; j < 190; j++) {
      ctx.beginPath();
      let x = (j * 71) % 850,
        y = j * 3.3;
      for (let k = 0; k < 90; k += 2)
        ctx.lineTo(x + k, y + Math.sin(k * 0.12 + j + t * 0.001) * 3);
      ctx.stroke();
    }
  };
}
function seaMotion() {
  cancelAnimationFrame(oceanFrame);
  waterProgram ??= waterRenderer($("#sea"));
  function render(t) {
    if (!stage || !step) return;
    waterProgram(t);
    if (!reduced.matches) oceanFrame = requestAnimationFrame(render);
  }
  render(performance.now());
}


const atlasTitle=document.title;
let restoring=false;
function sceneHistory(level,k=0){
  const depth=Number(level),about=level===true;
  document.title=page ? islands[page-1][0]+(depth>1?' chart':'')+' — '+atlasTitle : about?'About — '+atlasTitle:atlasTitle;
  if(restoring)return;
  const path=about?'#plates':page?'#island/'+page+(depth>1?'/chart/'+k:''):location.href.split('#')[0];
  history[depth===3 && history.state?.depth===3?'replaceState':'pushState']({depth,page,k,about},'',path);
}
function atlasAddress(){
  if(location.hash==='#plates')return {about:true,depth:1};
  const match=location.hash.match(/^#island\/([1-4])(?:\/chart\/([0-4]))?$/);
  if(!match)return {};
  return {page:+match[1],depth:match[2]===undefined?1:+match[2]?3:2,k:+match[2]||0};
}
if(!history.state && location.hash)history.replaceState(atlasAddress(),'');
function restoreAtlas(){
  const {depth=0,page:n=0,k=0,about=false}=history.state||atlasAddress();
  restoring=true;
  try{
    if($('dialog').open&&!about)$('dialog').close();
    if(stage && (depth<2||n!==page)){if(step)position(0);back()}
    if(n!==page)go(n);
    if(depth>=2&&!stage)unfold($('.plate'));
    if(stage && step!==k)position(k);
    if(about&&!$('dialog').open)$('dialog').showModal();
    sceneHistory(about ? true : depth, k);
  }finally{restoring=false}
}
addEventListener('popstate',restoreAtlas);
$('dialog').addEventListener('close',()=>{if(history.state?.about)sceneHistory(0)});
if(history.state?.depth)restoreAtlas();
