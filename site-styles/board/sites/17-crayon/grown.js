const words = {
  write: 'Add somebody',
  error: 'Who was it? And what did they do?',
  none: 'I looked twice. Nobody.',
  mine: 'Seen by you',
};
const source = `Munch|Eats one corner of your biscuit so it fits in the cup. Very helpful if you ask me.|blue|before tea
Twizzle|Only walks when you wind his ears up. If you do it backwards he says yesterday’s news.|1|4 turns
Pip|Pip has eight legs and seven slippers. I said we could share. That was before I knew which foot.|spider|upstairs
Blink|If he shuts his eye there is nowhere left to look. I winked at him and he fell asleep standing up.|red|1 eye
Grumble pie|Says he is not hungry with his mouth full. There are crumbs all the way to his house.|4|after tea
Dot|Sits at the end of every sentence till somebody starts a new one. Sometimes she gets there early.|5|tiny
Wump|Can jump as high as a pillow if you put the pillow flat. Is going to try it the other way tomorrow.|6|2 bounces
Snork|The loud bit is when he breathes in. The quiet bit is when the whole bed lifts up.|green|very loud
The twins|Nobody has seen them in the same room except me and I was wearing Dad’s glasses.|8|maybe 2
Flapjack|Flies sideways. Has not worked out how to go through doors. Knows all the windows.|9|by the curtains
Pickle|Sleeps in a shoe. Sticks out a foot so you know which one not to put on.|10|size 3
Bobble|Made herself a hat out of all the bits that come off my jumper. I want it back in winter.|11|too hot
Captain Fluff|In charge of the dust. Calls it all over to one side when Mum puts the broom under.|12|on duty
Zip|Goes up the teeth on my coat faster than I can. Stops just under my chin and shouts TOP FLOOR.|13|very quick
Biscuit inspector|Has to test both halves in case one is different. They have been the same every time so far.|14|on a break
Stilts|His knees are where my ears go. He can see right over the duvet without standing on a book.|15| tallest
Flump|Is a cushion except when somebody tries to sit down. Then she is a small pink blur.|16|soft
Tangle|Ties both shoes together at night so they do not get lonely. I wish he would untie them in the morning.|17|3 knots
Mrs Peep|Checks behind my ears with a torch. Found a bit of Tuesday and half a pea.|18|after bath
Hic|Each time he hiccups a new spot comes out. A fright takes one off. BOO. It worked.|19|11 spots
The sock king|Has a sock for every occasion except the occasion when I need two that match.|20|your majesty
Ding|Rings when somebody has a good idea. Yesterday it was quiet until half past four.|21|one bell
Squish|Fits under a closed door. Comes out the other side the shape of a bookmark.|22|this thin
Bruno|Hides under a cup when he is cross. You can tell because the cup walks round in circles.|23|still cross
Noodle|Starts in my room and ends on the landing. We have to tell both ends when dinner is ready.|24|long
Puff|Blows the bad dreams into the curtains. We shake them out of the window before breakfast.|25|night shift
Scribble|I was drawing him when the paper ran out. He carried on up the wall without me.|26|sorry
The small moon|Rolls under the bed once a month to have a wash. That is why you cannot see it that night.|27|shiny
Whisper|Heard me thinking about a midnight snack and brought two spoons. I had not thought of the spoons.|28|12 o’clock
Nobody|Nobody took the last biscuit. I know because I saw him taking it. He was very polite about it.|29|last one`;
const groups = ['Who’s up?', 'The bouncy lot', 'Broom patrol', 'After the bath', 'Past my bedtime'];
const colours = ['#2146b9', '#ce241b', '#16824c', '#812cb2', '#ed7b09', '#15768f', '#d53870'];
const pic = (name, cl = '') => '<img alt="" class="' + cl + '" src="' + name + '.webp">';
function portrait(name, cl = '') {
  const [w, h, ...eyes] = {
    blue: [530, 460, [194, 166, 67], [325, 157, 71]],
    red: [400, 460, [189, 182, 117]],
    green: [470, 410, [99, 79, 51], [211, 62, 54]],
  }[name];
  return `<svg aria-hidden="true" class="${cl}" viewBox="0 0 ${w} ${h}"><image width="${w}" height="${h}" href="${name}.webp"/>${eyes.map(([x, y, d]) => `<image x="${x - d / 2}" y="${y - d / 2}" width="${d}" height="${d}" href="pupil.webp"/>`).join('')}</svg>`;
}
function creature(e) {
  const k = +e.art;
  if (isNaN(k)) return ['blue', 'red', 'green'].includes(e.art) ? portrait(e.art, 'friend') : pic(e.art, 'friend');
  const col = colours[(k * 5 + 2) % 7],
    ink = '#242022',
    gold = '#ffbd13',
    pale = '#fffdf5';
  let seed = 24 + k * 23;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const path = (d, c = ink, w = 6, fill = 'none') =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`;
  const circle = (x, y, rx, ry, c, edge = 'none', w = 5) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${edge}" stroke-width="${w}"/>`;
  const h = [65, 83, 56, 73, 48][k % 5],
    w = [72, 62, 88, 90, 73, 58][k % 6],
    y = 194 - h + (k % 4 === 3 ? -20 : 0);
  let s = '',
    face = '',
    n = (k % 3) + 1;
  for (let j = 0; j < 2 + (k % 2); j++) {
    const x = 158 + (j - (1 + (k % 2)) / 2) * 67;
    s += path(`M${x} ${y + 28}q${r() * 64 - 32} 30 4 ${189 - y}l${j ? 24 : -24} -3`, col, 10);
  }
  for (let d of [-1, 1]) {
    s += path(
      `M${159 + d * w * 0.65} ${y + 7} q${44 * d} ${50 * r()} ${70 * d} ${k % 2 ? -50 : 35}m0 0l${8 * d} -15m-8 15l${18 * d} -3m-18 3l${14 * d} 9`,
      col,
      7,
    );
    if (k % 2) s += path(`M${159 + d * 28} ${y - h + 29}l${d * 34} -54 6 56`, ink, 5, gold);
    else s += circle(158 + d * w * 0.74, y - h * 0.62, 20, 24, col, ink);
  }
  let body = [];
  for (let i = 0; i < 90; i++) {
    let a = (i * Math.PI) / 45,
      m = 1 + (k % 4 === 2 ? 0.11 * Math.sin(a * 7) : 0) + r() * (k % 3 === 0 ? 0.27 : 0.09);
    body.push((158 + w * m * Math.cos(a)).toFixed(1) + ' ' + (y + h * m * Math.sin(a)).toFixed(1));
  }
  s += path('M' + body.join('L') + 'Z', col, 6, col);
  for (let j = 0; j < 110; j++) {
    const a = r() * 6.28,
      t = Math.sqrt(r()),
      x = 158 + w * t * Math.cos(a),
      v = y + h * t * Math.sin(a);
    s +=
      '<g opacity=".23">' +
      path('M' + x + ' ' + v + 'l' + (r() * 22 - 14) + ' ' + (r() * 24 - 18), j % 2 ? pale : ink, 1 + r() * 3) +
      '</g>';
  }
  for (let j = 0; j < n; j++) {
    let x = 158 + (j - (n - 1) / 2) * (n === 2 ? 53 : 37),
      v = y - h * 0.34 + 7 * Math.sin(j + k),
      z = n === 1 ? 34 : n === 2 ? 26 : 18;
    face +=
      circle(x, v, z, z + 2, pale, ink, 5) +
      circle(x + Math.sin(k) * z * 0.33, v + 2, z * 0.42, z * 0.56, ink) +
      circle(x + 1, v - 4, 3, 4, pale);
  }
  let lower = y + h * 0.35;
  face +=
    path(`M127 ${lower}q32 ${k % 2 ? 8 : -9} 63 -4q-22 ${k % 2 ? 48 : 38} -63 4`, ink, 5, ink) +
    path(`M145 ${lower + 10}q10 15 25 3`, '#ed605c', 6);
  if (k === 20) face += path(`M120 ${y - h}l-6 -31 28 16 14 -21 14 21 28 -18 -6 35Z`, ink, 4, gold);
  if (k === 6)
    s =
      path('M53 78L28 51M78 57L67 19M214 60L229 27M237 75L267 58', '#ee4623', 7) +
      s +
      path('M85 213l-16 8m16 -21l-25 5m156 6l20 9m-15 -20l24 -3', ink, 4);
  if (k === 24)
    s = path('M16 195Q17 73 58 163T106 132T184 155T240 108T303 120', col, 24) + circle(158, 126, 54, 58, col);
  if (k === 26)
    s = path(
      'M30 149L80 42L64 184L115 15L96 209L144 23L133 198L178 16L186 221L219 32L233 188L261 65L282 152',
      col,
      19,
    );
  if (k === 9)
    s =
      path(
        'M116 133Q-46 -37 25 91Q-3 106 50 121Q41 167 119 148M205 115Q360 -25 284 100Q333 126 264 131Q289 161 194 165',
        ink,
        5,
        gold,
      ) + s;
  if (k === 8)
    ((s =
      '<g transform="translate(-22 25) scale(.65)">' +
      s +
      face +
      '</g><g transform="translate(102 66) scale(.65)">' +
      s +
      face +
      '</g>'),
      (face = ''));
  if (k === 15)
    ((s =
      path('M128 99L111 175L129 228H92M182 95L171 168L208 221H235', ink, 8) +
      '<g transform="translate(42 -24) scale(.73)">' +
      s +
      face +
      '</g>'),
      (face = ''));
  if (k === 22) s = path('M5 155Q55 103 307 143L292 174L27 187Z', col, 9, col);
  if (k === 27)
    s =
      circle(158, 115, 98, 98, gold, ink) +
      circle(97, 96, 16, 13, '#ea8519') +
      circle(201, 169, 17, 21, '#e98421');
  if (k === 19)
    for (let j = 0; j < 11; j++)
      s += circle(158 + 65 * Math.cos(j * 0.57), y + 55 * Math.sin(j * 0.57), 9, 10, gold);
  if (k === 1)
    for (let d of [-1, 1])
      s += path('M' + (158 + 40 * d) + ' 51q' + d * 72 + ' -55 ' + d * 76 + ' 0t-36 -6t14 9', col, 10);
  if (k === 14 || k === 10 || k === 20)
    face +=
      '<image href="' +
      { 14: 'biscuit', 10: 'slipper', 20: 'sock' }[k] +
      '.webp" x="1" y="131" width="131" height="105"/>';
  return `<svg aria-hidden="true" class="friend wax" viewBox="0 0 320 240" stroke-linejoin="round" stroke-linecap="round">${s + face}</svg>`;
}
const tag = (e) =>
  `<a data-entry id="e${e.id}" ${e.id === 2 ? 'data-kind="long-read"' : ''} href="${link(e)}">${creature(e)}<strong>${safe(e.title)}</strong><small>${e.id === 2 ? 'My slipper story' : safe(e.mark)}</small></a>`;
