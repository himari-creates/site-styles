const $ = (s) => document.querySelector(s),
  sea = $('#sea'),
  main = $('main'),
  drawer = $('details');
const make = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let ctx = sea.getContext('2d'),
  W,
  H,
  X,
  Y,
  B,
  S,
  horizon,
  sky,
  land,
  mobile,
  seed = 8;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const round = Math.round,
  sin = Math.sin,
  dark = '#090e29',
  ivory = '#fff4c4',
  gold = '#ffbe42';
function box(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(round(x), round(y), round(w), round(h));
}
function line(x, y, a, b, c) {
  let n = Math.max(1, Math.ceil(Math.max(Math.abs(a - x), Math.abs(b - y))));
  for (let i = 0; i <= n; i++) box(x + ((a - x) * i) / n, y + ((b - y) * i) / n, 1, 1, c);
}
function oval(x, y, w, h, c) {
  for (let i = -h; i <= h; i++) {
    let a = round(w * Math.sqrt(1 - (i * i) / (h * h)));
    box(x - a, y + i, 2 * a + 1, 1, c);
  }
}
function poly(points, c) {
  let ys = points.map((p) => p[1]);
  for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) {
    let cuts = [];
    points.forEach(([x1, y1], i) => {
      let [x2, y2] = points[(i + 1) % points.length];
      if (y1 > y != y2 > y) cuts.push(x1 + ((x2 - x1) * (y - y1)) / (y2 - y1));
    });
    cuts.sort((a, b) => a - b);
    for (let i = 0; i < cuts.length; i += 2)
      box(round(cuts[i]), y, round(cuts[i + 1]) - round(cuts[i]), 1, c);
  }
}
function resize() {
  mobile = innerWidth <= innerHeight;
  let scale = Math.max(1, Math.round(Math.min(innerWidth / (mobile ? 200 : 430), innerHeight / 280)));
  W = sea.width = round(innerWidth / scale);
  H = sea.height = round(innerHeight / scale);
  X = round(W * (mobile ? 0.74 : 0.768));
  B = round(H * (mobile ? 0.667 : 0.69));
  horizon = round(H * (mobile ? 0.62 : 0.695));
  S = Math.min(H * (mobile ? 0.00196 : 0.00375), W * 0.0031);
  Y = B - round(116 * S);
  sky = make(W, H);
  land = make(W, H);
  ctx = sky.getContext('2d');
  seed = 22;
  const shades = ['#0a1131', '#121d48', '#213466', '#394f88', '#627bb0', '#a298bb', '#edaa9d'];
  let grad = ctx.createLinearGradient(0, 0, 0, horizon);
  shades.forEach((s, i) => grad.addColorStop([0, 0.22, 0.51, 0.73, 0.9, 0.97, 1][i], s));
  box(0, 0, W, H, grad);
  for (let i = 0; i < W * 0.33; i++) {
    let x = rand() * W,
      y = rand() * H * 0.5;
    box(x, y, 1, 1, '#9ab9d6');
    if (i % 13 === 0) {
      box(x - 1, y, 3, 1, '#8baacd');
      box(x, y - 1, 1, 3, '#a8cadb');
    }
  }
  // Stacked cloud banks, with broken rims catching light from the horizon.
  function cloud(x, y, r, base, edge) {
    let lobes = [];
    for (let i = 0; i < 13; i++) {
      let u = (i - 6) / 6;
      lobes.push([
        x + u * r,
        y,
        round(r * (0.14 + rand() * 0.23)),
        Math.max(1, round(r * (0.06 + rand() * 0.19) * (1.2 - u * u))),
      ]);
    }
    for (let j of [1, 0]) for (let [a, b, w, h] of lobes) oval(a, b + j * 2, w, h, j ? edge : base);
    for (let i = 0; i < 22; i++)
      box(x + (rand() * 2 - 1) * r, y + rand() * r * 0.18, rand() * r * 0.41 + 2, 1, base);
  }
  for (let i = 0; i < 17; i++)
    cloud(
      rand() * W,
      horizon - H * (0.04 + rand() * 0.14),
      H * (0.06 + rand() * 0.23),
      '#4b6297',
      '#7888b0',
    );
  for (let i = 0; i < 10; i++)
    cloud(
      rand() * W,
      horizon - H * (0.16 + rand() * 0.13),
      H * (0.1 + rand() * 0.23),
      '#2b4176',
      '#41598d',
    );
  for (let i = 0; i < 11; i++)
    cloud(rand() * W, rand() * H * 0.135, H * (0.15 + rand() * 0.3), '#10193e', '#1c2d57');
  for (let i = 0; i < 6; i++) cloud(rand() * W, rand() * H * 0.055, H * 0.28, '#0b1232', '#111e45');
  for (let i = 0; i < 20; i++) {
    let x = rand() * W;
    box(x, horizon - rand() * H * 0.09, W * rand() * 0.08, 1, '#a399b5');
  }
  for (let k = 0; k < 2; k++)
    for (let i = 0; i < W; i++) {
      let h = round(
        (0.5 + 0.5 * sin(i * 0.042 + k * 3)) ** 4 *
          (0.4 + 0.3 * sin(i * 0.13) + 0.15 * sin(i * 0.33) + rand() * 0.09) *
          H *
          0.086,
      );
      box(i, horizon - h + k * 3, 1, h + 2, k ? '#20335c' : '#445783');
    }
  let coast = make(420, 410);
  ctx = coast.getContext('2d');
  ctx.translate(150, 40);
  island();
  tower();
  ctx = land.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(coast, X - round(150 * S), Y - round(40 * S), round(420 * S), round(410 * S));
  ctx = sea.getContext('2d');
  ctx.imageSmoothingEnabled = false;
}
function island() {
  let pts = [
    [-82, 159],
    [-77, 147],
    [-69, 133],
    [-57, 128],
    [-47, 115],
    [-34, 111],
    [-24, 104],
    [19, 106],
    [30, 113],
    [57, 115],
    [72, 124],
    [84, 135],
    [160, 160],
    [165, 300],
    [-66, 300],
    [-78, 185],
  ];
  poly(pts, dark);
  function rock(x, y, w, h, near) {
    let a = near
      ? ['#070c21', '#101a38', '#1a2b4e', '#32466b']
      : ['#0d1633', '#192949', '#30436a', '#506083'];
    poly(
      [
        [x, y + h],
        [x + w * 0.18, y + h * 0.25],
        [x + w * 0.47, y],
        [x + w * 0.82, y + 2],
        [x + w, y + h * 0.64],
        [x + w * 0.88, y + h],
      ],
      a[0],
    );
    poly(
      [
        [x, y + h * 0.85],
        [x + w * 0.18, y + h * 0.25],
        [x + w * 0.47, y],
        [x + w * 0.82, y + 2],
        [x + w * 0.56, y + h * 0.24],
        [x + w * 0.44, y + h * 0.72],
      ],
      a[1],
    );
    poly(
      [
        [x + w * 0.1, y + h * 0.48],
        [x + w * 0.18, y + h * 0.25],
        [x + w * 0.47, y],
        [x + w * 0.82, y + 2],
        [x + w * 0.48, y + 3],
        [x + w * 0.32, y + h * 0.41],
      ],
      a[2],
    );
    line(x + w * 0.18, y + h * 0.25, x + w * 0.47, y, a[3]);
    for (let i = 0; i < 6; i++)
      box(x + w * (0.22 + rand() * 0.31), y + h * rand() * 0.32 + 2, rand() * 4, 1, a[2]);
  }
  for (let j = 0; j < 11; j++)
    for (let x = -47 - j * 13; x < 170; x += 10 + rand() * 15) {
      let y = 104 + Math.max(0, Math.abs(x) - 26) * 0.32 + j * 10 + rand() * 6;
      rock(x, y, 16 + rand() * 32, 20 + rand() * 14, j > 2);
    }
  for (let x = -44; x < 75; x++) {
    let y = 104 + Math.max(0, Math.abs(x) - 20) * 0.26 + rand() * 3;
    box(x, y, 2, 4, dark);
    box(x, y, 1, 1, rand() < 0.4 ? '#718175' : '#375359');
  }
  for (let x = -58; x < -20; x += 6) {
    let y = 95 + (-20 - x) * 0.52;
    box(x, y, 1, 9, dark);
    line(x, y + 2, x + 6, y - 1, dark);
  }
  // Keeper's cottage
  box(21, 89, 35, 23, dark);
  box(23, 92, 31, 16, '#626383');
  box(23, 94, 12, 14, '#c89c7a');
  box(45, 76, 5, 13, dark);
  box(44, 75, 7, 2, '#934556');
  poly(
    [
      [17, 94],
      [28, 80],
      [49, 80],
      [61, 94],
    ],
    dark,
  );
  poly(
    [
      [21, 92],
      [29, 82],
      [48, 82],
      [57, 92],
    ],
    '#9e3e46',
  );
  for (let i = 0; i < 4; i++) box(30 + i * 2, 83 + i * 2, 18, 1, '#d65e46');
  poly(
    [
      [22, 94],
      [29, 85],
      [36, 94],
    ],
    '#e4b581',
  );
  for (let x of [26, 40, 48]) {
    box(x - 1, 96, 6, 8, dark);
    box(x, 97, 4, 5, gold);
    box(x, 97, 2, 4, ivory);
    box(x + 2, 97, 1, 6, '#ae4c32');
  }
  box(18, 108, 42, 3, dark);
}
function tower() {
  // Curved masonry in five bands
  for (let y = 18; y <= 105; y++) {
    let w = round(10 + (y - 18) * 0.105),
      red = (y >= 35 && y < 52) || (y >= 70 && y < 88);
    let p = red
      ? ['#ff8553', '#e74a37', '#af3041', '#69243e', '#391e3c']
      : ['#fff3bb', '#e8d2ad', '#b5acac', '#716f90', '#393c65'];
    box(-w - 1, y, 2 * w + 3, 1, dark);
    for (let i = 0; i < 5; i++)
      box(
        -w + round([0, 0.19, 0.65, 1.1, 1.57][i] * w),
        y,
        round([0.19, 0.46, 0.45, 0.47, 0.43][i] * w) + 1,
        1,
        p[i],
      );
    if (y % 3 === 1)
      for (let j = 0; j < 2; j++) {
        let x = round((rand() * 1.8 - 0.95) * w);
        box(x, y, 2 + rand() * 3, 1, x < 0 ? p[2] : p[3]);
      }
  }
  for (let y of [25, 42, 59, 76, 93]) {
    let x = y === 93 ? -8 : -5;
    box(x - 1, y, 6, y === 93 ? 12 : 9, dark);
    box(x, y - 1, 4, 2, dark);
    box(x, y + 1, 3, 6, '#e87331');
    box(x, y + 1, 2, 4, ivory);
    box(x - 2, y + 8, 8, 1, '#43354b');
  }
  box(-21, 104, 43, 4, dark);
  box(-19, 104, 23, 1, '#af877e');
  box(-14, 15, 29, 5, dark);
  box(-16, 13, 33, 3, dark);
  box(-17, 12, 35, 1, '#b07b63');
  for (let i = -16; i <= 16; i += 4) box(i, 5, 1, 8, dark);
  box(-17, 5, 35, 1, dark);
  box(-16, 9, 32, 1, dark);
  box(-11, -10, 23, 22, dark);
  box(-9, -8, 19, 18, '#e87929');
  box(-8, -7, 16, 15, gold);
  box(-6, -6, 12, 13, '#fff091');
  for (let x of [-9, -5, 5, 9]) box(x, -8, 1, 18, '#743738');
  box(-3, -5, 7, 12, '#fffee2');
  box(-12, 10, 25, 2, '#772839');
  box(-14, -11, 29, 3, dark);
  box(-13, -12, 26, 1, '#f76b39');
  poly(
    [
      [-14, -12],
      [-9, -18],
      [-2, -22],
      [3, -22],
      [11, -17],
      [15, -12],
    ],
    dark,
  );
  poly(
    [
      [-12, -13],
      [-7, -18],
      [-1, -21],
      [7, -17],
      [11, -13],
    ],
    '#952933',
  );
  poly(
    [
      [-12, -13],
      [-7, -18],
      [-1, -21],
      [-5, -13],
    ],
    '#ff7440',
  );
  box(-4, -17, 5, 4, '#d34431');
  box(-1, -28, 3, 8, dark);
  box(0, -34, 1, 8, dark);
  box(-2, -27, 5, 3, dark);
  box(-1, -27, 2, 1, gold);
}
const crews = [
  [
    'Minnow',
    'A crab boat with a crew of two.',
    '“Those last pots nearly cost us the tide. Thanks for waiting.”',
  ],
  [
    'Petrel',
    'The island mail cutter.',
    '“Every letter made it home dry. Wish I could say the same for my boots.”',
  ],
  ['Nell', 'A tug towing an empty timber barge.', '“We heard the reef before we saw your light.”'],
  [
    'North Star',
    'A schooner on her first winter crossing.',
    '“My daughter took the wheel when your lamp came into view.”',
  ],
  [
    'Marigold',
    'The last ferry from Gull Island.',
    '“All fourteen passengers cheered when the fog turned gold.”',
  ],
  [
    'Atlas',
    'A supply ship carrying oil for the tower.',
    '“We’ve left three barrels on the quay for your next watch.”',
  ],
];
function ship(x, y, i, s = 1) {
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.scale(s, s);
  let paint = ['#e15736', '#6393ae', '#da5035', '#a55339', '#f3b03b', '#46ab99'][i];
  if (i === 1 || i === 3) {
    for (let k = 0; k < (i === 3 ? 2 : 1); k++) {
      let m = k ? 7 : -4,
        h = k ? 21 : 28;
      box(m, -h, 1, h, dark);
      poly(
        [
          [m - 1, -h + 4],
          [m - 12, -8],
          [m - 1, -9],
        ],
        '#e7c49a',
      );
      poly(
        [
          [m + 2, -h + 5],
          [m + 10, -9],
          [m + 2, -10],
        ],
        '#fff2c6',
      );
      box(m - 5, -h, 5, 2, paint);
    }
  } else {
    box(-11, -13, 16, 10, dark);
    box(-10, -12, 14, 7, '#d5c6ab');
    box(-12, -14, 18, 2, paint);
    box(-9, -19, 4, 6, dark);
    box(-9, -18, 4, 2, paint);
    for (let a = -9; a < 4; a += 4) box(a, -11, 2, 3, gold);
    box(7, -20, 1, 15, dark);
    box(3, -17, 10, 1, dark);
    line(7, -18, 15, -6, dark);
    box(7, -21, 1, 2, ivory);
    if (i === 4 || i === 5) {
      box(-16, -8, 29, 4, '#eee0b9');
      for (let a = -15; a < 12; a += 4) box(a, -7, 2, 2, '#99513a');
    }
  }
  poly(
    [
      [-19, -6],
      [9, -6],
      [18, -8],
      [13, 0],
      [-15, 0],
    ],
    dark,
  );
  box(-16, -5, 29, 2, paint);
  box(-14, -2, 27, 1, '#6a3040');
  if (i === 2) {
    box(-11, -23, 6, 9, dark);
    box(-11, -21, 6, 3, '#df6039');
    box(-12, -24, 8, 2, dark);
    for (let a of [-11, -3, 6]) {
      oval(a, -4, 3, 3, dark);
      oval(a, -4, 1, 1, '#536586');
    }
  }
  if (i === 0) {
    line(7, -16, 16, -11, ivory);
    box(12, -10, 4, 5, '#714134');
  }
  if (i === 4) {
    box(-15, -18, 15, 5, dark);
    for (let a = -14; a < 0; a += 4) box(a, -17, 2, 3, gold);
  }
  if (i === 5) {
    box(1, -14, 6, 6, '#26888a');
    box(8, -13, 6, 5, '#b45838');
  }
  box(-19, 0, 34, 1, '#b2deee');
  ctx.restore();
}
let game = null,
  route = '',
  ambient = 0,
  frameTime = 0;
