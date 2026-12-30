const grid = document.querySelector('#grid');
const dialog = document.querySelector('dialog');
const promptText = document.querySelector('#prompt');
const statusText = dialog.querySelector('output');
const views = { sites: examples, kits, layouts };
const board = '../site-styles/board/';
const number = kit => kit.id.slice(0, 2);
const label = kit => number(kit) + ' ' + kit.name;
document.querySelector('#total').textContent = examples.length;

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
  return node;
}

function render() {
  const slug = location.hash.slice(1).split('?')[0];
  const view = Object.hasOwn(views, slug) ? slug : 'sites';
  for (const link of document.querySelectorAll('nav a')) {
    if (link.hash === '#' + view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  grid.dataset.view = view;
  document.querySelector('#layout-note').hidden = view !== 'layouts';
  grid.replaceChildren(...views[view].map((item, index) => card(item, view, index)));
}
window.addEventListener('hashchange', render);
render();
