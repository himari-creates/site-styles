// Drawing coordinates stay in sketchbook units, even on a narrow screen.
function illustrate(canvas, kind, street = 0, mode = 0) {
  const icon = kind < 4,
    study = kind >= 5;
  Pencil.draw(
    canvas,
    (s, W, H) => {
      const w = icon ? 150 : study ? 330 : 1320,
        h = icon ? 100 : study ? 255 : 430;
      const scale = Math.min(W / w, H / h),
        X = (W - w * scale) / 2,
        Y = (H - h * scale) / 2;
      const r = s.r,
        pt = ([x, y]) => [X + x * scale, Y + y * scale],
        points = (a) => a.map(pt);
      const opt = (n = 1, c = "hb") => ({ w: n * Math.pow(scale, 0.62), ink: c, passes: 1, amp: 0.65 });
      const L = (x, y, u, v, n, c) => s.line(...pt([x, y]), ...pt([u, v]), opt(n, c));
      const P = (a, n, c) => s.poly(points(a), opt(n, c)),
        C = (a, n, c) => s.curve(points(a), opt(n, c));
      const E = (x, y, a, b, n, c) => s.ellipse(...pt([x, y]), a * scale, b * scale, opt(n, c));
      const cut = (a) => s.lift(points(a));
      const A = (a, g = 4, c = "hb", angle = -1, n = 1) =>
        s.hatch(points(a), angle, Math.max(0.98, g * scale), { ...opt(n, c), jitter: 1.4 * scale });
      const D = "dark",
        F = "faint",
        B = "paint";
      const R = (x, y, u, v) => [
        [x, y],
        [x + u, y],
        [x + u, y + v],
        [x, y + v],
      ];
      function shade(x, y, a) {
        for (let j = 0; j < 15; j++) L(x - a * r(), y + 5 * r(), x + a * r(), y + 6 * r(), 0.9, F);
      }
      function pencil(x, y, k) {
        let p = (u, v) => [x + (u + v * 0.68) * k, y + (v - u * 0.68) * k],
          q = (a) => a.map(([u, v]) => p(u, v));
        let body = q([
          [0, 0],
          [21, -7],
          [103, -7],
          [107, -4],
          [107, 5],
          [103, 7],
          [21, 7],
        ]);
        cut(body);
        P(body, 1.8, D);
        for (let v of [-7, -3, 4, 7]) L(...p(21, v), ...p(97, v), 1.3, D);
        A(
          q([
            [20, -3],
            [94, -3],
            [94, 6],
            [20, 6],
          ]),
          2,
          B,
          0.6,
          1.7,
        );
        for (let u of [20, 22, 89, 92, 95, 98]) L(...p(u, -7), ...p(u, 7), 1.3);
        A(
          q([
            [0, 0],
            [9, -3],
            [9, 3],
          ]),
          1,
          D,
          1,
          2,
        );
      }
      if (icon) {
        shade(75, 85, 55);
        if (kind === 0) {
          for (let j = 2; j >= 0; j--) {
            let a = [
              [32 - j * 4, 13 + j * 6],
              [120 + j * 4, 21 + j * 2],
              [109 + j * 6, 84 - j * 2],
              [21 + j * 5, 74 + j * 5],
            ];
            cut(a);
            P(a, 1.7, D);
            L(...a[3], ...a[2], 2);
          }
          for (let i = 0; i < 7; i++) E(41 + i * 11, 16 + i, 2.7, 6, 1.6, D);
          for (let i = 0; i < 3; i++) {
            let x = 40 + i * 19,
              y = [47, 34, 42][i];
            P(
              [
                [x, y],
                [x + 17, y + 2],
                [x + 17, 66 + i],
                [x, 64 + i],
              ],
              1.4,
            );
            A(R(x + 2, y + 4, 6, 8), 2);
            A(R(x + 10, y + 4, 5, 8), 2);
            L(x - 2, y - 3, x + 19, y - 1, 1.5);
          }
          L(32, 64, 100, 70, 1.4);
        } else if (kind === 1) {
          let a = [
            [12, 76],
            [30, 32],
            [62, 43],
            [96, 32],
            [119, 44],
            [137, 85],
            [100, 76],
            [59, 88],
          ];
          P(a, 1.7, D);
          L(62, 43, 59, 88);
          L(96, 32, 100, 76);
          A([a[1], a[2], a[7], a[0]], 4, F);
          A(a.slice(3, 7), 4);
          C(
            [
              [25, 64],
              [50, 57],
              [61, 68],
              [98, 54],
              [126, 66],
            ],
            2,
          );
          let pin = [
            [77, 67],
            [56, 31],
            [60, 15],
            [75, 8],
            [91, 14],
            [97, 29],
            [88, 49],
            [77, 67],
          ];
          cut(pin);
          C(pin, 2.4, D);
          A(pin, 2.6, B, -0.9, 1.6);
          E(76, 29, 9, 9, 2, D);
        } else if (kind === 2) {
          E(76, 53, 36, 35, 2, D);
          E(73, 54, 32, 31, 1.6);
          A(
            [
              [89, 22],
              [110, 41],
              [111, 64],
              [94, 84],
              [76, 88],
              [99, 71],
              [105, 51],
            ],
            2,
            D,
          );
          P(R(66, 7, 17, 8), 1.7);
          L(74, 15, 74, 20, 4);
          L(96, 25, 103, 16, 5);
          for (let j = 0; j < 12; j++) {
            let a = (j * Math.PI) / 6;
            L(
              73 + 24 * Math.cos(a),
              54 + 24 * Math.sin(a),
              73 + 28 * Math.cos(a),
              54 + 28 * Math.sin(a),
              1.6,
            );
          }
          L(73, 54, 72, 32, 2, D);
          L(73, 54, 90, 43, 2.8, B);
          E(73, 54, 2, 2, 2);
        } else {
          C(
            [
              [17, 80],
              [48, 68],
              [27, 87],
              [69, 79],
              [54, 87],
              [105, 82],
            ],
            1.5,
          );
          pencil(34, 78, 0.91);
        }
        return;
      }
      function bike(x, y, k) {
        let p = (u, v) => [x + u * k, y + v * k];
        for (let u of [0, 51]) {
          E(...p(u, 0), 20 * k, 21 * k, 2.5, D);
          E(...p(u, 0), 18 * k, 19 * k);
          for (let i = 0; i < 8; i++)
            L(...p(u, 0), ...p(u + 18 * Math.cos(i * 0.79), 18 * Math.sin(i * 0.79)), 0.9, F);
        }
        P(
          [
            [0, 0],
            [16, -28],
            [42, -29],
            [26, 1],
          ].map((a) => p(...a)),
          2.3,
          D,
        );
        L(...p(26, 1), ...p(13, -36), 2.6);
        L(...p(6, -36), ...p(21, -36), 4, D);
        L(...p(51, 0), ...p(39, -40), 2.5, D);
        L(...p(34, -41), ...p(47, -41), 3);
        E(...p(26, 1), 6 * k, 6 * k, 2);
        shade(x + 20 * k, y + 21 * k, 60 * k);
      }
      function leaves(x, y, a, b, count) {
        for (let i = 0; i < count; i++) {
          let t = r() * 6.28,
            j = Math.sqrt(r()),
            u = x + a * j * Math.cos(t),
            v = y + b * j * Math.sin(t),
            d = 2 + r() * 5;
          C(
            [
              [u - d, v],
              [u - 2, v - d],
              [u + 1, v - 1],
              [u + d, v - d],
              [u + 2, v + 3],
              [u - 4, v + 5],
            ],
            0.7 + r() * 1.5,
            v > y ? D : "hb",
          );
          if (r() < 0.53) L(u - 6, v + 8, u + 4, v - 5, 1 + r() * 2);
        }
      }
      function pot(x, y, k) {
        let a = [
          [x - k, y],
          [x + k, y],
          [x + k * 0.7, y + k * 1.55],
          [x - k * 0.74, y + k * 1.55],
        ];
        cut(a);
        P(a, 2);
        A(a, 3);
        L(x - k, y + 4, x + k, y + 4, 2, D);
        shade(x, y + k * 1.53, 2 * k);
        for (let i = 0; i < 19; i++)
          C(
            [
              [x, y],
              [x + (r() - 0.5) * k, y - k],
              [x + (r() - 0.5) * 3 * k, y - k * (1 + r() * 2)],
            ],
            1.5,
          );
        leaves(x, y - k * 1.7, k * 1.6, k, 50);
      }
      function facade(x, y, end, top, bottom, foot, cols, floors, shop, shadow = false) {
        let p = (u, v) => [
          x + (end - x) * u,
          (y + (bottom - y) * v) * (1 - u) + (top + (foot - top) * v) * u,
        ];
        let box = (u, v, a, b) => [p(u, v), p(u + a, v), p(u + a, v + b), p(u, v + b)];
        let l = (u, v, a, b, n, c) => L(...p(u, v), ...p(a, b), n, c);
        let wall = box(0, 0, 1, 1);
        cut(wall);
        P(wall, 1.85, D);
        if (shadow) A(wall, 4.1, "hb", -1.08, 1.15);
        for (let i = 0; i < cols * 25; i++) {
          let u = r(),
            v = 0.05 + Math.floor(r() * 31) * 0.018;
          l(u, v, u + 0.014 + r() * 0.07, v, 0.85, F);
          if (i % 3 === 0) l(u, v, u, v + 0.017, 1, F);
        }
        for (let v of [0, 0.012, 0.023, 0.05, 0.57, 0.584, 0.64, 0.953, 0.985, 1])
          l(-0.025, v, 1.02, v, v === 0.05 || v === 0.64 ? 2.6 : 1.3, D);
        A(box(0, 0.025, 1, 0.033), 2, D);
        for (let i = 0; i < cols; i++) {
          let u = (i + 0.21) / cols,
            a = 0.59 / cols;
          for (let j = 0; j < floors; j++) {
            let v = 0.097 + j * 0.244,
              b = floors === 2 ? 0.17 : 0.395;
            let win = box(u, v, a, b);
            cut(win);
            P(win, 1.7, D);
            A(box(u, v, a * 0.98, b * 0.48), 2.6, D, -1.1, 1.45);
            A(box(u, v, a * 0.26, b), 2, D, 0.65, 1.5);
            P(box(u + 0.018, v + 0.014, a - 0.036, b - 0.025), 1);
            l(u, v + b * 0.52, u + a, v + b * 0.52, 2.2, D);
            l(u + a / 2, v, u + a / 2, v + b, 1.5);
            l(u - 0.021, v + b + 0.008, u + a + 0.024, v + b + 0.008, 2.8, D);
            l(u - 0.02, v - 0.014, u + a + 0.025, v - 0.014, 1.5);
            if (r() > 0.54) A(box(u, v + b * 0.67, a, 0.04), 2);
          }
          let door = box(u - 0.1 / cols, 0.659, 0.78 / cols, 0.3);
          P(door, 2, D);
          A(door, 2.8, D, -1.12, 1.5);
          A(box(u - 0.1 / cols, 0.66, 0.78 / cols, 0.082), 2, D, 0.55, 1.7);
          for (let z of [0, 0.39, 0.78]) l(u + (-0.1 + z) / cols, 0.66, u + (-0.1 + z) / cols, 0.957, 2, D);
          l(u - 0.1 / cols, 0.891, u + 0.68 / cols, 0.891, 2.5, D);
          for (let q = 0; q < 8; q++) {
            let f = u + (0.63 * r()) / cols;
            l(f, 0.885, f, 0.86 - r() * 0.085, 1 + r() * 3, D);
          }
        }
        if (shop) {
          let a = [p(-0.01, 0.649), p(1, 0.649), p(1.08, 0.733), p(-0.045, 0.733)];
          cut(a);
          P(a, 2, D);
          let mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
          for (let i = 0; i < cols * 5; i++) {
            let t = i / (cols * 5),
              z = (i + 1) / (cols * 5),
              m = mix(a[3], a[2], t),
              n = mix(a[3], a[2], z);
            let stripe = [mix(a[0], a[1], t), mix(a[0], a[1], z), n, m];
            if (i % 2 === 0) A(stripe, 1.8, shop === 1 ? B : D, -0.95, 2.2);
            L(...stripe[0], ...m, 1.1);
            C([m, [m[0], m[1] + 7], [(m[0] + n[0]) / 2, m[1] + 10], [n[0], n[1] + 6], n], 1.7, D);
          }
        }
      }
      if (study) {
        if (mode === 1) {
          if (street === 1) {
            bike(95, 166, 2.1);
            P(R(51, 51, 72, 43), 2);
            A(R(51, 51, 72, 43), 3);
            L(51, 72, 123, 72, 2, D);
          } else bike(107, 164, 2.35);
          return;
        }
        if (mode === 2) {
          if (street === 1) {
            pot(113, 144, 33);
            pot(210, 168, 24);
            pot(155, 185, 21);
          } else if (street === 2) {
            pot(165, 165, 41);
            for (let j = 0; j < 8; j++) {
              let x = 85 + r() * 155,
                y = 30 + r() * 62;
              L(165, 163, x, y, 1.4);
              for (let a = 0; a < 6; a++)
                E(x + 9 * Math.cos(a * 1.05), y + 9 * Math.sin(a * 1.05), 5, 6, 1.8, B);
            }
          } else pot(161, 158, 44);
          return;
        }
        if (kind === 5) {
          P(
            [
              [48, 28],
              [277, 36],
              [277, 218],
              [48, 218],
            ],
            2,
          );
          L(45, 136, 286, 140, 2);
          L(48, 150, 278, 153, 2);
          L(28, 218, 302, 218, 1.6);
          return;
        }
        facade(48, 28, 277, 36, 218, 218, 3, 1, kind === 7 ? 1 : 0);
        if (kind === 7) pot(265, 203, 12);
        return;
      }
      if (street) {
        for (let i = 0; i < 60; i++) {
          let x = 130 + r() * 1000;
          L(x, 360 + r() * 50, x + r() * 100, 372 + r() * 45, 1, F);
        }
        if (street === 1) {
          facade(387, 82, 209, 161, 365, 338, 3, 2, 2, true);
          facade(918, 76, 1120, 137, 365, 344, 4, 2, 0);
          chimney(474, 32, 35, 62);
          chimney(842, 31, 41, 55);
          facade(390, 64, 920, 64, 371, 371, 5, 2, 0);
          for (let j = 0; j < 5; j++) {
            for (let i = 0; i < 12; i++) {
              let x = 404 + 106 * j + i * 6;
              L(x, 332, x + r() * 3, 309 + r() * 13, 3.5, "hb");
            }
          }
          lamp(295, 382, 1.24);
          bike(798, 367, 1.5);
          person(603, 378, 1.2);
          person(635, 377, 1.1);
          for (let j = 0; j < 3; j++) pot(405 + 45 * j, 345, 18);
        } else {
          facade(808, 42, 1054, 111, 370, 342, 4, 2, 0, true);
          facade(808, 42, 437, 99, 370, 347, 4, 2, 1);
          facade(437, 90, 246, 154, 347, 327, 3, 1, 0);
          for (let j = 0; j < 10; j++) pot(485 + j * 34, 315 + j * 3, 18 + r() * 12);
          tree(993, 377, 1.16);
          lamp(375, 365, 1.23);
          person(835, 388, 1.35);
        }
        s.custom(1, (ctx) => {
          ctx.save();
          ctx.translate(...pt(street === 1 ? [652, 256] : [620, 239]));
          ctx.rotate(street === 1 ? 0 : -0.09);
          ctx.scale(scale, scale);
          ctx.font = "bold 17px Kalam";
          ctx.textAlign = "center";
          ctx.fillStyle = Pencil.pattern(ctx, D);
          ctx.fillText(street === 1 ? "B O O K S" : "F L O W E R S", 0, 0);
          ctx.restore();
        });
        return;
      }
      // Road and converging terrace lines.
      for (let side of [-1, 1])
        for (let j = 0; j < 4; j++) L(650, 50 + j * 103, 660 + side * 650, 241 + j * 21, 0.85, F);
      for (let i = 0; i < 155; i++) {
        let x = 40 + r() * 1220,
          y = 313 + r() * 80 - Math.abs(x - 650) * 0.06;
        L(x, y, x + r() * 76, y + r() * 5 - 2, 1, F);
      }
      for (let j = 0; j < 3; j++) {
        L(15, 302 + j * 4, 624, 395 + j * 5, 1.4);
        L(624, 395 + j * 5, 1308, 303 + j * 3, 1.5);
      }
      A(
        [
          [98, 299],
          [628, 357],
          [1170, 295],
          [992, 343],
          [620, 393],
          [315, 346],
        ],
        3,
        "hb",
        -0.27,
        1.3,
      );
      for (let i = 0; i < 30; i++) {
        let x = r() * 1180 + 60;
        L(x, 355 - Math.abs(x - 650) * 0.105, x + (x - 650) * 0.16, 395 - Math.abs(x - 650) * 0.15, 1);
      }
      function chimney(x, y, w, h) {
        P(R(x, y, w, h), 1.5);
        A(R(x, y, w, h), 3);
        L(x - 3, y + 4, x + w + 4, y + 4, 2.2);
        for (let i = 0; i < 2; i++) P(R(x + 3 + i * w * 0.49, y - 11, w * 0.24, 11), 1.5);
      }
      for (let side of [-1, 1]) {
        let xs = side < 0 ? [416, 297, 201, 135, 84, 44] : [857, 989, 1090, 1164, 1220, 1261];
        for (let i = 4; i >= 0; i--) {
          let y = [109, 146, 191, 208, 241][i] + r() * 28,
            base = 317 - i * 7;
          chimney(xs[i] + side * 30, y - 16, 17, 30);
          facade(xs[i], y, xs[i + 1], y + 23, base, base - 7, i < 2 ? 3 : 2, 2, i % 2 ? 2 : 0, i % 2 === 0);
        }
      }
      chimney(474, 58, 37, 61);
      chimney(721, 43, 34, 70);
      let cx = 630 + street * 27,
        cy = 42 + street * 8;
      facade(cx, cy, 864, 113, 359, 319, 3, 2, 2, true);
      facade(cx, cy, 398, 101, 359, 322, street === 1 ? 4 : 3, 2, 1);
      for (let i = 0; i < 4; i++) L(cx + i * 2, cy - 4, cx + i * 2, 360, 1.8, D);
      s.custom(1, (ctx) => {
        ctx.save();
        ctx.translate(...pt([514 + street * 11, 240]));
        ctx.rotate(-0.109);
        ctx.scale(scale, scale);
        ctx.font = "bold 17px Kalam";
        ctx.textAlign = "center";
        ctx.fillStyle = Pencil.pattern(ctx, D);
        ctx.fillText(["C A F É", "B O O K S", "F L O W E R S"][street], 0, 0);
        ctx.restore();
        return [0, 0];
      });
      function lamp(x, y, k) {
        shade(x, y, 42);
        let p = (u, v) => [x + k * u, y + k * v];
        let a = [
          [-8, 0],
          [-7, -35],
          [-4, -47],
          [-2, -183],
          [3, -183],
          [4, -46],
          [8, -35],
          [9, 0],
        ].map((b) => p(...b));
        cut(a);
        P(a, 2, D);
        A(a, 1.6, D, -0.8, 2.6);
        for (let j of [4, 32, 39, 52, 171, 179, 184]) L(...p(-8, -j), ...p(8, -j), 3, D);
        let b = [
          [-10, -185],
          [-18, -221],
          [0, -238],
          [18, -221],
          [10, -185],
        ].map((b) => p(...b));
        cut(b);
        P(b, 2.5, D);
        A(b.slice(1, 4), 1.8, D, -0.9, 2.5);
        L(...p(-21, -220), ...p(21, -220), 3, D);
        L(...p(-7, -220), ...p(-4, -185), 1.7);
        L(...p(7, -220), ...p(4, -185), 1.7);
        L(...p(0, -235), ...p(0, -247), 3);
      }
      function tree(x, y, k) {
        let p = (u, v) => [x + u * k, y + v * k];
        let a = [
          [-11, 0],
          [-5, -95],
          [-17, -154],
          [1, -123],
          [10, -182],
          [7, -95],
          [10, 0],
        ].map((b) => p(...b));
        cut(a);
        P(a, 2, D);
        A(a, 2, D, -1.3, 2);
        for (let i = 0; i < 24; i++) {
          let u = (r() - 0.5) * 163,
            v = -150 - r() * 118 + Math.abs(u) * 0.54;
          C([p(0, -88), p(u * 0.42, -132), p(u * 0.65, v + 36), p(u, v)], 1 + r() * 3, D);
          leaves(...p(u, v), k * 34, k * 30, 42);
        }
        shade(x, y, 66);
      }
      tree(212, 337, 0.96);
      tree(1107, 322, 0.82);
      lamp(907, 357, 1.12);
      lamp(320, 326, 0.61);
      for (let x of [404, 438, 611, 674, 817, 844]) pot(x, 327 - Math.abs(x - 630) * 0.115, 14 + r() * 6);
      bike(715, 340, 1.16);
      // Chalkboard and pedestrians.
      P(
        [
          [509, 308],
          [541, 304],
          [535, 360],
          [498, 364],
        ],
        2,
        D,
      );
      A(
        [
          [511, 313],
          [538, 309],
          [531, 350],
          [504, 354],
        ],
        2,
        D,
      );
      L(541, 304, 551, 355, 3, D);
      shade(527, 362, 44);
      function person(x, y, k) {
        let p = (u, v) => [x + u * k, y + v * k];
        E(...p(0, -61), 5 * k, 7 * k, 3, D);
        let a = [
          [-5, -55],
          [-10, -48],
          [-12, -24],
          [9, -25],
          [6, -51],
          [2, -55],
        ].map((b) => p(...b));
        cut(a);
        A(a, 1.5, D, -1, 2);
        P(a, 1.7);
        L(...p(-5, -25), ...p(-8, 0), 4, D);
        L(...p(3, -25), ...p(10, -3), 4, D);
        shade(x, y, 20);
      }
      person(354, 331, 0.83);
      person(376, 335, 0.92);
      person(984, 326, 0.8);
      person(1003, 324, 0.73);
      for (let [x, y, k] of [
        [290, 71, 1],
        [326, 55, 0.7],
        [362, 74, 0.6],
        [953, 84, 0.75],
        [991, 67, 1],
      ])
        C(
          [
            [x - 15 * k, y - 5 * k],
            [x - 7 * k, y - 4 * k],
            [x, y + 2 * k],
            [x + 5 * k, y - 6 * k],
            [x + 12 * k, y - 9 * k],
          ],
          2,
          D,
        );
    },
    kind === 4 ? 850 : 380,
    kind * 57 + street * 9 + mode + 8,
  );
}
const main = document.querySelector("main");
const streets = ["Columbia Road", "Exmouth Market", "Lamb’s Conduit Street"];
const places = [
  ["streets", "Street archive", "Browse everyone’s sketches"],
  ["walk", "Next walk", "Broadway Market, 16 Jan"],
  ["lesson", "Five-minute sketch", "Try a drawing exercise"],
  ["add", "Add a page", "Bring your sketch along"],
];
const names = [
  ["Mina Park", "Leo Bell", "Tess Li"],
  ["Jude Ellis", "Tess Li", "Anna Patel"],
  ["Leo Bell", "Mina Park", "Jude Ellis"],
];
const notes = [
  [
    "The café before the flower stalls packed up.",
    "A bike propped against the café window.",
    "One last pot of winter greenery.",
  ],
  ["The bookshop from the other pavement.", "The pots outside the market.", "A delivery bike at the kerb."],
  [
    "I started with the florist’s awning.",
    "A quick study of the upstairs windows.",
    "Leaves spilling over a terracotta rim.",
  ],
];
const art = (k, i = 0, m = 0) =>
  '<canvas class="k-draw" aria-hidden="true" data-art="' + [k, i, m] + '"></canvas>';
