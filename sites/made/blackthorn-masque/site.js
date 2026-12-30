const main = document.querySelector('main'),
  $ = (s) => main.querySelector(s);
const masks = ['ruby', 'raven', 'moth'],
  names = ['The Thorn', 'The Raven', 'The Moth'];
const rooms = [
  [
    'Hall',
    'The Great Hall',
    'At seven, leave your coat with the porter and take a glass of sloe gin. The red staircase leads up to the gallery.',
    'door',
    'Claret',
  ],
  [
    'Ballroom',
    'The Ballroom',
    'The quartet strikes up at eight. Find your partner beneath the iron roof. The caller walks everyone through the first steps.',
    'middle',
    'Midnight',
  ],
  [
    'Chapel',
    'The Chapel',
    'At nine, the organist plays by candlelight. Try the pipes yourself before the recital begins.',
    'high',
    'Frost',
  ],
  [
    'Orangery',
    'The Orangery',
    'Follow the scent of bitter orange past the ballroom. At ten, supper is laid among the trees, with hot fish pies and lemon posset.',
    'aisle',
    'Absinthe',
  ],
  [
    'Gallery',
    'The Sea Gallery',
    'At midnight, the curtains part and the masks come off. From the west balcony, watch the lighthouse beam cross the bay.',
    'near',
    'Verdigris',
  ],
];
const hours = [
  [
    '7 pm',
    'The doors open',
    'Enter by the sea gate. Collect your mask and a glass of sloe gin in the Great Hall.',
  ],
  [
    '8 pm',
    'The opening waltz',
    'Meet under the iron roof in the ballroom for the Blackthorn Waltz.',
  ],
  [
    '9 pm',
    'Organ by candlelight',
    'Listen from the chapel pews or join the Lantern Reel next door in the ballroom.',
  ],
  [
    '10 pm',
    'Supper in the orangery',
    'Take a seat among the orange trees. The quartet returns after supper.',
  ],
  ['11 pm', 'The tide turns', 'Gather in sets of eight in the ballroom for the Tide Quadrille.'],
  [
    'Midnight',
    'The unveiling',
    'Take off your mask in the Sea Gallery at the last stroke of twelve.',
  ],
  [
    '1 am',
    'The last dance',
    'Return to the ballroom for the Farewell Waltz. Partners change at every refrain.',
  ],
  ['2 am', 'Carriages', 'Collect your coat in the Great Hall. Carriages leave from the sea gate.'],
];
const dances = ['Blackthorn Waltz', 'Lantern Reel', 'Tide Quadrille', 'Farewell Waltz'];
let state = { claims: {}, mask: null, name: '', answer: 0, signed: false };
try {
  Object.assign(state, JSON.parse(localStorage.getItem('blackthorn')));
} catch {}
function save() {
  try {
    localStorage.setItem('blackthorn', JSON.stringify(state));
    return true;
  } catch {
    notice('This browser has blocked storage. Your changes will only last until you reload.');
    return false;
  }
}
const title = (t) => `<h1 class="k-title">${t}</h1>`;
const rose = '<i class="bloom" aria-hidden="true"></i>';
const mask = (i) => `<img class="mask" src="${masks[i]}.webp" alt="${names[i]} mask">`;
const choice = (key, labels, n, legend) =>
  `<fieldset class="k-choice"><legend>${legend}</legend><div>${labels.map((x, i) => `<label><input type="radio" name="${key}" value="${i}" ${i == n ? 'checked' : ''}>${x}</label>`).join('')}</div></fieldset>`;
