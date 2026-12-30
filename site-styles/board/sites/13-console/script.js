const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)]
const lessons = [
  [
    'note',
    'Give each note a letter and an octave. C4 is middle C. Try nudging it up a step.',
    'C4 E4 G4 C5',
  ],
  [
    'rest',
    'Leave a gap in beats. Half a beat is just enough to make the last note feel late.',
    'D4 F4 |0.5| A4',
  ],
  [
    'hold',
    'Stretch each note to a number of beats. Two gives the sound room to settle.',
    '2| C4 G4',
  ],
  [
    'chord',
    'Play a handful of pitches at once. Slide E4 down to D♯4 for a minor chord.',
    'C4 E4 G4',
  ],
  [
    'loop',
    'Repeat the line a set number of times. Three trips around make a good doorbell.',
    '3| G4 B4 D5',
  ],
  [
    'speed',
    'Multiply the pace of this line. At 2, two notes fit in the space of one.',
    '2| E4 G4 A4 B4',
  ],
  [
    'shift',
    'Move every pitch by the same number of semitones. Twelve takes you up an octave.',
    '7| C4 E4 G4',
  ],
  [
    'swing',
    'Pull the orange beats to the right to make them late. At 50 percent the beat walks straight.',
    '67| C4 E4 G4 E4',
  ],
  [
    'wave',
    'Drag the line to change its shape. Sine whistles, triangle hums and square buzzes.',
    'square| G3 D4 G4',
  ],
  [
    'gain',
    'Set the volume as a percentage. A quiet answer works well after a loud question.',
    '40| A4 G4 E4',
  ],
  [
    'fade',
    'Let each sound fall away over a number of beats. Long tails will overlap.',
    '2| C5 B4 G4',
  ],
  [
    'echo',
    'Drag the ripples apart to delay the softer copy. Short delays make a little crowd.',
    '0.75| C4 G4 C5',
  ],
]
const params = {
  rest: [0.25, 4, 0.25],
  hold: [0.25, 4, 0.25],
  loop: [1, 6, 1],
  speed: [0.5, 3, 0.25],
  shift: [-12, 12, 1],
  swing: [50, 80, 1],
  wave: ['sine', 'triangle', 'square', 'sawtooth'],
  gain: [10, 100, 5],
  fade: [0.25, 4, 0.25],
  echo: [0.25, 2, 0.25],
}
const names = 'C C♯ D D♯ E F F♯ G G♯ A A♯ B'.split(' '),
  pitches = Array.from(
    { length: 49 },
    (_, i) => names[i % 12] + (3 + Math.floor(i / 12)),
  )
let bpm = 112,
  clips = [],
  timer,
  active,
  ctx,
  bus,
  frames = [],
  raf,
  scrollYBefore = 0
