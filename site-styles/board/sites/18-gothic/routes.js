// Match keyboard focus to the actual silhouette.
(() => {
  const art = 'img,svg,canvas,video,.picture,[role=img]';
  const css = document.createElement('style');
  css.textContent = `
    @layer kit {
      html[data-pointer-input] body :focus,html body [data-contour]:focus-visible {outline:none!important}
      [data-ring] {position:absolute!important;inset:0!important;width:100%!important;height:100%!important;overflow:visible!important;pointer-events:none!important;z-index:2147483647!important}

    }
    html body [data-outline-art]:focus-visible {outline:none!important;filter:drop-shadow(0 0 1px white) drop-shadow(0 0 2px #143754) drop-shadow(0 0 2px #143754)!important}
    html[data-pointer-input] body :focus {outline:none!important}

  `;
  document.head.append(css);
  const root = document.documentElement;
  // Draw the outline in local coordinates so tilt, scale and clipping apply to
  // the ring too. A painted pseudo-element often supplies the silhouette.
  let clearRing = () => {};
  function contour(e) {
    clearRing();
    if (!e?.matches(':focus-visible') || root.hasAttribute('data-pointer-input')) return;
    const clip = [null, '::before', '::after']
      .map((p) => getComputedStyle(e, p).clipPath)
      .find((path) => path !== 'none');
    if (!clip) {
      const picture = e.matches(art) ? e : e.querySelector(art);
      if (picture && (picture.clientWidth >= e.clientWidth * 0.45 || e.hasAttribute('data-object'))) {
        e.dataset.outlineArt = '';
        clearRing = () => {
          delete e.dataset.outlineArt;
          clearRing = () => {};
        };
      }
      return;
    }
    if (!e.offsetWidth || !e.offsetHeight) return;
    const w = e.clientWidth,
      h = e.clientHeight;
    // Trace the browser's own clip, including curves, calc() and SVG paths.
    const ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ring.setAttribute('viewBox', `0 0 ${w} ${h}`);
    ring.setAttribute('aria-hidden', 'true');
    ring.dataset.ring = '';
    const id = 'edge-' + Math.random().toString(36).slice(2);
    ring.innerHTML = `<defs><filter id="${id}">
      <feMorphology operator="erode" radius="2" in="SourceAlpha" result="inner"/>
      <feMorphology operator="erode" radius="4" in="SourceAlpha" result="hole"/>
      <feFlood flood-color="#152337"/><feComposite in2="SourceAlpha" operator="in" result="dark"/>
      <feFlood flood-color="white"/><feComposite in2="inner" operator="in"/>
      <feComposite in2="dark" operator="over"/><feComposite in2="hole" operator="out"/>
    </filter></defs><g filter="url(#${id})"><rect width="100%" height="100%"/></g>`;
    ring.querySelector('rect').style.cssText = 'fill:white!important;clip-path:' + clip + '!important';
    const position = e.style.position;
    if (getComputedStyle(e).position === 'static') e.style.position = 'relative';
    e.dataset.contour = '';
    e.append(ring);
    clearRing = () => {
      ring.remove();
      delete e.dataset.contour;
      e.style.position = position;
      clearRing = () => {};
    };
  }
  addEventListener(
    'pointerdown',
    () => {
      root.dataset.pointerInput = '';
      clearRing();
    },
    true,
  );
  addEventListener(
    'keydown',
    (e) => {
      if (!e.metaKey && !e.altKey && !e.ctrlKey) delete root.dataset.pointerInput;
    },
    true,
  );
  addEventListener('focusin', (e) => contour(e.target));
  addEventListener('focusout', () => clearRing());
  addEventListener('resize', () => contour(document.activeElement));
})();

// routes(hash => ({title, focus})) renders synchronously. Use real hash links.
window.routes = (render) => {
  history.scrollRestoration = 'manual';
  const positions = new Map();
  let keyboard = false;
  addEventListener('keydown', () => { keyboard = true; }, true);
  addEventListener('pointerdown', () => { keyboard = false; }, true);
  const triggers = () => [...document.querySelectorAll('a,button')];
  const identity = el => el && [el.tagName, el.getAttribute('href'), el.ariaLabel || el.textContent.trim()].join('|');
  // Store each history entry separately, including revisits to the same hash.
  const store = () => {
    const xy = [scrollX, scrollY];
    positions.set(current, xy);
    try {
      sessionStorage.setItem(current, JSON.stringify(xy));
    } catch {}
  };
  let current;
  const save = () => history.replaceState({ ...history.state, xy: [scrollX, scrollY] }, '');
  const show = (initial = false) => {
    if (!history.state?.routeKey)
      history.replaceState(
        { ...history.state, routeKey: 'route-' + Math.random().toString(36).slice(2) },
        '',
      );
    current = history.state.routeKey;
    const { origin, triggerIndex, triggerName } = history.state;
    let xy = positions.get(current);
    if (!xy)
      try {
        xy = JSON.parse(sessionStorage.getItem(current));
      } catch {}
    xy ||= history.state.xy || [0, 0];
    const { title, focus } = render(location.hash.slice(1));
    document.title = title;
    // A generated DOM id disappears on reload. Prefer a supplied id,
    // otherwise restore only if the same trigger is still in that slot.
    const candidate = triggerIndex >= 0 && triggers()[triggerIndex];
    const target = (origin && document.getElementById(origin)) ||
      (candidate && identity(candidate) === triggerName && candidate) || focus;
    if (!initial && target) {
      if (!keyboard) document.documentElement.dataset.pointerInput = '';
      if (target.tabIndex < 0) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    scrollTo({ left: xy[0], top: xy[1], behavior: 'instant' });
  };
  function go(hash, source) {
    store();
    save();
    if (source) {
      history.replaceState({
        ...history.state, origin: source.id,
        triggerIndex: source.id ? -1 : triggers().indexOf(source),
        triggerName: source.id ? '' : identity(source),
      }, '');
    }
    history.pushState(
      { inside: true },
      '',
      hash ? '#' + hash.replace(/^#/, '') : location.href.split('#')[0],
    );
    show();
  }
  addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"],[data-back],[data-home]');
    if (
      !a ||
      e.defaultPrevented ||
      e.button ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      (a.hasAttribute('data-home') && a.hasAttribute('href') && !a.matches('[href^="#"]')) ||
      a.target ||
      a.hasAttribute('download')
    )
      return;
    e.preventDefault();
    // Home always opens the collection, even on a direct visit or from a sibling.
    if (a.hasAttribute('data-home')) go('', a);
    else if (a.hasAttribute('data-back')) history.state?.inside ? history.back() : go('');
    else go(a.hash, a);
  });
  addEventListener('popstate', () => {
    // A Back immediately after scrollTo can beat the scroll event.
    store();
    show();
  });
  addEventListener('pagehide', store);
  addEventListener('scroll', store, { passive: true });
  show(true);
  return go;
};
