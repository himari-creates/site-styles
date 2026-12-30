"use strict";
const $ = (s) => document.querySelector(s),
  canvas = $("canvas"),
  actions = $("#actions");
let ctx = canvas.getContext("2d", { alpha: false });
const color = (k) =>
  getComputedStyle(document.body)
    .getPropertyValue("--" + k)
    .trim();
const I = color("ink"),
  C = color("light"),
  A = color("amber"),
  M = color("mint"),
  R = color("rose"),
  N = color("midnight"),
  P = color("violet"),
  B = color("steel"),
  T = color("patina"),
  D = color("petrol"),
  O = color("oxide"),
  G = color("filament"),
  L = color("butter");
let w,
  h,
  z,
  mobile,
  y,
  sea,
  t = 0,
  seed = 1,
  scene = 0,
  stage = "home",
  who = 0,
  part = 0,
  sound = false,
  hover = "",
  focus = "",
  keys = false,
  egg = 0,
  shift = 0;
const calm = matchMedia("(prefers-reduced-motion: reduce)"),
  rnd = (n) =>
    (((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) *
      n) |
    0;
const f = Math.floor,
  round = Math.round,
  sin = Math.sin;
function r(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(f(x), f(y), f(w), f(h));
}
function dot(x, y, c) {
  r(x, y, 1, 1, c);
}
function line(x, y, a, b, c) {
  let n = Math.max(Math.abs(a - x), Math.abs(b - y), 1);
  for (let i = 0; i <= n; i++)
    dot(round(x + ((a - x) * i) / n), round(y + ((b - y) * i) / n), c);
}
function box(x, y, w, h, c, k = 2) {
  r(x + k, y, w - k * 2, h, c);
  r(x, y + k, w, h - k * 2, c);
  if (k >= 2) r(x + 1, y + 1, w - 2, h - 2, c);
}
function disc(x, y, n, c) {
  for (let j = -n; j <= n; j++) {
    let a = round(Math.sqrt(n * n - j * j));
    r(x - a, y + j, a * 2 + 1, 1, c);
  }
}
function ramp(x, y, w, h, colors) {
  for (let j = 0; j < h; j++) {
    let u = (j / h) * (colors.length - 1),
      i = f(u),
      a = parseInt(colors[i].slice(1), 16),
      b = parseInt(colors[i + 1].slice(1), 16);
    let c = [16, 8, 0].map((k) =>
      round(((a >> k) & 255) * (1 - u + i) + ((b >> k) & 255) * (u - i)),
    );
    r(x, y + j, w, 1, "rgb(" + c + ")");
  }
}
function wrap(x, n) {
  return ((x % n) + n) % n;
}
function local(x, y, s, fn) {
  ctx.save();
  ctx.translate(round(x), round(y));
  ctx.scale(s, s);
  fn();
  ctx.restore();
}
const glyphs = {};
// Each base-32 digit encodes one five-pixel row of the original alphabet.
function glyph(str, data) {
  data
    .split(" ")
    .forEach(
      (g, i) => (glyphs[str[i]] = g.split("").map((ch) => parseInt(ch, 32))),
    );
}
glyph(
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "ehhvhhh uhhuhhu fgggggf uhhhhhu vgguggv vgguggg fggnhhf hhhvhhh e44444e 72222ic hikokih ggggggv hrlhhhh hplljhh ehhhhhe uhhuggg ehhhlid uhhukih fgge11u v444444 hhhhhhe hhhhha4 hhhllla hha4ahh hha4444 v1248gv",
);
glyph(
  "abcdefghijklmnopqrstuvwxyz",
  "00e1fhf ggmhhhm 00fgggf 11dhhhd 00ehvgf 689s888 00fhhf1e gguhhhh 40c444e 202222c ggikoki c444446 00ullll 00uhhhh 00ehhhe 00uhhhug 00fhhhf1 00uhggg 00fge1u 88s8887 00hhhjd 00hhha4 00hhlla 00ha4ah 00hhhf1e 00v248v",
);
glyph(
  "0123456789",
  "ehjlphe 4c4444e eh1248v u11e11u 26aiv22 vggu11u 68guhhe v124888 ehhehhe ehhf12c",
);
glyph(
  ".,!?'-:+/",
  "0000066 0000064 4444404 eh12404 4400000 000e000 0440440 004e400 112448g",
);
glyphs[" "] = [];
function width(s, k = 1) {
  return [...s].reduce((a, b) => a + advance(b) * k, 0) - k;
}
function advance(b) {
  return b === " " ? 4 : "il!.,:I'".includes(b) ? 4 : 6;
}
function txt(s, x, y, c = C, k = 1, center = false) {
  if (center) x -= f(width(s, k) / 2);
  for (let ch of s) {
    let rows = glyphs[ch] || [];
    rows.forEach((row, j) => {
      for (let i = 0; i < 5; i++)
        if (row & (16 >> i))
          r(
            x + (i - ("il!.,:I'".includes(ch) ? 1 : 0)) * k,
            y + (mobile && k === 1 && j >= 3 ? 1 : 0) + j * k,
            k,
            mobile && k === 1 && j === 2 ? 2 : k,
            c,
          );
    });
    x += advance(ch) * k;
  }
}
function star(x, y, c, n = 2) {
  r(x - n, y, n * 2 + 1, 1, c);
  r(x, y - n, 1, n * 2 + 1, c);
  if (n > 2) box(x - 1, y - 1, 3, 3, c, 0);
}
const letters = [
  [
    "11110",
    "01100",
    "01100",
    "01100",
    "01100",
    "01100",
    "011001",
    "011111",
    "111111",
  ],
  [
    "00000",
    "00000",
    "011110",
    "000011",
    "011111",
    "110011",
    "110011",
    "110011",
    "011111",
  ],
  [
    "00000",
    "00000",
    "011111",
    "110000",
    "111000",
    "011110",
    "000011",
    "000011",
    "111110",
  ],
  [
    "01100",
    "01100",
    "11111",
    "01100",
    "01100",
    "01100",
    "01100",
    "01101",
    "00111",
  ],
  [
    "110000",
    "110000",
    "111110",
    "110011",
    "110011",
    "110011",
    "110011",
    "110011",
    "111110",
  ],
  [
    "000000",
    "000000",
    "110011",
    "110011",
    "110011",
    "110011",
    "110011",
    "110011",
    "011111",
  ],
];
const chatter = [
  [
    "I used to count sheep up on the moor. Never made it to the end.",
    "This case? Three pencils and a very small pair of scales.",
  ],
  [
    "I tried the flute first. Lost it down a drain.",
    "The low notes make the windows buzz. Listen.",
  ],
  [
    "We ran away to the registry office. It was only two streets.",
    "I kept a buttonhole for Dad. Hope he isn't allergic.",
  ],
];
let gossip = [0, 0, 0],
  speaking = -1;
let logo;
function title() {
  if (logo) {
    ctx.drawImage(logo, 0, 0);
    return;
  }
  let temp = document.createElement("canvas");
  temp.width = w;
  temp.height = h;
  let original = ctx;
  ctx = temp.getContext("2d");
  let s = mobile ? 3 : Math.min(5, f(w / 69)),
    x = mobile ? f((w - 52 * s) / 2) : f(w * 0.047),
    top = mobile ? f(h * 0.127) : f(h * 0.095);
  local(x, top, 1, () => {
    let pts = [],
      off = 0;
    for (let ix of [0, 1, 2, 3, 4, 5, 2]) {
      let a = letters[ix];
      a.forEach((row, j) =>
        [...row].forEach((v, i) => {
          if (v === "1")
            for (let b = 0; b < s; b++)
              for (let d = 0; d < s; d++)
                pts.push([
                  off + i * s + d + f((9 * s - j * s - b) / 7),
                  j * s + b,
                ]);
        }),
      );
      off += (ix === 3 ? 10 : 7) * s;
    }
    for (let [dx, dy, c, k] of [
      [0, 4, I, 2],
      [0, 2, "#b14959", 1],
      [0, 0, I, 1],
      [0, 0, null, 0],
    ])
      for (let [a, b] of pts)
        r(
          a + dx - k,
          b + dy - k,
          k * 2 + 1,
          k * 2 + 1,
          c || (b >= 8 * s ? L : b >= 7 * s ? "#ffe7a3" : C),
        );
    let mid = f(off / 2),
      ty = s * 9 + 10,
      bw = width("of the night", 2);
    for (let u of [-1, 1])
      for (let v of [-1, 2]) txt("of the night", mid + u, ty + v, I, 2, true);
    txt("of the night", mid, ty, L, 2, true);
    for (let side of [-1, 1]) {
      let a = mid + side * (f(bw / 2) + 9);
      star(a, ty + 7, L, 2);
    }
  });
  ctx = original;
  logo = temp;
  ctx.drawImage(logo, 0, 0);
}
function cloud(x, b, wid, c, lit) {
  for (let i = 0; i < 16; i++) {
    let a = x + rnd(wid),
      l = rnd(18) + 6,
      j = rnd(7);
    for (let q = 0; q < j; q++) r(a + q, b - q, l - 2 * q + 4, 1, c);
    r(a - 3, b, l + 7, 1, lit);
  }
  for (let i = 0; i < 6; i++)
    r(x + rnd(wid), b + 2 + rnd(4), 3 + rnd(21), 1, lit);
}
function sky() {
  seed = 312;
  let dawn = scene === 6;
  ramp(
    0,
    0,
    w,
    sea,
    [
      ...(dawn
        ? ["#423578", "#ad558a", "#ff986c", "#ffdb88"]
        : ["#13133f", "#282466", "#51429a", "#a15ba8", "#fa8892"]),
      L,
      L,
      L,
    ].slice(0, dawn ? 4 : 5),
  );
  let mx = f(w * (mobile ? 0.735 : 0.85)),
    my = f(sea * (mobile ? 0.53 : 0.305));
  for (let i = 0; i < (w * sea) / 188; i++) {
    let x = rnd(w),
      b = rnd(f(sea * 0.79)),
      a = rnd(32);
    if (
      stage === "home" &&
      (mobile
        ? b > h * 0.1 && b < h * 0.27
        : x < w * 0.79 && b > h * 0.08 && b < h * 0.45)
    )
      continue;
    if (a === 0)
      star(x, b, t % 4 < 2 ? L : C, 1 + (f(t * 2 + i) % 5 === 1 ? 1 : 0));
    else dot(x, b, [C, "#918bda", "#6966c3", "#e1b4ec"][rnd(4)]);
  }
  let rad = mobile ? 12 : 16;
  for (let j = -rad - 7; j < rad + 7; j++)
    for (let i = -rad - 7; i < rad + 7; i++) {
      let d = i * i + j * j;
      if (d < (rad + 7) ** 2 && d > rad * rad && i < 4 && (i + j) % 2 === 0)
        dot(mx + i, my + j, "#eab4ff14");
    }
  for (let j = -rad; j <= rad; j++)
    for (let i = -rad; i <= rad; i++)
      if (
        i * i + j * j <= rad * rad &&
        (dawn || (i - 7) ** 2 + (j + 5) ** 2 > (rad - 1) ** 2)
      )
        dot(mx + i, my + j, j > rad * 0.6 ? L : C);
  star(mx + rad, my - 3, L);
  star(mx - 18, my - 13, C, 1);
  for (let i = 0; i < 8; i++) {
    let a =
      wrap(
        rnd(w + 96) - f(t * (1 + (i % 3)) * 0.65) - f(shift * 0.09),
        w + 96,
      ) - 70;
    let b = sea - 6 - rnd(f(sea * 0.26));
    cloud(
      a,
      b,
      18 + rnd(47),
      b < sea - 22 ? "#93559c" : "#d36b98",
      b < sea - 22 ? "#c575ac" : "#ff9e91",
    );
  }
  if (egg > t) {
    let a = calm.matches ? f(w * 0.8) : f((1 - (egg - t) / 2) * w);
    for (let i = 0; i < 30; i++)
      dot(a - i, 12 + f((a - i) * 0.21), i < 12 ? C : R);
    star(a, 12 + f(a * 0.21), C);
  }
}
function crag(base, x, n, high, c) {
  for (let i = -n; i <= n; i++) {
    let q = f((1 - Math.abs(i / n)) * high + sin(i * 0.12) * 2 + sin(i * 0.28));
    r(x + i, base - q, 1, q + 1, c);
  }
}
function tower(x, b) {
  local(x, b, 1, () => {
    for (let i = 0; i < 30; i++) {
      let k = 3 + f(i / 10);
      r(-k - 1, -30 + i, 2 * k + 3, 1, I);
      r(
        -k,
        -30 + i,
        k * 2 + 1,
        1,
        (i >= 8 && i < 15) || i > 22 ? "#ce4b54" : "#e6b6b3",
      );
      r(1, -30 + i, k, 1, (i >= 8 && i < 15) || i > 22 ? "#862e60" : "#856397");
    }
    r(-6, -31, 13, 2, I);
    r(-4, -38, 9, 7, I);
    r(-3, -37, 7, 5, L);
    r(-2, -37, 3, 5, C);
    r(2, -37, 1, 5, O);
    for (let i = 0; i < 6; i++) r(-i, -43 + i, i * 2 + 1, 1, N);
    r(0, -46, 1, 4, I);
    dot(0, -46, f(t * 2) % 3 ? R : C);
    r(-1, -22, 2, 3, N);
    r(-1, -10, 2, 3, N);
    for (let i = 0; i < 39; i++) {
      let j = f(i / 8);
      r(-5 - i, -35 - j, 1, j * 2 + 1, "#fff6b92b");
    }
  });
}
function house(x, b, n, k, i) {
  let wall = ["#49326d", "#382b62", "#634174", "#292554"][i % 4];
  r(x, b - k, n, k, wall);
  r(x + n - 5, b - k, 5, k, N);
  r(x + 3, b - k - 7, 3, 8, N);
  for (let a = 0; a < 8; a++) {
    r(x - 2 + a, b - k - a, n + 4 - 2 * a, 1, N);
    r(x - 2 + a, b - k - a, 2, 1, "#b75b87");
  }
  for (let j = 4; j < k - 3; j += 8)
    for (let a = 3; a < n - 4; a += 6) {
      r(x + a - 1, b - k + j - 1, 4, 6, N);
      r(x + a, b - k + j, 2, 4, rnd(4) ? [G, L, R][rnd(3)] : P);
      r(x + a, b - k + j + 2, 2, 1, wall);
    }
  r(x, b - 2, n, 2, N);
}
function landscape() {
  sky();
  seed = 982;
  let m = f(w * (mobile ? 0.69 : 0.8)),
    deep = scene === 1 || scene === 4,
    plant = scene === 2 || scene === 5;
  ramp(0, sea, w, y - sea, ["#985698", "#514599", "#313878", "#252457"]);
  for (let i = 0; i < 9; i++)
    crag(
      sea,
      wrap(i * 59 - shift * 0.22, w + 80) - 40,
      50,
      5 + rnd(12),
      "#755090",
    );
  if (deep) {
    for (let i = 0; i < 8; i++) {
      let a = wrap(i * 88 - shift * 0.4, w + 96) - 46;
      crag(y, a, 77, 42 + rnd(28), i % 2 ? P : "#463169");
      r(a, sea - 26, 2, 34, N);
      r(a, sea - 26, 1, 34, "#a86f9c");
      for (let j = 0; j < 3; j++) {
        let q = t * 0.45 + j * 2.094;
        line(
          a,
          sea - 26,
          a + round(12 * sin(q)),
          sea - 26 + round(12 * Math.cos(q)),
          N,
        );
      }
    }
    for (let i = 0; i < 500; i++)
      r(rnd(w), y - rnd(26), rnd(4) + 1, 1, [N, "#aa568e", "#664185"][rnd(3)]);
    for (let j = 0; j < 5; j++) {
      let a = wrap(50 + j * 93 - shift * 0.53, w + 58) - 16;
      for (let i = 0; i < 16; i++) {
        let k = f(i / 3);
        r(a - k, sea - 16 + i, 2 * k + 1, 1, N);
        r(a - k, sea - 16 + i, 1, 1, "#b97098");
      }
      r(a - 1, sea, 3, 6, I);
    }
    for (let i = 0; i < w; i++) {
      let u = sea + 8 + f(5 * sin((i + shift) / 28));
      r(i, u, 1, 18, "#352560");
      if (i % 3 === 0) r(i, u + rnd(7), 2, 1, "#a94e8a");
    }
  } else {
    for (let i = 0; i < 390; i++) {
      let b = rnd(y - sea),
        a = rnd(w);
      r(
        wrap(a + f(sin(t * 2 + i) * 3), w),
        sea + b,
        1 + rnd(10),
        1,
        [B, "#a770b0", "#6657b1", P][rnd(4)],
      );
    }
    for (let i = 0; i < 86; i++)
      r(
        m + rnd(28) - 14 + f(sin(t * 3 + i) * 3),
        sea + rnd(y - sea),
        rnd(9) + 1,
        1,
        [L, R, "#f394ae"][rnd(3)],
      );
    if (plant) {
      for (let a of [w * 0.16, w * 0.42, w * 0.74]) {
        a = f(a - shift * 0.38);
        for (let i = 0; i < 45; i++) {
          let j = 9 + round(((i - 12) / 10) ** 2);
          r(a - j, sea - 44 + i, j * 2, 1, P);
          r(a - j, sea - 44 + i, 5, 1, "#b86893");
          r(a + j - 8, sea - 44 + i, 8, 1, N);
        }
        for (let i = 0; i < 6; i++)
          disc(
            a + f(i * 2 + sin(t + i) * 2),
            sea - 50 - i * 4,
            6 + i,
            "#ac80af",
          );
      }
      for (let j = 0; j < 3; j++) {
        let x = f(w * (0.12 + j * 0.39) - shift * 0.6);
        for (let i = 0; i < 42; i++) {
          let k = 2 + f(i / 9);
          dot(x - k, sea - 42 + i, I);
          dot(x + k, sea - 42 + i, I);
          dot(x + round(sin(i * 0.46) * k), sea - 42 + i, I);
        }
        for (let i = 0; i < 3; i++) {
          r(x - 10, sea - 38 + i * 6, 21, 1, N);
          for (let a = 0; a < w * 0.39; a++)
            dot(
              x + a,
              sea - 38 + i * 6 + f(8 * sin((a * Math.PI) / (w * 0.39))),
              N,
            );
        }
        dot(x, sea - 43, R);
      }
      for (let i = 0; i < w; i += 18) {
        r(i, sea - 11, 18, 13, N);
        r(i + 2, sea - 8, 13, 2, G);
        r(i + 5, sea - 20, 2, 10, N);
        dot(i + 5, sea - 20, C);
      }
    } else {
      let tx = round(w * (mobile ? 0.77 : 0.85) - shift * 0.32);
      crag(sea + 3, tx + 8, 53, 19, N);
      tower(tx, sea - 14);
      house(tx + 8, sea - 10, 17, 9, 1);
      for (let i = 0; i < 32; i++)
        r(tx + rnd(62) - 22, sea - rnd(6), rnd(6) + 2, 1, P);
      for (let i = 0; i < w * 0.44; i += 15)
        house(i - f(shift * 0.52), sea + 5, 17 + rnd(7), 10 + rnd(20), rnd(4));
      for (let j = 0; j < 3; j++) {
        let a = round(w * 0.5 + j * 29 + sin(t * 0.8 + j) * 2 - shift * 0.6),
          b = sea + 6 + (j % 2) * 5;
        r(a - 6, b, 12, 2, N);
        r(a, b - 13, 1, 13, N);
        line(a, b - 12, a + 5, b - 2, P);
        r(a - 3, b - 3, 5, 3, N);
        dot(a - 2, b - 2, L);
      }
    }
  }
  r(0, y - 3, w, 5, P);
  r(0, y - 3, w, 1, "#a671a6");
  for (let i = 0; i < w + 19; i += 19) {
    let a = i - f(wrap(shift, 19));
    r(a, y - 14, 2, 12, I);
    r(a, y - 14, 1, 9, "#715490");
  }
  r(0, y - 13, w, 2, N);
  r(0, y - 14, w, 1, "#db8199");
  r(0, y - 8, w, 1, N);
}
function road() {
  seed = 12;
  ramp(0, y, w, canvas.height - y, ["#493d78", "#272554", "#141635", I]);
  r(0, y + 2, w, 1, I);
  r(0, y + 3, w, 1, "#876092");
  for (let i = 0; i < 500; i++) {
    let a = wrap(rnd(w) - shift, w),
      b = rnd(canvas.height - y);
    r(a, y + b, 1 + rnd(12), 1, [N, "#594080", "#393269", I][rnd(4)]);
  }
  for (let a = -f(wrap(shift, 58)); a < w; a += 58)
    r(a, y + 17, 26, 2, "#bb7992");
  for (let a of [w * 0.08, w * 0.31, w * 0.56, w * 0.79])
    for (let j = 0; j < 26; j++)
      r(
        a + rnd(28) - 16,
        y + 5 + rnd(canvas.height - y),
        1 + rnd(10),
        1,
        [T, "#50709c", "#99527b", "#e58073"][rnd(4)],
      );
}
function weeds() {
  seed = 8;
  for (let i = 0; i < w; i++) {
    let b = h - 1 - f((1 - sin((i / w) * Math.PI)) ** 4 * 17) - rnd(4);
    r(i, b, 1, h - b, I);
    if (!rnd(3)) {
      let a = i + rnd(11) - 5;
      line(i, b, a, b - 6, I);
      line(i, b - 1, a + 2, b - 4, N);
      if (rnd(3) === 1) {
        r(a - 1, b - 7, 3, 2, rnd(2) ? R : "#9084df");
        dot(a, b - 8, L);
      }
    }
  }
}
function lamp(x, b) {
  local(x, b, 1, () => {
    r(-2, -56, 4, 57, I);
    r(-1, -53, 1, 50, "#906391");
    r(-4, -8, 8, 9, I);
    r(-3, -14, 6, 10, I);
    r(-1, -60, 9, 3, I);
    r(5, -58, 3, 5, I);
    for (let i = 0; i < 5; i++) r(5 - i, -55 + i, 3 + 2 * i, 1, I);
    r(0, -50, 13, 2, G);
    r(2, -49, 9, 2, C);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 8; j++)
        if ((i + j) % 2 === 0) dot(j + 3, -46 + i, "#ffda833d");
    for (let i = 0; i < 47; i++)
      r(2 - f(i * 0.5), -47 + i, 9 + f(i * 0.5) * 2, 1, "#ffb85215");
  });
}
function pole(x, b) {
  r(x - 1, b - 47, 3, 47, I);
  r(x, b - 35, 1, 35, C);
  for (let j = 0; j < 5; j++) r(x, b - 31 + j * 7, 1, 4, O);
  r(x - 4, b - 3, 9, 4, I);
  box(x - 9, b - 55, 19, 21, I);
  box(x - 8, b - 54, 17, 19, O);
  box(x - 7, b - 53, 15, 16, C);
  box(x - 5, b - 51, 11, 11, D);
  r(x - 4, b - 49, 9, 5, M);
  r(x - 4, b - 43, 2, 1, C);
  r(x + 3, b - 43, 2, 1, C);
  r(x - 4, b - 40, 2, 2, I);
  r(x + 2, b - 40, 2, 2, I);
  r(x - 6, b - 31, 12, 14, I);
  r(x - 5, b - 30, 10, 12, L);
  for (let j = 0; j < 4; j++) r(x - 4, b - 28 + j * 2, 7, 1, P);
}
function wheel(x, b) {
  for (let [n, c] of [
    [10, I],
    [8, "#282344"],
    [6, D],
    [5, "#86a9bb"],
    [4, T],
    [2, M],
  ])
    disc(x, b, n, c);
  r(x - 3, b - 5, 6, 1, C);
  for (let j = 0; j < 5; j++)
    dot(
      x + round(3 * sin(j * 1.257 + shift * 0.11)),
      b + round(3 * Math.cos(j * 1.257 + shift * 0.11)),
      I,
    );
}
function windowPane(x, b, n, k) {
  r(x, b, n, k, I);
  r(x + 1, b + 1, n - 2, k - 2, D);
  ramp(x + 2, b + 2, n - 4, k - 4, [G, L, "#ffefad", G]);
  r(x + 2, b + 3, n - 4, 1, C);
  r(x + 1, b + 6, n - 2, 1, "#894053");
  for (let i = 0; i < 3; i++)
    line(x + n - 5 - i, b + 2, x + 3 - i, b + k - 4, "#fff3bd60");
  for (let a = 3; a < n - 4; a += 10) {
    box(x + a, b + k - 9, 5, 9, "#8f4257", 1);
    r(x + a, b + k - 8, 2, 7, "#552f56");
    r(x + a + 3, b + k - 4, 4, 4, "#532450");
  }
  r(x + 1, b + k - 2, n - 2, 1, I);
}
function bus(x, b, label) {
  local(x, b, 1, () => {
    box(0, -9, 201, 10, I);
    box(2, -63, 191, 55, I, 4);
    r(1, -53, 197, 42, I);
    box(4, -65, 182, 9, I);
    r(18, -67, 38, 3, I);
    r(20, -67, 34, 1, "#aea4ca");
    r(106, -67, 31, 2, I);
    box(3, -62, 190, 48, "#ffe4ab");
    r(6, -64, 179, 3, "#ffb16a");
    r(9, -64, 174, 1, C);
    r(4, -60, 187, 3, "#ec8255");
    r(3, -57, 190, 2, C);
    r(2, -32, 195, 21, "#20b8ab");
    r(3, -31, 193, 3, M);
    r(3, -17, 193, 5, T);
    r(3, -13, 193, 2, D);
    r(2, -34, 194, 3, O);
    r(3, -34, 191, 1, C);
    r(3, -30, 194, 1, L);
    for (let a = 0; a < 5; a++) {
      windowPane(7 + a * 24, -54, 22, 19);
      r(7 + a * 24, -35, 22, 1, "#bf6451");
    }
    box(127, -63, 60, 14, I);
    r(129, -62, 55, 1, T);
    if (label) txt(label, 157, -60, hover === "go" ? C : A, 1, true);
    for (let a = 0; a < 2; a++) {
      let j = 129 + a * 13;
      r(j, -48, 13, 39, I);
      r(j + 1, -47, 11, 36, T);
      r(j + 2, -46, 9, 33, D);
      ramp(j + 3, -45, 7, 28, [L, G, "#b55957"]);
      r(j + 3, -32, 7, 1, I);
      r(j + 3, -22, 7, 1, I);
      r(j + 2, -13, 9, 1, A);
    }
    r(156, -48, 38, 19, I);
    ramp(158, -46, 33, 15, [G, L, "#eb9469"]);
    r(181, -47, 2, 17, I);
    r(192, -45, 2, 13, T);
    r(164, -37, 9, 8, D);
    box(166, -43, 9, 9, "#693444");
    r(168, -41, 8, 6, "#ffa467");
    r(173, -40, 1, 2, I);
    r(165, -44, 10, 3, N);
    r(169, -42, 9, 1, I);
    r(168, -36, 6, 1, I);
    line(172, -34, 179, -32, D);
    line(177, -34, 181, -30, I);
    r(194, -45, 7, 2, I);
    r(198, -44, 4, 8, I);
    r(199, -43, 1, 5, M);
    for (let a of [7, 28, 61, 95, 123, 156, 187]) {
      r(a, -27, 1, 12, T);
      dot(a + 1, -27, C);
      dot(a + 1, -16, M);
    }
    for (let j = 0; j < 4; j++) r(10, -26 + j * 2, 13, 1, D);
    for (let j = 0; j < 4; j++) r(70 + j * 4, -26, 2, 7, M);
    for (let a of [9, 33, 57, 81, 105]) {
      r(a, -53, 18, 1, "#fed4a0");
      r(a, -52, 1, 14, "#f59a57");
      r(a + 1, -52, 1, 11, "#ffe290");
    }
    for (let a of [15, 88]) {
      r(a, -42, 5, 5, "#c45d37");
      r(a - 1, -42, 7, 1, O);
      r(a + 2, -47, 1, 6, T);
      box(a - 1, -46, 3, 3, "#51ae79", 1);
      box(a + 3, -48, 3, 4, T, 1);
    }
    for (let a = 0; a < 3; a++) {
      let id = seats[a];
      if (id >= 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(33 + a * 24, -51, 18, 14);
        ctx.clip();
        passenger(id, 43 + a * 24, -22, 1, true);
        ctx.restore();
      }
    }
    r(87, -25, 13, 1, M);
    r(89, -23, 8, 1, M);
    r(1, -15, 4, 4, R);
    r(2, -24, 3, 6, O);
    r(2, -23, 2, 2, C);
    r(188, -29, 8, 14, M);
    r(189, -27, 7, 8, D);
    r(190, -26, 6, 5, L);
    r(192, -26, 5, 4, C);
    r(185, -15, 15, 4, I);
    r(185, -15, 14, 2, "#b9c4ca");
    for (let a of [39, 172]) {
      disc(a, -10, 12, I);
      wheel(a, -10);
    }
    for (let j = 0; j < 22; j++)
      r(198 + j, -26 + f(j * 0.34), 1, 5 + f(j * 0.6), "#ffec8c32");
  });
}
function passenger(id, x, b, s = 1, pose = false) {
  local(x, b, s, () => {
    let frame = f(t * 3 + id) % 4,
      bob = pose ? 0 : frame === 1 ? 1 : 0;
    if (!pose) {
      for (let a of [-4, 3]) {
        r(a, -13, 2, 13, I);
        r(a, -11, 1, 10, id ? P : G);
        r(a - 3, -1, 5, 2, I);
      }
    }
    local(0, bob, 1, () => {
      if (id === 0) {
        box(-7, -22, 15, 13, I);
        box(-6, -21, 13, 11, "#8dadd1");
        r(-6, -20, 8, 10, C);
        r(-5, -24, 5, 7, I);
        r(-4, -25, 3, 8, C);
        box(-8, -31, 12, 8, I);
        box(-7, -30, 10, 6, C);
        r(-5, -31, 8, 2, N);
        r(1, -30, 6, 1, N);
        r(4, -29, 5, 1, I);
        r(-16, -27 + (frame === 3 ? 1 : 0), 10, 2, I);
        r(-13, -28, 6, 2, G);
        r(-8, -26, 4, 1, O);
        r(-4, -28, 1, f(t * 2) % 9 ? 2 : 1, I);
        r(-6, -21, 8, 2, O);
        r(-5, -19, 2, 6, O);
        r(-7, -18, 2, 3, R);
        box(0, -19, 7, 8, "#5273a2");
        r(2, -18, 2, 5, "#9db6ca");
        r(7, -13, 3, 3, I);
        r(3, -12, 5, 3, I);
        r(1, -10, 10, 8, I);
        r(2, -9, 8, 6, "#a04d38");
        r(2, -9, 8, 2, G);
        dot(6, -7, C);
      } else if (id === 1) {
        box(-6, -22, 13, 11, I);
        r(-5, -21, 11, 8, "#b65939");
        r(-3, -19, 7, 7, "#ffac6d");
        r(-3, -17, 1, frame === 2 ? 1 : 2, I);
        box(-7, -24, 14, 6, T);
        r(-8, -20, 14, 2, M);
        r(0, -26, 3, 3, A);
        r(-6, -12, 12, 6, T);
        box(0, -16, 10, 12, I);
        box(1, -15, 8, 10, A);
        r(3, -13, 4, 6, O);
        r(4, -13, 2, 6, I);
        r(6, -22, 3, 12, L);
        for (let j = 0; j < 5; j++) r(2 + j, -25 + j, 11 - j * 2, 1, A);
        r(2, -25, 11, 1, C);
        r(-4, -14, 8, 1, L);
      } else {
        for (let j = 0; j < 17; j++) {
          let a = f(j * 0.43);
          r(-3 - a, -20 + j, 7 + a * 2, 1, I);
          r(-2 - a, -20 + j, 5 + a * 2, 1, C);
          r(2, -20 + j, a, 1, "#efaab0");
        }
        box(-7, -30, 14, 13, I);
        box(-6, -29, 12, 10, "#643351");
        r(-6, -25, 8, 7, "#b46247");
        r(-5, -24, 5, 4, "#dd8256");
        r(-4, -24, 1, 2, I);
        for (let j = 0; j < 14; j++)
          r(
            5 + f(j / 3) + f(sin(frame + j * 0.2) * j * 0.13),
            -28 + j,
            3,
            1,
            "#ead7f2",
          );
        for (let j = 0; j < 4; j++) disc(-6 + j * 4, -28, 2, j % 2 ? C : R);
        r(-10, -14, 6, 5, T);
        disc(-9, -15, 3, R);
        disc(-5, -14, 2, O);
        dot(-9, -16, C);
      }
    });
  });
}
function hand(x, b) {
  local(x, b + round(sin(t * 4) * 1.5), 1, () => {
    let a = [
      "....##.....",
      "...#ww#....",
      "...#ww#....",
      "...#ww####.",
      "...#ww#ww##",
      "##.#wwwwww#",
      "#w##wwwwww#",
      "#wwwwwwwww#",
      ".#wwwwwwww#",
      "..#wwwwww#.",
      "...#ppppp#.",
      "...#######.",
    ];
    a.forEach((row, j) =>
      [...row].forEach((v, i) => {
        if (v !== ".") dot(i - 5, j, v === "#" ? I : v === "w" ? C : "#bb9bc0");
      }),
    );
  });
}
let targets = [],
  start = performance.now(),
  lock = false;
