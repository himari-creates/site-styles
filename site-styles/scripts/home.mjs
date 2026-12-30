// This runs in the page. Count the printed words, not the accessible name
// of an otherwise unlabelled cross. A hash is not proof of a destination.
export function homeView(root, mast, press = false) {
  const scroller = document.querySelector('[data-scroller]') || document.scrollingElement;
  const visible = (e) =>
    e.getClientRects().length &&
    !e.closest('[inert],[hidden]') &&
    e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const headline = [...document.querySelectorAll('h1,h2,[role=heading]')].find(visible);
  const heading = (headline?.ariaLabel || headline?.innerText || '').trim().replace(/\s+/g, ' ');
  const popup = [
    ...document.querySelectorAll('dialog[open],[role=dialog],[role=alertdialog],:popover-open'),
  ].some((e) => {
    const box = e.getBoundingClientRect();
    return visible(e) && box.width * box.height < innerWidth * innerHeight * 0.85;
  });
  const state = {
    heading,
    title: document.title,
    popup,
    url: location.href,
    length: history.length,
    long: scroller.scrollHeight > 2 * scroller.clientHeight,
  };
  const base = new URL(root);
  const home = (href) => {
    const u = new URL(href, location.href);
    return (
      u.pathname === base.pathname &&
      u.search === base.search &&
      u.origin === base.origin &&
      (!u.hash || u.hash === base.hash || /^#(?:home|index|\/)$/.test(u.hash))
    );
  };
  const candidates = [];
  for (const e of document.querySelectorAll('a[href],button,[role=button],[data-home]')) {
    if (
      !visible(e) ||
      e.matches('[download],[target=_blank]') ||
      e.disabled ||
      e.matches('form button:not([type=button]),[aria-disabled=true]')
    )
      continue;
    const text = (e.innerText || '').trim().replace(/\s+/g, ' ');
    const hint = [e.id, e.className, e.ariaLabel, e.dataset.go, e.dataset.page].join(' ');
    const marked = e.hasAttribute('data-home');
    const link = e.getAttribute('href');
    if (link) {
      let target;
      try {
        target = new URL(link, location.href);
      } catch {
        continue;
      }
      if (
        !['file:', 'https:', 'http:'].includes(target.protocol) ||
        target.origin !== base.origin ||
        (target.protocol === 'file:' && !target.href.startsWith(new URL('.', base).href))
      )
        continue;
    }
    const destination =
      /^(home|all .+|(?:back|return|go) to .+|front page|main (menu|page)|start page|contents|index)$/i.test(
        text,
      );
    const direct = link != null && home(link) && new URL(link, location.href).href !== location.href;
    if (
      !marked &&
      !direct &&
      !destination &&
      !e.matches('[data-back],[data-close]') &&
      !/^(?:back|home|return|exit|close|leave|outside|rewind)\b/i.test(text) &&
      !/\b(back|home|return|exit|close|leave|outside|rewind)\b/i.test(hint) &&
      !/^[x\u00d7\u2715]$/i.test(text)
    )
      continue;
    const b = e.getBoundingClientRect(),
      x = b.left + b.width / 2,
      y = b.top + b.height / 2;
    const inView =
      b.top >= -1 &&
      b.bottom <= innerHeight + 1 &&
      x > 0 &&
      x < innerWidth &&
      [0.25, 0.5, 0.75].some((f) => e.contains(document.elementFromPoint(b.left + b.width * f, y)));
    const title =
      e.matches('.brand,[itemprop=name]') ||
      !!e.closest('h1,h2,[role=heading]') ||
      !!e.querySelector('h1,h2,[role=heading]') ||
      (text && mast && text.toLowerCase() === mast.toLowerCase());
    const words =
      !/^(?:leave|close|fold|dismiss|hide)\b/i.test(text) &&
      (destination || /\s/.test(text) || !/^[a-z]+$/i.test(text)) &&
      /\p{L}/u.test(text) &&
      !/^(x|back|go back|return|close|exit|rewind|set down|put down|fold up|put( it)? back|dismiss|cancel|leave)$/i.test(
        text,
      );
    const errors = [];
    if (e.tabIndex < 0 || !e.matches('a[href],button,[role=button]'))
      errors.push('make it keyboard accessible');
    // A menu entry, the site's own name or a labelled button all count.
    if (!words && !title) errors.push('name the destination in visible words');
    const face =
      [...e.querySelectorAll('*')].reverse().find((n) => visible(n) && n.innerText?.trim() === text) || e;
    const style = getComputedStyle(face),
      font = parseFloat(style.fontSize);
    const solid = (c) => /^rgb\(/.test(c);
    const painted = (s) =>
      solid(s.backgroundColor) ||
      s.backgroundImage !== 'none' ||
      parseFloat(s.borderTopWidth) > 0 ||
      s.boxShadow !== 'none';
    const body = [face, e].find(
      (n) =>
        painted(getComputedStyle(n)) ||
        ['::before', '::after'].some((p) => {
          const s = getComputedStyle(n, p);
          return s.content !== 'none' && painted(s);
        }),
    );
    const s = getComputedStyle(body || e);
    if (words && solid(style.color) && solid(s.backgroundColor) && s.backgroundImage === 'none') {
      const lum = (color) =>
        color.match(/\d+/g).reduce((sum, v, i) => {
          const n = v / 255;
          return sum + [0.2126, 0.7152, 0.0722][i] * (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
        }, 0.05);
      const ratio = lum(style.color) / lum(s.backgroundColor);
      if (Math.max(ratio, 1 / ratio) < 4.5) errors.push('weak contrast');
    }
    candidates.push({
      e,
      text,
      errors,
      inView,
      score: 80 * marked + 40 * direct + 35 * e.hasAttribute('data-back') + 32 * destination + 100 * inView + 12 * words - 45 * title +
        22 * !errors.length + 60 * /\bhome\b/i.test(e.ariaLabel || ''),
      place: [x / innerWidth, y / innerHeight],
      body: [
        s.backgroundColor,
        s.backgroundImage,
        s.clipPath,
        s.borderRadius,
        s.borderTopWidth,
        style.fontFamily,
        font,
        e.querySelector('img')?.src,
      ].join('|'),
    });
  }
  // Prefer the actual destination over a redundant linked masthead.
  const best = candidates.sort((a, b) => b.score - a.score)[0];
  if (!best) return { ...state, errors: ['no visible route home'] };
  const { e, ...details } = best;
  if (press && best.inView) e.click();
  return { ...state, ...details };
}

// Where it sits, what it looks like and how it moves are the site's own business.
export function homeIssues(first) {
  return [...first.errors];
}
