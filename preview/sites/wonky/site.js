const main = document.querySelector('main')
main.insertAdjacentHTML(
  'beforebegin',
  '<nav class="u-bar" aria-label="Main"><a class="u-name brand wax pressed" href="#" data-home>Wonky</a><div class="k-menu"><a href="#show">The show</a><a href="#winners">Past winners</a><a href="#dates">Show dates</a></div><a class="k-button" href="#draw">Draw a dog</a></nav>',
)
const phone = matchMedia('(max-width:600px)')
let hero
function hang() {
  hero ??= poster(phone.matches)
  main.querySelector('.u-art')?.replaceChildren(hero)
}
phone.onchange = () => {
  hero = null
  if (main.querySelector('.u-art')) hang()
}
function home() {
  main.innerHTML =
    '<header class="u-piece"><a class="u-art" href="#dog/pickle" aria-label="Meet Pickle, the dog on the Wonky poster"></a><div class="u-under"><h1 class="k-title k-lead" style="color:var(--ink)">A yearly show of bad drawings of good dogs.</h1><a class="k-button" href="#show">Visit the show</a></div></header>'
  hang()
}
// Illustrative show roster and archive.
const dogs = [
  ['Pickle', 'Jo', 'He heard the lid come off the treats.'],
  ['Dot', 'Esme', 'One ear listens. The other one is ornamental.'],
  ['Beans', 'Sam', 'He’s half spaniel, half loaf of bread.'],
  ['Peach', 'Mina', 'After her bath she doubles in size.'],
  ['Socks', 'Ada', 'We lost a sock on the way home.'],
  ['Pip', 'Lee', 'Her ears flap when she gets up to speed.'],
  ['Otis', 'Alex', 'The nose arrives a good minute before the dog.'],
  ['Moth', 'Kit', 'He stole a paper crown at Christmas.'],
  ['Fig', 'Bea', 'I drew her in the dark.'],
].map(([name, artist, note], i) => ({
  name,
  artist,
  note,
  i,
  id: name.toLowerCase(),
}))
const winners = [
  {
    year: 2025,
    name: 'Bingo',
    artist: 'Nell',
    note: 'The hat stayed on for nearly a second.',
    i: 9,
  },
  {
    year: 2024,
    name: 'Disco',
    artist: 'Lou',
    note: 'She wore these on every trip to the beach.',
    i: 10,
  },
  {
    year: 2023,
    name: 'Toast',
    artist: 'Ray',
    note: 'He sits like this when the kettle boils.',
    i: 11,
  },
]
const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem('wonky-' + key)) ?? fallback
  } catch {
    return fallback
  }
}
function save(key, value) {
  try {
    localStorage.setItem('wonky-' + key, JSON.stringify(value))
    return true
  } catch {
    notice(
      'This browser is out of space or has storage turned off. Your changes could not be saved.',
    )
    return false
  }
}
let entries = read('entries', []),
  vote = read('vote', '')
const esc = (s) =>
  String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const picture = (d) =>
  `<img width="480" height="345" alt="Drawing of ${esc(d.name)}" src="${d.src || 'portraits/' + d.i + '.webp'}">`
const by = (d) =>
  `<h2 class="k-title">${esc(d.name)}</h2><p>Drawn by ${esc(d.artist)}</p>${d.note ? `<p>“${esc(d.note)}”</p>` : ''}`
