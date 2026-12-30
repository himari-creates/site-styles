#!/usr/bin/env node
import { probe } from './depth.mjs';
import { printFacts, responses } from './print.mjs';
import { habits } from './habits.mjs';
import { workspace } from './start.mjs';
import { parseDesign, designSample, designNotes, stateNotes } from './design.mjs';
import { homeView, homeIssues } from './home.mjs';
import { exits } from './exits.mjs';
import { spawn } from 'node:child_process';
import {
  readFileSync,
  readdirSync,
  existsSync,
  statSync,
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { chromePath, isMain, localPath, removeTree } from './platform.mjs';
import { basename, dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { once } from 'node:events';
import { setTimeout as wait } from 'node:timers/promises';

export async function browser(useSocket = process.platform === 'win32') {
  const exe = chromePath();
  if (!exe) throw Error('No Chrome, Chromium or Edge found. Set CHROME_PATH to the executable.');
  const profile = mkdtempSync(join(tmpdir(), 'site-look-'));
  // Windows does not give Chromium POSIX descriptors 3 and 4. Read the
  // ephemeral loopback endpoint only from this launch's private profile.
  let child;
  try {
    child = spawn(exe, [
      '--headless=new', '--no-first-run', '--no-startup-window',
      '--disable-background-networking', '--hide-scrollbars', '--mute-audio',
      '--user-data-dir=' + profile,
      useSocket ? '--remote-debugging-port=0' : '--remote-debugging-pipe',
    ], { windowsHide: true, stdio: useSocket ? 'ignore' : ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
  } catch (error) {
    removeTree(profile);
    throw error;
  }
  let seq = 0, buffer = '', sessionId, loaded, socket, failure;
  const pending = new Map(), errors = new Set();
  function disconnected(error) {
    failure ||= error;
    for (const finish of pending.values()) finish({ error: failure });
    pending.clear();
    loaded?.(failure);
  }
  const exited = new Promise((done) => {
    child.once('error', (err) => {
      disconnected(Error('Browser launch failed (' + err.code + '). Check CHROME_PATH.'));
      if (!child.pid) done();
    });
    child.once('exit', (code, signal) => {
      disconnected(Error('Browser exited unexpectedly (' + (signal || code) + '). Check CHROME_PATH.'));
      done();
    });
  });
  function send(method, params = {}) {
    return new Promise((ok, fail) => {
      if (failure) return fail(failure);
      const id = ++seq;
      const timer = setTimeout(() => {
        pending.delete(id);
        fail(Error('CDP timeout ' + method));
      }, 25000);
      pending.set(id, (msg) => {
        clearTimeout(timer);
        msg.error ? fail(Error(method + ' ' + msg.error.message)) : ok(msg.result);
      });
      const data = JSON.stringify({ id, method, params, sessionId });
      if (socket) socket.send(data);
      else child.stdio[3].write(data + '\0');
    });
  }
  function receive(raw) {
      const msg = JSON.parse(raw),
        p = msg.params;
      pending.get(msg.id)?.(msg);
      pending.delete(msg.id);
      if (msg.method === 'Page.javascriptDialogOpening') {
        errors.add('browser '+p.type+' - use a styled popup')
        send('Page.handleJavaScriptDialog',{accept:false}).catch(()=>{})
      }
      if (msg.method === 'Page.loadEventFired') loaded?.();
      if (msg.method === 'Runtime.exceptionThrown')
        errors.add(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
      if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(p.type))
        errors.add(p.args.map((a) => a.value ?? a.description).join(' '));
      if (msg.method === 'Log.entryAdded' && p.entry.level === 'error' && !/favicon\.ico$/.test(p.entry.url || ''))
        errors.add(p.entry.text + ' ' + (p.entry.url || ''));
  }
  async function connect() {
    if (!useSocket) {
      for (const stream of child.stdio.slice(3)) stream?.on('error', disconnected);
      child.stdio[4]?.setEncoding('utf8').on('data', (chunk) => {
        const messages = (buffer + chunk).split('\0');
        buffer = messages.pop();
        for (const raw of messages) receive(raw);
      });
      return;
    }
    const portFile = join(profile, 'DevToolsActivePort');
    const deadline = Date.now() + 25000;
    while (!failure && Date.now() < deadline) {
      if (existsSync(portFile)) {
        const [port, path] = readFileSync(portFile, 'utf8').split(/\r?\n/);
        if (/^\d+$/.test(port) && path?.startsWith('/devtools/browser/')) {
          socket = new WebSocket('ws://127.0.0.1:' + port + path);
          socket.onmessage = ({ data }) => receive(data);
          socket.onclose = socket.onerror = () => disconnected(Error('Browser debugging connection closed.'));
          await once(socket, 'open', { signal: AbortSignal.timeout(10000) });
          return;
        }
      }
      await wait(75);
    }
    throw failure || Error('Timed out waiting for the browser debugging port.');
  }
  async function close() {
    if (child.pid && child.exitCode === null && !child.signalCode) {
      if (!failure && (!useSocket || socket?.readyState === 1)) {
        send('Browser.close').catch(() => {});
        await Promise.race([exited, wait(2500, null, { ref: false })]);
      }
      if (child.exitCode === null && !child.signalCode) {
        child.kill('SIGKILL');
        await Promise.race([exited, wait(3000, null, { ref: false })]);
      }
    }
    socket?.close();
    disconnected(Error('Browser closed.'));
    removeTree(profile);
  }
  async function evaluate(expression) {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  async function size(width, height) {
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: width <= 500,
    });
  }
  async function navigate(url, fast = false) {
    errors.clear();
    const ready = new Promise((ok) => {
      loaded = ok;
    });
    const res = url ? await send('Page.navigate', { url }) : await send('Page.reload');
    if (res.errorText) throw Error(res.errorText);
    if (url && !res.loaderId) return;
    let timer;
    try {
      const error = await Promise.race([
        ready,
        new Promise((_, fail) => {
          timer = setTimeout(() => fail(Error('Page load timed out')), 25000);
        }),
      ]);
      if (error) throw error;
    } finally {
      clearTimeout(timer);
    }
    if (fast) return;
    await evaluate('document.fonts.ready.then(()=>true)');
    await wait(450);
  }
  try {
    await connect();
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
    for (const domain of ['Page', 'Runtime', 'Log']) await send(domain + '.enable');
    return { send, size, navigate, reload: () => navigate(null), evaluate, close, errors };
  } catch (e) {
    await close();
    throw e;
  }
}

export function pageURL(target) {
  if (/^https?:/i.test(target)) return target;
  if (/^file:/i.test(target)) {
    const url = new URL(target);
    if (statSync(localPath(url.href)).isDirectory()) url.pathname = url.pathname.replace(/\/?$/, '/index.html');
    return url.href;
  }
  return pathToFileURL(statSync(target).isDirectory() ? join(target, 'index.html') : target).href;
}

// The same inventory runs on a fresh load before each click.
function routes(action, rootURL) {
  const live = (e) =>
    e.getClientRects().length &&
    !e.closest('[inert]') &&
    !e.disabled &&
    e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
  const name = (e) =>
    (e.ariaLabel || e.innerText || e.title || e.id || '').trim().replace(/\s+/g, ' ').slice(0, 52);
  const buttons = [
    ...document.querySelectorAll('button,a[href],[role=button],[role=tab],summary,[data-place]'),
  ];
  const click = (e) =>
    typeof e.click === 'function'
      ? e.click()
      : e.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
  if (action?.prepare !== undefined) {
    const el = action.address
      ? buttons.find((e) => e.href === action.address && live(e))
      : buttons[action.prepare];
    if (!el || !live(el)) return null;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    return {
      index: buttons.indexOf(el),
      url: location.href,
      text: document.body.innerText.trim().slice(0, 180),
      top: (document.querySelector('[data-scroller]') || document.scrollingElement).scrollTop,
      heading:
        [...document.querySelectorAll('h1,main h2,[role=heading]')]
          .find((e) => e.getClientRects().length)
          ?.innerText.trim() || '',
    };
  }
  if (typeof action === 'number') {
    const el = buttons[action];
    el.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    click(el);
    return;
  }
  const list = [],
    seen = new Set();
  for (const [index, e] of buttons.entries()) {
    if (!live(e) || e.matches('[download],[type=submit],[aria-selected=true],form button:not([type=button])'))
      continue;
    const label = name(e),
      marked = e.matches('[data-place]'),
      d = e.dataset;
    if (/^(delete|buy|pay|submit|send|reset|remove|sign out|download|save)\b/i.test(label)) continue;
    if (!marked && e.matches('[aria-pressed],[role=switch]')) continue;
    if (e.href) {
      const u = new URL(e.href, location.href);
      if (
        !['http:', 'https:', 'file:'].includes(u.protocol) ||
        u.origin !== location.origin ||
        e.target === '_blank' ||
        /\.(pdf|jpe?g|png|webp|svg|zip|mp[34])$/i.test(u.pathname) ||
        (u.protocol === 'file:' && !u.href.startsWith(new URL('.', rootURL || location.href).href)) ||
        (!marked &&
          u.pathname === location.pathname &&
          document.getElementById(u.hash.slice(1))?.getClientRects().length)
      )
        continue;
    }
    const route = e.href || d.place || d.go || d.page || label || index;
    if (seen.has(route)) continue;
    seen.add(route);
    list.push({
      index,
      label,
      address: e.href && e.href !== location.href && e.getAttribute('href') !== '#' ? e.href : null,
      rank: marked
        ? 3
        : d.page || e.href || d.go || (label && e.childElementCount >= 2 && e.getBoundingClientRect().height >= 90) || /^(open|visit|enter)\b/i.test(label) || e.matches('[aria-expanded=false],summary')
          ? 2
          : e.getBoundingClientRect().top < innerHeight
            ? 1
            : 0,
    });
  }
  return list.sort((a, b) => b.rank - a.rank);
}

// Measure the visible part of each bitmap, not the size of its container.
function backdrop() {
  const W = innerWidth,
    H = innerHeight,
    area = W * H,
    large = new Map();

  const visible = (b) =>
    (Math.max(0, Math.min(b.right, W) - Math.max(b.left, 0)) *
      Math.max(0, Math.min(b.bottom, H) - Math.max(b.top, 0))) /
    area;
  const length = (v, total) => parseFloat(v) * (v.endsWith('%') ? total / 100 : 1);
  for (const e of document.querySelectorAll('html,body,body *')) {
    const b = e.getBoundingClientRect(),
      fraction = visible(b);
    if (fraction <= 0.45 || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;

    for (const pseudo of [null, '::before', '::after']) {
      const s = getComputedStyle(e, pseudo);
      if (+s.opacity < 0.35 || s.display === 'none' || (pseudo && ['none', 'normal'].includes(s.content)))
        continue;
      const img = !pseudo && e.matches('img');
      // A photograph held inside the scene or a clipped, operable foreground
      // object can fill a phone. Neither is the scenery behind the page.
      if (
        img &&
        ((b.width < W * 0.95 &&
          b.height < H * 0.95 &&
          e.closest('button,figure,[tabindex],article,[role=group]')) ||
          (s.clipPath !== 'none' &&
            (e.closest('button') || ['pointer', 'crosshair', 'grab'].includes(s.cursor))))
      )
        continue;
      const urls = img ? [e.currentSrc] : [...s.backgroundImage.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
      const sizes = s.backgroundSize.split(',');
      const layers = s.backgroundImage.split(/,(?![^(]*\))/);
      for (const src of urls) {
        if (!src || /\.svg($|[?#])|^data:image\/svg/i.test(src)) continue;
        const w = pseudo ? parseFloat(s.width) || b.width : b.width,
          h = pseudo ? parseFloat(s.height) || b.height : b.height;
        let coverage = Math.min(fraction, (w * h) / area);
        if (!img) {
          const [x, y] = sizes[
            Math.max(
              0,
              layers.findIndex((layer) => layer.includes(src)),
            ) % sizes.length
          ]
            .trim()
            .split(' ');
          if (!['cover', 'contain'].includes(x)) {
            const sw = length(x, w),
              sh = length(y || 'auto', h);
            if (!sw && !sh && s.backgroundRepeat.includes('repeat')) continue;
            coverage = Math.min(coverage, (Math.min(W, sw || w) * Math.min(H, sh || h)) / area);
          }
        }
        if (coverage > 0.45) large.set(src, Math.max(coverage, large.get(src) || 0));
      }
    }
  }
  return [...large];
}

// Downsample first. Texture disappears, large regions of sky and land survive.
async function scenic(src) {
  const image = new Image();
  image.src = src;
  await image.decode();
  const ctx = document.createElement('canvas').getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, 16, 12);
  const pixels = ctx.getImageData(0, 0, 16, 12).data;
  const channel = (n) => pixels.filter((_, i) => i % 4 === n).sort();
  const alpha = channel(3);
  if (alpha[24] < 220) return { scene: false, opaque: false };
  return {
    opaque: alpha[0] > 245,
    scene: [0, 1, 2].some((n) => {
      const c = channel(n);
      return c[181] - c[10] > 65;
    }),
  };
}

export function inspect(width) {
  const modal = document.querySelector('dialog:modal,[role=dialog][aria-modal=true]');
  const W = innerWidth,
    H = innerHeight,
    issues = new Set(),
    r = (e) => e.getBoundingClientRect(),
    style = (e) => getComputedStyle(e);
  const live = (e) =>
    (!modal || modal.contains(e)) &&
    e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
    !e.closest('[inert]') &&
    r(e).width > 1 &&
    r(e).height > 1 &&
    r(e).bottom > 0 &&
    r(e).top < H &&
    r(e).right > 0 &&
    r(e).left < W;
  const label = (e) => (e.ariaLabel || e.innerText || e.id || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 30);
  const root = document.documentElement,
    main = document.querySelector('main');
  if (W > width + 2 || root.scrollWidth > width + 2)
    issues.add(`horizontal overflow \u2014 layout viewport ${W}px, scrollWidth ${root.scrollWidth}px on ${width}px`);
  if (
    main &&
    live(main) &&
    ![...document.querySelectorAll('header,nav,footer')].some(
      (e) => !main.contains(e) && live(e) && e.innerText.trim(),
    )
  ) {
    const b = r(main);
    if (
      b.left > W * 0.024 &&
      b.right < W * 0.976 &&
      b.top > H * 0.018 &&
      b.bottom < H * 0.982 &&
      b.height > H * 0.55
    )
      issues.add('page inside a margin (' + Math.round(b.left) + 'px left, ' + Math.round(b.top) + 'px top)');
  }
  // A masthead outside a device and a bottom just below the fold don't
  // make a row of page tabs inside its bezel into instrument controls.
  if (main && live(main)) {
    const b = r(main), s = getComputedStyle(main);
    const framed = b.left > W*.024 && b.right < W*.976 && b.top > 0 &&
      parseFloat(s.borderTopWidth) && (s.backgroundImage !== 'none' || s.backgroundColor !== 'rgba(0, 0, 0, 0)');
    if (framed && main.querySelector('h1,h2,[role=heading]') && main.querySelector('p')) {
      const tabs = [...main.querySelectorAll('a[href^="#"],[role=tab],a[aria-current=page]')].filter(live);
      for (const tab of tabs) {
        const row = tabs.filter(t=>t.parentElement===tab.parentElement && Math.abs(r(t).bottom-r(tab).bottom)<12);
        if (row.length>=3 && row.some(t=>t.matches('[aria-current=page],[role=tab]'))) {
          issues.add('page inside a framed device with margins and '+row.length+' page tabs - go closer and give the objects those jobs');
          break;
        }
      }
    }
  }
  // A continuous painted sheet may start below a separate masthead and
  // run for many screens. A narrow measure alone isn't a panel.
  if (root.scrollHeight > H * 1.5 && !modal) {
    const backdrop = [...document.querySelectorAll('body,body *')].some((e) => {
      const b = r(e);
      if (b.left > 1 || b.right < W - 1 || b.top > 1 || b.bottom < H - 1 || !live(e)) return false;
      const css = style(e);
      return (
        (css.position === 'fixed' || css.backgroundAttachment === 'fixed') &&
        (e.matches('canvas,svg,img,video') || css.backgroundImage !== 'none')
      );
    });
    if (backdrop)
      for (const sheet of document.querySelectorAll('main,article,section,div,[role=main]')) {
        const b = r(sheet);
        if (
          b.height < H * 1.4 ||
          b.width < W * 0.32 ||
          b.left < W * 0.024 ||
          b.right > W * 0.976 ||
          b.height < root.scrollHeight * 0.66 ||
          !live(sheet) ||
          !sheet.innerText.trim()
        )
          continue;
        const css = style(sheet);
        if (css.backgroundImage === 'none' && css.backgroundColor === 'rgba(0, 0, 0, 0)') continue;
        issues.add(
          'page inside a margin (' +
            Math.round(b.left) +
            'px left, ' +
            Math.round(W - b.right) +
            'px right, fixed scenery behind scrolling panel)',
        );
        break;
      }
  }
  const shadows = [];
  const clear = 'rgba(0, 0, 0, 0)';
  const pigment = (s) => s.backgroundColor !== clear || s.backgroundImage !== 'none';
  const pseudo = (e) =>
    ['::before', '::after']
      .map((p) => getComputedStyle(e, p))
      .filter((s) => s.content !== 'none' && s.display !== 'none');
  const ring = (s, b) => {
    const v = s.borderTopLeftRadius;
    return (
      Math.abs(b.width - b.height) < b.width * 0.25 &&
      parseFloat(v) >= (v.includes('%') ? 40 : b.width * 0.39) &&
      (pigment(s) || parseFloat(s.borderTopWidth) > 0 || s.boxShadow !== 'none')
    );
  };
  function marks(e, plain = false) {
    const s = style(e),
      b = r(e),
      t = e.innerText.trim(),
      name = label(e);
    const svg = e.querySelector('svg'),
      ref = svg?.querySelector('use')?.href.baseVal;
    const drawing = ref?.startsWith('#') ? document.getElementById(ref.slice(1)) : svg;
    const symbol =
      /^[\u2190\u2192\u2197\u2198\u2196\u2199\u2191\u2193\u2039\u203a\u00ab\u00bb\u276e\u276f\u279c\u279d\u27f6\u27f5\u2794\u279e\u00d7\u2715\u2716\u2a2fx<>]$/i.test(t) ||
      (!t && /^(next|previous|prev|earlier|later|back|forward|close|dismiss|arrow|left|right)\b/i.test(name));
    if (symbol) {
      // Follow SVG <use> through to a hand-drawn loop around the glyph.
      const box = drawing?.viewBox?.baseVal;
      const loop =
        drawing &&
        (drawing.querySelector('circle,ellipse') ||
          (box?.width &&
            [...drawing.querySelectorAll('path')].some((p) => {
              const len = p.getTotalLength();
              if (len < box.width * 2.4) return false;
              const points = Array.from({ length: 24 }, (_, i) => p.getPointAtLength((len * i) / 24));
              return points.every(
                (q) => Math.hypot((q.x - box.x) / box.width - 0.5, (q.y - box.y) / box.height - 0.5) > 0.34,
              );
            })));
      if (
        loop ||
        ring(s, b) ||
        [...e.querySelectorAll('span,i,svg')].some((n) => ring(style(n), r(n))) ||
        pseudo(e).some((c) => ring(c, { width: parseFloat(c.width), height: parseFloat(c.height) }))
      )
        issues.add('ring or disc around ' + (t || name) + (t && name !== t ? ' (' + name + ')' : ''));
    }
    if (!t) return;
    // Measure the lettering. A shelf above a caption, a dotted leader
    // beside a title and a torn lower edge are not lines under the words.
    const walker = document.createTreeWalker(e, NodeFilter.SHOW_TEXT),
      ranges = [];
    for (let node; (node = walker.nextNode());) {
      if (!node.data.trim() || node.parentElement.closest('svg') || (plain && node.parentElement !== e)) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      ranges.push(...[...range.getClientRects()].filter((a) => a.width && a.height));
    }
    const below = (y, x, w) =>
      ranges.some(
        (a) =>
          y >= a.bottom - a.height * 0.32 &&
          y < a.bottom + a.height * 0.42 &&
          w <= a.width * 1.65 &&
          Math.min(a.right, x + w) - Math.max(a.left, x) > a.width * 0.5,
      );
    const line = (c) =>
      parseFloat(c.borderBottomWidth) > 0 &&
      c.borderBottomColor !== clear &&
      !parseFloat(c.borderTopWidth) &&
      !parseFloat(c.borderLeftWidth);
    const thin = (w, h) =>
      w >= Math.min(b.width * 0.55, t.length * parseFloat(s.fontSize) * 0.32) &&
      h > 0 &&
      h <= Math.min(10, parseFloat(s.fontSize) * (e.matches('[aria-pressed],[role=tab]') ? 0.48 : 0.36)) &&
      w > h * 4;
    // Measure the local SVG shape before rotation (a slanted stroke has a tall screen box).
    const sibling = e.nextElementSibling;
    const parts = plain
      ? [e, ...e.querySelectorAll(':scope > svg')]
      : [e, ...e.querySelectorAll('span,b,em,strong,svg,i')];
    if (sibling?.matches('svg')) parts.push(sibling);
    for (const n of parts) {
      const c = style(n),
        a = r(n);
      if (!a.width) continue;
      const stroke = pseudo(n).some((p) => {
        const w = parseFloat(p.width),
          h = parseFloat(p.height) + parseFloat(p.borderTopWidth) + parseFloat(p.borderBottomWidth);
        if (!thin(w, h) || !(pigment(p) || parseFloat(p.borderTopWidth) || parseFloat(p.borderBottomWidth)))
          return false;
        const x = a.left + (parseFloat(p.left) || 0),
          y = p.position === 'static' ? a.bottom - h : a.top + parseFloat(p.top);
        return below(y, x, w);
      });
      const bg =
        c.backgroundImage !== 'none' &&
        /(?:bottom|100%)/.test(c.backgroundPositionY) &&
        (/\s[1-9](?:\.\d+)?px$/.test(c.backgroundSize) || /gradient.*(?:[1-9]px|9[0-9]%)/.test(c.backgroundImage));
      const drawing = n.matches('svg') && !n.querySelector('text,image');
      const rule =
        n !== e &&
        (drawing || pigment(c)) &&
        (drawing ? parseFloat(c.width) >= 6 * parseFloat(c.height) : thin(a.width, a.height)) &&
        below(a.top + a.height / 2, a.left, a.width);
      const border =
        line(c) &&
        (!plain ||
          (!n.closest('li,tr,form') &&
            !n.matches('label,td,th,dd,dt') &&
            ranges.some((q) => Math.abs(q.width - a.width) < q.width * 0.12)));
      if (stroke || rule || ((border || bg) && below(a.bottom, a.left, a.width)))
        issues.add('underline on ' + name);
    }
  }
  for (const el of document.querySelectorAll(
    'h1,header button,header a,header strong,header [class*=brand],header [class*=logo]',
  )) {
    if (!live(el) || !el.innerText?.trim()) continue;
    const icons = [...el.querySelectorAll('img,svg,canvas')].filter(live);
    if (!icons.length && el.matches('h1')) {
      for (const other of [el.previousElementSibling, el.nextElementSibling]) {
        if (!other?.matches('svg,img,canvas') || !live(other)) continue;
        const a = r(el),
          b = r(other);
        if (
          Math.abs(a.y + a.height / 2 - b.y - b.height / 2) < a.height * 0.35 &&
          Math.min(Math.abs(a.left - b.right), Math.abs(a.right - b.left)) < 40 &&
          b.width <= 90
        )
          issues.add('icon beside ' + label(el));
      }
    }
    if (icons.length !== 1) continue;
    const i = r(icons[0]),
      a = r(el);
    if (
      i.width <= Math.max(90, parseFloat(style(el).fontSize) * 1.6) &&
      i.width < a.width * 0.45 &&
      i.height <= a.height * 1.22 &&
      (i.right < a.left + a.width * 0.49 || i.left > a.left + a.width * 0.51)
    )
      issues.add('icon beside ' + label(el));
  }
  const dim = (s) =>
    /rgba\(.+, 0?\.\d+\)/.test(s.backgroundColor) && parseFloat(s.backgroundColor.split(',').pop()) > 0.09;
  for (const el of document.querySelectorAll('body *')) {
    if (!live(el)) continue;
    const s = style(el),
      b = r(el);
    const floating = (a) =>
      a.width < W * 0.98 && a.height < H * 0.98 && a.width * a.height > W * H * 0.035 && a.left > 0 && a.top > 0;
    const native = el.matches('dialog:modal') && dim(getComputedStyle(el, '::backdrop')) && floating(b);
    const shade =
      ['fixed', 'absolute'].includes(s.position) && b.width >= W * 0.98 && b.height >= H * 0.98 && dim(s);
    const panel = native
      ? el
      : shade &&
        [...el.children, el.nextElementSibling].find(
          (n) => n && live(n) && floating(r(n)) && pigment(style(n)) && n.innerText?.trim(),
        );
    if (panel) issues.add('box over dimmed page \u201c' + label(panel) + '\u201d');
  }
  // Rotated lines can share a bounding box even when the letters are clear.
  // Only measure individual characters where two lines already intersect.
  const glyphs = new Map();
  function ink(node) {
    if (!glyphs.has(node)) {
      const range = document.createRange(),
        boxes = [];
      for (let i = 0; i < node.length; i++) {
        if (!node.data[i].trim()) continue;
        range.setStart(node, i);
        range.setEnd(node, i + 1);
        const b = range.getBoundingClientRect();
        boxes.push({ x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height });
      }
      glyphs.set(node, boxes);
    }
    return glyphs.get(node);
  }
  // Two glyphs can share coordinates on opposite sides of opaque paper.
  // Require an actual opaque separator in paint order, not just a higher z-index.
  function separated(a, b, x, y) {
    const layers = document.elementsFromPoint(x, y);
    const i = layers.indexOf(a), j = layers.indexOf(b);
    if (i < 0 || j < 0) return false;
    const front = i < j ? a : b, back = i < j ? b : a;
    return layers.slice(Math.min(i, j), Math.max(i, j)).some((layer) => {
      if (!layer.contains(front) || layer.contains(back) || !style(layer).backgroundColor.startsWith('rgb('))
        return false;
      for (let p = layer; p; p = p.parentElement)
        if (style(p).opacity !== '1' || style(p).mixBlendMode !== 'normal') return false;
      return true;
    });
  }
  function collide(left, right) {
    const overlay = (n) => n.parentElement.closest('[role=status],[role=alert],.toast,:popover-open');
    if (overlay(left) !== overlay(right)) return false;
    return ink(left).some((a) =>
      ink(right).some((b) => Math.abs(a.x - b.x) < (a.w + b.w) * 0.34 && Math.abs(a.y - b.y) < (a.h + b.h) * 0.21 &&
        !separated(left.parentElement, right.parentElement, (a.x + b.x) / 2, (a.y + b.y) / 2)),
    );
  }
  const text = [];
  for (const e of document.querySelectorAll('body *')) {
    if (!live(e) || e.closest('svg,canvas,script,style')) continue;
    const s = style(e),
      b = r(e);
    if (s.textDecorationLine.includes('underline')) issues.add('underline on ' + label(e));
    if (e.matches('button,a[href],[role=button]') && !e.disabled) {
      marks(e);
      const picture = e.matches('img,canvas') ? e : e.querySelector('img,svg,canvas');
      const shaped =
        (picture && r(picture).width > b.width * 0.5) ||
        [s, getComputedStyle(e, '::before'), getComputedStyle(e, '::after')].some((c) => c.clipPath !== 'none');
      const cut =
        !picture ||
        (r(picture).height >= b.height * 0.68 &&
          (picture.matches('img,canvas') || Math.max(b.width, b.height) > 64) &&
          (!e.innerText.trim() || e.matches('[data-object]') || r(picture).height > b.height * 0.9));
      // A control with its own rectangular face, a bare stroke glyph or a
      // text column next to the image has rectangular focus bounds.
      const face =
        picture &&
        pigment(s) &&
        s.clipPath === 'none' &&
        style(picture).clipPath === 'none' &&
        !pseudo(e).some((p) => p.clipPath !== 'none');
      const glyph =
        picture?.matches('svg') &&
        picture.querySelector('path[fill=none]') &&
        picture.querySelectorAll('path').length === 1 &&
        !picture.querySelector('image,text,rect,circle');
      if (
        shaped &&
        cut &&
        !face &&
        !glyph &&
        (!picture || !e.innerText.trim() || r(picture).width >= b.width * 0.7)
      ) {
        const old = document.activeElement,
          paint = ['::before', '::after'].map((p) => getComputedStyle(e, p).backgroundImage);
        e.focus({ preventScroll: true });
        if (e.matches(':focus-visible')) {
          for (const n of [e, picture, e.parentElement].filter(Boolean)) {
            const c = style(n),
              radius = c.borderTopLeftRadius;
            if (
              c.clipPath === 'none' &&
              !['::before', '::after'].some((p, i) => getComputedStyle(e, p).backgroundImage !== paint[i]) &&
              c.outlineStyle !== 'none' &&
              c.outlineColor !== clear &&
              parseFloat(radius) < (radius.includes('%') ? 12 : Math.min(b.height, b.width) * 0.12) &&
              (n !== e.parentElement || r(n).width <= b.width * 1.15)
            )
              if (picture?.currentSrc && c.clipPath === 'none' && style(picture).clipPath === 'none')
                shadows.push([picture.currentSrc, label(e), 'outline']);
              else issues.add('rectangular keyboard focus on ' + label(e));
            if (
              picture?.currentSrc &&
              c.filter.includes('drop-shadow') &&
              [style(picture), style(e)].some((x) => x.mixBlendMode !== 'normal') &&
              c.clipPath === 'none'
            )
              shadows.push([picture.currentSrc, label(e), 'shadow']);
          }
        }
        e.blur();
        if (old !== document.body) old.focus({ preventScroll: true });
      }
    } else if (
      !e.closest('button,a,[role=button],input,textarea,select,svg') &&
      [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())
    ) {
      marks(e, true);
    }
    for (const n of e.childNodes) {
      if (n.nodeType !== 3 || !n.textContent.trim()) continue;
      const str = n.textContent.trim(),
        range = document.createRange();
      range.selectNodeContents(n);
      for (const a of range.getClientRects()) {
        if (a.width < 5 || a.height < 6 || a.bottom <= 0 || a.top >= H) continue;
        let top = a.top, bottom = a.bottom, left = a.left, right = a.right;
        for (let p = e; p && p !== document.body; p = p.parentElement) {
          const c = style(p),
            box = r(p);
          // Only the visible slice of a scrollport reaches outer clipping ancestors.
          if (/auto|scroll/.test(c.overflowX)) {
            left = Math.max(left, box.left);
            right = Math.min(right, box.right);
            if (right <= left) break;
          }
          if (/auto|scroll/.test(c.overflowY)) {
            top = Math.max(top, box.top);
            bottom = Math.min(bottom, box.bottom);
            if (bottom <= top) break;
          }
          if (
            ((/hidden|clip/.test(c.overflowX) && (left < box.left - 5 || right > box.right + 5)) ||
              (/hidden|clip/.test(c.overflowY) &&
                (top < box.top - a.height * 0.3 || bottom > box.bottom + a.height * 0.3))) &&
            c.textOverflow !== 'ellipsis'
          ) {
            issues.add('cut-off text \u201c' + str.slice(0, 32) + '\u201d');
            break;
          }
          // Viewport-fixed content escapes ordinary ancestor overflow.
          if (c.position === 'fixed' && !p.offsetParent) break;
        }
        if (bottom <= top || right <= left) continue;
        const fragment = { top, bottom, left, right, height: bottom - top };
        for (const [q, t, other, node] of text) {
          if (e === other || other.contains(e) || e.contains(other) || t === str) continue;
          if (
            Math.min(right, q.right) - Math.max(left, q.left) > 10 &&
            Math.min(bottom, q.bottom) - Math.max(top, q.top) > Math.min(q.height, a.height) * 0.43 &&
            collide(n, node)
          )
            issues.add('text collision \u201c' + t.slice(0, 20) + '\u201d / \u201c' + str.slice(0, 20) + '\u201d');
        }
        text.push([fragment, str, e, n]);
      }
    }
  }
  return { issues: [...issues], shadows };
}

async function compose(rows, film) {
  const canvas = document.createElement('canvas'),
    ctx = canvas.getContext('2d', { willReadFrequently: true });
  const widths = film ? Array(4).fill(418) : [860, 956, 302],
    heights = film ? [262] : [538, 538, 654];
  canvas.width = widths.reduce((sum, w) => sum + w + 6, 0);
  canvas.height = rows.length * (Math.max(...heights) + 6);
  ctx.fillStyle = '#242529';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const [i, row] of rows.entries()) {
    let x = 0;
    for (const [j, src] of row.entries()) {
      const w = widths[j],
        h = film ? 262 : heights[j],
        y = i * (Math.max(...heights) + 6);
      if (src) {
        const im = new Image();
        im.src = 'data:image/jpeg;base64,' + src;
        await im.decode();
        ctx.drawImage(im, x, y, w, h);
      }
      x += w + 6;
    }
  }
  return { data: canvas.toDataURL('image/jpeg', 0.92).split(',')[1] };
}
const state = () =>
  document.body.innerText.replace(/\s+/g, ' ').trim().slice(0, 5000) +
  '|' +
  location.pathname +
  '|' +
  [...document.querySelectorAll('img,[role=img],[data-place-view]')]
    .filter(
      (e) =>
        e.clientWidth > innerWidth * 0.2 && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }),
    )
    .map((e) => e.currentSrc || e.id || e.ariaLabel)
    .join(',');
// Compare a painted surface with itself at rest. A hidden or fading whole
// object is fine. A fully visible surface with all its lettering gone isn't.
function cardInk(reset) {
  if (reset || !window.__lookCards) {
    window.__lookCards = new WeakMap();
    window.__lookCardId = 0;
  }
  const cards = [];
  const clear = (color) => /^(transparent|rgba\(.*?, 0\))$/.test(color);
  const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  for (const el of document.querySelectorAll('body *')) {
    const r = el.getBoundingClientRect();
    if (
      r.width * r.height < 3600 ||
      r.width * r.height > innerWidth * innerHeight * 0.94 ||
      r.bottom < 0 ||
      r.top > innerHeight ||
      r.right < 0 ||
      r.left > innerWidth ||
      !visible(el)
    )
      continue;
    const painted = (s) =>
      !clear(s.backgroundColor) ||
      s.backgroundImage !== 'none' ||
      (parseFloat(s.borderTopWidth) > 0 && !clear(s.borderTopColor));
    if (
      !painted(getComputedStyle(el)) &&
      !['::before', '::after'].some((p) => {
        const s = getComputedStyle(el, p);
        return (
          s.content !== 'none' &&
          painted(s) &&
          (s.backgroundImage !== 'none' || !clear(s.backgroundColor)) &&
          parseFloat(s.width) >= el.offsetWidth * 0.6 &&
          parseFloat(s.height) >= el.offsetHeight * 0.6
        );
      })
    )
      continue;
    // A screen showing moving art or a painted object with its own
    // removable label is not an empty sheet of paper.
    if (
      [...el.querySelectorAll('canvas,img,svg')].some((pic) => {
        const a = pic.getBoundingClientRect();
        return visible(pic) && a.width * a.height > r.width * r.height * 0.45;
      })
    )
      continue;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let label = '',
      ink = false;
    for (let n; (n = walker.nextNode());) {
      const p = n.parentElement;
      if (!n.data.trim() || p.closest('script,style,template')) continue;
      // Count lettering on the innermost surface. When the entire paper
      // label leaves, the object underneath is still intact.
      if (p !== el && painted(getComputedStyle(p))) continue;
      label += n.data.trim() + ' ';
      const s = getComputedStyle(p);
      if (
        visible(p) &&
        parseFloat(s.fontSize) > 0 &&
        !clear(p instanceof SVGElement ? s.fill : s.webkitTextFillColor)
      )
        ink = true;
    }
    if (label.trim().length < 2 && (ink || el.textContent.trim())) continue;
    const ids = window.__lookCards;
    if (!ids.has(el)) ids.set(el, ++window.__lookCardId);
    cards.push([ids.get(el), ink, label.trim().replace(/\s+/g, ' ').slice(0, 38)]);
  }
  return cards;
}

function inventory(items) {
  const buttons = [
    ...document.querySelectorAll('button,a[href],[role=button],[role=tab],summary,[data-place]'),
  ];
  const groups = new Map(),
    singles = [];
  for (const item of items) {
    const el = buttons[item.index];
    if (!item.address && item.rank < 2) {
      singles.push(item);
      continue;
    }
    const u = new URL(item.address || location.href);
    const path = (u.hash || u.pathname).replace(/[^/]*$/, (leaf) =>
      /\d+(\.html?)?$/.test(leaf) ? leaf.replace(/\d+(\.html?)?$/, '#') : '',
    );
    const shape = (e) =>
      e.tagName + '.' + [...e.classList].filter((c) => !/^(active|selected|current)$/.test(c)).join('.');
    const parent = el.closest('article,li,tr,[data-entry]') || el.parentElement;
    const key = [path, shape(parent.parentElement), shape(parent), shape(el), el.dataset.kind].join('|');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  let count = 0;
  for (const [kind, group] of groups) {
    const el = buttons[group[0].index];
    if (
      group.length < 3 ||
      el.closest('nav,header,footer,[role=navigation]') ||
      (group.length < 6 && !el.closest('li,article,tr,[data-entry]'))
    )
      singles.push(...group);
    else {
      const mid = group[Math.floor(group.length / 2)];
      singles.push({ ...mid, kind });
      if (mid.address || el.closest('li,article,tr,[data-entry]')) count = Math.max(count, group.length);
    }
  }
  // Include non-link collections, but don't mistake a keyboard or game board for a catalogue.
  for (const parent of document.querySelectorAll('main,section,ul,ol,tbody,[role=list],body')) {
    if (parent.closest('nav,header,footer,[role=application]')) continue;
    const entries = [...parent.children].filter(
      (e) =>
        e.matches('article,li,tr,[data-entry],[role=listitem]') && e.getClientRects().length && e.innerText.trim(),
    );
    count = Math.max(count, new Set(entries.map((e) => e.innerText.trim())).size);
  }
  if (document.querySelector('[role=application],canvas[aria-label*="game" i],main[data-game]')) count = 0;
  return { count, items: singles.sort((a, b) => Number(!!b.address) - Number(!!a.address) || b.rank - a.rank) };
}

// Compare the structure and the measured box together. A grid can have
// six identical left edges too, so reject siblings sharing a row.

// Positive evidence only: a substantial passage, one solid ground and no
// visible drawing, surface, rule or texture in this slice of the document.

export function pageProse() {
  return [...document.querySelectorAll('main p,article p')].filter(p =>
    !p.closest('header,footer,nav,[inert],[aria-hidden=true]') && p.getClientRects().length &&
    p.checkVisibility({opacityProperty:true,visibilityProperty:true}))
    .map(p=>p.innerText).join(' ').replace(/\s+/g,' ').trim();
}

function pageFacts() {
  const scroller = document.querySelector('[data-scroller]') || document.scrollingElement;
  const height = scroller.clientHeight;
  const headline = [...document.querySelectorAll('h1,main h2,[role=heading]')].find(
    (e) => e.getClientRects().length,
  );
  let repeat = 0;
  // Compare prominent sibling stretches, not lines of prose or individual cards.
  if (scroller.scrollHeight > height * 1.65)
    for (const parent of document.querySelectorAll('body,main,article,section,div')) {
      if (parent.children.length < 3) continue;
      let last = '',
        run = 0;
      for (const el of parent.children) {
        if (!el.matches('section,article,div,header,[role=region]')) continue;
        const b = el.getBoundingClientRect();
        if (b.height < height * 0.48 || b.width < innerWidth * 0.62) continue;
        const boxes = [...el.children].filter((e) => e.getClientRects().length);
        if (boxes.length < 2) continue;
        const signature = boxes
          .flatMap((e) => [e, ...[...e.children].slice(0, 6)])
          .map((e) => {
            const q = e.getBoundingClientRect();
            return [
              e.tagName,
              Math.round(((q.x - b.x) / b.width) * 8),
              Math.round((q.width / b.width) * 8),
              Math.round(((q.y - b.y) / b.height) * 5),
              getComputedStyle(e).fontSize,
            ].join('/');
          })
          .join('|');
        run = signature === last ? run + 1 : 1;
        last = signature;
        repeat = Math.max(repeat, run);
      }
    }
  return {
    url: location.href,
    title: document.title,
    heading: headline?.innerText.trim() || '',
    top: scroller.scrollTop,
    max: scroller.scrollHeight - height,
    repeat,
    text: document.body.innerText.trim().slice(0, 180),
  };
}

// Evidence, not a verdict. A source file sitting beside index.html proves nothing.
// Inspect the scripts Chrome actually loaded, including modules, without fetching.
export function geometry(source) {
  return (
    /\b(?:Solid\s*\.\s*(?:mount|camera|extrude|lathe|terrain)|Zdog\s*\.\s*(?:Illustration|Anchor|Shape|Box|Cylinder|Hemisphere|Cone)|THREE\.(?:Scene|Mesh|PerspectiveCamera))\s*\(/.test(
      source,
    ) ||
    /\b(gl_Position|drawElements|drawArrays|vertexAttribPointer)\b/.test(source) ||
    (/\b(?:z|vertices|faces|vec3|mesh|rotate[XY]|matrix3d)\b/i.test(source) &&
      /\b(?:project\w*|perspective|camera|focal\w*|sin|cos|rotate[XY]|depth|crossProduct)\s*[(=:]/i.test(source))
  );
}
export async function solidEvidence(c) {
  const scene = await c.evaluate(
    '(' +
      function () {
        const shown = (e) =>
          e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) &&
          e.getBoundingClientRect().width > 0;
        const model = [...document.querySelectorAll('*')].some(
          (e) =>
            shown(e) &&
            getComputedStyle(e).transformStyle === 'preserve-3d' &&
            [...e.querySelectorAll('*')].some(
              (n) =>
                shown(n) &&
                [
                  getComputedStyle(n).transform,
                  ...n.getAnimations().flatMap((a) => a.effect?.getKeyframes?.().map((k) => k.transform) || []),
                ].some((t) => /matrix3d|rotate[XY]|translateZ|translate3d/i.test(t)),
            ),
        );
        const drawing = [...document.querySelectorAll('canvas,svg')].some(shown);
        return {
          model,
          drawing,
          inline: [...document.scripts]
            .filter((s) => !s.src && /^(|module|(?:application|text)\/javascript)$/.test(s.type))
            .map((s) => s.text),
        };
      } +
      ')()',
  );
  if (scene.model) return true;
  if (!scene.drawing) return false;
  if (scene.inline.some(geometry)) return true;
  const { frameTree } = await c.send('Page.getResourceTree');
  for (const r of frameTree.resources) {
    if (r.type !== 'Script' || r.failed || /\/(?:zdog(?:\.min)?|solid|routes|controls)\.js(?:[?#]|$)/.test(r.url)) continue;
    try {
      const { content, base64Encoded } = await c.send('Page.getResourceContent', {
        frameId: frameTree.frame.id,
        url: r.url,
      });
      if (geometry(base64Encoded ? Buffer.from(content, 'base64').toString() : content)) return true;
    } catch {
      /* Script discarded or evicted. Absence remains advisory. */
    }
  }
  return false;
}

// A projected footprint, not a quality threshold. Never credit a full-bleed
// transparent canvas for the empty space around a small mesh.
export function footprint(infer) {
  const visible=e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true});
  const area=({left,right,top,bottom})=>Math.max(0,Math.min(innerWidth,right)-Math.max(0,left))*
    Math.max(0,Math.min(innerHeight,bottom)-Math.max(0,top));
  const marked=[...document.querySelectorAll('[data-solid]')];
  const spatial=[...document.querySelectorAll('*')].filter(e=>visible(e)&&
    getComputedStyle(e).transformStyle==='preserve-3d' &&
    [...e.querySelectorAll('*')].some(n=>visible(n)&&/matrix3d/.test(getComputedStyle(n).transform)));
  const models=[...marked,...spatial];
  // An unmarked drawing is only an estimate. Avoid attributing unrelated
  // artwork to geometry in a script that runs on another page.
  if(!models.length && infer){
    const surfaces=[...document.querySelectorAll('canvas,svg')].filter(e=>visible(e)&&area(e.getBoundingClientRect()));
    if(surfaces.length!==1) return surfaces.length?null:0;
    models.push(surfaces[0]);
  }
  let max=0;
  for(const e of models){
    if(!visible(e))continue;
    const b=e.getBoundingClientRect();
    if(!area(b)) continue;
    let pixels=area(b);
    if(e instanceof HTMLCanvasElement){
      const sample=document.createElement('canvas');
      sample.width=sample.height=128;
      const ctx=sample.getContext('2d');
      try{
        ctx.drawImage(e,0,0,128,128);
        const rgba=ctx.getImageData(0,0,128,128).data;
        let x0=128,x1=0,y0=128,y1=0;
        for(let i=0;i<128*128;i++)if(rgba[4*i+3]>12){
          const x=i%128,y=i>>7;
          x0=Math.min(x0,x);x1=Math.max(x1,x+1);
          y0=Math.min(y0,y);y1=Math.max(y1,y+1);
        }
        pixels=area({left:b.left+b.width*x0/128,right:b.left+b.width*x1/128,
          top:b.top+b.height*y0/128,bottom:b.top+b.height*y1/128});
      }catch{ return null }
    }
    max=Math.max(max,pixels);
  }
  return max/(innerWidth*innerHeight);
}

async function collect(url, w, h, faults, audit) {
  const deadline = Date.now() + 74000;
  const c = await browser(),
    desktop = w === 1440,
    places = new Map(),
    interiors = new Map(),
    films = new Map();
  const js = (fn, ...args) => c.evaluate('(' + fn + ')(' + args.map((a) => JSON.stringify(a)).join(',') + ')');
  const snap = async (scale) => {
    const y = scale && (await c.evaluate('scrollY'));
    return (
      await c.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 89,
        // Capture the current viewport without moving the document.
        ...(scale ? { clip: { x: 0, y, width: w, height: h, scale } } : {}),
      })
    ).data;
  };
  const opening = async () => {
    await c.navigate(url, true);
    await c.evaluate('document.fonts.ready.then(()=>true)');
  };
  const film = async (key) => {
    const ink = [await js(cardInk, true)],
      images = [await snap()],
      t = Date.now();
    for (const ms of [90, 200, 340, 520, 800, 1170, 1780]) {
      await wait(Math.max(0, t + ms - Date.now()));
      ink.push(await js(cardInk, false));
      images.push(await snap());
    }
    const ends = ink.at(-1);
    const printed = new Map(ends.filter(([, on]) => on).map(([id, , label]) => [id, label]));
    // A surface intentionally empty at rest has no lettering to preserve.
    for (const [id, on] of ends) if (!on) printed.delete(id);
    for (const [id, on] of ink.slice(1, -1).flat()) {
      if (!on && printed.has(id)) {
        const label = printed.get(id);
        if (!faults.has('blank ' + label))
          faults.set('blank ' + label, key + ' blank card half-way \u201c' + label + '\u201d');
      }
    }
    films.set(key, images);
  };
  const checked = new Map();
  const bitmap = async (src) => {
    if (checked.has(src)) return checked.get(src);
    let data = src;
    if (!src.startsWith('data:')) {
      const { frameTree } = await c.send('Page.getResourceTree');
      const resource = frameTree.resources.find((r) => r.url === src && r.type === 'Image');
      if (!resource) return;
      const { content, base64Encoded } = await c.send('Page.getResourceContent', {
        frameId: frameTree.frame.id,
        url: src,
      });
      if (!base64Encoded) return;
      data = 'data:' + resource.mimeType + ';base64,' + content;
    }
    const info = await js(scenic, data);
    checked.set(src, info);
    return info;
  };
  const checkScene = async (key) => {
    for (const [src, fraction] of await js(backdrop))
      if ((await bitmap(src))?.scene) {
        const name = src.startsWith('data:') ? 'embedded image' : src.split('/').pop();
        if (!faults.has(src) || (key === 'door' && w === 1440))
          faults.set(
            src,
            w +
              ' ' +
              key +
              ' one flat picture behind the page \u2014 ' +
              name +
              ' covers ' +
              Math.round(fraction * 100) +
              '% of the window',
          );
      }
  };
  const copy = new Map(), drawings = {};
  const readDrawings = async () => {
    const { frameTree } = await c.send('Page.getResourceTree');
    for (const f of frameTree.resources) {
      if (!['image/svg+xml','image/png','image/webp'].includes(f.mimeType) ||
          f.contentSize>80000 || f.url in drawings || f.url.startsWith('data:')) continue;
      try {
        const { content, base64Encoded } = await c.send('Page.getResourceContent', {
          frameId:frameTree.frame.id, url:f.url
        });
        if (f.mimeType !== 'image/svg+xml') {
          drawings[f.url] = base64Encoded && content.length<110000 ? 'data:'+f.mimeType+';base64,'+content : '';
          continue;
        }
        const xml = base64Encoded ? Buffer.from(content,'base64').toString() : content;
        if (xml.length<64000) drawings[f.url]=xml;
      } catch { /* resource evicted */ }
    }
  };
  let solid = false, coverage;
  const visit = async (key) => {
    solid ||= await solidEvidence(c);
    if(key==='door') coverage=await js(footprint,solid);
    const images = [];
    places.set(key, images);
    const { max, url: address, title, heading } = await js(pageFacts);
    if (desktop && audit.kinds.size<6) {
      try {
        for (const note of await stateNotes(c,audit.kinds)) audit.notes.add(note);
      } catch (err) { audit.notes.add('state check incomplete: '+err.message.split('\n')[0]); }
    }
    const prose = await js(pageProse);
    if (prose.length>=120 && heading) {
      const prev = copy.get(prose);
      if (prev && prev.address!==address && prev.heading!==heading)
        faults.set('duplicate '+prose,w+' '+key+' "'+prev.heading+'" and "'+heading+'" repeat the same text - make them one place');
      else copy.set(prose,{address,heading});
    }
    const steps = Math.min(3, Math.ceil(max / (h * 0.87)));
    for (let n = 0; n <= steps; n++) {
      const top = Math.round((n * max) / (steps || 1));
      await c.evaluate(
        `(document.querySelector('[data-scroller]')||document.scrollingElement).scrollTo({top:${top},behavior:'instant'})`,
      );
      await wait(95);
      if (audit.plan) audit.samples.push(await js(designSample));
      await checkScene(key);
      images.push(await snap(w === 1920 ? 0.62 : w === 1440 ? 0.78 : 1));
      const { issues, shadows } = await js(inspect, w);
      await readDrawings();
      issues.push(...(await js(habits,drawings)), ...(await js(printFacts)));
      for (const [src, name, kind] of shadows) {
        const info = await bitmap(src);
        if (info && (kind === 'shadow' ? info.opaque : !info.opaque))
          issues.push(
            'rectangular keyboard focus on ' + name + (kind === 'shadow' ? ' (opaque image shadow)' : ''),
          );
      }
      for (const issue of [
        ...issues,
        ...(await js(exits)),
        ...[...c.errors].map((x) => 'console ' + x.split('\n')[0]),
      ]) {
        const id = issue.startsWith('horizontal overflow') ? 'overflow-' + w + key : issue.replace(/\d+/g, '#');
        if (!faults.has(id)) faults.set(id, w + ' ' + key + ' ' + issue);
      }
      if (top >= max - 2) break;
    }
    // A phone may reach the same page in a different order. Group middle
    // crops by document, not click number. Returning to an anchor adds no new page.
    if (images.length >= 3 || (key !== 'door' && prose.length && interiors.size < 4)) {
      const page = JSON.stringify([address.split('#')[0], title, heading]);
      if (!interiors.has(page)) interiors.set(page, images[Math.floor(images.length / 2)]);
    }
  };
  try {
    await c.size(w, h);
    await opening();
    if (desktop) await film('opening');
    else await wait(1850);
    const queue = [],
      known = new Set([url, url + '#']),
      kinds = new Set(),
      seen = new Set([await js(state)]);
    let most = 0,
      longest = 0;
    const discover = async (key, via = null) => {
      const info = await js(pageFacts);
      const choices = await js(routes, null, url);
      // Keep the whole link inventory for Structure, even when we photograph one entry of a kind.
      for (const { address } of choices) if (address) audit.links.add(address);
      const { count, items } = await js(inventory, choices);
      most = Math.max(most, count);
      longest = Math.max(longest, info.max);
      for (const item of items) {
        if (!item.address && (via !== null || (key !== 'door' && item.rank < 2))) continue;
        if ((item.address && known.has(item.address)) || (item.kind && kinds.has(item.kind))) continue;
        if (item.kind) kinds.add(item.kind);
        if (item.address) {
          known.add(item.address);

        }
        queue.push({ ...item, from: info.url, via });
      }
      return info;
    };
    const load = async (address) => {
      // Chrome does not fire load for same-document hash changes. Start cold.
      await c.navigate('about:blank', true);
      await c.navigate(address, true);
      await c.evaluate('document.fonts.ready.then(()=>true)');
      await wait(450);
    };
    const stable = async () => {
      for (let n = 0; n < 18; n++) {
        await wait(85);
        try {
          if (
            await c.evaluate(
              'document.readyState==="complete"',
            )
          )
            return;
        } catch {
          /* new execution context during navigation */
        }
      }
    };
    // A loaded document can still be waiting on a route's data.
    // Retry only mismatches and retain the last observation for diagnostics.
    const mismatch = async (matches) => {
      for (let n = 0; ; n++) {
        const facts = await js(pageFacts);
        if (matches(facts)) return null;
        if (n === 15) return facts;
        await wait(100);
      }
    };
    const door = await js(homeView,url,'');
    const checked = new Set([door.url,url]);
    let reference;
    const checkLanding = async (arrival, afterState) => {
      if (!arrival.inView) return false;
      try {
        await js(homeView,url,door.heading||'',true);
      } catch (error) {
        // File navigation can tear down the calling document before CDP replies.
        if (!/context|navigated/i.test(error.message)) throw error;
      }
      await wait(300);
      await stable();
      for (let tries=0;tries<5;tries++) {
        const now = await js(homeView,url,'');
        if (now.url.replace(/#(?:(?:home|index)(?:\/\d+)?|\/)?$/,'')===door.url.replace(/#(?:(?:home|index)(?:\/\d+)?|\/)?$/,'') &&
            (!door.heading || now.heading===door.heading ||
              (arrival.title!==door.title && now.title===door.title && !now.heading)) &&
            (arrival.title===door.title || now.title===door.title) &&
            (arrival.url!==door.url || arrival.heading!==now.heading || (await js(state))!==afterState)) return true;
        await wait(150);
      }
      return false;
    };
    await discover('door');
    await visit('door');
    let attempts = 0;
    while (queue.length && places.size < 9 && attempts < 13 && Date.now() < deadline) {
      const index = queue.findIndex((i) => i.address);
      const item = queue.splice(index < 0 ? 0 : index, 1)[0];
      if (!item.address && item.rank < 2 && (places.size >= 6 || attempts >= 8)) break;
      attempts++;
      const key = 'place-' + places.size;
      try {
        await load(item.from);
        // A compact menu may be the only way to reach the links on a phone.
        if (item.via !== null) {
          await js(routes, item.via);
          await wait(300);
          await stable();
        }
        const fromView = await js(homeView,url,'');
        const before = await js(state);
        const trigger = { prepare: item.index, address: item.address };
        let origin = await js(routes, trigger);
        // A cold load can still be unfolding a link we saw on the settled page.
        for (let tries = 0; !origin && tries < 6; tries++) {
          await wait(180);
          origin = await js(routes, trigger);
        }
        if (!origin) continue;
        await js(routes, origin.index);
        await wait(item.address ? 200 : 360);
        await stable();
        const after = await js(state);
        const destination = await c.evaluate('location.href');
        const changed = destination !== origin.url;
        if (!changed && item.rank < 3 && (seen.has(after) || before === after)) {
          if (item.address) faults.set('inactive ' + item.address, w + ' address did not open ' + item.address);
          films.delete(key);
          continue;
        }
        seen.add(after);
        const info = await discover(key, changed ? null : origin.index);
        const arrival = await js(homeView,url,door.heading||'');
        const inner = !arrival.popup && arrival.url.replace(/#$/, '') !== url && (changed || arrival.length>fromView.length || arrival.title!==fromView.title ||
          (arrival.heading && fromView.heading!==arrival.heading && item.rank>=2)) &&
          (arrival.url!==door.url || arrival.heading!==door.heading || item.from===door.url);
        await visit(key);
        const end = inner && arrival.long ? await js(homeView,url,door.heading||'') : null;
        const problems = inner ? homeIssues(arrival,end,reference) : [];
        if (inner) checked.add(arrival.url);
        if (inner && !arrival.errors.length && !reference) reference=arrival;

        if (changed) {
          known.add(destination);
          const where = destination.replace(new URL('.', url).href, '');
          // Let CDP receive the result before a cross-document Back
          // destroys this context. The landing is checked independently.
          await c.evaluate('void setTimeout(() => history.back(), 0)');
          await wait(250);
          await stable();
          const returned = await mismatch((page) =>
            page.url === origin.url &&
            Math.abs(page.top - origin.top) <= 5 &&
            (!origin.heading || origin.heading === page.heading),
          );
          if (returned) {
            faults.set(
              'back ' + destination,
              w +
                ' ' +
                where +
                ' Back lost the place (expected ' +
                origin.top +
                'px, got ' +
                returned.top +
                'px, ' +
                returned.heading +
                ')',
            );
          }
          // Check the two cold paths independently, even if the first one fails.
          const verify = async () => {
            await stable();
            return mismatch((cold) =>
              cold.url === info.url &&
              cold.heading === info.heading &&
              (cold.text === info.text || (cold.text !== origin.text && cold.title === info.title)) &&
              (cold.text || !info.text),
            );
          };
          await load(destination);
          const direct = await verify();
          await c.reload();
          const cold = (await verify()) || direct;
          if (cold)
            faults.set(
              'reload ' + destination,
              w +
                ' dead address on reload ' +
                where +
                ' \u2014 ' +
                (info.heading || info.title) +
                ' became ' +
                (cold.heading || cold.title || 'empty'),
            );
        }
        if (inner) {
          // Back from a sibling can differ from a cold visit. Replay the
          // actual incoming link before testing its return control.
          const replay = async () => {
            await load(item.from);
            if (item.via!==null) { await js(routes,item.via); await wait(300); }
            const target=await js(routes,trigger);
            if(!target) return false;
            await js(routes,target.index);
            await wait(360);
            await stable();
            return true;
          };
          if (arrival.inView) {
            if (changed && item.from!==door.url) await replay();
            await c.evaluate("(document.querySelector('[data-scroller]')||document.scrollingElement).scrollTo({top:0,behavior:'instant'})");
            await wait(100);
            if (!await checkLanding(arrival,after)) problems.push('pressing it did not reach home');
          }
          if (end?.inView) {
            if (changed) await load(destination);
            else if(arrival.inView) await replay();
            await c.evaluate("(document.querySelector('[data-scroller]')||document.scrollingElement).scrollTo({top:1e8,behavior:'instant'})");
            await wait(150);
            if (!await checkLanding(end,after)) problems.push('end control did not reach home');
          }
          const label = arrival.text || 'missing';
          const place = (arrival.heading || item.label || key).replace(/\s+/g,' ').slice(0,45);
          const homeKey = 'home '+place+' '+problems.join();
          if (problems.length && !faults.has(homeKey)) faults.set(homeKey,w+' '+key+' way home from '+place+' ("'+label+'"): '+problems.join(', '));
        }
      } catch (error) {
        if (!item.address) throw error;
        faults.set(
          'visit ' + item.address,
          w + ' cannot open ' + item.address + ' \u2014 ' + error.message.split('\n')[0],
        );
      }
    }
    // A repeated entry can share a sheet with its neighbours but still have
    // a broken return. Check extra local routes directly, never execute URLs
    // from the guide. Keep this separate from the photographic sample.
    if (audit.plan && w !== 1920 && url.startsWith('file:')) {
      const extra = [...audit.links].filter(address => !checked.has(address));
      for (const [i, address] of extra.entries()) {
        if (Date.now() > deadline) {
          audit.notes.add(w+'px: '+(extra.length-i)+' more addresses need a manual Home check');
          break;
        }
        const place = address.replace(new URL('.',url).href,'');
        try {
          await load(address);
          const arrival = await js(homeView,url,door.heading||'');
          if (arrival.popup || arrival.url.replace(/#$/, '')===door.url) continue;
          audit.samples.push(await js(designSample));
          const before = await js(state);
          const bottom = async () => {
            await c.evaluate("(document.querySelector('[data-scroller]')||document.scrollingElement).scrollTo({top:1e8,behavior:'instant'})");
            await wait(150);
            return js(homeView,url,door.heading||'');
          };
          const problems = [];
          if (arrival.inView && !await checkLanding(arrival,before)) problems.push('pressing it did not reach home');
          let end = null;
          if (arrival.long) {
            if (arrival.inView) await load(address);
            end = await bottom();
            if (end.inView && !await checkLanding(end,before)) problems.push('end control did not reach home');
          }
          problems.push(...homeIssues(arrival,end,reference));
          if (problems.length) faults.set('home '+address,w+' way home from '+place+': '+[...new Set(problems)].join(', '));
          else reference ||= arrival;
        } catch {
          audit.notes.add('Home check incomplete for '+place);
        }
      }
    }
    if(w!==1920 && url.startsWith('file:')){
      for(const entry of [...new Set([url,...known])].slice(0,9)){
        if(Date.now()>deadline && entry!==url)break;
        try {
          await load(entry);
          await c.send('Network.enable');
          await c.send('Network.setBlockedURLs',{urls:['http://*','https://*']});
          try {
            for(const issue of await js(responses))
              faults.set(w+' '+entry+issue,w+' '+(entry===url?'door':entry.replace(new URL('.',url).href,''))+' '+issue);
          } finally { await c.send('Network.disable'); }
        } catch (err) {
          if(!/context|navigat/i.test(err.message))throw err;
        }
      }
    }
    if (most >= 10 && longest <= 2 && !queue.some((i) => i.address))
      faults.set('short ' + w, w + ' ' + most + ' entries, all sampled pages fit in one window');
    return { places, films, interiors, solid, coverage, w };
  } finally {
    await c.close();
  }
}
export function handoff(count) {
  return count === 0
    ? 'Ready to hand over. End your message with: Still weak: \u2026'
    : 'Not ready: ' + count + ' faults above must be gone.';
}

// Keep the first location and example. Count distinct findings, not frames.
export function summaries(facts) {
  const groups = new Map();
  for (const line of facts) {
    const kind =
      line.match(
        /pale text|visible native slider|thin slider track|horizontal rule beside|light text|broken encoding|message grew|small spaced capitals|zero-padded number|raised button styling|arrow character|drawn arrow|dot pager|fraction pager|native select caret|icon beside|underline on|ring or disc around|box over dimmed page|rectangular keyboard focus|small text|cut-off text|text collision|horizontal overflow|page inside a margin|one flat picture behind the page|blank card half-way|bare frame|close-\S+|symbol \d+px off centre|missing visible keyboard exit|large stretches repeat|kit cards and no large drawing|text on flat ground|Back lost the place|dead address on reload|address did not open|cannot open|all sampled pages fit|console /,
      )?.[0] || line;
    if (!groups.has(kind)) groups.set(kind, { line, count: 0 });
    const group = groups.get(kind);
    group.count++;
  }
  return [...groups.values()].map(({ line, count }) =>
    count === 1 ? line : count + ' \u00d7 ' + line,
  );
}

export function reviewLine(base, changes = '', dir) {
  for (const n of [2, 1]) {
    const file = join(base, 'review-' + n + '.md');
    if (!existsSync(file)) continue;
    const report = readFileSync(file, 'utf8');
    if (report.startsWith('Verdict unclear'))
      return 'No separate verdict was found for this version. Report the comparison honestly.';
    const verdict = report.match(/^[*_#> \t]*(not yet|pin it)[!.*_ \t]*$/im)?.[1].toLowerCase();
    if (!verdict) return 'Report the last review in your own words. No verdict line found.';
    const action = changes.trim().replace(/^I /i, '').replace(/[.]+$/, '');
    const message = 'The last review said \u201c' + verdict + '\u201d';
    if (action) return message + ', and after that I ' + action + '.';
    // Without a builder's description, report only observable edits.
    const reviewed = statSync(file).mtimeMs;
    const edited =
      dir &&
      readdirSync(dir, { withFileTypes: true })
        .filter(
          (f) =>
            f.isFile() &&
            /\.(?:css|html|m?js|svg)$/i.test(f.name) &&
            statSync(join(dir, f.name)).mtimeMs > reviewed,
        )
        .map((f) => f.name);
    return (
      message +
      (edited?.length
        ? ', and subsequent edits touched ' + edited.join(', ')
        : ', with no later repairs reported') +
      '.'
    );
  }
}
export async function depthCheck(c,dir,quick=false) {
  const file=join(dir,'ideas.md')
  const reason=existsSync(file)&&readFileSync(file,'utf8').match(/^No solid:[ \t]*(\S[^\r\n]*)/mi)?.[1]
  const result=await probe(c,await solidEvidence(c),quick)
  if(result.ok)return {note:'Turn in depth observed by '+result.mode+'.',jpg:result.jpg}
  if(result.claimed)return {fault:'The claimed solid did not show a turn or opening in depth on drag or scroll.',jpg:result.jpg}
  if(!existsSync(file))return {note:'No verified solid on the first screen. No ideas.md or explicit claim.'}
  if(reason){
    const text='No solid: '+reason
    if(!/^(?:it )?(?:fits|suits|matches) (?:the |this )?(?:style|material)[.!]?$/i.test(reason.trim()))
      return {note:text}
    return {fault:text+' Style alone is not a reason.'}
  }
  if(result.css)return {fault:'CSS faces did not turn or open in depth on drag or scroll.'}
  return {fault:'No solid on the first screen. Model the subject or explain the obstacle in ideas.md with \u201cNo solid:\u201d.'}
}

export async function look(dir, changes = '', quick = false) {
  const url = pageURL(dir);
  dir = localPath(dir);
  if (!statSync(dir).isDirectory()) dir = dirname(dir);
  const faults = new Map(),
    out = join(workspace(dir), 'shots');
  if (!quick) rmSync(join(out, 'files.json'), { force: true });
  const hand=await browser();
  let depth;
  try {
    await hand.size(1440,900);
    await hand.navigate(url);
    depth=await depthCheck(hand,dir,true);
  } finally { await hand.close(); }
  if(depth.fault)faults.set('depth',depth.fault);

  const proof=join(workspace(dir),quick?'solid.jpg':'shots/solid.jpg');
  if(depth.jpg){
    mkdirSync(quick?workspace(dir):out,{recursive:true});
    writeFileSync(proof,Buffer.from(depth.jpg,'base64'));
  } else rmSync(proof,{force:true});
  if(quick){
    if(depth.note)console.log(depth.note);
    if(depth.jpg)console.log(proof);
    if(depth.fault)console.log(depth.fault);
    return [...faults.values()];
  }
  const audit = {samples:[],notes:new Set(),kinds:new Set(),links:new Set()};
  const design = join(dir,'DESIGN.md');
  if (existsSync(design)) {
    try { audit.plan=parseDesign(readFileSync(design,'utf8')); }
    catch { audit.notes.add('check DESIGN.md token syntax against the template'); }
  } else if (existsSync(join(dir,'ideas.md'))) audit.notes.add('missing DESIGN.md - write the tokens, components and Structure');
  const results = [];
  for (const [w, h] of [
    [1440, 900],
    [1920, 1080],
    [390, 844],
  ]) {
    results.push(await collect(url, w, h, faults, audit));
  }
  mkdirSync(out, { recursive: true });
  const c = await browser(),
    files = [];
  try {
    const save = async (name, rows, motion = false) => {
      const { data } = await c.evaluate('(' + compose + ')(' + JSON.stringify(rows) + ',' + motion + ')');

      const file = join(out, name + '.jpg');
      files.push(file);
      writeFileSync(file, Buffer.from(data, 'base64'));
    };
    const middles = [...new Set(results.flatMap((r) => [...r.interiors.keys()]))].map((page) =>
      results.map((r) => r.interiors.get(page) || null),
    );
    for (const key of new Set(results.flatMap((r) => [...r.places.keys()]))) {
      const cols = results.map((r) => r.places.get(key) || []);
      const rows = Array.from({ length: Math.max(...cols.map((col) => col.length)) }, (_, i) =>
        cols.map((col) => col[i]),
      );
      for (let i = 0; i < rows.length; i += 3) await save(key + '-views-' + (i / 3 + 1), rows.slice(i, i + 3));
    }
    for (let i = 0; i < middles.length; i += 3) await save('middle-' + (1 + i / 3), middles.slice(i, i + 3));
    for (const [key, images] of results[0].films) await save(key, [images.slice(0, 4), images.slice(4)], true);
  } finally {
    await c.close();
  }
  if(depth.jpg) files.push(proof);
  for (const name of readdirSync(out))
    if (name.endsWith('.jpg') && !files.includes(join(out, name))) rmSync(join(out, name));
  console.log(out + '\n' + files.map((f) => basename(f)).join(' '));
  writeFileSync(join(out, 'faults.json'), JSON.stringify([...faults.values()]), 'utf8');
  writeFileSync(join(out, 'files.json'), JSON.stringify(files), 'utf8');
  if(depth.note)console.log(depth.note);
  if (!depth.fault && depth.jpg)
    console.log('Note: Estimated first-screen 3D bounds \u00b7 '+results.map(({w,coverage:v})=>
      w+'px '+(v==null?'unknown (mark data-solid)':v>0 && v<.01?'<1%':Math.round(v*100)+'%')).join(' \u00b7 '));
  if (audit.plan) {
    try {
      for (const note of designNotes(audit.plan,audit.samples,url,audit.links,existsSync(join(dir,'parts.css')))) audit.notes.add(note);
    } catch { audit.notes.add('check DESIGN.md type roles and Structure addresses'); }
  }
  for (const note of audit.notes) console.log('Note: '+note);
  for (const issue of summaries(faults.values())) console.log(issue);
  const line = reviewLine(workspace(dir), changes, dir);
  if (line) console.log(line);
  console.log(handoff(faults.size));
  return [...faults.values()];
}
if (isMain(import.meta.url)) {
  try {
    const dir = process.argv[2];
    if (!dir) throw Error('Pass a site directory.');
    const faults = await look(dir, process.argv[3] === '--changed' ? process.argv[4] : '', process.argv[3] === '--solid');
    if (faults.length) process.exitCode = 1;
  } catch (error) {
    console.error('The look checks did not run to completion. ' + error.message.split(/\r?\n/)[0]);
    process.exitCode = 2;
  }
}