function hit(id, name, x, b, a, d, fn) {
  targets.push({ id, name, x: round(x), b: round(b), a, d, fn });
}
function audioIcon() {
  let x = w - 24,
    b = stage === "home" || stage === "pickup" ? 13 : 7;
  local(x, b, 1, () => {
    r(-3, 2, 4, 5, C);
    for (let i = 0; i < 5; i++) r(i, 2 - i, 1, 5 + i * 2, C);
    if (sound) {
      r(7, 2, 1, 5, L);
      r(10, 1, 1, 7, L);
    } else {
      line(7, 2, 11, 6, C);
      line(11, 2, 7, 6, C);
    }
  });
  hit("sound", sound ? "Mute" : "Turn on chip sound", w - 35, 4, 31, 25, () => {
    sound = !sound;
    tone(440);
  });
}
function outside(words = true) {
  landscape();
  road();
  let x = mobile ? w - 269 : f(w * 0.108),
    b = y + 5;
  let roll = calm.matches
    ? 0
    : round(52 * Math.pow(Math.max(0, 1 - t / 1.13), 3));
  lamp(mobile ? 15 : x - 10, y);
  pole(x + 253, b - 1);
  shift = -roll;
  bus(x - roll, b, words ? "Start" : "");
  shift = 0;
  passenger(0, x + 230, b + 2);
  if (words) {
    activeText = "Last bus of the night";
    title();
    hand(x + 159 - roll, b - 48);
    hit("go", "Start route", x + 125 - roll, b - 66, 67, 55, () =>
      change("talk"),
    );
    hit("heron", "Meet the heron", x + 212, b - 35, 34, 40, () =>
      change("talk"),
    );
    hit(
      "moon",
      "Wish on the moon",
      f(w * (mobile ? 0.735 : 0.85)) - 16,
      f(sea * (mobile ? 0.53 : 0.305)) - 17,
      33,
      34,
      () => {
        egg = t + 2;
        tune([784, 988, 1175, 1568]);
      },
    );
  }
  weeds();
}
// Real buttons share the same geometry as the sprites on each frame.
function sync() {
  let old = [...actions.children];
  targets.forEach(({ id, name, x, b, a, d, fn }, i) => {
    let el = old.find((o) => o.id === id);
    if (!el) {
      el = document.createElement("button");
      el.id = id;
      actions.append(el);
      el.onpointerenter = () => (hover = id);
      el.onpointerleave = () => (hover = "");
      el.onfocus = () => (focus = id);
      el.onblur = () => (focus = "");
    }
    if (el.getAttribute("aria-label") !== name)
      el.setAttribute("aria-label", name);
    if (/^fare/.test(id)) el.setAttribute("aria-pressed", id === "fare" + dial);
    let css =
      "left:" +
      x * z +
      "px;top:" +
      b * z +
      "px;width:" +
      a * z +
      "px;height:" +
      d * z +
      "px";
    if (el.geom !== css) {
      el.style.cssText = css;
      el.geom = css;
    }
    el.onclick = () => {
      if (!lock) fn();
    };
    if (keys && focus === id) {
      let fx = x,
        fy = b,
        fw = a,
        fh = d;
      if (id === "cord") {
        fx = f(w * 0.29) - 10;
        fy = 23;
        fw = 24;
        fh = 22;
      }
      if (id === "go") {
        fy += 2;
        fw = 61;
        fh = 15;
      }
      if (id === "stamp" || id === "moon") {
        let n = f(fw / 2);
        for (let j = 0; j < 32; j++) {
          let u = round(fx + n + n * sin((j * Math.PI) / 16)),
            v = round(fy + n + n * Math.cos((j * Math.PI) / 16));
          dot(u, v, I);
          dot(u, v - 1, C);
        }
      } else {
        for (let j = 2; j < fw - 1; j += 2) {
          dot(fx + j, fy, I);
          dot(fx + j, fy + 1, C);
          dot(fx + j, fy + fh - 2, I);
          dot(fx + j, fy + fh - 1, C);
        }
        for (let j = 2; j < fh - 1; j += 2) {
          dot(fx, fy + j, I);
          dot(fx + 1, fy + j, C);
          dot(fx + fw - 1, fy + j, I);
          dot(fx + fw - 2, fy + j, C);
        }
      }
    }
  });
  old.forEach((o) => {
    if (!targets.some((v) => v.id === o.id)) o.remove();
  });
  if (actions.lastChild?.id !== "sound" && $("#sound"))
    actions.append($("#sound"));
}
function resize() {
  logo = null;
  lock = false;
  z = Math.max(
    1,
    f(
      Math.min(
        innerWidth / 184,
        innerHeight / 207,
        Math.max(innerWidth / 340, innerHeight / 305),
      ),
    ),
  );
  if (innerWidth < 600 && innerHeight > innerWidth)
    z = Math.max(2, f(innerWidth / 180));
  w = canvas.width = Math.ceil(innerWidth / z);
  canvas.height = Math.ceil(innerHeight / z);
  h = canvas.height - (stage === "home" ? 0 : Math.ceil(74 / z));
  mobile = w < h * 1.1;
  y = f(h * (mobile ? 0.823 : 0.79));
  sea = y - (mobile ? 69 : 33);
  ctx.imageSmoothingEnabled = false;
  canvas.style.width = w * z + "px";
  canvas.style.height = canvas.height * z + "px";
  paint();
}
window.onresize = resize;
window.onkeydown = (e) => {
  keys = true;
};
window.onpointerdown = () => (keys = false);
const people = [
  {
    name: "Mr Reed",
    stop: "The quay",
    place: "Salt steps",
    fare: "Quay",
    intro: [
      "Evening. Mind the bill.",
      "The one on my face. The other one's in my case.",
      "One to the quay. I count the fish at the night auction.",
    ],
    clue: "It's the door with the fish over it.",
    bye: "Forty sardines. Thirty-nine. Sorry.",
    right: 1,
  },
  {
    name: "Kit",
    stop: "High moor",
    place: "Heather row",
    fare: "Moor",
    intro: [
      "Can the tuba ride free?",
      "Mum says it counts as hand luggage if I don't breathe in.",
      "High moor, please. I've got the dawn solo.",
    ],
    clue: "Look for the yellow door under a star.",
    bye: "I'll start softly. Well, I'll try.",
    right: 0,
  },
  {
    name: "Nell",
    stop: "The works",
    place: "Kilowatt lane",
    fare: "Works",
    intro: [
      "I got married at half past ten.",
      "We flipped a coin for who'd tell my dad. I'm on the bus, aren't I?",
      "The works, please. Dad's on nights.",
    ],
    clue: "Dad grows roses by the green door.",
    bye: "There's Dad. He wore his good boots.",
    right: 2,
  },
];
let seats = [-1, -1, -1],
  dial = 0,
  msg = "",
  ac,
  activeText = "";