function paint(t) {
  seed = 456;
  ctx.drawImage(sky, 0, 0);
  const g = route === 'play' ? game : null;
  const grad = ctx.createLinearGradient(0, horizon, 0, H);
  grad.addColorStop(0, '#426491');
  grad.addColorStop(0.23, '#1a4670');
  grad.addColorStop(0.67, '#102e56');
  grad.addColorStop(1, '#081632');
  box(0, horizon, W, H - horizon, grad);
  for (let i = 0; i < W * 2; i++) {
    let y = rand() * (H - horizon),
      x = rand() * W + sin(t * 1.3 + i) * 3;
    box(x, y + horizon, rand() * W * 0.035 + 1, 1, rand() > 0.5 ? '#8abcd44d' : '#080f3555');
  }
  for (let j = 0; j < 9; j++) {
    let y = horizon + (H - horizon) * (0.12 + j * 0.118);
    let a = H * (0.004 + j * 0.0019);
    for (let x = 0; x < W; x += 2) {
      let v =
        sin(x * 0.067 + j * 4 + t * 0.86) +
        0.45 * sin(x * 0.157 - t * 1.6 + j) +
        0.21 * sin(x * 0.43 + j + t);
      let u = y + round(a * v);
      box(x, u, 2, round(a * 3 + 1), j < 3 ? '#193b66' : j < 6 ? '#112d53' : '#091c3c');
      if (v < -0.61) box(x, u, 2, 1, j < 5 ? '#4576a0' : '#225179');
      if (v < -1.03 && rand() > 0.25) box(x, u - 1, 3, 1, '#8ec5dc');
    }
  }
  if (!g) {
    ship(
      W * (mobile ? 0.135 : 0.19) + sin(t * 0.23) * W * 0.016,
      H * (mobile ? 0.696 : 0.965) + sin(t * 1.7) * 2,
      3,
      Math.min(W / 280, H / 270),
    );
  }
  if (g && g.time > 48) {
    ctx.globalAlpha = Math.min(1, (g.time - 48) / 12);
    let dawn = ctx.createLinearGradient(0, 0, 0, horizon);
    dawn.addColorStop(0, '#c483c422');
    dawn.addColorStop(0.78, '#f08c6666');
    dawn.addColorStop(1, '#ffcb7488');
    box(0, 0, W, horizon, dawn);
    oval(
      round(W * 0.29),
      round(horizon - 2 - (g.time - 48) * H * 0.003),
      round(H * 0.034),
      round(H * 0.034),
      '#fff1ad',
    );
    ctx.globalAlpha = 1;
  }
  let aim = g ? g.aim * H : Y - H * 0.145 + sin(t * 0.39) * H * 0.032;
  let power = g ? (g.pump ? 0.12 : g.oil / 160 + 0.43) : 1;
  ctx.globalAlpha = power;
  for (let j = 0; j < 6; j++) {
    let diff = H * (g ? 0.055 : 0.115) * (1 - j * 0.152);
    let light = ctx.createLinearGradient(0, 0, X, 0);
    light.addColorStop(0, g ? '#ffed9559' : '#ffca5a03');
    light.addColorStop(0.52, '#ffcb5517');
    light.addColorStop(1, '#ffdf765a');
    poly(
      [
        [0, aim - diff],
        [X, Y - 4],
        [X, Y + 4],
        [0, aim + diff],
      ],
      light,
    );
  }
  ctx.globalAlpha = 1;
  ctx.drawImage(land, 0, 0);
  if (g) {
    for (let b of g.boats) {
      let x = b.x * W,
        y = b.y * H;
      ship(x, y + sin(t * 2) * 1.3, b.i, Math.max(0.71, Math.min(W / 380, H / 300)));
      box(x - 16, y + 4, 32, 4, dark);
      box(x - 15, y + 5, (30 * b.lit) / 1.4, 2, '#73f3c7');
    }
  }
  ctx.globalAlpha = power;
  for (let i = 10; i > 0; i--)
    oval(X, Y, round(i * 3 * S), round(i * 3 * S), i > 3 ? '#ffa3220b' : '#ffce4933');
  box(X - 3 * S, Y - 4 * S, 6 * S, 9 * S, '#ffffd6');
  ctx.globalAlpha = 1;
  for (let i = 0; i < W * 0.83; i++) {
    let x = rand() * W,
      y = rand() * H,
      f = rand() + 0.7;
    x = (((x - t * 22 * f) % W) + W) % W;
    y = (y + t * 67 * f) % H;
    line(x, y, x - 1, y + round(f * 2), i % 3 ? '#a5c5ff3b' : '#b7d9ff61');
  }
}
const glyph = {
  L: ['110000', '110000', '110000', '110000', '110000', '110000', '111111'],
  A: ['011110', '110011', '110011', '111111', '110011', '110011', '110011'],
  M: ['1100011', '1110111', '1111111', '1101011', '1100011', '1100011', '1100011'],
  P: ['111110', '110011', '110011', '111110', '110000', '110000', '110000'],
  K: ['110011', '110011', '110110', '111100', '110110', '110011', '110011'],
  E: ['111111', '110000', '110000', '111110', '110000', '110000', '111111'],
  R: ['111110', '110011', '110011', '111110', '111100', '110110', '110011'],
};
function titleArt() {
  let c = $('h1 canvas');
  ctx = c.getContext('2d');
  function word(str, x, y) {
    let cells = [];
    for (let ch of str) {
      let a = glyph[ch];
      a.forEach((r, j) =>
        [...r].forEach((v, i) => {
          if (+v) cells.push([x + i * 4, y + j * 5]);
        }),
      );
      x += a[0].length * 4 + 5;
    }
    for (let [dx, dy, pad, col] of [
      [1, 5, 2, dark],
      [0, 0, 2, dark],
      [0, 4, 0, '#8d392d'],
      [0, 2, 0, '#db672c'],
      [0, 0, 0, '#fff4c5'],
    ]) {
      for (let [a, b] of cells) box(a + dx - pad, b + dy - pad, 4 + 2 * pad, 5 + 2 * pad, col);
    }
    for (let [a, b] of cells) {
      if (b >= y + 25) box(a, b, 4, 5, b === y + 30 ? '#ffc457' : '#ffdf89');
      if (b === y) box(a, b, 4, 1, '#fffef1');
    }
  }
  word('LAMP', 32, 3);
  word('KEEPER', 5, 47);
  ctx = sea.getContext('2d');
}
const icons = {
  menu: '1ffe 1ffe 0 0 1ffe 1ffe 0 0 1ffe 1ffe',
  full: '3c3c 3c3c 300c 300c 0 0 0 0 300c 300c 3c3c 3c3c',
  mute: '80 180 380 79a 1f9a 1f8c 1f8c 1f9a 79a 380 180 80',
  sound: '84 182 392 789 1f89 1f89 1f89 1f89 789 392 182 84',
  controls: 'ff0 1ff8 3ffc 39cc 3084 39ec 3fbc 3ffc 3c3c 381c',
  scores: 'ff0 3ffc 2ff4 2ff4 1ff8 7e0 3c0 180 180 7e0 ff0',
  ships: '180 180 1c0 1e0 5f0 df8 1dfc 180 7ffe 3ffc 1ff8 0 399c',
  lamp: '3c0 420 420 ff0 1ff8 810 990 bd0 bd0 990 810 ff0 1ff8',
};
function decorate() {
  document.querySelectorAll('[data-icon]').forEach((el) => {
    el.querySelector('canvas')?.remove();
    let c = make(16, 16),
      k = el.dataset.icon,
      rows = icons[k].split(' ');
    c.ariaHidden = 'true';
    el.prepend(c);
    ctx = c.getContext('2d');
    rows.forEach((r, y) => {
      for (let i = 0; i < 16; i++)
        if (parseInt(r, 16) & (1 << i))
          box(
            15 - i,
            y + Math.floor((16 - rows.length) / 2),
            1,
            1,
            k === 'lamp' ? '#382035' : k === 'scores' ? '#ffc54b' : k === 'ships' ? '#8ce0ed' : ivory,
          );
    });
  });
  ctx = sea.getContext('2d');
}
const read = (key, def) => {
  try {
    return JSON.parse(localStorage.getItem('lamp-' + key)) ?? def;
  } catch {
    return def;
  }
};
const write = (key, val) => {
  try {
    localStorage.setItem('lamp-' + key, JSON.stringify(val));
  } catch {
    news('Storage unavailable. Progress lasts for this visit.');
  }
};
let saved = read('ships', []),
  scores = read('scores', []),
  sound = read('sound', false),
  audio;
