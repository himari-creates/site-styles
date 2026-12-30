const drawing = document.querySelector("#drawing"),
  notes = document.querySelector("#notes");
let seed = 6,
  rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join(""),
  B = "#104393",
  D = "#082d70",
  W = "#eef8ef",
  Y = "#ffdb55",
  H = "url(#hatch)",
  g = (t, s, a = "") => `<g transform="${t}" ${a}>${s}</g>`,
  at = (x, y, s, r = 0, k = 1) =>
    g(`translate(${x} ${y}) rotate(${r}) scale(${k})`, s),
  p = (d, f = "none", w = 1.7, c = W, o = 1) =>
    `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`,
  l = (x, y, a, b, w = 1.5, c = W, o = 1) =>
    p(`M${x} ${y}L${a} ${b}`, "none", w, c, o),
  rect = (x, y, w, h, f = B, b = 2, c = W) =>
    p(`M${x} ${y}h${w}v${h}h-${w}Z`, f, b, c),
  circle = (x, y, r, f = B, w = 1.6, c = W) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${c}" stroke-width="${w}"/>`,
  txt = (x, y, s, z = 30, font = "Hand", color = W, a = "start", extra = "") =>
    `<text x="${x}" y="${y}" style="font:${z}px ${font};fill:${color}" text-anchor="${a}" ${extra}>${s}</text>`,
  pen = (x, y, s, z = 38, r = -6) =>
    at(x, y, txt(0, 0, s, z, "Caveat", Y, "middle"), r),
  act = (id, name, body, mark = "") =>
    `<g data-act="${id}" role="button" tabindex="0" aria-label="${name}">${body}<g class="mark">${mark}</g></g>`,
  defs = `<defs><linearGradient id="canopy" gradientUnits="userSpaceOnUse" x1="300" x2="558"><stop stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient><mask id="treeEdge" maskUnits="userSpaceOnUse" x="-200" y="-100" width="2100" height="1150"><rect x="-200" y="-100" width="2100" height="1150" fill="url(#canopy)" stroke="none"/></mask><linearGradient id="vertical" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="50" y2="617"><stop stop-color="black"/><stop offset=".16" stop-color="white"/><stop offset=".8" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient><mask id="phoneTree" maskUnits="userSpaceOnUse" width="800" height="850" x="-150" y="0"><rect x="-150" width="800" height="850" fill="url(#vertical)" stroke="none"/></mask><clipPath id="leaves"><rect x="0" y="95" width="2000" height="2000" fill="white"/></clipPath></defs><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="5" height="5" stroke="none" fill="${D}"/><path d="M1 0V6" stroke="#bce5ff" opacity=".43" stroke-width="1.2"/></pattern><pattern id="stripe" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><path d="M1 0V5" stroke="${W}" stroke-width="2"/></pattern></defs>`;
function plank(x, y, w, h, f = B) {
  return at(
    x,
    y,
    rect(0, 0, w, h, f, 1.5) +
      many(5, (i) => {
        let a = rnd() * w * 0.8,
          b = 3 + rnd() * (h - 6);
        return p(
          `M${a} ${b}q${w * 0.11} ${rnd() * 5 - 2.5} ${w * 0.2} 0`,
          "none",
          0.85,
          W,
          0.55,
        );
      }) +
      circle(7, h / 2, 1, W, 0.5) +
      circle(w - 7, h / 2, 1, W, 0.5),
  );
}
function leaf() {
  if (tree) return at(0, 0, specimen(tree), 0, 0.19);
  return (
    p(
      "M0 0 Q-4 -7 -10 -8 Q-17 -11 -10 -15 C-5 -20 -23 -19 -16 -27 C-8 -30 -20 -41 -11 -43 Q-4 -40 -6 -48 Q0 -64 6 -47 Q5 -39 12 -43 Q20 -41 12 -32 C8 -26 23 -29 14 -20 Q6 -16 12 -13 Q16 -9 0 0Z",
      B,
      1.4,
    ) +
    p(
      "M0 5 Q-2 -20 1 -49 M0 -10L-8 -13M0 -16L10 -24M0 -22L-11 -26M0 -29L10 -38M0 -35L-9 -40",
      "none",
      1,
    )
  );
}
function sprig(x, y, r, k = 1) {
  return at(
    x,
    y,
    p("M0 0Q50 -42 150 -54") +
      many(7, (i) =>
        at(
          i * 18 + 30,
          -20 - i * 6,
          leaf(),
          (i % 2 ? 129 : 2) + rnd() * 40,
          0.7 + rnd() * 0.55,
        ),
      ),
    r,
    k,
  );
}
function limb(x, y, r, len, w) {
  let edge = (i) =>
    `M${i * w} 0 C${(i - 0.22) * w} ${-len * 0.39} ${(0.27 + i * 0.72) * w} ${-len * 0.66} ${(0.09 + i * 0.47) * w} ${-len}`;
  return at(
    x,
    y,
    p(
      edge(0) +
        `h${w * 0.47}C${0.99 * w} ${-len * 0.66} ${0.78 * w} ${-len * 0.39} ${w} 0`,
      B,
      2,
    ) +
      many(84, (i) => {
        let t = rnd(),
          a = rnd() * 0.89,
          b = Math.min(1, a + 0.025 + rnd() * 0.35),
          pt = (u) => [
            w * (t * (1 - 0.53 * u) + 0.09 * u - 0.08 * Math.sin(u * 6)),
            -len * u,
          ];
        return p(
          "M" +
            many(8, (j) => {
              let [X, Z] = pt(a + ((b - a) * j) / 7);
              return `${X + rnd() * 3} ${Z} `;
            }),
          "none",
          rnd() * 1.4 + 0.45,
          W,
          0.3 + rnd() * 0.6,
        );
      }),
    r,
  );
}
function homeTree() {
  return (
    g("", limb(848, 1700, 6, 1900, [235, 204, 174][tree]), 'id="trunk"') +
    limb(1030, 819, [45, 38, 22][tree], 760, [105, 83, 58][tree]) +
    limb(1100, 310, [51, 35, 27][tree], 550, [95, 75, 54][tree]) +
    limb(1110, 235, [-43, -55, -19][tree], 460, [85, 71, 46][tree]) +
    limb(1300, 125, 22, 240, 45) +
    (tree === 2
      ? at(
          848,
          1700,
          many(95, (i) => {
            let t = i / 95;
            return l(
              5 + rnd() * 41,
              -t * 1900,
              64 + rnd() * 39,
              -t * 1900 + 1,
              2 + rnd() * 5,
              W,
              0.75,
            );
          }),
          6,
        )
      : "") +
    many(small ? 0 : 8, (i) =>
      sprig(
        1180 + rnd() * 380,
        rnd() * 100 - 25,
        rnd() * 360,
        0.9 + rnd() * 0.7,
      ),
    ) +
    many(small ? 0 : 5, (i) =>
      sprig(860 + rnd() * 210, rnd() * 65 - 47, 180 + rnd() * 120, 1.25),
    ) +
    many(5, (i) =>
      sprig(1440 + rnd() * 165, 615 + rnd() * 240, 210 + rnd() * 110, 1.25),
    )
  );
}
function dim(x, y, len, r, label) {
  return g(
    "",
    at(
      x,
      y,
      p(
        `M0 -18V18M${len} -18V18M-18 0H${len + 18}M-6 7L6 -7M${len - 6} 7l12 -14`,
        "none",
        1.2,
      ) +
        txt(
          len / 2,
          -9,
          label,
          18,
          "Barlow",
          W,
          "middle",
          'letter-spacing="2" paint-order="stroke" stroke-width="6" class="size"',
        ),
      r,
    ),
    'class="annotation"',
  );
}
const front = "matrix(1 .22 0 1 710 300)",
  side = "matrix(1 -.39 0 1 1010 366)";