function tone(freq, len = 0.1, delay = 0) {
  if (!sound) return;
  ac ??= new AudioContext();
  ac.resume();
  let o = ac.createOscillator(),
    g = ac.createGain(),
    at = ac.currentTime + delay;
  o.type = "square";
  o.frequency.value = freq;
  o.connect(g);
  g.connect(ac.destination);
  g.gain.setValueAtTime(0.035, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.start(at);
  o.stop(at + len);
}
function tune(notes) {
  notes.forEach((a, i) => tone(a, 0.19, i * 0.125));
}
function lines(str, max, k) {
  let rows = [""];
  for (let a of str.split(" ")) {
    let s = rows.at(-1);
    if (width((s ? s + " " : "") + a, k) > max && s) rows.push(a);
    else rows[rows.length - 1] = (s ? s + " " : "") + a;
  }
  return rows;
}
function bubble(str, x, b, n, tail, next, k = 1) {
  let rows = lines(str, n - 20, k),
    d = rows.length * 10 * k + 15;
  if (tail === null) {
    box(x, b + 2, n, d, I, 2);
    box(x + 2, b + 4, n - 4, d - 4, D, 1);
    rows.forEach((a, i) =>
      txt(a, x + f(n / 2), b + 10 + i * 10 * k, L, k, true),
    );
    activeText = str;
    return;
  }
  box(x, b + 2, n, d, I, 4);
  box(x + 2, b + 2, n - 4, d - 2, C, 3);
  if (typeof tail === "object") {
    for (let i = 0; i < 12; i++) {
      const half = 7 - f(i * 0.6);
      r(tail.face - half, b + d - 2 + i, half * 2 + 1, 1, I);
      if (half > 1) r(tail.face - half + 2, b + d - 2 + i, half * 2 - 3, 1, C);
    }
  } else
    for (let i = 0; i < 9; i++) {
      r(tail + i, b + d - 2 + i, 12 - i, 1, I);
      if (i < 7) r(tail + 2 + i, b + d - 3 + i, 8 - i, 1, C);
    }
  rows.forEach((a, i) => txt(a, x + 9, b + 8 + i * 10 * k, I, k));
  activeText = str;
  if (next) {
    star(x + n - 8, b + d - 7, hover === "next" ? R : O);
    hit("next", str + " Continue", x, b, n, d + 5, next);
  }
}
function seat(x, b, occupant, choose, i) {
  local(x, b, 1, () => {
    for (let j of [-16, 12]) {
      r(j, -18, 4, 19, I);
      r(j + 1, -10, 1, 9, B);
    }
    box(-21, -54, 43, 46, I, 3);
    box(-19, -52, 39, 43, "#91385b");
    box(-18, -51, 37, 34, "#cc5261");
    r(-16, -51, 33, 2, "#ff9773");
    for (let j = -14; j < 18; j += 7)
      for (let a = -46; a < -18; a += 8) {
        r(j, a, 3, 1, "#f28b6c");
        r(j + 1, a + 1, 3, 1, "#903657");
      }
    box(-21, -17, 43, 10, I);
    box(-19, -16, 39, 7, "#ac3553");
    r(-18, -16, 37, 3, "#f47766");
    if (occupant >= 0) {
      passenger(occupant, 2, -3, 2, true);
      r(-7, -17, 5, 14, I);
      r(4, -17, 5, 14, I);
    }
    for (let a of [-22, 17]) {
      r(a, -28, 6, 23, I);
      r(a + 1, -27, 4, 20, D);
      r(a + 1, -27, 3, 13, B);
      r(a + 1, -27, 3, 2, M);
    }
    if (choose) {
      let a = f(sin(t * 5 + i) * 2);
      star(0, -32 + a, hover === "seat" + i ? C : L);
    }
  });
  if (choose)
    hit("seat" + i, "Sit in seat " + (i + 1), x - 22, b - 56, 45, 57, () => {
      seats[i] = who;
      tune([330, 494]);
      change("bell");
    });
}

function machine(x, b, scale, words) {

  local(x, b, scale, () => {
    box(0, 0, 70, 79, I, 4);
    box(2, 2, 66, 74, T);
    box(3, 2, 63, 69, M);
    r(5, 5, 59, 63, "#299d99");
    r(6, 5, 58, 1, C);
    for (let a of [6, 62])
      for (let j of [7, 64]) {
        box(a, j, 3, 3, D, 1);
        dot(a + 1, j + 1, C);
      }
    r(14, 8, 42, 4, I);
    r(17, -13, 36, 23, C);
    r(17, -10, 36, 2, R);
    for (let a = 19; a < 53; a += 4) r(a, -14, 2, 2, C);
    // Three enamel fare keys on the face of the punch.
    box(5, 14, 39, 49, D, 2);
    people.forEach(({fare}, i) => {
      const down = i === dial, top = 16 + 15 * i;
      box(7, top, 35, 14, I, 1);
      box(8, top + (down ? 2 : 0), 33, 12, down ? L : hover === "fare" + i ? C : M, 1);
      if (words) txt(fare, 24, top + (down ? 4 : 2), I, 1, true);
    });
    if (words) txt("1", 34, -6, I);
    for (let j = 0; j < 4; j++) {
      r(48, 19 + j * 5, 13, 3, D);
      r(48, 19 + j * 5, 13, 1, I);
    }
    disc(54, 56, 10, D);
    disc(54, 56, 8, O);
    disc(54, 54, 7, G);
    r(50, 50, 8, 2, L);
    star(54, 55, C);
    r(70, 32, 4, 24, D);
    r(71, 33, 1, 20, C);
    box(67, 26, 10, 11, I);
    box(68, 27, 8, 8, O);
    r(69, 28, 6, 2, L);
  });
}
function booth() {
  let size = Math.max(1, Math.min(f((h - 110) / 94), f((w - 15) / 80)));
  if (!mobile && h >= 207) size = Math.min(2, f((h - 16) / 94));
  return {
    size,
    x: f(w * (mobile ? 0.5 : 0.66)) - 35 * size,
    b: mobile ? f(h * 0.49) - 23 * size : f(h * 0.53) - 30 * size,
  };
}
function fare(words) {
  let { x, b, size: s } = booth();
  ramp(0, 0, w, h, [D, T, "#249591", D]);
  for (let i = 0; i < w; i += 29) {
    r(i, 0, 2, h, D);
    r(i + 2, 0, 1, h, M);
  }
  let edge = b + 57 * s;
  r(0, edge, w, canvas.height - edge, "#643441");
  for (let j = edge; j < canvas.height; j += 15) {
    r(0, j, w, 2, "#381e39");
    r(0, j + 2, w, 1, "#b1634d");
    for (let a = 0; a < w; a += 38) r(a + (j % 17), j + 7, 23, 1, "#884045");
  }
  let faceX = mobile ? 40 : f(x * 0.42);
  passenger(
    who,
    faceX + 10,
    mobile ? h - 3 : edge + 14,
    mobile && h < 400 ? 2 : 3,
  );
  machine(x, b, s, words);
  if (!words) return;
  let str =
    msg || people[who].stop + ". Pick the fare, then press the orange punch.";
  bubble(
    str,
    mobile ? 6 : 8,
    mobile ? 32 : 6,
    mobile ? w - 12 : x - 17,
    null,
    null,
  );
  people.forEach(({fare}, i) => {
    hit("fare" + i, "Select " + fare, x + 5*s, b + (15 + 15*i)*s, 38*s, 15*s, () => turn(i - dial));
  });
  hit(
    "stamp",
    "Punch " + people[dial].fare + " ticket",
    x + 43 * s,
    b + 44 * s,
    23 * s,
    26 * s,
    stamp,
  );
  hit(
    "lever",
    "Pull punch lever",
    x + 68 * s,
    b + 22 * s,
    12 * s,
    36 * s,
    stamp,
  );
  if (dial === who) hand(x + 55 * s, b + 61 * s);
}
function turn(n) {
  tone(294);
  dial = (dial + n + 3) % 3;
  msg = "";
}
function stamp() {
  if (dial !== who) {
    tone(131);
    msg =
      "That says " +
      people[dial].fare +
      ". Pick the fare for " +
      people[who].stop.toLowerCase() +
      ".";
    return;
  }
  tune([440, 660, 880]);
  change("seat");
}
function cabin(words) {
  let floor = f(h * 0.84),
    win = mobile ? f(h * 0.52) : f(h * 0.57),
    oldSea = sea,
    oldY = y;
  sea = win - 14;
  y = win + 20;
  landscape();
  sea = oldSea;
  y = oldY;
  r(0, win, w, h - win, T);
  r(0, win, w, 7, I);
  r(0, win + 2, w, 3, M);
  r(0, win + 7, w, 3, D);
  for (let i = 0; i < w; i += 17) {
    r(i, win + 11, 1, h, D);
    r(i + 1, win + 11, 1, h, "#2c8e95");
  }
  r(0, floor, w, canvas.height - floor, "#432942");
  for (let a = floor; a < canvas.height; a += 8) {
    r(0, a, w, 1, I);
    r(0, a + 1, w, 1, "#965059");
  }
  for (let x = 0; x < w; x += mobile ? 91 : 111) {
    r(x, 0, 8, win, I);
    r(x + 2, 0, 4, win, T);
    r(x + 2, 0, 1, win, M);
    for (let a of [16, 22, 25])
      line(x + a, win - 6, x + a + 34, win - 53, "#fff1e41c");
  }
  r(0, 0, w, 20, D);
  r(0, 1, w, 3, T);
  r(0, 17, w, 2, I);
  for (let x = 11; x < w - 50; x += 96) {
    if (x + 74 > w - 34) break;
    box(x, 5, 74, 10, I);
    r(x + 3, 6, 68, 6, G);
    r(x + 5, 7, 64, 4, C);
  }
  let bell = f(w * 0.29),
    pull = stage === "bell" && hover === "cord" ? 5 : 0;
  for (let a = 0; a < w; a++) {
    let j = 22 + f(4 * sin((a / w) * Math.PI)) + pull;
    r(a, j, 1, 3, I);
    dot(a, j + 1, A);
  }
  r(bell, 24 + pull, 3, 13, I);
  box(bell - 6, 33 + pull, 16, 9, I);
  r(bell - 4, 35 + pull, 12, 5, O);
  r(bell - 4, 35 + pull, 12, 2, L);
  let gap = mobile ? f(w * 0.3) : f(w * 0.146),
    off = mobile ? f(w / 2) - gap : f(w * 0.097),
    sb = mobile ? floor - 55 : floor;
  if (mobile) {
    r(0, sb, w, floor - sb, D);
    r(0, sb, w, 4, I);
    r(0, sb + 2, w, 2, G);
    for (let a = sb + 6; a < floor; a += 6) r(0, a, w, 2, T);
  }
  for (let i = 0; i < 3; i++) {
    let a = off + i * gap;
    r(a - 22, sb - 4, 44, 6, I);
  }

  for (let i = 0; i < 3; i++)
    seat(
      off + i * gap,
      sb,
      seats[i],
      words && stage === "seat" && seats[i] === -1,
      i,
    );
  let mx = w - 76,
    mb = h - 79;
  if (!mobile) {
    r(mx - 9, 0, 5, h, I);
    r(mx - 8, 0, 3, h, G);
    r(mx - 8, 0, 1, h, C);
  }
  const standingX = mobile ? Math.min(52, f(w * 0.28)) : w - 120;
  const standingBase = mobile ? h - 4 : floor + 4;
  const standingScale =
    mobile && (h < 372 || seats.some((id) => id >= 0)) ? 2 : 3;
  if (["talk", "issue", "seat"].includes(stage))
    passenger(who, standingX, standingBase, standingScale);
  machine(mx, mb, 1, false);
  if (!words) return;
  let name = people[who],
    str =
      stage === "talk"
        ? name.intro[part]
        : stage === "issue"
          ? "Use the ticket machine."
          : stage === "seat"
            ? "Pick an empty seat for " + name.name + "."
            : stage === "bell"
              ? speaking >= 0
                ? chatter[speaking][gossip[speaking]]
                : "Chat with a rider or pull the cord."
              : name.clue + " Tap my window.";
  let next =
    speaking >= 0
      ? () => {
          gossip[speaking]++;
          if (speaking === 1) tune([196, 147, 98]);
          if (gossip[speaking] === 2) {
            gossip[speaking] = 0;
            speaking = -1;
          }
          tone(440);
          paint();
        }
      : stage === "talk"
        ? () => {
            tone(523);
            if (++part === 3) change("issue");
            else paint();
          }
        : null;
  const speaker = stage === "find" ? who : speaking;
  if (stage === "talk" || speaker >= 0) {
    const standing = stage === "talk";
    const face = standing ? standingX : off + gap * seats.indexOf(speaker);
    const bw = Math.min(w - 14, mobile ? 180 : 235, width(str) + 32);
    const bx = Math.max(7, Math.min(w - bw - 7, face - f(bw / 2)));
    const height = lines(str, bw - 20, 1).length * 10 + 15;
    const bubbleBottom = standing
      ? standingBase - [31, 26, 30][who] * standingScale - 14
      : sb - 85;
    bubble(str, bx, bubbleBottom - height, bw, { face }, next);
  } else {
    const bw = Math.min(w - 14, width(str) + 24);
    bubble(str, f((w - bw) / 2), mobile ? 62 : 54, bw, null);
  }
  if (stage === "talk")
    hit(
      "person",
      "Listen to " + name.name,
      mobile ? 10 : w - 151,
      mobile ? h - 107 : floor - 91,
      66,
      94,
      next,
    );
  if (stage === "issue") {
    hand(mx + 29, mb + 20);
    hit("machine", "Set the fare", mx, mb - 13, 76, 92, () => {
      dial = (who + (who === 1 ? 2 : 1)) % 3;
      change("fare");
    });
  }
  if (stage === "bell") {
    if (speaking < 0) hand(bell, 44 + pull);
    hit("cord", "Pull the bell cord", 0, 20, w - 39, 25, depart);
    seats.forEach((id, i) => {
      if (id < 0) return;
      let a = off + i * gap;
      if (speaking !== id) {
        let top = sb - 79 + round(sin(t * 3 + i));
        box(a - 10, top, 20, 11, I);
        box(a - 9, top + 1, 18, 9, hover === "chat" + i ? L : C);
        for (let j = -4; j < 6; j += 4) r(a + j - 1, top + 5, 2, 2, I);
        r(a - 2, top + 10, 4, 3, I);
      }
      hit(
        "chat" + i,
        "Talk to " + people[id].name,
        a - 22,
        sb - 81,
        45,
        81,
        () => {
          speaking = id;
          gossip[id] = 0;
          tone(330);
          paint();
        },
      );
    });
  }
  if (stage === "find") {
    let a = off + gap * seats.indexOf(who);
    hand(a + 18, sb - 81);
    hit(
      "window",
      "Look through the window",
      a - 26,
      win - 47,
      52,
      sb - win + 47,
      () => change("doors"),
    );
  }
}
function depart() {
  speaking = -1;
  tune([740, 988]);
  if (who < 2) {
    who++;
    part = 0;
    scene = who;
    change("pickup");
  } else {
    who = 0;
    scene = 3;
    change("find");
  }
}
function pickup(words) {
  landscape();
  road();
  let x = mobile ? w - 269 : f(w * 0.108),
    b = y + 5;
  lamp(x + 213, y);
  pole(x + 253, b - 1);
  bus(x, b, words ? "Board" : "");
  passenger(who, x + 230, b + 2);
  weeds();
  if (words) {
    let a = who === 1 ? "Windmill bend" : "East gate",
      k = width(a, 2) > w - 34 ? 1 : 2;
    txt(a, 9, 14, I, k);
    txt(a, 9, 12, C, k);
    hand(x + 156, b - 48);
    hit(
      "go",
      "Open doors for " + people[who].name,
      x + 125,
      b - 65,
      63,
      58,
      () => change("talk"),
    );
    hit("person", "Meet " + people[who].name, x + 212, b - 34, 35, 40, () =>
      change("talk"),
    );
  }
}
function doorway(x, b, i, words) {
  let k = mobile ? 1 : 2,
    id = who,
    cols = [
      ["#b84a5e", T, "#5d4284"],
      ["#eeaa41", "#ae3859", "#e6a849"],
      ["#237977", "#a84254", "#29876b"],
    ][id],
    correct = i === people[who].right;
  local(x, b, k, () => {
    let wall = [
      ["#b2636d", "#d59179", "#855279"],
      ["#835384", "#56417a", "#b16a79"],
      ["#844263", "#844263", "#844263"],
    ][id][i];
    let tall = id === 2 ? 65 : 55 + i * 3;
    r(-28, -tall, 57, tall, wall);
    r(-28, -tall, 4, tall, N);
    for (let j = 0; j < 74; j++)
      r(rnd(53) - 26, -rnd(tall), rnd(5) + 1, 1, "#38144835");
    if (id === 2) {
      r(-29, -tall, 59, 4, I);
      for (let a = -24; a < 26; a += 8) {
        r(a, -60, 6, 10, I);
        r(a + 1, -59, 4, 8, G);
        r(a + 1, -56, 4, 1, N);
      }
      r(-25, -61, 2, 60, D);
    } else {
      r(11, -tall - 13, 6, 18, N);
      for (let j = 0; j < 14; j++) {
        r(-31 + j, -tall + j - 4, 63 - j, 1, N);
        r(-31 + j, -tall + j - 4, 62 - j, 1, j % 3 ? P : N);
      }
      r(-29, -tall + 9, 58, 3, I);
      r(-29, -tall + 9, 58, 1, R);
    }
    r(-13, -35, 26, 35, I);
    r(-11, -33, 22, 32, cols[i]);
    r(-10, -32, 1, 30, "#ffd78596");
    r(-8, -29, 16, 12, I);
    r(-7, -28, 14, 10, L);
    r(-1, -28, 2, 10, N);
    r(-7, -24, 14, 1, N);
    r(-8, -14, 16, 11, "#220e483f");
    r(6, -17, 3, 3, I);
    r(6, -17, 2, 2, C);
    r(-15, -2, 31, 3, I);
    r(-14, -2, 29, 1, "#c994a4");
    for (let a of [-23, 15]) {
      r(a, -31, 9, 14, I);
      r(a + 1, -30, 7, 11, G);
      r(a + 1, -29, 7, 6, L);
      r(a + 4, -30, 1, 11, N);
      r(a, -26, 9, 1, N);
      r(a - 1, -18, 11, 2, N);
    }
    if (id === 1) {
      for (let j = 0; j < 12; j++) {
        let a = 11 - j;
        r(
          -29 + f(a * 0.7),
          -tall - 3 + j,
          57 - f(a * 1.4),
          2,
          ["#805064", "#af6263", "#d58669"][j % 3],
        );
      }
      for (let a = -26; a < 27; a += 3)
        r(a, -tall + 7, 2, rnd(4) + 2, "#753955");
      for (let a of [-21, 19]) {
        for (let j = 0; j < 13; j++) {
          let u = a + rnd(9) - 4,
            v = -rnd(10);
          r(u, v, 2, -v, T);
          r(u, v, 2, 2, j % 3 ? "#bb82cf" : C);
        }
      }
    }
    if (id === 2) {
      r(-23, -38, 7, 2, D);
      r(-23, -39, 7, 1, L);
      for (let j = 0; j < 3; j++) {
        r(15, -44 + j * 2, 9, 1, I);
        r(15, -43 + j * 2, 9, 1, P);
      }
    }
    if (id === 0) {
      r(10, -tall - 14, 8, 2, I);
      r(-29, -tall + 12, 56, 1, "#70375d");
      for (let j = -25; j < 25; j += 6) r(j, -tall + 3, 4, 1, "#775184");
    }
    if (id === 0 && correct) {
      box(-7, -43, 12, 6, D);
      r(-6, -42, 10, 3, M);
      dot(-4, -41, I);
      for (let j = 0; j < 4; j++) r(4 + j, -40 - j, 1, 1 + 2 * j, M);
    } else if (id === 1 && i !== 2) {
      star(0, -41, C, 4);
      star(0, -41, A, 2);
    } else {
      disc(0, -41, 3, N);
      disc(0, -41, 2, G);
    }
    if (id === 2 && i !== 0) {
      for (let j = 0; j < 21; j++) {
        let a = 13 + rnd(11),
          u = -rnd(17);
        disc(a, u, 2, T);
        if (!rnd(3)) {
          disc(a, u, 2, R);
          dot(a, u, C);
        }
      }
    }
    if (stage === "bye" && correct) {
      r(-11, -33, 22, 32, L);
      r(-11, -33, 5, 32, cols[i]);
      passenger(who, 2, 0, 1);
    }
    if (
      words &&
      stage === "doors" &&
      (hover === "door" + i || (focus === "door" + i && keys))
    ) {
      r(-13, -35, 26, 1, C);
      r(-13, -34, 1, 33, C);
      r(12, -34, 1, 33, C);
      hand(4, -12);
    }
  });
  if (words && stage === "doors") {
    let names = [
      ["Red door", "Fish sign", "Purple door"],
      [
        "Yellow door with star",
        "Red door with star",
        "Yellow door with round sign",
      ],
      ["Green door", "Red door with roses", "Green door with roses"],
    ];
    hit(
      "door" + i,
      names[id][i],
      x - 14 * k,
      b - 36 * k,
      28 * k,
      38 * k,
      () => {
        if (correct) {
          tune([392, 494, 587]);
          seats[seats.indexOf(who)] = -1;
          change("bye");
        } else {
          msg = [
            "No fish there. Try again.",
            "Yellow paint and a star, please.",
            "Green paint. Pink roses.",
          ][who];
          tone(165);
        }
      },
    );
  }
}
function street(words) {
  landscape();
  road();
  seed = 103;
  let b = mobile ? y - 42 : y + 1;
  for (let i = 0; i < 3; i++) doorway(f((w * (i + 0.5)) / 3), b, i, words);
  if (mobile) {
    r(0, b + 2, w, y - b, D);
    for (let j = 0; j < 95; j++)
      r(rnd(w), b + 3 + rnd(y - b), 1 + rnd(10), 1, P);
  }
  if (stage === "doors")
    passenger(who, mobile ? 50 : 33, h - 7, mobile ? 3 : 2);
  weeds();
  if (words) {
    let a = people[who];
    let s = stage === "bye" ? a.bye : msg || a.clue;
    let k = width(a.place, 2) > w - 42 ? 1 : 2;
    txt(a.place, 10, 10, I, k);
    txt(a.place, 10, 8, C, k);
    let x = mobile ? 7 : 58,
      n = mobile ? w - 14 : Math.min(w - 114, width(s) + 29);
    bubble(
      s,
      x,
      mobile ? 50 : h - 46,
      n,
      x + 7,
      stage === "bye"
        ? () => {
            if (who < 2) {
              who++;
              scene++;
              change("find");
            } else {
              scene = 6;
              change("end");
            }
          }
        : null,
    );

  }
}
function end(words) {
  landscape();
  road();
  bus(f(w * 0.5) - 100, y + 5, words ? "Again" : "");
  weeds();
  if (words) {
    let a = f(w / 2);
    txt("Off duty", a, 29, I, 3, true);
    txt("Off duty", a, 26, C, 3, true);
    bubble(
      "Three fares home. One tuba, no charge.",
      a - Math.min(124, a - 6),
      69,
      Math.min(248, w - 12),
      a + 12,
    );
    hand(a + 57, y - 43);
    hit("replay", "Drive another night", a + 24, y - 62, 70, 38, () => {
      who = part = scene = dial = 0;
      seats.fill(-1);
      change("talk");
    });
  }
}
function back() {
  if (stage === "fare") return change("issue");
  if (stage === "doors") return change("find");
  if (stage !== "home") {
    who = part = scene = 0;
    speaking = -1;
    seats.fill(-1);
    change("home");
  }
}
// Scenes remain drawable without labels while the camera moves.
function draw(words) {
  if (stage === "home") outside(words);
  else if (stage === "pickup") pickup(words);
  else if (stage === "end") end(words);
  else if (stage === "fare") fare(words);
  else if (stage === "doors" || stage === "bye") street(words);
  else cabin(words);
}
const busTitle = document.title;
function saveRide() {
  history.replaceState({...history.state,ride:{stage,scene,who,part,seats,dial}}, "");
}
function change(to) {
  history.pushState(null, "", to === "home" ? location.pathname + location.search : "#ride/" + [to,who,part,dial,...seats].join("/"));
  stage = to;
  msg = hover = focus = "";
  tone(392, 0.06);
  saveRide();
  showRide();
}
function showRide() {
  $("[data-home]").hidden = stage === "home";
  document.title = stage === "home" ? busTitle : (stage === "end" ? "Off duty" : people[who].stop) + " | " + busTitle;
  resize();
  if (keys) actions.querySelector("button:not(#sound)")?.focus();
}
function paint() {
  targets = [];
  activeText = "";
  r(0, h, w, canvas.height - h, I);
  draw(true);
  if (stage === "fare" || stage === "doors") {
    const large = z < 3, width = large ? 58 : 44, height = large ? 26 : 18;
    const x = f(w * .93) - width, top = h - height - 4;
    box(x, top, width, height, I);
    box(x + 2, top + 2, width - 4, height - 4, hover === "bus" ? L : C);
    txt(large ? "Bus" : "To bus", x + width / 2, top + (large ? 6 : 5), I, large ? 2 : 1, true);
    hit("bus", "Return to bus", x, top, width, height, back);
  }
  audioIcon();
  sync();
  if ($("#story").textContent !== activeText)
    $("#story").textContent = activeText;
}
window.addEventListener("keydown", (e) => {
  if (lock) return;
  if (e.key === "Escape") {
    if (speaking >= 0) speaking = -1;
    else back();
  }
  if (stage === "fare") {
    const step = {ArrowLeft:-1, ArrowUp:-1, ArrowRight:1, ArrowDown:1}[e.key];
    if (step) {
      e.preventDefault();
      turn(step);
      $("#fare" + dial)?.focus();
    }
  }
});
resize();
let last = 0;
function loop(now) {
  if (!document.hidden && (now - last > 65)) {
    last = now;
    t = calm.matches ? 0 : (now - start) / 1000;
    paint();
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
 
$("[data-home]").onclick = () => {
  who = part = scene = dial = 0;
  speaking = -1;
  seats.fill(-1);
  change("home");
};
function restoreRide() {
  const [,stop,...values] = location.hash.split("/");
  const [rider,line,zone,...saved] = values.map(Number);
  const valid = ["talk","issue","seat","bell","pickup","fare","find","doors","bye","end"].includes(stop)
    && people[rider] && people[zone] && Number.isInteger(line) && line >= 0 && line <= (stop === "talk" ? 2 : 3)
    && saved.length === 3 && saved.every(i => i === -1 || people[i]);
  stage = valid ? stop : "home";
  who = valid ? rider : 0;
  part = valid ? line : 0;
  dial = valid ? zone : 0;
  seats = valid ? saved : [-1,-1,-1];
  scene = stage === "end" ? 6 : ["find","doors","bye"].includes(stage) ? 3 + who : who;
  if (history.state?.ride) ({stage,scene,who,part,seats,dial}=history.state.ride);
  speaking = -1;
  msg = focus = hover = "";
  showRide();
}
addEventListener("popstate", restoreRide);
restoreRide();
addEventListener("pagehide",saveRide);
