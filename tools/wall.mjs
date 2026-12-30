// Painted parts. Each toy has its own local drawing units and pivot points.
const ink = '#182f32',
  gold = '#ffbd36',
  red = '#fa5938',
  ivory = '#fff2cb',
  sea = '#58cabb',
  blue = '#26586d',
  wood = '#934129',
  dark = '#452926';
const paint = {
  red: ['#ff9a59', '#f9512d', '#b42016'],
  gold: ['#fff18a', '#ffb52b', '#ba5818'],
  sea: ['#adf5d2', '#38bfac', '#147772'],
  blue: ['#50a6b5', '#21617c', '#102b49'],
  paper: ['#fffce1', '#ffe6ac', '#c78048'],
  wood: ['#e18b4f', '#a74929', '#632b20'],
};
const tint = (c) => (paint[c] ? 'url(#toy-' + c + ')' : c);
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const path = (d, c = 'none', stroke = 'none', w = 2) =>
  `<path d="${d}" fill="${tint(c)}" stroke="${stroke}" stroke-width="${w}"/>`;
const line = (d, c = ink, w = 2) => path(d, 'none', c, w);
const rect = (x, y, w, h, c, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${tint(c)}"/>`;
const oval = (x, y, r, c, h = r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${tint(c)}"/>`;
const group = (t, s) => `<g transform="${t}">${s}</g>`;
const at = (x, y, s, a = 0, k = 1) => group(`translate(${x} ${y}) rotate(${a}) scale(${k})`, s);
const txt = (x, y, n, s, c = ink) =>
  `<text x="${x}" y="${y}" fill="${c}" font-size="${n}" text-anchor="middle">${s}</text>`;
const clip = (id, shape, art) => `<clipPath id="${id}">${shape}</clipPath><g clip-path="url(#${id})">${art}</g>`;
// Keyframes are [x, y, angle, scaleX, scaleY], relative to the pivot.
const motion =
  (rest) =>
  (x, y, art, ...frames) =>
    `<g data-pivot="${x} ${y}" data-motion="${JSON.stringify([rest, ...frames])}">${art}</g>`;
const move = motion([]),
  unfold = motion([0, 0, 0, 0.015, 1]),
  lift = motion([0, 0, 0, 1, 0.01]),
  appear = motion([0, 0, 0, 0.001]);
const slide = (x, y, s) => move(0, 0, s, [x, y]);
const turn = (x, y, a, s) => move(x, y, s, [0, 0, a]);
const rivet = (x, y) =>
  oval(x, y + 1, 4, dark) + oval(x, y, 3.5, 'gold') + line(`M${x - 1} ${y + 1}l2 -2`, wood, 1);
const slab = (x, y, w, h, c, r = 3) =>
  rect(x, y + 5, w, h, dark, r) +
  rect(x, y + 3, w, h, c, r) +
  rect(x, y + 3, w, h, '#280d0844', r) +
  rect(x, y, w, h, c, r) +
  rect(x + 2, y + 1, w - 4, 2, '#ffffff66', 1);
const sun = (x, y, r, c = 'gold') =>
  at(x, y, repeat(12, (i) => at(0, 0, rect(-1.5, -r - 7, 3, 5, c), i * 30)) + oval(0, 0, r, c));
const flower = (x, y, c) =>
  at(x, y, repeat(7, (i) => at(0, 0, oval(0, -10, 6, c, 10), (i * 360) / 7)) + oval(0, 0, 7, 'gold'));
const star = (x, y, k = 1, c = gold) =>
  at(x, y, path('M0 -12 Q1 -1 10 0Q1 1 0 12Q-1 1 -10 0Q-1 -1 0 -12', c), 0, k);
const tree = (x, y, k = 1) =>
  at(
    x,
    y,
    rect(-3, -22, 6, 24, wood) + path('M-18 -11L0 -55L18 -11Z', 'sea') + path('M0 -55V-11H18Z', '#16534b'),
    0,
    k,
  );
const face = (x, y, c = red) =>
  at(
    x,
    y,
    oval(0, 0, 14, 'paper') +
      oval(-5, 0, 1.6, ink) +
      oval(5, 0, 1.6, ink) +
      line('M-3 5q3 4 6 0', wood, 1.5) +
      path('M-16 -4q1 -19 16 -16q15 0 16 16Z', c) +
      rect(-17, -8, 34, 5, c, 2) +
      oval(0, -21, 4, gold),
  );
const wheel = (x, y, r) =>
  at(x, y, oval(0, 0, r, ink) + oval(0, 0, r - 3, 'red') + oval(0, 0, r / 2, 'gold') + rivet(0, 0));
const windowPane = (x, y) =>
  rect(x - 3, y - 3, 39, 44, wood) +
  rect(x, y, 33, 38, 'blue') +
  line(`M${x + 16} ${y}v38M${x} ${y + 17}h33`, ivory, 4);
const house =
  slab(35, 202, 254, 12, 'wood') +
  path('M227 71l53 20v110l-53 7Z', 'wood') +
  rect(48, 67, 182, 137, 'paper') +
  rect(56, 72, 165, 124, 'wood') +
  rect(61, 79, 155, 117, '#612e24') +
  rect(61, 79, 155, 52, '#24525b') +
  rect(61, 143, 155, 53, '#457977') +
  slab(54, 131, 169, 7, 'paper') +
  rect(146, 76, 7, 58, wood) +
  rect(71, 108, 55, 21, 'red', 5) +
  rect(75, 103, 23, 15, 'paper', 4) +
  rect(71, 115, 58, 15, 'gold', 3) +
  appear(177, 98, oval(177, 100, 29, 'url(#glow)'), [0, 0, 0, 0.04], [0, 0, 0, 0.04], [0, 0, 0, 1.6]) +
  line('M177 74v20', gold, 3) +
  path('M165 98l7 -10h10l8 10Z', 'gold') +
  oval(177, 99, 5, ivory) +
  rect(188, 118, 22, 13, red, 4) +
  face(198, 113, 'red') +
  line('M174 95v19', gold, 1.6) +
  turn(193, 124, 52, line('M193 124l-18 7', ivory, 5) + oval(175, 131, 4, 'gold')) +
  rect(72, 161, 44, 34, 'gold', 4) +
  rect(77, 164, 34, 21, ink, 4) +
  oval(94, 177, 8, 'red') +
  rect(155, 172, 49, 6, 'paper') +
  rect(160, 178, 5, 18, wood) +
  rect(193, 178, 5, 18, wood) +
  flower(177, 159, ivory) +
  move(
    49,
    139,
    rect(49, 71, 180, 131, 'paper') +
      repeat(11, (i) => line('M50 ' + (78 + i * 11) + 'h176', '#b4532633')) +
      windowPane(72, 83) +
      windowPane(165, 83) +
      windowPane(72, 142) +
      rect(150, 135, 47, 67, wood) +
      rect(154, 139, 39, 63, 'red') +
      oval(173, 155, 10, ivory) +
      rivet(184, 178) +
      rect(47, 77, 5, 122, gold) +
      rect(60, 78, 6, 118, '#fffbe1') +
      rivet(50, 90) +
      rivet(50, 186) +
      line('M78 92l9 -4M172 93l8 -5M80 153l8 -5', '#a0e0d6', 2),
    [0, 0, 0, 0.48, 1.08, 0.13],
    [0, 0, 0, -0.24, 1.04, 0.08],
  ) +
  path('M36 74L136 7L236 74Z', 'paper') +
  path('M135 7l65 7 94 75 -58 -15Z', 'red') +
  repeat(6, (i) => line('M' + (151 + i * 14) + ' ' + (19 + i * 11) + 'l54 10', '#8c271f', 3)) +
  slab(214, 9, 25, 28, 'wood') +
  slab(211, 6, 31, 6, 'red') +
  line('M34 73L135 6L238 75', wood, 14) +
  line('M34 69L135 3L238 71', red, 10) +
  oval(135, 45, 17, wood) +
  oval(135, 45, 13, 'blue') +
  line('M123 45h24M135 33v24', ivory, 3) +
  tree(259, 209, 1.4) +
  tree(286, 212, 0.82);
// Longitudes and latitudes of the painted islands, projected by the wall clock.
const coasts = [
  [
    [-165, 66],
    [-128, 73],
    [-84, 69],
    [-58, 49],
    [-80, 24],
    [-99, 18],
    [-77, 9],
    [-95, 9],
    [-124, 34],
    [-139, 56],
  ],
  [
    [-82, 9],
    [-56, 7],
    [-37, -9],
    [-53, -27],
    [-68, -54],
    [-76, -38],
    [-74, -20],
  ],
  [
    [-57, 82],
    [-24, 78],
    [-38, 59],
    [-55, 68],
  ],
  [
    [-18, 17],
    [-8, 35],
    [11, 37],
    [30, 31],
    [40, 11],
    [51, 9],
    [32, -23],
    [18, -35],
    [8, -18],
    [7, 0],
    [-9, 3],
  ],
  [
    [-10, 36],
    [-4, 50],
    [10, 54],
    [19, 70],
    [47, 59],
    [77, 74],
    [118, 72],
    [160, 63],
    [140, 44],
    [110, 31],
    [107, 8],
    [86, 23],
    [77, 8],
    [65, 25],
    [46, 18],
    [36, 40],
    [17, 35],
    [13, 45],
  ],
  [
    [112, -23],
    [132, -13],
    [143, -16],
    [154, -29],
    [148, -39],
    [131, -32],
    [114, -35],
  ],
  [
    [43, -12],
    [51, -15],
    [46, -26],
    [42, -24],
  ],
];
const land = `<path data-coasts="${JSON.stringify(coasts)}" fill="#9ace82"/><path data-meridians stroke="#fff9" fill="none"/>`;
const globe =
  slab(54, 177, 92, 10, 'wood', 6) +
  rect(94, 147, 13, 32, 'gold') +
  oval(100, 177, 33, 'gold', 7) +
  at(
    100,
    83,
    line('M0 -83 A83 83 0 1 0 0 83', '#ad591f', 10) +
      line('M0 -83 A83 83 0 1 0 0 83', gold, 5) +
      oval(0, 0, 76, 'blue') +
      clip(
        'earth',
        oval(0, 0, 75, ink),
        land +
          repeat(5, (i) => line('M-80 ' + (i * 28 - 65) + 'q80 26 160 0', '#fff3ba88', 1)) +
          oval(0, 0, 76, 'url(#round)'),
      ) +
      rivet(0, -82) +
      rivet(0, 82),
    -23,
  ) +
  line('M126 66l15 -29', ivory, 3) +
  oval(141, 36, 11, 'red') +
  oval(138, 32, 3, ivory);
const books =
  slab(8, 121, 274, 14, 'wood') +
  path('M8 121l18 -13h240l16 13Z', '#e19250') +
  rivet(23, 129) +
  rivet(267, 129) +
  repeat(8, (i) => {
    const h = [88, 103, 83, 110, 91, 97, 77, 92][i],
      c = ['blue', 'red', 'gold', 'sea', 'red', 'paper', 'blue', 'gold'][i];
    const book =
      slab(0, -h, 27, h, c, 4) +
      rect(2, 9 - h, 23, 3, ivory) +
      rect(2, -14, 23, 3, ivory) +
      star(14, 27 - h, 0.69, i === 5 ? red : ivory) +
      line('M9 -22v-17M14 -22v-20M19 -22v-15', dark, 1.4);
    return i === 3 ? '' : at(26 + 29 * i, 117, book, i === 7 ? 14 : 0);
  }) +
  move(
    127,
    116,
    at(
      113,
      116,
      slab(0, -111, 27, 111, 'sea') +
        rect(2, -100, 23, 4, gold) +
        rect(2, -16, 23, 4, gold) +
        star(13, -78, 0.9) +
        line('M11 -31v-28M16 -31v-28', ivory) +
        unfold(
          27,
          -54,
          rect(27, -111, 60, 111, 'red') +
            rect(32, -105, 50, 98, '#99261d') +
            sun(57, -63, 14) +
            txt(57, -26, 13, 'VOL. IV', ivory),
          [0, 0, 0, 1, 1],
        ),
    ),
    [8, 9, 8, 1.08, 1.08, 0.1],
    [35, 18, 12, 1.09, 1.09, -0.04],
  );
const fish = (x, y, c, k) =>
  at(
    x,
    y,
    path('M-14 0l-13 -10v20Z', c) +
      oval(0, 0, 18, c, 10) +
      oval(9, -2, 3, ivory) +
      oval(10, -2, 1.6, ink) +
      line('M-6 -8q6 8 0 16', ivory, 3),
    0,
    k,
  );
const dive =
  path('M34 32q16 -16 31 0t31 0t31 0t31 0t31 0v224q-76 44 -155 0Z', 'blue') +
  repeat(13, (i) => line('M39 ' + (41 + i * 17) + 'h' + (i % 3 ? 8 : 16), ivory, 1.6)) +
  repeat(4, (i) => txt(66, 48 + i * 51, 10, i * 50 + 'm', ivory)) +
  slide(36, 0, fish(109, 165, 'red', 0.9) + fish(106, 145, 'gold', 0.58) + fish(111, 180, 'sea', 0.47)) +
  slide(-32, -9, fish(158, 216, 'gold', -1) + fish(154, 115, 'paper', -0.7)) +
  clip(
    'deep',
    rect(0, 6, 211, 274, ink),
    slide(
      0,
      125,
      line('M126 -140v205', gold, 3) +
        repeat(5, (i) => oval(151 + (i % 2) * 8, 62 - i * 15, 3 + (i % 3), '#b4f5eb88')) +
        at(
          126,
          78,
          line('M-11 10l-18 12m40 -12l17 8M-7 27l-7 17m22 -17l4 16', ink, 9) +
            rect(-17, 4, 34, 28, 'red', 7) +
            rect(-22, 6, 43, 6, 'gold', 3) +
            oval(0, -5, 23, 'gold') +
            oval(0, -6, 17, dark) +
            oval(0, -6, 14, 'blue') +
            line('M-9 -8q3 -8 11 -7', ivory, 3) +
            rivet(-20, -3) +
            rivet(20, -3) +
            rect(-26, 43, 17, 6, gold, 3) +
            rect(6, 41, 18, 6, gold, 3),
        ),
    ),
  ) +
  at(
    126,
    17,
    path('M-51 -2h103l-15 20h-65Z', 'red') +
      rect(-18, -14, 39, 13, 'paper') +
      rect(-8, -22, 17, 8, 'red') +
      repeat(3, (i) => oval(-9 + i * 10, 6, 3, ivory)),
  ) +
  repeat(3, (i) => line('M' + (66 + i * 11) + ' 265q-20 -20 0 -35t-8 -22', i % 2 ? gold : sea, 6)) +
  oval(135, 262, 36, 'wood', 9) +
  star(135, 257, 1.3, red);
const garden =
  appear(
    105,
    113,
    line('M104 113Q124 55 38 8M104 113Q120 57 182 22', '#afe47b', 4) +
      flower(38, 8, 'paper') +
      flower(182, 22, 'sea'),
    [0, 0, 0, 0.96],
  ) +
  repeat(5, (i) => {
    const x = [37, 66, 103, 141, 181][i],
      y = [73, 36, 63, 21, 68][i];
    return move(
      105,
      125,
      line('M105 125Q' + x + ' 103 ' + x + ' ' + y, '#8ccb71', 5) +
        at(x, 18 + y, oval(12, 7, 16, 'sea', 6), i % 2 ? 25 : 150) +
        move(x, y, flower(x, y, ['red', 'gold', 'paper', 'red', 'gold'][i]), [0, 0, 42, 1.35]),
      [0, -7, (i - 2) * 7],
    );
  }) +
  path('M59 121h92l-13 57h-65Z', 'red') +
  slab(53, 114, 104, 14, 'wood') +
  repeat(5, (i) => star(77 + i * 14, 150, 0.55, ivory));
const envelope = at(
  98,
  76,
  slab(-83, -43, 166, 92, 'paper') +
    path('M-83 -42L0 18L83 -42Z', wood) +
    move(0, -42, path('M-83 -42L0 18L83 -42Z', 'gold'), [0, 0, 0, 1, -0.82]) +
    slide(
      0,
      -40,
      rect(-63, -31, 126, 81, ivory) + line('M-46 -13h60M-46 -3h85M-46 7h63', blue, 3) + star(40, -19, 1, red),
    ) +
    path('M-83 -43L0 14L83 -43V49H-83Z', 'paper') +
    path('M-83 49L0 -2L83 49Z', '#fff1cb') +
    slide(0, 12, oval(0, 9, 19, 'red') + txt(0, 16, 24, '&', ivory)),
  -9,
);
const gear = (x, y, r, n, c) =>
  at(
    x,
    y,
    repeat(n, (i) => at(0, 0, rect(-5, -r - 6, 10, 13, c, 2), (360 * i) / n)) +
      oval(0, 0, r, c) +
      oval(0, 0, r - 6, ink) +
      oval(0, 0, r - 9, c) +
      repeat(5, (i) => at(0, 0, oval(0, -r * 0.55, r * 0.18, ink), 72 * i)) +
      rivet(0, 0),
  );
const mechanism =
  slab(16, 87, 190, 13, 'wood') +
  path('M34 87L57 34H146L176 87Z', 'sea') +
  turn(63, 46, 165, gear(63, 46, 39, 16, 'gold')) +
  turn(136, 54, -220, gear(136, 54, 29, 12, 'red')) +
  turn(136, 54, -220, line('M136 54h39', ivory, 7) + oval(175, 54, 8, 'wood') + rivet(136, 54));
const camera =
  appear(115, 93, line('M-10 93H225M150 -10V93', ivory, 1.5), [0, 0, 0, 1]) +
  slab(34, 46, 168, 103, 'wood', 10) +
  slab(32, 41, 161, 102, 'blue', 9) +
  slab(52, 27, 35, 11, 'gold') +
  slide(0, -24, slab(131, 21, 45, 19, 'paper') + rect(141, 24, 24, 13, ink)) +
  slide(
    -19,
    -9,
    slab(30, 50, 165, 26, 'paper') +
      rect(43, 55, 26, 16, ink) +
      rect(46, 57, 20, 10, 'blue') +
      repeat(6, (i) => rect(151 + i * 4, 55, 2, 13, wood)) +
      rivet(182, 63),
  ) +
  slide(
    31,
    2,
    oval(112, 98, 49, dark) +
      oval(112, 94, 49, 'gold') +
      oval(112, 93, 43, ink) +
      repeat(22, (i) => at(112, 93, rect(-1, -42, 2, 5, ivory), (i * 360) / 22)),
  ) +
  slide(
    66,
    4,
    oval(112, 94, 35, 'wood') +
      oval(112, 91, 34, 'blue') +
      oval(112, 89, 25, ink) +
      oval(102, 79, 8, sea) +
      oval(121, 96, 4, ivory),
  );
const map =
  repeat(3, (i) =>
    at(
      i * 85 + 4,
      i === 1 ? 6 : 24,
      group(
        'skewY(' + (i === 1 ? 12 : -12) + ')',
        rect(0, 0, 85, 122, i === 1 ? '#e4b374' : 'paper') +
          rect(4, 5, 77, 111, i === 1 ? '#589b82' : '#89c7a3') +
          path('M4 77Q24 51 55 67T81 64V116H4Z', 'blue') +
          tree(25, 59, 0.7) +
          tree(43, 46, 0.48) +
          tree(60, 57, 0.66),
      ),
    ),
  ) +
  line('M23 111q55 -79 92 -38t64 -21T236 36', ivory, 4) +
  repeat(3, (i) => {
    const x = [33, 121, 209][i],
      y = [92, 83, 35][i];
    return move(
      x,
      y,
      at(
        x,
        y,
        appear(
          0,
          -19,
          rect(-19, -40, 38, 39, 'paper', 4) + [tree(0, -4, 0.57), fish(2, -20, 'blue', 0.63), sun(0, -20, 9)][i],
          [0, 0, 0, 0.02],
          [0, 0, 0, 1],
        ) +
          move(
            0,
            -19,
            path('M-12 -14L0 0L12 -14Z', red) + oval(0, -19, 13, 'red') + oval(0, -19, 5, ivory),
            [0, 0, 0, 0.9],
            [0, 0, 0, 0.01],
          ),
      ),
      [0, -8 * i],
      [0, -16, 0, 1.25],
    );
  });
const zoom =
  oval(88, 81, 67, 'paper') +
  clip(
    'lens',
    oval(88, 81, 60, ink),
    move(
      88,
      81,
      rect(12, 12, 155, 145, 'sea') +
        sun(117, 57, 12) +
        path('M0 125L74 47L175 138Z', 'blue') +
        path('M55 67l19 -20 24 27 -22 -8 -10 7Z', ivory) +
        tree(103, 109, 0.56) +
        at(
          82,
          92,
          rect(-10, -11, 20, 16, ivory) + path('M-14 -11L0 -23L14 -11Z', red) + rect(-3, -6, 6, 11, wood),
        ),
      [7, -9, 0, 3],
    ),
  ) +
  at(
    88,
    81,
    line('M45 44l44 44', gold, 19) +
      line('M56 55l38 38', wood, 22) +
      line('M57 52l36 36', red, 6) +
      line('M-46 -14Q-35 -44 -5 -47', ivory, 5) +
      oval(0, 0, 61, 'url(#round)'),
  );
const hills =
  path('M4 122Q56 41 126 94T260 74L263 125Q172 176 4 133Z', 'sea') +
  path('M4 122Q56 41 126 94T260 74Q255 119 181 131T4 122Z', '#a2cf71') +
  tree(51, 92, 1.25) +
  tree(212, 116, 0.9) +
  tree(232, 101, 1.35);
const walk =
  hills +
  line('M27 122Q79 82 118 106T180 97T251 80', ivory, 9) +
  move(
    0,
    0,
    rect(15, 102, 24, 20, 'red', 8) + face(27, 95, 'gold') + rect(10, 99, 10, 19, blue, 3),
    [46, -22, 4],
    [107, -9, 0],
    [155, -16, -4],
    [215, -43, 0],
  );
const story =
  slab(12, 18, 208, 129, 'wood') +
  clip(
    'day',
    rect(18, 22, 196, 119, ink),
    rect(18, 22, 196, 119, 'blue') +
      slide(0, -90, rect(18, 111, 196, 119, 'gold') + sun(105, 140, 21)) +
      slide(0, -8, at(-6, 17, hills, 0, 0.89)) +
      slide(
        0,
        -68,
        oval(168, 47, 14, ivory) +
          star(64, 40, 0.55, ivory) +
          star(120, 29, 0.66, ivory) +
          star(89, 64, 0.6, ivory),
      ),
  ) +
  repeat(
    2,
    (i) => slab(4, i ? 134 : 10, 224, 17, 'paper', 8) + rivet(16, i ? 143 : 19) + rivet(215, i ? 143 : 19),
  );
const wall = at(
  5,
  19,
  clip(
    'neighbours',
    rect(0, 0, 270, 132, ink),
    slide(
      -85,
      -47,
      repeat(24, (i) => {
        const x = (i % 6) * 65,
          y = Math.floor(i / 6) * 62;
        return at(
          x,
          y,
          slab(0, 0, 61, 55, ['red', 'paper', 'blue', 'gold', 'sea'][i % 5]) +
            [
              star(30, 27, 1.8, ivory),
              face(30, 29, 'blue'),
              flower(30, 27, red),
              tree(30, 48, 0.79),
              fish(33, 27, ivory, 0.86),
            ][(i + Math.floor(i / 6)) % 5],
        );
      }),
    ),
  ),
  -5,
);
const desktop =
  path('M74 127h68l16 34H56Z', 'wood') +
  slab(45, 155, 120, 11, 'paper') +
  slab(9, 10, 205, 125, 'paper', 14) +
  rect(20, 19, 183, 99, ink, 10) +
  oval(184, 126, 4, red) +
  slide(45, 7, slab(37, 29, 91, 59, 'sea') + rect(37, 29, 91, 11, ivory) + sun(65, 62, 10)) +
  slide(
    -51,
    -18,
    slab(84, 51, 100, 54, 'red') + rect(84, 51, 100, 11, gold) + line('M99 74h61M99 83h46M99 92h55', ivory, 3),
  );
const branch =
  line(
    'M16 90H80Q96 90 96 72V42Q96 29 111 29H191M80 90Q96 90 96 105V127H155Q174 127 174 113V88H209M155 127H224',
    wood,
    17,
  ) +
  line(
    'M16 87H80Q96 87 96 69V39Q96 26 111 26H191M80 87Q96 87 96 102V124H155Q174 124 174 110V85H209M155 124H224',
    gold,
    10,
  ) +
  repeat(3, (i) =>
    at(
      [191, 209, 224][i],
      [26, 85, 124][i],
      slab(-16, -23, 32, 40, 'red', 16) + rect(-9, -15, 18, 32, ink, 9) + rivet(4, 4),
    ),
  ) +
  turn(96, 87, 100, line('M96 87l20 -32', ivory, 6) + oval(116, 55, 9, 'red') + rivet(96, 87)) +
  move(0, 0, oval(16, 86, 13, 'sea'), [64, 0], [80, 31], [143, 38], [159, 3], [193, 0]);
const chart =
  slab(5, 147, 219, 11, 'wood') +
  repeat(6, (i) => {
    const h = [38, 81, 52, 96, 65, 44][i];
    return move(
      0,
      144,
      at(
        13 + 34 * i,
        144,
        rect(0, -h, 24, h, 'sea') +
          path('M24 0l7 -5v-' + h + 'l-7 5Z', blue) +
          path('M0 -' + h + 'l7 -5h24l-7 5Z', ivory),
      ),
      [0, 0, 0, 1, i === 3 ? 1.36 : 1.18],
    );
  }) +
  slide(
    0,
    -33,
    line('M121 49V24h29', ivory, 3) +
      oval(121, 49, 6, 'red') +
      slab(142, 9, 58, 28, 'red') +
      clip(
        'numbers',
        rect(142, 9, 58, 28, ink),
        slide(0, -34, txt(171, 30, 19, '96', ivory) + txt(171, 64, 19, '131', ivory)),
      ),
  );
const comic =
  repeat(3, (i) =>
    at(
      5 + i * 106,
      [12, 1, 18][i],
      slab(0, 0, 100, 116, 'paper') +
        rect(6, 6, 88, 104, ink) +
        rect(9, 9, 82, 98, [sea, gold, red][i]) +
        (i === 1
          ? repeat(13, (j) => at(48, 53, line('M0 -26v-16', ivory, 3), (j * 360) / 13))
          : path('M9 90Q42 60 91 89V107H9Z', ivory) + at(49, 84, face(0, 0, i ? 'blue' : 'red'), 0, 1.15)),
      i * 2 - 2,
    ),
  ) +
  move(
    0,
    0,
    oval(69, 67, 16, ink) + oval(69, 66, 13, 'paper') + line('M59 59q13 3 18 15', red, 4),
    [44, -30],
    [91, -34],
    [145, -20],
    [158, 43],
    [171, 22],
    [179, 47],
  );
const blocks = repeat(6, (i) => {
  let x = 14 + (i % 3) * 49,
    y = 12 + Math.floor(i / 3) * 49;
  return move(
    x + 22,
    y + 22,
    slab(x, y, 45, 44, ['red', 'gold', 'sea', 'paper', 'blue', 'red'][i]) +
      txt(x + 22, y + 32, 30, 'ABCDEF'[i], i === 3 ? ink : ivory),
    [49 * ((i % 2) - (i % 3)) + 25, 49 * (Math.floor(i / 2) - Math.floor(i / 3)) - 23, 360],
  );
});
const keys =
  slab(5, 36, 247, 96, 'wood', 9) +
  slab(8, 31, 241, 94, 'red', 7) +
  repeat(12, (i) =>
    move(
      0,
      0,
      slab(16 + i * 19, 50, 17, 63, 'paper', 2),
      ...Array.from({ length: 7 }, (_, j) => [0, Math.floor(i / 2) === j ? 7 : 0]),
    ),
  ) +
  repeat(11, (i) => ([2, 6, 9].includes(i) ? '' : slab(28 + i * 19, 48, 11, 38, ink, 2))) +
  repeat(4, (i) =>
    move(
      0,
      0,
      at(38 + i * 53, 28, oval(0, 0, 8, gold, 5) + line('M7 0v-22l10 4', gold, 4), -13),
      [0, -(i % 2 ? 23 : 14)],
      [6, -12 - i * 3],
    ),
  );
const horn = at(
  0,
  0,
  slab(0, 70, 64, 12, 'wood') +
    line('M29 71V39', gold, 9) +
    path('M12 42V26L59 6V63Z', 'gold') +
    oval(59, 34, 14, 'wood', 29) +
    oval(59, 34, 8, ink, 19) +
    oval(56, 34, 5, 'red') +
    rivet(29, 69),
);
const sound =
  at(4, 3, horn) +
  appear(
    204,
    46,
    repeat(3, (i) => line('M' + (188 - i * 10) + ' 29q-13 17 0 34', gold, 3)),
    [0, 0, 0, 1.24, 1],
  ) +
  group('translate(254 19) scale(-.85 .85)', horn) +
  repeat(3, (i) =>
    move(61, 39, line('M' + (81 + i * 9) + ' 22q13 17 0 34', ivory, 3), [0, 0, 0, 1.52], [0, 0, 0, 0.85]),
  ) +
  move(
    0,
    0,
    face(113, 81, 'red') +
      line('M97 82q-1 -26 16 -26t16 26', gold, 4) +
      rect(94, 75, 7, 14, ink) +
      rect(125, 75, 7, 14, ink),
    [24, -9],
    [47, 3],
  );
const treeOfLife =
  line('M117 133V86H54V42M117 86H182V42M54 42H22V20M54 42H84V20M182 42H151V20M182 42H213V20', gold, 6) +
  appear(
    84,
    20,
    line('M84 20V42H54V86H117V131', red, 4),
    [0, 0, 0, 1, 0.38],
    [0, 0, 0, 1, 0.68],
    [0, 0, 0, 1, 1],
  ) +
  repeat(7, (i) => {
    const x = [22, 84, 151, 213, 54, 182, 117][i],
      y = [20, 20, 20, 20, 64, 64, 131][i];
    return move(
      x,
      y,
      oval(x, y, 21, 'wood') +
        oval(x, y - 2, 20, 'gold') +
        oval(x, y - 2, 17, ink) +
        at(x, y + 2, face(0, 0, i % 2 ? 'red' : 'sea'), 0, 0.86),
      [0, 0, 0, i === 1 ? 1.32 : 1],
      [0, 0, 0, i === 4 ? 1.32 : 1],
      [0, 0, 0, i === 6 ? 1.32 : 1],
    );
  });
const score = at(
  8,
  15,
  slab(0, 0, 245, 105, 'paper') +
    repeat(5, (i) => line('M11 ' + (33 + i * 12) + 'h223', wood, 1.6)) +
    repeat(10, (i) =>
      at(
        23 + 22 * i,
        75 - ((i * 3) % 7) * 6,
        move(
          0,
          0,
          oval(0, 0, 8, i % 3 ? ink : red, 5) + line('M7 0v-29', ink, 3),
          ...Array.from({ length: 11 }, (_, j) => (j === i ? [0, -6, 0, 1.22] : [])),
        ),
        -9,
      ),
    ) +
    slide(209, 0, rect(9, -4, 5, 112, red) + rivet(12, 4) + rivet(12, 102)),
  4,
);
const calendar =
  slab(10, 15, 141, 137, 'wood', 8) +
  rect(14, 18, 133, 125, 'paper', 8) +
  rect(14, 18, 133, 34, 'red') +
  txt(80, 43, 23, 'JUN', ivory) +
  txt(80, 125, 83, '22') +
  move(
    81,
    51,
    rect(14, 51, 133, 89, 'paper', 4) + txt(80, 125, 83, '21'),
    [-2, 0, 0, 1.12, 0.61, -0.1],
    [0, 0, 0, 1, 0.01],
  ) +
  repeat(2, (i) => slab(34 + i * 81, 3, 10, 25, 'gold', 5));
const train = (c) =>
  rect(0, -12, 96, 25, ink, 8) +
  rect(0, -14, 96, 24, c, 8) +
  repeat(6, (i) => rect(6 + i * 15, -10, 10, 9, ivory, 2)) +
  rect(3, 3, 90, 3, gold) +
  oval(90, 2, 3, ivory);
const track = (c) =>
  repeat(23, (i) => rect(i * 15, -15, 7, 30, wood, 2)) +
  line('M0 -8H338M0 8H338', ivory, 4) +
  slide(224, 0, train(c));
const timetable =
  at(16, 17, track('red'), 22) +
  at(
    329,
    15,
    rect(127, -20, 84, 40, blue) +
      rect(127, -17, 84, 34, ink) +
      track('blue') +
      repeat(2, (i) => rect(127, i ? 16 : -19, 84, 3, gold)),
    158,
  ) +
  at(
    162,
    21,
    oval(0, 0, 26, 'gold') + oval(0, 0, 21, ivory) + turn(0, 0, 150, line('M0 -16V0L9 6', ink, 3)) + rivet(0, 0),
  );
const drawer = (x, y) =>
  at(
    x,
    y,
    slab(0, 0, 61, 41, 'wood') +
      rect(8, 7, 45, 19, 'gold', 2) +
      rect(12, 10, 37, 11, ivory) +
      txt(31, 19, 10, String.fromCharCode(74 + (x - 17) / 68) + (y > 20 ? ' 41' : ' 37')) +
      oval(31, 32, 7, 'gold', 5),
  );
const library =
  slab(5, 9, 222, 111, 'wood') +
  rect(12, 14, 207, 98, dark) +
  repeat(6, (i) => (i === 4 ? '' : drawer(17 + (i % 3) * 68, 17 + Math.floor(i / 3) * 48))) +
  move(
    115,
    86,
    lift(
      0,
      68,
      repeat(
        4,
        (i) =>
          rect(86, 15 + i * 13, 58, 45, i % 2 ? 'paper' : 'gold', 3) + txt(115, 25 + i * 13, 10, 'K ' + (41 + i)),
      ),
      [0, 0, 0, 1, 1],
    ) + drawer(85, 65),
    [-12, 34, 0, 1.12],
  );
const poster = at(
  6,
  7,
  slab(0, 0, 190, 164, 'paper') +
    rect(8, 8, 174, 38, ink) +
    txt(95, 38, 36, 'EXTRA', ivory) +
    move(
      9,
      49,
      rect(9, 50, 93, 105, 'red') + sun(55, 93, 27) + txt(54, 145, 23, 'SOL', ivory),
      [0, 0, 0, 1.54, 1],
    ) +
    move(
      182,
      49,
      rect(106, 50, 76, 55, blue) + star(144, 78, 1.95) + rect(106, 109, 76, 46, sea) + fish(146, 132, ink, 1),
      [0, 0, 0, 0.36, 1],
    ),
  -5,
);

// Centres, top edges and widths on the two cutting mats. DOM order follows the shelves.
const toys = {
  Globe: [200, 201, globe, 132, 15, 227, 73, 31, 124, -6],
  Cutaway: [310, 230, house, 466, 14, 394, 245, 5, 210, 2],
  Shelf: [295, 150, books, 821, 45, 306, 108, 241, 196, -4],
  'Long descent': [220, 290, dive, 1094, 1, 238, 287, 212, 144, 3],
  Correspondence: [200, 144, envelope, 154, 325, 213, 87, 423, 143, -4],
  Garden: [210, 190, garden, 814, 321, 222, 267, 439, 149, 5],
  'Working model': [220, 110, mechanism, 489, 443, 255, 104, 630, 187, -5],
  'Exploded drawing': [236, 178, camera, 1067, 440, 243, 275, 642, 146, 6],
  Timetable: [350, 160, timetable, 225, 654, 411, 177, 822, 297, -4],
  'Picture map': [266, 154, map, 611, 681, 280, 97, 1044, 172, 4],
  'Zoom plane': [203, 194, zoom, 950, 711, 251, 269, 1018, 138, -3],
  'Comic strip': [325, 148, comic, 514, 946, 421, 178, 1224, 290, 3],
  Desktop: [225, 180, desktop, 147, 934, 217, 84, 1438, 142, -5],
  'Branching passages': [257, 155, branch, 989, 996, 302, 263, 1445, 180, 4],
  'Endless wall': [287, 163, wall, 204, 1224, 329, 102, 1629, 180, -3],
  Calendar: [164, 163, calendar, 520, 1273, 181, 280, 1645, 132, 6],
  Instrument: [260, 150, keys, 865, 1303, 354, 132, 1855, 218, -5],
  Recasting: [170, 130, blocks, 1098, 1571, 185, 298, 1861, 107, 4],
  'Scroll story': [238, 165, story, 183, 1529, 283, 91, 2055, 164, 3],
  Walkabout: [280, 155, walk, 528, 1562, 308, 263, 2062, 169, -3],
  'Family tree': [237, 161, treeOfLife, 844, 1557, 223, 89, 2247, 147, 5],
  'Library address': [234, 167, library, 462, 1855, 294, 265, 2266, 173, -3],
  'Partitioned poster': [217, 182, poster, 149, 1880, 255, 85, 2454, 144, -4],
  Score: [270, 145, score, 816, 1827, 267, 261, 2467, 171, 3],
  'Annotated chart': [233, 175, chart, 1070, 1900, 236, 268, 2633, 153, -4],
  'Sound walk': [266, 113, sound, 630, 2117, 410, 95, 2696, 171, 3],
};
export function collection(formats) {
  const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
  const defs = Object.entries(paint)
    .map(
      ([c, stops]) =>
        `<linearGradient id="toy-${c}" x2="25%" y2="100%">${stops.map((s, i) => `<stop offset="${i === 1 ? 0.42 : i / 2}" stop-color="${s}"/>`).join('')}</linearGradient>`,
    )
    .join('');
  const gradients = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>${defs}
  <radialGradient id="round" cx=".34" cy=".25" r=".78"><stop stop-color="#fff" stop-opacity=".35"/><stop offset=".67" stop-color="#102336" stop-opacity="0"/><stop offset="1" stop-color="#001424" stop-opacity=".55"/></radialGradient>
  <radialGradient id="glow"><stop stop-color="#fff586"/><stop offset="1" stop-color="#ffd534" stop-opacity="0"/></radialGradient></defs></svg>`;
  if (formats.length !== Object.keys(toys).length) throw Error('Give each format a toy');
  return (
    gradients +
    Object.entries(toys)
      .map(([key, [w, h, art, x, y, width, u, v, size, a]], i) => {
        const { name, line } = formats.find((f) => f.name === key) ?? {};
        if (!name) throw Error('Missing format ' + key);
        const pos = (cx, top, span, total) => [cx, top, span].map((n) => +((n / total) * 100).toFixed(3) + 'cqw');
        const [l, t, b] = pos(x, y, width, 1200),
          [m, n, p] = pos(u, v, size, 360);
        return `<button data-format="${esc(name)}" aria-describedby="hint${i}" aria-label="${esc(name)}" style="--x:${l};--y:${t};--w:${b};--mx:${m};--my:${n};--mw:${p};--a:${a}deg">
<svg aria-hidden="true" viewBox="0 0 ${w} ${h}">${art}</svg><b>${esc(name)}</b><small id="hint${i}" role="tooltip">${esc(line)}</small></button>`;
      })
      .join('\n')
  );
}