try {
  ;({ clips, bpm } = JSON.parse(localStorage.bleep13))
} catch {}
function save() {
  try {
    localStorage.bleep13 = JSON.stringify({ bpm, clips })
  } catch {}
  $('#song b').textContent = clips.length
}
function announce(s) {
  clearTimeout(timer)
  $('#toast').textContent = s
  $('#toast').className = 'show'
  timer = setTimeout(() => ($('#toast').className = ''), 1550)
}
function tempo(n, input) {
  if (active) stop()
  bpm = Math.max(50, Math.min(200, Math.round(n)))
  $('#dial').style.setProperty('--angle', (bpm - 50) * 1.8 - 135 + 'deg')
  input.setAttribute('aria-valuetext', bpm + ' BPM')
  $('output').textContent = bpm + ' BPM'
  save()
}
function scrub(el, get, set) {
  let down, origin, moved
  el.onpointerdown = (e) => {
    if (e.button !== 0) return
    el.setPointerCapture(e.pointerId)
    down = e.clientX
    origin = get()
    moved = false
  }
  el.onpointermove = (e) => {
    if (down == null) return
    let delta = Math.round(
      (e.clientX - down) / 13,
    )
    if (delta || moved) {
      moved = true
      set(origin + delta)
    }
  }
  el.onlostpointercapture = () => (down = null)
  el.onkeydown = (e) => {
    let dir = { ArrowRight: 1, ArrowUp: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]
    if (dir) {
      e.preventDefault()
      set(get() + dir)
    }
  }
  el.onclick = (e) => {
      if (!e.detail || !moved) set(get() + 1, true)
    }
}
adjust($('#dial'), 'Tempo in beats per minute', tempo, {
  min: 50, max: 200, value: bpm,
  at(x, y) {
    const angle = Math.atan2(x - .5, .5 - y) * 180 / Math.PI
    return (angle + 135) / 270
  },
})
function model(i) {
  let [, , pattern] = lessons[i]
  return { i, values: pattern.replaceAll('|', ' ').trim().split(/ +/) }
}
let examples = lessons.map((_, i) => model(i))
function add(m, index = clips.length) {
  clips.splice(index, 0, { i: m.i, values: [...m.values] })
  if (!$('#studio').hidden) {
    stop()
    render(index)
  } else position = 0
  save()
  announce('Added ' + lessons[m.i][0] + ' to My song')
}
function scrap(m, supply = false) {
  const w = lessons[m.i][0],
    node = document.createElement('div')
  node.className = 'scrap'
  node.innerHTML =
    '<div class="torn"><div class="grip" title="Drag to the tape"></div><button class="preview" aria-label="Play ' +
    w +
    '"><span class="play"></span></button><div><div class="code"></div><div class="hint"></div></div><button class="add" aria-label="Add ' +
    w +
    ' to My song">+</button></div>'
  if (!supply)
    node.querySelector('.hint').textContent =
      m.i === 0
        ? 'Drag sideways to tune a note'
        : m.i === 1
          ? 'Drag the dots to another scrap to pair them.'
          : ''
  node.model = m
  let code = node.querySelector('.code'),
    play = node.querySelector('.preview')
  play.onclick = () => perform(play, [node])
  node.querySelector('.add').onclick = () => add(m)
  function word(s) {
    let b = document.createElement('strong')
    b.textContent = s
    code.append(b, ' ')
  }
  if (w !== 'rest') word(w)
  m.values.forEach((s, i) => {
    let pitch = pitches.includes(s),
      v = document.createElement('button'),
      range = pitch ? pitches : params[w]
    if (w === 'rest' && i === 0) word('note')
    if (w === 'rest' && i === 2) {
      code.append(document.createElement('br'))
      word('rest')
    }
    if (w === 'rest' && i === 3) word('note')
    let options =
      pitch || w === 'wave'
        ? range
        : Array.from({ length: 1 + (range[1] - range[0]) / range[2] }, (_, j) =>
            String(range[0] + range[2] * j),
          )
    v.className = 'value'
    v.textContent = s
    v.title = 'Drag sideways or use the direction keys'
    scrub(
      v,
      () => options.indexOf(m.values[i]),
      (n, wrap) => {
        let value =
          options[
            wrap
              ? n % options.length
              : Math.min(options.length - 1, Math.max(0, n))
          ]
        if (value === m.values[i]) return
        m.values[i] = v.textContent = value
        if (!supply) diagram(m.i)
        if (active) stop()
        if (pitch && ctx?.state === 'running') audition(value)
      },
    )
    code.append(v, ' ')
    if (i === 0 && !pitch && w !== 'rest') {
      code.append(document.createElement('br'))
      word('note')
    }
  })
  drag(node, m, supply)
  return node
}
function drag(node, m, supply) {
  let handle = node.querySelector('.grip'),
    ghost
  handle.onpointerdown = (e) => {
    handle.setPointerCapture(e.pointerId)
    ghost = node.cloneNode(true)
    ghost.inert = true
    ghost.classList.add('ghost')
    ghost.style.width = node.offsetWidth + 'px'
    document.body.append(ghost)
    handle.onpointermove(e)
  }
  handle.onpointermove = (e) => {
    if (!ghost) return
    ghost.style.left = e.clientX - node.offsetWidth / 2 + 'px'
    ghost.style.top = e.clientY - 28 + 'px'
    $('#song').classList.toggle('target', !supply)
    $('#path').classList.toggle('over', supply)
    all('.receiving').forEach((el) => el.classList.remove('receiving'))
    let over = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest('.scrap')
    if (over && over !== node) over.classList.add('receiving')
  }
  handle.onlostpointercapture = () => {
    ghost?.remove()
    ghost = null
    all('.receiving').forEach((el) => el.classList.remove('receiving'))
    $('#song').classList.remove('target')
    $('#path').classList.remove('over')
  }
  handle.onpointerup = (e) => {
    let target = document.elementFromPoint(e.clientX, e.clientY)
    if (!supply) {
      if (target?.closest('#song')) add(m)
      else {
        let other = target?.closest('article .scrap')
        if (other && other !== node) {
          add(other.model)
          add(m)
          announce('Added both scraps to My song')
        }
      }
    } else {
      if (target?.closest('#path')) add(m, dropIndex(e.clientX))
    }
  }
}
lessons.forEach(([w, t], i) => {
  let key = document.createElement('button'),
    a = document.createElement('article')
  key.className = 'cap'
  key.style.animationDelay = i * 30 + 'ms'
  key.innerHTML = '<i></i><span>' + w + '</span>'
  key.onclick = () => {
    a.scrollIntoView({
      behavior: 'instant',
      block: 'center',
    })
    a.querySelector('button').focus({ preventScroll: true })
    light(i)
  }
  $('nav').append(key)
  a.className =
    w + ' ' + ([3, 7, 8, 11].includes(i) ? 'spread' : i ? 'short' : 'intro')
  a.innerHTML = '<div class="copy"><h2>' + w + '</h2><p>' + t + '</p></div>'
  a.append(scrap(examples[i]))
  $('#lessons').append(a)
  if (a.classList.contains('spread')) {
    const d = document.createElement('button')
    d.className = 'diagram'
    d.setAttribute(
      'aria-label',
      i === 3 ? 'Play these pitches together' : 'Drag to change ' + w,
    )
    a.append(d)
    if (i === 3) d.onclick = () => a.querySelector('.preview').click()
    else {
      const param = a.querySelector('.value')
      let options =
        i === 8
          ? params.wave
          : i === 7
            ? Array.from({ length: 31 }, (_, j) => String(50 + j))
            : Array.from({ length: 8 }, (_, j) => String((j + 1) / 4))
      scrub(
        d,
        () => options.indexOf(param.textContent),
        (n, wrap) => {
          let next =
            options[
              wrap
                ? n % options.length
                : Math.max(0, Math.min(n, options.length - 1))
            ]
          if (active) stop()
          examples[i].values[0] = param.textContent = next
          diagram(i)
        },
      )
    }
    diagram(i)
  }
})
function light(i) {
  all('nav i').forEach((el, j) => el.classList.toggle('lit', j === i))
}
light(0)
$('#top').onclick = () => {
  scrollTo({ top: 0, behavior: 'instant' })
  $('nav button').focus({ preventScroll: true })
}
function stop() {
  if (active === $('#perform')) {
    $('#perform span:last-child').textContent = 'Play'
    needles(0)
  }
  $('#run span:last-child').textContent = 'Play all'

  cancelAnimationFrame(raf)
  if (bus) {
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.008)
    let old = bus
    setTimeout(() => old.disconnect(), 80)
  }
  if (active) active.setAttribute('aria-pressed', 'false')
  active = null
  frames = []
  all('.playing,.on').forEach((e) => e.classList.remove('playing', 'on'))
  light(0)
}
// One timing map drives the audio, highlights and splice widths.
function score(m) {
  let { i, values } = m,
    w = lessons[i][0],
    v = values.find((x) => !pitches.includes(x)),
    p = +v,
    t = 0,
    events = []
  for (let r = 0; r < (w === 'loop' ? p : 1); r++) {
    let j = 0
    values.forEach((s, k) => {
      let midi = pitches.indexOf(s),
        d =
          w === 'hold'
            ? p
            : w === 'speed'
              ? 1 / p
              : w === 'swing'
                ? j % 2
                  ? 2 - p / 50
                  : p / 50
                : 1
      if (midi < 0) {
        if (w !== 'rest') return
        d = p
      }
      let length = w === 'fade' ? p : w === 'chord' ? 2 : d * 0.91
      let event = {
        t,
        k,
        length,
        highlight: w === 'chord' ? 2 : d,
        freq:
          midi < 0
            ? 0
            : 440 * 2 ** ((midi - 21 + (w === 'shift' ? p : 0)) / 12),
        type: w === 'wave' ? v : 'triangle',
        gain:
          w === 'gain'
            ? p * 0.002
            : w === 'chord'
              ? 0.102
              : w === 'wave'
                ? 0.09
                : 0.2,
      }
      events.push(event)
      if (w === 'echo') events.push({ ...event, t: t + p, gain: 0.08 })
      if (w !== 'chord') t += d
      j++
    })
    if (w === 'chord') t += 2
  }
  if (w === 'echo') t += p
  if (w === 'fade') t += Math.max(0, p - 1)
  return { events, duration: t }
}
function perform(btn, nodes, from = 0) {
  const was = active
  stop()
  if (was === btn || !nodes.length) return
  ctx ??= new AudioContext()
  ctx.resume()
  bus = ctx.createGain()
  bus.connect(ctx.destination)
  active = btn
  btn.setAttribute('aria-pressed', 'true')
  btn.classList.add('playing')
  const deck = btn.id === 'perform',
    beat = 60 / bpm,
    start = ctx.currentTime + 0.04 - from * beat
  if (deck) $('#perform span:last-child').textContent = 'Stop'
  if (btn.id === 'run') $('#run span:last-child').textContent = 'Stop'
  let offset = 0
  for (const node of nodes) {
    const { events, duration } = score(node.model),
      els = node.querySelectorAll('.value')
    for (const [eventIndex, e] of events.entries()) {
      const time = start + (offset + e.t) * beat,
        until = time + e.length * beat
      if (e.freq && until > ctx.currentTime + 0.015) {
        const osc = ctx.createOscillator(),
          g = ctx.createGain(),
          on = Math.max(time, ctx.currentTime)
        osc.type = e.type
        osc.frequency.value = e.freq
        g.gain.setValueAtTime(0, on)
        g.gain.linearRampToValueAtTime(
          e.gain * Math.exp((-5 * (on - time)) / (beat * e.length)),
          on + 0.01,
        )
        g.gain.exponentialRampToValueAtTime(0.0001, until)
        osc.connect(g).connect(bus)
        osc.start(on)
        osc.stop(until + 0.012)
      }
      frames.push([
        time,
        time + beat * e.highlight,
        els[deck ? eventIndex : e.k],
        node.model.i,
        node,
        e,
      ])
    }
    offset += duration
  }
  let last
  function tick() {
    let now = ctx.currentTime,
      at = Math.max(from, (now - start) / beat)
    if (at >= offset) {
      if (deck) seek(offset)
      stop()
      return
    }
    const cur = frames.filter((f) => f[0] <= now && f[1] > now)
    all('.on').forEach((el) => {
      if (!cur.some((f) => f[2] === el)) el.classList.remove('on')
    })
    if (deck) {
      seek(at)
      needles(
        cur.reduce(
          (sum, f) =>
            sum +
            (f[5].freq
              ? f[5].gain * Math.exp((-3 * (now - f[0])) / (f[5].length * beat))
              : 0),
          0,
        ),
      )
    }
    for (const f of cur) {
      f[2].classList.add('on')
      if (last !== f[4]) {
        last = f[4]
        light(f[3])
        if (btn.id === 'run') {
          const rect = last.getBoundingClientRect()
          if (rect.bottom > innerHeight - 15 || rect.top < 40)
            last.scrollIntoView({
              block: 'center',
              behavior: calm.matches ? 'instant' : 'smooth',
            })
        }
      }
    }
    raf = requestAnimationFrame(tick)
  }
  tick()
}
$('#run').onclick = (e) => perform(e.currentTarget, all('article .scrap'))
$('#meter').onclick = (e) =>
  perform(e.currentTarget, [
    ...all('article .scrap').slice(0, 1),
    $('article:nth-child(4) .scrap'),
  ])