function windowPane(x, y, w, h) {
  return at(
    x,
    y,
    rect(-6, -6, w + 12, h + 12, H) +
      rect(0, 0, w, h, D) +
      many(7, (i) => l(6 + i * 5, h * 0.42, 21 + i * 5, 6, 0.8, W, 0.6)) +
      rect(w / 2 - 3, 0, 6, h) +
      rect(0, h / 2 - 3, w, 6) +
      plank(-10, h, w + 20, 10),
  );
}
function walls() {
  return (
    g(
      side,
      many(10, (i) => plank(0, i * 22, 243, 22, "#0b357a")) +
        g("", windowPane(50, 43, 125, 103), 'id="pane"') +
        rect(229, 0, 14, 220, H),
    ) +
    g(
      front,
      many(11, (i) => plank(0, i * 20, 300, 20)) +
        p("M0 0L150 -165 300 0Z", B) +
        many(10, (i) => l(15 * i, -16.5 * i, 300 - i * 15, -16.5 * i, 1.1)) +
        circle(150, -64, 37, H, 3) +
        circle(150, -64, 29, D, 3) +
        p("M122 -64H178M150 -92V-36", "none", 4) +
        rect(4, 0, 12, 220) +
        rect(284, 0, 12, 220) +
        windowPane(161, 35, 97, 94) +
        rect(32, 26, 109, 194, H) +
        rect(40, 34, 93, 186, D) +
        many(5, (i) => at(41 + i * 18.2, 218, plank(0, 0, 182, 18), -90)) +
        plank(40, 40, 92, 12) +
        plank(40, 191, 92, 12) +
        circle(115, 130, 5, W) +
        at(
          79,
          83,
          l(-47, 0, 7, -25) +
            l(7, -25, 65, 0) +
            rect(-60, 0, 135, 36, D) +
            (page === "home"
              ? txt(7, 25, "NO BROTHERS", 21, "Hand", Y, "middle")
              : star(7, 18, 0.85)),
          -8,
        ),
    )
  );
}
function roof() {
  return (
    g(
      "matrix(1 -.39 .94 1.25 860 124)",
      many(12, (i) => plank(0, i * 17, 275, 17, i % 3 ? B : "#174e9d")) +
        rect(-5, -6, 285, 10, H),
    ) +
    p("M681 327 L860 132 1049 385 1049 403 860 157 681 345Z", H, 2.5) +
    p("M679 320L860 124 1052 379 1052 389 860 138 679 332Z", B, 3) +
    p("M1052 379L1328 272 1328 284 1052 391Z", B, 2.5) +
    p("M860 124L1135 17 1328 272 1052 379Z", "none", 2) +
    at(
      886,
      121,
      l(0, 0, 0, -120, 4) +
        p(
          "M0 -116Q28 -128 49 -113T107 -109L77 -86 104 -60Q65 -53 42 -69T0 -65Z",
          Y,
          2,
          Y,
        ) +
        p("M29 -83l-4 -19 12 11 8 -13 7 16 12 -9 -6 19Z", D, 2, D),
    )
  );
}
function deck() {
  return (
    g(
      "matrix(1 .22 1 -.39 590 560)",
      many(17, (i) => plank(0, i * 20, 450, 20)),
    ) +
    g(
      "matrix(1 .22 0 1 590 560)",
      plank(0, 0, 450, 24, H) + plank(10, 24, 426, 18, D),
    ) +
    g(
      "matrix(1 -.39 0 1 1040 659)",
      plank(0, 0, 340, 24, H) + plank(0, 24, 326, 18, D),
    )
  );
}
function rail(x, y, w, k) {
  return g(
    `matrix(1 ${k} 0 1 ${x} ${y})`,
    many(Math.floor(w / 36) + 1, (i) =>
      rect((i * w) / Math.floor(w / 36) - 6, -107, 12, 108, H),
    ) +
      plank(-10, -103, w + 20, 15) +
      plank(-8, -44, w + 16, 9) +
      many(2, (i) => circle(i * w, -96, 2, W)),
  );
}
function braces() {
  return (
    p(
      "M616 583L951 863 964 832 648 579Z M1315 552L1101 824 1105 867 1350 545Z",
      H,
      2.5,
    ) +
    p(
      "M616 583L951 863 951 847 634 580Z M1315 552L1101 824 1106 838 1331 549Z",
      B,
    ) +
    circle(929, 834, 6) +
    circle(1143, 793, 6)
  );
}
function ladder() {
  return g(
    "matrix(1 .22 -.31 1 777 608)",
    many(28, (i) => plank(0, 30 + i * 40, 108, 13, H)) +
      rect(-5, -20, 15, 1140) +
      rect(99, -20, 15, 1140) +
      many(
        28,
        (i) => circle(2, i * 40 + 34, 2, W) + circle(106, i * 40 + 34, 2, W),
      ),
  );
}
function bucket() {
  return (
    p("M-44 0Q0 -103 44 0", "none", 3) +
    p("M-46 0L-34 75Q0 91 34 75L46 0Z", B, 3) +
    many(9, (i) => l(-41 + i * 10, 3, -31 + i * 7.6, 76, 1.5)) +
    p(
      "M-45 8Q0 23 45 8L43 18Q0 34 -43 18Z M-37 60Q0 74 37 60L36 70Q0 84 -36 70Z",
      H,
      2,
    ) +
    p("M-46 0C-46 -15 46 -15 46 0S-46 15 -46 0Z", D, 2.5) +
    p("M-29 3L-33 -37 7 -43 24 -31 28 5Q0 11 -29 3Z", W) +
    p(
      "M6 -42L7 -28 23 -31M-23 -23L0 -26M-22 -15L15 -19M-20 -7L13 -11",
      "none",
      2,
      B,
    )
  );
}
function crane() {
  return (
    p("M670 547V348H686V547Z M677 467L499 321 533 325 682 445Z", H) +
    at(456, 292, plank(0, 0, 253, 18), 12) +
    circle(481, 304, 16, D, 3) +
    circle(481, 304, 7) +
    p("M465 305V560M497 303L675 488", "none", 2) +
    circle(465, 561, 5)
  );
}
function star(x, y, k = 1) {
  return at(x, y, p("M-14 -5L14 -7 -9 11 0 -17 10 11Z", "none", 2.6, Y), -8, k);
}
function heading() {
  return g(
    "",
    at(
      62,
      177,
      p(
        "M-51 -94H544M-39 1H533M-8 -112V138M-34 116H335M498 -121V29",
        "none",
        1,
        W,
        0.52,
      ) +
        ["TREEHOUSE", "PLANS"]
          .map((t, i) =>
            txt(
              0,
              i * 114,
              t,
              132,
              "Barlow",
              "url(#stripe)",
              "start",
              `textLength="${i ? 304 : 494}" lengthAdjust="spacingAndGlyphs" stroke="${W}" styleX=""`,
            ).replace('style="', 'style="stroke:#f2f8ed;stroke-width:2.4px;'),
          )
          .join("") +
        at(
          331,
          87,
          txt(0, 0, "by Dad", 36, "Hand") + pen(89, 50, "+ Nell!", 44, -9),
          5,
        ) +
        star(505, 66, 0.85) +
        star(473, 33, 0.52),
      -4,
    ),
    'class="annotation"',
  );
}
let exposed = false,
  tree = 0,
  page = "home",
  part = 0,
  room = 0,
  small = false,
  width,
  height,
  checked = new Set(),
  busy = false;
