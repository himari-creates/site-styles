// Inspect visible drawing geometry, including annotations away from controls.
export async function habits(images = {}) {
  const box = (e) => e.getBoundingClientRect(),
    css = (e) => getComputedStyle(e),
    W = innerWidth,
    H = innerHeight;
  const visible = (e) => {
    const b = box(e);
    return (
      b.right > 0 &&
      b.bottom > 0 &&
      b.left < W &&
      b.top < H &&
      e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
      !e.closest('script,style,option,defs,symbol,[inert]')
    );
  };
  const nodes = [...document.body.querySelectorAll('*'), document.body].filter(visible);
  const selector = 'button,a[href],select,summary,[role=button],[role=tab],input[type=submit]';
  const actions = nodes.filter((e) => e.matches(selector));
  const name = (e) =>
    (e.ariaLabel || e.getAttribute('title') || e.innerText || e.id || e.tagName)
      .trim()
      .replace(/\s+/g, ' ')
      .slice(0, 38);
  const issues = new Set(),
    report = (kind, e) => issues.add(kind + ' \u201c' + name(e) + '\u201d');
  // Only the directly marked ink can belong to an object. Require independent
  // evidence of what carries it, even when the author has supplied the mark.
  function objectInk(e) {
    if (!e.matches('[data-lettering]') || e.children.length ||
        e.closest('h1,h2,h3,h4,h5,h6,[role=heading]') || e.matches('[tabindex],[onclick]') || e.onclick) return false;
    const owner = e.parentElement, control = e.closest(selector);
    const s = css(e), frame = css(owner);
    if (control) return owner === control && control.matches('button[role=switch][aria-checked]') &&
      [...owner.children].some(n => n !== e && visible(n) && pigment(css(n)) && n.children.length);
    if (owner.closest('a,button,[onclick],[role=button]') || s.cursor === 'pointer') return false;
    const tilted = c => c.rotate !== 'none' || (c.transform !== 'none' && new DOMMatrix(c.transform).b !== 0);
    const bordered = c => ['Top','Right','Bottom','Left'].every(k => parseFloat(c['border'+k+'Width']) > 0);
    // A stamped impression, a ruled edition line, a readout or a hanging sign.
    return (bordered(s) && tilted(s) && (s.filter !== 'none' || s.mixBlendMode !== 'normal')) ||
      (parseFloat(frame.borderTopWidth) && parseFloat(frame.borderBottomWidth) &&
       Array.from(owner.querySelectorAll('time[datetime]')).some(visible) && /\d/.test(e.textContent)) ||
      (frame.boxShadow.includes('inset') && pigment(frame) &&
       [...owner.children].some(n => n !== e && visible(n) && /^\d+$/.test(n.textContent.trim()))) ||
      (tilted(frame) && frame.boxShadow.includes('inset') && pigment(frame) &&
       parseFloat(s.borderTopWidth) && e.previousElementSibling?.matches('h1,h2,h3'));
  }
  // A clock, a price and a reference number are information in their own right.
  function lettering(e, style, text) {
    if (!text || text.length > 100 || e.closest('time,meter,output,[role=timer],[role=meter],[role=slider],svg')) return;
    const context = e.closest('[class],[id]');
    if (/\b(clock|scale|ruler|dial|gauge|price|catalog(?:ue)?|sku|serial|isbn|timestamp)\b/i.test(
      [context?.className, context?.id, e.parentElement?.className, e.parentElement?.id, e.ariaLabel, e.parentElement?.ariaLabel].join(' '))) return;
    const rendered = style.textTransform === 'uppercase' || style.fontVariantCaps.includes('small-caps')
      ? text.toUpperCase() : text;
    const size = parseFloat(style.fontSize);
    if (size <= 20 && parseFloat(style.letterSpacing) >= size*.055 &&
        /\p{Lu}.*\p{Lu}.*\p{Lu}/u.test(rendered) && !/\p{Ll}/u.test(rendered) &&
        !/^(?:ISBN|SKU|CAT(?:ALOG(?:UE)?)?|REF|LOT|NO)[ .:#-]*\d/i.test(rendered) && !objectInk(e))
      report('small spaced capitals on',e);
    if (/^0\d{1,2}(?:[.)]|\s*\/\s*\d+)?$/.test(text) &&
        !/(?:[$\u20ac\u00a3\u00a5]|\b(?:no|ref|cat|isbn|sku|lot|vol|part|catalogue)\.?|\d[:.])\s*$/i.test(e.previousSibling?.textContent || '') &&
        !/^\s*(?:[:.]\d|[$\u20ac\u00a3\u00a5\u00b0%])/.test(e.nextSibling?.textContent || ''))
      report('zero-padded number on',e);
  }
  const arrows =
    /[\u2190-\u21ff\u27f0-\u27ff\u2b00-\u2b11\u2b30-\u2b4c\u2794-\u27be\u279c\u27a4\u27a2\u276e\u276f\u276c\u276d\u2770\u2771\u2039\u203a\u00ab\u00bb\u2303\u2304\u232a\u2329\u2771\u2770\u02c2\u02c3\u02c4\u02c5\ufe3d\ufe3e\u2b9c\u2b9d\u2b9e\u2b9f\u23f6\u23f7\u2900-\u297f\u2329\u232a\u3008\u3009\u27e8\u27e9\u1405\u140a\u1403\u1401\u2227\u2228\u22c0\u22c1\u25b3\u25b2\u25b4\u25b5\u25b7\u25b6\u25b8\u25b9\u25c1\u25c0\u25c2\u25c3\u25bd\u25bc\u25be\u25bf\u23f4-\u23f7\u{1f519}-\u{1f51d}\u{1f800}-\u{1f8bf}^<>]/u;
  const gap = (a, b) =>
    Math.hypot(Math.max(0, a.left - b.right, b.left - a.right), Math.max(0, a.top - b.bottom, b.top - a.bottom));
  const pigment = (s) =>
    !['transparent', 'rgba(0, 0, 0, 0)'].includes(s.backgroundColor) ||
    s.backgroundImage !== 'none' ||
    parseFloat(s.borderTopWidth) > 0;
  const round = (s, h) =>
    [s.borderTopLeftRadius, s.borderTopRightRadius, s.borderBottomLeftRadius, s.borderBottomRightRadius].every(
      (x) => parseFloat(x) >= (x.includes('%') ? 45 : h * 0.45),
    );
  // Transparent bitmap decals: look down candidate axes for two widening
  // wings, followed by a single narrow (possibly curving) stroke.
  async function rasterArrow(src) {
    const img = new Image();
    img.src = src;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 96;
    const ctx = canvas.getContext('2d');
    const scale = 96/Math.max(img.width,img.height);
    ctx.drawImage(img,0,0,img.width*scale,img.height*scale);
    const pixels = ctx.getImageData(0,0,96,96).data, ink = [];
    for (let i=0; i<pixels.length; i+=4) {
      if (pixels[i+3]<90) continue;
      if (ink.length>2400) return false;
      ink.push([i/4%96,Math.floor(i/384)]);
    }
    if (ink.length<40) return false;
    for (let i=0; i<72; i++) {
      const c=Math.cos(i*Math.PI/36), s=Math.sin(i*Math.PI/36);
      const rows = [];
      for (const [x,y] of ink) {
        const k = Math.round(136 + x*c+y*s), z = y*c-x*s;
        const row = rows[k] ||= {lo:z,hi:z};
        row.lo=Math.min(row.lo,z);
        row.hi=Math.max(row.hi,z);
      }
      const slices = rows.filter(Boolean);
      const widths = slices.map(r=>r.hi-r.lo);
      const span = Math.max(...widths), end=widths.indexOf(span);
      if (span<12 || end<7 || end>span*1.7 || widths[0]>span*.28) continue;
      const mid = r=>(r.lo+r.hi)/2;
      if (slices.slice(0,end).some((r,j)=>Math.abs(mid(r)-mid(slices[end]))>span*.19 ||
        Math.abs(widths[j]/span-j/end)>.24)) continue;
      const tail = widths.slice(end+4);
      if (tail.length>=end && Math.max(...tail)<span*.36 &&
          Math.abs(mid(slices[end+4])-mid(slices[end]))<span*.23) return true;
      if (!tail.length && end>=slices.length*.8 && ink.length < span*end*.67) return true;
    }
    return false;
  }
  const decals = new Map();
  // Work in drawing coordinates. Rotation and scale don't change the angle
  // at the point. Sample each pen stroke separately, including relative moves.
  function vector(svg) {
    const href = svg.querySelector('use')?.getAttribute('href');
    const root = href?.startsWith('#') ? svg.ownerDocument.getElementById(href.slice(1)) : svg;
    if (!root) return false;
    const lines = [...root.querySelectorAll('path,polygon,polyline,line')].filter(p =>
      !p.closest('defs,clipPath,mask') || root.closest('defs'));
    if (!lines.length || lines.length > 6) return false;
    const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
    const cross = (a,b,c) => (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
    const strokes = [], heads = [];
    for (const p of lines) {
      const d = p.localName === 'line' ? 'M'+['x1','y1','x2','y2'].map(k=>p.getAttribute(k)||0).join(' ')
        : p.getAttribute('d') || 'M'+p.getAttribute('points')+(p.localName==='polygon'?'Z':'');
      if (d.length > 600) return false;
      let last = {x:0,y:0};
      for (const piece of d.trim().split(/(?=[mM])/)) {
        const path = document.createElementNS('http://www.w3.org/2000/svg','path');
        path.setAttribute('d', piece.startsWith('m') ? 'M'+last.x+' '+last.y+piece : piece);
        const len = path.getTotalLength();
        last = path.getPointAtLength(len);
        if (!len) continue;
        const points = Array.from({length:41},(_,i)=>path.getPointAtLength(len*i/40));
        const a = points[0], b = last;
        const stroke = {a,b,len,points,p,piece};
        strokes.push(stroke);
        if (strokes.length>6) return false;
        // A sharp bend between two nearly straight arms, not a bird's arc.
        if (dist(a,b) > len*.25 && dist(a,b) < len*.93) {
          const tip = points.reduce((u,v)=>Math.abs(cross(a,b,u))>Math.abs(cross(a,b,v))?u:v);
          // A broad arc can have the same chord and rise as a chevron.
          // Only a point changes direction sharply in the immediate vicinity.
          const k = points.indexOf(tip);
          if (k>=3 && k<=37 && dist(points[k-3],points[k+3]) < len*.145 &&
              dist(a,tip)+dist(tip,b)>len*.976)
            heads.push({a,b,tip,arms:[stroke]});
        }
        if (dist(a,b)<len*.01 && !/[acqts]/i.test(piece)) {
          const corners = points.filter((v,i)=>i && i<40 && dist(points[i-1],points[i+1])<len*.048);
          const vertices = [a,...corners.filter((v,i)=>dist(v,a)>len*.04 && (!i||dist(v,corners[i-1])>len*.04))];
          if (vertices.length===3) vertices.forEach((tip,i)=>heads.push({
            tip,a:vertices[(i+1)%3],b:vertices[(i+2)%3],arms:[stroke],closed:true
          }));
          if (strokes.length===1 && lines.length===1 && !/[Mm]/.test(d.trim().slice(1)) && vertices.length>=6 && vertices.length<=7) {
            // A key has two long parallel edges, unlike a bent ribbon.
            const edges = vertices.map((v,i)=>[v,vertices[(i+1)%vertices.length]]).sort((x,y)=>dist(...y)-dist(...x));
            const [[u,v],[x,y],third]=edges;
            const parallel = Math.abs(cross(u,v,x)-cross(u,v,y)) < dist(u,v)*dist(x,y)*.12;
            if (vertices.length===6 && !parallel && dist(...third)>dist(x,y)*.55) return true;
            if (vertices.length===7 && parallel && dist(...third)<dist(x,y)*.8) return true;
          }
        }
      }
    }
    for (const first of strokes) for (const second of strokes) {
      if (first===second || [first,second].some(s=>dist(s.a,s.b)<s.len*.98)) continue;
      for (const [tip,a] of [[first.a,first.b],[first.b,first.a]])
        for (const [joint,b] of [[second.a,second.b],[second.b,second.a]])
          if (dist(tip,joint)<Math.min(first.len,second.len)*.14)
            heads.push({tip,a,b,arms:[first,second]});
    }
    return heads.some(({tip,a,b,arms,closed})=>{
      const size = Math.max(dist(tip,a),dist(tip,b));
      if (!size || Math.min(dist(tip,a),dist(tip,b))<size*.48 ||
          dist(a,b)<size*.48 || dist(a,b)>(dist(tip,a)+dist(tip,b))*.94) return false;
      const other = strokes.filter(s=>!arms.includes(s) && dist(s.a,s.b)>s.len*.01);
      if (!other.length) {
        // An elbowed leader running between two objects has an extra leg.
        // A standalone open head has just two arms. With a shaft, allow
        // the small extra bends of a hand-drawn point.
        if (!closed && arms.length===1 && (arms[0].piece.match(/[lhv]/ig)||[]).length>2) return false;
        if (root.querySelector('circle,rect,ellipse,image,text') && svg.isConnected) {
          const part=box(arms[0].p), whole=box(svg);
          if (part.width<whole.width*.5 && part.height<whole.height*.5) return false;
        }
        return true;
      }
      // The tangent near the end must run between the wings. Extra ink
      // can retrace either stroke, but not describe a separate object.
      return other.some(s=>{
        if (s.len < size*.85) return false;
        const pts=dist(s.a,tip)<dist(s.b,tip)?s.points:[...s.points].reverse();
        if (dist(pts[0],tip)>size*(closed?1.05:.36)) return false;
        const v=pts.find(q=>dist(q,tip)>size*.86) || pts.at(-1);
        if (cross(tip,a,v)*cross(tip,b,v)>=0 || cross(a,b,v)*cross(a,b,tip)>0 && dist(v,tip)<size*.8) return false;
        const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
        if (dist(v,mid)>=dist(v,tip)) return false;
        return other.every(t=>t===s || t.points.every(q=>[s,...arms].some(r=>
          r.points.some(k=>dist(q,k)<size*.3+s.len*.02))));
      });
    });
  }
  // A full-window canvas is not a neighbour by itself. Look for a painted
  // edge immediately next to the control, in CSS rather than backing pixels.
  function attached(canvas, b) {
    const r = box(canvas);
    if (gap(b, r) > 0 || !canvas.width || !canvas.height) return false;
    const sample = document.createElement('canvas');
    sample.width = 48;
    sample.height = 32;
    const ctx = sample.getContext('2d');
    try {
      const sx = canvas.width / r.width, sy = canvas.height / r.height;
      ctx.drawImage(canvas, (b.left - r.left - 10) * sx, (b.top - r.top - 10) * sy,
        (b.width + 20) * sx, (b.height + 20) * sy, 0, 0, 48, 32);
      const { data } = ctx.getImageData(0, 0, 48, 32);
      let edges = 0;
      for (let y = 1; y < 32; y++) for (let x = 1; x < 48; x++) {
        if (x > 3 && x < 44 && y > 3 && y < 28) continue;
        const i = (y * 48 + x) * 4;
        for (const j of [i - 4, i - 192])
          if (Math.abs(data[i] - data[j]) + Math.abs(data[i + 1] - data[j + 1]) +
              Math.abs(data[i + 2] - data[j + 2]) + Math.abs(data[i + 3] - data[j + 3]) > 120) edges++;
      }
      return edges >= 6;
    } catch {
      return false; // Cross-origin pixels give no evidence of an attachment.
    }
  }
  const dots = new Map();
  function indicators(a, b) {
    const x = box(a), y = box(b);
    const horizontal = Math.abs(x.top - y.top) < 3;
    if (!horizontal && Math.abs(x.left - y.left) >= 3) return false;
    // Independent targets, current-page state and named pagination are evidence
    // even when the active dot grows, or the group spans the screen.
    const target = selector + ',[tabindex],[aria-current],[aria-selected],[aria-pressed]';
    if ([a,b].some(n => n.matches(target)) ||
        a.parentElement.closest('[role=tablist],[aria-roledescription=carousel]') ||
        /page|slide|carousel/i.test(a.parentElement.ariaLabel || '')) return true;
    // A burst of clickable particles still isn't a sequence. Require a
    // common axis before using press handling or spacing as evidence.
    const group = dots.get(a.parentElement);
    const axis = horizontal ? 'top' : 'left';
    if (!group.every(n => Math.abs(box(n)[axis] - x[axis]) < 3)) return false;
    if (a.onclick && b.onclick) return true;
    const range = document.createRange();
    range.setStartAfter(a); range.setEndBefore(b);
    if (range.toString().trim()) return false; // labelled swatches in a key
    // In-flow dots can be spaced by a flex or grid track. Floating marks
    // must still read as neighbours, not opposite ends of a machine.
    return [a,b].every(n => !['absolute','fixed'].includes(css(n).position)) ||
      gap(x,y) <= 2 * Math.max(x.width,y.width);
  }
  for (const e of nodes) {
    const b = box(e),
      s = css(e),
      control = e.closest(selector);
    const t = [...e.childNodes]
      .filter((n) => {
        if (n.nodeType !== 3 || !n.data.trim()) return false;
        const range = document.createRange();
        range.selectNodeContents(n);
        return [...range.getClientRects()].some(
          (q) => q.width > 1 && q.height > 1 && q.top < H && q.bottom > 0 && q.left < W && q.right > 0,
        );
      })
      .map((n) => n.data)
      .join(' ')
      .trim();
    lettering(e,s,t);
    const tiny = Math.max(b.width, b.height) <= 48;
    const near =
      control || (tiny && actions.find((a) => gap(b, box(a)) < 15 && a.parentElement === e.parentElement));
    if (arrows.test(t)) report('arrow character ' + t.match(arrows)[0] + ' on', control || e);
    if (
      /\d+\s*\/\s*\d+/.test(t) ||
      (b.height < 100 &&
        e.children.length &&
        /\d+\s*\/\s*\d+/.test(e.innerText || '') &&
        !Array.from(e.children).some((c) => /\d+\s*\/\s*\d+/.test(c.innerText)))
    )
      report('fraction pager', e);
    if (/(?:[\u2022\u25cf\u25cb\u25e6\u2b24\u00b7]\s*){2,}/.test(t)) report('dot pager', e);
    if (
      b.width >= 4 &&
      b.width <= 20 &&
      Math.abs(b.width - b.height) < 2 &&
      round(s, b.height) &&
      pigment(s) &&
      !t
    ) {
      const row = dots.get(e.parentElement) || [];
      row.push(e);
      dots.set(e.parentElement, row);
    }
    if (e.matches('select') && !e.multiple && e.size < 2 && s.appearance !== 'none')
      report('native select caret \u2014 give the choice a body on', e);
    if (e.matches('svg') && !e.closest('[data-icon]') && vector(e)) report('drawn arrow on', near || e.parentElement);
    for (const pseudo of ['', '::before', '::after']) {
      const p = pseudo ? getComputedStyle(e, pseudo) : s;
      if (
        pseudo &&
        (['none', 'normal'].includes(p.content) ||
          p.display === 'none' ||
          p.visibility === 'hidden' ||
          !+p.opacity)
      )
        continue;
      if (pseudo && /^".*"$/.test(p.content)) lettering(e,p,p.content.slice(1,-1).trim());
      if (pseudo && arrows.test(p.content) && !p.content.startsWith('url('))
        report('arrow character in ' + pseudo + ' on', control || e);

      const w = pseudo ? parseFloat(p.width) : b.width,
        h = pseudo ? parseFloat(p.height) : b.height;
      const small = Math.max(w || 0, h || 0) <= 48;
      const sources = [p.maskImage,p.backgroundImage,p.content].flatMap(value =>
        [...value.matchAll(/url\("([^"]+)"\)/g)].map(m=>m[1]));
      if (!pseudo && e.matches('img,image')) sources.push(e.currentSrc || e.getAttribute('src') || e.getAttribute('href') || '');
      for (const src of sources) {
        let drawing = /(?:^|[\/_.-])(arrow|caret|chevron)(?:[_.-]|$)/i.test(src.split('?')[0]);
        const data = src.match(/^data:image\/svg\+xml([^,]*),(.*)$/i);
        try {
          const resource = images[src] || src;
          if (/^data:image\/(png|webp)[;,]/i.test(resource) && resource.length<110000) {
            if (!decals.has(resource)) decals.set(resource, rasterArrow(resource).catch(()=>false));
            drawing = await decals.get(resource);
          }
          const xml = data ? (/base64/i.test(data[1]) ? atob(data[2]) : decodeURIComponent(data[2])) : images[src];
          if (xml && !xml.startsWith("data:")) {
            const svg = new DOMParser().parseFromString(xml,'image/svg+xml').documentElement;
            drawing = vector(svg) || (e.matches('select') && !!svg.querySelector('path,polygon'));
          }
        } catch { /* Malformed data URL. */ }
        if (drawing) report('drawn arrow on', near || e);
      }
      if (!near || !small) continue;
      const edges = ['Top', 'Right', 'Bottom', 'Left'].map(
        (side) =>
          parseFloat(p['border' + side + 'Width']) > 0 && !/^rgba\(.*?, 0\)$/.test(p['border' + side + 'Color']),
      );
      if (
        (edges.filter(Boolean).length === 1 && (!w || !h)) ||
        (edges.filter(Boolean).length === 2 &&
          edges[0] !== edges[2] &&
          (p.transform !== 'none' || p.rotate !== 'none')) ||
        (p.clipPath.startsWith('polygon(') && [3, 6, 7].includes(p.clipPath.split(',').length))
      )
        report('drawn arrow on', near);
    }
    if (
      e.matches('summary') &&
      s.display === 'list-item' &&
      s.listStyleType !== 'none' &&
      getComputedStyle(e, '::marker').content === 'normal'
    )
      report('drawn arrow on', e);
    if (
      e.matches('h1,h2,h3,h4,h5,h6,[role=heading]') &&
      !control &&
      !e.querySelector(selector) &&
      !e.onclick &&
      !e.hasAttribute('onclick') &&
      s.cursor !== 'pointer' &&
      pigment(s) &&
      parseFloat(s.paddingLeft) >= 6 &&
      parseFloat(s.paddingTop) >= 3 &&
      b.width < Math.min(W * 0.92, parseFloat(s.fontSize) * 18) &&
      b.height < parseFloat(s.fontSize) * 3
    ) {
      // Computed shadows serialize as colour, x, y, blur and spread.
      const raised = s.boxShadow.split(/,(?![^(]*\))/).some((shadow) => {
        const [x, y, blur] = (shadow.match(/-?[\d.]+px/g) || []).map(parseFloat);
        return !shadow.includes('inset') && !shadow.includes('rgba(0, 0, 0, 0)') && y >= 3 && blur <= 1;
      });
      if (raised) report('raised button styling on inactive heading', e);
    }
    if (
      e === control &&
      !e.closest('.keyboard,.keypad,[role=grid]') &&
      (/^[\u00d7\u2715\u2716\u2a2f]$/.test(e.innerText?.trim()) ||
        (!e.innerText?.trim() && e.querySelector('svg') && /^(close|dismiss)\b/i.test(name(e))))
    ) {
      // A font's em includes whitespace. Measure the actual ink.
      const svg = e.querySelector('svg');
      let height;
      if (svg) {
        const m = svg.getScreenCTM();
        if (m) height = svg.getBBox().height * Math.hypot(m.c, m.d);
      } else {
        const ink = e.querySelector('span,i') || e,
          font = css(ink);
        const pen = document.createElement('canvas').getContext('2d');
        pen.font = font.fontWeight + ' ' + font.fontSize + ' ' + font.fontFamily;
        const metrics = pen.measureText(e.innerText.trim());
        height =
          ((metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent) * box(ink).height) /
          (ink.offsetHeight || box(ink).height);
      }
      if (height > 0 && height < 14.5) report('close-glyph only ' + Math.round(height) + 'px tall on', e);
      if (height > 22.5) report('close-glyph over 22px on', e);
    }
    // A symbol alone on its button or tile sits in the middle of it.
    const mark = !e.innerText?.trim() && e.children.length === 1 && e.firstElementChild;
    if (mark && (control === e || e.matches('[data-icon],.k-tile')) && pigment(s) && b.width < 160 && b.height < 160 &&
        Math.abs(b.width - b.height) < b.height * 0.35) {
      const ink = mark.matches('svg') ? mark : mark.querySelector('svg,img') || (mark.matches('img') && mark);
      if (ink && visible(ink)) {
        const q = box(ink), off = Math.max(Math.abs(q.left + q.width / 2 - b.left - b.width / 2), Math.abs(q.top + q.height / 2 - b.top - b.height / 2));
        if (q.width < b.width * 0.95 && off > Math.max(3, b.height * 0.06)) report('symbol ' + Math.round(off) + 'px off centre on', e);
      }
    }
  }
  for (const [parent, group] of dots)
    if (group.some((b,i) => group.slice(0,i).some(a => indicators(a,b)))) report('dot pager', parent);
  return [...issues];
}
