const words = {
  write: 'Log a contact',
  mine: 'Local watch',
  error: 'Call sign and observation required.',
  none: 'Quiet on this bearing.',
};
const source = `
The last ferry|A tired double beat. The starboard engine drops a stroke every ninth turn. You can set the harbour clock by the second blast.|ship|18:04
Anchor chain|Forty seconds of links going over the bow. Counted sixty-three before the bottom took the weight.|chain|18:17
Tern plunge|A quick white crack above the receiver. A second later the small fish scatter all at once.|fish|18:22
Rain on glass|The first drops arrive separately enough to count. At eighteen thirty the whole surface turns to static.|rain|18:29
Green buoy|The clapper takes the long way round its bell. Two rings west, one east, then an apologetic tap.|buoy|18:51
Slow convoy|Four diesel notes beating against one another. The lowest hangs in the channel long after the lights have gone.|ship|19:02
Humpback|The phrase has a missing tooth. At the same point on every pass, the water goes quiet for eleven seconds.|whale|19:16
Pilot fish|A loose guard of little silver strokes riding the bow wave. The recording is mostly the bow.|fish|19:31
Distant pile driver|A thump with a sharp little twin. The echo off the breakwater trails by almost a second.|pulse|19:44
Squall line|Wind combs the top off the waves. The upper channel whites out, then clears from the west.|rain|19:53
Violet squid|Six pale arms on the low-light camera. The clicking belongs to something else, just beyond the lamp.|squid|20:09
Knife shoal|The shoal folds at the centre as if somebody had shut a book. One side takes nearly a minute to find the other.|fish|20:13
Loose shackle|A very convincing animal until we hauled in the line. Tightened the pin with a spoon.|chain|20:40
Northbound clicks|A click train shortens into a buzz and stops. There are three more trains beyond the edge of the tape.|pulse|20:52
Compass jelly|A translucent wheel on the camera. The faint rasp starts when its trailing thread touches the cage.|jelly|21:06
Glass float|A ball of old green glass knocks on the wire guard. Its reflection looks like a second instrument coming up to meet us.|buoy|21:24
The long whistle|A single rising note passes from the left receiver to the right. No engine line beneath it. Leave open for morning.|pulse|21:48
Night crossing|A second singer joins the first on a lower note. Both voices drop out while the tow crosses the bank.|whale|22:07
Cable hum|The mooring starts to sing when the tide pulls tight. Our tea mugs hum along if we leave them on the shelf.|chain|22:31
Silver turn|Thirty bright points wheel away together. The camera sees them twice, coming and going, before the shutter closes.|fish|22:46
Lantern drift|A constellation going slowly uphill. The small flashes switch off in order when the inspection light comes on.|jelly|23:01
Ink cloud|A jet of black fills the glass. The jet itself is silent. The person at the monitor is quite loud.|squid|23:19
Falling stone|A knock, a roll and six smaller knocks. A fresh streak on the bank points straight down to the cradle.|pulse|23:34
The other station|Three ranging pings, exactly on the half minute. Station Four confirms by radio, then asks if we have biscuits.|buoy|23:56
Red tails|A string of tiny lights with dark heads comes up through the beam. The nearest one is going backwards.|fish|00:12
Cold seep|Gas ticks out of the sediment in small uneven batches. The slower bubbles wander out of view before the next batch starts.|rain|00:26
Bent aerial|A single long arm curls around the spare antenna. Contact ends the instant we turn the lamp down.|squid|00:43
Broken riser|A flat steel rattle at the foot of the slope. Old survey chain lies across the pipe like a watch strap.|chain|01:08
Ghost bell|Only the fringe catches the light. For two full minutes the bell above it is wider than our camera can see.|jelly|01:47
Last pulse|One clean stroke at the very end of the reel. I left the next watch ten seconds of leader to mark where to listen.|pulse|02:00`;
const layers = [
  'Harbour mouth',
  'The singing bank',
  'Twilight water',
  'Over the shelf',
  'Lantern field',
  'The trench',
];
const depth = [0, 70, 210, 500, 900, 1600, 3240];
const ink = (e) =>
  '<canvas aria-hidden="true" data-art="' +
  e.art +
  '" data-seed="' +
  (e.id >= 30 ? e.text.length : e.id) +
  '"></canvas>';
const ping = (e) =>
  `<a data-entry id="e${e.id}" ${e.id === 6 ? 'data-kind="long-read"' : ''} href="${link(e)}">${ink(e)}<strong>${safe(e.title)}${e.id === 6 ? ' · Full log' : ''}</strong><small>${safe(e.mark)} · ${e.id < 30 ? Math.round(depth[(e.id / 5) | 0] + ((depth[((e.id / 5) | 0) + 1] - depth[(e.id / 5) | 0]) * ((e.id % 5) + 1)) / 6) + ' m' : 'unplaced'}</small></a>`;
