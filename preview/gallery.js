const grid = document.querySelector('#grid');
const dialog = document.querySelector('dialog');
const promptText = document.querySelector('#prompt');
const statusText = dialog.querySelector('output');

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

function card(item, index) {
  const node = document.querySelector('template').content.firstElementChild.cloneNode(true);
  const visit = node.querySelector('.visit');
  const image = visit.querySelector('img');
  const detail = node.querySelector('.style');
  const button = node.querySelector('button');
  node.querySelector('h2').textContent = item.name;
  if (index > 7) image.loading = 'lazy';
  detail.textContent = String(item.style).padStart(2, '0') + ' ' + styleNames[item.style - 1];
  visit.href = (item.legacy ? '../sites/made/' : 'sites/') + item.slug + '/index.html';
  image.src = (item.legacy ? '../sites/previews/' : 'pics/run-') + item.slug + '.jpg';
  button.setAttribute('aria-label', 'View prompt for ' + item.name);
  button.onclick = () => showPrompt(item);
  return node;
}

const byStyle = [...examples].sort((a, b) => a.style - b.style);
grid.replaceChildren(...byStyle.map(card));