const calm = matchMedia('(prefers-reduced-motion: reduce)'),
  canvas = $('canvas'),
  c = canvas.getContext('2d')
canvas.width = 1420
canvas.height = 540
const critter = [
  '      #######      ',
  '    ##       ##    ',
  '   #           #   ',
  '  #   #######   #  ',
  '  # ########### #  ',
  '  ###############  ',
  ' ###  #######  ### ',
  '####  #######  ####',
  '####  #######  ####',
  '###################',
  '#### ######### ####',
  ' ###  #######  ### ',
  '  ###   ###   ###  ',
  '   ####     ####   ',
  '     #########     ',
  '    ###     ###    ',
  '   ###       ###   ',
]
let visible = true,
  start = performance.now(),
  next
function draw(now) {
  let t = calm.matches ? 1.8 : (now - start) / 1000,
    playing = !!active
  c.clearRect(0, 0, 1420, 540)
  let lift = playing ? Math.round(Math.sin((t * bpm * Math.PI) / 30)) : 0
  for (let x = 0; x < 71; x++) {
    let n = x < 35 ? x : 70 - x,
      h = Math.round(
        (4 +
          13 * Math.exp(-((n - 10) ** 2) / 36) +
          6 * Math.sin(n * 0.53 + t * 0.75) ** 2 +
          2 * Math.cos(n * 2.2 + x) +
          Math.sin(t * 2 + n) * 1.7) *
          Math.min(1, 0.3 + t * 1.6),
      )
    for (let y = 0; y < 27; y++) {
      let row = y - 5 - lift,
        lit = false
      if (n < 23) lit = (y >= 24 - h && y <= 23) || y === 22 - h
      else if (x >= 26 && x <= 44) {
        lit = critter[row]?.[x - 26] === '#'
        if (t % 4.8 > 4.61 && row >= 6 && row <= 7 && x > 29 && x < 41)
          lit = true
      }
      c.beginPath()
      c.arc(x * 20 + 10, y * 20 + 10, 7.4, 0, Math.PI * 2)
      c.fillStyle = lit ? (n < 23 && y > 10 ? '#ff6923' : '#ffba45') : '#473027'
      c.fill()
    }
  }
  c.save()
  c.globalCompositeOperation = 'lighter'
  c.globalAlpha = 0.45
  c.filter = 'blur(11px)'
  c.drawImage(canvas, 0, 0)
  c.restore()
  if (visible && !calm.matches)
    next = setTimeout(() => requestAnimationFrame(draw), playing ? 60 : 125)
}
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting
  clearTimeout(next)
  if (visible) draw(performance.now())
}).observe(canvas)
draw(start + 350)
function audition(value, freq, type) {
  const tone = ctx.createOscillator(),
    gain = ctx.createGain(),
    now = ctx.currentTime
  tone.type = type || 'triangle'
  tone.frequency.value = freq || 440 * 2 ** ((pitches.indexOf(value) - 21) / 12)
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(0.13, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24)
  tone.connect(gain).connect(ctx.destination)
  tone.start()
  tone.stop(now + 0.25)
}
function diagram(i) {
  const el = all('article')[i].querySelector('.diagram')
  if (!el) return
  const values = examples[i].values,
    p = +values[0],
    ink = '#292623',
    red = '#db4820',
    green = '#197568'
  let art = '',
    height = 185
  if (i === 3) {
    height = 770
    values.forEach((s, k) => {
      const x = 50 + 64 * k,
        y = 480 - 198 * k
      art +=
        '<g transform="translate(' +
        x +
        ' ' +
        y +
        ')"><rect y="20" width="780" height="185" rx="22" fill="' +
        ink +
        '"/><rect width="780" height="185" rx="22" stroke="' +
        ink +
        '" stroke-width="8" fill="' +
        ['#ffb841', '#82d2bc', '#ff8153'][k] +
        '"/><text x="55" y="129" font-size="100">' +
        s +
        '</text>'
      for (let j = 0; j < 12; j++)
        art +=
          '<rect x="' +
          (310 + j * 35) +
          '" y="44" rx="7" width="23" height="94" fill="' +
          (j === pitches.indexOf(s) % 12 ? ink : '#fff7dc') +
          '"/>'
      art += '</g>'
    })
  } else if (i === 7) {
    art =
      '<path stroke="#b8ae96" stroke-width="2" stroke-dasharray="6 5" d="M0 142H1000"/>'
    for (let j = 0; j < 8; j++) {
      const x = 32 + j * 112 + (j % 2 ? (p - 50) * 2.24 : 0)
      art +=
        '<g transform="translate(' +
        x +
        ' 140) rotate(' +
        (j % 2 ? p - 50 : 0) +
        ')"><rect x="-13" y="-112" width="38" height="112" rx="16" fill="' +
        (j % 2 ? red : ink) +
        '"/><circle cy="-82" cx="6" r="8" fill="#fff5d8"/></g>'
    }
  } else if (i === 8) {
    art =
      '<path d="M0 92H1000" stroke="#8c896e" stroke-dasharray="8 8" stroke-width="2"/>'
    const pts = Array.from({ length: 1001 }, (_, j) => {
      const t = (j % 250) / 250,
        s = Math.sin(2 * Math.PI * t)
      return (
        j +
        ',' +
        (92 -
          68 *
            {
              sine: s,
              triangle: (2 * Math.asin(s)) / Math.PI,
              square: s >= 0 ? 1 : -1,
              sawtooth: 2 * t - 1,
            }[values[0]])
      )
    })
    art +=
      '<polyline fill="none" stroke="' +
      green +
      '" stroke-width="10" stroke-linejoin="round" points="' +
      pts.join(' ') +
      '"/>'
  } else {
    height = 190
    for (let j = 0; j < 7; j++) {
      const x = 25 + j * (98 + 20 * p),
        size = 66 - 6 * j
      art +=
        '<g transform="translate(' +
        x +
        ' 95)" fill="none" stroke="' +
        red +
        '" stroke-width="10" opacity="' +
        (1 - j * 0.139) +
        '"><path d="M0 -' +
        size +
        'Q' +
        size +
        ' 0 0 ' +
        size +
        '"/></g>'
    }
  }
  el.innerHTML =
    '<svg viewBox="0 0 1000 ' +
    height +
    '" aria-hidden="true" style="font-family:Plex;font-weight:700">' +
    art +
    '</svg>'
}
// The two VU scales share the same pivot as their needles.
all('.vu').forEach((g, k) => {
  let ticks = ''
  for (let j = 0; j <= 30; j++) {
    const a = (j - 15) * 3
    ticks +=
      '<path transform="rotate(' +
      a +
      ' 100 107)" stroke="' +
      (j >= 23 ? '#c63717' : '#38291b') +
      '" stroke-width="' +
      (j % 5 ? 1 : 2.5) +
      '" d="M100 12v' +
      (j % 5 ? 6 : 12) +
      '"/>'
  }
  g.innerHTML =
    '<svg viewBox="0 0 200 111"><g font-family="Plex" font-weight="700" font-size="11" fill="#372d21" text-anchor="middle">' +
    ticks +
    '<text x="52" y="55">−20</text><text x="82" y="38">−5</text><text x="127" y="40">0</text><text x="151" y="55" fill="#bf3417">+3</text><text x="100" y="74" font-size="16">VU</text></g><path class="needle" stroke="#cc3216" stroke-width="2.7" d="M100 107V14"/><circle cx="100" cy="110" r="14" fill="#342c22"/></svg>'
})
function needles(amp) {
  all('.needle').forEach(
    (n, k) =>
      (n.style.transform =
        'rotate(' +
        (-44 + Math.min(88, Math.sqrt(amp) * (k ? 166 : 191))) +
        'deg)'),
  )
}
needles(0)
const swatches = ['#ffdf84', '#9bdcc7', '#ffad85', '#ffeec9']
const stock = [model(7), model(3), model(11)]
stock.forEach((m, i) => {
  const node = scrap(m, true)
  node.style.setProperty('--plastic', swatches[i])
  $('#supply').append(node)
})
let position = 0,
  total = 0,
  offsets = [],
  unit