const nav = () => `<nav><a data-home href="index.html">All depths</a><a href="${home}">Sounding book</a></nav>`;
function collection() {
  const ranks = layers.map((name, i) => {
    let items = entries.slice(i * 5, i * 5 + 5);
    return `<section data-group class="water level${i}"><canvas class="field" data-level="${i}"></canvas><h2><b>${depth[i]} m</b> ${name}</h2>${items.map(ping).join('')}</section>`;
  });
  return `<header><a data-home href="index.html">All depths</a><h1>Sounding book</h1>${search('Find a signal')}</header>
 ${additions.length ? '<div data-group class="mine">' + additions.map(ping).join('') + '</div>' : ''}
 <div class='record'><a href='?write'>+ Log a contact</a></div>${ranks.join('')}<footer><a data-home href="index.html">All depths</a> End of cable · 3,240 m <a href="?write">Log a contact</a></footer>`;
}
const report =
  `The first thing lost was the ferry. At the surface it had made the whole desk vibrate. Seventy metres down there was only this long low score across the paper as if someone had drawn a ruler through the sea.

I changed the reel at nineteen sixteen. A humpback was singing beyond the bank. I knew the first phrase because the day watch had drawn it in the margin of the newspaper, just above the racing results. A slow lift and then three short steps down.

I had time to fill the kettle between the third step and the start of the next phrase. When I came back I had missed nothing. There was a notch of clear water in the middle of the trace.

I measured it with the edge of an envelope. Eleven seconds. I put the envelope on the next turn of the song. Eleven seconds again. I tried the spare head, held the wire still in my fist, listened to the room with one ear and the sea with the other.

For the better part of an hour I blamed the machine. There is a soft spot in the pinch roller. I turned it round with my thumb and could feel it catch. The engineer sat on the bench with a screwdriver between his knees and politely waited for me to finish.

Then the little tug came through. You can hear it even on the copy. Right in the gap, a perfectly ordinary engine turning over, and the crockery noise of its propeller in the chop. There was nothing wrong with the tape.

I went outside. From the rail the whole bank was a piece of black paper with one small tear of light at the east end. The tug had turned for home. The engineer was still listening when I got back.

On the last turn there is something in the eleven seconds. Play it quietly. A second voice, far enough away to lose the top of every note, fits a short falling phrase into the space we had been measuring.

I have put the envelope in the box with the reel. On the back are two times, in different hands. We had both been waiting for the other one to say it first.`.split(
    '\n\n',
  );
function story(e) {
  const long = e.id === 6;
  return (
    nav() +
    `<article><div class="bearing">${ink(e)}<span>${safe(e.mark)}</span><h1>${safe(e.title)}</h1></div>
 <div class="roll folds"><p class="writing">${safe(e.text)}</p>${long ? report.map((p, i) => (i === 3 || i === 6 ? `<figure><canvas data-art="pulse" data-seed="${i}"></canvas><figcaption>${i === 3 ? '19:21 · gap 11 s' : '20:03 · tug in gap'}</figcaption></figure>` : '') + '<p>' + p + '</p>').join('') : ''}<p class="writing">— M. Vale, night watch</p></div></article><footer><a data-home href="index.html">All depths</a> End of transmission<a href="?write">Log a contact</a></footer>`
  );
}
const personalArt = () => 'pulse';
function compose() {
  return `${nav()}<form class="roll folds"><h1>Log a contact</h1>
 <label>Call sign<input name="title" maxlength="24" required placeholder="Name the sound"></label>
 <canvas data-art="pulse" data-seed="42"></canvas>
 <label>Headset notes<textarea name="text" required placeholder="What came through?"></textarea></label>
 <p>Draft and log stay on this device.</p><button>Feed into log</button></form>`;
}
let seed = 42;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const sin = Math.sin,
  cos = Math.cos,
  tau = 2 * Math.PI,
  green = '#85ffac',
  pale = '#c5ffcf';