const scribble = (t) => '<span class="wax pressed">' + t + '</span>';
function collection() {
  return `<header><a href="?write" class="add"><img src="crayon.webp" width="80" alt="">Add somebody</a>
 <h1>${scribble('Everybody')} ${scribble('under here')}</h1>${search('Who are you looking for?')}</header>
 ${additions.length ? '<section data-group><h2>Just moved in!</h2><div class="extras">' + additions.map(tag).join('') + '</div></section>' : ''}
 ${groups
   .map(
     (h, i) => `<section data-group class="g${i}">
 <h2>${pic(['star', 'brick', 'dust', 'sock', 'bulb'][i])}${scribble(h)}</h2>
 <div class="mob">${entries
   .slice(i * 6, i * 6 + 6)
   .map(tag)
   .join('')}</div>
 <p class="aside">${pic(['biscuit', 'marble', 'peg', 'slipper', 'star'][i])}${['I was saving that.', 'Don’t step on this one!', 'Mum’s best peg', 'Has anybody seen the other one?', 'Night night, everybody.'][i]}</p>
 </section>`,
   )
   .join('')}<footer><a href="?write">One more will fit!</a></footer>`;
}
const tale =
  `I found Pip hanging by a thread on Monday. I said you are very brave to do that and Pip said not really because he had made the thread himself. I asked if he would make me one. He looked at me for ages and said how much do you weigh.

He was on the way down to look for his slipper. It was the left one. I said that was easy. I have lost a left one lots of times.

Pip showed me his four left feet. He pointed to the one that was cold. It was the third one back if you start at his nose. I drew a map so we could check later.

We started at the biscuit tin because that is where I always start. Under the lid there was one crumb, a pencil sharpener and a small round hole. Pip went down the hole. I had to go round.

On the other side we met Munch. He had a very small blue thing on his head. Pip looked at my map. Then he looked at the blue thing. Then he asked if the hat had a hole in the bottom.

Munch took it off to see. He said yes there was and it was exactly the right size for his head. Pip tried his third left foot in it. It fitted that too.

We sat on the floor to decide who it belonged to. I made a line down the middle of a bit of paper. On one side I wrote HAT and on the other I wrote SLIPPER. I gave them both a pencil.

Munch drew a picture of Pip with eight warm feet. Pip drew a picture of Munch in a very tall hat. They did not look at each other once while they were drawing.

I had an idea. I got my red sock. We rolled the top down and the bottom up. It made a very smart hat with a place at the back for an emergency biscuit.

Pip went home wearing all eight slippers. He stopped halfway up the thread and waved. It took a while because he did it with every foot.

This morning I could only find one red sock. Mum asked me where the other one was. It is a long story, I said. She said I have got time. So I wrote it down.`.split(
    '\n\n',
  );