function seek(beat) {
  position = Math.max(0, Math.min(total, beat))
  $('#rail').style.transform = 'translate3d(' + -position * unit + 'px,0,0)'
  $('#tape').setAttribute('aria-valuenow', position.toFixed(2))
  const secs = Math.floor((position * 60) / bpm)
  $('#clock').textContent = [Math.floor(secs / 60), secs % 60]
    .map((v) => String(v).padStart(2, '0'))
    .join(':')
  if (!calm.matches)
    all('.reel').forEach(
      (r, i) =>
        (r.style.transform =
          'rotate(' + (i * 45 - position * (i ? 30 : 34)) + 'deg)'),
    )
}
function render(index) {
  unit = Math.max(
    78,
    innerWidth * 0.071,
    ...clips.map((m) => 96 / score(m).duration),
  )
  $('#path').style.setProperty('--beat', unit + 'px')
  $('#speed').textContent = bpm + ' BPM'
  $('#leader').hidden = !!clips.length
  $('#perform span:last-child').textContent = clips.length
    ? 'Play'
    : 'Try starter'
  $('.guide h3').textContent = clips.length ? 'Splice a tune' : 'Starter song'
  $('.guide p').textContent = clips.length
    ? 'Drag the tape to scrub. Move a scrap by its dots or lift a corner to peel it off.'
    : 'Try all three in order, or drag a scrap by its dots onto the tape.'
  offsets = []
  total = 0
  $('#clips').replaceChildren(
    ...clips.map((m, k) => {
      const { duration, events } = score(m),
        node = document.createElement('div')
      offsets.push(total)
      total += duration
      node.className = 'splice' + (unit * duration < 155 ? ' tight' : '')
      node.model = m
      node.tabIndex = 0
      node.style.width = unit * duration + 'px'
      node.style.setProperty(
        '--plastic',
        swatches[[7, 3, 11].includes(m.i) ? [7, 3, 11].indexOf(m.i) : m.i % 4],
      )
      const w = lessons[m.i][0]
      node.setAttribute(
        'aria-label',
        w +
          ', ' +
          duration.toFixed(2) +
          ' beats. Direction keys move, Delete removes.',
      )
      node.innerHTML =
        '<strong>' +
        w +
        '</strong><div class="grip" title="Drag to reorder"></div><button class="peel" title="Peel off" aria-label="Peel off ' +
        w +
        '"></button><div class="notes"></div>'
      // Individual note faces use the same beat offsets as the oscillator schedule.
      events.forEach((e, j) => {
        const v = document.createElement('span')
        v.className = 'value'
        const chord = m.i === 3
        const width = chord
          ? 1 / 3
          : Math.min(e.highlight, duration - e.t) / duration
        v.style.width = width * 100 + '%'
        v.style.left = (chord ? j / 3 : e.t / duration) * 100 + '%'
        if (width * duration * unit < 35) v.classList.add('small')
        if (m.i === 11) {
          node.classList.add('echoSplice')
          if (j % 2) v.classList.add('copyNote')
        }
        v.textContent = m.values[e.k]
        node.querySelector('.notes').append(v)
      })
      node.onfocus = () => {
        if (!dragTape && !active) seek(offsets[k])
      }
      node.onkeydown = (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') removeClip(k)
        else if (['ArrowLeft', 'ArrowRight'].includes(e.key))
          moveClip(k, k + (e.key === 'ArrowRight' ? 1 : -1))
        else return
        e.preventDefault()
      }
      const peel = node.querySelector('.peel')
      peel.onpointerdown = (e) => {
        e.stopPropagation()
        e.preventDefault()
        stop()
        peel.setPointerCapture(e.pointerId)
        node.classList.add('lifting')
        peel.onpointermove = (ev) => {
          const amount = Math.min(
            1,
            Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) / 95,
          )
          node.style.transform =
            'rotate(' +
            -9 * amount +
            'deg) skewX(' +
            -17 * amount +
            'deg) scaleY(' +
            (1 - 0.28 * amount) +
            ')'
        }
        peel.onpointercancel = () => {
          node.style.transform = ''
          node.classList.remove('lifting')
          peel.onpointermove = null
        }
        peel.onpointerup = () => removeClip(k)
      }
      peel.onclick = (e) => {
        if (e.detail === 0 && node.isConnected) removeClip(k)
      }
      lift(node, k)
      return node
    }),
  )
  $('#rail').style.width = 'calc(340vw + ' + total * unit + 'px)'
  $('#tape').setAttribute('aria-valuemax', total)
  seek(index === undefined ? position : offsets[index] || 0)
}
function dropIndex(x) {
  const at = position + (x - $('.head').getBoundingClientRect().left) / unit
  let k = offsets.findIndex((t, j) => at < (t + (offsets[j + 1] ?? total)) / 2)
  return k < 0 ? clips.length : k
}
function removeClip(k) {
  stop()
  clips.splice(k, 1)
  save()
  render(Math.min(k, clips.length - 1))
  announce('Peeled off the scrap')
}
function moveClip(k, j) {
  if (j < 0 || j >= clips.length || j === k) return
  stop()
  clips.splice(j, 0, ...clips.splice(k, 1))
  save()
  render(j)
  $('#clips').children[j].focus({ preventScroll: true })
}
function lift(node, k) {
  const grip = node.querySelector('.grip')
  grip.onpointerdown = (e) => {
    e.preventDefault()
    stop()
    grip.setPointerCapture(e.pointerId)
    const copy = node.cloneNode(true)
    copy.inert = true
    copy.classList.add('ghost')
    copy.style.height = node.offsetHeight + 'px'
    copy.style.width = Math.min(310, node.offsetWidth) + 'px'
    document.body.append(copy)
    node.style.opacity = '.38'
    let dest = k,
      off = false
    grip.onpointermove = (ev) => {
      copy.style.left = ev.clientX - copy.offsetWidth / 2 + 'px'
      copy.style.top = ev.clientY - 15 + 'px'
      if (ev.clientX < 30 || ev.clientX > innerWidth - 30)
        seek(position + (ev.clientX < 30 ? -0.22 : 0.22))
      const el = document.elementFromPoint(ev.clientX, ev.clientY)
      off = !el?.closest('#path')
      copy.style.transform = off
        ? 'rotate(-15deg) translateY(-12px)'
        : 'rotate(-3deg)'
      all('.receiving').forEach((n) => n.classList.remove('receiving'))
      const over = el?.closest('.splice')
      dest = over
        ? all('#clips .splice').indexOf(over)
        : Math.min(clips.length - 1, dropIndex(ev.clientX))
      if (
        dest === k &&
        Math.abs(ev.clientX - e.clientX) > Math.min(90, node.offsetWidth * 0.4)
      ) {
        dest = Math.max(
          0,
          Math.min(clips.length - 1, k + Math.sign(ev.clientX - e.clientX)),
        )
      }
      if (!off) $('#clips').children[dest]?.classList.add('receiving')
    }
    const clean = () => {
      copy.remove()
      node.style.opacity = ''
      all('.receiving').forEach((n) => n.classList.remove('receiving'))
      grip.onpointermove = null
    }
    grip.onpointerup = () => {
      clean()
      if (off) removeClip(k)
      else moveClip(k, dest)
    }
    grip.onpointercancel = clean
  }
}
function runTape() {
  if (!clips.length) {
    clips = stock.map((m) => ({ i: m.i, values: [...m.values] }))
    save()
    render(0)
  }
  if (position >= total) seek(0)
  perform($('#perform'), all('#clips .splice'), position)
}
$('#perform').onclick = runTape
$('#rewind').onclick = () => {
  stop()
  seek(0)
}
let dragTape
$('#tape').onpointerdown = (e) => {
  if (!clips.length || e.target.closest('.peel,.grip')) return
  const resume = active === $('#perform')
  stop()
  dragTape = { x: e.clientX, pos: position, resume }
  $('#tape').setPointerCapture(e.pointerId)
}
$('#tape').onpointermove = (e) => {
  if (!dragTape) return
  seek(dragTape.pos + (dragTape.x - e.clientX) / unit)
  if (
    ctx?.state === 'running' &&
    performance.now() - (dragTape.heard || 0) > 70
  ) {
    const k = offsets.findLastIndex((t) => t <= position)
    const event = score(clips[k]).events.find(
      (v) =>
        v.freq &&
        v.t + offsets[k] <= position &&
        v.t + v.length + offsets[k] > position,
    )
    if (event) {
      audition(clips[k].values[event.k], event.freq, event.type)
      dragTape.heard = performance.now()
    }
  }
}
$('#tape').onlostpointercapture = () => {
  if (!dragTape) return
  const resume = dragTape.resume
  dragTape = null
  if (resume && position < total) runTape()
}
$('#tape').onkeydown = (e) => {
  if (e.target !== $('#tape')) return
  const next = {
    ArrowLeft: position - 0.25,
    ArrowRight: position + 0.25,
    Home: 0,
    End: total,
  }[e.key]
  if (next !== undefined) {
    e.preventDefault()
    stop()
    seek(next)
  }
  if (e.key === ' ') {
    e.preventDefault()
    runTape()
  }
}
addEventListener('resize', () => {
  if (!$('#studio').hidden) {
    stop()
    render()
  }
})
const manualTitle = document.title
function showDeck(open, keyboard = false) {
  document.title = open ? 'My song | Bleep' : manualTitle
  stop()
  sceneHistory(open)
  clearTimeout(timer)
  $('#toast').className = ''
  const manual = $('#manual'),
    studio = $('#studio')
  if (open) {
    scrollYBefore = scrollY
    render()
  }
  manual.classList.add('returned')
  const from = open ? manual : studio,
    to = open ? studio : manual
  from.hidden = true
  to.hidden = false
  scrollTo(0, open ? 0 : scrollYBefore)
  pinTools()
  if (keyboard) (open ? $('#back') : $('#song')).focus({ preventScroll: true })
}
$('#song').onclick = (e) => showDeck(true, e.detail === 0)
$('#back').onclick = (e) => showDeck(false, e.detail === 0)
onkeydown = (e) => {
  if (e.key === 'Escape') {
    if (active) stop()
    else if (!$('#studio').hidden) showDeck(false, true)
  }
}
function pinTools() {
  if (!$('#manual').hidden)
    $('.hanger').classList.toggle(
      'pinned',
      $('header').getBoundingClientRect().bottom < 70,
    )
}
addEventListener('scroll', pinTools, { passive: true })
pinTools()



function sceneHistory(open) {
  if (open === (location.hash === '#my-song')) return
  history.pushState({scene:open, approach:scrollY}, '', open ? '#my-song' : location.pathname + location.search)
}
addEventListener('popstate', () => showDeck(location.hash === '#my-song', true))
if (location.hash === '#my-song') {
  showDeck(true)
  scrollYBefore = history.state?.approach || 0
}
