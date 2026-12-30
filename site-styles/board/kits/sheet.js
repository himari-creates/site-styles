for (const b of document.querySelectorAll('.sheet-copy'))
  b.onclick = async () => { await navigator.clipboard.writeText(b.dataset.code); news('Copied'); };
if (location.hash === '#shot') for (const b of document.querySelectorAll('.sheet-copy')) b.style.visibility = 'hidden';
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href="#"],.k-menu a');
  if (!a) return;
  e.preventDefault();
  const menu = a.closest('.k-menu');
  if (menu) { menu.querySelector('[aria-current]')?.removeAttribute('aria-current'); a.setAttribute('aria-current', 'page'); }
});