const esc = (t) => t.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const btn = (url, t) => '<a class="k-button" href="#' + url + '">' + t + "</a>";
const title = (t) => '<h2 class="k-title">' + t + "</h2>";
const logo = '<a href="#" data-home class="brand"><h1 data-still class="k-title">Slow Lines</h1></a>';
const getPages = () => {
  try {
    return JSON.parse(localStorage.slowPages || "[]");
  } catch {
    return [];
  }
};
function pages(i) {
  return names[i]
    .map((name, j) => ({
      name,
      note: notes[i][j],
      drawing: art(
        ...[
          [
            [4, i],
            [6, i, 1],
            [6, i, 2],
          ],
          [
            [4, i],
            [6, i, 2],
            [6, i, 1],
          ],
          [
            [4, i],
            [6, i],
            [6, i, 2],
          ],
        ][i][j],
      ),
    }))
    .concat(getPages().filter((p) => p.street === i));
}
const picture = (p) => (p.image ? '<img src="' + p.image + '" alt="Uploaded sketch">' : p.drawing);
function home() {
  return (
    "<header>" +
    logo +
    '<p>One street, drawn together every month.</p></header><a class="panorama" href="#streets/0" aria-label="Explore Columbia Road sketches">' +
    art(4) +
    '<span>Columbia Road, London</span></a><nav class="u-index" aria-label="Main">' +
    places
      .map(
        ([url, label, desc], j) =>
          '<a href="#' +
          url +
          '">' +
          art(j) +
          '<b class="k-title">' +
          label +
          "</b><span>" +
          desc +
          "</span></a>",
      )
      .join("") +
    "</nav>"
  );
}
function archive(i, j) {
  const set = pages(i),
    p = set[j];
  if (p)
    return (
      '<article class="large"><div class="k-row">' +
      title(streets[i]) +
      btn("streets/" + i, "All sketches") +
      '</div><div class="k-card">' +
      picture(p) +
      "</div><p>" +
      esc(p.name) +
      (p.note ? " — " + esc(p.note) : "") +
      "</p></article>"
    );
  return (
    title("Street archive") +
    '<div class="shelf"><nav aria-label="Streets" class="k-menu">' +
    streets
      .map(
        (t, k) => '<a href="#streets/' + k + '" ' + (i === k ? 'aria-current="page"' : "") + ">" + t + "</a>",
      )
      .join("") +
    btn("add/" + i, "Add a page") +
    '</nav><div class="gallery">' +
    set
      .map(
        (p, k) =>
          '<a class="k-card" href="#streets/' +
          i +
          "/" +
          k +
          '">' +
          picture(p) +
          "<span>" +
          esc(p.name) +
          "</span></a>",
      )
      .join("") +
    "</div></div>"
  );
}
function walk() {
  return (
    '<div class="walk">' +
    title("Broadway Market") +
    '<p class="k-lead">Saturday 16 January 2027, Hackney, London</p><div class="agenda"><div>' +
    art(1) +
    '<a class="k-button" download="slow-lines.ics" href="walk.ics">Save to calendar</a></div><section>' +
    [
      [
        "10 am",
        "Meet outside the Cat & Mutton at 76 Broadway Market, by London Fields. Look for a blue sketchbook.",
      ],
      [
        "10:15 am",
        "Pick a spot along the market and draw at your own pace. Bring paper and a pencil. Beginners are welcome.",
      ],
      [
        "11:30 am",
        "Meet back at the same corner to lay out our pages. Sharing is optional and the walk is free.",
      ],
    ]
      .map(([t, d]) => '<div><h3 class="k-title">' + t + "</h3><p>" + d + "</p></div>")
      .join("") +
    "</section></div></div>"
  );
}
function lesson() {
  return (
    title("Sketch a shopfront") +
    '<div class="steps">' +
    [
      ["One minute", "Draw the outside shape. Mark where the roof, shop sign and pavement meet the edges."],
      ["Two minutes", "Fit the doors and windows inside. Use the width of one window to judge the gaps."],
      ["Two minutes", "Hatch the darkest panes. Pick one detail, like the striped awning, to finish."],
    ]
      .map(
        ([t, d], i) =>
          "<article>" + art(5 + i) + '<h3 class="k-title">' + t + "</h3><p>" + d + "</p></article>",
      )
      .join("") +
    '</div><div class="k-row timer"><output>5:00</output><button class="k-button" id="start">Start five minutes</button><button id="reset" class="k-button k-second" hidden>Reset</button></div>'
  );
}
function add(i) {
  return (
    title("Add a page") +
    '<form class="upload"><div class="k-stack"><fieldset class="k-choice"><legend>Which street?</legend><div>' +
    streets
      .map(
        (t, k) =>
          '<label><input name="street" type="radio" value="' +
          k +
          '" ' +
          (i === k ? "checked" : "") +
          ">" +
          t +
          "</label>",
      )
      .join("") +
    '</div></fieldset><label class="k-field">Your name<input required maxlength="45" name="artist"></label><label class="k-field">A note about your drawing (optional)<textarea name="note" rows="2" maxlength="180"></textarea></label><label class="k-button file">Choose a sketch<input type="file" accept="image/*" name="photo"></label></div><div class="k-stack"><div class="k-card preview">' +
    art(3) +
    '</div><p>Pages are saved only in this browser on this device.</p><button class="k-button">Save to archive</button></div></form>'
  );
}
function setupForm() {
  const form = main.querySelector("form"),
    preview = form.querySelector(".preview");
  let image = "";
  form.photo.onchange = async () => {
    const file = form.photo.files[0];
    if (!file) return;
    image = "";
    try {
      const bitmap = await createImageBitmap(file),
        c = document.createElement("canvas"),
        k = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
      c.width = k * bitmap.width;
      c.height = k * bitmap.height;
      let ctx = c.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(bitmap, 0, 0, c.width, c.height);
      bitmap.close();
      image = c.toDataURL("image/jpeg", 0.85);
      preview.innerHTML = picture({ image });
    } catch {
      preview.textContent = "Choose another sketch";
      notice("This picture could not be opened. Try a JPEG or PNG.");
    }
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    if (!form.artist.value.trim()) return notice("Please write a name for your page.");
    if (!image) return notice("Choose a picture and wait for the preview before saving.");
    const street = +form.street.value,
      list = getPages();
    list.push({ street, image, name: form.artist.value.trim(), note: form.note.value.trim() });
    try {
      localStorage.slowPages = JSON.stringify(list);
    } catch {
      return notice("This browser could not save the page. Check site storage or try a smaller image.");
    }
    go("streets/" + street + "/" + (pages(street).length - 1));
    news("Page saved in this browser.");
  };
}
let timer;
function setupTimer() {
  const start = main.querySelector("#start"),
    reset = main.querySelector("#reset"),
    out = main.querySelector("output");
  let remaining = 300000,
    until;
  function show() {
    let n = Math.ceil(remaining / 1000);
    out.textContent = Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  reset.onclick = () => {
    stop();
    remaining = 300000;
    show();
    reset.hidden = true;
    start.textContent = "Start five minutes";
  };
  start.onclick = () => {
    if (timer) {
      stop();
      start.textContent = "Resume";
      return;
    }
    if (!remaining) remaining = 300000;
    until = Date.now() + remaining;
    reset.hidden = false;
    start.textContent = "Pause";
    show();
    timer = setInterval(() => {
      remaining = Math.max(0, until - Date.now());
      show();
      if (!remaining) {
        stop();
        start.textContent = "Draw again";
        news("Five minutes are up.");
      }
    }, 200);
  };
}
function render(hash) {
  clearInterval(timer);
  timer = null;
  let [page, id, num] = hash.split("/"),
    i = streets[id] ? +id : 0,
    place = places.find((a) => a[0] === page);
  main.className = place ? "inside" : "front";
  main.innerHTML = place
    ? "<header>" +
      logo +
      '</header><section class="content">' +
      { streets: () => archive(i, +num), walk, lesson, add: () => add(i) }[page]() +
      "</section>"
    : home();
  sizeName();
  main.querySelectorAll("[data-art]").forEach((c) => illustrate(c, ...c.dataset.art.split(",").map(Number)));
  if (page === "add") setupForm();
  if (page === "lesson") setupTimer();
  return { title: (place ? place[1] + " | " : "") + "Slow Lines", focus: main.querySelector("h2,h1") };
}
let go;
document.fonts.load('900 100px "Londrina Solid"').then(() => {
  go = routes(render);
});

function sizeName() {
  const place = main.classList.contains("inside");
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = '900 100px "Londrina Solid"';
  const brand = main.querySelector("h1"),
    size = Math.min(place ? 54 : 108, innerWidth * (place ? 0.114 : 0.19), place ? 54 : innerHeight * 0.13);
  brand.style.minHeight = size * 0.98 + "px";
  brand.dataset.size = size;
  brand.style.width = Math.ceil((ctx.measureText("Slow Lines").width * size) / 100 + 24) + "px";
}
let lastWidth = innerWidth;
addEventListener("resize", () => {
  if (lastWidth === innerWidth || !main.querySelector("header")) return;
  lastWidth = innerWidth;
  main.querySelector(".brand").outerHTML = logo;
  sizeName();
});