const species = ["English oak", "Field maple", "Silver birch"],
  span = [2400, 2100, 1800];
function sun() {
  return (
    circle(0, 0, 32, "none", 3, Y) +
    p("M-14 -8l1 5M11 -8v5M-12 8Q0 24 14 7", "none", 3, Y) +
    many(13, (i) =>
      at(0, 0, p("M0 -43l-2 -" + (13 + (i % 3) * 5), "none", 3, Y), i * 27.7),
    )
  );
}
function home() {
  let house = fittedHouse();
  let roofLabel = small
    ? pen(560, 120, "Lift the roof", 57)
    : pen(656, 66, "Lift the roof", 39);
  return (
    (small
      ? '<g clip-path="url(#leaves)">' +
        homeTree() +
        "</g>" +
        sprig(1324, 194, -115, 1.51) +
        sprig(1179, 164, -15, 1.55)
      : homeTree()) +
    at(
      0,
      56,
      house +
        act("explode", "Lift the roof", g("", roof()), roofLabel) +
        act(
          "inside",
          "Look inside",
          rect(742, 322, 115, 236, "transparent", 0),
          small
            ? pen(1230, 760, "Look inside", 54)
            : pen(1345, 339, "Look inside", 37, -9) +
                rect(1047, 319, 160, 140, "transparent", 0),
        ) +
        act(
          "cuts",
          "Cutting list",
          g("", fit(at(465, 613, bucket()))),
          small
            ? pen(537, 846, "Cutting list", 58)
            : pen(280, 645, "Cutting list", 43),
        ) +
        act(
          "trees",
          "Change tree",
          rect(949, 706, 192, 280, "transparent", 0) +
            g(
              "",
              at(
                1017,
                770,
                many(6, (i) => circle(0, 0, 34 - i * 5, i ? B : D, 1.3)),
              ),
              'id="knot"',
            ),
          small
            ? pen(1139, 994, "Change tree", 55)
            : pen(1272, 759, "Change tree", 40),
        ) +
        (small
          ? ""
          : dim(
              562 + tree * 46,
              647,
              181 - tree * 19,
              12.4,
              [750, 656, 563][tree] + " mm",
            ) +
            dim(1070, 742, 344, -21.3, "1 800 mm") +
            dim(553 + tree * 49, 347, 182, 90, "900 mm")),
    ) +
    (small
      ? at(385, -501, heading(), 0, 1.59) +
        at(988, 1255, treeLabel(), -6, 1.88) +
        sprig(340, 1650, -55, 2.5) +
        sprig(1330, 1660, -114, 2.1)
      : heading() +
        many(6, (i) =>
          sprig(-80 + rnd() * 165, 960 + rnd() * 50, -115 + rnd() * 110, 1.6),
        ) +
        sprig(-68, 716, -65, 1.04) +
        at(370, 406, sun(), 13, 0.89) +
        at(
          104,
          453,
          txt(0, 0, species[tree], 32, "Hand") +
            txt(
              0,
              49,
              `${span[tree]} × 1800 mm`,
              23,
              "Barlow",
              W,
              "start",
              'letter-spacing="2"',
            ),
          -4,
        )) +
    act("wish", "Pet the cat", "", at(970, 588, cat(), 0, 1.1))
  );
}
function treeLabel() {
  return (
    txt(0, 0, species[tree], 29) +
    txt(0, 45, span[tree] + " × 1800 mm", 23, "Barlow")
  );
}
function cat() {
  return (
    p(
      "M-20 0Q-30 -18 -14 -43Q-24 -49 -19 -75L-8 -64Q0 -68 8 -63L18 -75Q23 -45 12 -43Q30 -9 15 4Z",
      B,
      2.8,
      Y,
    ) +
    p(
      "M17 2Q54 20 47 43T32 41M-11 -54l3 1M7 -52l3 -1M-3 -48h4M-9 -22L-6 1M4 -23V2M-16 -50l-12 -3M15 -48l11 -3",
      "none",
      2.8,
      Y,
    )
  );
}
const lifts = [0, 0, 0, 0];
function lettering(x, y, label, z, angle = 0) {
  return at(
    x,
    y,
    txt(0, 0, label, z, "Barlow", "url(#stripe)", "start", 'class="etched"'),
    angle,
  );
}
function dimensions() {
  return [
    "1600 mm ridge",
    "1200 mm high",
    span[tree] + " × 1800 mm",
    "2 × 90 mm wide",
  ];
}
function joint(i) {
  const detail = [
    () =>
      p("M-156 0L0 -98 156 0 156 22 0 -76 -156 22Z", H, 3) +
      rect(-16, -77, 32, 126) +
      circle(0, -55, 5) +
      circle(0, -29, 5) +
      p("M-179 15L0 -99 183 16", "none", 1.3) +
      l(-67, 22, -22, 22, 1.5, W),
    () =>
      windowPane(-101, -92, 202, 144) +
      p("M-130 -109V89M130 -109V89M-125 -80H125", "none", 1, W, 0.6),
    () =>
      at(
        -114,
        -87,
        many(4, (j) => plank(0, j * 37, 228, 37)) +
          rect(25, 6, 18, 136, H) +
          rect(185, 6, 18, 136, H) +
          circle(114, 116, 11, D, 3),
        -5,
      ),
    () =>
      at(
        -113,
        -86,
        plank(0, 0, 223, 34) +
          rect(134, 34, 42, 125, H) +
          p("M0 34L135 158V128L34 34Z", B, 2.5) +
          circle(19, 41, 5) +
          circle(126, 136, 5),
      ),
  ][i]();
  return at(161, 561, detail, -6, 0.93);
}
function exploded() {
  const names = ["Roof", "Walls", "Deck", "Braces"],
    dims = dimensions();
  // Each layer has its own travel, landing point and hand-lettered callout.
  const positions = small
    ? [
        [30, 94, 0.395, 287, 161],
        [142, 268, 0.413, 24, 320],
        [20, 466, 0.422, 223, 597],
        [95, 616, 0.39, 26, 698],
      ]
    : [
        [95, 23, 1.01, 893, 219],
        [566, 265, 1.01, 1161, 398],
        [543, 593, 1.1, 309, 657],
        [545, 756, 1.07, 377, 856],
      ];
  const pieces = [
    p("M681 327L959 219 1135 17 860 124Z", H) + roof(),
    walls(),
    fittedDeck(),
    braces(),
  ];
  const labels = small
    ? ["1600 ridge", "1200 high", span[tree] + " × 1800", "90 wide"]
    : dims;
  const offsets = [
    [679, 0],
    [710, 135],
    [590, 427],
    [616, 545],
  ];
  const leaders = small
    ? ["M-4 11l-38 6", "M75 10l51 -8", "M-8 -5l-38 -22", "M76 -5l35 -47"]
    : [
        "M-22 18L-68 19 -181 -26",
        "M-16 12L-48 16 -132 51",
        "M150 -11L206 -28 327 -4",
        "M163 -12L214 -15 293 19",
      ];
  let scaffold = small
    ? "M74 147L189 285 53 501 151 657M272 157L344 312 280 509 354 673"
    : "M231 301L514 394 568 661 603 799M781 279L1017 357 1272 635 1238 711M347 125L653 216 931 541 884 930";
  let out = g(
    "",
    p(scaffold, "none", small ? 1 : 1.6, W, 0.55),
    'stroke-dasharray="8 10" class="annotation"',
  );
  for (let i of [3, 2, 1, 0]) {
    const [x, y, k, tx, ty] = positions[i],
      [ox, oy] = offsets[i];
    let art = at(
      x,
      y,
      g(
        "scale(1 " + (small ? 1 : [0.704, 0.685, 0.69, 0.82][i]) + ")",
        at(-ox, -oy, pieces[i]),
      ),
      0,
      k,
    );
    let label = at(
      tx,
      ty,
      rect(-5, -38, small ? 100 : 170, small ? 74 : 87, "transparent", 0) +
        p(leaders[i], "none", small ? 1.3 : 2.2, W) +
        txt(0, 0, names[i], small ? 31 : 60, "Hand") +
        txt(0, small ? 24 : 40, labels[i], small ? 18 : 31, "Barlow") +
        (part === i
          ? star(small ? -11 : -24, small ? -22 : -40, small ? 0.43 : 0.83)
          : ""),
      -5,
    );
    out += g(
      "",
      act(
        "part" + i,
        names[i] + ", " + dims[i] + ". Drag up or press Enter to lift.",
        g("", art, 'class="piece"'),
        label,
      ),
      `class="layer" style="transform:translateY(${-lifts[i] * travel()}px)"`,
    );
  }
  return (
    out +
    (small
      ? at(
          215,
          38,
          pen(36, 0, "Pull a part up", 25, 0) +
            txt(62, 24, "All sizes in mm", 17, "Hand", W, "middle"),
        ) +
        txt(
          195,
          797,
          [
            "A dry spot for the cat.",
            "A lookout at biscuit height.",
            "Leave room for the hatch!",
            "Dad measures the fork.",
          ][part],
          25,
          "Caveat",
          Y,
          "middle",
        )
      : at(1052, 58, pen(109, 0, "Pull a part up", 43, -3)) +
        g(
          "",
          joint(part) +
            at(
              39,
              728,
              txt(
                0,
                0,
                ["Ridge joint", "Lookout", "Hatch lid", "Brace joint"][part],
                41,
                "Barlow",
              ) +
                txt(
                  0,
                  42,
                  [
                    "Two pitches carry rain",
                    "The side window faces",
                    "Four boards on two battens.",
                    "Cut the angle to match",
                  ][part],
                  28,
                ) +
                txt(
                  0,
                  76,
                  [
                    "past the walls.",
                    "the bucket lift.",
                    "Leave 2 mm each side.",
                    "the fork of the tree.",
                  ][part],
                  28,
                ) +
                pen(
                  188,
                  134,
                  [
                    "Keep my cat dry!",
                    "I see biscuits!",
                    "Mind the hole.",
                    "Over to you, Dad.",
                  ][part],
                  41,
                ),
              -4,
            ),
          'id="detail"',
        ))
  );
}
function travel() {
  return small ? 44 : 92;
}
let drag = null,
  swallow = false;
