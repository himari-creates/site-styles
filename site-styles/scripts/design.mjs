// Only the documented front matter subset: JSON scalars, arrays and maps,
// plus one level of named roles. Never evaluate a build's markdown as code.
export function parseDesign(text) {
  text = text.replace(/^\uFEFF/, '').replaceAll('\r', '');
  const block = text.match(/^---\n([\s\S]*?)\n---/);
  if (!block) throw Error('missing token front matter');
  const tokens = {};
  let group;
  for (const line of block[1].split('\n')) {
    if (!line.trim()) continue;
    const match = /^(  )?([a-z][\w-]*):\s*(.*)$/i.exec(line);
    if (!match) throw Error('invalid token ' + line);
    const [, indent, key, value] = match;
    const parent = indent ? group : tokens;
    if (!parent || Object.hasOwn(parent, key)) throw Error('misplaced or repeated ' + key);
    if (!value && !indent) group = parent[key] = {};
    else parent[key] = JSON.parse(value);
  }
  const structure = text.split(/^## Structure\s*$/m)[1]?.split(/^## /m)[0] || '';
  const rows = [...structure.matchAll(/^- `([^`\n]+)`\s*\|(.+)$/gm)].map((m) => [
    m[1],
    ...m[2].split('|').map((s) => s.trim()),
  ]);
  return {
    ...tokens,
    rows,
    promises: ['disabled', 'empty'].filter((state) =>
      new RegExp('\\b' + state + '\\b', 'i').test(text.split('## Components')[1]?.split(/\n## /)[0] || ''),
    ),
  };
}

export function designSample() {
  const colors = new Set(),
    fonts = new Set(),
    sizes = new Set();
  const live = (e) => {
    const b = e.getBoundingClientRect();
    return (
      b.bottom > 0 &&
      b.top < innerHeight &&
      b.width &&
      b.right > 0 &&
      b.left < innerWidth &&
      !e.closest('[inert],svg') &&
      e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
    );
  };
  for (const e of document.querySelectorAll('body,body *')) {
    if (!live(e)) continue;
    const s = getComputedStyle(e);
    const ink = (color) => {
      if (color.startsWith('rgb('))
        colors.add(
          '#' +
            color
              .match(/\d+/g)
              .map((n) => (+n).toString(16).padStart(2, '0'))
              .join(''),
        );
    };
    ink(s.backgroundColor);
    if (
      ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()) &&
      !e.matches('input,textarea,select')
    )
      continue;
    ink(s.color);
    fonts.add(s.fontFamily.split(',')[0].replace(/["']/g, '').trim());
    sizes.add(Math.round(parseFloat(s.fontSize)));
  }
  const states = [];
  if (document.querySelector(':disabled,[aria-disabled=true]')) states.push('disabled');
  if (document.querySelector('[data-empty],.empty,[data-state=empty]')) states.push('empty');
  return { colors: [...colors], fonts: [...fonts], sizes: [...sizes], states, url: location.href };
}

export function designNotes(plan, samples, root, discovered, kit = false) {
  const notes = [];
  const union = (key) => new Set(samples.flatMap((s) => s[key]));
  const roles = Object.values(plan.type || {}),
    declared = roles.map((r) => r[0]?.toLowerCase());
  const palette = Object.values(plan.colors || {}).map((c) => String(c).toLowerCase());
  // A kit already fixes colours, faces and states.
  if (!kit) {
    for (const [what, list] of [
      ['colours', [...union('colors')].filter((c) => !palette.includes(c))],
      ['faces', [...union('fonts')].filter((f) => !declared.includes(f.toLowerCase()))],
    ])
      if (list.length) notes.push(what + ' outside DESIGN.md: ' + list.slice(0, 8).join(', '));
    const count = new Set(roles.map((r) => r[1])).size;
    const sizes = union('sizes');
    if (sizes.size > count) notes.push(sizes.size + ' type sizes seen, ' + count + ' declared');
    const missing = plan.promises.filter((s) => !union('states').has(s));
    if (missing.length) notes.push('promised states not observed: ' + missing.join(', '));
  }
  const address = (path) => new URL(path, root).href.replace(/#$/, '');
  const pages = new Set(plan.rows.map((row) => address(row[0])));
  const seen = new Set([...union('url')].map(address));
  const short = (u) => u.replace(new URL('.', root).href, '');
  for (const page of pages)
    if (!seen.has(page))
      notes.push(
        short(page) + (discovered.has(page) ? ' linked but not sampled' : ' in Structure, no route found'),
      );
  for (const page of seen) if (!pages.has(page)) notes.push(short(page) + ' missing from Structure');
  return notes;
}

// Force CSS states without firing actions or sending forms. Custom canvas
// drawing and JS-only feedback still need a human eye.
export async function stateNotes(c, kinds = new Set()) {
  const notes = [];
  await c.send('DOM.enable');
  await c.send('CSS.enable');
  const { root } = await c.send('DOM.getDocument');
  const { nodeIds } = await c.send('DOM.querySelectorAll', {
    nodeId: root.nodeId,
    selector: 'button:enabled,a[href],[role=button]:not([aria-disabled=true]),input:enabled,textarea:enabled',
  });

  function read() {
    const b = this.getBoundingClientRect();
    if (
      this.closest('.k-button,.k-home,.k-field,.k-choice,.k-check,.k-switch,.k-slider,.k-menu') ||
      this.closest('[inert]') ||
      !this.checkVisibility({ opacityProperty: true, visibilityProperty: true }) ||
      !b.width ||
      !b.height ||
      b.bottom <= 0 ||
      b.top >= innerHeight ||
      b.right <= 0 ||
      b.left >= innerWidth
    )
      return;
    const paint = [];
    for (const e of [this, ...this.querySelectorAll('*')].slice(0, 12)) {
      for (const pseudo of [null, '::before', '::after']) {
        const s = getComputedStyle(e, pseudo);
        paint.push([
          s.color,
          s.background,
          s.border,
          s.outline,
          s.boxShadow,
          s.textShadow,
          s.transform,
          s.translate,
          s.scale,
          s.rotate,
          s.opacity,
          s.filter,
          s.fill,
          s.stroke,
          s.content,
          s.textDecoration,
          s.fontWeight,
          s.visibility,
        ]);
      }
    }
    return {
      focused: document.activeElement === this,
      paint: JSON.stringify(paint),
      kind: this.localName + '.' + this.className,
      label: (this.innerText || this.ariaLabel || this.placeholder || this.localName)
        .trim()
        .replace(/\s+/g, ' ')
        .slice(0, 32),
    };
  }
  for (const nodeId of nodeIds.slice(0, 35)) {
    if (kinds.size >= 6) break;
    const { object } = await c.send('DOM.resolveNode', { nodeId });
    const sample = async () =>
      (
        await c.send('Runtime.callFunctionOn', {
          objectId: object.objectId,
          functionDeclaration: read.toString(),
          returnByValue: true,
        })
      ).result.value;
    let rest = await sample();
    if (!rest || kinds.has(rest.kind)) continue;
    kinds.add(rest.kind);
    const missing = [];
    let hover;
    // A route can focus its return control before the first sample. CDP
    // adds pseudo-classes, but clearing a forced state cannot blur real focus.
    const focused = rest.focused;
    const changeFocus = (restore) => c.send('Runtime.callFunctionOn', {
      objectId: object.objectId,
      functionDeclaration: `function () {
        if (${restore}) this.focus({preventScroll:true});
        else this.blur();
        this.getBoundingClientRect();
        for (const a of this.getAnimations({subtree:true})) if (a instanceof CSSTransition) a.finish();
      }`,
    });
    try {
      if (focused) {
        await changeFocus(false);
        rest = await sample();
        if (!rest) continue;
      }
      for (const [name, forcedPseudoClasses] of [
        ['hover', ['hover']],
        ['pressed', ['hover', 'active']],
        ['focus', ['focus', 'focus-visible']],
      ]) {
        await c.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses });
        await c.evaluate(
          'document.body.offsetWidth; for (const a of document.getAnimations()) if(a instanceof CSSTransition) a.finish(); true',
        );
        const now = await sample();
        if (name === 'hover') hover = now?.paint;
        if (now && now.paint === (name === 'pressed' ? hover : rest.paint)) missing.push(name);
      }
    } finally {
      await c.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
      if (focused) await changeFocus(true);
      await c.evaluate(
        'document.body.offsetWidth; for (const a of document.getAnimations()) if(a instanceof CSSTransition) a.finish(); true',
      );
    }
    if (missing.length)
      notes.push('no visible CSS change for ' + missing.join('/') + ' on "' + rest.label + '"');
  }
  return notes;
}