function story(e) {
  return `<nav>Sam’s field notes</nav><article><h1>${scribble(safe(e.title))}</h1>${creature(e)}
 <p class="intro">${safe(e.text)}</p>
 ${e.id === 2 ? tale.map((p, i) => ([2, 4, 7, 9].includes(i) ? '<figure>' + [pic('slipper'), portrait('blue'), pic('crayon'), pic('sock')][[2, 4, 7, 9].indexOf(i)] + '<figcaption>' + ['This size × 8', 'That is NOT a hat', 'Very important map', 'My best one'][[2, 4, 7, 9].indexOf(i)] + '</figcaption></figure>' : '') + '<p>' + p + '</p>').join('') : ''}
 <p class="end">${pic('star')}${safe(e.mark)}.</p></article><footer><a href="grown.html#e${e.id}">Everybody</a></footer>`;
}
const personalArt = (e) => String(([...(e.title + e.text)].reduce((s, c) => s + c.codePointAt(0), 0) % 100) + 30);
function compose() {
  return `<nav>Sam’s spare page</nav><form novalidate><div id="guess"></div><h1>${scribble('Who’s this?')}</h1>
 <label>What do you call them?<input name="title" maxlength="22" required placeholder="Name"></label>
 <label>What did you catch them doing?<textarea name="text" maxlength="680" placeholder="I saw…" required></textarea></label>
 <output></output><small>Your words change the drawing. Both stay on this device.</small>
 <button>${pic('crayon')}Put them in!</button></form>`;
}
function decorate() {
  const form = document.querySelector('form');
  if (form) {
    const preview = () =>
      (document.querySelector('#guess').innerHTML = creature({
        art: personalArt(Object.fromEntries(new FormData(form))),
      }));
    preview();
    form.addEventListener('input', preview);
  }
}