function movePiece(i, n, animate = false) {
  let el = $('[data-act="part' + i + '"]').parentNode;
  el.style.transition =
    animate && !calm.matches
      ? "transform .32s cubic-bezier(.16,.84,.2,1.12)"
      : "none";
  lifts[i] = Math.max(0, Math.min(1, n));
  el.style.transform = "translateY(" + -travel() * lifts[i] + "px)";
}
function selectPart(i) {
  if (part === i) return;
  part = i;
  const temp = document.createElementNS("http://www.w3.org/2000/svg", "g");
  temp.innerHTML = exploded();
  document
    .querySelectorAll(".layer .mark")
    .forEach(
      (m, j) => (m.innerHTML = temp.querySelectorAll(".mark")[j].innerHTML),
    );
  let old = small ? $("#art").lastElementChild : $("#detail");
  old.replaceWith(temp.lastElementChild);
}
drawing.addEventListener("pointerdown", (e) => {
  const a = e.target.closest("[data-act^=part]");
  if (!a || busy || e.button !== 0 || drag) return;
  let i = +a.dataset.act.slice(-1);
  a.setPointerCapture(e.pointerId);
  drag = {
    i,
    y: e.clientY,
    prev: lifts[i],
    scale: $("#art").getScreenCTM().d,
    id: e.pointerId,
  };
  selectPart(i);
});
drawing.addEventListener("pointermove", (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  let dy = drag.y - e.clientY;
  if (Math.abs(dy) > 4) drag.moved = true;
  if (drag.moved) movePiece(drag.i, drag.prev + dy / (drag.scale * travel()));
});
function drop(e) {
  if (!drag || drag.id !== e.pointerId) return;
  if (drag.moved) {
    movePiece(drag.i, lifts[drag.i] > 0.42 ? 1 : 0, true);
    swallow = true;
    setTimeout(() => (swallow = false), 100);
  }
  drag = null;
}
drawing.addEventListener("pointerup", drop);
drawing.addEventListener("pointercancel", drop);
let lift = false,
  hatch = false,
  rule = false;