function beep(hz, d = 0.13) {
  if (!sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  let o = audio.createOscillator(),
    v = audio.createGain();
  o.type = 'triangle';
  o.frequency.value = hz;
  o.connect(v);
  v.connect(audio.destination);
  v.gain.setValueAtTime(0.11, audio.currentTime);
  v.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d);
  o.start();
  o.stop(audio.currentTime + d);
}
function soundIcon() {
  $('#sound').dataset.icon = sound ? 'sound' : 'mute';
  $('#sound').ariaLabel = sound ? 'Mute sound' : 'Turn sound on';
}
soundIcon();
$('#sound').onclick = () => {
  sound = !sound;
  soundIcon();
  decorate();
  write('sound', sound);
  beep(660);
};
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    news('Full screen is unavailable in this browser.');
  }
};
document.onfullscreenchange = () =>
  ($('#full').ariaLabel = document.fullscreenElement ? 'Exit full screen' : 'Full screen');
if (!document.fullscreenEnabled) $('#full').hidden = true;
const start = '<a class="k-button k-big" href="#play">Start Night</a>';
const entries = [
  ['controls', 'Controls'],
  ['scores', 'Best Scores'],
  ['ships', 'Ships Saved'],
];
const home = () =>
  `<header class="u-now"><h1 class="k-title" aria-label="Lamp Keeper"><canvas class="sprite" width="180" height="90" aria-hidden="true"></canvas></h1>${start}<div class="links">${entries.map(([k, n]) => `<a class="k-button k-second" href="#${k}" data-icon="${k}">${n}</a>`).join('')}</div></header>`;
