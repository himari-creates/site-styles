// Hand-inked plates. Coordinates are in printer's points.
function plate(canvas, s, scale = 2) {
  let seed = (s?.id || 0) + 51;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const w = s ? 230 : 360,
    h = s ? 262 : 176;
  canvas.width = w * scale;
  canvas.height = h * scale;
  const c = canvas.getContext('2d'),
    brown = '#452c19',
    black = '#291b11';
  c.scale(scale, scale);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  function draw(p, f, l, t = 1) {
    if (f) {
      c.fillStyle = f;
      c.fill(p);
    }
    if (l) {
      c.lineWidth = t;
      c.strokeStyle = l;
      c.stroke(p);
    }
  }
  const path = (d, ...a) => draw(new Path2D(d), ...a);
  function oval(x, y, a, b, f, l, t, r = 0) {
    let p = new Path2D();
    p.ellipse(x, y, a, b, r, 0, Math.PI * 2);
    draw(p, f, l, t);
  }
  function group(x, y, r, k, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(k, k);
    fn();
    c.restore();
  }
  function grad(x, y, a, b, ...colors) {
    let g = c.createLinearGradient(x, y, a, b);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function leaf(x, y, r, k, tint = '#768044') {
    group(x, y, r, k, () => {
      path(
        'M0 0 Q-20 -6 -13 -36 Q-9 -54 3 -71 C2 -57 22 -49 15 -25 Q12 -7 0 0',
        grad(-15, 0, 16, 0, '#a09953', tint, '#424c23'),
        brown,
        1.1,
      );
      c.clip(new Path2D('M0 0 Q-20 -6 -13 -36 Q-9 -54 3 -71 C2 -57 22 -49 15 -25 Q12 -7 0 0'));
      path('M0 4 Q-4 -33 3 -69', null, '#eee09e', 1.6);
      for (let i = 1; i < 32; i++) {
        let y = i * 2,
          d = 14 * Math.sin((Math.PI * (y + 1)) / 69) ** 0.66;
        for (let j of [-1, 1])
          path(
            'M' +
              (y / 25 - 1.6) +
              ' ' +
              -y +
              ' q' +
              j * d * 0.75 +
              ' -4 ' +
              j * d * 0.94 +
              ' ' +
              (-6 - rand() * 6),
            null,
            i % 4 ? '#302d16a8' : '#f2da88a8',
            0.45 + rand() * 0.4,
          );
      }
      path('M0 5 Q-5 -33 3 -69', null, brown, 0.8);
    });
  }
  function berry(x, y, k, col = '#ae321c') {
    group(x, y, 0, k, () => {
      oval(0, 0, 7, 7, grad(-4, -5, 5, 6, '#e69a50', col, '#6e1c0f'), brown, 1);
      oval(-2, -3, 2, 1, '#ffe5ac');
      oval(2, 1, 1.2, 1, brown);
      for (let i = 0; i < 6; i++) path('M-4 ' + (i - 2) + 'q2 5 8 3', null, '#44160788', 0.48);
    });
  }
  function sprig() {
    path('M-18 27 Q94 142 341 109 Q139 153 -18 32', '#78653b', brown, 1.3);
    for (let [x, y, r, k] of [
      [41, 77, 0.32, 1.08],
      [61, 87, 2.5, 1.34],
      [91, 95, 0.72, 1.39],
      [124, 107, 2.18, 1.05],
      [161, 114, 0.9, 1.29],
      [207, 116, 2.09, 1.08],
      [240, 118, 1.06, 1],
      [284, 114, 1.38, 0.94],
      [10, 50, 2.95, 1.45],
      [146, 109, 0.16, 0.72],
      [72, 89, -0.32, 0.88],
    ])
      leaf(x, y, r, k);
    for (let [x, y, r, k] of [
      [105, 99, -0.88, 1.15],
      [176, 114, -1.66, 0.9],
      [245, 116, -1.35, 0.73],
      [19, 56, -0.87, 1],
    ]) {
      group(x, y, r, k, () => {
        path('M0 0 Q-12 22 1 66', null, brown, 2);
        for (let i = 0; i < 13; i++)
          berry(
            -5 + ((i % 3) - 1) * 9 + rand() * 4 + i * i * 0.045,
            15 + i * 4 + rand() * 3,
            0.84 + rand() * 0.3,
          );
      });
    }
  }
  if (!s) {
    sprig();
    return;
  }
  const { color, type } = s;
  function grain(x, y, r, k, col = color, kind = type) {
    group(x, y, r, k, () => {
      if (kind === 'star') {
        for (let i = 0; i < 8; i++)
          group(0, 0, i * 0.785, 0.84 + rand() * 0.25, () => {
            path(
              'M0 0 Q-11 -10 0 -25 Q12 -10 0 0',
              grad(-6, 0, 6, 0, '#48220c', '#c07536', '#662709'),
              black,
              1,
            );
            oval(0, -12, 2.7, 7, '#351b0b', '#e0a25d', 0.85);
            oval(0, -11, 2, 4, '#9a4821');
            oval(-1, -12, 0.6, 2, '#ffc47b');
          });
        oval(0, 0, 3, 3, brown, black);
      } else if (kind === 'pod' || kind === 'seed') {
        oval(0, 0, 6, 13, col, brown, 0.9);
        for (let i = -2; i <= 2; i++)
          path('M0 -13 Q' + i * 5 + ' -2 0 13', null, i < 0 ? '#fcf2acaa' : '#332609aa', 1.1);
      } else if (kind === 'stick') {
        path(
          'M-6 -29L6 -29L6 28L-6 28Z',
          grad(-6, 0, 6, 0, '#59200d', '#d08a47', '#853417', '#491d0f'),
          black,
          0.9,
        );
        for (let i = 0; i < 8; i++) {
          let a = rand() * 12 - 6;
          path('M' + a + ' -27v' + rand() * 51, null, '#39180488', 0.7);
        }
        oval(0, 27, 6, 3, '#431909', '#ce7d44', 1);
        oval(0, 27, 3, 1.2, null, '#bc6c31', 0.7);
      } else if (kind === 'pepper') {
        oval(0, 0, 6, 6, col, black, 0.8);
        oval(-2, -2, 2, 1, '#fbd89a77');
        for (let i = 0; i < 9; i++) oval(rand() * 8 - 4, rand() * 8 - 4, 1, 0.65, '#120e0aaa');
      } else if (kind === 'thread') {
        path('M0 0q-3 -10 5 -19t1 -18', null, col, 1.2);
      } else if (kind === 'herb') {
        path('M-4 0L-2 -6L4 -4L3 4L-3 6Z', col, '#30220977', 0.65);
        path('M-2 -5L2 3', null, '#ffe99a80', 0.7);
      } else oval(0, 0, 1.2, 0.85, col);
    });
  }
  for (let i = 0; i < 23; i++) oval(122 + i * 0.93, 233, 97 - i * 1.6, 16 - i * 0.46, '#4e240b0b');
  const body =
    'M59 38 L59 51 C59 61 33 60 33 82 L33 218 Q33 233 47 235 Q114 245 183 235 Q197 233 197 218 L197 82 C197 60 171 61 171 51 L171 38Z';
  path(
    body,
    grad(33, 0, 197, 0, '#938457', '#fff9da99', '#a59a7666', '#f5f1cb88', '#837657aa'),
    black,
    1.9,
  );
  c.save();
  c.clip(new Path2D(body));
  let fill =
    'M39 80 Q55 67 84 72 T145 69 Q181 65 191 79 L191 218 Q191 227 180 228 Q115 236 50 228 Q39 227 39 218Z';
  if (!s.empty) path(fill, color, brown, 1.4);
  c.save();
  c.clip(new Path2D(fill));
  function contents(kind, col) {
    if (kind === 'stick') {
      for (let i = 0; i < 13; i++) grain(44 + i * 12, 151, (rand() - 0.5) * 0.24, 3.1, col, kind);
    } else if (kind !== 'powder') {
      for (
        let i = 0;
        i < (kind === 'thread' ? 650 : kind === 'herb' ? 460 : kind === 'star' ? 42 : 175);
        i++
      )
        grain(36 + rand() * 160, 68 + rand() * 169, rand() * 6.28, 0.7 + rand() * 0.68, col, kind);
    }
  }
  if (s.layers) {
    let y = 232;
    for (let a of s.layers) {
      c.fillStyle = a.color;
      c.fillRect(34, (y -= a.height), 165, a.height + 1);
    }
  } else contents(type, color);
  for (let i = 0; i < (s.empty ? 0 : 6200); i++) {
    let x = 34 + rand() * 160,
      y = 67 + rand() * 168;
    if (y > 111 && y < 195 && x > 55 && x < 175) continue;
    c.fillStyle = rand() < 0.51 ? '#220e0070' : '#ffec9b50';
    c.fillRect(x, y, 0.3 + rand() * 1.6, 0.3 + rand() * 1.2);
  }
  c.restore();
  path(
    body,
    grad(
      33,
      0,
      197,
      0,
      '#140c00aa',
      '#fff4c929',
      '#fff4c900',
      '#ffffff10',
      '#30180011',
      '#19080064',
      '#261902ac',
    ),
  );
  for (let i = 0; i < 80; i++) {
    let x = rand() * 164 + 33;
    path('M' + x + ' 65l-1 ' + (80 + rand() * 100), null, '#35270c31', rand() * 0.85);
  }
  path('M38 217 V83 Q38 70 55 64 M45 225 Q91 236 173 230 M190 92 V212', null, '#fff9ddbb', 2);
  path('M48 203V86Q48 77 63 71 M55 76V93', null, '#ffffefa3', 5);
  path('M181 82V218 M187 81V211 M42 89V215', null, '#fffbd260', 2);
  path(
    'M36 221Q39 232 54 232 Q132 242 188 230 M59 52 Q118 60 171 52 M56 56 Q123 63 175 56',
    null,
    brown,
    1.5,
  );
  c.restore();
  // Cork, printed grain and rolled glass lip
  path(
    'M53 12 Q111 3 177 12 L172 43H58Z',
    grad(52, 0, 176, 0, '#84512a', '#e8b875', '#c5884b', '#ad6e34', '#684021'),
    black,
    1.6,
  );
  for (let i = 0; i < 590; i++)
    oval(
      56 + rand() * 118,
      12 + rand() * 24,
      rand() * 2,
      0.2 + rand() * 0.7,
      i % 4 ? '#411e0b85' : '#fff0a566',
    );
  oval(115, 12, 62, 6.5, '#d9a96a', brown, 1.5);
  for (let i = 0; i < 130; i++) {
    let x = rand() * 118 - 59;
    oval(
      115 + x,
      12 + (rand() - 0.5) * 11 * Math.sqrt(1 - (x * x) / 3600),
      1.8 * rand(),
      0.55,
      '#603814a6',
    );
  }
  path(
    'M49 36Q50 32 57 32Q115 37 173 32Q181 32 181 37V45 Q181 51 172 51 Q115 57 55 51Q49 51 49 45Z',
    grad(49, 0, 181, 0, '#917345', '#fff6d9', '#ae996c', '#e1ce9f', '#826339'),
    black,
    1.5,
  );
  path('M51 43Q114 51 180 43M51 47Q115 55 178 47', null, '#382711aa', 1.4);
  path('M54 36Q116 42 175 36M63 39H80', null, '#fffce8', 2.4);
  function label(d, f, l, t) {
    group(115, 149, 0, d, () => path('M-60 -48Q0 -43 60 -48V48Q0 55 -60 48Z', f, l, t));
  }
  label(1, grad(-60, 0, 60, 0, '#c8aa72', '#f5e4b9', '#fff0c9', '#eddaaa', '#bc985f'), brown, 1.3);
  label(0.926, null, '#773d24', 1.2);
  label(0.883, null, '#773d24', 0.55);
  group(115, 151, 0, 0.95, () => {
    if (s.layers) {
      leaf(-7, 16, -0.64, 0.59);
      leaf(-8, 20, 0.29, 0.78);
      leaf(-9, 22, 1, 0.7);
      for (let i = 0; i < 7; i++) berry(-11 + i * 4, 15 + Math.sin(i * 1.8) * 4, 0.7);
    } else if (/Turmeric|Ginger/.test(s.name)) {
      leaf(0, 11, 0.87, 0.77);
      leaf(-5, 12, -0.36, 0.7);
      for (let [x, y, r] of [
        [-12, 8, 0.25],
        [12, -4, 0.88],
        [14, 13, 1.4],
        [-21, 19, 1.18],
      ]) {
        group(x, y, r, 1, () => {
          oval(0, 0, 9, 19, '#bc7430', brown, 1.3);
          for (let i = -11; i < 16; i += 4) path('M-7 ' + i + ' q5 3 14 0', null, '#65320b', 0.8);
          oval(0, 14, 8, 5, color, brown);
          oval(0, 14, 6, 4, null, '#ffcf62', 1.2);
        });
      }
    } else if (type === 'star') {
      grain(-6, -2, 0.34, 1.5);
      grain(23, 16, 0.7, 0.75);
    } else if (type === 'stick') {
      leaf(-16, 16, 1.17, 0.89);
      grain(-8, 0, 0.53, 1.16);
      grain(4, 4, 0.64, 1.17);
      grain(16, 8, 0.64, 1);
    } else if (type === 'pod' || type === 'seed') {
      leaf(-24, 17, 0.48, 0.85);
      grain(-8, 5, 0.1, 1.62);
      grain(11, 7, 0.82, 1.6);
      grain(9, 22, 1.28, 1.15);
    } else if (type === 'thread') {
      for (let i = -2; i <= 2; i++)
        group(-3, 23, i * 0.43, 0.9, () => {
          oval(0, -28, 11, 30, '#aa82b1', brown);
          for (let j = -3; j <= 3; j++) path('M0 0Q' + j * 6 + ' -33 0 -57', null, '#503362', 0.65);
        });
      for (let i = 0; i < 6; i++) grain(0, 14, rand() * 1.6 - 0.8, 1.45, '#b42813');
    } else if (/paprika|chili|cayenne|ancho|chipotle|aleppo/i.test(s.name)) {
      leaf(11, -10, -1.25, 0.64);
      path('M-34 30C-1 25 -12 -23 18 -18C53 -9 14 32 -34 30', '#b73719', brown, 1.5);
      path('M-34 30Q12 24 25 -11M-22 28Q12 23 27 -6', null, '#641907', 1.3);
      path('M-6 13Q10 -17 17 -12', null, '#f69357', 2);
      path(
        'M6 -12Q9 -21 21 -18Q23 -31 35 -32L36 -29Q24 -27 26 -16L31 -6L20 -12L15 -8L16 -14Z',
        '#687434',
        brown,
      );
    } else {
      leaf(-12, 28, -0.42, 0.77);
      leaf(-7, 15, 0.81, 0.93);
      leaf(-4, 20, 1.46, 0.72);
      if (type !== 'herb')
        for (let i = 0; i < 8; i++) grain(-8 + (i % 2) * 10, 27 - i * 6, i, 0.85, color, 'pepper');
    }
  });
  for (let i = 0; i < 600; i++) {
    let x = rand() * 160 + 35,
      y = rand() * 158 + 70;
    oval(x, y, 0.6, 0.45, '#4e220e38');
  }
  if (s.layers) return;
  for (
    let i = 0;
    i < (type === 'powder' ? 700 : type === 'star' || type === 'stick' ? 2 : type === 'thread' ? 40 : 9);
    i++
  ) {
    let x = 163 + rand() * 42,
      y = 233 + rand() * 13;
    if (type === 'powder') {
      x += rand() * 38 - 19;
      y -= 14 * Math.exp(-((x - 183) ** 2) / 280) * rand();
    }
    if (type === 'stick') {
      x = 171 + i * 11;
      y = 231 + 11 * i;
    }
    if (type === 'star') {
      x = 164 + i * 36;
      y = 230 + i * 6;
    }
    oval(x + 2, y + 3, type === 'powder' ? 1 : 9, type === 'powder' ? 0.7 : 4, '#42200b25');
    grain(
      x,
      y,
      type === 'stick' ? 1.28 + i * 0.28 : rand() * 3,
      type === 'powder' ? rand() + 0.3 : 0.66 + rand() * 0.26,
      type === 'powder' && i % 4 === 1 ? '#64230699' : color,
    );
  }
}
