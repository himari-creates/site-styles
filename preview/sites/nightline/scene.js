// One canvas pixel is a rectangular phosphor cell.
function skyline(canvas) {
  const mobile = innerWidth < 720,
    W = mobile ? 320 : 760,
    H = 300;
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext("2d");
  let seed = 1832;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
    r = (n) => Math.floor(rnd() * n);
  function box(x, y, w, h, col) {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(x, y, u, v, col, w = 1) {
    let n = Math.max(Math.abs(u - x), Math.abs(v - y));
    for (let j = 0; j <= n; j++) box(x + ((u - x) * j) / n, y + ((v - y) * j) / n, w, w, col);
  }
  function glow(x, y, s, col) {
    let a = c.createRadialGradient(x, y, 0, x, y, s);
    a.addColorStop(0, col);
    a.addColorStop(1, "transparent");
    box(x - s, y - s, 2 * s, 2 * s, a);
  }
  let sky = c.createLinearGradient(0, 0, 0, 300);
  ["#010b09", "#031812", "#063529", "#167251", "#04221b", "#010e0a"].forEach((k, i) =>
    sky.addColorStop([0, 0.31, 0.55, 0.73, 0.79, 1][i], k),
  );
  box(0, 0, W, H, sky);
  let X = mobile ? 252 : 582,
    Y = mobile ? 146 : 81,
    moon = mobile ? 266 : 459,
    my = mobile ? 73 : 83;
  for (let i = 0; i < W * 0.58; i++) {
    let x = r(W),
      y = r(194);
    if (x < W * 0.55 && y > 50 && y < 160 && rnd() < 0.85) continue;
    box(x, y, 1, 1, ["#29664e", "#37765c", "#529a74", "#77d59d"][r(4)]);
    if (rnd() < 0.048) {
      box(x - 2, y, 5, 1, "#73cb94");
      box(x, y - 2, 1, 5, "#73cb94");
      box(x, y, 1, 1, "#eaffe2");
      glow(x, y, 6, "#77ffac66");
    }
  }
  glow(moon, my, 42, "#53ee9870");
  for (let i = -18; i <= 18; i++)
    for (let j = -18; j <= 18; j++)
      if (i * i + j * j < 250 && (i - 7) ** 2 + (j + 5) ** 2 > 212)
        box(moon + i, my + j, 1, 1, i * i + j * j > 216 ? "#77e8a2" : "#c0ffbf");
  for (let i = 0; i < 29; i++) {
    let x = r(W),
      y = 124 + r(84);
    if (x < W * 0.55) y += 38;
    for (let j = 0; j < 24; j++) {
      let dx = r(85) - 42;
      box(x + dx, y - r(10) * (1 - Math.abs(dx) / 45), r(40), 1 + r(3), "#4ad39213");
    }
  }
  // Distant hills, apartment blocks and offices
  for (let x = 0; x < W; x++) {
    let h = 24 + 6 * Math.sin(x / 22) + 9 * Math.cos(x / 51) + r(4);
    box(x, 228 - h, 1, h, "#0b4736");
  }
  function building(x, w, h, layer) {
    let y = 229 - h,
      side = Math.floor(w * 0.28),
      base = ["#0b4536", "#062e25", "#031b18", "#010f0e"][layer],
      edge = ["#18634a", "#0d4a39", "#073226", "#06241d"][layer];
    box(x, y, w, h, base);
    box(x, y, side, h, edge);
    box(x, y, w, 1, edge);
    if (r(3)) {
      box(x + 2, y - 3, w * 0.5, 3, base);
      if (r(2)) box(x + 4, y - 6, 3, 4, base);
    }
    if (r(3) == 1) {
      box(x + side, y - 10, 1, 11, base);
      box(x + side, y - 11, 1, 1, "#8effac");
    }
    let ww = layer > 1 ? 2 : 1,
      step = ww + 2;
    for (let j = y + 3; j < 227; j += step + 1)
      for (let i = x + 2; i < x + w - 2; i += step) {
        let lit = rnd();
        if (lit < 0.39) continue;
        let col = lit > 0.968 ? "#b4ffb2" : lit > 0.89 ? "#64d790" : lit > 0.75 ? "#278660" : edge;
        box(i, j, ww, layer == 3 ? 3 : 2, col);
        if (lit > 0.97) glow(i, j, 4, "#89ffae55");
      }
  }
  for (let l = 0; l < 3; l++)
    for (let x = -4; x < W; ) {
      let w = 7 + r(10 + l * 7),
        h = 15 + r(32) + (x > W * 0.61 ? r(24) : 0);
      if (mobile) h *= 0.68;
      building(x, w, h, l);
      x += w + r(4);
    }
  if (!mobile) {
    for (let [x, w, h] of [
      [401, 18, 64],
      [431, 29, 75],
      [497, 24, 94],
      [520, 17, 70],
      [639, 28, 90],
      [673, 23, 74],
      [733, 34, 111],
    ]) {
      building(x, w, h, 2);
      box(x + w * 0.25, 222 - h, w * 0.5, 7, "#04231c");
      box(x + w * 0.5, 211 - h, 1, 13, "#0b4334");
      box(x + w * 0.5, 210 - h, 1, 1, "#8affb4");
    }
  }
  // Steel lattice transmitter and its beacons
  const steel = "#62cd8d",
    dark = "#021611",
    foot = 201;
  building(X - 24, 50, 34, 3);
  for (let i = 0; i < 9; i++) {
    let t = i / 9,
      u = (i + 1) / 9,
      y = Y + 18 + (foot - Y - 18) * t,
      b = Y + 18 + (foot - Y - 18) * u,
      a = 2 + 14 * t * t,
      d = 2 + 14 * u * u;
    for (let sign of [-1, 1]) {
      line(X + sign * a, y, X + sign * d, b, dark, 3);
      line(X + sign * a, y, X + sign * d, b, steel);
      line(X + sign * a, y, X - sign * d, b, "#398963");
    }
    line(X - a, y, X + a, y, steel);
    if (i % 3 === 1) {
      box(X - a - 3, y, 2 * a + 7, 3, dark);
      box(X - a - 3, y, 2 * a + 7, 1, "#8efba3");
    }
  }
  box(X - 1, Y, 3, 20, dark);
  box(X, Y, 1, 22, "#adffbb");
  for (let i of [0, 9, 19, 43]) {
    glow(X, Y + i, 10, "#63ff9baf");
    box(X - 1, Y + i - 1, 3, 3, "#cbffcb");
  }
  for (let radius of [11, 19, 28])
    for (let sign of [-1, 1])
      for (let t = -0.81; t <= 0.81; t += 0.01)
        box(X + sign * radius * Math.cos(t), Y + radius * Math.sin(t), 1, 1, "#89ffae");
  for (let x = -10; x < W; ) {
    let w = 14 + r(37);
    building(x, w, 8 + r(25), 3);
    x += w + r(4);
  }
  box(0, 226, W, 4, "#02130f");
  for (let x = 0; x < W; x += 9 + r(14)) {
    box(x, 225, 2, 1, "#afffb5");
    glow(x, 225, 6, "#65ffa060");
    for (let j = 0; j < 35; j++) {
      let y = r(63);
      box(
        x + r(5 + y * 0.25) - y * 0.12,
        231 + y,
        1 + r(7),
        1,
        "rgba(90,245,158," + rnd() * 0.6 * (1 - y / 64) + ")",
      );
    }
  }
  for (let j = 0; j < 1800; j++) box(r(W), 230 + r(70), 1 + r(18), 1, "#2f85652b");
  // Rooftop silhouettes and telephone wires frame the river.
  for (let s of [1, -1]) {
    let x = s == 1 ? 0 : W - 1,
      xx = x + s * (mobile ? 39 : 93);
    for (let j = 0; j < 110; j++) box(x + s * j, 248 + j * 0.38 + r(4), 1, 70, "#010c09");
    box(xx - 2, 194, 4, 79, "#010d0b");
    box(xx - 11, 199, 23, 3, "#010d0b");
    for (let k of [-8, 0, 8]) box(xx + k, 196, 2, 5, "#010d0b");
    for (let k of [0, 5, 13])
      for (let j = 0; j < 190; j++)
        box(xx - s * j, 199 + k - j * 0.47 + 0.003 * j * (100 - j), "1", 1, "#010d0b");
    for (let j = 0; j < 90; j++) box(xx + s * j, 200 + Math.sin(j / 70) * 50, 1, 1, "#010d0b");
  }
}
