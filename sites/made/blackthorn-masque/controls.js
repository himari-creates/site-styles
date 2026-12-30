// Bind a drawn surface to an accessible range. Map a pointer to a fraction.
window.adjust = (
  surface,
  label,
  draw,
  { min = 0, max = 100, step = 1, value = min, at = (x, y) => x } = {},
) => {
  const input = document.createElement('input');
  Object.assign(input, { type: 'range', min, max, step, value });
  input.setAttribute('aria-label', label);
  input.style.cssText =
    'position:absolute;width:1px;height:1px;clip-path:inset(50%);opacity:0;pointer-events:none';
  surface.before(input);
  surface.style.touchAction = 'none';
  input.onfocus = () => surface.setAttribute('data-adjust-focus', '');
  input.onblur = () => surface.removeAttribute('data-adjust-focus');
  const move = (e) => {
    const b = surface.getBoundingClientRect();
    input.value = min + (max - min) * at((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  surface.onpointerdown = (e) => {
    if (e.button || !e.isPrimary) return;
    e.preventDefault();
    input.focus({ preventScroll: true });
    surface.setPointerCapture(e.pointerId);
    move(e);
  };
  surface.onpointermove = (e) => {
    if (surface.hasPointerCapture(e.pointerId)) move(e);
  };
  surface.onpointerup = (e) => {
    if (!surface.hasPointerCapture(e.pointerId)) return;
    move(e);
    input.dispatchEvent(new Event('change', { bubbles: true }));
  };
  input.oninput = () => draw(input.valueAsNumber, input);
  input.oninput();
  return input;
};

// Paint .news and .notice in the current material.
let newsTimer, newsElement;
function liveRegion() {
  if (newsElement?.isConnected) return;
  newsElement = document.createElement('div');
  newsElement.className = 'news';
  newsElement.setAttribute('role', 'status');
  newsElement.setAttribute('aria-atomic', 'true');
  document.body.append(newsElement);
}
if (document.body) liveRegion();
else addEventListener('DOMContentLoaded', liveRegion, { once: true });
window.news = (text) => {
  liveRegion();
  clearTimeout(newsTimer);
  newsElement.textContent = text;
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    newsElement.animate([{ translate: '0 -120%' }, { translate: '0 0' }], {
      duration: 220,
      easing: 'ease-out',
    });
  newsTimer = setTimeout(() => (newsElement.textContent = ''), 3500);
};
window.notice = (content, name = 'Message') => {
  const box = document.createElement('dialog');
  box.className = 'notice';
  box.setAttribute('role', 'alertdialog');
  box.setAttribute('aria-label', name);
  const body = document.createElement('div'),
    close = document.createElement('button');
  body.id = 'message-' + Math.random().toString(36).slice(2);
  body.append(content);
  box.setAttribute('aria-describedby', body.id);
  close.type = 'button';
  close.dataset.close = '';
  close.setAttribute('aria-label', 'Close');
  close.textContent = '\u00d7';
  box.append(body, close);
  box.onclick = (e) => {
    if (
      close.contains(e.target) ||
      !e.target.closest('a,button,input,textarea,select,label,form,[contenteditable]')
    )
      box.close();
  };
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
  return box;
};
