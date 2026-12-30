const GF = 'https://fonts.googleapis.com/css2?family=';
const family = (c0, c1, c2, c3, c4) => ({ '--c0': c0, '--c1': c1, '--c2': c2, '--c3': c3, '--c4': c4 });
window.SITE = {
  id: "maru",
  title: "Maru Ramen",
  preset: {},
  colors: { slots: [['page', 'Table', '--bg'], ['paper', 'Card', '--surface'], ['ink', 'Text', '--ink'], ['c1', 'Chip 1', '--c0'], ['c2', 'Chip 2', '--c1'], ['c3', 'Chip 3', '--c2'], ['c4', 'Chip 4', '--c3'], ['c5', 'Chip 5', '--c4']], base: ['family'] },
  settings: {
    groups: [
      { label: 'Colour', items: [
        { id: 'family', label: 'Pastel family', type: 'swatches', default: 'sorbet',
          options: [
            { label: 'Sorbet', value: 'sorbet', swatch: '#ffd7b3', vars: family('#cbe6c5', '#ffd7b3', '#cddff6', '#fbeaa6', '#f8cdd2') },
            { label: 'Seaglass', value: 'seaglass', swatch: '#bfe3dc', vars: family('#bfe3dc', '#d6ecc4', '#c3d9ef', '#e9efc0', '#cfe7f1') },
            { label: 'Dusk', value: 'dusk', swatch: '#e2bda2', vars: family('#bccbb5', '#e2bda2', '#b9c6d8', '#e2d5a3', '#dab4ba') },
            { label: 'Chalk', value: 'chalk', swatch: '#d9d9d4', vars: family('#dcdcd7', '#cfcfc9', '#e4e4df', '#c6c6c0', '#d5d5cf') },
          ] },
        { id: 'accent', label: 'Feature colour', type: 'swatches', var: '--accent', contrast: '--on-accent', custom: true, default: '#3b7a55',
          options: [
            { label: 'Fern', value: '#3b7a55' }, { label: 'Persimmon', value: '#cf5a26' }, { label: 'Cornflower', value: '#3f6fc4' },
            { label: 'Rosewood', value: '#b0465a' }, { label: 'Slate', value: '#34413b' },
          ] },
      ] },
      { label: 'Card', items: [
        { id: 'fan', label: 'Fan the deck', type: 'toggle', var: '--fan', default: true },
        { id: 'radius', label: 'Corner radius', type: 'range', var: '--radius-lg', unit: 'px', min: 0, max: 24, step: 2, default: 14 },
      ] },
      { label: 'Type', items: [
        { id: 'font', label: 'Text face', type: 'select', default: 'rubik',
          options: [
            { label: 'Rubik', value: 'rubik', vars: { '--font-body': '"Rubik", sans-serif' } },
            { label: 'Nunito Sans', value: 'nunito', font: GF + 'Nunito+Sans:wght@400;500;600&display=swap', vars: { '--font-body': '"Nunito Sans", sans-serif' } },
            { label: 'Hedvig Sans', value: 'hedvig', font: GF + 'Hedvig+Letters+Sans&display=swap', vars: { '--font-body': '"Hedvig Letters Sans", sans-serif' } },
          ] },
        { id: 'text', label: 'Text size', type: 'range', var: '--text', unit: 'px', min: 15, max: 20, step: 1, default: 17 },
      ] },
    ],
  },
};
window.SITE.tools = [];
window.SITE.keys = {settings:null};
window.SITE.settings.groups.forEach(g => { g.items = g.items.filter(i => !["fan"].includes(i.id)); });

