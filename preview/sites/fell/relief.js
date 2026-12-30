// Source for relief.webp. Call landscape(canvas) and export with canvas.toDataURL("image/webp", .94).
function landscape(canvas) {
  const c = canvas.getContext("2d", { willReadFrequently: true });
  canvas.width = 2400;
  canvas.height = 1520;
  c.scale(2, 2);
  let seed = 9387;
  const r = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    a = Array.from({ length: 8192 }, r),
    n = (x) => {
      let i = Math.floor(x),
        f = x - i;
      return a[i & 8191] * (1 - f) + a[(i + 1) & 8191] * f - 0.5;
    },
    rough = (x) =>
      n(x) * 0.9 +
      n(x * 2.23) * 0.47 +
      n(x * 5.32) * 0.23 +
      n(x * 12) * 0.12 +
      n(x * 31) * 0.06 +
      n(x * 69) * 0.032,
    line = (pts, col, w = 0.7, fill) => {
      c.beginPath();
      for (let [x, y] of pts) c.lineTo(x, y);
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (col) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke();
      }
    },
    wash = (x, y, w, h, col) => {
      c.save();
      c.translate(x, y);
      c.scale(w, h);
      let g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, col);
      g.addColorStop(1, col.slice(0, 7) + "00");
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    };
  c.fillStyle = "#f7efd4";
  c.fillRect(0, 0, 1200, 760);
  for (let i = 0; i < 220; i++)
    wash(
      r() * 1220,
      r() * 770,
      40 + r() * 190,
      25 + r() * 90,
      ["#bc8d422b", "#fffceb99", "#9f955124"][i % 3],
    );
  function contours(x, y, w, h, count) {
    for (let i = 1; i < count; i++) {
      let p = [];
      for (let j = 0; j <= 500; j++) {
        let t = (j * Math.PI) / 250,
          u = Math.cos(t),
          v = Math.sin(t),
          k =
            (i / count) *
            (1 +
              0.26 * rough(u * 2 + v * 1.5 + i * 0.012 + x) +
              0.085 * rough(v * 5 - u * 3 + i * 0.02 + y));
        p.push([x + w * u * k, y + h * v * k]);
      }
      line(p, i % 5 ? "#98623249" : "#97622d70", i % 5 ? 0.65 : 1);
    }
  }
  contours(86, 410, 417, 259, 42);
  contours(713, 159, 475, 353, 53);
  contours(1168, 523, 397, 402, 46);
  contours(408, 820, 495, 300, 40);
  function range(points, depth, opacity, snow) {
    c.save();
    c.globalAlpha = opacity;
    let start = points[0][0],
      end = points.at(-1)[0],
      prev = [],
      key = r() * 900,
      base = Math.max(...points.map((p) => p[1]));
    let peaks = [];
    for (let x = start, j = 1; x <= end; x++) {
      while (x > points[j][0]) j++;
      let [u, v] = points[j - 1],
        [s, t] = points[j];
      peaks.push(
        v +
          ((t - v) * (x - u)) / (s - u) +
          rough(x / 24 + key) * 22 +
          rough(x / 6) * 5,
      );
    }
    for (let z = 0; z <= depth; z++) {
      let f = z / depth,
        row = [],
        last = 0;
      for (let i = 0; i < peaks.length; i++) {
        let x = start + i,
          dx =
            (rough(x / 112 + key) * 148 +
              rough(x / 36 + key + f * 0.85) * 38 +
              rough(x / 34 + key) * 23) *
            f,
          idx = Math.max(0, Math.min(peaks.length - 1, Math.round(i + dx)));
        let y =
          peaks[idx] * (1 - f) +
          (base + 40) * f +
          Math.sin(f * Math.PI) *
            (rough(x / 47 + key + f * 0.64) * 44 + rough(x / 13 + f * 2) * 12);
        row.push(y);
        if (z && y > prev[i]) {
          let side =
            (peaks[Math.min(peaks.length - 1, idx + 5)] -
              peaks[Math.max(0, idx - 5)]) /
            10;
          let light =
            side +
            rough(x / 42 + f * 1.87) * 1.85 +
            rough(x / 7 + f * 4) * 0.53;
          let hi = snow && y < base - depth * 0.5 + rough(x / 40) * 42 - f * 54;
          let color =
            light < -0.35
              ? hi
                ? "#fffbed"
                : "#e9d7ac"
              : light < 0.23
                ? hi
                  ? "#efe8ce"
                  : "#d7be8c"
                : light < 0.8
                  ? hi
                    ? "#bcb9a4"
                    : "#ad9e7b"
                  : hi
                    ? "#8a9288"
                    : "#88816a";
          c.fillStyle = color;
          c.fillRect(x, prev[i] - 0.55, 1.16, y - prev[i] + 0.9);
          if ((i + Math.round(z * 0.51)) % 4 === 0 && light > -0.45)
            line(
              [
                [x, prev[i]],
                [x - 0.7, y + 0.25],
              ],
              light > 0.5 ? "#443c2cc9" : "#5e4b3866",
              0.74,
            );
          if (r() < 0.035)
            line(
              [
                [x, y],
                [x + 1 + 3 * r(), y - 3 * r()],
              ],
              "#47382680",
              0.65,
            );
        }
      }
      if (z === 0 || z % 6 === 0)
        line(
          row.map((v, i) => [start + i, v]),
          z ? "#49371e55" : "#443829",
          z ? 0.55 : 1.4,
        );
      prev = row;
    }
    let g = c.createLinearGradient(0, base - 48, 0, base + 42);
    g.addColorStop(0, "#f3e8c500");
    g.addColorStop(1, "#f3e8c5");
    c.fillStyle = g;
    c.fillRect(start, base - 48, end - start, 91);
    c.restore();
  }
  range(
    [
      [230, 295],
      [365, 180],
      [417, 205],
      [575, 62],
      [633, 130],
      [695, 69],
      [756, 117],
      [888, 42],
      [952, 139],
      [1030, 117],
      [1230, 292],
    ],
    222,
    0.49,
    true,
  );
  range(
    [
      [-20, 216],
      [52, 263],
      [135, 193],
      [181, 236],
      [224, 220],
      [340, 315],
      [416, 271],
      [587, 343],
    ],
    136,
    0.72,
    false,
  );
  range(
    [
      [242, 350],
      [375, 234],
      [420, 249],
      [497, 166],
      [525, 180],
      [632, 38],
      [661, 76],
      [678, 72],
      [762, 189],
      [817, 159],
      [936, 313],
    ],
    268,
    1,
    true,
  );
  range(
    [
      [727, 338],
      [832, 226],
      [865, 235],
      [951, 133],
      [991, 179],
      [1013, 168],
      [1106, 291],
      [1170, 249],
      [1230, 312],
    ],
    176,
    0.95,
    true,
  );
  range(
    [
      [-25, 425],
      [63, 326],
      [97, 352],
      [138, 316],
      [263, 456],
      [334, 433],
      [424, 516],
    ],
    133,
    0.66,
    false,
  );
  range(
    [
      [880, 523],
      [1027, 422],
      [1061, 439],
      [1152, 346],
      [1224, 404],
    ],
    124,
    0.75,
    false,
  );
  for (let i = 0; i < 120; i++)
    wash(
      r() * 1200,
      425 + r() * 360,
      50 + r() * 120,
      20 + r() * 67,
      "#92964c30",
    );
  function river(d, w) {
    let p = new Path2D(d);
    for (let [col, t] of [
      ["#416276", w + 1.7],
      ["#a9c5bf", w],
      ["#e3e9d7", w * 0.32],
    ]) {
      c.lineWidth = t;
      c.strokeStyle = col;
      c.stroke(p);
    }
  }
  river("M691 266 Q650 319 699 366 T715 437 Q695 458 757 493 T724 585", 3);
  river(
    "M599 656 C484 640 464 710 385 694 S265 709 226 725 S105 708 -10 761",
    8,
  );
  let lake = new Path2D(
    "M729 537 Q710 560 663 557 Q591 553 557 579 L491 605 Q476 621 523 618 L573 625 Q598 638 546 654 Q575 670 666 641 Q705 630 790 643 L825 636 L783 618 Q761 600 811 593 Q853 587 826 573 Q801 571 776 578 Q749 579 729 537Z",
  );
  c.fillStyle = "#98bbbc";
  c.fill(lake);
  c.strokeStyle = "#3b636c";
  c.lineWidth = 1.7;
  c.stroke(lake);
  c.save();
  c.clip(lake);
  for (let i = 0; i < 550; i++) {
    let x = 470 + r() * 383,
      y = 540 + r() * 135;
    line(
      [
        [x, y],
        [x + 5 + r() * 39, y - 0.4],
      ],
      i % 2 ? "#315b735e" : "#faffecb0",
      0.78,
    );
  }
  c.restore();
  function pine(x, y, h) {
    let k = h * 0.24;
    line(
      [
        [x - k, y],
        [x + k * 1.65, y + 1],
      ],
      "#51422673",
      1.3,
    );
    line(
      [
        [x, y],
        [x, y - h],
      ],
      "#3c412b",
      1,
    );
    for (let j = 1; j < 10; j++) {
      let b = j / 10,
        Y = y - h + b * h * 0.79,
        w = k * b * (0.65 + r() * 0.55);
      line(
        [
          [x - w, Y + b * h * 0.2],
          [x, Y - h * 0.12],
          [x + w, Y + h * 0.21 * b],
          [x, Y + h * 0.14 * b],
          [x - w, Y + b * h * 0.2],
        ],
        "#343c29",
        0.58,
        j % 3 ? "#526344" : "#788351",
      );
      line(
        [
          [x, Y - h * 0.08],
          [x + w * 0.9, Y + h * 0.18 * b],
          [x, Y + h * 0.14 * b],
        ],
        null,
        0,
        "#303f32",
      );
    }
  }
  let trees = [];
  for (let [X, Y, W, H, N] of [
    [22, 511, 158, 86, 130],
    [79, 644, 120, 55, 78],
    [289, 574, 125, 59, 76],
    [397, 449, 94, 51, 53],
    [520, 495, 75, 34, 39],
    [868, 440, 94, 55, 53],
    [967, 546, 112, 68, 91],
    [1192, 600, 91, 122, 125],
    [911, 704, 209, 74, 160],
    [302, 761, 202, 41, 105],
    [24, 367, 78, 60, 55],
    [457, 665, 55, 27, 23],
  ]) {
    wash(X, Y, W * 1.3, H * 1.4, "#62774699");
    for (let i = 0; i < N; i++) {
      let t = r() * 6.283,
        k = Math.sqrt(r()),
        x = X + W * k * Math.cos(t),
        y = Y + H * k * Math.sin(t);
      trees.push([x, y, (8 + r() * 19) * (y / 650 + 0.25)]);
    }
  }
  trees.sort((a, b) => a[1] - b[1]).forEach((t) => pine(...t));
  for (let i = 0; i < 2300; i++) {
    let x = r() * 1200,
      y = r() * 760;
    if (y < 370 || c.isPointInPath(lake, x * 2, y * 2)) continue;
    line(
      [
        [x, y],
        [x + 1 + r() * 5, y - r() * 2],
      ],
      "#70573379",
      0.7,
    );
  }
  wash(167, 63, 395, 152, "#fbf4d9f2");
  wash(103, 45, 440, 162, "#fbf4d9cf");
  let img = c.getImageData(0, 0, 2400, 1520),
    d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    let v = (r() - 0.5) * 24;
    for (let j = 0; j < 3; j++) d[i + j] += v;
  }
  c.putImageData(img, 0, 0);
}