function path(c, d, col = green, w = 1, fill) {
  let p = new Path2D(d);
  if (fill) {
    c.fillStyle = fill;
    c.fill(p);
  }
  c.lineWidth = w;
  c.strokeStyle = col;
  c.stroke(p);
  return p;
}
function dot(c, x, y, r, col) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = col;
  c.fill();
}
function whale(c) {
  seed = 7;
  c.lineJoin = 'round';
  const back =
    'M165 282 C230 302 285 288 348 257 Q366 249 355 236 Q384 231 403 236 C552 163 663 72 851 60 Q914 53 961 69 Q982 75 974 92 C960 126 916 161 865 196 Q782 251 677 273 C524 298 438 290 337 312 Q233 338 157 298Z';
  const tail =
    'M182 288 C126 266 107 207 13 217 Q40 226 64 259 Q95 298 132 293 C93 303 86 345 30 372 Q111 368 149 327 Q169 304 188 300';
  const fin =
    'M626 236 C567 251 526 291 475 358 Q445 390 380 430 Q361 443 395 440 Q454 434 487 410 Q502 413 511 396 Q528 398 534 383 Q553 381 556 369 Q571 367 579 350 Q594 350 602 331 Q618 326 622 315 Q645 305 659 267';
  function skin(d, x, y, w, h, light, n) {
    let p = path(c, d, green, 1.65, '#041b11');
    c.save();
    c.clip(p);
    for (let i = 0; i < n; i++) {
      let a = x + rand() * w,
        b = y + rand() * h,
        l = light(a, b);
      if (rand() > l) continue;
      c.fillStyle = 'rgba(152,255,174,' + (0.18 + rand() * 0.69) + ')';
      let r = 0.45 + rand() * 1.18;
      c.fillRect(a, b, r, r * 0.87);
    }
    c.restore();
    return p;
  }
  skin('M742 230 Q730 304 641 345 Q652 300 678 250Z', 630, 230, 120, 115, () => 0.29, 6000);
  skin(tail, 10, 210, 180, 170, (x, y) => 0.2 + 0.5 * Math.abs(sin(x * 0.02 + y * 0.036)), 23000);
  for (let i = 0; i < 9; i++)
    path(
      c,
      `M176 294 Q${115 + i * 3} ${275 - i * 6} ${40 + i * 6} ${231 + i * 3} M174 296 Q${126 + i * 4} ${314 + i * 4} ${58 + i * 4} 361`,
      '#93ffb576',
      0.85,
    );
  let top = (x) => 60 + 235 / (1 + Math.exp((x - 500) / 89)) - 5 * sin(x * 0.016);
  let base = (x) => 310 - 42 * Math.exp((x - 650) / 178);
  let p = skin(
    back,
    156,
    54,
    830,
    290,
    (x, y) => {
      let t = y - top(x),
        u = base(x) - y;
      return (
        0.054 +
        0.67 * Math.exp(-Math.abs(t - 7) / 14) +
        0.51 * Math.exp(-Math.abs(u - 6) / 19) +
        0.12 * (1 + sin(x * 0.037 + y * 0.069 + sin(y * 0.1))) * Math.exp(-Math.abs(t - 31) / 52) +
        0.13 * (y > 191 - (x - 730) * 0.29)
      );
    },
    320000,
  );
  c.save();
  c.clip(p);
  for (let i = 0; i < 28; i++) {
    let x = 975 - i * 4.2,
      y = 88 + i * 3;
    path(
      c,
      `M${x} ${y} Q${866 - i * 4} ${241 + i * 3} ${504 + i * 6} ${272 + i * 2.5}`,
      i % 4 ? '#92ffb692' : pale,
      1.1,
    );
  }
  for (let i = 0; i < 46; i++) {
    let x = 180 + rand() * 565,
      y = top(x) + rand() * 43;
    path(c, `M${x} ${y} q38 -13 86 -38`, '#8effad48', 0.72);
  }
  c.restore();
  path(c, 'M735 163 C771 176 858 136 901 113 Q940 95 974 86', '#012410', 7);
  path(c, 'M732 162 C773 175 856 135 901 112 Q940 94 974 85', pale, 2.5);
  path(c, 'M723 169 C796 194 909 119 963 102', '#82ffac', 1.3);
  path(c, 'M700 160 Q717 148 746 158 M699 166 Q719 178 739 165 M740 147 Q790 145 844 124', green, 1.4);
  dot(c, 722, 162, 8, green);
  dot(c, 722, 162, 6, '#001809');
  dot(c, 724, 160, 2, pale);
  for (let i = 0; i < 57; i++) {
    let x = 786 + rand() * 177,
      y = 58 + Math.pow((x - 880) / 41, 2) * 2 + rand() * (963 - x) * 0.31,
      r = 1 + rand() * 3;
    dot(c, x, y, r, '#9fffb5');
    dot(c, x - 1, y + 1, r * 0.74, '#08341c');
  }
  skin(fin, 370, 231, 300, 215, (x, y) => 0.28 + 0.41 * (1 + sin((y + x * 0.71) * 0.081)), 94000);
  for (let i = 0; i < 12; i++)
    path(
      c,
      `M${638 + i} ${247 + i * 1.5} Q${581 + i * 3} ${273 + i * 6} ${494 + i * 2} ${374 + i * 2} L${394 + i * 4} 435`,
      '#a2ffbf80',
      0.9,
    );
  path(c, 'M568 266 Q611 219 670 229 M600 257 Q634 234 662 238', green, 1.2);
}
function ship(c) {
  seed = 310;
  path(
    c,
    'M2 54H222L199 77H25Z M17 53V29H66V53 M11 29V21H69V29Z M28 21V14H53V21 M38 14V0 M29 6H52 M203 54V33 M109 54V20L151 50 M164 54V21L195 50',
    green,
    1.6,
    '#07321b',
  );
  for (let i = 0; i < 7; i++) path(c, `M${18 + i * 7} 25h4 M${20 + i * 7} 36h3`, pale, 2.4);
  for (let i = 0; i < 6; i++) path(c, `M${75 + i * 19} 53v-10h16v10`, green, 1);
  for (let x = 21; x < 67; x += 4) {
    path(c, `M${x} 42v11 M${x} 31v2`, '#5aca80', 0.38);
  }
  path(
    c,
    'M7 58H217 M15 66H210 M20 72H204 M17 40H66 M23 11H52 M38 2L4 53 M38 4L109 20L164 21L203 33 M109 20L101 52 M164 21L157 53 M64 52V45H74V52 M196 52L213 44H220V53',
    green,
    0.45,
  );
  for (let i = 0; i < 6; i++)
    for (let x = 78 + i * 19; x < 90 + i * 19; x += 2) path(c, `M${x} 45v7`, '#9effbf', 0.48);
  for (let x = 14; x < 214; x += 5) {
    dot(c, x, 61, 0.52, green);
    path(c, `M${x} 54v-3h4`, green, 0.4);
  }
  for (let i = 0; i < 1700; i++) {
    let x = rand() * 180 + 21,
      y = rand() * 20 + 56;
    c.fillStyle = 'rgba(123,255,165,' + rand() * 0.68 + ')';
    c.fillRect(x, y, 0.54, 0.4);
  }
  for (let i = 0; i < 75; i++) {
    let x = rand() * 220;
    path(c, `M${x} ${78 + rand() * 11}h${rand() * 28}`, '#8affa880', 1);
  }
}
function paint(canvas) {
  let c = canvas.getContext('2d'),
    type = canvas.dataset.art;
  canvas.width = 920;
  canvas.height = 500;
  seed = (Number(canvas.dataset.seed) % 100000) + 79;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  if (type === 'whale') {
    c.translate(4, 15);
    c.scale(0.93, 0.99);
    return whale(c);
  }
  if (type === 'ship') {
    c.translate(50, 108);
    c.scale(3.6, 3.6);
    return ship(c);
  }
  c.strokeStyle = green;
  if (type === 'pulse' || type === 'rain') {
    const rate = 0.009 + rand() * 0.009,
      offset = rand() * 5;
    for (let j = 0; j < 4; j++) {
      c.beginPath();
      for (let x = 0; x < 920; x++) {
        let a =
          type === 'rain'
            ? rand() ** 14 * 190
            : Math.cos(x * rate + j * 0.2 + offset) ** 16 * (120 + 70 * sin(x * 0.06)) + 9;
        c.lineTo(x, 245 + (rand() - 0.5) * a * 2 + sin(x / 40) * 8);
      }
      c.globalAlpha = 0.58;
      c.lineWidth = 2;
      c.stroke();
    }
    return;
  }
  if (type === 'buoy') {
    for (let i = 0; i < 45; i++) {
      let t = i / 45;
      path(
        c,
        `M${260 + 145 * t} ${312 - 80 * t}h${400 - 290 * t} M${404 + t * 32} ${231 - t * 160}h${112 - t * 64}`,
        green,
        rand() * 3,
      );
    }
    path(c, 'M260 312Q460 480 660 312 M420 75h80v-30h-80z M460 45V6 M460 370q-22 57 27 120', pale, 5);
    for (let i = 0; i < 105; i++) {
      let x = rand() * 800;
      path(c, `M${x} ${314 + 130 * rand()}h${rand() * 165}`, green, rand() * 2);
    }
    return;
  }
  if (type === 'chain') {
    c.translate(460, 250);
    c.rotate(-0.33);
    for (let j = -3; j < 4; j++)
      for (let i = 0; i < 19; i++) {
        c.beginPath();
        c.ellipse(153 * j, 32 * cos(j), 105 + i * 1.2, (j % 2 ? 16 : 51) + i * 1.2, 0, 0, tau);
        c.lineWidth = rand() * 2;
        c.stroke();
      }
    return;
  }
  if (type === 'fish') {
    for (let i = 0; i < 42; i++) {
      let x = rand() * 706,
        y = 225 + Math.sin(x * 0.008) * 84 + (rand() - 0.5) * 210;
      c.save();
      c.translate(x + 45, y);
      c.scale(0.55 + rand(), 0.72 + rand());
      c.rotate(-0.38 * cos(x * 0.008));
      path(c, 'M0 0Q38 -33 87 0Q45 27 0 0L-24 -17L-23 18Z M4 0L71 -3', green, 2.2, '#093f26');
      dot(c, 70, -4, 3, pale);
      c.restore();
    }
    return;
  }
  c.translate(455, 242);
  c.rotate(type === 'squid' ? 0.92 : -0.21);
  c.scale(1.4, 1);
  const squid = type === 'squid',
    rx = squid ? 83 : 166;
  for (let i = 0; i < 60; i++) {
    let t = i / 60,
      r = rx * (0.06 + t * 0.94),
      y = -190 + 183 * t * t;
    c.beginPath();
    c.ellipse(0, y, r, 22 * t, 0, 0, tau);
    c.globalAlpha = 0.37 + rand() * 0.6;
    c.lineWidth = 1.7;
    c.stroke();
    for (let j = 0; j < 36; j++) dot(c, (rand() - 0.5) * 2 * r, y + rand() * 26, 1.6, green);
  }
  if (squid) path(c, 'M-18 -154L-87 -96L-48 -103M18 -154L87 -96L48 -103', pale, 4);
  for (let j = 0; j < 24; j++) {
    let x = (rand() - 0.5) * rx * 1.8;
    c.beginPath();
    for (let k = 0; k < 94 + (j % 5) * 14; k++) c.lineTo(x + sin(k / 12 + j) * k * 0.19, k * 1.44);
    c.lineWidth = rand() * 3;
    c.stroke();
  }
}
function plot(el) {
  const w = (el.width = 1400),
    h = (el.height = 820),
    c = el.getContext('2d'),
    i = +el.dataset.level;
  seed = 201 + i;
  c.lineWidth = 1;
  for (let k = 0; k < 4900; k++)
    dot(c, rand() * w, rand() * h, rand() * 1.6, 'rgba(144,255,175,' + rand() * 0.65 + ')');
  const x0 = 200 + ((i * 467) % 950),
    y0 = 220 + ((i * 97) % 440);
  for (let j = 1; j < 10; j++) {
    c.beginPath();
    c.arc(x0, y0, j * 45, 0, tau);
    c.strokeStyle = '#60ff9a2a';
    c.stroke();
  }
  for (let a = 0; a < 100; a++)
    path(
      c,
      `M${x0 + 355 * cos((a * tau) / 100)} ${y0 + 355 * sin((a * tau) / 100)}l${cos((a * tau) / 100) * (a % 5 ? 6 : 19)} ${sin((a * tau) / 100) * (a % 5 ? 6 : 19)}`,
      '#99ffbb80',
      1.4,
    );
  const wave = (x, t) =>
    680 +
    135 * t -
    (1 - t) ** 1.6 * (63 + 48 * sin(x / 150 + i) + 65 * cos(x / 88 - i) + 9 * sin(x * 0.06) + 6 * sin(x * 0.14));
  for (let j = 0; j <= 32; j++) {
    c.beginPath();
    for (let x = 0; x <= w; x += 10) c.lineTo(x, wave(x, j / 32));
    c.strokeStyle = '#63ffa073';
    c.stroke();
    c.lineTo(w, h);
    c.lineTo(0, h);
    c.fillStyle = '#02160e';
    c.fill();
  }
  for (let x = -500; x <= 1900; x += 18) {
    c.beginPath();
    for (let j = 0; j <= 32; j++) {
      let a = x + ((x - 700) * j) / 60;
      c.lineTo(a, wave(a, j / 32));
    }
    c.strokeStyle = '#75ff995c';
    c.stroke();
  }
}
function decorate() {
  document.querySelectorAll('[data-art]').forEach(paint);
  document.querySelectorAll('.field').forEach(plot);
  let area = document.querySelector('textarea');
  if (area) {
    const traceInput = () => {
      const trace = document.querySelector('canvas');
      trace.dataset.seed = area.value.length;
      paint(trace);
    };
    traceInput();
    area.addEventListener('input', traceInput);
  }
}
