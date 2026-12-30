const grid = document.querySelector('#grid');
const search = document.querySelector('input[type=search]');
const crt = document.querySelector('#crt');
const dialog = document.querySelector('dialog');
const promptText = document.querySelector('#prompt');
const statusText = dialog.querySelector('output');
const views = ['sites', 'new', 'kits', 'layouts'];
const board = '../site-styles/board/';
const number = kit => kit.id.slice(0, 2);
const label = kit => number(kit) + ' ' + kit.name;
document.querySelector('#total').textContent = examples.length;

function setCRT(on) {
  document.documentElement.classList.toggle('crt', on);
  crt.setAttribute('aria-checked', String(on));
}
try { setCRT(localStorage.getItem('site-styles.crt') !== 'off'); } catch { /* Private files can block storage. */ }
crt.onclick = () => {
  const on = crt.getAttribute('aria-checked') !== 'true';
  setCRT(on);
  try { localStorage.setItem('site-styles.crt', on ? 'on' : 'off'); } catch {}
};

function showPrompt(item) {
  document.querySelector('#title').textContent = item.name;
  promptText.textContent = item.prompt;
  statusText.textContent = '';
  dialog.showModal();
}
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
document.querySelector('#copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(promptText.textContent);
    statusText.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(promptText);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    statusText.textContent = 'Press ⌘C or Ctrl+C to copy.';
  }
};

function card(item, view, index) {
  const node = document.querySelector('template').content.firstElementChild.cloneNode(true);
  const visit = node.querySelector('.visit');
  const image = visit.querySelector('img');
  const detail = node.querySelector('.style');
  const button = node.querySelector('button');
  const kit = item.style ? kits[item.style - 1] : kits.find(k => k.id === item.id);
  node.querySelector('h2').textContent = item.name;
  if (index > 7) image.loading = 'lazy';
  detail.href = board + 'index.html#' + kit.id;
  detail.textContent = label(kit);
  if (view === 'kits') {
    image.src = '../site-styles/styles/' + kit.id + '/kit.jpg';
    visit.href = board + 'kits/' + kit.id + '.html';
    detail.textContent = 'Style ' + number(kit);
    button.remove();
  } else if (view === 'layouts') {
    image.src = 'pics/' + item.picture;
    visit.href = board + 'ui.html?style=' + kit.id;
    button.remove();
  } else {
    visit.href = (item.legacy ? '../sites/made/' : 'sites/') + item.slug + '/index.html';
    image.src = (item.legacy ? '../sites/previews/' : 'pics/run-') + item.slug + '.jpg';
    button.setAttribute('aria-label', 'View prompt for ' + item.name);
    button.onclick = () => showPrompt(item);
  }
  node.dataset.search = [item.name, label(kit), item.prompt || ''].join(' ').toLowerCase();
  node.dataset.number = Number(number(kit));
  return node;
}

function filter() {
  const q = search.value.trim().toLowerCase();
  const n = q.match(/^#?(\d+)$/);
  let visible = 0;
  for (const card of grid.children) {
    card.hidden = n ? card.dataset.number !== String(Number(n[1])) : !card.dataset.search.includes(q);
    if (!card.hidden) visible++;
  }
  document.querySelector('#empty').hidden = visible > 0;
  document.querySelector('#count').textContent = visible + (visible === 1 ? ' result' : ' results');
}
function render() {
  const [slug, query] = location.hash.slice(1).split('?');
  const view = views.includes(slug) ? slug : 'sites';
  for (const a of document.querySelectorAll('nav a')) {
    if (a.getAttribute('href') === '#' + view) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  search.placeholder = 'Search ' + (view === 'new' ? 'new sites' : view);
  search.value = new URLSearchParams(query).get('q') || '';
  const items = { sites:examples, new:examples.filter(site => site.fresh), kits, layouts }[view];
  grid.dataset.view = view;
  document.querySelector('#layout-note').hidden = view !== 'layouts';
  grid.replaceChildren(...items.map((item, index) => card(item, view, index)));
  filter();
}
search.oninput = () => {
  const hash = document.querySelector('nav [aria-current]').hash;
  try {
    history.replaceState(null, '', hash + (search.value ? '?q=' + encodeURIComponent(search.value) : ''));
  } catch { /* Some browsers restrict local history updates. Filtering still works. */ }
  filter();
};
document.querySelector('#empty button').onclick = () => {
  search.value = '';
  search.oninput();
  search.focus();
};
window.addEventListener('hashchange', render);
render();