function interior() {
  let frame =
    rect(121, 145, 720, 440, D) +
    many(12, (i) => plank(121, 145 + i * 36, 720, 36)) +
    many(2, (i) =>
      g(
        `matrix(${i ? -1 : 1} ${i ? 0.74 : 0.74} 0 1 ${i ? 841 : 121} 145)`,
        many(12, (j) => plank(-200, j * 36, 200, 36, D)),
      ),
    ) +
    p("M121 577H841L1155 907H-190Z", B) +
    many(15, (i) => l(121 + 51.4 * i, 577, -190 + 96 * i, 907)) +
    many(9, (i) =>
      l(121 - 4.8 * i * i, 577 + 5 * i * i, 841 + 4.8 * i * i, 577 + 5 * i * i),
    ) +
    p("M-60 12L478 -120 1030 18 841 145 121 145Z", H) +
    plank(112, 124, 740, 32) +
    rect(111, 134, 20, 443) +
    rect(831, 134, 20, 443) +
    g("", windowPane(472, 203, 300, 247), 'id="innerPane"') +
    sprig(475, 338, -25, 1.2) +
    sprig(765, 417, 197, 1.1) +
    p("M474 201V451H772V201ZM479 206H767V446H479Z", B) +
    rect(616, 202, 13, 247) +
    rect(473, 314, 300, 12) +
    at(
      215,
      555,
      plank(0, 0, 178, 22) +
        plank(4, -22, 154, 22, H) +
        plank(-8, -42, 182, 20) +
        cat(),
      0,
      1.08,
    ) +
    at(
      900,
      109,
      l(0, -100, 0, 60) +
        p("M-12 60H12L50 115H-50Z", H) +
        p("M-17 115Q0 164 17 115Z", Y, 2, Y),
    );
  return (
    frame +
    act(
      "rule",
      "Read the house rules",
      at(
        270,
        257,
        p("M-91 0L0 -73 103 0") +
          circle(0, -73, 4) +
          rect(-111, 0, 237, 106, D) +
          txt(8, 43, rule ? "CATS" : "NO", 34, "Hand", W, "middle") +
          txt(8, 84, rule ? "WELCOME" : "BROTHERS", 34, "Hand", Y, "middle"),
        -6,
      ),
      pen(278, 427, "Turn over", 49),
    ) +
    act(
      "lift",
      "Work the bucket lift",
      l(697, 134, 697, lift ? 278 : 501, 5) +
        at(697, lift ? 345 : 568, bucket(), 0, 1.29),
      pen(543, 390, lift ? "Lower it" : "Hoist it!", 41),
    ) +
    act(
      "hatch",
      "Open or close the trapdoor",
      p("M286 627H563L604 803H209Z", D, 4) +
        (hatch
          ? many(4, (i) =>
              l(322 - i * 7, 660 + i * 42, 486 - i * 4, 660 + i * 42, 11),
            ) +
            p("M286 627L294 467H564V627Z", H, 4) +
            plank(294, 480, 271, 18) +
            plank(290, 594, 276, 18)
          : g(
              "matrix(1 0 -.43 1 286 627)",
              many(6, (i) => plank(0, i * 29, 277 + i * 19, 29)) +
                circle(173, 144, 14, D, 5),
            )),
      pen(718, 767, hatch ? "Shut it" : "Trapdoor!", 51),
    )
  );
}
function specimen(i) {
  let outline = [
    "M0 0C-39 -15 -91 -1 -78 -43C-67 -70 -133 -52 -121 -94C-118 -123 -74 -104 -94 -142C-141 -177 -126 -214 -91 -200C-52 -187 -114 -280 -60 -260C-14 -230 -57 -314 0 -323C53 -322 14 -248 54 -260C103 -278 55 -194 92 -210C133 -227 147 -173 94 -145C69 -123 125 -130 126 -91C129 -61 68 -77 84 -38Q95 -14 0 0Z",
    "M0 0L-116 12 -89 -22 -174 -95 -141 -104 -157 -162 -83 -136 -76 -164 -50 -127 -76 -248 -42 -233 0 -330 43 -232 77 -251 51 -134 95 -175 100 -142 161 -162 148 -102 182 -95 93 -21 119 11Z",
    "M0 0Q-80 -10 -131 -109L-117 -110 -121 -137 -110 -133 -109 -152 -95 -150 -97 -176 -84 -172 -84 -193 -65 -189 -66 -217 -53 -216 -54 -238 -39 -234 0 -328 37 -238 49 -243 48 -218 65 -222 64 -202 78 -202 75 -181 93 -184 89 -163 105 -170 102 -148 115 -150 112 -126 125 -133 120 -104 131 -110Q87 -16 0 0Z",
  ][i];
  return (
    p(outline, B, 3) +
    p("M-11 74Q7 -34 0 -310", "none", 5) +
    many(6, (j) =>
      [-1, 1]
        .map((a) =>
          p(
            `M0 ${-j * 41 - 11}q${a * 28} -4 ${a * (i === 1 ? 92 : 68) * (1 - j * 0.11)} -56`,
            "none",
            2.6,
          ),
        )
        .join(""),
    )
  );
}
function fit(s) {
  const ratio = span[tree] / 2400;
  return g(
    `translate(985 0) scale(${ratio} 1) translate(-985 0)`,
    s,
    'class="adjustable"',
  );
}
function fittedDeck() {
  return fit(deck());
}
function fittedHouse() {
  return (
    fit(braces()) +
    fittedDeck() +
    g("", walls(), 'id="cabin"') +
    fit(
      rail(1040, 659, 340, -0.39) +
        rail(590, 560, 165, 0.22) +
        rail(912, 631, 128, 0.22) +
        ladder() +
        crane(),
    )
  );
}
function knotWood() {
  return many(8, (i) => circle(0, 0, 39 - i * 5, i ? B : D, 1.7));
}
function crown() {
  let branches = "",
    foliage = "";
  // Concentric fork outlines taper into boughs. Birch bark has horizontal lenticels.
  function fork(x, y, a, len, w, n = 1) {
    const endX = x + len * Math.sin((a * Math.PI) / 180),
      endY = y - len * Math.cos((a * Math.PI) / 180);
    let wood = limb(x, y, a, len, w);
    if (tree === 2)
      wood += at(
        x,
        y,
        many(24, (i) => {
          let t = i / 25;
          return l(
            w * (0.05 + rnd() * 0.1),
            -len * t,
            w * (0.42 + rnd() * 0.34) * (1 - 0.36 * t),
            -len * t - 3,
            2 + rnd() * 4,
            W,
            0.82,
          );
        }),
        a,
      );
    branches += wood;
    if (n === 0) {
      for (let j = 0; j < 4; j++)
        foliage += sprig(endX, endY, a - 132 + j * 52, 1.03 + rnd() * 0.55);
    } else {
      let d = tree === 0 ? 50 : tree === 1 ? 35 : 19;
      for (let sign of [-1, 1])
        fork(
          endX + w * 0.22,
          endY + 12,
          a * 0.67 + d * sign + rnd() * 16 - 8,
          len * 0.56,
          w * 0.51,
          n - 1,
        );
    }
  }
  if (tree === 0) {
    fork(828, 1060, 3, 635, 221, 2);
    fork(855, 718, -44, 428, 128, 1);
    fork(963, 717, 47, 412, 125, 1);
  } else if (tree === 1) {
    fork(912, 1060, -13, 590, 156, 2);
    fork(869, 697, 42, 470, 110, 2);
    fork(841, 620, -54, 327, 88, 1);
  } else {
    fork(916, 1090, -19, 676, 99, 2);
    fork(927, 1060, 15, 722, 86, 2);
    fork(933, 731, 36, 419, 65, 1);
  }
  return (
    branches + at(tree === 2 ? 1032 : 946, 779, knotWood(), 9, 0.78) + foliage
  );
}
function trees() {
  let garden = g("", crown(), 'id="garden"');
  seed = 22;
  let house = at(
    206,
    78,
    fittedHouse() +
      fit(at(465, 613, bucket())) +
      roof() +
      at(970, 527, cat(), 0, 1.07),
    0,
    0.73,
  );
  let space = small
    ? g("", at(-235, 142, garden + house, 0, 0.475), 'mask="url(#phoneTree)"')
    : g("", garden, 'mask="url(#treeEdge)"') + house;
  let choices = species
    .map((name, i) => {
      let chosen = tree === i,
        xy = small
          ? [
              [62, 625],
              [200, 597],
              [323, 642],
            ][i]
          : [
              [151, 325],
              [353, 494],
              [150, 665],
            ][i];
      return at(
        ...xy,
        act(
          "tree" + i,
          name,
          g(
            "",
            at(0, 0, specimen(i), [-27, 18, -18][i], small ? 0.225 : 0.49),
            `class="sample ${chosen ? "selected" : ""}"`,
          ),
          pen(0, small ? 36 : 65, name, small ? 22 : 41) +
            (chosen
              ? star(small ? 44 : 105, small ? -38 : -80, small ? 0.56 : 1.2)
              : ""),
        ).replace('role="button"', `role="button" aria-pressed="${chosen}"`),
      );
    })
    .join("");
  const print = act(
    exposed ? "wash" : "expose",
    exposed ? "Rinse in water" : "Expose in sunlight",
    at(
      0,
      0,
      exposed ? p("M0 -39Q-51 12 0 27Q51 12 0 -39Z", D, 3, Y) : sun(),
      0,
      small ? 0.43 : 0.74,
    ),
    pen(
      small ? 109 : 181,
      9,
      exposed ? "Rinse in water" : "Expose in sunlight",
      small ? 24 : 39,
      -3,
    ),
  );
  return (
    space +
    g("", choices, 'id="samples"') +
    (small
      ? lettering(132, 48, "CHANGE TREE", 40, -3) +
        at(63, 751, print) +
        at(24, 92, txt(0, 0, span[tree] + " × 1800 mm", 22, "Barlow"), -4) +
        txt(
          195,
          817,
          exposed
            ? "Water clears the pale shapes."
            : "Pick a leaf to fit the deck.",
          20,
          "Hand",
          W,
          "middle",
        )
      : lettering(60, 146, "CHANGE TREE", 73, -5) +
        at(83, 816, print) +
        at(
          1176,
          686,
          txt(0, 0, "Deck", 41) +
            txt(0, 40, span[tree] + " × 1800 mm", 34, "Barlow") +
            g(
              "",
              p("M-10 -12L-61 -24 -126 -99", "none", 2, W),
              'class="annotation"',
            ),
          -4,
        ) +
        at(
          1116,
          831,
          pen(119, 0, exposed ? "Wash the print!" : "Pick a leaf!", 43),
        ))
  );
}
function cuts() {
  let w = span[tree];
  return [
    ["Full deck boards", 8, w],
    ["Beside the hatch", 4, 300],
    ["Beyond the hatch", 4, w - 900],
    ["Hatch boards", 4, 596],
    ["Hatch battens", 2, 540],
    ["Bucket shelf", 2, 450],
  ];
}
function total() {
  return (
    (cuts().reduce((s, [, q, w]) => s + q * w, 0) / 1000).toFixed(3) + " m net"
  );
}
function shavings(x, y, r, k) {
  return at(
    x,
    y,
    p(
      "M0 0q-17 -19 -24 -4t15 9q31 -11 40 12t-10 16q-12 -6 0 -11",
      "none",
      2.5,
      Y,
    ) +
      l(38, -3, 54, 0, 3, Y) +
      l(30, -9, 34, -17, 3, Y),
    r,
    k,
  );
}
function saw(i) {
  let el = $('[data-act="check' + i + '"]'),
    done = !checked.has(i);
  done ? checked.add(i) : checked.delete(i);
  el.setAttribute("aria-pressed", done);
  el.querySelectorAll(".saw,.tick").forEach((node) =>
    node.getAnimations().forEach((a) => a.cancel()),
  );
  if (calm.matches) return;
  let saw = el.querySelector(".saw");
  if (done) {
    play(
      saw,
      [
        { opacity: 0, transform: "translate(-36px,-32px)" },
        ...Array.from({ length: 9 }, (_, j) => ({
          opacity: 1,
          transform: `translate(${j % 2 ? 9 : -9}px,${j * 10 - 22}px)`,
        })),
        { opacity: 0, transform: "translate(5px,80px)" },
      ],
      670,
      0,
      "none",
    );
    play(
      el.querySelector(".tick"),
      [{ opacity: 0 }, { opacity: 1 }],
      150,
      440,
      "backwards",
    );
  }
}
function board(i, loc) {
  const [x, y, r] = loc,
    [label, q, mm] = cuts()[i],
    len = mm * (small ? 0.41 : 0.63),
    h = small ? 61 : 108,
    title = [
      "Deck boards",
      "Hatch side",
      "Long side",
      "Hatch lid",
      "Battens",
      "Bucket shelf",
    ][i],
    ink = small ? 19 : 32,
    cut = len - (small ? 14 : 26);
  let center =
    i === 0
      ? small
        ? len - 179
        : 716
      : i === 2
        ? small
          ? len - 179
          : Math.min(300, cut * 0.54)
        : cut * 0.5;
  let cutLine = `M${cut} 0` + many(12, (j) => `l${j % 2 ? 4 : -4} ${h / 12}`);
  const texture = many(19, (j) => {
    let a = rnd() * len * 0.86,
      b = j < 10 ? rnd() * h * 0.22 : h - rnd() * h * 0.21;
    return p(
      `M${a} ${b} q${len * 0.082} ${rnd() * 7 - 3} ${len * 0.14} 0`,
      "none",
      1.1,
      W,
      0.52,
    );
  });
  const tail = g(
    "",
    p(`M${cut} 0H${len}v${h}H${cut}Z`, H, 2) + p(cutLine, B, 1.8, W),
    'class="tail"',
  );
  const blade = g(
    "",
    at(
      cut,
      -3,
      p(
        "M-15 -8L48 -31 53 -7" + many(10, () => "l-6 2 -1 -4") + "Z",
        Y,
        1.5,
        Y,
      ) +
        p("M42 -33L66 -42 76 -15 48 -5Z", B, 3, Y) +
        p("M52 -26l9 -4 4 10 -9 4Z", Y, 1, Y),
      -12,
      small ? 0.72 : 1.35,
    ),
    'class="saw"',
  );
  const face =
    p(`M0 0H${cut}V${h}H0Z`, B, 2) +
    texture +
    tail +
    p(cutLine, "none", 2, W, 0.76);
  let letter =
    txt(center, h * 0.42, title, ink, "Hand", W, "middle") +
    txt(center, h * 0.81, q + " × " + mm + " mm", ink, "Barlow", W, "middle");
  if (i === 0 || i === 2)
    letter = txt(
      center,
      h * 0.64,
      label + "     " + q + " × " + mm + " mm",
      small ? 20 : i === 2 ? 33 : 37,
      "Hand",
      W,
      "middle",
    );
  let mark = g(
    "",
    p(`M${cut - 21} 6l10 11 24 -31`, "none", small ? 4 : 6, Y) +
      shavings(cut + 20, h - 6, 3, small ? 0.48 : 0.8),
    'class="tick"',
  );
  return at(
    x,
    y,
    `<g role="button" data-act="check${i}" tabindex="0" aria-label="${label}, ${q} pieces at ${mm} millimetres" aria-pressed="${checked.has(i)}">` +
      p(`M0 ${h}l11 12H${cut + 10}l-10 -12Z`, H, 2) +
      face +
      g("", letter, 'class="ink"') +
      mark +
      blade +
      "</g>",
    r,
  );
}
function bench() {
  const places = small
    ? [
        [357 - span[tree] * 0.41, 134 + span[tree] * 0.41 * 0.07, -4],
        [19, 380, -6],
        [
          359 - (span[tree] - 900) * 0.41,
          290 - (span[tree] - 900) * 0.41 * 0.07,
          4,
        ],
        [25, 484, -5],
        [28, 579, 3],
        [181, 363, 6],
      ]
    : [
        [-114, 282, -5],
        [832, 500, -7],
        [-47, 446, -6],
        [125, 604, -7],
        [537, 626, 4],
        [920, 688, -8],
      ];
  const ruler = at(
    small ? -52 : -57,
    small ? 830 : 891,
    rect(-190, 0, 1150, 109, H) +
      rect(-190, 0, 1150, 93, B) +
      many(92, (i) => l(-169 + i * 12, 0, -169 + i * 12, i % 5 ? 17 : 36, 2)),
    -5,
    small ? 0.54 : 1,
  );
  let pail = g(
    "",
    at(small ? 321 : 1248, small ? 552 : 427, bucket(), 8, small ? 1.03 : 2.56),
    'id="pail"',
  );
  return (
    ruler +
    many(6, (i) => board(i, places[i])) +
    act(
      "save",
      "Save list",
      pail,
      small
        ? pen(324, 692, "Save list", 23, -6)
        : pen(1307, 699, "Save list", 42, -7),
    ) +
    (small
      ? lettering(23, 117, "CUTTING LIST", 59, -5) +
        pen(277, 121, "Tap to saw!", 23, 3) +
        at(
          23,
          707,
          txt(0, 0, species[tree] + " · " + total(), 23) +
            txt(0, 34, "145 × 28 mm stock · 5 mm gaps", 18) +
            txt(0, 62, "Allow extra for saw cuts and waste.", 18),
          -2,
        ) +
        shavings(324, 472, 25, 0.6)
      : lettering(76, 207, "CUTTING LIST", 116, -5) +
        pen(891, 136, "Tap a plank to saw it.", 51, -6) +
        shavings(1210, 94, -14, 1.24) +
        shavings(920, 427, 26, 1) +
        shavings(819, 805, -16, 0.85) +
        at(
          66,
          777,
          txt(0, 0, species[tree] + " · " + total(), 37, "Hand") +
            txt(0, 42, "145 × 28 mm stock · 5 mm gaps", 28),
          -3,
        ) +
        at(907, 840, txt(0, 0, "Allow extra for saw cuts and waste.", 26), -4))
  );
}
function copy() {
  let info = [
    [
      "Inside",
      "Nell’s inspection starts with the floor. Try the hatch, the bucket and the sign.",
      "Please knock. Even if you’re Dad.",
    ],
    [
      "The trapdoor",
      hatch
        ? "Four boards ride on two battens. The lid is 596 mm wide, leaving 2 mm on either side of the 600 mm opening."
        : "Flush with the deck again. The ring folds flat so nobody catches a sock on it.",
      "How about a password?",
    ],
    [
      "Bucket lift",
      lift
        ? "One fixed pulley changes the direction of the pull. It takes just as much effort, but you can pull down from inside."
        : "The bucket’s back on the grass. A double knot keeps the handle from slipping loose.",
      "For comics and biscuits. Never people.",
    ],
    [
      "The rules",
      rule
        ? "The back of the sign admits all cats, even the ginger one who ate our lunch."
        : "Nell has vetoed a second key. Her brother has appealed in writing.",
      "Hearing postponed until next summer.",
    ],
  ][room];
  return `<h1>${info[0]}</h1><p>${info[1]}</p><h2>${info[2]}</h2>`;
}
function render() {
  seed = 22;
  small = innerWidth / innerHeight < 0.89;
  let aspect = innerWidth / innerHeight,
    first = page === "home";
  document.body.className =
    "cyanotype " + page + (small ? " phone" : "") + (exposed ? " exposed" : "");
  width = small ? Math.max(1060, 1640 * aspect) : Math.max(1440, 900 * aspect);
  height = width / aspect;
  let x = small ? 895 - width / 2 : 720 - width / 2,
    y = small ? -526 - (height - 1710) * 0.1 : (900 - height) / 2;
  let view = first
    ? `${x} ${y} ${width} ${height}`
    : page === "inside"
      ? "0 0 1040 920"
      : small
        ? "0 0 390 844"
        : `${(1440 - width) / 2} ${(900 - height) / 2} ${width} ${height}`;
  drawing.innerHTML = `<svg viewBox="${view}" class="chalk" xmlns="http://www.w3.org/2000/svg">${defs}<g id="art">${{ home, explode: exploded, inside: interior, trees, cuts: bench }[page]()}</g></svg>`;
  notes.innerHTML = page === "inside" ? copy() : "";
  document.querySelector("#back")?.remove();
  if (!first)
    document
      .querySelector("main")
      .insertAdjacentHTML(
        "afterbegin",
        '<button id="back" data-act="home" data-home>All plans</button>',
      );
}
const calm = matchMedia("(prefers-reduced-motion:reduce)"),
  $ = (s) => document.querySelector(s);
