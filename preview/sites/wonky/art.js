// Broad strokes and broken hatch marks on a common grain.
const ink = '#211e20',
  red = '#e62919',
  blue = '#164ad0',
  gold = '#ffbd06',
  green = '#158044',
  purple = '#8235af',
  pink = '#ff647a',
  white = '#fffdf5',
  sky = '#54a8ed'
function wax(w, h, draw) {
  const c = document.createElement('canvas'),
    g = c.getContext('2d', { willReadFrequently: true })
  c.width = w * 2
  c.height = h * 2
  g.scale(2, 2)
  let seed = 778
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function line(d, col = ink, size = 7, fill) {
    const p = new Path2D(d)
    g.save()
    g.lineJoin = 'round'
    g.lineCap = 'round'
    if (fill) {
      g.save()
      g.clip(p)
      g.fillStyle = fill
      g.globalAlpha = fill === white ? 1 : 0.68
      g.fillRect(-w, -h, 3 * w, 3 * h)
      g.rotate(-0.64)
      g.strokeStyle = fill
      for (let i = -w; i < w * 2; i += 3 + rand() * 5) {
        g.globalAlpha = 0.26 + rand() * 0.7
        g.lineWidth = 3 + rand() * 10
        g.beginPath()
        g.moveTo(i, -h)
        g.lineTo(i + rand() * 45, 2 * h)
        g.stroke()
      }
      g.restore()
    }
    if (size) {
      g.strokeStyle = col
      for (let j = 0; j < 8; j++) {
        g.save()
        g.translate((rand() - 0.5) * size * 0.45, (rand() - 0.5) * size * 0.36)
        g.globalAlpha = j ? 0.32 : 0.78
        g.lineWidth = size * (0.62 + rand() * 0.38)
        g.stroke(p)
        g.restore()
      }
    }
    g.restore()
  }
  function oval(x, y, a, b, f = ink, s = 0, col = ink, angle = 0) {
    g.save()
    g.translate(x, y)
    g.rotate(angle)
    g.scale(1, b / a)
    line(
      'M' +
        a +
        ' 0A' +
        a +
        ' ' +
        a +
        ' 0 1 1 ' +
        -a +
        ' 0A' +
        a +
        ' ' +
        a +
        ' 0 1 1 ' +
        a +
        ' 0',
      col,
      s,
      f,
    )
    g.restore()
  }
  draw(line, oval, g, rand)
  const W = c.width,
    H = c.height,
    img = g.getImageData(0, 0, W, H),
    src = img.data,
    out = g.createImageData(W, H)
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4,
        j =
          i +
          4 *
            (Math.round((rand() - 0.5) * 4 + Math.sin(y * 0.29) * 0.9) +
              W * Math.round((rand() - 0.5) * 4 + Math.sin(x * 0.21)))
      if (!src[j + 3]) continue
      let tooth = rand(),
        v = rand() * 30 - 17 + 8 * Math.sin((x + y * 0.63) * 0.29)
      for (let k = 0; k < 3; k++) out.data[i + k] = src[j + k] + v
      out.data[i + 3] =
        src[j + 3] * (tooth < 0.078 ? tooth * 7 : 0.81 + 0.25 * rand())
    }
  g.putImageData(out, 0, 0)
  return c
}
function runner(l, o, g) {
  // Wind, far legs, tail
  l(
    'M894 345Q978 339 995 268Q1005 236 1018 251C1044 293 970 370 907 376',
    ink,
    8,
    ink,
  )
  l('M1001 226l16 -24M1041 250l32 -17M1030 233l22 -26', blue, 6)
  l(
    'M470 411Q462 464 394 489C383 518 347 507 357 484Q362 474 382 472L409 412M815 413Q864 466 930 464Q958 454 958 477Q955 496 933 490Q848 510 778 431',
    ink,
    8,
    ink,
  )
  // Too long by about three feet
  l(
    'M388 312C512 346 651 302 788 321C852 328 911 304 930 363Q942 396 917 417L1014 451C1053 439 1064 479 1035 483Q1017 488 1003 478L859 450C780 447 708 430 628 444Q539 455 452 435L335 468Q315 484 296 466C280 440 305 425 328 438L395 392Z',
    ink,
    9,
    white,
  )
  l(
    'M580 326C592 344 581 376 623 381C673 394 684 344 702 321Q629 323 580 326M815 326C779 347 777 406 819 400Q849 401 860 374Q878 354 917 345Q901 312 815 326',
    ink,
    4,
    ink,
  )
  o(728, 398, 24, 19, ink, 0, ink, -0.35)
  l('M990 466l8 -17M319 463l-4 -11M1028 480l-2 -11', ink, 4)
  // Scarf
  l('M429 337Q491 293 562 284L531 310L571 320Q512 334 440 367Z', ink, 6, red)
  l('M453 340Q509 312 532 310', '#a31f12', 4)
  // Silhouette, muzzle and ear
  l(
    'M440 334C437 277 405 235 350 243Q308 244 279 308L191 317C174 357 209 404 277 405Q325 403 349 393L391 420Q428 395 440 334Z',
    ink,
    9,
    white,
  )
  l(
    'M385 265C429 241 481 232 511 255Q532 284 483 303Q444 318 405 293Z',
    ink,
    8,
    ink,
  )
  l('M418 271q42 -22 78 -12', '#545053', 4)
  l('M286 303Q306 245 349 247L328 292Q309 312 286 303', ink, 4, ink)
  o(313, 294, 17, 20, white, 4)
  o(355, 287, 19, 23, white, 5)
  o(306, 298, 7, 10)
  o(349, 291, 8, 11)
  o(189, 322, 34, 26, ink, 5, ink, 0.27)
  l('M171 314q8 -10 23 -6', white, 5)
  l('M241 397Q286 398 328 352Q324 396 287 404Z', ink, 5, ink)
  l('M298 383C333 398 295 464 271 434Q263 421 279 398Z', ink, 6, pink)
  l('M299 400l-12 20', '#b52435', 3)
  l('M320 347q9 1 14 12', ink, 5)
  for (let [x, y] of [
    [234, 351],
    [250, 363],
    [266, 344],
  ])
    o(x, y, 3, 3)
  l('M433 313Q420 379 368 408L388 427Q451 392 458 328Z', ink, 6, red)
  o(412, 431, 17, 18, gold, 5)
  l('M413 426l-1 9', ink, 3)
}
function poster(mobile = false) {
  return wax(mobile ? 1030 : 1200, mobile ? 850 : 565, (l, o, g, r) => {
    g.save()
    if (mobile) {
      g.translate(-202, 167)
      g.scale(1.135, 1.25)
    }
    // Each letter is drawn with the broad end, then retraced.
    const letters = [
      ['M208 43L261 213L303 87L361 199L392 25', red],
      ['M485 40C391 33 393 230 487 212C573 207 550 23 481 41', blue],
      ['M596 206L585 32L707 199L699 25', gold],
      ['M777 42L765 214M877 45L774 129L875 210', green],
      ['M912 24L970 122L1042 34M970 122L955 210', purple],
    ]
    for (const [p, color] of letters) {
      l(p, color, 39)
      for (let i = 0; i < 14; i++) {
        g.save()
        g.translate(r() * 40 - 20, r() * 25 - 13)
        l(p, color, 1 + r() * 3)
        g.restore()
      }
    }
    g.restore()
    g.save()
    if (mobile) g.translate(40, -2)
    // Sun and cloud
    o(100, 123, 50, 48, gold, 6, gold)
    for (let i = 0; i < 12; i++) {
      g.save()
      g.translate(100, 123)
      g.rotate(i * 0.524)
      l('M66 0l' + (16 + r() * 18) + ' 3', gold, 6)
      g.restore()
    }
    o(85, 115, 4, 6)
    o(114, 113, 4, 6)
    l('M86 134q16 20 31 -3', ink, 4)
    g.restore()
    g.save()
    if (mobile) {
      g.translate(-855, -99)
      g.scale(1.55, 1.55)
    }
    l(
      'M1052 158C1023 142 1044 105 1070 117C1080 72 1134 84 1136 120C1176 106 1190 158 1154 161Q1096 158 1052 158Z',
      sky,
      6,
    )
    g.restore()
    if (mobile) {
      g.translate(0, 206)
      g.scale(0.858, 1.115)
    }
    // Grass, ground shadow
    for (let i = 0; i < 43; i++) {
      let x = 10 + r() * 1070,
        y = 521 + r() * 25
      l(
        'M' + x + ' ' + y + 'q55 -9 ' + (20 + r() * 100) + ' -5',
        i % 3 ? '#76b934' : '#3e9939',
        2 + r() * 5,
      )
    }
    for (let x of [24, 60, 175, 243, 504, 565, 748, 820, 1080, 1150]) {
      g.save()
      g.translate(x, 524 + r() * 15)
      g.rotate(r() * 0.4 - 0.2)
      l('M-17 -21L0 0L3 -29M1 -2L19 -18', green, 5)
      g.restore()
    }
    for (let x of [202, 1096, 1149]) {
      g.save()
      g.translate(x, x === 1096 ? 424 : 470)
      l('M0 0q-6 28 3 58M0 36l-21 -17 19 12 18 -17', green, 5)
      for (let i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3)
        o(14, 0, 12, 7, x === 1096 ? red : blue)
      }
      o(0, 0, 10, 10, gold)
      g.restore()
    }
    runner(l, o, g)
    l('M137 295C94 279 82 231 121 245C139 210 169 245 137 295Z', red, 5, red)
    l('M959 384l99 5M994 359l102 -5M1084 385l30 1M545 481l121 -6', sky, 5)
    o(101, 463, 44, 44, '#b2ce1e', 6)
    l('M63 440q46 12 42 66M96 420q1 36 48 48', white, 6)
    l('M49 392l-17 -25M68 385l-3 -30M35 409l-25 -12', red, 5)
  })
}
const cache = {}
function portrait(i) {
  if (cache[i]) return cache[i]
  const art = wax(480, 345, (l, o, g, r) => {
    const eye = (x, y, a = 14) => {
      o(x, y, a, a * 1.2, white, 4)
      o(x - 3, y + 2, a * 0.46, a * 0.6)
    }
    const feet = (x, y, d = 40) => {
      for (let j = 0; j < 4; j++) {
        l(
          'M' + (x + j * d) + ' ' + y + 'l' + (j % 2 ? 9 : -8) + ' 55h-19',
          ink,
          7,
        )
      }
    }
    const heart = (x, y) => {
      g.save()
      g.translate(x, y)
      l('M0 16C-55 -21 -8 -32 0 -12C21 -43 42 -10 0 16Z', red, 4, red)
      g.restore()
    }
    if (i === 0) {
      g.scale(0.48, 0.65)
      g.translate(-113, -95)
      runner(l, o, g)
      return
    }
    if (i === 1 || i === 10) {
      g.translate(234, 170)
      g.rotate(i === 1 ? -0.16 : 0.2)
      const col = i === 1 ? '#ff9325' : '#9575d9'
      l(
        'M-103 -47L-131 -135L-42 -91Q10 -103 51 -85L132 -127L105 -19Q170 126 12 126Q-167 134 -103 -47Z',
        ink,
        8,
        col,
      )
      l('M-110 -105l16 53 28 -27M105 -95l-18 53 -21 -29', ink, 4, pink)
      o(38, -21, 44, 50, i === 1 ? white : ink)
      eye(-53, -21, 18)
      eye(44, -18, 26)
      o(0, 52, 81, 55, white, 3)
      o(-8, 21, 31, 18)
      l('M-7 26v41Q-30 97 -54 58M-7 67Q26 97 44 55', ink, 6)
      if (i === 10) {
        l('M-85 -24h164', blue, 9)
        o(-50, -20, 45, 39, '#66c6ee', 8, blue)
        o(50, -20, 45, 41, '#66c6ee', 8, blue)
      }
      heart(168, -72)
      return
    }
    if (i === 2 || i === 9) {
      feet(156, 212, 66)
      l(
        'M100 177C109 103 389 120 398 171Q426 257 261 245Q88 258 100 177Z',
        ink,
        7,
        i === 2 ? gold : sky,
      )
      l('M396 177c72 -13 45 -86 17 -59q-20 26 29 19', ink, 9)
      o(130, 121, 79, 82, i === 2 ? gold : sky, 7)
      o(183, 105, 31, 65, ink, 4, ink, -0.3)
      eye(84, 108)
      eye(125, 100)
      o(55, 140, 25, 19)
      l('M67 165q22 26 50 -7', ink, 5)
      if (i === 9) l('M72 51L83 8L168 49Z', red, 5, red)
      else {
        for (let x of [245, 294, 343]) l('M' + x + ' 162l-15 46', red, 12)
      }
      return
    }
    if (i === 3 || i === 7) {
      let col = i === 3 ? '#f894ae' : '#99cdf8'
      g.translate(240, 166)
      g.rotate(i === 3 ? 0.12 : -0.19)
      for (let j = 0; j < 15; j++) {
        let t = (j * 6.28) / 15
        o(123 * Math.cos(t), 104 * Math.sin(t), 45, 43, col, 6)
      }
      o(0, 0, 138, 113, col)
      eye(-62, -22, 30)
      eye(51, -15, 21)
      o(-10, 15, 36, 23)
      l('M-11 39q-6 35 -49 18M-10 40q24 51 63 9', ink, 6)
      l('M3 58q-2 78 36 43l2 -27', ink, 6, red)
      if (i === 7) l('M-89 -106l28 -44 44 29 49 -33 32 49Z', ink, 5, gold)
      return
    }
    if (i === 4 || i === 11) {
      feet(112, 238, 72)
      l(
        'M95 196L104 57L167 91L243 48L223 173Q420 125 379 246L98 251Z',
        ink,
        7,
        i === 4 ? green : '#c17e43',
      )
      l('M379 204l65 -95 -60 48', ink, 8)
      eye(132, 124)
      eye(192, 117)
      o(166, 152, 26, 15)
      l('M134 166q33 41 68 -6', ink, 4)
      l('M104 195l121 -7', red, 11)
      if (i === 11) heart(300, 210)
      else
        for (let x of [107, 190, 251, 337]) l('M' + x + ' 279v15h-14', blue, 15)
      return
    }
    if (i === 5) {
      l(
        'M109 194Q52 92 187 84Q318 56 346 143L424 173L385 241Q276 298 126 256Z',
        purple,
        9,
        '#c6a0f0',
      )
      l('M170 107Q88 2 53 72Q21 126 137 177Z', purple, 7, purple)
      eye(249, 123, 23)
      eye(297, 131)
      o(412, 172, 32, 21)
      l('M383 238q-95 23 -119 -42', ink, 6)
      heart(369, 66)
      return
    }
    if (i === 6) {
      l(
        'M138 269L173 115L147 31L215 69L294 31L276 90L429 149Q421 189 248 173L294 271Z',
        ink,
        7,
        '#de8c48',
      )
      o(423, 149, 26, 21)
      eye(213, 91)
      eye(258, 85)
      l('M163 208l98 6', blue, 15)
      l('M274 147q13 21 46 13', ink, 6)
      l('M102 78l-30 -22M98 111l-48 7', gold, 8)
      return
    }
    feet(135, 218, 65)
    for (let j = 0; j < 75; j++) {
      let t = j * 0.7
      o(
        235 + 110 * Math.cos(t) * r(),
        166 + 76 * Math.sin(t) * r(),
        52,
        47,
        ink,
        3,
        ink,
      )
    }
    eye(181, 138, 30)
    eye(275, 146, 24)
    o(221, 188, 31, 18, '#e69580')
    l('M180 208q50 50 99 -2', white, 6)
    heart(397, 80)
  })
  return (cache[i] = art.toDataURL('image/webp', 0.92))
}
