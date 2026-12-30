const $ = (x) => document.querySelector(x),
  main = $('main');
const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
let state = JSON.parse(localStorage.getItem('saffron-row') || 'null') || {
  mix: {},
  basket: [],
  name: '',
  dish: 0,
  q: '',
};
const save = () => localStorage.setItem('saffron-row', JSON.stringify(state));
const icon = (d) =>
  '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  d +
  '</svg>';
const search = icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>');
function nav(hash) {
  return (
    '<nav class="k-menu"><a class="brand press" data-home href="#">Saffron Row</a>' +
    [
      ['', 'Cabinet'],
      ['blend', 'Blend studio'],
      ['basket', icon('<path d="M4 8h16l1 13H3L4 8Zm4 2V6a4 4 0 0 1 8 0v4"/>') + 'Basket'],
    ]
      .map(
        ([url, name]) =>
          '<a ' +
          (!url ? 'class="cab" ' : '') +
          (hash === url ? 'aria-current="page"' : '') +
          ' href="#' +
          url +
          '">' +
          name +
          '</a>',
      )
      .join('') +
    '</nav>'
  );
}
const pairings = {
  0: 'chicken tacos BBQ barbecue fish seafood pork ribs beans hummus roasted vegetables',
  1: 'biryani kheer coffee tea chai buns',
  2: 'curry apple pie oatmeal porridge chai coffee french toast banana bread',
  3: 'chicken duck pho noodles broth tea',
  4: 'chicken curry fish cauliflower lentils eggs golden milk tea',
  5: 'chicken steak pork pasta eggs salad potatoes fish salmon',
  6: 'paella risotto seafood pilaf biryani chicken',
  7: 'tacos chili chicken lamb kebab falafel hummus beans curry',
  8: 'pizza pasta noodles chili oil',
  9: 'beef stew chicken broth beans',
  10: 'chicken curry lamb tacos fish pork',
  11: 'chai pumpkin pie gingerbread',
  12: 'pork chicken sausage salmon fish',
  13: 'salad chicken kebab lamb',
  14: 'pasta potatoes pumpkin pie eggnog',
  15: 'chicken tea curry pumpkin pie gingerbread',
  16: 'lamb chicken fish',
  17: 'pickles potato salad',
  18: 'pasta pizza tomatoes salad lamb chicken',
  19: 'chicken jerk barbecue pork pumpkin pie',
  20: 'chicken curry potato',
  21: 'fish chicken pork dumplings noodles',
  22: 'tacos chili beef chicken',
  23: 'ice cream pudding cake cookies',
  24: 'potato rosemary bread lamb chicken beef',
  25: 'biryani chicken curry',
  27: 'chicken tacos chili hot sauce',
  28: 'chicken potatoes salmon fish beef',
  31: 'bread naan',
  34: 'chicken tacos beef chili',
  35: 'noodles tofu sushi',
  36: 'tea salad lamb',
  37: 'chicken stir fry tofu noodles',
  40: 'chicken thai curry fish seafood',
  41: 'tacos pork chicken',
  43: 'chicken fish pilaf',
  45: 'pho beef cinnamon tea',
  48: 'chicken curry lamb',
  49: 'pasta squash chicken pork turkey',
  51: 'chicken beef stew',
  54: 'pasta chicken steak potatoes bread',
  55: 'beef chicken potatoes',
  57: 'fish salmon chicken salad',
  58: 'duck chocolate',
  59: 'tacos chili pork chicken',
};
function match(s, q) {
  let str = [
    s.name,
    s.origin,
    s.note,
    pairings[s.id] || '',
    ...s.tags.split('').map((i) => dishes[i]),
    s.tags.includes('1') ? 'curry' : '',
    s.tags.includes('4') ? 'vegetable veggies' : '',
    s.tags.includes('5') ? 'cake cookies bread' : '',
    s.tags.includes('7') ? 'stew broth' : '',
  ]
    .join(' ')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return q
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .split(/\s+/)
    .every((t) => str.includes(t.replace(/^potatoes$/, 'potato').replace(/s$/, '')));
}
const prints = new Map();
function printJar(t) {
  const id = t.dataset.id;
  if (!prints.has(id)) {
    plate(t, spices[id]);
    prints.set(id, t);
  } else if (t !== prints.get(id)) t.replaceWith(prints.get(id));
}
const observer = new IntersectionObserver(
  (items) =>
    items.forEach(({ target: t, isIntersecting: on }) => {
      if (on) {
        printJar(t);
        observer.unobserve(t);
      }
    }),
  { rootMargin: '350px' },
);
function grid() {
  observer.disconnect();
  let list = spices.filter((s) => (!state.dish || s.tags.includes(state.dish)) && match(s, state.q));
  $('.collection').innerHTML =
    list
      .map(
        (s) =>
          `<a class="jar" href="#jar-${s.id}"><canvas width="230" height="262" data-id="${s.id}" aria-hidden="true"></canvas><span class="k-title">${s.name}</span><em>${s.origin}</em></a>`,
      )
      .join('') ||
    '<div class="empty"><p>No jars match this search.</p><button class="k-button" id="reset">Show all spices</button></div>';
  document.querySelectorAll('.jar canvas').forEach((c) => {
    if (prints.has(c.dataset.id)) printJar(c);
    else observer.observe(c);
  });
  if ($('#reset'))
    $('#reset').onclick = () => {
      state.dish = 0;
      state.q = '';
      save();
      cabinet();
    };
}
function cabinet() {
  main.innerHTML =
    nav('') +
    `<header class="hero"><canvas class="branch"></canvas><canvas class="branch right"></canvas><h1 class="k-title">The Spice Cabinet</h1>
<label class="k-field search">${search}<input type="search" aria-label="Search by spice, origin or dish" placeholder="Search spices or dishes" value="${esc(state.q)}"></label>
<fieldset class="k-choice" aria-label="What are you cooking?"><div>${dishes.map((d, i) => `<label><input type="radio" name="dish" value="${i}" ${state.dish === i ? 'checked' : ''}>${d}</label>`).join('')}</div></fieldset></header><section class="collection" aria-label="Spice jars"></section>`;
  document.querySelectorAll('.branch').forEach((c) => plate(c));
  $('.search input').oninput = (e) => {
    state.q = e.target.value;
    save();
    grid();
  };
  $('.k-choice').onchange = (e) => {
    state.dish = +e.target.value;
    save();
    grid();
  };
  grid();
}
const go = routes((hash) => {
  observer.disconnect();
  let s = /^jar-\d+$/.test(hash) && spices[hash.slice(4)];
  if (hash === 'blend') studio();
  else if (hash === 'basket') basket();
  else if (s && hash.startsWith('jar-')) detail(s);
  else cabinet();
  shiftNav();
  return { title: $('h1').textContent + ' | Saffron Row', focus: $('h1') };
});
function addTin(item) {
  const prev = state.basket.find((b) => b.key === item.key);
  if (prev) prev.qty++;
  else state.basket.push({ ...item, qty: 1 });
  save();
  news(item.name + ' added to your basket');
}
function detail(s) {
  main.innerHTML =
    nav('') +
    `<section class="inside two">
<div><canvas class="big"></canvas></div>
<div class="k-stack"><h1 class="k-title">${s.name}</h1><em class="pencil">${s.origin}</em>
<p class="k-lead">${s.note}</p><p>Good for ${new Intl.ListFormat('en').format(s.tags.split('').map((i) => dishes[i].toLowerCase()))}.</p>
<div class="k-row"><button class="k-button" id="tin">Add ${s.weight} g tin · $${s.price}</button><button class="k-button k-second" id="mix">Add to blend</button></div>
<div class="k-row"><button class="k-link" data-back>Back</button><a class="k-link" href="#basket">View basket</a></div></div></section>`;
  plate($('.big'), s, 3);
  $('#tin').onclick = () => addTin({ key: s.id, name: s.name, desc: s.weight + ' g tin', price: s.price });
  $('#mix').onclick = () => {
    state.mix[s.id] = (state.mix[s.id] || 0) + 1;
    save();
    go('blend');
  };
}
function studio() {
  main.innerHTML =
    nav('blend') +
    `<section class="inside two studio"><div class="k-stack recipe"><h1 class="k-title">Blend studio</h1>
<canvas class="big"></canvas><label class="k-field">Name your blend<input maxlength="44" placeholder="My house blend" value="${esc(state.name)}"></label>
<div id="buy"></div><p>We save your recipe in this browser.</p></div>
<div class="k-stack"><div class="k-card k-stack" id="parts"></div>
<label class="k-field">Choose your spices<input id="find" type="search" placeholder="Search spices or dishes"></label><div class="pick"></div></div></section>`;
  $('.recipe input').oninput = (e) => {
    state.name = e.target.value;
    save();
  };
  $('#find').oninput = choices;
  updateMix();
}
function choices() {
  $('.pick').innerHTML =
    spices
      .filter((s) => match(s, $('#find').value))
      .map(
        (s) =>
          `<button class="k-button k-second" data-pick="${s.id}" ${state.mix[s.id] ? 'disabled' : ''}>${s.name}</button>`,
      )
      .join('') || '<p>No matching spices.</p>';
  $('.pick').onclick = (e) => {
    let id = e.target.dataset.pick;
    if (id !== undefined) {
      state.mix[id] = 1;
      updateMix();
      document.querySelector('.pick button:not(:disabled)')?.focus({ preventScroll: true });
      news(spices[id].name + ' added to the blend');
    }
  };
}
function stepper(i, n, name) {
  return `<button class="k-button k-second" aria-label="${n === 1 ? 'Remove' : 'Decrease'} ${esc(name)}" data-item="${i}" data-step="-1">−</button><span>${n}</span><button class="k-button k-second" aria-label="Increase ${esc(name)}" data-item="${i}" data-step="1">+</button>`;
}
function updateMix() {
  save();
  const entries = Object.entries(state.mix),
    total = entries.reduce((a, [i, n]) => a + n, 0);
  let price = 2,
    desc = [];
  const layers = entries.map(([i, n]) => {
    let s = spices[i];
    price += ((n / total) * 20 * s.price) / s.weight;
    desc.push(s.name + ' (' + n + (n === 1 ? ' part)' : ' parts)'));
    return { color: s.color, height: (165 * n) / total };
  });
  price = Math.ceil(price);
  $('.recipe canvas').hidden = false;
  plate(
    $('.recipe canvas'),
    { id: 68, name: 'Blend', type: 'powder', empty: !total, color: layers[0]?.color || '#bf9a64', layers },
    3,
  );
  $('#parts').innerHTML =
    '<h3 class="k-title">Your recipe</h3>' +
    (total
      ? '<p>Set the number of parts by weight for each spice.</p>' +
        entries
          .map(
            ([i, n]) =>
              `<div class="k-row compact"><strong>${spices[i].name}</strong>${stepper(i, n, spices[i].name)}</div>`,
          )
          .join('')
      : '<p>Pick two or more spices to fill a 20 g tin. We’ll grind and mix them together.</p>');
  $('#parts').onclick = (e) => {
    const { step, item } = e.target.dataset;
    if (!step) return;
    if (!(state.mix[item] += +step)) delete state.mix[item];
    updateMix();
    restoreControl(item, step);
  };
  $('#buy').innerHTML =
    entries.length > 1
      ? `<button class="k-button">Add 20 g tin · $${price}</button>`
      : entries.length
        ? '<p>Add one more spice to make a blend.</p>'
        : '';
  $('#buy').onclick = (e) => {
    if (!e.target.closest('button')) return;
    let name = state.name.trim() || 'My house blend';
    addTin({
      key: JSON.stringify([name, state.mix]),
      name,
      price,
      desc: '20 g tin, ' + desc.join(', '),
      layers,
    });
  };
  choices();
}
function restoreControl(item, step) {
  let el =
    document.querySelector('[data-item="' + item + '"][data-step="' + step + '"]') ||
    document.querySelector('[data-step]') ||
    document.querySelector('#find,.inside a');
  el?.focus({ preventScroll: true });
}
function basket() {
  let items = state.basket,
    total = items.reduce((sum, b) => sum + b.price * b.qty, 0);
  main.innerHTML =
    nav('basket') +
    `<section class="inside"><h1 class="k-title">Your basket</h1>` +
    (items.length
      ? `<div class="two order"><div class="k-stack" id="lines">${items.map((b, i) => `<div class="k-row compact"><canvas></canvas><strong>${esc(b.name)}<br>$${b.price * b.qty}</strong>${stepper(i, b.qty, b.name)}</div><p>${esc(b.desc)}</p>`).join('')}</div>
<aside class="k-card k-stack"><h3 class="k-title">Total $${total}</h3><p>Your basket stays in this browser. Download an order slip to share with the merchant. No order or payment is sent here.</p><button class="k-button" id="slip">Download order slip</button><a href="#" class="k-link">Keep shopping</a></aside></div>`
      : '<div class="k-stack vacant"><canvas class="branch right"></canvas><p class="k-lead">Your basket is empty.</p><div class="k-row"><a class="k-button" href="#">Browse spices</a><a class="k-button k-second" href="#blend">Make a blend</a></div></div>') +
    '</section>';
  if (!items.length) {
    plate($('.branch'));
    return;
  }
  document.querySelectorAll('#lines canvas').forEach((c, i) => {
    let b = items[i];
    plate(
      c,
      b.layers
        ? { name: 'Blend', type: 'powder', color: b.layers[0].color, layers: b.layers }
        : spices[b.key],
      1,
    );
  });
  $('#lines').onclick = (e) => {
    let { step, item } = e.target.dataset;
    if (!step) return;
    if (!(items[item].qty += +step)) items.splice(+item, 1);
    save();
    basket();
    restoreControl(item, step);
  };
  $('#slip').onclick = () => {
    let slip =
      'Saffron Row — Order request\n\n' +
      items.map((b) => b.qty + ' × ' + b.name + ' — $' + b.qty * b.price + '\n' + b.desc).join('\n\n') +
      '\n\nTotal $' +
      total +
      ' USD\nUnpaid';
    let a = document.createElement('a');
    a.download = 'Saffron Row order.txt';
    a.href = URL.createObjectURL(new Blob([slip], { type: 'text/plain' }));
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    news('Order slip prepared');
  };
}
function shiftNav() {
  $('nav')?.classList.toggle('scrolled', scrollY > 12);
}
addEventListener('scroll', shiftNav, { passive: true });
shiftNav();