function play(el, frames, duration, delay = 0, fill = "both") {
  return el.animate(frames, {
    duration,
    delay,
    fill,
    easing: "cubic-bezier(.33,.04,.18,1)",
  });
}
function go(to) {
  if (busy) return;
  recordView(to, to==='home')
  let back = to === "home",
    kind = back ? page : to;
  page = to;
  render();
  focusPlace(back, kind);
}
function focusPlace(back, kind) {
  if (!keyboard) return;
  (back ? $(`[data-act="${kind}"]`) : $("#back"))?.focus({
    preventScroll: true,
  });
}
let keyboard = false;
document.addEventListener("pointerdown", () => (keyboard = false));
function action(id) {
  if (page === "home" && id === "home") return;
  if (busy) return;
  if (id === "expose") {
    exposed = true;
    render();
    if (keyboard) $('[data-act="wash"]').focus({ preventScroll: true });
    return;
  }
  if (id === "wash" && !calm.matches) {
    busy = true;
    let water = document.createElement("div");
    water.className = "water";
    $("main").append(water);
    play(
      water,
      [{ transform: "translateY(105%)" }, { transform: "translateY(-10%)" }],
      300,
    ).finished.then(() => {
      water.remove();
      busy = false;
      action("home");
    });
    return;
  }
  if (id === "wash" || id === "home") {
    exposed = false;
    id = "home";
  }
  if (["home", "cuts", "inside", "trees", "explode"].includes(id)) {
    window.scrollTo(0, 0);
    go(id);
    return;
  }
  if (id === "wish") {
    let a = $('[data-act="wish"] .mark');
    if (a.querySelector("text")) return;
    a.insertAdjacentHTML(
      "beforeend",
      pen(60, -84, "purr!", 33) + star(30, -105, 0.6),
    );
    if (!calm.matches)
      play(
        a.querySelector("text"),
        [{ opacity: 0 }, { opacity: 1, transform: "translateY(-14px)" }],
        480,
      );
    setTimeout(() => {
      a.innerHTML = cat();
    }, 1800);
    return;
  }
  if (id === "save") {
    let a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [
          species[tree] +
            " — surface boards, 145 × 28 mm, 5 mm gaps\n" +
            cuts()
              .map(
                ([s, q, w], i) =>
                  (checked.has(i) ? "[x] " : "[ ] ") +
                  s +
                  ": " +
                  q +
                  " × " +
                  w +
                  " mm",
              )
              .join("\n") +
            "\n" +
            total() +
            " before saw cuts and waste." +
            "\nConcept drawing only. Frame, hardware and tree attachments excluded.",
        ],
        { type: "text/plain" },
      ),
    );
    a.download = "Nell-" + species[tree] + ".txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    return;
  }
  let i = Number(id.slice(-1));
  if (id.startsWith("check")) {
    saw(i);
    return;
  }
  const oldSpan = span[tree];
  if (id.startsWith("tree")) exposed = false;
  if (id.startsWith("tree") && tree !== i) {
    tree = i;
    checked.clear();
  }
  if (id.startsWith("part")) {
    selectPart(i);
    movePiece(i, lifts[i] ? 0 : 1, true);
    return;
  }
  if (id === "rule") {
    rule = !rule;
    room = 3;
  }
  if (id === "hatch") {
    hatch = !hatch;
    room = 1;
  }
  if (id === "lift") {
    lift = !lift;
    room = 2;
  }
  render();
  let target = $(`[data-act="${id}"]`);
  if (keyboard) target?.focus({ preventScroll: true });
  if (!calm.matches) {
    if (page === "trees") {
      play($("#garden"), [{ opacity: 0.25 }, { opacity: 1 }], 360, 0, "none");
      const stretch = (w) =>
        `translateX(985px) scaleX(${w / 2400}) translateX(-985px)`;
      for (let el of drawing.querySelectorAll(".adjustable"))
        play(
          el,
          [{ transform: stretch(oldSpan) }, { transform: stretch(span[tree]) }],
          410,
          0,
          "none",
        );
    }
    play(notes, [{ opacity: 0 }, { opacity: 1 }], 275, 0, "none");
    let thing =
      id === "lift" ? target.children[1] : target?.querySelector(".mark");
    if (thing)
      play(
        thing,
        id === "lift"
          ? [
              {
                transform:
                  "translate(697px," + (lift ? 568 : 345) + "px) scale(1.29)",
              },
              {
                transform:
                  "translate(697px," + (lift ? 345 : 568) + "px) scale(1.29)",
              },
            ]
          : [{ opacity: 0.2 }, { opacity: 1 }],
        380,
        0,
        "none",
      );
  }
}
document.addEventListener("click", (e) => {
  let a = e.target.closest("[data-act]");
  if (a && !swallow && !e.defaultPrevented) action(a.dataset.act);
});
document.addEventListener("keydown", (e) => {
  keyboard = true;
  if (
    e.target.matches("[data-act^=part]") &&
    ["ArrowUp", "ArrowDown"].includes(e.key)
  ) {
    e.preventDefault();
    let i = Number(e.target.dataset.act.slice(-1));
    selectPart(i);
    movePiece(i, e.key === "ArrowUp" ? 1 : 0, true);
    return;
  }
  if (e.key === "Escape" && page !== "home") action("home");
  if (["Enter", " "].includes(e.key) && e.target.matches("g[data-act]")) {
    e.preventDefault();
    action(e.target.dataset.act);
  }
});
render();
window.onresize = () => {
  if (!busy) render();
};
if (!calm.matches) {
  play(
    drawing,
    [
      { opacity: 0.36, transform: "scale(1.024)" },
      { opacity: 1, transform: "scale(1)" },
    ],
    940,
    0,
    "none",
  );
  for (let el of document.querySelectorAll(".mark, .pencil"))
    play(
      el,
      [{ opacity: 0 }, { opacity: 1 }],
      390,
      360 + rnd() * 320,
      "backwards",
    );
}

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const view=location.hash.slice(1)
  if(!['trees', 'inside', 'cuts', 'explode'].includes(view))return {}
  return {view}
}
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing){
  document.title=closing ? siteTitle : ({trees:'Trees',inside:'Inside',cuts:'Cuts',explode:'Parts'}[view])+' — '+siteTitle
  if(restoring)return
  history.pushState(closing ? {} : {view},'',closing ? location.href.split('#')[0] : '#'+view)
  window.scrollTo(0,0)
}
addEventListener('popstate',()=>{
  if(!history.state?.view)document.title=siteTitle
  function sync(){
    if(busy){setTimeout(sync,40);return}
    const {view}=history.state||readAddress()
    if(page===(view||'home'))return
    restoring=true
    try{
      action(view||'home')
    }finally{restoring=false}
  }
  sync()
})

if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