const pages = {
  rooms: 'The Rooms',
  hours: 'The Evening',
  masks: 'The Masks',
  dance: 'Dance Card',
  reply: 'Your Reply',
};
function home() {
  main.innerHTML = `<section class="arrival" data-view="left">
 <a href="#masks" class="treasure" data-object aria-label="Choose your mask">${mask(state.mask ?? 0)}</a>
 <div class="invitation">${title('<span>The</span> Blackthorn<br>Masque')}
 <p class="k-text">Saturday, 30 October 2027<br>Blackthorn House, Whitby</p>
 <a class="k-button" href="#reply">${state.signed ? 'View your reply' : 'Reply to the invitation'}</a></div>
 <nav class="k-menu" aria-label="Explore the Masque">${Object.entries(pages)
   .slice(0, 4)
   .map(([k, v]) => `<a href="#${k}">${v}</a>`)
   .join('')}</nav></section>`;
}
function tour(n) {
  const [, name, copy, view, mix] = rooms[n];
  main.dataset.view = view;
  Gothic.set({ mix });
  main.innerHTML = `<div class="tour"><nav class="k-menu" aria-label="Visit a room">${rooms.map(([r], i) => `<a href="#rooms/${i}" ${i === n ? 'aria-current="page"' : ''}>${r}</a>`).join('')}</nav>
 <article class="k-card">${title(name)}<p>${copy}</p>${n === 2 ? '<div class="k-pipes" data-pipes="9"></div>' : `<a class="k-button" href="${n === 1 ? '#dance' : '#hours/' + [0, 1, 2, 3, 5][n]}">${n === 1 ? 'Open dance card' : 'See this hour'}</a>`}</article></div>`;
}
function clock() {
  return `<svg viewBox="-200 -200 400 400" class="clock" aria-hidden="true"><defs><linearGradient id="gold" x2=".4" y2="1"><stop stop-color="var(--metal-pale)"/><stop offset=".42" stop-color="var(--metal-dark)"/><stop offset=".7" stop-color="var(--metal-pale)"/><stop offset="1" stop-color="var(--metal)"/></linearGradient><radialGradient id="dial"><stop stop-color="var(--panel-high)" stop-opacity=".4"/><stop offset="1" stop-color="var(--panel-low)"/></radialGradient></defs>
 <circle r="190" fill="url(#dial)" stroke="url(#gold)" stroke-width="14"/>
 <g stroke="var(--metal)" fill="none"><circle r="180"/><circle r="164"/><circle r="122"/><circle r="116"/>
 ${Array.from({ length: 60 }, (_, i) => `<path transform="rotate(${6 * i})" d="M0 -178v${i % 5 ? 7 : 14}" stroke-width="${i % 5 ? 1 : 4}"/>`).join('')}
 ${'XII I II III IV V VI VII VIII IX X XI'
   .split(' ')
   .map(
     (x, i) =>
       `<g transform="rotate(${30 * i})"><text y="-133" text-anchor="middle" fill="var(--head)" stroke="none" font-size="25">${x}</text><path d="M0 -115Q-55 -65 0 -18Q55 -65 0 -115Z M0 -113Q-29 -64 0 -18Q29 -64 0 -113Z"/></g>`,
   )
   .join('')}</g>
 <g fill="url(#gold)" stroke="var(--metal-pale)"><path d="M0 -164L-6 -133L-2 -119L-3 29L0 43L3 29L2 -119L6 -133Z"/><path id="hand" d="M0 -119L-12 -84L-4 -75L-5 28L0 38L5 28L4 -75L12 -84Z"/><circle r="14"/><circle r="9" fill="var(--rose)"/></g></svg>`;
}
function evening(n) {
  main.innerHTML = `<div class="timepiece">${clock()}</div><article class="k-card">${title('The Evening')}${choice(
    'hour',
    hours.map((h) => h[0]),
    n,
    'Choose an hour',
  )}<div class="event" aria-live="polite"></div></article>`;
  function set(i) {
    $('#hand').style.transform = 'rotate(' + (210 + i * 30) + 'deg)';
    $('.event').innerHTML = `<h3 class="k-title">${hours[i][1]}</h3><p>${hours[i][2]}</p>`;
    Gothic.set({ hour: i < 1 ? 'dusk' : 'midnight', candle: 0.5 + i * 0.06 });
  }
  set(n);
  $('.k-choice').onchange = (e) => {
    set(+e.target.value);
    history.replaceState(history.state, '', '#hours/' + e.target.value);
  };
}
function wardrobe() {
  let i = state.mask ?? 0;
  main.innerHTML = `<div class="display">${mask(i)}</div><div class="fitting">${title('The Masks')}${choice('mask', names, i, 'Try on a mask')}<p class="k-text"></p><button class="k-button"></button><small>Saved on this device only.</small></div>`;
  function fit() {
    $('.display').innerHTML = mask(i);
    $('.k-text').textContent = [
      'Black velvet, gilt thorns and drops of ruby.',
      'Sapphire glass and feathers edged in silver.',
      'Ivory lace with a fringe of seed pearls.',
    ][i];
    $('button').textContent = state.mask === i ? 'Remove this mask' : 'Wear this mask';
  }
  fit();
  $('.k-choice').onchange = (e) => {
    i = +e.target.value;
    fit();
  };
  $('button').onclick = (e) => {
    state.mask = state.mask === i ? null : i;
    if (save())
      news(state.mask === null ? 'Mask removed.' : names[i] + ' is yours for the evening.');
    Gothic.burst(10, e.clientX, e.clientY);
    fit();
  };
}
function card() {
  main.innerHTML = `<article class="letter">${rose}${title('Dance Card')}<p class="owner"></p>${dances.map((d, i) => `<div class="dance"><label class="k-check"><input type="checkbox" value="${i}" ${i in state.claims ? 'checked' : ''}>${hours[[1, 2, 4, 6][i]][0]} &nbsp; ${d}</label><label class="k-field" hidden>Partner<input maxlength="45" placeholder="Partner’s name (optional)"></label></div>`).join('')}<small>Tick a dance to claim it. Your card stays on this device.</small></article>`;
  $('.owner').textContent = state.name.trim() || 'For the evening of 30 October';
  main.querySelectorAll('.dance').forEach((row, i) => {
    const tick = row.querySelector('input'),
      field = row.querySelector('.k-field'),
      partner = field.querySelector('input');
    field.hidden = !tick.checked;
    partner.value = state.claims[i] || '';
    tick.onchange = () => {
      field.hidden = !tick.checked;
      if (tick.checked) state.claims[i] = partner.value;
      else delete state.claims[i];
      if (save()) news(dances[i] + (tick.checked ? ' claimed.' : ' released.'));
    };
    partner.oninput = () => {
      state.claims[i] = partner.value;
      save();
    };
  });
}
function reply() {
  main.innerHTML = `<div class="letter">${rose}<p>Dear Lady Blackthorn,</p><p id="response"></p><p class="signature"></p></div>
 <form class="k-card">${title('Your Reply')}<label class="k-field">Your name<input maxlength="54" name="guest" autocomplete="name"></label>${choice('reply', ['I accept', 'I decline'], state.answer, 'Will you attend?')}<button class="k-button">Save reply</button><a class="k-button" download="Blackthorn reply.txt" hidden>Download saved reply</a><small>This reply stays on your device. It won’t be sent to the host.</small></form>`;
  const field = $('input[name=guest]');
  field.value = state.name;
  function sign() {
    $('#response').textContent = state.answer
      ? 'I regret that I cannot join you at Blackthorn House on 30 October.'
      : 'I shall be delighted to attend the Masque on 30 October.' +
        (state.mask != null ? ' I will wear ' + names[state.mask] + '.' : '');
    $('.signature').textContent = state.name.trim() || 'Your guest';
    $('button').hidden = state.signed;
    const file = $('[download]');
    file.hidden = !state.signed;
    file.href =
      'data:text/plain;charset=utf-8,' +
      encodeURIComponent(
        [
          'The Blackthorn Masque, 30 October 2027',
          'Dear Lady Blackthorn,',
          $('#response').textContent,
          state.name.trim(),
        ].join('\n\n'),
      );
  }
  sign();
  $('form').oninput = () => {
    state.name = field.value;
    state.answer = +$('input:checked').value;
    state.signed = false;
    sign();
    save();
  };
  $('form').onsubmit = (e) => {
    e.preventDefault();
    if (!state.name.trim()) {
      field.focus();
      return notice('Please sign your reply with your name.');
    }
    state.signed = true;
    if (save()) {
      sign();
      news('Your reply is saved on this device.');
      Gothic.swell();
    } else state.signed = false;
  };
}
function frameScene() {
  const mobile = innerWidth <= 850;
  Gothic.look(mobile && ['home', 'masks'].includes(main.className) ? 'door' : null);
}
addEventListener('resize', frameScene);
routes((hash) => {
  let [page, id] = hash.split('/');
  if (!Object.hasOwn(pages, page)) page = '';
  main.className = page || 'home';
  main.dataset.view =
    { dance: 'right', reply: 'middle', hours: 'left', masks: 'right' }[page] || 'left';
  Gothic.set({ mix: 'Midnight', hour: 'midnight', fall: 0.48, mist: 0.36, candle: 0.85 });
  if (page) {
    ({ rooms: tour, hours: evening, masks: wardrobe, dance: card, reply })[page](
      Number.isInteger(+id) && +id >= 0 && +id < (page === 'rooms' ? 5 : 8) ? +id : 0,
    );
    main.insertAdjacentHTML(
      'afterbegin',
      '<a class="k-home" href="#" data-home>Back to the Masque</a>',
    );
  } else home();
  frameScene();
  return { title: (page ? pages[page] + ' | ' : '') + 'The Blackthorn Masque', focus: $('h1') };
});