/* kit:start (shared engine, identical in every template; edit assets/kit/kit.js and run scripts/sync_kit.mjs) */
;(function () {
  'use strict';
  const cfg = window.SITE || (window.SITE = {});
  const doc = document, root = doc.documentElement;
  const $ = (s, c) => (c || doc).querySelector(s);
  const $$ = (s, c) => Array.from((c || doc).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const slug = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const embedded = window.self !== window.top;
  const params = new URLSearchParams(location.search);
  const L = Object.assign({
    settings: 'Settings', close: 'Close', reset: 'Reset', shuffle: 'Shuffle', copy: 'Copy config', palettes: 'Palettes', original: 'Original', more: 'Show labels', copied: 'Config copied to clipboard',
    custom: 'Custom colour', search: 'Search', searchHint: 'Search pages, headings and text', empty: 'Nothing matches',
    keys: 'Arrow keys to move, Enter to open, Esc to close', toc: 'On this page', prev: 'Previous', next: 'Next',
    copyCode: 'Copy', copiedCode: 'Copied', linkCopied: 'Link copied', anchor: 'Link to this section',
    page: 'Page', section: 'Section', text: 'Text',
  }, cfg.labels);
  const hooks = {};
  const emit = (name, detail) => (hooks[name] || []).forEach(fn => { try { fn(detail, api); } catch (e) { console.error(e); } });

  /* ---- number formats: 'decimal' | 'pad2' | 'roman' | 'roman-lower' | 'alpha' | 'alpha-lower' | fn ---- */
  const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  function num(n, style) {
    if (typeof style === 'function') return style(n);
    if (style === 'pad2') return String(n).padStart(2, '0');
    if (style === 'alpha') return String.fromCharCode(64 + n);
    if (style === 'alpha-lower') return String.fromCharCode(96 + n);
    if (style === 'roman' || style === 'roman-lower') {
      let r = '', x = n;
      for (const [v, s] of ROMAN) while (x >= v) { r += s; x -= v; }
      return style === 'roman' ? r : r.toLowerCase();
    }
    return String(n);
  }

  /* ---- icons: <span data-icon="gear"></span>; extend or replace with SITE.icons ---- */
  const ICONS = Object.assign({
    play: '<path fill="currentColor" stroke="none" d="M6 4l12 8-12 8z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>',
    phone: '<path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4q0 2-3 2C10 20 4 14 3 6Q3 3 5 3Z"/>',
    gear: '<circle cx="12" cy="12" r="9" stroke-width="3" stroke-dasharray="3.53 3.53" stroke-linecap="butt"/><circle cx="12" cy="12" r="6.9"/><circle cx="12" cy="12" r="2.4"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.4-4.4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M3 3 21 21M21 3 3 21"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1.2-1.2"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    'chevron-right': '<path d="m8.5 5 7 7-7 7"/>', 'chevron-left': '<path d="m15.5 5-7 7 7 7"/>',
    'chevron-down': '<path d="m5 8.5 7 7 7-7"/>', 'chevron-up': '<path d="m5 15.5 7-7 7 7"/>',
    'arrow-down': '<path d="M12 4v16m-6-6 6 6 6-6"/>',
    'arrow-right': '<path d="M4 12h16m-6-6 6 6-6 6"/>', 'arrow-left': '<path d="M20 12H4m6-6-6 6 6 6"/>', 'arrow-up': '<path d="M12 20V4m-6 6 6-6 6 6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
    moon: '<path d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/>',
    tip: '<path d="M9.5 18h5M10.5 21h3M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.4 1.1 2.2h5c0-.8.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z"/>',
    warn: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4.5M12 17.2v.01"/>',
    danger: '<path d="M8.2 3h7.6L21 8.2v7.6L15.8 21H8.2L3 15.8V8.2L8.2 3Z"/><path d="M12 8v5M12 16.2v.01"/>',
    file: '<path d="M14 3H7a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V7l-4-4Z"/><path d="M14 3v4h4"/>',
    folder: '<path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7Z"/>',
    book: '<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2V4Z"/><path d="M5 18a2 2 0 0 1 2-2h12"/>',
    star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    print: '<path d="M7 8V3h10v5M7 17H4V9a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v8h-3"/><path d="M7 14h10v7H7z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="2.6"/>',
    terminal: '<path d="m5 8 4 4-4 4M12 17h7"/>',
    code: '<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    share: '<path d="M12 15V3m-4 4 4-4 4 4M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.6 0 2-1 1.6-2.2-.5-1.4.3-2.8 2-2.8H18a3 3 0 0 0 3-3.2C20.6 7 16.7 3 12 3Z"/><path d="M7.5 11.500v.01M10 7.500v.01M14.5 7.500v.01M17 11v.01" stroke-width="2.4"/>',
    sound: '<path d="M4 9.500h3.500L12 5.500v13l-4.5-4H4Z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.500a2.5 2.5 0 1 1 3.5 2.300c-.7.3-1 .8-1 1.700M12 16.700v.01"/>',
    chart: '<path d="M5 20v-7M12 20V4M19 20v-11"/>',
    undo: '<path d="M8 5 4 9l4 4"/><path d="M4 9h10a5.5 5.5 0 0 1 0 11h-4"/>',
    shuffle: '<path d="M4 7h3c5 0 5 10 10 10h3M4 17h3c1.7 0 2.8-1.2 3.7-2.700M13.3 9.700C14.2 8.2 15.3 7 17 7h3M17.5 4.5 20 7l-2.5 2.500M17.5 14.5 20 17l-2.5 2.5"/>',
    hash: '<path d="M9 4 7 20M17 4l-2 16M4 9h17M3 15h17"/>',
  }, cfg.icons);
  const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const paintIcons = c => $$('[data-icon]', c).forEach(el => { if (!el.firstChild) el.innerHTML = icon(el.dataset.icon); });

  /* =====================================================================
     SETTINGS — schema in SITE.settings.groups[].items[]; applied before first paint
     ===================================================================== */
  const groups = (cfg.settings && cfg.settings.groups) || [];
  /* COLOUR — every style exposes its colours as slots. A slot left empty keeps the style's own colour.
     SITE.colors: { slots: [[id, label, 'css vars']], accent: 'setting id', base: ['settings that bring their own colours'],
                    derive: { '--var': 'css value' } | false, use: palette => ({ settingId: value }) } */
  const COLORS = cfg.colors === false || !groups.length ? null : Object.assign({ accent: 'accent', base: [], derive: {}, slots: [['page', 'Page', '--bg'], ['paper', 'Panels', '--surface'], ['ink', 'Text', '--ink']] }, cfg.colors);
  const PALETTES = [
    { name: 'Porcelain', page: '#e9edf3', paper: '#ffffff', ink: '#1b2432', accent: '#2f5fd0', set: ['#cfe0fb', '#fbdcc4', '#cdebd8', '#f7e6a8', '#ecd3ea'] },
    { name: 'Clay', page: '#eadccd', paper: '#fcf7f0', ink: '#35241a', accent: '#b04a22', set: ['#f0c3a3', '#e6d3a8', '#cfd8b8', '#e8b7a8', '#d9c3b4'] },
    { name: 'Fern', page: '#dbe7d8', paper: '#f9fcf5', ink: '#1d2e24', accent: '#2a7548', set: ['#bfe0bd', '#e3eab0', '#b9dcd2', '#f1dfae', '#d3dcc6'] },
    { name: 'Plum', page: '#e9ddec', paper: '#fdf9fe', ink: '#2e1d38', accent: '#7c3a9a', set: ['#dcc3ea', '#f3c6d8', '#c8cdf3', '#f3dcc0', '#cfe3e0'] },
    { name: 'Citrus', page: '#fbe9ad', paper: '#fffdf3', ink: '#2c2610', accent: '#c04d05', set: ['#ffd977', '#ffc09a', '#d8e89a', '#fff0a8', '#f7b9a6'] },
    { name: 'Rose', page: '#f8d9de', paper: '#fffafa', ink: '#3d1b25', accent: '#bd2c52', set: ['#ffc4cf', '#ffd9bf', '#e6cdf0', '#fbe7b5', '#cfe5dc'] },
    { name: 'Harbour', page: '#0c1922', paper: '#142733', ink: '#e3eef3', accent: '#54c8cd', set: ['#1f4a57', '#5a4632', '#254f45', '#54502c', '#4b3656'] },
    { name: 'Ember', page: '#141214', paper: '#211e20', ink: '#f2ece9', accent: '#ff9a4a', set: ['#5b3a26', '#5a2f35', '#4d4a2a', '#364a44', '#443757'] },
    { name: 'Orchid', page: '#190f20', paper: '#281a32', ink: '#f5eaf7', accent: '#ff86c0', set: ['#552f5e', '#5e2f48', '#33406b', '#5b4a30', '#2b5554'] },
  ];
  const home = COLORS && (groups.find(g => (g.items || []).some(i => i.id === COLORS.accent)) || groups[0]);
  if (home) home.items = home.items.concat(COLORS.slots.map(([id, label, vars]) => ({ id: 'c-' + id, label, type: 'color', vars: vars.split(/[\s,]+/), default: '' })));
  const items = groups.flatMap(g => g.items || []);
  const preset = cfg.preset || {};
  const KEY = 'kit:' + (cfg.id || 'site') + ':';
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(KEY + k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const optionOf = (item, v) => (item.options || []).find(o => String(o.value) === String(v));
  const coerce = (item, v) => item.type === 'toggle' ? (v === true || v === 'true' || v === 'on') : item.type === 'range' ? Number(v) : v;
  const valid = (item, v) => item.type === 'color' ? v === '' || /^#[0-9a-f]{6}$/i.test(v) : item.type === 'toggle' || item.type === 'range' ? true : !item.options || !!optionOf(item, v) || !!item.custom;
  const base = item => coerce(item, item.id in preset ? preset[item.id] : item.default);
  const values = {};
  const saved = store.get('settings') || {};
  const forced = {}; /* ?set=accent:%23d3271f,mode:dark previews without saving */
  (params.get('set') || '').split(',').filter(Boolean).forEach(p => { const i = p.indexOf(':'); forced[p.slice(0, i)] = p.slice(i + 1); });
  items.forEach(item => {
    const v = item.id in forced ? forced[item.id] : item.id in saved ? saved[item.id] : undefined;
    values[item.id] = v !== undefined && valid(item, v) ? coerce(item, v) : base(item);
  });

  let probe;
  function luminance(color) {
    probe = probe || Object.assign(doc.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
    probe.fillStyle = '#000'; probe.fillStyle = color; probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = Array.from(probe.getImageData(0, 0, 1, 1).data).slice(0, 3).map(x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const ratio = (a, b) => { const x = luminance(a), y = luminance(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  /* the first candidate wins whenever it reaches AA, otherwise the more legible one */
  function readable(color, pair) {
    const [a, b] = pair || ['#ffffff', '#111111'];
    const ra = ratio(color, a);
    return ra >= 4.5 || ra >= ratio(color, b) ? a : b;
  }
  const hex = rgb => '#' + rgb.map(x => Math.round(x).toString(16).padStart(2, '0')).join('');
  /* any CSS colour, var() included, as [r, g, b] */
  function read(color) {
    const el = doc.createElement('i');
    el.style.color = color; doc.head.append(el);
    const c = getComputedStyle(el).color; el.remove();
    luminance(c);
    return Array.from(probe.getImageData(0, 0, 1, 1).data).slice(0, 3);
  }
  const mix = (a, b, t) => { const x = read(a), y = read(b); return hex(x.map((n, i) => n + (y[i] - n) * t)); };
  function loadFont(href) {
    if (!href || $(`link[href="${href}"]`, doc.head)) return;
    doc.head.appendChild(Object.assign(doc.createElement('link'), { rel: 'stylesheet', href }));
  }
  const dark = window.matchMedia('(prefers-color-scheme: dark)');
  function scheme(v) {
    const t = v === 'auto' ? (dark.matches ? 'dark' : 'light') : v;
    root.setAttribute('data-theme', t);
    root.style.colorScheme = t;
  }
  function apply(item) {
    const v = values[item.id];
    if (item.type === 'color') return;
    if (item.type === 'toggle') {
      if (item.attr) root.setAttribute(item.attr, v ? 'on' : 'off');
      if (item.var) root.style.setProperty(item.var, v ? (item.on != null ? item.on : '1') : (item.off != null ? item.off : '0'));
    } else {
      if (item.attr) root.setAttribute(item.attr, v);
      if (item.var) root.style.setProperty(item.var, v + (item.unit || ''));
    }
    (item.options || []).forEach(o => o.vars && Object.keys(o.vars).forEach(k => root.style.removeProperty(k)));
    const opt = optionOf(item, v);
    if (opt && opt.vars) Object.keys(opt.vars).forEach(k => root.style.setProperty(k, opt.vars[k]));
    if (opt && opt.font) loadFont(opt.font);
    if (item.contrast) root.style.setProperty(item.contrast, readable(v, item.contrastWith));
    if (item.scheme) scheme(v);
    if (item.apply) item.apply(v, root);
  }
  let painted = [];
  const isDark = c => luminance(c) < 0.2;
  function paint() {
    painted.forEach(n => root.style.removeProperty(n));
    painted = [];
    items.forEach(apply);
    if (!COLORS) return;
    const put = (n, v) => { painted.push(n); root.style.setProperty(n, v); };
    const slotVar = id => { const s = COLORS.slots.find(x => x[0] === id); return s && s[2].split(/[\s,]+/)[0]; };
    const now = id => slotVar(id) && hex(read(`var(${slotVar(id)})`));
    const want = {};
    COLORS.slots.forEach(([id]) => { want[id] = values['c-' + id]; });
    const before = now('paper') || '#ffffff';
    /* one change should be enough: a dark page brings dark panels, dark panels bring light text */
    if (want.page && !want.paper && !COLORS.desk && slotVar('paper') && isDark(want.page) !== isDark(before)) want.paper = mix(want.page, '#ffffff', isDark(want.page) ? 0.08 : 0.72);
    if (want.paper && !want.ink && slotVar('ink') && ratio(now('ink'), want.paper) < 4.5) want.ink = readable(want.paper, ['#171a1f', '#f3f4f2']);
    COLORS.slots.forEach(([id, , vars]) => { if (want[id]) vars.split(/[\s,]+/).forEach(n => put(n, want[id])); });
    if (COLORS.derive !== false && Object.values(want).some(Boolean)) {
      const d = Object.assign(!want.paper && !want.ink ? {} : { '--surface-2': 'color-mix(in oklab, var(--ink) 8%, var(--surface))', '--muted': 'color-mix(in oklab, var(--ink) 74%, var(--surface))', '--line': 'color-mix(in oklab, var(--ink) 24%, var(--surface))' }, COLORS.derive);
      Object.keys(d).forEach(n => put(n, d[n]));
    }
    if (want.paper) {
      const dark = isDark(want.paper);
      put('color-scheme', dark ? 'dark' : 'light');
      if (dark !== isDark(before)) [['--info', '#8fb9ff', '#1f5fb0'], ['--success', '#7fdaa0', '#1f7345'], ['--warn', '#f0bf62', '#8a5a00'], ['--danger', '#ff9a8f', '#b3322a']].forEach(t => put(t[0], t[dark ? 1 : 2]));
    }
    root.toggleAttribute('data-dark', isDark(now('paper') || '#ffffff'));
    /* --accent-ink is the accent when it is used as text: nudged towards the ink until it is readable */
    const paper = now('paper') || '#ffffff', ink = now('ink') || (isDark(paper) ? '#ffffff' : '#111111');
    let shown = hex(read('var(--accent)'));
    for (let t = 0.1; t <= 1 && ratio(shown, paper) < 4.6; t += 0.1) shown = mix('var(--accent)', ink, t);
    put('--accent-ink', shown);
  }
  const scheming = () => items.find(i => i.scheme);
  const brings = item => COLORS && (item.scheme || COLORS.base.includes(item.id));
  function usePalette(p) {
    const next = {}, scheme = scheming();
    if (p) {
      COLORS.slots.forEach(([id]) => { const n = /^c(\d)$/.exec(id); const v = n ? p.set[n[1] - 1] : p[id]; if (v) next['c-' + id] = v; });
      next[COLORS.accent] = p.accent;
      if (scheme) next[scheme.id] = isDark(p.paper) ? 'dark' : 'light';
      if (COLORS.use) Object.assign(next, COLORS.use(p, isDark(p.paper)));
    }
    items.forEach(i => {
      if (i.id in next) values[i.id] = coerce(i, next[i.id]);
      else if (i.type === 'color' || (!p && (i.id === COLORS.accent || brings(i)))) values[i.id] = coerce(i, i.default); // Original is the style's own colours; Reset is the site's preset
    });
    paint(); persist(); items.forEach(syncControl);
    emit('setting', { id: 'palette' });
  }
  /* a new set of related colours each time */
  function shuffle() {
    const h = Math.random() * 360, dark = Math.random() < 0.3, spin = [150, 180, 210, 30, -30][Math.floor(Math.random() * 5)];
    const c = (l, k, a) => hex(read(`oklch(${l} ${k} ${(h + (a || 0)) % 360})`));
    usePalette(dark
      ? { page: c(0.19, 0.03), paper: c(0.26, 0.035), ink: c(0.94, 0.015), accent: c(0.8, 0.13, spin), set: [0, 60, 130, 200, 290].map(a => c(0.42, 0.07, a)) }
      : { page: c(0.92, 0.035), paper: c(0.985, 0.008), ink: c(0.27, 0.045), accent: c(0.5, 0.15, spin), set: [0, 60, 130, 200, 290].map(a => c(0.89, 0.07, a)) });
  }
  function persist() {
    const diff = {};
    items.forEach(i => { if (values[i.id] !== base(i)) diff[i.id] = values[i.id]; });
    store.set('settings', diff);
  }
  function set(id, v) {
    const item = items.find(i => i.id === id);
    if (!item) return;
    values[id] = coerce(item, v);
    if (brings(item)) items.forEach(i => { if (i.type === 'color') values[i.id] = ''; });
    const ground = item.type === 'color' && v && (id === 'c-paper' || (id === 'c-page' && !COLORS.desk));
    if (ground && scheming()) values[scheming().id] = isDark(v) ? 'dark' : 'light';
    if (COLORS && COLORS.follow) Object.assign(values, COLORS.follow(id, values, isDark));
    paint(); persist();
    if (COLORS && (item.type === 'color' || item.type === 'swatches' || brings(item))) items.forEach(syncControl); else syncControl(item);
    emit('setting', { id, value: values[id] });
  }
  function reset() {
    items.forEach(i => { values[i.id] = base(i); });
    paint(); items.forEach(syncControl); persist();
    emit('setting', { id: null });
  }
  dark.addEventListener('change', () => items.forEach(i => { if (i.scheme && values[i.id] === 'auto') { paint(); items.forEach(syncControl); } }));
  paint();
  root.classList.add('js');
  if (embedded) root.setAttribute('data-embedded', '');

  /* ---- settings panel ---- */
  let panel, opener, anchor;
  const display = (item, v) => item.format ? item.format(v) : v + (item.unit || '');
  function control(item) {
    const id = 'set-' + item.id;
    const hint = item.hint ? `<span class="setting__hint">${esc(item.hint)}</span>` : '';
    const span = `<span class="setting__label" id="${id}-l">${esc(item.label)}${hint}</span>`;
    const label = `<label class="setting__label" for="${id}">${esc(item.label)}${hint}</label>`;
    if (item.type === 'swatches') {
      return span + `<div class="swatches" role="radiogroup" aria-labelledby="${id}-l">` + item.options.map(o =>
        `<label class="swatch" style="--swatch:${esc(o.swatch || o.value)}" title="${esc(o.label)}"><input type="radio" name="${id}" value="${esc(o.value)}"><span class="swatch__chip"></span><span class="sr-only">${esc(o.label)}</span></label>`).join('') +
        (item.custom ? `<label class="swatch swatch--custom" title="${esc(L.custom)}"><input type="color" name="${id}-custom"><span class="swatch__chip"></span><span class="sr-only">${esc(L.custom)}</span></label>` : '') + '</div>';
    }
    if (item.type === 'segmented') {
      return span + `<div class="segmented" role="radiogroup" aria-labelledby="${id}-l">` + item.options.map(o =>
        `<label class="segmented__option"><input type="radio" name="${id}" value="${esc(o.value)}"><span>${esc(o.label)}</span></label>`).join('') + '</div>';
    }
    if (item.type === 'select') return label + `<select class="select" id="${id}">` + item.options.map(o => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join('') + '</select>';
    if (item.type === 'range') return label + `<output class="setting__value" for="${id}"></output><input class="range" type="range" id="${id}" min="${item.min}" max="${item.max}" step="${item.step || 1}">`;
    if (item.type === 'color') return `<label class="well"><input type="color" id="${id}"><span class="well__chip"></span><span class="well__label">${esc(item.label)}</span></label>`;
    if (item.type === 'toggle') return label + `<input class="switch" type="checkbox" role="switch" id="${id}">`;
    return '';
  }
  function syncControl(item) {
    if (!panel) return;
    const el = $(`[data-setting="${item.id}"]`, panel), v = values[item.id];
    if (!el) return;
    if (item.type === 'swatches' || item.type === 'segmented') {
      $$('input[type=radio]', el).forEach(r => { r.checked = String(r.value) === String(v); });
      const custom = $('.swatch--custom', el);
      if (custom) {
        const isCustom = !optionOf(item, v);
        custom.classList.toggle('is-active', isCustom);
        if (/^#[0-9a-f]{6}$/i.test(v)) $('input', custom).value = v;
        custom.style.setProperty('--swatch', isCustom ? v : 'transparent');
      }
    } else if (item.type === 'color') {
      const c = v || hex(read(`var(${item.vars[0]})`));
      $('input', el).value = c;
      $('.well', el).style.setProperty('--swatch', c);
      el.toggleAttribute('data-changed', !!v);
    } else if (item.type === 'select') $('select', el).value = v;
    else if (item.type === 'toggle') $('input', el).checked = !!v;
    else if (item.type === 'range') {
      const r = $('input', el);
      r.value = v;
      r.style.setProperty('--fill', ((v - item.min) / (item.max - item.min) * 100).toFixed(1) + '%');
      $('output', el).textContent = display(item, v);
    }
  }
  function buildSettings() {
    if (!items.length) return;
    const host = $('[data-settings-panel]');
    panel = doc.createElement('section');
    panel.className = 'settings';
    panel.hidden = true;
    panel.tabIndex = -1;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', L.settings);
    const row = i => `<div class="setting" data-setting="${i.id}" data-type="${i.type}">${control(i)}</div>`;
    const look = (p, n) => `<button class="look" type="button" data-look="${n}" title="${esc(p.name)}" aria-label="${esc(p.name)}" style="--a:${p.page};--b:${p.paper};--c:${p.ink};--d:${p.accent}"><span></span></button>`;
    const pane = (g, n) => {
      const wells = (g.items || []).filter(i => i.type === 'color'), rest = (g.items || []).filter(i => i.type !== 'color');
      return `<div class="settings__pane" role="tabpanel" id="set-pane-${n}" aria-labelledby="set-tab-${n}">` +
        (g === home ? `<div class="setting" data-type="looks"><span class="setting__label">${esc(L.palettes)}</span><div class="looks"><button class="look look--own" type="button" data-look="-1" title="${esc(L.original)}" aria-label="${esc(L.original)}"><span></span></button>${PALETTES.map(look).join('')}</div></div>` : '') +
        rest.map(row).join('') + (wells.length ? `<div class="wells">${wells.map(row).join('')}</div>` : '') + '</div>';
    };
    panel.innerHTML =
      `<header class="settings__head"><h2 class="settings__title">${esc(L.settings)}</h2>` +
      `<button class="settings__close" type="button" data-action="settings" aria-label="${esc(L.close)}">${icon('close')}</button></header>` +
      (groups.length > 1 ? `<div class="settings__tabs" role="tablist">${groups.map((g, n) => `<button class="settings__tab" type="button" role="tab" id="set-tab-${n}" aria-controls="set-pane-${n}">${esc(g.label || L.settings)}</button>`).join('')}</div>` : '') +
      `<div class="settings__body">${groups.map(pane).join('')}</div>` +
      `<footer class="settings__foot"><button class="settings__act" type="button" data-action="reset-settings">${esc(L.reset)}</button>` +
      (COLORS ? `<button class="settings__act" type="button" data-action="shuffle">${icon('shuffle')}${esc(L.shuffle)}</button>` : '') +
      `<button class="settings__act" type="button" data-action="copy-settings">${icon('copy')}${esc(L.copy)}</button></footer>`;
    const tabs = $$('.settings__tab', panel), panes = $$('.settings__pane', panel);
    const open = (n, focus) => {
      tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === n)); t.tabIndex = k === n ? 0 : -1; });
      panes.forEach((p, k) => p.toggleAttribute('data-off', k !== n));
      $('.settings__body', panel).scrollTop = 0;
      place();
      if (focus) tabs[n].focus();
    };
    open(Math.max(0, groups.indexOf(home)));
    tabs.forEach((t, n) => {
      t.addEventListener('click', () => open(n));
      t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); open((n + d + tabs.length) % tabs.length, true); } });
    });
    panel.addEventListener('click', e => { const b = e.target.closest('[data-look]'); if (b) usePalette(PALETTES[b.dataset.look] || null); });
    (host || doc.body).appendChild(panel);
    items.forEach(syncControl);
    const change = e => {
      const wrap = e.target.closest('[data-setting]');
      if (!wrap) return;
      const t = e.target;
      set(wrap.dataset.setting, t.type === 'checkbox' ? t.checked : t.value);
    };
    panel.addEventListener('input', change);
    panel.addEventListener('change', change);
  }
  /* the panel opens beside the button that called it, on whichever side has room; on phones it is a sheet at the bottom */
  function place() {
    if (!panel || panel.hidden || $('[data-settings-panel]')) return;
    const vw = root.clientWidth, vh = window.innerHeight, gap = 10, s = panel.style;
    ['--sx', '--sy', '--sh', '--ox', '--oy'].forEach(n => s.removeProperty(n));
    if (vw <= 640) return;
    const seen = el => { const r = el.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw; };
    const by = anchor && seen(anchor) ? anchor : $$('[data-action="settings"]').find(b => !panel.contains(b) && seen(b));
    const r = by ? by.getBoundingClientRect() : { left: vw - 40, right: vw - gap, top: 0, bottom: 0, width: 30, height: 0 };
    const down = vh - r.bottom >= r.top, room = (down ? vh - r.bottom : r.top) - gap * 2;
    s.setProperty('--sh', Math.max(260, room) + 'px');
    const w = panel.offsetWidth, h = panel.offsetHeight;
    const x = Math.min(vw - w - gap, Math.max(gap, r.left + r.width / 2 > vw / 2 ? r.right - w : r.left));
    const y = Math.min(vh - h - gap, Math.max(gap, down ? r.bottom + gap : r.top - gap - h));
    s.setProperty('--sx', x + 'px'); s.setProperty('--sy', y + 'px');
    s.setProperty('--ox', r.left + r.width / 2 - x + 'px'); s.setProperty('--oy', down ? '0px' : h + 'px');
  }
  window.addEventListener('resize', place);
  function toggleSettings(force, from) {
    if (!panel) return false;
    const open = force == null ? panel.hidden : force;
    if (open === !panel.hidden) return false;
    if (open) { opener = from || doc.activeElement; anchor = from; }
    panel.hidden = !open;
    if (open) place();
    root.toggleAttribute('data-settings-open', open);
    $$('[data-action="settings"]').forEach(b => b.setAttribute('aria-expanded', String(open)));
    if (open) panel.focus({ preventScroll: true });
    else if (opener && opener.focus && panel.contains(doc.activeElement)) opener.focus({ preventScroll: true });
    emit('settings', { open });
    return true;
  }

  /* =====================================================================
     TOOLS — SITE.tools fills [data-tools] with any number of buttons, drawn the way the style draws its own.
     Each entry is 'search', 'settings', 'print', 'link', 'top', or { id, icon, label, action | href | run(kit, el, on), pressed, badge, menu: [entries] }
     ===================================================================== */
  const BUILTIN = {
    search: { icon: 'search', action: 'search' }, settings: { icon: 'gear', action: 'settings' }, print: { icon: 'print', label: 'Print', action: 'print' },
    link: { icon: 'link', label: 'Copy link', action: 'copy' }, top: { icon: 'arrow-up', label: 'Back to top', action: 'top' },
  };
  let toolHost, menuCount = 0;
  function makeTool(t, cls) {
    if (typeof t === 'string') t = Object.assign({ id: t, label: L[t] || t }, BUILTIN[t]);
    const el = doc.createElement(t.href ? 'a' : 'button');
    el.className = cls;
    el.dataset.tool = t.id || slug(t.label || t.icon || 'tool');
    if (t.href) el.href = t.href; else el.type = 'button';
    if (t.action) el.dataset.action = t.action;
    el.title = t.label || ''; el.setAttribute('aria-label', t.label || '');
    el.innerHTML = cfg.toolHtml ? cfg.toolHtml(t, icon, esc) : icon(t.icon) + `<span class="tool__label">${esc(t.label)}</span>`;
    if (t.badge != null) el.insertAdjacentHTML('beforeend', `<b class="tool__badge">${esc(t.badge)}</b>`);
    if (t.pressed != null) el.setAttribute('aria-pressed', String(!!t.pressed));
    if (t.run || t.pressed != null) el.addEventListener('click', () => {
      let on;
      if (t.pressed != null) { on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', String(on)); }
      if (t.run) t.run(api, el, on);
    });
    if (!t.menu) return el;
    const wrap = doc.createElement('span'), list = doc.createElement('span');
    wrap.className = 'tool__wrap'; wrap.setAttribute('data-popover', '');
    list.className = 'tool__menu'; list.id = 'tool-' + el.dataset.tool + '-' + ++menuCount; list.hidden = true;
    list.append(...t.menu.map(m => { const c = Object.assign({}, m); const b = makeTool(c, 'tool__item'); b.innerHTML = (c.icon ? icon(c.icon) : '') + `<span>${esc(c.label)}</span>`; return b; }));
    list.addEventListener('click', () => closePopovers());
    el.dataset.toggle = list.id; el.setAttribute('aria-expanded', 'false');
    wrap.append(el, list);
    return wrap;
  }
  /* kit.tool({ ... }) adds or replaces a button at any time; kit.tool('id') returns its element */
  function tool(t) {
    if (typeof t !== 'string') {
      const hosts = $$('[data-tools]');
      return hosts.map(host => addTool(t, host))[0] || null;
    }
    return addTool(t, toolHost);
  }
  function addTool(t, toolHost) {
    if (!toolHost) return null;
    const find = id => $(`[data-tool="${id}"]`, toolHost);
    if (typeof t === 'string' && !BUILTIN[t]) return find(t);
    const el = makeTool(t, toolHost.dataset.tools || 'btn btn--icon'), old = find((el.dataset.tool || (el.firstChild.dataset || {}).tool));
    if (old) (old.closest('.tool__wrap') || old).replaceWith(el);
    else toolHost.insertBefore(el, $('[data-action="settings"]', toolHost));
    return el;
  }
  function buildTools() {
    toolHost = $('[data-tools]');
    $$('[data-tools]').forEach(toolHost => {
      $$('[data-expand]', toolHost).forEach(b => b.addEventListener('click', () => { const on = toolHost.toggleAttribute('data-open'); b.setAttribute('aria-expanded', String(on)); }));
      if (!cfg.tools) return;
      const own = {};
      ['search', 'settings'].forEach(n => { const b = $(`[data-action="${n}"]`, toolHost); if (b) { own[n] = b; b.dataset.tool = n; if (!$('.tool__label', b) && !cfg.toolHtml) b.insertAdjacentHTML('beforeend', `<span class="tool__label">${esc(b.getAttribute('aria-label') || L[n])}</span>`); b.remove(); } });
      cfg.tools.forEach(t => toolHost.append(own[t] || makeTool(t, toolHost.dataset.tools || 'btn btn--icon')));
    });
  }

  /* =====================================================================
     DOCUMENT — pages, headings, nav, toc, pager, slots
     ===================================================================== */
  let pages = [], current = null, scroller = null, activeHeading, slots = {};
  const H = cfg.headings || {};
  const offset = () => cfg.offset != null ? cfg.offset : 120;
  const scrollY = () => scroller ? scroller.scrollTop : window.scrollY;
  const viewH = () => scroller ? scroller.clientHeight : window.innerHeight;
  const scrollMax = () => (scroller ? scroller.scrollHeight : root.scrollHeight) - viewH();
  const topOf = el => el.getBoundingClientRect().top - (scroller ? scroller.getBoundingClientRect().top : 0);
  function slot(name, value) {
    const els = slots[name];
    if (els) els.forEach(el => { if (el.textContent !== String(value)) el.textContent = value; });
  }

  function readPages() {
    const seen = new Set($$('[id]').map(e => e.id));
    const order = [];
    pages = $$('[data-pages] > .page, .page[data-title]').filter((el, i, a) => a.indexOf(el) === i).map((el, index) => {
      /* the page's top heading is its first h1 or h2; the outline is the two levels below it */
      const head = $('h1, h2', el), top = head ? Number(head.tagName[1]) : 1, lv = H.levels || [top + 1, top + 2];
      const title = el.dataset.title || (head ? head.textContent.trim() : el.id);
      const group = el.dataset.group || '';
      if (!order.includes(group)) order.push(group);
      const pg = { el, id: el.id, index, title, group, groupIndex: order.indexOf(group), badge: el.dataset.badge || '', emoji: el.dataset.emoji || (cfg.nav || {}).emoji || '', headings: [], head, levels: lv };
      const count = [0, 0, 0];
      if (head && H.number && H.pages !== false) head.setAttribute('data-num', numberOf([index + 1], top));
      $$(lv.map(l => 'h' + l).join(','), el).forEach(h => {
        if (h === head || h.closest('.card, .steps, .empty, [data-no-outline]')) return; /* titles inside components are not sections */
        const level = Number(h.tagName[1]), text = h.textContent.trim();
        if (!h.id) { let id = pg.id + '--' + slug(text), n = 2; while (seen.has(id)) id = pg.id + '--' + slug(text) + '-' + n++; h.id = id; seen.add(id); }
        const d = level - lv[0];
        count[d]++; for (let k = d + 1; k < 3; k++) count[k] = 0;
        const n = H.number ? numberOf((H.pages !== false ? [index + 1] : []).concat(count.slice(0, d + 1)), level) : '';
        if (n) h.setAttribute('data-num', n);
        if (H.anchor !== false) h.insertAdjacentHTML('beforeend', ` <a class="anchor" href="#${h.id}" aria-label="${esc(L.anchor)}">${icon('link')}</a>`);
        pg.headings.push({ el: h, id: h.id, level, text, num: n });
      });
      pg.words = (el.textContent.match(/\S+/g) || []).length;
      return pg;
    });
  }
  function numberOf(parts, level) {
    return typeof H.number === 'function' ? H.number(parts, level) : parts.join('.');
  }

  function buildNav() {
    const N = cfg.nav || {};
    const byGroup = [];
    pages.forEach(p => { (byGroup[p.groupIndex] = byGroup[p.groupIndex] || { name: p.group, pages: [] }).pages.push(p); });
    $$('[data-nav]').forEach(nav => {
      nav.innerHTML = byGroup.map((g, gi) =>
        `<div class="nav__group" data-group="${gi}" style="--g:${gi}">` +
        (g.name ? `<p class="nav__heading">${N.heading ? N.heading(g, gi) : esc(g.name)}</p>` : '') +
        '<ul class="nav__list">' + g.pages.map((p, pi) =>
          `<li class="nav__item" style="--i:${pi};--n:${p.index}"><a class="nav__link" href="#${p.id}" data-page-link="${p.id}">` +
          (N.item ? N.item(p, { num, icon }) :
            (N.index ? `<span class="nav__index">${num(p.index + 1, N.index)}</span>` : '') +
            (p.emoji ? `<span class="nav__emoji" aria-hidden="true">${icon(p.el.dataset.navIcon || ['book','star','clock','folder','file'][p.index % 5])}</span>` : '') +
            (p.el.dataset.navIcon ? `<span class="nav__icon">${icon(p.el.dataset.navIcon)}</span>` : '') +
            `<span class="nav__label">${esc(p.title)}</span>` +
            (p.badge ? `<span class="pill nav__badge">${esc(p.badge)}</span>` : '')) +
          '</a></li>').join('') + '</ul></div>').join('');
    });
  }
  function tocHtml(pg) {
    const T = cfg.toc || {};
    const hs = pg.headings.filter(h => (T.levels || pg.levels).includes(h.level));
    if (hs.length < (T.min != null ? T.min : 2)) return '';
    const top = hs[0].level;
    let html = (T.title === false ? '' : `<p class="toc__title">${esc(T.title || L.toc)}</p>`) + '<ol class="toc__list">', open = false;
    hs.forEach((h, i) => {
      const link = `<a class="toc__link" href="#${h.id}"${h.num ? ` data-num="${esc(h.num)}"` : ''}>${esc(h.text)}</a>`;
      if (h.level === top) { html += (open ? '</ol>' : '') + (i ? '</li>' : '') + `<li class="toc__item">${link}`; open = false; }
      else { html += (open ? '' : '<ol class="toc__sub">') + `<li class="toc__item">${link}</li>`; open = true; }
    });
    return html + (open ? '</ol>' : '') + '</li></ol>';
  }
  function buildPage() {
    const pg = current, P = cfg.pager || {};
    const html = tocHtml(pg);
    $$('[data-toc]').forEach(t => { t.innerHTML = html; t.hidden = !html; });
    root.toggleAttribute('data-no-toc', !html);
    const prev = pages[pg.index - 1], next = pages[pg.index + 1];
    const link = (p, dir, label) => p ? `<a class="pager__link pager__link--${dir}" href="#${p.id}" rel="${dir}"><span class="pager__dir">${esc(label)}</span><span class="pager__title">${esc(p.title)}</span></a>` : `<span class="pager__gap"></span>`;
    $$('[data-pager]').forEach(el => { el.innerHTML = P.render ? P.render(prev, next, pg) : link(prev, 'prev', P.prev || L.prev) + link(next, 'next', P.next || L.next); });
    $$('.nav__sections').forEach(s => s.remove());
    if ((cfg.nav || {}).sections) {
      const top = pg.headings.filter(h => h.level === pg.levels[0]);
      if (top.length) $$(`[data-page-link="${pg.id}"]`).forEach(a => a.insertAdjacentHTML('afterend',
        '<ul class="nav__sections">' + top.map(h => `<li><a class="nav__section" href="#${h.id}"${h.num ? ` data-num="${esc(h.num)}"` : ''}>${esc(h.text)}</a></li>`).join('') + '</ul>'));
    }
    $$('[data-crumbs]').forEach(el => {
      el.innerHTML = '<ol class="crumbs">' + [cfg.title, pg.group, pg.title].filter(Boolean).map((t, i, a) =>
        i === a.length - 1 ? `<li aria-current="page">${esc(t)}</li>` : `<li>${i === 0 ? `<a href="#${pages[0].id}">${esc(t)}</a>` : esc(t)}</li>`).join('') + '</ol>';
    });
    const N = cfg.nav || {};
    slot('site-title', cfg.title || '');
    slot('page-title', pg.title); slot('page-group', pg.group); slot('page-emoji', pg.emoji);
    slot('page-num', num(pg.index + 1, N.index || 'decimal')); slot('page-count', num(pages.length, N.index || 'decimal'));
    slot('prev-title', prev ? prev.title : ''); slot('next-title', next ? next.title : '');
    slot('reading-time', Math.max(1, Math.round(pg.words / 220))); slot('word-count', pg.words.toLocaleString());
    slot('section-title', pg.title); slot('section-num', '');
  }
  function setCurrent(pg) {
    const changed = pg !== current;
    current = pg;
    if (cfg.mode !== 'scroll') pages.forEach(p => { p.el.hidden = p !== pg; });
    root.setAttribute('data-page', pg.id);
    root.setAttribute('data-page-kind', pg.el.dataset.kind || 'page');
    root.style.setProperty('--page-index', pg.index);
    $$('[data-page-link]').forEach(a => {
      const on = a.dataset.pageLink === pg.id;
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    $$('.nav__group').forEach(g => g.classList.toggle('is-current', Number(g.dataset.group) === pg.groupIndex));
    buildPage();
    $$('[data-nav]').forEach(nav => marker(nav, $('[aria-current="page"]', nav)));
    doc.title = cfg.docTitle ? cfg.docTitle(pg) : (pg.index ? pg.title + ' | ' : '') + (cfg.title || doc.title);
    activeHeading = undefined;
    if (changed) emit('page', { page: pg });
  }
  /* exposes the active link's box so CSS can slide one marker instead of restyling each link */
  function marker(box, link) {
    if (!link) { box.style.removeProperty('--marker-h'); return; }
    const b = box.getBoundingClientRect(), r = link.getBoundingClientRect();
    box.style.setProperty('--marker-y', (r.top - b.top + box.scrollTop).toFixed(1) + 'px');
    box.style.setProperty('--marker-x', (r.left - b.left + box.scrollLeft).toFixed(1) + 'px');
    box.style.setProperty('--marker-h', r.height.toFixed(1) + 'px');
    box.style.setProperty('--marker-w', r.width.toFixed(1) + 'px');
  }
  function markSection(h) {
    $$('.toc__link, .nav__section').forEach(a => {
      const on = !!h && a.getAttribute('href') === '#' + h.id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    $$('[data-toc]').forEach(t => marker(t, $('.is-active', t)));
    slot('section-title', h ? h.text : current.title);
    slot('section-num', h ? h.num : '');
    root.toggleAttribute('data-in-section', !!h);
    emit('section', { heading: h, page: current });
  }

  let lastY = 0, ticking = false;
  function measure() {
    ticking = false;
    const y = scrollY(), vh = viewH(), max = Math.max(1, scrollMax()), p = Math.min(1, Math.max(0, y / max)), off = offset();
    root.style.setProperty('--progress', p.toFixed(4));
    root.toggleAttribute('data-scrolled', y > (cfg.scrolledAt != null ? cfg.scrolledAt : 24));
    if (Math.abs(y - lastY) > 6) { root.setAttribute('data-scroll-dir', y > lastY ? 'down' : 'up'); lastY = y; }
    if (!current) { emit('scroll', { y, progress:p }); return; }
    slot('progress', Math.round(p * 100));
    slot('folio', Math.floor(y / vh + 0.5) + 1); slot('folios', Math.max(1, Math.ceil((max + vh) / vh)));
    if (cfg.mode === 'scroll') {
      let cur = pages[0];
      for (const pg of pages) { if (topOf(pg.el) <= off) cur = pg; else break; }
      if (cur !== current) setCurrent(cur);
    }
    let h = null;
    for (const x of current.headings) { if (topOf(x.el) <= off) h = x; else break; }
    if (h !== activeHeading) { activeHeading = h; markSection(h); }
    emit('scroll', { y, progress: p });
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(measure); } };

  function go(id, o) {
    o = o || {};
    const el = id && doc.getElementById(id);
    const pg = el && pages.find(p => p.el === el || p.el.contains(el));
    if (!pg) return false;
    const isPage = pg.el === el, paged = cfg.mode !== 'scroll', pageChanged = pg !== current;
    if (o.push !== false && location.hash.slice(1) !== id) {
      try { history[embedded ? 'replaceState' : 'pushState'](null, '', '#' + id); } catch (e) { location.hash = id; }
    }
    if (paged && pageChanged) setCurrent(pg);
    toggleNav(false);
    const smooth = cfg.smooth !== false && !reduced.matches && !o.instant && !(paged && pageChanged);
    if (isPage && paged) (scroller || window).scrollTo({ top: 0, behavior: 'auto' });
    else el.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
    if (o.focus !== false) {
      const f = isPage ? pg.head || pg.el : el;
      if (!f.hasAttribute('tabindex')) f.setAttribute('tabindex', '-1');
      f.focus({ preventScroll: true });
    }
    onScroll();
    return true;
  }
  const step = d => { const p = current && pages[current.index + d]; return p ? go(p.id) : false; };
  function toggleNav(force) {
    const open = force == null ? !root.hasAttribute('data-nav-open') : force;
    if (open === root.hasAttribute('data-nav-open')) return false;
    root.toggleAttribute('data-nav-open', open);
    $$('[data-action="nav"]').forEach(b => b.setAttribute('aria-expanded', String(open)));
    return true;
  }

  /* =====================================================================
     CONTENT — code blocks, tabs, popovers, toasts, clipboard
     ===================================================================== */
  const WORDS = {
    js: 'const let var function return if else for while do switch case break continue new class extends import from export default async await try catch finally throw typeof instanceof in of this null undefined true false yield static super delete void',
    py: 'def class return if elif else for while import from as with try except finally raise lambda yield pass break continue and or not in is None True False async await global nonlocal assert del',
    sh: 'if then else elif fi for in do done while until case esac function return export local set unset source alias exit',
    sql: 'select from where and or not insert into values update set delete create table drop alter join left right inner outer on group by order having limit as distinct null primary key references index',
    go: 'package import func return if else for range switch case default break continue var const type struct interface map chan go defer select nil true false',
  };
  const ALIAS = { javascript: 'js', ts: 'js', typescript: 'js', jsx: 'js', tsx: 'js', json: 'js', python: 'py', bash: 'sh', shell: 'sh', zsh: 'sh', console: 'sh', curl: 'sh', xml: 'html', svg: 'html', scss: 'css', yml: 'yaml', toml: 'yaml', ini: 'yaml' };
  const STR = '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'';
  const GRAMMAR = {
    html: [['c', '<!--[\\s\\S]*?-->'], ['s', STR], ['k', '</?[\\w:-]+|/?>'], ['p', '[\\w:@-]+(?==)']],
    css: [['c', '/\\*[\\s\\S]*?\\*/'], ['s', STR], ['k', '@[\\w-]+'], ['v', '--[\\w-]+'], ['p', '[\\w-]+(?=\\s*:)'], ['n', '#[\\da-fA-F]{3,8}\\b|-?\\d*\\.?\\d+(?:px|rem|em|%|vh|vw|s|ms|deg|fr|ch)?\\b']],
    yaml: [['c', '#[^\\n]*'], ['s', STR], ['p', '^[ \\t-]*[\\w.-]+(?=\\s*[:=])'], ['n', '\\b\\d[\\d.]*\\b'], ['k', '\\b(?:true|false|null|yes|no)\\b']],
    sh: [['c', '(?:^|\\s)#[^\\n]*'], ['s', STR], ['v', '\\$\\{?[\\w@#?*]+\\}?'], ['p', '\\s--?[\\w-]+'], ['n', '\\b\\d[\\d.]*\\b'], ['w', '[A-Za-z_][\\w-]*']],
    js: [['c', '//[^\\n]*|/\\*[\\s\\S]*?\\*/'], ['s', STR + '|`(?:\\\\.|[^`\\\\])*`'], ['p', '"[^"\\n]*"(?=\\s*:)'], ['n', '\\b(?:0x[\\da-f]+|\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?)\\b'], ['f', '[A-Za-z_$][\\w$]*(?=\\s*\\()'], ['w', '[A-Za-z_$][\\w$]*']],
    py: [['c', '#[^\\n]*'], ['s', '"""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'|' + STR], ['k', '@[\\w.]+'], ['n', '\\b\\d[\\d_]*(?:\\.\\d+)?\\b'], ['f', '[A-Za-z_]\\w*(?=\\s*\\()'], ['w', '[A-Za-z_]\\w*']],
  };
  GRAMMAR.sql = [['c', '--[^\\n]*'], ['s', STR], ['n', '\\b\\d[\\d.]*\\b'], ['w', '[A-Za-z_]\\w*']];
  GRAMMAR.go = GRAMMAR.js;
  function highlight(code, lang) {
    lang = ALIAS[lang] || lang;
    const rules = GRAMMAR[lang];
    if (!rules) return esc(code);
    /* JSON keys beat plain strings, so the property rule goes first for js */
    const ordered = lang === 'js' ? [rules[0], rules[2], rules[1]].concat(rules.slice(3)) : rules;
    const words = new Set((WORDS[lang] || '').split(' '));
    const re = new RegExp(ordered.map(r => '(' + r[1] + ')').join('|'), lang === 'sql' ? 'gim' : 'gm');
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      if (!m[0]) { re.lastIndex++; continue; }
      out += esc(code.slice(last, m.index));
      let type = ordered[m.slice(1).findIndex(x => x !== undefined)][0];
      const text = m[0];
      if (type === 'w' || type === 'f') { if (words.has(lang === 'sql' ? text.toLowerCase() : text)) type = 'k'; else if (type === 'w') type = ''; }
      out += type ? `<span class="tok-${type}">${esc(text)}</span>` : esc(text);
      last = m.index + text.length;
    }
    return out + esc(code.slice(last));
  }
  /* a token that spans lines is closed and reopened so every line is its own element */
  function toLines(html, marks) {
    let open = '';
    return html.split('\n').map((line, i) => {
      const start = open;
      const tags = line.match(/<span class="tok-\w+">|<\/span>/g) || [];
      tags.forEach(t => { open = t === '</span>' ? '' : t; });
      return `<span class="line${marks.has(i + 1) ? ' is-marked' : ''}">${start}${line}${open ? '</span>' : ''}</span>`;
    }).join('\n');
  }
  function enhanceCode() {
    const C = cfg.code || {};
    $$('.page pre').forEach(pre => {
      if (pre.closest('.code')) return;
      const code = $('code', pre) || pre;
      const lang = pre.dataset.lang || '', raw = code.textContent.replace(/^\n+|\s+$/g, '');
      const marks = new Set();
      (pre.dataset.mark || '').split(',').filter(Boolean).forEach(r => { const [a, b] = r.split('-').map(Number); for (let i = a; i <= (b || a); i++) marks.add(i); });
      code.innerHTML = toLines(C.highlight === false ? esc(raw) : highlight(raw, lang), marks);
      const fig = doc.createElement('figure');
      fig.className = 'code';
      if (lang) fig.dataset.lang = lang;
      if (pre.hasAttribute('data-lines')) fig.dataset.lines = '';
      fig.innerHTML = `<figcaption class="code__bar"><span class="code__title">${esc(pre.dataset.title || lang || 'text')}</span>` +
        (pre.hasAttribute('data-nocopy') ? '' : `<button class="code__copy" type="button">${icon('copy')}<span>${esc(L.copyCode)}</span></button>`) + '</figcaption>';
      pre.replaceWith(fig);
      fig.appendChild(pre);
      const btn = $('.code__copy', fig);
      if (btn) btn.addEventListener('click', () => {
        copyText(lang === 'console' ? raw.replace(/^\$ /gm, '') : raw);
        btn.classList.add('is-done'); btn.lastChild.textContent = L.copiedCode; btn.firstChild.outerHTML = icon('check');
        setTimeout(() => { btn.classList.remove('is-done'); btn.lastChild.textContent = L.copyCode; btn.firstChild.outerHTML = icon('copy'); }, 1600);
      });
    });
  }
  function copyText(text, message) {
    const done = () => { if (message) toast(message); };
    const fallback = () => {
      const t = Object.assign(doc.createElement('textarea'), { value: text });
      t.style.cssText = 'position:fixed;opacity:0';
      doc.body.appendChild(t); t.select();
      try { doc.execCommand('copy'); } catch (e) { /* nothing else to try */ }
      t.remove(); done();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  let toasts;
  function revealTab(tab) {
    const row=tab.closest('[role=tablist]');
    if (!row || !row.clientWidth) return;
    const b=tab.getBoundingClientRect(), r=row.getBoundingClientRect();
    if (b.left<r.left+6 || b.right>r.right-6) row.scrollLeft += b.left+b.width/2-r.left-r.width/2;
  }
  function positionToasts() {
    if (!toasts?.childElementCount) return;
    let bottom=0;
    const safe=parseFloat(getComputedStyle(toasts).getPropertyValue('--toast-safe'))||0;
    const pane=$('[data-scroller]');
    for (const el of $$('header,nav,[role=banner],[role=toolbar],[data-bar],.bar,.topbar,.toolbar,.s-top,body > *')) {
      if (el===toasts) continue;
      const b=el.getBoundingClientRect();
      if (b.top>safe+20 || b.bottom<=0 || b.bottom>140 || b.width<Math.min(innerWidth*.6,340) ||
          b.left>innerWidth/2 || b.right<innerWidth/2 || !el.checkVisibility({visibilityProperty:true,opacityProperty:true})) continue;
      // A dedicated scroll pane can pin a sibling header without position:sticky.
      const sibling=pane && pane.parentElement===el.parentElement && el.matches('header,nav,[role=toolbar],[data-bar]') &&
        pane.getBoundingClientRect().top>=b.bottom-1 && document.documentElement.scrollHeight<=innerHeight+1;
      if (sibling || ['fixed','sticky'].includes(getComputedStyle(el).position)) bottom=Math.max(bottom,b.bottom);
    }
    toasts.style.setProperty('--bar-bottom',Math.ceil(bottom)+'px');
  }
  function toast(message, ms) {
    const t=doc.createElement('div');
    t.className='toast'; t.textContent=message;
    toasts.replaceChildren(t);
    positionToasts();
    setTimeout(()=>{ t.classList.add('is-leaving'); setTimeout(()=>t.remove(),240); }, ms || 2200);
  }
  function setupSurface() {
    toasts=doc.createElement('div');
    toasts.className='toasts';
    toasts.setAttribute('role','status');
    toasts.setAttribute('aria-live','polite');
    toasts.setAttribute('aria-atomic','true');
    doc.body.append(toasts);
    for (const event of ['resize','scroll','transitionend']) window.addEventListener(event,positionToasts,true);
    doc.addEventListener('focusin',e=>{ if(e.target.matches('[role=tab]')) revealTab(e.target); });

    // Resolve any CSS colour space to sRGB. Preserve the accent's hue as far as
    // possible while separating it from the actual surrounding text.
    const ctx=doc.createElement('canvas').getContext('2d',{willReadFrequently:true});
    function rgb(value) {
      ctx.fillStyle=value; ctx.fillRect(0,0,1,1);
      return Array.from(ctx.getImageData(0,0,1,1).data.slice(0,3));
    }
    const lum=c=>c.reduce((v,n,i)=>{
      const x=n/255;
      return v+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
    },.05);
    function links() {
      for(const a of $$(':is(p,dd,blockquote,figcaption,li.prose) a[href]:not(.btn,[data-action],[role=button],nav a,[data-nav] a,.nav__link,.toc__link)')) {
        a.style.removeProperty('--link-ink');
        const base=lum(rgb(getComputedStyle(a.parentElement).color)), accent=rgb(getComputedStyle(a).color);
        let ink=accent;
        const target=base<.23?base*3.06:base/3.06;
        const end=lum(accent)<target?255:0;
        for(let n=1;n<=100;n++) {
          const next=accent.map(x=>Math.round(x+(end-x)*n/100));
          if(Math.abs(lum(next)-target)<Math.abs(lum(ink)-target)) ink=next;
        }
        a.style.setProperty('--link-ink','rgb('+ink.join(' ')+')');
      }
    }
    let frame;
    const schedule=()=>{ cancelAnimationFrame(frame); frame=requestAnimationFrame(links); };
    new MutationObserver(schedule).observe(root,{attributes:true});
    new MutationObserver(schedule).observe(doc.body,{subtree:true,childList:true});
    links();
  }
  function enhanceTabs() {
    $$('[data-tabs]').forEach((box, bi) => {
      const tabs = $$(':scope > [data-tab]', box);
      if (!tabs.length || $(':scope > .tabs__list', box)) return;
      const sync = box.dataset.tabs, list = doc.createElement('div');
      list.className = 'tabs__list';
      list.setAttribute('role', 'tablist');
      tabs.forEach((panel, i) => {
        const id = `tab-${bi}-${i}`;
        panel.id = id + '-p'; panel.classList.add('tabs__panel');
        panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', id);
        list.insertAdjacentHTML('beforeend', `<button class="tabs__tab" type="button" role="tab" id="${id}" aria-controls="${id}-p">${esc(panel.dataset.tab)}</button>`);
      });
      box.prepend(list);
      const btns = $$('.tabs__tab', list);
      const select = (i, focus) => {
        btns.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; tabs[k].hidden = k !== i; });
        marker(list, btns[i]);
        if (focus) btns[i].focus({preventScroll:true});
        revealTab(btns[i]);
      };
      box._select = label => { const i = tabs.findIndex(t => t.dataset.tab === label); if (i >= 0) select(i); };
      const pick = (i, focus) => {
        select(i, focus);
        if (sync) { store.set('tab:' + sync, tabs[i].dataset.tab); $$(`[data-tabs="${sync}"]`).forEach(o => o !== box && o._select && o._select(tabs[i].dataset.tab)); }
      };
      list.addEventListener('click', e => { const b = e.target.closest('.tabs__tab'); if (b) pick(btns.indexOf(b)); });
      list.addEventListener('keydown', e => {
        const i = btns.indexOf(doc.activeElement), n = btns.length;
        const to = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i + n - 1) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
        if (to >= 0) { e.preventDefault(); pick(to, true); }
      });
      const want = sync ? tabs.findIndex(t => t.dataset.tab === store.get('tab:' + sync)) : -1;
      select(want >= 0 ? want : 0);
    });
  }
  function closePopovers(except) {
    let closed = false;
    $$('[data-toggle][aria-expanded="true"]').forEach(b => {
      if (b === except) return;
      const t = doc.getElementById(b.dataset.toggle);
      if (t) t.hidden = true;
      b.setAttribute('aria-expanded', 'false');
      closed = true;
    });
    return closed;
  }

  /* =====================================================================
     SEARCH — command palette over pages, headings and text
     ===================================================================== */
  let palette, index, results = [], cursor = 0;
  function buildIndex() {
    index = [];
    pages.forEach(pg => {
      index.push({ kind: 'page', id: pg.id, title: pg.title, where: pg.group, text: '' });
      let at = pg.id, sec = '';
      $$('h2, h3, h4, p, li, dd, td, figcaption, summary', pg.el).forEach(el => {
        const h = pg.headings.find(x => x.el === el);
        if (h) {
          at = h.id; sec = h.text;
          index.push({ kind: 'section', id: at, title: sec, where: pg.title, text: '' });
        } else if (/^H\d$/.test(el.tagName)) {
          return;
        } else if (!el.querySelector('p, li, ul, ol, table') && el.textContent.trim().length > 24) {
          index.push({ kind: 'text', id: at, title: '', where: sec ? pg.title + ' / ' + sec : pg.title, text: el.textContent.replace(/\s+/g, ' ').trim() });
        }
      });
    });
  }
  function find(q) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return index.filter(e => e.kind === 'page');
    const hit = [];
    index.forEach(e => {
      const title = e.title.toLowerCase(), hay = title + ' ' + e.text.toLowerCase();
      if (!terms.every(t => hay.includes(t))) return;
      hit.push({ e, score: (e.kind === 'page' ? 30 : e.kind === 'section' ? 20 : 4) + (title.startsWith(terms[0]) ? 10 : 0) + (terms.every(t => title.includes(t)) ? 6 : 0) });
    });
    let texts = 0;
    return hit.sort((a, b) => b.score - a.score).map(h => h.e).filter(e => e.kind !== 'text' || ++texts <= 6).slice(0, 12);
  }
  function excerpt(e, q) {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    let s = e.title || e.text;
    if (!e.title && terms.length) { const i = Math.max(0, e.text.toLowerCase().indexOf(terms[0]) - 36); s = (i ? '…' : '') + e.text.slice(i, i + 110) + (i + 110 < e.text.length ? '…' : ''); }
    else if (!e.title) s = e.text.slice(0, 110);
    s = esc(s);
    return terms.length ? s.replace(new RegExp('(' + terms.map(t => esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi'), '<mark>$1</mark>') : s;
  }
  function renderResults(q) {
    results = find(q);
    cursor = 0;
    const list = $('.palette__list', palette);
    list.innerHTML = results.map((e, i) =>
      `<li class="palette__item" role="option" id="pal-${i}" data-i="${i}" aria-selected="${i === 0}"><span class="palette__kind">${esc(L[e.kind])}</span>` +
      `<span class="palette__title">${excerpt(e, q)}</span><span class="palette__where">${esc(e.where)}</span></li>`).join('');
    $('.palette__empty', palette).hidden = results.length > 0;
    $('.palette__empty', palette).textContent = `${L.empty} “${q}”`;
    $('.palette__input', palette).setAttribute('aria-activedescendant', results.length ? 'pal-0' : '');
  }
  function moveCursor(d) {
    if (!results.length) return;
    cursor = (cursor + d + results.length) % results.length;
    $$('.palette__item', palette).forEach((li, i) => { li.setAttribute('aria-selected', String(i === cursor)); if (i === cursor) li.scrollIntoView({ block: 'nearest' }); });
    $('.palette__input', palette).setAttribute('aria-activedescendant', 'pal-' + cursor);
  }
  function buildPalette() {
    const S = cfg.search || {};
    palette = doc.createElement('div');
    palette.className = 'palette';
    palette.hidden = true;
    palette.innerHTML =
      `<div class="palette__box" role="dialog" aria-modal="true" aria-label="${esc(L.search)}">` +
      `<label class="palette__field">${icon('search')}<span class="sr-only">${esc(L.search)}</span>` +
      `<input class="palette__input" type="text" role="combobox" aria-expanded="true" aria-controls="pal-list" autocomplete="off" spellcheck="false" placeholder="${esc(S.placeholder || L.searchHint)}"><kbd>Esc</kbd></label>` +
      '<ul class="palette__list" id="pal-list" role="listbox"></ul><p class="palette__empty" hidden></p>' +
      `<p class="palette__foot">${esc(L.keys)}</p></div>`;
    doc.body.appendChild(palette);
    const input = $('.palette__input', palette);
    input.addEventListener('input', () => renderResults(input.value.trim()));
    palette.addEventListener('keydown', e => {
      if (e.key === 'ArrowDown') { e.preventDefault(); moveCursor(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); moveCursor(-1); }
      else if (e.key === 'Enter') { e.preventDefault(); const r = results[cursor]; if (r) { toggleSearch(false); go(r.id); } }
      else if (e.key === 'Tab') e.preventDefault();
    });
    palette.addEventListener('click', e => {
      const li = e.target.closest('.palette__item');
      if (li) { toggleSearch(false); go(results[li.dataset.i].id); }
      else if (!e.target.closest('.palette__box')) toggleSearch(false);
    });
    palette.addEventListener('mousemove', e => { const li = e.target.closest('.palette__item'); if (li && Number(li.dataset.i) !== cursor) moveCursor(Number(li.dataset.i) - cursor); });
  }
  function toggleSearch(force, query) {
    if (!palette) return false;
    const open = force == null ? palette.hidden : force;
    if (open === !palette.hidden) return false;
    palette.hidden = !open;
    root.toggleAttribute('data-search-open', open);
    if (open) {
      if (!index) buildIndex();
      opener = doc.activeElement;
      const input = $('.palette__input', palette);
      input.value = query || '';
      renderResults(input.value);
      input.focus();
    } else if (opener && opener.focus) opener.focus({ preventScroll: true });
    return true;
  }

  /* =====================================================================
     WIRING
     ===================================================================== */
  function action(name, el) {
    if (name === 'settings') toggleSettings(null, el);
    else if (name === 'search') toggleSearch(true, el.dataset.query);
    else if (name === 'nav') toggleNav();
    else if (name === 'top') (scroller || window).scrollTo({ top: 0, behavior: reduced.matches ? 'auto' : 'smooth' });
    else if (name === 'prev') step(-1);
    else if (name === 'next') step(1);
    else if (name === 'print') window.print();
    else if (name === 'reset-settings') reset();
    else if (name === 'shuffle') shuffle();
    else if (name === 'copy-settings') copyText(JSON.stringify(values), L.copied);
    else if (name === 'copy') copyText(el.dataset.copy || location.href, el.dataset.toast || L.linkCopied);
    else if (name === 'toast') toast(el.dataset.toast || '');
    else if (name === 'set') { const i = el.dataset.set.indexOf(':'); set(el.dataset.set.slice(0, i), el.dataset.set.slice(i + 1)); }
    else if (name === 'cycle') {
      const item = items.find(i => i.id === el.dataset.cycle);
      if (item && item.type === 'toggle') set(item.id, !values[item.id]);
      else if (item && item.options) set(item.id, item.options[(item.options.findIndex(o => String(o.value) === String(values[item.id])) + 1) % item.options.length].value);
    }
    emit('action', { name, el });
  }
  function wire() {
    doc.addEventListener('click', e => {
      const t = e.target.closest ? e.target : e.target.parentElement;
      if (!t) return;
      const a = t.closest('a[href^="#"]');
      if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        const id = decodeURIComponent(a.getAttribute('href').slice(1));
        if (id && go(id)) { e.preventDefault(); if (a.classList.contains('anchor')) copyText(location.href, L.linkCopied); }
      }
      const act = t.closest('[data-action]');
      if (act) action(act.dataset.action, act);
      const tog = t.closest('[data-toggle]');
      if (tog) {
        const target = doc.getElementById(tog.dataset.toggle), open = target && target.hidden;
        closePopovers(tog);
        if (target) { target.hidden = !open; tog.setAttribute('aria-expanded', String(open)); }
      } else if (!t.closest('[data-popover]')) closePopovers();
      if (panel && !panel.hidden && !(cfg.settings || {}).sticky && !t.closest('.settings, [data-action="settings"]')) toggleSettings(false);
      if (root.hasAttribute('data-nav-open') && !t.closest('[data-nav], [data-action="nav"], [data-nav-keep]')) toggleNav(false);
    });
    doc.addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (toggleSearch(false) || closePopovers() || toggleSettings(false) || toggleNav(false)) e.preventDefault(); return; }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggleSearch(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
      const K = Object.assign({ search: '/', prev: '[', next: ']', settings: ',' }, cfg.keys);
      if (e.key === K.search) { e.preventDefault(); toggleSearch(true); }
      else if (e.key === K.prev) step(-1);
      else if (e.key === K.next) step(1);
      else if (e.key === K.settings) toggleSettings();
      else emit('key', { key: e.key, event: e });
    });
    window.addEventListener('popstate', () => go(location.hash.slice(1), { push: false, focus: false }) || (pages.length && go(pages[0].id, { push: false, focus: false })));
    (scroller || window).addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('beforeprint', () => pages.forEach(p => { p.el.hidden = false; }));
    window.addEventListener('afterprint', () => { if (cfg.mode !== 'scroll') pages.forEach(p => { p.el.hidden = p !== current; }); });
    if (cfg.pointer) {
      let raf = 0, ev;
      doc.addEventListener('pointermove', e => {
        ev = e;
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          root.style.setProperty('--px', (ev.clientX / window.innerWidth).toFixed(4));
          root.style.setProperty('--py', (ev.clientY / window.innerHeight).toFixed(4));
          const host = ev.target.closest && ev.target.closest('[data-pointer]');
          if (host) { const r = host.getBoundingClientRect(); host.style.setProperty('--mx', (ev.clientX - r.left).toFixed(1) + 'px'); host.style.setProperty('--my', (ev.clientY - r.top).toFixed(1) + 'px'); }
        });
      }, { passive: true });
    }
  }
  function clock() {
    const now = new Date(), loc = cfg.locale || 'en-US';
    slot('year', now.getFullYear());
    slot('date', now.toLocaleDateString(loc, cfg.dateFormat || { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
    slot('time', now.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', hour12: false }));
  }

  const api = {
    config: cfg, values, labels: L, num, icon, esc,
    get pages() { return pages; }, get current() { return current; }, get scroller() { return scroller; },
    on(name, fn) { (hooks[name] = hooks[name] || []).push(fn); return api; },
    go, next: () => step(1), prev: () => step(-1),
    get: id => values[id], set, reset,
    palettes: PALETTES, palette: p => usePalette(typeof p === 'string' ? PALETTES.find(x => x.name.toLowerCase() === p.toLowerCase()) || null : p), shuffle, tool,
    settings: toggleSettings, search: toggleSearch, nav: toggleNav,
    toast, copy: copyText, slot, refresh: onScroll,
  };
  window.kit = api;

  // Move real nodes so listeners, values and accessible names survive overflow.
  function buildBars() {
    $$('[data-bar]').forEach((bar, index) => {
      const slots = ['leading','centre','trailing'].map(name => {
        const slot = $(':scope > [data-' + name + ']', bar) || doc.createElement('div');
        slot.setAttribute('data-' + name, '');
        bar.append(slot);
        return slot;
      });
      const heading = bar.dataset.bar && $(bar.dataset.bar);
      const title = doc.createElement('strong');
      title.className = 'bar-title';
      title.setAttribute('aria-hidden','true');
      title.textContent = heading?.textContent || '';
      const more = doc.createElement('button'), menu = doc.createElement('div');
      menu.id = 'kit-overflow-' + index;
      menu.className = 'bar-menu';
      more.type = 'button';
      more.className = 'btn btn--icon';
      more.setAttribute('aria-label', 'More');
      more.setAttribute('aria-controls', menu.id);
      more.innerHTML = icon('more');
      const items = slots.flatMap((slot,i) => Array.from(slot.children, node => {
        const marker = doc.createComment('command');
        node.before(marker);
        return { node, marker, centre:i === 1, priority: Number(node.dataset.priority ?? (i === 1 ? 0 : 1)) };
      })).sort((a,b) => a.priority - b.priority);
      slots[1].append(title);
      slots[2].append(more);
      bar.append(menu);
      function open(on) {
        menu.hidden = !on;
        more.setAttribute('aria-expanded', String(on));
      }
      open(false);
      more.onclick = () => open(menu.hidden);
      bar.addEventListener('keydown', e => {
        if (e.key === 'Escape' && !menu.hidden) { open(false); more.focus(); }
        if (e.target === more && e.key === 'ArrowDown') {
          e.preventDefault(); open(true); $('a,button,input,select',menu)?.focus();
        }
      });
      for (const type of ['click','focusin']) doc.addEventListener(type, e => {
        if (!bar.contains(e.target) || (type === 'click' && e.target.closest('a,button') && menu.contains(e.target))) open(false);
      });
      function fit() {
        const focused = doc.activeElement;
        for (const {node,marker} of items) if (menu.contains(node)) marker.after(node);
        more.hidden = true;
        if (bar.hasAttribute('data-compact')) {
          for (const item of items) if (item.centre && !item.node.hidden) {
            more.hidden = false;
            menu.append(item.node);
          }
        }
        const css = getComputedStyle(bar);
        const available = bar.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight) - 2 * parseFloat(css.columnGap);
        const fits = () => slots[1].getBoundingClientRect().width +
          2 * Math.max(...[slots[0],slots[2]].map(s => s.getBoundingClientRect().width)) <= available;
        for (const {node} of items) {
          if (fits()) break;
          if (node.hidden || menu.contains(node)) continue;
          more.hidden = false;
          menu.append(node);
        }
        if (more.hidden) open(false);
        if (menu.hidden && menu.contains(focused)) more.focus({preventScroll:true});
        else if (bar.contains(focused) && focused !== doc.activeElement) focused.focus({preventScroll:true});
      }
      let observer;
      new ResizeObserver(() => {
        fit();
        if (!heading) return;
        observer?.disconnect();
        const pane = scroller?.contains(bar) ? scroller : null;
        const h = bar.offsetHeight;
        observer = new IntersectionObserver(([entry]) => {
          bar.toggleAttribute('data-compact', !entry.isIntersecting && entry.boundingClientRect.bottom <= (pane?.getBoundingClientRect().top || 0) + h + 1);
          fit();
        }, { root:pane, rootMargin:'-' + h + 'px 0px 0px' });
        observer.observe(heading);
      }).observe(bar);
      fit();
      doc.fonts.ready.then(fit);
      doc.fonts.addEventListener('loadingdone', fit);
      const changes = new MutationObserver(fit);
      for (const {node} of items) changes.observe(node, {subtree:true, characterData:true, childList:true});
      if (heading) new MutationObserver(() => {
        title.textContent = heading.textContent;
        fit();
      }).observe(heading,{subtree:true, childList:true, characterData:true});
    });
  }

  function balanceIcons() {
    // Measure the paths, including custom icons. Hidden panels are measured on reveal.
    const observer = new IntersectionObserver(entries => {
      for (const {target: svg, isIntersecting} of entries) if (isIntersecting) {
        const b = svg.getBBox();
        if (!b.width || !b.height) continue;
        svg.setAttribute('viewBox', [b.x+b.width/2-12,b.y+b.height/2-12,24,24].join(' '));
        svg.style.setProperty('--icon-stroke', Number(getComputedStyle(svg).fontWeight) >= 600 ? 2.5 : 2.1);
        observer.unobserve(svg);
      }
    });
    const watch = node => {
      if (node.matches?.('svg.icon')) observer.observe(node);
      node.querySelectorAll?.('svg.icon').forEach(svg => observer.observe(svg));
    };
    watch(doc);
    new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(watch))).observe(doc.body,{childList:true,subtree:true});
  }

  function init() {
    setupSurface();
    balanceIcons();
    scroller = cfg.scroller ? $(cfg.scroller) : $('[data-scroller]');
    $$('[data-slot]').forEach(el => { (slots[el.dataset.slot] = slots[el.dataset.slot] || []).push(el); });
    readPages();
    if (!pages.length) { /* a layout from assets/layouts: no pages, but the settings wheel, tabs and actions still work */
      buildTools(); enhanceTabs(); buildSettings(); paintIcons(doc); wire();
      if (cfg.extras) { try { cfg.extras(api); } catch (e) { console.error(e); } }
      buildBars(); measure();
      root.setAttribute('data-ready', '');
      emit('ready', {});
      return;
    }
    $$('.callout').forEach(c => {
      const t = $('.callout__title', c), kind = c.dataset.kind || 'note';
      if (t && (cfg.callouts || {}).icons !== false && !$('[data-icon], .icon', t)) t.insertAdjacentHTML('afterbegin', `<span class="callout__icon" data-icon="${{ note: 'info', tip: 'tip', warn: 'warn', danger: 'danger' }[kind] || 'info'}"></span>`);
    });
    buildTools(); buildNav(); enhanceCode(); enhanceTabs(); buildSettings(); buildPalette();
    paintIcons(doc);
    clock(); setInterval(clock, 30000);
    wire();
    if (cfg.extras) { try { cfg.extras(api); } catch (e) { console.error(e); } }
    buildBars();
    const start = location.hash.slice(1);
    if (!(start && go(start, { push: false, focus: false, instant: true }))) {
      setCurrent(pages.find(p => p.id === cfg.home) || pages[0]);
    } else if (cfg.mode === 'scroll') {
      setCurrent(pages.find(p => p.el.contains(doc.getElementById(start))) || pages[0]);
      // web fonts and images move the layout after the first scroll; land on the heading again once they have settled
      const settle = () => { const el = location.hash.slice(1) === start && doc.getElementById(start); if (el) { el.scrollIntoView({ block: 'start' }); onScroll(); } };
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(settle);
      window.addEventListener('load', settle, { once: true });
    }
    measure();
    paintIcons(doc);
    root.setAttribute('data-ready', '');
    emit('ready', {});
    const auto = params.get('kit');
    if (auto === 'settings') toggleSettings(true);
    if (auto === 'search') toggleSearch(true, params.get('q') || '');
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
/* kit:end */