function panel(name, content, close = 'data-back') {
  return `<a class="k-button k-second watchHome" href="#" data-home>Lamp Keeper</a><div class="overlay"><section class="panel k-card" role="dialog" aria-label="${name}"><button data-close ${close} aria-label="Close">×</button><h2 class="k-title">${name}</h2>${content}</section></div>`;
}
function showEntry(r) {
  if (r === 'controls')
    return panel(
      'Controls',
      `<p>Keep the lamp lit from midnight to 6 am. One night takes 60 seconds.</p>
 <div class="steps"><b>Aim</b><span>Point at a ship or use W and S to move the beam. Keep it on the deck until the green bar fills.</span><b>Oil</b><span>Hold Space or Pump to refill. The beam dims while you pump. An empty tank ends your watch.</span><b>Pause</b><span>Press P or tap Pause. Resume when you’re ready.</span></div><p>Save ships early for more points. Reach dawn for 500 extra points.</p>${start}`,
    );
  if (r === 'scores')
    return panel(
      'Best Scores',
      scores.length
        ? `<table><thead><tr><th>Points</th><th>Ships</th><th>Watch</th></tr></thead><tbody>${scores.map((a) => `<tr><td>${a.score}</td><td>${a.count}</td><td>${a.end}</td></tr>`).join('')}</tbody></table><p>Your ten best watches stay in this browser.</p>${start}`
        : `<p>No watches logged yet. Rescue a ship or reach dawn to earn points.</p><p>Your ten best watches stay in this browser.</p>${start}`,
    );
  return panel(
    'Ships Saved',
    `<div class="fleet">${crews.map(([n], i) => `<button class="k-button k-second" data-ship="${i}"><canvas width="54" height="34"></canvas>${n}</button>`).join('')}</div><div id="story" aria-live="polite"></div><p>Rescues stay in this browser.</p>${start}`,
  );
}
function selectShip(i) {
  document.querySelectorAll('[data-ship]').forEach((el, j) => el.setAttribute('aria-pressed', i === j));
  $('#story').innerHTML =
    '<p>' +
    crews[i][1] +
    '</p><p>' +
    (saved.includes(i) ? crews[i][2] : 'Guide ' + crews[i][0] + ' home to read the crew’s note.') +
    '</p>';
}
let held = {};
function newGame() {
  game = {
    time: 0,
    oil: 100,
    score: 0,
    count: 0,
    aim: 0.64,
    boats: [],
    next: 0,
    pump: false,
    paused: false,
    over: false,
    msg: 'Aim at the ship. Hold Space or Pump for oil.',
    until: 6,
  };
  hud();
  beep(330);
}
function hud() {
  main.innerHTML = `<a class="k-button k-second watchHome" href="#" data-home>Lamp Keeper</a><div class="hud k-card"><span id="time"></span>Oil<div class="oil" role="meter" aria-label="Oil" aria-valuemin="0" aria-valuemax="100"><i></i></div><span id="points"></span></div><div class="hint" role="status"></div><div class="actions"><button class="k-button k-second" data-hold="w">Up</button><button class="k-button k-second" data-hold="s">Down</button><button class="k-button" data-hold=" ">Pump</button><button class="k-button k-second" id="pause">Pause</button></div>`;
  $('#pause').onclick = pause;
  document.querySelectorAll('[data-hold]').forEach((b) => {
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      held[b.dataset.hold] = true;
    };
    b.onlostpointercapture = () => (held[b.dataset.hold] = false);
    b.onkeydown = (e) => {
      if (e.key === 'Enter') held[b.dataset.hold] = true;
    };
    b.onkeyup = (e) => {
      if (e.key === 'Enter') held[b.dataset.hold] = false;
    };
  });
  updateHud();
}
function timeString(t) {
  let m = Math.floor(t * 6);
  return (Math.floor(m / 60) || 12) + ':' + String(m % 60).padStart(2, '0') + ' am';
}
function updateHud() {
  let g = game;
  $('#time').textContent = timeString(g.time);
  $('#points').textContent = g.score + ' pts';
  $('.oil i').style.cssText = 'width:' + g.oil + '%;background:' + (g.oil < 25 ? '#ff6351' : gold);
  $('.oil').setAttribute('aria-valuenow', round(g.oil));
  let msg = g.pump
    ? 'Pumping oil'
    : g.oil < 25
      ? 'Low oil! Hold Space or Pump.'
      : g.time < g.until
        ? g.msg
        : g.boats.length
          ? crews[g.boats[0].i][0] + ' in sight'
          : 'Watch the horizon';
  if ($('.hint').textContent !== msg) $('.hint').textContent = msg;
}
function pause() {
  if (route !== 'play' || !game || game.over || game.paused) return;
  held = {};
  game.paused = true;
  main.innerHTML = panel(
    'Watch paused',
    '<p>Aim with W and S or point at a ship until its bar fills. Hold Space or Pump to refill between ships.</p><div class="k-row"><button class="k-button" id="resume">Resume</button><a class="k-button k-second" data-home href="#">End watch</a></div>',
    'id="dismiss"',
  );
  $('#resume').onclick = $('#dismiss').onclick = resume;
  $('#resume').focus();
}
function resume() {
  drawer.open = false;
  game.paused = false;
  hud();
}
function finish() {
  let g = game;
  g.over = true;
  held = {};
  const dawn = g.time >= 60;
  if (dawn) g.score += 500;
  scores.push({ score: g.score, count: g.count, end: dawn ? 'Dawn' : timeString(g.time) });
  scores.sort((a, b) => b.score - a.score);
  scores = scores.slice(0, 10);
  write('scores', scores);
  beep(dawn ? 880 : 120, 0.7);
  history.replaceState({ ...history.state, result: true }, '');
  results(g, dawn);
}
function results(g, dawn) {
  main.innerHTML = panel(
    dawn ? 'Daybreak' : 'Lamp out',
    `<p>You guided ${g.count} of 6 ships home and earned ${g.score} points.</p><p>${dawn ? 'Your score includes a 500 point dawn bonus.' : 'Hold Space or Pump between ships to keep the lamp lit.'}</p><div class="k-row"><button class="k-button" id="again">Play again</button><a href="#scores" class="k-button k-second">Best Scores</a><a href="#ships" class="k-button k-second">Ships Saved</a></div>`,
    'data-home',
  );
  $('#again').onclick = () => {
    history.replaceState({ ...history.state, result: false }, '');
    newGame();
  };
  $('#again').focus();
}
function tick(dt) {
  let g = game;
  if (!g || g.paused || g.over || route !== 'play') return;
  g.time += dt;
  g.pump = !!held[' '];
  g.oil = Math.max(0, Math.min(100, g.oil + dt * (g.pump ? 29 : -6 - g.time * 0.055)));
  if (!g.oil || g.time >= 60) return finish();
  if (g.next < 6 && g.time >= [0, 11, 21, 31, 40, 49][g.next]) {
    let i = g.next++;
    g.boats.push({
      i,
      x: 0.032,
      y: 0,
      lit: 0,
      born: g.time,
      lane: [0.78, 0.9, 0.75, 0.85, 0.73, 0.88][i],
    });
    beep(440);
  }
  let b = g.boats[0];
  let speed = (held.s ? 1 : 0) - (held.w ? 1 : 0);
  g.aim = Math.min(2.5, Math.max(0.5, g.aim + speed * dt * 0.52));
  if (b) {
    let age = g.time - b.born;
    b.x = 0.055 + age * (0.047 + b.i * 0.002);
    b.y = b.lane + sin(age * 1.4) * (0.008 + b.i * 0.002) - (mobile ? 0.085 : 0);
    let beam = Y / H + (g.aim - Y / H) * (1 - (b.x * W) / X);
    if (!g.pump && Math.abs(beam - b.y) < 0.043) b.lit += dt;
    else b.lit = Math.max(0, b.lit - dt * 0.28);
    if (b.lit >= 1.4 || b.x > 0.535) {
      let win = b.lit >= 1.4,
        n = crews[b.i][0];
      if (win) {
        let points = 100 + Math.max(0, round((0.535 - b.x) * 240));
        g.count++;
        g.score += points;
        g.msg = n + ' safe! +' + points;
        beep(760, 0.32);
        if (!saved.includes(b.i)) {
          saved.push(b.i);
          write('ships', saved);
        }
      } else {
        g.msg = n + ' lost in the storm';
        beep(110, 0.35);
      }
      g.until = g.time + 2.3;
      g.boats.shift();
    }
  }
  updateHud();
}
function aimAt(e) {
  if (route !== 'play' || game.over || game.paused) return;
  let x = Math.min(X * 0.85, (e.clientX / innerWidth) * W);
  let boat = game.boats[0];
  if (
    boat &&
    Math.abs(boat.x * W - x) < 24 &&
    Math.abs(boat.y * H - (e.clientY / innerHeight) * H) < 24
  ) {
    game.aim = Y / H + (boat.y - Y / H) / (1 - (boat.x * W) / X);
    return;
  }
  game.aim = Math.min(2.5, Math.max(0.5, Y / H + (e.clientY / innerHeight - Y / H) / (1 - x / X)));
}
sea.onpointerdown = aimAt;
sea.onpointermove = aimAt;
addEventListener('keydown', (e) => {
  let k = e.key.toLowerCase();
  if (k === 'escape' && drawer.open) {
    drawer.open = false;
    return;
  }
  if (route !== 'play') {
    if (k === 'escape' && route) main.querySelector('[data-close]')?.click();
    return;
  }
  if (game.over) {
    if (k === 'escape') main.querySelector('[data-close]').click();
    return;
  }
  if ((k === 'escape' || k === 'p') && !e.repeat) {
    game.paused ? resume() : pause();
    return;
  }
  if (game.paused) return;
  if (['w', 's', ' ', 'arrowup', 'arrowdown'].includes(k)) {
    e.preventDefault();
    held[k === 'arrowup' ? 'w' : k === 'arrowdown' ? 's' : k] = true;
  }
});
addEventListener('keyup', (e) => {
  let k = e.key.toLowerCase();
  held[k === 'arrowup' ? 'w' : k === 'arrowdown' ? 's' : k] = false;
});
addEventListener('blur', () => {
  held = {};
  pause();
});
drawer.ontoggle = () => {
  if (drawer.open) pause();
};
document.addEventListener('pointerdown', (e) => {
  if (!drawer.contains(e.target)) drawer.open = false;
});
resize();
addEventListener('resize', resize);
const go = routes((r) => {
  route = r;
  drawer.open = false;
  held = {};
  document.body.classList.toggle('play', r === 'play');
  document.querySelectorAll('nav a').forEach((a) => {
    if (a.hash.slice(1) === r) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  if (r === 'play') {
    if (history.state?.result && game?.over) results(game, game.time >= 60);
    else newGame();
  } else if (entries.some(([k]) => r === k)) {
    main.innerHTML = showEntry(r);
    if (r === 'ships') {
      document.querySelectorAll('[data-ship]').forEach((el, i) => {
        ctx = el.querySelector('canvas').getContext('2d');
        ship(27, 31, i);
        el.onclick = () => selectShip(i);
      });
      selectShip(saved.at(-1) ?? 0);
    }
  } else {
    main.innerHTML = home();
    titleArt();
  }
  decorate();
  return {
    title:
      (entries.find(([k]) => r === k)?.[1] || 'Lamp Keeper') +
      (r && r !== 'play' ? ' | Lamp Keeper' : ''),
    focus: main,
  };
});
function loop(now) {
  requestAnimationFrame(loop);
  let dt;
  if (now - frameTime < 32) return;
  dt = frameTime ? Math.min(0.5, (now - frameTime) / 1000) : 0;
  frameTime = now;
  if (route === 'play' && !game.paused && !game.over) {
    for (let remaining = dt; remaining > 0; remaining -= 0.05) tick(Math.min(remaining, 0.05));
  }
  if (!Kit.still && !(route === 'play' && (game.paused || game.over))) ambient += dt;
  paint(ambient);
}
requestAnimationFrame(loop);
