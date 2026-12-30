// Keep this function self-contained for Chrome.
export function exits() {
  const issues = [],
    box = (e) => e.getBoundingClientRect();
  const live = (e) =>
    e &&
    box(e).width > 1 &&
    box(e).height > 1 &&
    e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
    !e.closest('[inert]');
  const all = (s, root = document) => [...root.querySelectorAll(s)].filter(live);
  const controls =
    'button,[role=button],a[href],input[type=button],input[type=submit],[data-close],[data-dismiss],.close,#close';
  const name = (e) => (e.ariaLabel || e.title || e.value || e.innerText || '').trim();
  const cross = (e) =>
    (/^[x\u00d7\u2715\u2716\u2a2f]$/i.test(e.innerText?.trim()) && !e.closest('#keys,.keys,.keyboard,.keypad,[role=grid],.board')) ||
    e.matches('[data-icon=close]') ||
    !!e.querySelector('[data-icon=close]') ||
    (!e.innerText?.trim() &&
      (/^(close|dismiss|cancel)\b/i.test(name(e)) ||
        e.matches('[data-close],[data-dismiss],.close,#close,.settings__close')));
  const painted = (c) =>
    !['transparent', 'rgba(0, 0, 0, 0)'].includes(c.backgroundColor) ||
    c.backgroundImage !== 'none' ||
    c.boxShadow !== 'none' ||
    c.textShadow !== 'none' ||
    c.filter.includes('drop-shadow') ||
    ['Top', 'Bottom', 'Left', 'Right'].some(
      (k) => parseFloat(c['border' + k + 'Width']) > 0 && c['border' + k + 'Color'] !== 'rgba(0, 0, 0, 0)',
    );
  const list = all(controls).filter(cross);
  for (const e of list) {
    const label = name(e) || 'unnamed',
      b = box(e);
    const flag = (why) => issues.push('close-' + why + ' ' + label);
    if (b.width < 43 || b.height < 43) flag('target under 44px');
    if (e.tabIndex < 0 || e.disabled || !name(e) || /^[x\u00d7\u2715\u2716]$/i.test(label)) flag('keyboard or name');
    if (
      !e.matches(':focus-visible') &&
      getComputedStyle(e).outlineStyle !== 'none' &&
      getComputedStyle(e).outlineColor !== 'rgba(0, 0, 0, 0)'
    )
      flag('ring');
    for (const n of [e, ...all('svg,span,i', e)]) {
      const c = getComputedStyle(n);
      if (painted(c) || (n.matches('svg') && n.querySelector('circle,ellipse,rect'))) flag('paint');
      for (const side of ['::before', '::after']) {
        const p = getComputedStyle(n, side);
        if (
          !['none', 'normal'].includes(p.content) &&
          p.display !== 'none' &&
          ((painted(p) && Math.min(parseFloat(p.width), parseFloat(p.height)) > 3) ||
            (/[x\u00d7\u2715\u2716]/i.test(p.content) && parseFloat(p.fontSize) > 18))
        )
          flag('pseudo paint or size');
      }
    }
  }
  const panels = all(
    'dialog[open],[role=dialog],[role=alertdialog],:popover-open,.sheet,.popover,.modal,[data-sheet],.settings,[role=alert],.toast,[data-dismissible]',
  );
  for (const panel of [...panels])
    if (
      panel.matches('.sheet,.popover,.modal') &&
      (!['absolute', 'fixed'].includes(getComputedStyle(panel).position) ||
        (panel.matches('.sheet') &&
          getComputedStyle(panel).position === 'absolute' &&
          !panel.querySelector('button,a[href],input,select,textarea,[role=button],h1,h2,h3') &&
          !panel.hasAttribute('tabindex') &&
          !panel.hasAttribute('aria-modal'))) &&
      !panel.matches('[role=dialog],[data-sheet],[popover],dialog') &&
      !panel.querySelector('[data-close],.close,[aria-label=Close]')
    )
      panels.splice(panels.indexOf(panel), 1);
  for (const panel of panels) {
    if (box(panel).bottom <= 0 || box(panel).top >= innerHeight) continue;
    // A full-page sheet can have its Back button outside the printed sheet.
    const sheet =
      panel.matches('.sheet:not([role=dialog],[aria-modal=true],[popover])') &&
      box(panel).width >= innerWidth * 0.9 &&
      box(panel).height >= innerHeight * 0.9;
    const options = all(controls, sheet ? panel.parentElement : panel);
    if (panel.matches('.toast,[role=alert]') && !options.length && !panel.hasAttribute('data-dismissible'))
      continue;
    const toggle =
      panel.id &&
      all('[aria-expanded=true][aria-controls],[popovertarget]').find(
        (e) => e.getAttribute('aria-controls') === panel.id || e.getAttribute('popovertarget') === panel.id,
      );
    const exit =
      options.find(
        (e) =>
          cross(e) ||
          (sheet && /^[\u2190\u2039]/.test(name(e))) ||
          /^(done|back|close|dismiss|cancel|clear filter|return|put |got it|ok\b|leave|finish)/i.test(name(e)) ||
          e.matches('[data-dismiss],[data-close],form[method=dialog] button'),
      ) || toggle;
    if (
      !exit ||
      exit.disabled ||
      exit.tabIndex < 0 ||
      box(exit).bottom < 0 ||
      box(exit).right < 0 ||
      box(exit).left >= innerWidth ||
      !exit.matches('button,a[href],input,[role=button]')
    )
      issues.push('missing visible keyboard exit ' + (panel.id || panel.localName));
  }
  return issues;
}