function show() {
  main.innerHTML = `<section class="room"><h1 class="k-title">The 2026 show</h1><p class="k-lead">Pick a portrait to take a closer look and vote.</p>
 <div class="gallery">${[...entries, ...dogs].map((d) => `<a href="#dog/${d.id}">${picture(d)}<h3 class="k-title">${esc(d.name)}</h3>${vote === d.id ? '<span class="k-badge">Your vote</span>' : ''}</a>`).join('')}</div><a class="k-button" href="#draw">Draw your dog</a></section>`
}
function dog(d) {
  if (!d) return show()
  main.innerHTML = `<article class="room detail">${picture(d)}<div>${by(d)}<button class="k-button" id="vote"></button><p>One vote per browser. You can change it anytime on this device.</p><a class="k-button k-second" href="#show">All the dogs</a></div></article>`
  const btn = main.querySelector('#vote')
  const update = () =>
    (btn.textContent =
      vote === d.id
        ? 'Take back my vote'
        : vote
          ? 'Move my vote here'
          : 'Vote for ' + d.name)
  update()
  btn.onclick = () => {
    const next = vote === d.id ? '' : d.id
    if (save('vote', next)) {
      vote = next
      update()
      news(vote ? 'You voted for ' + d.name + '!' : 'Vote removed.')
    }
  }
}
function past(year) {
  const d = winners.find((w) => w.year == year) || winners[0]
  main.innerHTML = `<section class="room"><h1 class="k-title">Past winners</h1><div class="archive"><nav class="k-menu" aria-label="Winning year">${winners.map((w) => `<a href="#winners/${w.year}" ${w === d ? 'aria-current="page"' : ''}>${w.year}</a>`).join('')}</nav><article>${picture(d)}${by(d)}</article></div></section>`
}
function dates() {
  main.innerHTML = `<section class="room dates"><h1 class="k-title">Show dates</h1><p class="k-lead">Wonky is online and free to enter.</p><div class="u-facts"><p><b class="k-title">1 December</b>The 2026 show opens</p><p><b class="k-title">31 December</b>Entries and voting close</p><p><b class="k-title">1 January</b>Winner announced in 2027</p></div>
 <div class="k-stack"><details class="k-fold"><summary>What time does it open?</summary><p>The show opens at noon in London on 1 December. You have until midnight at the end of 31 December to draw and vote.</p></details>
 <details class="k-fold"><summary>Can I draw someone else’s dog?</summary><p>Yes. A neighbour’s dog, a dog you saw on the bus, even a dog you made up.</p></details>
 <details class="k-fold"><summary>Who can see my drawing?</summary><p>This offline edition keeps drawings and votes in this browser. Only people using it here can see them. They don’t go into a public tally.</p></details><a class="k-button" href="#show">Visit the show</a></div></section>`
}
function studio() {
  const draft = read('draft', { lines: [], dog: '', artist: '' }),
    lines = draft.lines
  const colors = {
    Black: ink,
    Red: red,
    Yellow: gold,
    Green: green,
    Blue: blue,
    Purple: purple,
    Pink: pink,
    Eraser: white,
  }
  main.innerHTML = `<section class="room studio"><h1 class="k-title">Draw a dog</h1><form>
 <div class="pad"><canvas width="960" height="690" tabindex="0" aria-label="Drawing paper. Use arrow keys to move and space to toggle drawing."></canvas>
 <div class="k-row"><button type="button" class="k-button k-second" id="undo">Undo</button><button type="button" class="k-button k-second" id="clear">Clear paper</button></div></div>
 <div class="k-stack"><fieldset class="k-choice palette"><legend>Crayon</legend><div>${Object.entries(
   colors,
 )
   .map(
     ([name, c], i) =>
       `<label style="--paint:${c}" title="${name}"><input type="radio" name="colour" aria-label="${name}" value="${c}" ${!i ? 'checked' : ''}>${name === 'Eraser' ? name : ''}</label>`,
   )
   .join('')}</div></fieldset>
 <fieldset class="k-choice"><legend>Stroke</legend><div>${[5, 12, 26].map((n, i) => `<label><input type="radio" name="width" value="${n}" ${i === 1 ? 'checked' : ''}>${['Thin', 'Thick', 'Huge'][i]}</label>`).join('')}</div></fieldset>
 <label class="k-field">Dog’s name<input name="dog" maxlength="32" value="${esc(draft.dog)}"></label>
 <label class="k-field">Drawn by<input name="artist" maxlength="32" value="${esc(draft.artist)}"></label>
 <p>Drafts and entries stay in this browser only.</p><button class="k-button">Enter the show</button></div></form></section>`
  const f = main.querySelector('form'),
    c = f.querySelector('canvas'),
    g = c.getContext('2d'),
    undo = f.querySelector('#undo'),
    clear = f.querySelector('#clear')
  // Keep the paper grain fixed under a stroke, even on repeated passes.
  const pigments = new Map()
  function pigment(color) {
    if (color === white) return color
    if (!pigments.has(color)) {
      const chip = document.createElement('canvas')
      chip.width = chip.height = 128
      const ctx = chip.getContext('2d')
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 128, 128)
      let seed = 249
      const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
      ctx.fillStyle = white
      for (let i = 0; i < 3900; i++) {
        ctx.globalAlpha = random() ** 2 * 0.9
        ctx.fillRect(
          Math.floor(random() * 128),
          Math.floor(random() * 128),
          1,
          random() * 2,
        )
      }
      pigments.set(color, g.createPattern(chip, 'repeat'))
    }
    return pigments.get(color)
  }
  let pen = null,
    lastClear = null,
    pointer = null,
    pos = [480, 345],
    keyboard = false
  function storeDraft() {
    draft.dog = f.elements.dog.value
    draft.artist = f.elements.artist.value
    save('draft', draft)
  }
  f.oninput = storeDraft
  function mark(s, a, b) {
    g.strokeStyle = pigment(s.color)
    g.lineWidth = s.width
    g.lineCap = 'round'
    g.beginPath()
    g.moveTo(...a)
    g.lineTo(b[0] + 0.01, b[1])
    g.stroke()
  }
  function repaint() {
    g.fillStyle = white
    g.fillRect(0, 0, c.width, c.height)
    for (const s of lines)
      s.points.forEach((p, j) => mark(s, s.points[j - 1] || p, p))
    undo.disabled = !lines.length && !lastClear
    clear.disabled = !lines.length
  }
  function begin(p) {
    pen = {
      color: f.elements.colour.value,
      width: +f.elements.width.value,
      points: [p],
    }
    lines.push(pen)
    mark(pen, p, p)
  }
  function move(p) {
    mark(pen, pen.points.at(-1), p)
    pen.points.push(p)
  }
  function end() {
    if (pen) {
      pen = null
      pointer = null
      repaint()
      storeDraft()
    }
  }
  function point(e) {
    const b = c.getBoundingClientRect()
    return [
      Math.round(((e.clientX - b.left) * 960) / b.width),
      Math.round(((e.clientY - b.top) * 690) / b.height),
    ]
  }
  c.onpointerdown = (e) => {
    if (e.button !== 0 || pointer !== null) return
    end()
    keyboard = false
    repaint()
    pointer = e.pointerId
    c.setPointerCapture(pointer)
    begin(point(e))
  }
  c.onpointermove = (e) => {
    if (e.pointerId === pointer) move(point(e))
  }
  c.onlostpointercapture = end
  function cursor() {
    repaint()
    g.strokeStyle = keyboard ? red : ink
    g.lineWidth = 3
    g.beginPath()
    g.arc(...pos, 15, 0, Math.PI * 2)
    g.stroke()
  }
  c.onkeydown = (e) => {
    const delta = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }[e.key]
    if (!delta && e.key !== ' ') return
    e.preventDefault()
    if (delta) {
      pos = pos.map((n, i) =>
        Math.max(
          0,
          Math.min(i ? 690 : 960, n + delta[i] * (e.shiftKey ? 24 : 6)),
        ),
      )
      if (keyboard) move(pos)
    } else if (!e.repeat) {
      keyboard = !keyboard
      keyboard ? begin(pos) : end()
    }
    cursor()
  }
  c.onfocus = () => {
    if (c.matches(':focus-visible')) {
      cursor()
      news('Use arrow keys to move. Press space to start or stop drawing.')
    }
  }
  c.onblur = () => {
    keyboard = false
    end()
    repaint()
  }
  undo.onclick = () => {
    if (lines.length) lines.pop()
    else {
      lines.push(...lastClear)
      lastClear = null
    }
    repaint()
    storeDraft()
  }
  clear.onclick = () => {
    lastClear = lines.splice(0)
    repaint()
    storeDraft()
  }
  repaint()
  f.onsubmit = (e) => {
    e.preventDefault()
    repaint()
    const name = f.elements.dog.value.trim(),
      artist = f.elements.artist.value.trim()
    if (
      !lines.length ||
      !g
        .getImageData(0, 0, 960, 690)
        .data.some((n, i) => i % 4 !== 3 && n < 230)
    )
      return notice('Give your dog a few marks on the paper first.')
    if (!name || !artist)
      return notice(
        'Add the dog’s name and the artist’s name. A nickname is fine.',
      )
    const d = {
      name,
      artist,
      id: 'entry-' + Date.now(),
      src: c.toDataURL('image/webp', 0.94),
    }
    if (!save('entries', [d, ...entries])) return
    entries.unshift(d)
    localStorage.removeItem('wonky-draft')
    go('dog/' + d.id)
    news(name + ' is in your show!')
  }
}
const go = routes((hash) => {
  const [page, id] = hash.split('/')
  document.querySelectorAll('.u-bar a').forEach((a) => {
    if (a.hash === '#' + (page === 'dog' ? 'show' : page))
      a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
  switch (page) {
    case 'show':
      show()
      break
    case 'dog':
      dog([...entries, ...dogs].find((d) => d.id === id))
      break
    case 'winners':
      past(id)
      break
    case 'dates':
      dates()
      break
    case 'draw':
      studio()
      break
    default:
      home()
  }
  return {
    title:
      'Wonky | ' + (main.querySelector('h1,h2')?.textContent || 'The show'),
    focus: main.querySelector('h1,h2'),
  }
})
