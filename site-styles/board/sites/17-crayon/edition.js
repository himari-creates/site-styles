// Native file navigation gives each piece a bookmark, Back and scroll restoration.
const main = document.querySelector('main'),
  query = new URLSearchParams(location.search);
const safe = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const key = 'edition:' + location.pathname,
  read = (suffix, fallback) => JSON.parse(localStorage.getItem(key + suffix) || 'null') ?? fallback;
const additions = read(':local', []),
  entries = source
    .trim()
    .split('\n')
    .map((line, id) => {
      const [title, text, art, mark] = line.split('|');
      return { title, text, art, mark, id };
    });
const lookup = (id) => [...entries, ...additions].find((e) => String(e.id) === id);
const requested = lookup(query.get('entry')),
  edit = query.has('write'),
  home = 'grown.html';
const link = (e) => '?entry=' + e.id;
const search = (hint) =>
  '<input type="search" aria-label="' + hint + '" placeholder="' + hint + '"><output aria-live="polite"></output>';
function render() {
  if (edit) {
    document.title = words.write + ' | ' + document.title;
    main.innerHTML = compose();
    const form = document.querySelector('form'),
      draft = read(':draft', {}),
      fields = [...form.querySelectorAll('[name]')];
    for (const f of fields) if (f.name in draft) f.value = draft[f.name];
    const data = () => Object.fromEntries(new FormData(form));
    form.oninput = () => {
      form.querySelector('output').textContent = '';
      try {
        localStorage.setItem(key + ':draft', JSON.stringify(data()));
      } catch {
        form.querySelector('output').textContent = 'Storage unavailable. Keep this page open.';
      }
    };
    form.onsubmit = (event) => {
      event.preventDefault();
      const item = data();
      if (!item.title.trim() || !item.text.trim()) {
        form.querySelector('output').textContent = words.error;
        return;
      }
      item.id = Date.now();
      item.art = personalArt(item);
      item.mark = words.mine;
      try {
        localStorage.setItem(key + ':local', JSON.stringify([item, ...additions]));
        localStorage.removeItem(key + ':draft');
        location.replace(home + '#e' + item.id);
      } catch {
        form.querySelector('output').textContent =
          'Could not save on this device. Copy your words before leaving.';
      }
    };
  } else if (requested) {
    document.title = requested.title + ' | ' + document.title;
    main.innerHTML = story(requested);
  } else {
    main.innerHTML = collection();
    const box = document.querySelector('input[type=search]');
    const filter = () => {
      const q = box.value.trim().toLowerCase();
      let shown = 0;
      for (const e of [...entries, ...additions]) {
        const node = document.getElementById('e' + e.id);
        node.hidden = !!q && !(e.title + ' ' + e.text + ' ' + e.mark).toLowerCase().includes(q);
        if (!node.hidden) shown++;
      }
      document
        .querySelectorAll('[data-group]')
        .forEach((g) => (g.hidden = !g.querySelector('[data-entry]:not([hidden])')));
      main.classList.toggle('finding', !!q);
      document.querySelector('output').textContent = q ? (shown ? shown + ' found' : words.none) : '';
    };
    box.oninput = filter;
    addEventListener('pageshow', filter);
  }
  decorate();
}
render();

addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  if (event.target.type === 'search' && event.target.value) return;
  document.querySelector('[data-home]')?.click();
});
