// Browser-side. Compare actual text fragments with nearby horizontal ink.
export function printFacts() {
  const faults = new Set(),
    lines = [],
    words = [];
  const style = (e) => getComputedStyle(e),
    px = parseFloat;
  const painted = (c) => c && c !== 'none' && c !== 'transparent' && !/rgba\(.+, 0\)$/.test(c);
  const visible = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const exempt = (e) =>
    e.closest('svg,canvas,[role=img],figure.chart,.chart,.staff,.stave,[data-chart]') ||
    e
      .closest('table,[role=table],[role=grid]')
      ?.querySelector('tr > :nth-child(2),[role=row] > :nth-child(2)');
  const bad = /\u8def|\u00c2\u00b7|\u00e2\u20ac\u2122|\ufffd/;
  const sample = (t) => t.trim().replace(/\s+/g, ' ').slice(0, 38);
  const label = (e) =>
    sample(
      e.ariaLabel ||
        e.labels?.[0]?.innerText ||
        e.closest('label')?.innerText ||
        e.innerText ||
        e.placeholder ||
        e.id ||
        e.localName,
    );
  if (bad.test(document.title)) faults.add('broken encoding in title ' + document.title);
  // Twice the ink area divided by contour length estimates stroke width.
  // Use the same mix of stems and bowls even on one-letter labels.
  const strokes = new Map();
  function stroke(s, t) {
    const probe = /\p{Script=Latin}/u.test(t) ? 'HneomaisBruk' :
      // A particular time can consist almost entirely of narrow digits.
      /[0-9]/.test(t) ? '0123456789' :
      (t.match(/[\p{L}\p{N}]/gu) || []).slice(0, 8).join('');
    if (!probe) return;
    // Canvas has no fontVariationSettings. Map an explicit weight axis
    // to the matching instance of the page's variable face.
    const weight = s.fontVariationSettings.match(/"wght"\s+([\d.]+)/)?.[1] || s.fontWeight;
    const font = [s.fontStyle, weight, s.fontSize, s.fontFamily].join(' ');
    const key = [font, s.webkitTextStrokeWidth, s.webkitTextStrokeColor, s.textShadow, s.fontStretch, probe].join('|');
    if (strokes.has(key)) return strokes.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 100;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.font = font;
    ctx.fontStretch = ({'75%':'condensed','87.5%':'semi-condensed','112.5%':'semi-expanded',
      '125%':'expanded','62.5%':'extra-condensed'})[s.fontStretch] || 'normal';
    const scale = 64 / px(s.fontSize);
    ctx.scale(scale, scale);
    // CSS paints the last shadow first. Canvas shadow dimensions are
    // device pixels even under a scaled transform. Composite each once
    // without overprinting the fill, keeping detached shadows out of the ink.
    const shadows = [...s.textShadow.matchAll(/(rgba?\([^)]+\)) (-?[\d.]+)px (-?[\d.]+)px ([\d.]+)px/g)];
    for (const [,color,x,y,blur] of shadows.reverse()) {
      if (Math.hypot(x,y) > +blur + px(s.fontSize)*0.08) continue;
      ctx.save();
      ctx.shadowColor = color;
      ctx.shadowBlur = blur * scale;
      ctx.shadowOffsetX = x * scale + canvas.width;
      ctx.shadowOffsetY = y * scale;
      ctx.fillText(probe, (4 - canvas.width) / scale, 72 / scale);
      ctx.restore();
    }
    ctx.fillText(probe, 4 / scale, 72 / scale);
    if (px(s.webkitTextStrokeWidth)) {
      ctx.strokeStyle = s.webkitTextStrokeColor;
      ctx.lineWidth = px(s.webkitTextStrokeWidth);
      ctx.strokeText(probe, 4 / scale, 72 / scale);
    }
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let area = 0, edge = 0;
    for (let i = 4 * canvas.width + 3; i < data.length; i += 4) {
      const alpha = data[i];
      area += alpha;
      edge += Math.hypot(alpha - data[i - 4], alpha - data[i - 4 * canvas.width]);
    }
    const width = (2 * area) / edge / 64;
    strokes.set(key, width);
    return width;
  }
  function type(e, t, s) {
    const size = px(s.fontSize);
    const text = (e.closest('button,label,figcaption,p,li,blockquote')?.innerText || t).trim();
    const min = /[.!?。！？](?:\s|$)/u.test(text) || text.length > 55 || text.split(/\s+/).length > 7 ? 19 : 16;
    // Only compare solid colours where the backing is known.
    const luminance = (color) => {
      const [r, g, b] = color
        .match(/[0-9.]+/g)
        .map((n) => +n / 255)
        .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    if (s.color.startsWith('rgb(') && s.textShadow === 'none') {
      for (let p = e; p; p = p.parentElement) {
        const layer = style(p);
        if (layer.backgroundImage !== 'none' || layer.mixBlendMode !== 'normal' || layer.filter !== 'none')
          break;
        if (!painted(layer.backgroundColor)) continue;
        if (layer.backgroundColor.startsWith('rgb(')) {
          const a = luminance(s.color),
            b = luminance(layer.backgroundColor);
          if (b > 0.55 && a > 0.25 && (b + 0.05) / (a + 0.05) < 3)
            faults.add('pale text on light ground "' + sample(t) + '"');
        }
        break;
      }
    }
    if (size < min) faults.add('small text ' + s.fontSize + ' (need ' + min + 'px) "' + sample(t) + '"');
    // Reference ink at 64 samples/em: book serif ~.065, pixel and bold pen ~.080.
    if (stroke(s, t) < 0.072)
      faults.add('light text (thin strokes) "' + sample(t) + '"');
  }
  for (const e of [document.body, ...document.body.querySelectorAll('*')]) {
    if (e.matches('script,style,template,noscript') || !visible(e)) continue;
    const b = e.getBoundingClientRect(),
      s = style(e);
    if (!b.width || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
    if (
      e.matches('input[type=range]') &&
      !e.closest('.k-mixer') &&
      Math.max(b.width, b.height) > 2 &&
      !/inset\(50%/.test(s.clipPath) &&
      s.clip !== 'rect(0px, 0px, 0px, 0px)'
    )
      faults.add('visible native slider ' + label(e) + ' - handle the object directly');
    if (
      e.matches('line,path,polyline') &&
      b.height <= 4 &&
      b.width >= 32 &&
      painted(s.stroke) &&
      !e.closest('figure,[role=img],.chart,.staff,.stave,[data-chart],table') &&
      (e.ownerSVGElement?.getBoundingClientRect().height < 12 || e.ownerSVGElement?.childElementCount === 1)
    )
      lines.push([b.left, b.right, b.top]);
    if (exempt(e)) continue;
    if (bad.test(e.placeholder || '') || bad.test(e.title || ''))
      faults.add('broken encoding on ' + label(e));
    const t = e.matches('a,button,input,textarea,select,[role]') ? label(e) : '';
    // Inspect the visible label, including a mounted caption on a large
    // transparent hit area. The accessible name may describe an icon.
    for (const n of e.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      if (bad.test(n.textContent)) faults.add('broken encoding in ' + sample(n.textContent));
      const r = document.createRange();
      r.selectNodeContents(n);
      const fragments = [...r.getClientRects()].filter(
        (q) => q.width > 2 && q.height > 2 && q.bottom > 0 && q.top < innerHeight,
      );
      if (fragments.length) type(e, n.textContent, s);
      for (const q of fragments) words.push([q, sample(n.textContent)]);
    }
    if (
      e.matches('input:not([type=range],[type=radio],[type=checkbox],[type=color]),textarea,select') &&
      b.height > 5
    ) {
      words.push([b, t]);
      if (e.placeholder || e.value) type(e, e.placeholder || e.value, s);
    }
    // Ignore the rims of substantial scenery, including their stitching.
    const hasWords = e.matches('input,textarea,select') || !!e.textContent.trim();
    const line = (y, x = b.left, w = b.width) => {
      if (w > 22 && (hasWords || b.height <= 8 || e.matches('hr,[role=separator]')))
        lines.push([x, x + w, y]);
    };
    for (const pseudo of ['', '::before', '::after']) {
      const p = pseudo ? getComputedStyle(e, pseudo) : s;
      if (pseudo && (p.content === 'none' || p.display === 'none' || p.opacity === '0')) continue;
      const w = pseudo ? px(p.width) || b.width : b.width,
        h = pseudo ? px(p.height) || 0 : b.height;
      const x = b.left + (pseudo ? px(p.left) || 0 : 0);
      const y = !pseudo ? b.top : p.top !== 'auto' ? b.top + px(p.top) : b.bottom - (px(p.bottom) || 0) - h;
      const edge =
        h > 8 &&
        ((px(p.borderLeftWidth) > 0 && px(p.borderRightWidth) > 0) ||
          (e.matches('article,figure,[data-object],.card') && painted(p.backgroundColor)));
      if (!edge) {
        if (px(p.borderTopWidth) > 0 && px(p.borderTopWidth) <= 4 && painted(p.borderTopColor)) line(y, x, w);
        if (px(p.borderBottomWidth) > 0 && px(p.borderBottomWidth) <= 4 && painted(p.borderBottomColor))
          line(y + h, x, w);
        // Several offset shadows form a solid edge or a cast shadow.
        if (!/px,/.test(p.boxShadow) && !e.closest('.k-choice, .k-menu'))
          for (const shadow of p.boxShadow.matchAll(/(?:^|\) )0px (-?[1-4])px 0px 0px/g))
            line(y + (Number(shadow[1]) > 0 !== p.boxShadow.includes('inset') ? h : 0), x, w);
      }
      if (
        h <= 5 &&
        // A jagged, same-stock extension straddling the edge of the sheet.
        !(pseudo && p.clipPath.startsWith('polygon(') && p.backgroundColor === s.backgroundColor &&
          (px(p.top) <= 0 || px(p.bottom) <= 0)) &&
        (!pseudo || p.height !== 'auto') &&
        (painted(p.backgroundColor) || p.backgroundImage !== 'none' || e.matches('hr'))
      ) {
        line(y, x, w);
        if (w >= 55 && e.matches('div,span,section,[role=slider]')) {
          const parts = [...e.children, ...e.parentElement.children]
            .filter((a) => a !== e)
            .map((a) => [a.getBoundingClientRect(), style(a)]);
          if (
            parts.some(
              ([q, a]) =>
                q.width >= 7 &&
                q.width <= 29 &&
                Math.abs(q.width - q.height) < 4 &&
                q.left + q.width / 2 >= x - 2 &&
                q.left + q.width / 2 <= x + w + 2 &&
                Math.abs(q.top + q.height / 2 - y - h / 2) < 5 &&
                px(a.borderRadius) >= 5,
            )
          )
            faults.add('thin slider track with small knob - draw the control at object scale');
        }
      }
      if (!p.backgroundImage.includes('linear-gradient')) continue;
      // Inspect each layer on its own. Crossed strokes with a shared
      // repeating tile are graph paper, not a divider on the first row.
      const layers = p.backgroundImage.split(/, (?=[a-z-]+(?:gradient|url)\(|none)/);
      const layerValue = (values, i) => {
        const list = values.split(', ');
        return list[i % list.length];
      };
      for (const [i, image] of layers.entries()) {
        if (e.closest('.k-choice, .k-menu, .k-mixbox, .k-mixer')) break; // gloss on the kit's own bars
        if (!/linear-gradient\((?:(?:0|180|360)deg, |to (?:top|bottom), |(?![-.\d]|to ))/.test(image)) continue;
        const size = layerValue(p.backgroundSize, i);
        if (/^\d+(?:\.\d+)?px [1-5]px/.test(size)) continue;
        if (image.startsWith('repeating-linear-gradient(') &&
            layers.some((layer, j) => j !== i && layer.replace(/^repeating-linear-gradient\((?:90|270)deg, /, 'repeating-linear-gradient(') === image &&
              layer !== image && layerValue(p.backgroundSize, j) === size)) continue;
        if (/^([\d.]+px) \1$/.test(size) && layerValue(p.backgroundRepeat, i) === 'repeat' &&
            layers.some((layer, j) => /linear-gradient\((?:90deg|270deg|to right|to left)/.test(layer) &&
              layerValue(p.backgroundSize, j) === size && layerValue(p.backgroundRepeat, j) === 'repeat')) continue;
        if (/ [1-5]px$/.test(size) ||
            /calc\(100% - [1-4]px\)|\) [1-4]px, rgba\(0, 0, 0, 0\)/.test(image)) {
          const bottom = /100%|bottom/.test(layerValue(p.backgroundPositionY, i)) || image.includes('100% -');
          line(y + (bottom ? h : 0), x, w);
        }
      }
    }
  }
  for (const [a, b, y] of lines) {
    const hit = words.find(
      ([q]) =>
        Math.min(q.right, b) - Math.max(q.left, a) >= q.width * 0.68 &&
        q.width >= 8 &&
        (Math.abs(q.top - y) <= 28 || Math.abs(q.bottom - y) <= 28),
    );
    if (hit) faults.add('horizontal rule beside text "' + hit[1] + '" - separate with space or colour');
  }
  return [...faults].map((issue) => issue.startsWith('broken encoding')
    ? issue + ' - restore the original text, replace damaged title separators with a hyphen, save as UTF-8 and put <meta charset="utf-8"> first in <head>'
    : issue);
}

// Run on a disposable load. Only local interactions, never send a form.
export async function responses() {
  const issues = new Set(),
    url = location.href;
  const stop = (e) => e.preventDefault();
  const oldAlert = window.alert;
  window.alert = () => issues.add('browser alert - use a styled popup');
  document.addEventListener('submit', stop, true);
  const visible = (e) => e.getClientRects().length && !e.closest('[inert]') && !e.disabled;
  const controls = [...document.querySelectorAll('form,button,[role=button],input[type=button]')]
    .filter(
      (e) =>
        visible(e) &&
        !e.matches(
          'form button:not([type=button]),[data-back],[aria-haspopup],[aria-expanded],[data-place],[data-close]',
        ),
    )
    .filter((e) => !e.matches('form') || !e.querySelector('input[type=file],input[type=password]'))
    .filter(
      (e) =>
        e.matches('form') ||
        !/^\s*(delete|remove|buy|pay|order|sign out|send|download|reset|share|open)\b/i.test(e.innerText),
    )
    .sort((a, b) => Number(b.matches('form')) - Number(a.matches('form')));
  try {
    for (const button of controls.slice(0, 6)) {
      if (location.href !== url || document.querySelector('dialog[open]')) break;
      if (!visible(button)) continue;
      const form = button.matches('form');
      const name = form
        ? 'empty form'
        : (button.innerText || button.ariaLabel || button.id || button.value || 'control')
            .trim()
            .slice(0, 34);
      const fields = form
        ? [...button.elements].filter((el) =>
            el.matches(
              'input:not([type]),input:is([type=text],[type=email],[type=search],[type=tel],[type=url]),textarea',
            ),
          )
        : [];
      for (const el of fields) el.value = '';
      const sizes = new Map();
      sizes.set(document.body, [document.body.getBoundingClientRect().height, '']);
      for (const e of document.body.querySelectorAll(':not(svg *,script,style,canvas)')) {
        const rect = e.getBoundingClientRect();
        sizes.set(e, [rect.height, e.textContent.trim(), rect.top]);
      }
      if (form) HTMLFormElement.prototype.requestSubmit.call(button);
      else if (typeof button.click === 'function') button.click();
      else button.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
      await new Promise((done) => setTimeout(done, 220));
      if (location.href !== url) break;
      for (const e of document.body.querySelectorAll('body *:not(svg *,script,style)')) {
        if (
          !visible(e) ||
          e.contains(button) ||
          e.closest(
            'dialog,[role=dialog],[role=alertdialog],details,button,[data-reply],[data-post],li.comment,.comment',
          )
        )
          continue;
        const text = e.textContent.trim();
        const [height = 0, old = ''] = sizes.get(e) || [];
        if (!text || text === old || text.length > 600 || e.getBoundingClientRect().height - height < 4)
          continue;
        const status =
          e.matches(
            '[role=alert],[role=status],[aria-live],output,.error,.message,.result,.warning,.notice,.feedback,.confirmation',
          ) ||
          /error|status|feedback|result|warning|success|message|confirmation|notice|validation|draft|toast/i.test(
            e.id + ' ' + e.className,
          );
        if (
          !status &&
          !(form && button.contains(e)) &&
          !(e.previousElementSibling === button && e.matches('p,div,span,small,aside'))
        )
          continue;
        if (
          e.matches('article,li,[data-entry]') ||
          e.querySelector('article,li,textarea,input,button,[data-entry]')
        )
          continue;
        let floating = false,
          growth = 0;
        for (let p = e; p && p !== document.documentElement; p = p.parentElement) {
          if (['absolute', 'fixed'].includes(getComputedStyle(p).position)) floating = true;
          if (p !== e && sizes.has(p))
            growth = Math.max(growth, p.getBoundingClientRect().height - sizes.get(p)[0]);
        }
        const next = e.nextElementSibling;
        if (next && sizes.has(next))
          growth = Math.max(growth, next.getBoundingClientRect().top - sizes.get(next)[2]);
        if (!floating && growth >= 4) {
          issues.add(
            'message grew the layout by ' +
              Math.round(growth) +
              'px after "' +
              name +
              '" - use a popup or reserve its space',
          );
          break;
        }
      }
    }
  } finally {
    document.removeEventListener('submit', stop, true);
    window.alert = oldAlert;
  }
  return [...issues];
}
