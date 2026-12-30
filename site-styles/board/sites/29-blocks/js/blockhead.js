/* Blockhead: the page itself.
   Everything is switched on by attributes in the HTML. See README.md for the list. */
const Blockhead = (() => {
  const root = document.documentElement, $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const STILL = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const hash = (a, b = 0, c = 0) => { const v = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + 1.3) * 43758.5453; return v - Math.floor(v); };
  const outBack = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, outCubic = (t) => 1 - (1 - t) ** 3;
  const bounce = (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; };

  /* ---------- settings, read from <html data-...> ---------- */
  const DEFAULTS = { colour: "many", palette: "Toybox", hue: 0, strength: 100, night: false, floor: "mixed", size: 56, face: "smooth", wipe: "stack", nav: "munch", speed: 1 };
  const FACES = ["smooth", "cut", "dimple", "8-bit"], NAVS = ["munch", "tower", "cube"];
  const parse = (k, v) => (typeof DEFAULTS[k] === "number" ? (Number.isFinite(+v) ? +v : DEFAULTS[k]) : typeof DEFAULTS[k] === "boolean" ? v === true || v === "true" || v === "" || v === "on" : v);
  const theme = Object.fromEntries(Object.entries(DEFAULTS).map(([k, v]) => [k, k in root.dataset ? parse(k, root.dataset[k]) : v]));
  let paint, pal; // pal is what is on screen, easing towards paint.lin

  /* ---------- floors: height, piece (0 = floor colour) and turn for every cell ----------
     Add your own: it gets the column, row and time, and fills in `o`. */
  const PIECES = [[0, 1, 1, 1, 2, 1, 3, 1], [0, 0, 1, 0, 0, 1, 1, 1], [1, 0, 0, 1, 1, 1, 2, 1], [1, 0, 2, 0, 0, 1, 1, 1], [0, 0, 1, 0, 1, 1, 2, 1], [0, 0, 0, 1, 1, 1, 2, 1], [2, 0, 0, 1, 1, 1, 2, 1]];
  const FLOORS = {
    swell(i, j, t, o) { o.h = 22 + 13 * Math.sin(i * 0.42 + t * 0.9) + 10 * Math.sin(j * 0.36 - t * 0.7 + i * 0.22); if (hash(i, j) < 0.03) o.c = 1 + Math.floor(hash(j, i) * 6); },
    city(i, j, t, o) { const r = hash(i, j, 3); o.h = (r > 0.72 ? 26 + 36 * hash(j, i, 5) : 5 + r * 20) * (0.86 + 0.14 * Math.sin(t * 0.6 + r * 40)); if (r > 0.94) o.c = 1 + Math.floor(hash(i, j, 9) * 6); },
    ripple(i, j, t, o) {
      o.h = 18;
      for (let k = 0; k < 3; k++) { const p = t / 4.2 + k / 3, n = Math.floor(p), age = (p - n) * 4.2, x = hash(n, k) * o.cols, y = o.row + hash(n, k, 4) * o.rows, d = Math.hypot(i - x, j - y), ring = Math.exp(-((d - age * 5) ** 2) * 0.4) * (1 - age / 4.2); o.h += ring * 34; if (ring > 0.42) o.c = 1 + ((n + k) % 6); }
    },
    flip(i, j, t, o) { const p = (i + j) * 0.09 - t * 0.28, n = Math.floor(p), f = clamp((p - n) * 5), e = f * f * (3 - 2 * f), look = (m) => (m % 2 ? 0 : hash(i >> 1, j >> 1, m) < 0.55 ? 1 + Math.floor(hash(i >> 1, j >> 1, m + 7) * 6) : 0); o.h = 16 + Math.sin(e * Math.PI) * 34; o.rx = e * Math.PI; o.c = look(e < 0.5 ? n - 1 : n); },
    pieces(i, j, t, o) {
      const lane = Math.floor(i / 5), li = i - lane * 5, move = Math.floor(t * (1.3 + hash(lane) * 1.6) + hash(lane, 8) * 30), y = j - move, slot = Math.floor(y / 7), lj = y - slot * 7, id = Math.floor(hash(lane, slot) * 7), p = PIECES[id];
      o.h = 7;
      for (let k = 0; k < 8; k += 2) if (p[k] === li - (hash(slot, lane) > 0.5 ? 1 : 0) && p[k + 1] === lj - 2) { o.h = 42; o.c = 1 + (id % 6); }
      o.fast = true;
    },
    stairs(i, j, t, o) { const v = i + j - t * 1.1, n = Math.floor(v / 7), f = Math.floor(v - n * 7); o.h = 4 + f * 7.5; if (f === 6) o.c = 1 + ((((n % 6) + 6) % 6)); o.fast = true; },
    maze(i, j, t, o) { const a = i % 2 === 0, b = j % 2 === 0, wall = a && b ? true : b && !a ? hash(i - 1, j) < 0.5 : a && !b ? hash(i, j - 1) >= 0.5 : false; o.h = wall ? 40 : 5; if (wall && hash(i >> 3, j >> 3, Math.floor(t / 5)) < 0.2) o.c = 1 + Math.floor(hash(i >> 3, j >> 3) * 6); },
    plain(i, j, t, o) { o.h = 14; },
  };

  /* ---------- letters and pictures ---------- */
  const G = { A: ".##./#..#/####/#..#/#..#", B: "###./#..#/###./#..#/###.", C: ".###/#.../#.../#.../.###", D: "###./#..#/#..#/#..#/###.", E: "####/#.../###./#.../####", F: "####/#.../###./#.../#...", G: ".###/#.../#.##/#..#/.###", H: "#..#/#..#/####/#..#/#..#", I: "#/#/#/#/#", J: "...#/...#/...#/#..#/.##.", K: "#..#/#.#./##../#.#./#..#", L: "#.../#.../#.../#.../####", M: "#...#/##.##/#.#.#/#...#/#...#", N: "#..#/##.#/####/#.##/#..#", O: "####/#..#/#..#/#..#/####", P: "###./#..#/###./#.../#...", Q: "####/#..#/#..#/#.##/####", R: "###./#..#/###./#.#./#..#", S: ".###/#.../.##./...#/###.", T: "###/.#./.#./.#./.#.", U: "#..#/#..#/#..#/#..#/####", V: "#..#/#..#/#..#/#..#/.##.", W: "#...#/#...#/#.#.#/##.##/#...#", X: "#..#/#..#/.##./#..#/#..#", Y: "#.#/#.#/.#./.#./.#.", Z: "####/...#/.##./#.../####", 0: ".##./#..#/#..#/#..#/.##.", 1: ".#/##/.#/.#/.#", 2: "###./...#/.##./#.../####", 3: "###./...#/.##./...#/###.", 4: "#..#/#..#/####/...#/...#", 5: "####/#.../###./...#/###.", 6: ".##./#.../###./#..#/.##.", 7: "####/...#/..#./.#../.#..", 8: ".##./#..#/.##./#..#/.##.", 9: ".##./#..#/.###/...#/.##.", "!": "#/#/#/./#", "?": "###./...#/.##./..../.#..", ".": "././././#", ",": "././././#", "'": "#/#/././.", "-": ".../.../###/.../...", "+": ".../.#./###/.#./...", ":": "./#/./#/." };
  // digits are pieces 1 to 6, dots are gaps, slashes start a new row
  const PICTURES = {
    heart: ".11...11./1441.1111/144111111/111111111/.1111111./..11111../...111.../....1....",
    star: "....4..../....4..../...444.../444444444/.4444444./..44444../..44444../.444.444./.4.....4.",
    cup: ".6..6..../..6..6.../.6..6..../2222222../222222222/2222222.2/222222222/.22222.../..222....",
    key: ".444...../44444..../4...4..../4...44444/44444.4.4/.444..4..",
    cat: "6.....6./66...66./6666666./6466646./6666666./6664666./.66666../.666666./.666666.",
    boat: "....1..../...11..../..111.4../.1111.44./11111.444/....6..../222222222/.2222222./..22222..",
    bolt: "...444/..444./.444../444444/..444./.444../.44.../.4....",
    head: "11111111/11111111/15511551/15611561/11111111/11666611/11111111/11111111",
    grump: ".333333./33333333/35533553/35633563/33333333/33666633/33333333/3.33.33.",
    house: "....1..../...111.../..11111../.1111111./111111111/.3333333./.3443663./.3443663./.3333663.",
  };

  const SHUFFLE = (list, seed) => list.map((v, i) => [hash(i, seed), v]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
  // split the squares of a letter into pieces of up to four, so it can fall like a puzzle
  function pieces(cells, seed) {
    const at = new Map(cells.map((c) => [`${c.x},${c.y}`, c]));
    let g = seed * 100;
    for (const c of cells) {
      if (c.g !== undefined) continue;
      const list = [c]; c.g = ++g;
      for (let k = 0; list.length < 4 && k < 14; k++) { const from = list[Math.floor(hash(g, k) * list.length)], [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][Math.floor(hash(k, g) * 4)], n = at.get(`${from.x + dx},${from.y + dy}`); if (n && n.g === undefined) { n.g = g; list.push(n); } }
    }
    return cells;
  }

  /* ---------- how blocks arrive ----------
     u goes from 0 to 1. Set x, y, z (in blocks) and turns rx, ry, rz. */
  const MOVES = {
    drop: { time: 0.62, gap: 0.05, by: "piece", at(b, u, p) { const n = 12, s = u * n, step = Math.floor(s) + clamp((s % 1) * 2.4); p.y = -(n - Math.min(step, n)); p.z = u < 1 ? 1.1 * (1 - clamp((u - 0.9) * 10)) : 0; } },
    rain: { time: 0.8, gap: 0.5, by: "random", at(b, u, p) { p.z = (1 - bounce(u)) * 13; p.rz = (1 - u) ** 2 * (hash(b.i) - 0.5) * 5; } },
    flip: { time: 0.6, gap: 0.7, by: "x", at(b, u, p) { const e = outCubic(u); p.rx = (1 - e) * -Math.PI * 1.5; p.z = Math.sin(e * Math.PI) * 1.6 - (1 - e) * 1.2; } },
    slide: { time: 0.6, gap: 0.045, by: "piece", at(b, u, p) { p.x = (1 - outBack(u)) * (b.g % 2 ? -16 : 16); p.z = Math.sin(u * Math.PI) * 0.5; } },
    spin: { time: 0.9, gap: 0.5, by: "middle", at(b, u, p) { const e = outCubic(u), a = (1 - e) * 5, r = (1 - e) * 9; p.x = Math.cos(a + b.i) * r; p.y = Math.sin(a + b.i) * r; p.z = Math.sin(e * Math.PI) * 3; p.rz = (1 - e) * 7; p.s = clamp(u * 3); } },
    pop: { time: 0.55, gap: 0.6, by: "random", at(b, u, p) { const e = outBack(u); p.z = (e - 1) * 2.2; p.s = clamp(e, 0.01, 1.3); } },
  };

  /* ---------- a cluster: a heading, picture or chart made of blocks ---------- */
  const clusters = new Map();
  class Cluster {
    constructor(el) {
      this.el = el; this.blocks = []; this.seen = false; this.count = 0;
      this.kind = el.hasAttribute("data-picture") ? "picture" : el.hasAttribute("data-chart") ? "chart" : "text";
      this.value = this.kind === "picture" ? el.dataset.picture.split(",")[0].trim() : this.kind === "chart" ? el.dataset.chart : el.textContent.trim();
      if (this.kind === "text") { const s = document.createElement("span"); s.className = "words"; s.append(...el.childNodes); el.append(s); }
      this.list = this.kind === "picture" ? el.dataset.picture.split(",").map((s) => s.trim()) : [];
      this.wait = 3; this.home = el.closest("[data-slab]");
      this.layout();
    }
    cells() {
      const wide = this.el.clientWidth, max = parseFloat(getComputedStyle(this.el).getPropertyValue("--cell")) || 16, out = [];
      let cols = 0, rows = 0, cell = max;
      if (this.kind === "text") {
        const words = this.value.toUpperCase().split(/\s+/).map((w) => [...w].map((c) => (G[c] || G["?"]).split("/"))), size = (w) => w.reduce((n, g) => n + g[0].length + 1, -1);
        const longest = Math.max(...words.map(size), 1);
        cell = this.el.hasAttribute("data-fit") ? Math.min(wide / longest, innerHeight * 0.056, max > 20 ? max : 99) : Math.min(max, wide / longest);
        const limit = Math.max(longest, Math.floor(wide / cell + 0.01));
        let x = 0, y = 0, k = 0;
        for (const w of words) {
          if (x && x + size(w) > limit) { x = 0; y += 6; }
          for (const g of w) { pieces(g.flatMap((r, j) => [...r].flatMap((c, i) => (c === "#" ? [{ x: x + i, y: y + j }] : []))), ++k).forEach((c) => { c.c = this.el.hasAttribute("data-fit") ? -1 - Math.floor(hash(c.g, 5) * 60) : -k; out.push(c); }); x += g[0].length + 1; }
          cols = Math.max(cols, x - 1); x += 1; rows = y + 5;
        }
      } else if (this.kind === "picture") {
        const map = (PICTURES[this.value] || this.value).split("/");
        rows = map.length; cols = Math.max(...map.map((r) => r.length));
        const most = Math.max(cols, 9); cell = Math.min(max, wide / most);
        map.forEach((r, y) => [...r].forEach((c, x) => { if (c > "0" && c < "7") out.push({ x: x + (most - cols) / 2, y: y + Math.max(0, 9 - rows), c: +c, g: y }); }));
        cols = most; rows = Math.max(rows, 9);
      } else {
        const v = this.value.split(",").map(Number); rows = +this.el.dataset.rows || Math.max(...v); cols = v.length * 3 - 1; cell = Math.min(max, wide / cols);
        v.forEach((n, i) => { for (let y = 0; y < n; y++) for (let x = 0; x < 2; x++) out.push({ x: i * 3 + x, y: rows - 1 - y, c: 1 + (i % 6), g: i * 40 + y }); });
      }
      return { out, cols, rows, cell };
    }
    layout() {
      const { out, cols, rows, cell } = this.cells();
      this.cell = cell; this.cols = cols; this.rows = rows; this.width = this.el.clientWidth;
      this.el.style.height = `${rows * cell}px`;
      this.indent = this.kind === "text" ? 0 : (this.width - cols * cell) / 2;
      if (this.blocks.length !== out.length || !this.seen) this.blocks = out.map((c) => this.make(c)); else this.blocks.forEach((b, i) => Object.assign(b, { hx: out[i].x, hy: out[i].y }));
    }
    make(c) { return { i: this.count++, hx: c.x, hy: c.y, c: c.c, g: c.g, x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, lift: 0, mode: "rest", t: 0 }; }
    // blocks arrive using one of MOVES
    play(name) {
      const m = MOVES[name] || MOVES.drop, { blocks } = this;
      this.seen = true;
      if (STILL || theme.speed === 0) { blocks.forEach((b) => { b.mode = "rest"; b.x = b.y = b.z = b.rx = b.ry = b.rz = 0; b.s = 1; }); return; }
      const groups = [...new Set(blocks.map((b) => b.g))].map((g) => { const l = blocks.filter((b) => b.g === g); return [g, Math.max(...l.map((b) => b.hy)) * -100 + hash(g) * 260 + l[0].hx]; }).sort((a, b) => a[1] - b[1]).map((p) => p[0]), order = new Map(groups.map((g, i) => [g, i]));
      const gap = m.by === "piece" ? Math.min(m.gap, 1.3 / groups.length) : m.gap;
      blocks.forEach((b) => { b.mode = "in"; b.move = m; b.t = -(m.by === "piece" ? order.get(b.g) * gap : m.by === "x" ? (b.hx / this.cols) * gap + b.hy * 0.02 : m.by === "middle" ? Math.hypot(b.hx - this.cols / 2, b.hy - this.rows / 2) / this.cols * gap : hash(b.i, 2) * gap); });
    }
    // turn into something else, reusing the blocks that are already here
    set(value, move) {
      this.value = String(value);
      if (this.kind === "text") $(".words", this.el).textContent = this.value;
      if (this.kind === "picture") this.el.dataset.picture = this.value;
      if (this.kind === "chart") this.el.dataset.chart = this.value;
      if (!this.seen || move) { this.blocks = []; this.seen = false; this.layout(); if (move || this.el.isConnected) this.play(move || this.el.dataset.move); return; }
      const { out, cols, rows, cell } = this.cells(), old = SHUFFLE(this.blocks.filter((b) => b.mode !== "gone"), out.length), shift = cell / this.cell;
      const oldIndent = this.indent / this.cell;
      this.cell = cell; this.cols = cols; this.rows = rows; this.el.style.height = `${rows * cell}px`; this.indent = this.kind === "text" ? 0 : (this.width - cols * cell) / 2;
      const dx = oldIndent / shift - this.indent / cell;
      const next = SHUFFLE(out, 3).map((c, i) => {
        const from = old[i] || old[Math.floor(hash(i, 8) * old.length)], b = this.make(c);
        if (from) Object.assign(b, { x: from.hx + from.x - c.x + dx, y: from.hy + from.y - c.y, z: from.z, rx: from.rx, ry: from.ry, rz: from.rz, s: old[i] ? 1 : 0.01, was: from.c });
        return this.return(b, hash(i, 1) * 0.25);
      });
      old.slice(out.length).forEach((b) => { b.mode = "gone"; b.t = 0; next.push(b); });
      this.blocks = next;
    }
    return(b, delay = 0) { b.mode = "home"; b.t = -delay; b.from = [b.x, b.y, b.z, b.rx, b.ry, b.rz, b.s]; if (STILL) { b.mode = "rest"; b.x = b.y = b.z = b.rx = b.ry = b.rz = 0; b.s = 1; } return b; }
    // knock blocks over, from a point measured in blocks
    knock(px, py, reach = 99) {
      if (STILL) return;
      for (const b of this.blocks) {
        const dx = b.hx + b.x + 0.5 - px, dy = b.hy + b.y + 0.5 - py, d = Math.hypot(dx, dy) || 1;
        if (d > reach || b.mode === "in" || b.mode === "gone") continue;
        const k = 1 - (d / reach) * 0.6, f = (5 + Math.random() * 13) * k;
        Object.assign(b, { mode: "loose", t: 1.1 + Math.random() * 0.9, vx: (dx / d) * f + (Math.random() - 0.5) * 5, vy: (dy / d) * f + (Math.random() - 0.5) * 5, vz: (8 + Math.random() * 13) * k, wx: (Math.random() - 0.5) * 16, wy: (Math.random() - 0.5) * 16, wz: (Math.random() - 0.5) * 12 });
      }
    }
    step(dt, mx, my) {
      const p = { x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1 }, k = 1 - Math.exp(-dt * 14);
      if (this.list.length > 1 && (this.wait -= dt) < 0) { this.wait = 3.6; this.n = ((this.n || 0) + 1) % this.list.length; this.set(this.list[this.n]); }
      this.clock = (this.clock || 0) + dt;
      let gone = false;
      for (const b of this.blocks) {
        if (b.mode === "in") {
          b.t += dt; const u = clamp(b.t / b.move.time);
          p.x = p.y = p.z = p.rx = p.ry = p.rz = 0; p.s = 1;
          b.move.at(b, u, p); Object.assign(b, p);
          if (u === 1) { b.mode = "rest"; b.x = b.y = b.z = b.rx = b.ry = b.rz = 0; b.s = 1; }
        } else if (b.mode === "loose") {
          b.vz -= dt * 42; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.rx += b.wx * dt; b.ry += b.wy * dt; b.rz += b.wz * dt;
          if (b.z < 0) { b.z = 0; b.vz = Math.abs(b.vz) * 0.42; b.vx *= 0.7; b.vy *= 0.7; b.wx *= 0.6; b.wy *= 0.6; b.wz *= 0.6; if (b.vz < 1.5) { b.vz = 0; for (const a of ["rx", "ry"]) b[a] += (Math.round(b[a] / (Math.PI / 2)) * (Math.PI / 2) - b[a]) * k; b.wx = b.wy = 0; } }
          if ((b.t -= dt) < 0) { for (const a of ["rx", "ry", "rz"]) b[a] = Math.atan2(Math.sin(b[a]), Math.cos(b[a])); this.return(b); }
        } else if (b.mode === "home") {
          b.t += dt; const u = clamp(b.t / 0.65), e = u * u * (3 - 2 * u), f = b.from;
          b.x = f[0] * (1 - e); b.y = f[1] * (1 - e); b.z = f[2] * (1 - e) + Math.sin(e * Math.PI) * 2.4; b.rx = f[3] * (1 - e); b.ry = f[4] * (1 - e) + (e < 1 && b.was ? e * Math.PI * 2 : 0); b.rz = f[5] * (1 - e); b.s = lerp(f[6], 1, clamp(e * 1.6));
          if (e > 0.5) b.was = 0;
          if (u === 1) { b.mode = "rest"; b.x = b.y = b.z = b.rx = b.ry = b.rz = 0; }
        } else if (b.mode === "gone") { b.t += dt * 3; b.s = Math.max(0.01, 1 - b.t); if (b.t > 1) gone = true; }
        let up = 0;
        if (b.mode === "rest") {
          const d = (b.hx + 0.5 - mx) ** 2 + (b.hy + 0.5 - my) ** 2; up = Math.exp(-d / 5) * 1.05;
          if (this.kind === "picture" && !STILL) up += Math.exp(-((((this.clock * 5) % 26) - (b.hx + b.hy) * 0.7) ** 2)) * 0.7;
        }
        b.lift += (up - b.lift) * k;
      }
      if (gone) this.blocks = this.blocks.filter((b) => b.mode !== "gone" || b.t <= 1);
    }
  }

  /* ---------- the page's stage ---------- */
  let page, W = 1, H = 1, over = 0, quality = 1, doc = 1, S = 56, cols = 0, x0 = 0, high = new Float32Array(0), tint = new Float32Array(0), t = 0, last = 0, frames = 0, slow = 0, born = 0, top = 0;
  const D = 1500, OY = -0.42, mouse = { x: -9999, y: -9999 }, rings = [];
  let slabs = [], areas = [];
  const PANEL = 58, KEY = 26;

  function measure() {
    doc = document.documentElement.scrollHeight;
    areas = $$("[data-floor]").filter((el) => el !== root).map((el) => { const r = el.getBoundingClientRect(); return [r.top + scrollY, r.bottom + scrollY, el.dataset.floor]; });
    const n = cols * Math.ceil(doc / S + 4);
    if (high.length < n) { const h = new Float32Array(n + cols * 40).fill(-140), c = new Float32Array(n + cols * 40); h.set(high); c.set(tint); high = h; tint = c; }
  }
  function resize() {
    W = root.clientWidth; over = Math.round(innerHeight * 0.14); H = innerHeight + over * 2;
    const size = clamp(theme.size, 28, 140) * (W < 700 ? 0.78 : 1);
    if (size !== S || cols !== Math.ceil(W / size) + 2) { S = size; cols = Math.ceil(W / S) + 2; x0 = (W - cols * S) / 2; high = new Float32Array(0); tint = new Float32Array(0); born = 0; }
    page.resize(W, H, quality);
    page.canvas.style.width = `${W}px`; page.canvas.style.height = `${H}px`;
    clusters.forEach((c) => { if (Math.abs(c.width - c.el.clientWidth) > 1 || c.el.hasAttribute("data-fit")) c.layout(); });
    measure();
  }
  const floorAt = (y) => { if (theme.floor !== "mixed") return FLOORS[theme.floor] || FLOORS.swell; for (const a of areas) if (y >= a[0] && y < a[1]) return FLOORS[a[2]] || FLOORS.swell; return FLOORS.swell; };

  function frame(ts) {
    requestAnimationFrame(frame);
    const raw = ts - last, dt = Math.min(0.05, raw / 1000);
    last = ts;
    if (document.hidden) return;
    if (frames++ > 60 && raw < 200) { slow = slow * 0.95 + raw * 0.05; if (slow > 25 && quality > 0.45) { quality *= 0.82; frames = 0; slow = 16; resize(); } }
    if (frames % 20 === 0) measure();
    const pace = STILL ? 0 : dt * theme.speed, ease = (r) => (STILL ? 1 : 1 - Math.exp(-dt * r));
    t += pace; born += dt;
    blend(ease(6));
    top = clamp(scrollY - over, 0, Math.max(0, doc - H));
    page.canvas.style.transform = `translateY(${top}px)`;
    const shift = scrollY - top, cx = W / 2, cy = shift + innerHeight / 2, flat = (sx, sy, z) => { const w = 1 - z / D; return [sx * w + z * (cx / D), sy * w - z * (OY - cy / D), w]; };
    page.clear();

    // panels and keys: real blocks, placed so their top face sits exactly behind the HTML
    const holes = [];
    for (const s of slabs) {
      const r = s.el.getBoundingClientRect(), y = r.top + shift;
      s.on = r.width > 0 && y < H + 90 && y + r.height > -90;
      const a = s.el.classList.contains("in") ? 1 : 0;
      s.a = STILL ? 1 : s.a + (a - s.a) * ease(7);
      if (!s.on) continue;
      const inside = s.parent && s.parent.on ? s.parent : null, show = inside ? inside.a : s.a, low = inside ? inside.z : 0;
      let deep = s.key ? KEY : PANEL;
      if (s.key) { const down = s.el.matches(":active") || s.el.getAttribute("aria-pressed") === "true" || s.el.getAttribute("aria-selected") === "true"; deep = down ? 9 : s.el.matches(":hover, :focus-visible") ? KEY + 8 : KEY; if (s.el.disabled) deep = 6; }
      s.d += (deep - s.d) * ease(20);
      s.z = low + s.d * (s.key ? 1 : 1) * outBack(clamp(show)) - (1 - show) * 30;
      if (show < 0.02) continue;
      const [x, yy, w] = flat(r.left + r.width / 2, y + r.height / 2, s.z), foot = inside ? low - 3 : -24;
      page.box(x, yy, (s.z + foot) / 2, (r.width / 2) * w, (r.height / 2) * w, (s.z - foot) / 2, s.piece ? pal.pieces[s.piece - 1] : pal.slab, { r: s.key ? 11 : 15 });
      if (!inside) holes.push([r.left - S * 0.42, y - S * 0.42, r.right + S * 0.42, y + r.height + S * 0.5]);
    }
    // headings, pictures and charts
    clusters.forEach((c) => {
      const r = c.el.getBoundingClientRect(), y = r.top + shift;
      if (!r.width || y > H + 80 || y + r.height < -80) return;
      const home = c.home && slabs.find((s) => s.el === c.home);
      if (!c.seen && r.top < innerHeight * 0.88 && r.bottom > 0 && (!home || home.a > 0.8) && born > 0.35) c.play(c.el.dataset.move);
      const z0 = home ? home.z - 1 : 6, { cell } = c, left = r.left + c.indent;
      if (!home) holes.push([r.left - S * 0.6, y - S * 0.5, Math.min(r.right, left + c.cols * cell) + S * 0.6, y + r.height + S * 1.3]);
      if (!c.seen) return;
      c.step(STILL ? 0 : dt * Math.max(theme.speed, 0.3), (mouse.x - left) / cell, (mouse.y + shift - y) / cell);
      const good = home ? pal.onSlab : pal.onFloor, own = +c.el.dataset.piece || 0, half = cell / 2 - 0.35;
      for (const b of c.blocks) {
        if (b.mode === "in" && b.t < 0) continue;
        const [x, yy, w] = flat(left + (b.hx + b.x + 0.5) * cell, y + (b.hy + b.y + 0.5) * cell, z0 + cell * 0.8), h = half * w * b.s, id = b.was || b.c;
        page.box(x, yy, z0 + half + (b.z + b.lift) * cell, h, h, h, pal.pieces[own ? own - 1 : id < 0 ? good[-id % good.length] : id - 1], { r: cell * 0.13, face: 1, q: b.rx || b.ry || b.rz ? Stage.turn(b.rx, b.ry, b.rz) : undefined });
      }
    });
    // the floor
    const first = Math.max(0, Math.floor(top / S) - 1), end = Math.ceil((top + H) / S) + 2, o = { cols, rows: Math.ceil(innerHeight / S), row: Math.floor(scrollY / S) }, half = S / 2 - 0.7;
    for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 1.6) rings.splice(i, 1);
    for (let j = first; j < end; j++) {
      const py = (j + 0.5) * S, y = py - top, make = floorAt(py);
      for (let i = 0; i < cols; i++) {
        const x = x0 + (i + 0.5) * S, n = j * cols + i;
        if (n >= high.length) continue;
        o.h = 14; o.c = 0; o.rx = 0; o.fast = false;
        make(i, j, t, o);
        const d2 = (x - mouse.x) ** 2 + (y - mouse.y - shift) ** 2;
        o.h += 22 * Math.exp(-d2 / (S * S * 3.2));
        for (const g of rings) { const d = Math.hypot(x - g.x, py - g.y) / S; o.h += Math.exp(-((d - g.t * 9) ** 2) * 0.5) * 38 * (1 - g.t / 1.6); }
        for (const q of holes) if (x > q[0] && x < q[2] && y > q[1] && y < q[3]) { o.h = 1; o.c = 0; o.rx = 0; break; }
        if (born > 0.02 + (Math.hypot(x - W / 2, y - shift - innerHeight / 2) / 1700)) high[n] += (o.h - high[n]) * ease(o.fast ? 13 : 7);
        if (o.c) tint[n] = o.c; else if (tint[n] > 0) tint[n] = 0;
        const v = 0.955 + hash(i, j, 1) * 0.07, c = tint[n] ? pal.pieces[tint[n] - 1] : null, g = pal.floor;
        page.box(x, y, high[n] - half, half, half, half, c || [g[0] * v, g[1] * v, g[2] * v], { r: S * 0.09, face: 1, q: o.rx ? Stage.turn(o.rx, 0, 0) : undefined });
      }
    }
    page.render({ matrix: Stage.view({ W, H, cx, cy, D, oy: OY }), bounds: [-120, -120, W + 240, H + 240], unit: Math.max(S, 34), face: FACES.indexOf(theme.face), bounce: pal.floor, back: pal.gap, low: -60 });
  }

  function blend(k) {
    const to = paint.lin, mix = (a, b) => a.forEach((v, i) => { a[i] = v + (b[i] - v) * k; });
    for (const n of ["floor", "gap", "slab", "screen"]) mix(pal[n], to[n]);
    pal.pieces.forEach((p, i) => mix(p, to.pieces[i]));
    pal.onFloor = to.onFloor; pal.onSlab = to.onSlab; pal.onScreen = to.onScreen;
  }

  /* ---------- wipes between places ---------- */
  const WIPES = {
    stack: { in: 0.75, out: 0.6, order: (i, j, c, r) => ((r - 1 - j) / r) * 0.62 + hash(i, j) * 0.38 * (1 / r) * 4, enter(u, o, H) { o.y = -(1 - u * u) * H; }, leave(u, o) { o.s = 1 - u; o.flash = u < 0.5 ? 0.9 : 0; }, back: (i, j, c, r) => (j / r) * 0.75 + (Math.abs(i - c / 2) / c) * 0.4 },
    flip: { in: 0.7, out: 0.7, order: (i, j, c, r) => (i + j) / (c + r), enter(u, o) { o.rx = (1 - u) * 2.6; o.s = clamp(u * 1.6); }, leave(u, o) { o.rx = -u * 2.6; o.s = 1 - u; } },
    spiral: { in: 0.9, out: 0.7, order(i, j, c, r) { let a = 0, b = 0, n = 0, x1 = c - 1, y1 = r - 1; while (a <= x1 && b <= y1) { if (j === b) return (n + i - a) / (c * r); n += x1 - a + 1; if (i === x1) return (n + j - b - 1) / (c * r); n += y1 - b; if (j === y1) return (n + x1 - i - 1) / (c * r); n += x1 - a; if (i === a) return (n + y1 - j - 1) / (c * r); n += y1 - b - 1; a++; b++; x1--; y1--; } return 1; }, enter(u, o) { o.s = outBack(u); o.rz = (1 - u) * 2; }, leave(u, o) { o.s = 1 - u; o.rz = u * 2; } },
    shutter: { in: 0.65, out: 0.65, order: (i, j, c, r) => (j / r) * 0.6, enter(u, o, H, W, j) { o.x = (1 - outCubic(u)) * W * (j % 2 ? 1.1 : -1.1); }, leave(u, o, H, W, j) { o.x = u * u * W * (j % 2 ? -1.1 : 1.1); } },
    none: null,
  };
  const Wipe = (() => {
    let stage, busy = false;
    function run(action, half) {
      const w = WIPES[theme.wipe];
      if (busy) return;
      if (!w || STILL || !page?.ok) { action?.(); return; }
      if (!stage) { const c = Object.assign(document.createElement("canvas"), { className: "wipe" }); c.setAttribute("aria-hidden", "true"); document.body.append(c); stage = new Stage(c, { alpha: true }); }
      if (!stage.ok) { action?.(); return; }
      busy = true;
      const { canvas } = stage, vw = innerWidth, vh = innerHeight;
      canvas.style.display = "block";
      stage.resize(vw, vh, 0.8, 2.6e6);
      const c = Math.max(5, Math.min(14, Math.round(vw / 105))), cs = vw / c, r = Math.ceil(vh / cs) + 1, y0 = (vh - r * cs) / 2 + cs * 0.12, salt = Math.random() * 99;
      const list = []; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) list.push({ i, j, a: w.order(i, j, c, r), b: (w.back || w.order)(i, j, c, r), p: Math.floor(hash(i, j, salt) * 6) });
      let phase = half === "out" ? 1 : 0, start = 0, hold = 0;
      const tick = (now) => {
        start ||= now;
        const len = phase ? w.out : w.in, T = (now - start) / 1000, full = phase === 0 && T >= len + 0.3;
        stage.clear();
        for (const b of list) {
          const u = clamp((T - (phase ? b.b : b.a) * len * 0.72) / (len * 0.42)), o = { x: 0, y: 0, s: 1, rx: 0, rz: 0, flash: 0 };
          if (phase ? u === 1 : u === 0) continue;
          (phase ? w.leave : w.enter)(u, o, vh + cs, vw, b.j);
          const s = Math.max(o.s, 0.001) * cs * 0.5;
          stage.box((b.i + 0.5) * cs + o.x, y0 + (b.j + 0.5) * cs + o.y, 0, s, s, s, pal.pieces[b.p], { r: cs * 0.09, face: 1, flash: o.flash, q: o.rx || o.rz ? Stage.turn(o.rx, 0, o.rz) : undefined });
        }
        stage.render({ matrix: Stage.view({ W: vw, H: vh, oy: -0.1 }), bounds: [-cs, -cs, vw + cs * 2, vh + cs * 2], unit: cs * 0.7, face: FACES.indexOf(theme.face), bounce: pal.floor, back: full ? pal.pieces[0] : null, low: -200 });
        if (full) { hold++; if (hold === 1) { action?.(); if (half === "in") return; } if (hold > 3) { phase = 1; start = now; } }
        else if (phase && T > len * 1.2 + 0.1) { busy = false; canvas.style.display = "none"; return; }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    return { run };
  })();
  function go(id) {
    const el = id === "#" || id === "" ? document.body : $(id);
    if (!el) return;
    const land = () => { root.style.scrollBehavior = "auto"; el === document.body ? scrollTo(0, 0) : el.scrollIntoView(); root.style.scrollBehavior = ""; if (el !== document.body) { el.tabIndex = -1; el.focus({ preventScroll: true }); } history.replaceState(null, "", id); };
    if (Math.abs(el.getBoundingClientRect().top) < 60) return;
    Wipe.run(land);
  }

  /* ---------- navigation: one list of links, three ways to show it ---------- */
  function buildNav(nav) {
    const links = $$("ul a", nav), spots = links.map((a) => $(a.getAttribute("href"))).filter(Boolean), list = $("ul", nav);
    if (!links.length) return;
    links.forEach((a, i) => { a.dataset.piece = 1 + (i % 6); a.style.setProperty("--i", i); });
    // munch: a corridor of dots
    const lane = document.createElement("div"); lane.className = "lane"; list.before(lane); lane.append(list);
    const c = document.createElement("canvas"); c.setAttribute("aria-hidden", "true"); lane.append(c);
    const x = c.getContext("2d");
    // cube: rolls to the name of where you are, and opens the big menu
    const cube = document.createElement("button"); cube.type = "button"; cube.className = "cube-nav"; cube.setAttribute("aria-haspopup", "dialog");
    cube.innerHTML = `<span class="cube">${"<i></i>".repeat(4)}</span><span class="sr">Open the menu</span>`; nav.append(cube);
    const menu = document.createElement("dialog"); menu.className = "menu"; menu.dataset.flat = ""; menu.setAttribute("aria-label", "Menu");
    menu.innerHTML = `<div class="menu-grid">${links.map((a, i) => `<a class="btn" data-piece="${1 + (i % 6)}" style="--i:${i}" href="${a.getAttribute("href")}">${a.textContent}</a>`).join("")}<button type="button" class="btn" style="--i:${links.length}">Close</button></div>`;
    document.body.append(menu);
    cube.addEventListener("click", () => menu.showModal());
    menu.addEventListener("click", (e) => { if (e.target === menu || e.target.closest("a, button")) menu.close(); });
    let now = -1, roll = 0, px = 0, dir = 1, still = 0, chomp = 0, old = 0;
    const faces = $$("i", cube);
    const show = (i) => {
      if (i === now) return;
      const down = i > now; links[now]?.removeAttribute("aria-current"); now = i;
      links[i]?.setAttribute("aria-current", "true");
      roll += down ? 1 : -1;
      const f = ((roll % 4) + 4) % 4; faces[f].textContent = i < 0 ? $(".brand", nav)?.textContent || "Menu" : links[i].textContent; faces[f].dataset.piece = i < 0 ? 1 : 1 + (i % 6);
      cube.style.setProperty("--roll", roll);
    };
    show(-1); faces[((roll % 4) + 4) % 4].textContent = $(".brand", nav)?.textContent || "Menu"; faces[((roll % 4) + 4) % 4].dataset.piece = 1;
    const tick = (ts) => {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, (ts - old) / 1000); old = ts;
      const y = scrollY + innerHeight * 0.42, tops = spots.map((s) => s.getBoundingClientRect().top + scrollY);
      let i = -1; while (i < tops.length - 1 && tops[i + 1] <= y) i++;
      if (i !== now || roll === 0) show(i);
      if (theme.nav !== "munch") return;
      const mid = (k) => (k < 0 ? 18 : k >= links.length ? list.scrollWidth - 8 : links[k].offsetLeft + links[k].offsetWidth / 2), from = i < 0 ? innerHeight * 0.42 : tops[i], end = tops[i + 1] ?? doc;
      const goal = lerp(mid(i), mid(i + 1), clamp((y - from) / (end - from))), k = STILL ? 1 : 1 - Math.exp(-dt * 7), move = (goal - px) * k;
      px += move;
      if (Math.abs(move) > 0.12) { dir = Math.sign(move); still = 0; chomp += Math.abs(move) * 0.11 + dt * 9; } else still += dt;
      if (lane.scrollWidth > lane.clientWidth + 2 && still < 0.3) lane.scrollLeft = px - lane.clientWidth / 2;
      const w = list.scrollWidth, h = 26, q = Math.min(devicePixelRatio || 1, 2);
      if (c.width !== Math.round(w * q)) { c.width = Math.round(w * q); c.height = h * q; c.style.width = `${w}px`; }
      x.setTransform(q, 0, 0, q, 0, 0); x.clearRect(0, 0, w, h);
      const v = (n) => paint.vars[n], dot = (a, s) => { x.beginPath(); x.roundRect(a - s / 2, h / 2 - s / 2, s, s, s * 0.28); x.fill(); };
      x.fillStyle = "#fff"; for (let a = 16; a < w - 6; a += 15) if (a > px + 6 && !links.some((_, n) => Math.abs(mid(n) - a) < 13)) { x.globalAlpha = 0.75; dot(a, 4); }
      x.globalAlpha = 1; links.forEach((_, n) => { if (mid(n) > px + 8) { x.fillStyle = v(`--c${pal.onScreen[n % pal.onScreen.length] + 1}`); dot(mid(n), 11); } });
      // the grump that never quite catches you
      const gx = px - dir * (34 + Math.min(still, 3) * 8), hop = still > 0.2 ? 0 : Math.abs(Math.sin(chomp * 0.5)) * 2;
      if (gx > -14) { x.fillStyle = v(`--c${pal.onScreen[1 % pal.onScreen.length] + 1}`); x.beginPath(); x.roundRect(gx - 9, h / 2 - 9 - hop, 18, 18, 4); x.fill(); x.fillStyle = "#fff"; x.fillRect(gx - 6 + dir, h / 2 - 5 - hop, 5, 6); x.fillRect(gx + 1 + dir, h / 2 - 5 - hop, 5, 6); x.fillStyle = "#17121f"; x.fillRect(gx - 5 + dir * 2, h / 2 - 3 - hop, 3, 4); x.fillRect(gx + 2 + dir * 2, h / 2 - 3 - hop, 3, 4); }
      const open = still > 0.25 ? 0.1 : Math.abs(Math.sin(chomp)) * 0.62;
      x.save(); x.translate(px, h / 2); x.scale(dir, 1); x.fillStyle = v(`--c${pal.onScreen[0] + 1}`);
      for (const s of [-1, 1]) { x.save(); x.translate(-10, 0); x.rotate(s * open * 0.7); x.beginPath(); x.roundRect(0, s < 0 ? -11 : -0.5, 21, 11.5, s < 0 ? [5, 5, 1, 1] : [1, 1, 5, 5]); x.fill(); if (s < 0) { x.fillStyle = "#fff"; x.fillRect(9, -8.5, 5, 5); x.fillStyle = "#17121f"; x.fillRect(11, -7.5, 3, 3.5); x.fillStyle = v(`--c${pal.onScreen[0] + 1}`); } x.restore(); }
      x.restore();
    };
    requestAnimationFrame(tick);
  }

  /* ---------- parts ---------- */
  function toast(text, piece = 2) {
    let box = $(".toasts"); if (!box) { box = Object.assign(document.createElement("div"), { className: "toasts" }); box.setAttribute("role", "status"); document.body.append(box); }
    const el = Object.assign(document.createElement("p"), { className: "toast", textContent: text }); el.dataset.piece = piece; box.append(el);
    setTimeout(() => { el.classList.add("bye"); setTimeout(() => el.remove(), 350); }, 4200);
  }
  const PARTS = {
    'input[type="range"]'(i) { const f = () => i.style.setProperty("--at", (i.value - i.min) / ((i.max || 100) - i.min)); i.addEventListener("input", f); i.addEventListener("sync", f); f(); },
    "[data-tabs]"(box) {
      const tabs = $$('[role="tab"]', box), panels = tabs.map((x) => document.getElementById(x.getAttribute("aria-controls")));
      const pick = (n, focus) => { tabs.forEach((x, k) => { x.setAttribute("aria-selected", k === n); x.tabIndex = k === n ? 0 : -1; if (panels[k]) panels[k].hidden = k !== n; }); if (focus) tabs[n].focus(); };
      tabs.forEach((x, n) => { x.addEventListener("click", () => pick(n)); x.addEventListener("keydown", (e) => { const s = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (s) { e.preventDefault(); pick((n + s + tabs.length) % tabs.length, true); } }); });
      pick(Math.max(0, tabs.findIndex((x) => x.getAttribute("aria-selected") === "true")));
    },
    "[data-cube]"(box) { // four faces, turned by two buttons
      const cube = $(".solid", box), faces = $$(".solid > *", box), [prev, next] = $$("[data-turn]", box), n = faces.length; let k = 0;
      const turn = (d) => { k += d; cube.style.setProperty("--k", k); const now = ((k % n) + n) % n; faces.forEach((f, i) => { f.inert = i !== now; f.setAttribute("aria-hidden", i !== now); }); };
      faces.forEach((f, i) => f.style.setProperty("--n", i)); prev.addEventListener("click", () => turn(-1)); next.addEventListener("click", () => turn(1)); turn(0);
    },
    "[data-meter]"(m) { // a row of blocks. When it's full, it clears
      const n = +m.dataset.cells || 10; m.setAttribute("role", "progressbar"); m.setAttribute("aria-valuemin", 0); m.setAttribute("aria-valuemax", 100); m.innerHTML = "<i></i>".repeat(n);
      m.fill = (v) => { m.dataset.meter = v; m.setAttribute("aria-valuenow", v); $$("i", m).forEach((b, i) => b.classList.toggle("on", i < Math.round((v / 100) * n))); m.classList.toggle("full", v >= 100); };
      m.fill(+m.dataset.meter || 0);
    },
    "[data-count]"(box) { const i = $("input", box), [a, b] = $$("button", box), f = (d) => () => { d < 0 ? i.stepDown() : i.stepUp(); i.dispatchEvent(new Event("input", { bubbles: true })); }; a.addEventListener("click", f(-1)); b.addEventListener("click", f(1)); },
    "[data-avatar]"(el) { // a face made from a name
      const name = el.dataset.avatar, s = [...name].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7), r = (n) => hash(s, n), hat = Math.floor(r(1) * 4), mouth = Math.floor(r(2) * 3), a = 1 + Math.floor(r(3) * 6), b = 1 + ((a + 1 + Math.floor(r(4) * 4)) % 6);
      const px = (x, y, w, h, f) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`;
      el.setAttribute("role", "img"); el.setAttribute("aria-label", name); el.dataset.piece = a;
      el.innerHTML = `<svg viewBox="0 0 8 8" shape-rendering="crispEdges">${hat === 0 ? px(0, 0, 8, 2, `var(--c${b})`) : hat === 1 ? px(1, 0, 6, 1, `var(--c${b})`) + px(0, 1, 2, 2, `var(--c${b})`) + px(6, 1, 2, 2, `var(--c${b})`) : hat === 2 ? px(2, 0, 4, 1, `var(--c${b})`) + px(0, 1, 8, 1, `var(--c${b})`) : px(0, 0, 3, 2, `var(--c${b})`)}${px(1, 3, 2, 2, "#fff")}${px(5, 3, 2, 2, "#fff")}${px(2, r(5) > 0.5 ? 3 : 4, 1, 1, "#17121f")}${px(r(6) > 0.3 ? 6 : 5, r(5) > 0.5 ? 3 : 4, 1, 1, "#17121f")}${mouth === 0 ? px(2, 6, 4, 1, "#17121f") : mouth === 1 ? px(3, 6, 2, 1, "#17121f") : px(2, 6, 4, 1, "#17121f") + px(5, 5, 1, 1, "#17121f")}</svg>`;
    },
    "[data-toast]"(b) { b.addEventListener("click", () => toast(b.dataset.toast, b.dataset.piece)); },
    "[data-open]"(b) { b.addEventListener("click", () => $(b.dataset.open)?.showModal()); },
    "[data-play]"(b) { b.addEventListener("click", () => { const c = clusters.get($(b.dataset.on)); if (!c) return; if (b.dataset.play === "knock") c.knock(c.cols / 2, c.rows / 2); else c.play(b.dataset.play); }); },
    "form[data-thanks]"(f) { f.addEventListener("submit", (e) => { e.preventDefault(); toast(f.dataset.thanks); f.reset(); $$('input[type="range"]', f).forEach((i) => i.dispatchEvent(new Event("sync"))); }); },
    ".nav": buildNav,
  };
  const started = new WeakMap(), arrive = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); arrive.unobserve(e.target); } }), { rootMargin: "0px 0px -9% 0px" });
  // run again on any HTML you add later: Blockhead.start(element)
  function start(scope = document) {
    for (const q in PARTS) $$(q, scope).forEach((el) => { const d = started.get(el) || new Set(); if (!d.has(q)) { d.add(q); started.set(el, d); PARTS[q](el); } });
    if (!page?.ok) return;
    $$(".panel, .btn", scope).forEach((el) => { if (!el.closest("[data-flat]") && !el.dataset.slab) { el.dataset.slab = el.classList.contains("btn") ? "key" : "panel"; arrive.observe(el); } });
    slabs = $$("[data-slab]").map((el) => slabs.find((s) => s.el === el) || { el, key: el.dataset.slab === "key", piece: +el.dataset.piece || 0, a: 0, d: 0, z: 0 });
    slabs.forEach((s) => { const p = s.el.parentElement?.closest("[data-slab]"); s.parent = p ? slabs.find((o) => o.el === p) : null; });
    slabs.sort((a, b) => a.key - b.key);
    $$("[data-blocks], [data-picture], [data-chart]", scope).forEach((el) => { if (!clusters.has(el)) clusters.set(el, new Cluster(el)); });
    measure();
  }

  /* ---------- theme ---------- */
  function set(next = {}) {
    for (const k in next) if (k in DEFAULTS) theme[k] = parse(k, next[k]);
    paint = Paint.mix(theme);
    if (!pal) pal = structuredClone(paint.lin);
    for (const k in paint.vars) root.style.setProperty(k, paint.vars[k]);
    root.style.colorScheme = paint.dark ? "dark" : "light";
    root.dataset.nav = theme.nav;
    root.classList.toggle("dark", paint.dark);
    if (page?.ok && "size" in next) resize();
    document.dispatchEvent(new CustomEvent("blockhead", { detail: theme }));
  }

  document.addEventListener("DOMContentLoaded", () => {
    const wrap = document.createElement("div"), canvas = document.createElement("canvas");
    wrap.className = "stage"; wrap.setAttribute("aria-hidden", "true"); wrap.append(canvas); document.body.prepend(wrap);
    page = new Stage(canvas);
    root.classList.add(page.ok ? "gl" : "no-gl");
    set();
    start();
    if (page.ok) { resize(); addEventListener("resize", resize); requestAnimationFrame((ts) => { last = ts; frame(ts); }); document.fonts.ready.then(resize); }
    addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    document.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    addEventListener("pointerdown", (e) => {
      if (e.target.closest("a, button, input, select, textarea, label, summary, canvas, dialog, .panel, [data-flat]")) return;
      const el = e.target.closest("[data-blocks], [data-picture]"), c = el && clusters.get(el);
      if (c) { const r = el.getBoundingClientRect(); c.knock((e.clientX - r.left - c.indent) / c.cell, (e.clientY - r.top) / c.cell, el.hasAttribute("data-fit") ? 9 : 14); }
      rings.push({ x: e.clientX, y: e.clientY + scrollY, t: 0 });
    });
    // links get a wipe, whether they go down the page or to another one
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]"); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute("download")) return;
      const href = a.getAttribute("href");
      if (href.startsWith("#")) { e.preventDefault(); go(href); } else if (/^[^:]+\.html?([?#].*)?$/.test(href)) { e.preventDefault(); try { sessionStorage.setItem("blockhead-wipe", "1"); } catch { /* private window */ } Wipe.run(() => { location.href = href; }, "in"); }
    });
    try { if (sessionStorage.getItem("blockhead-wipe")) { sessionStorage.removeItem("blockhead-wipe"); Wipe.run(null, "out"); } } catch { /* private window */ }
  });

  return { theme, set, start, go, toast, DEFAULTS, FACES, NAVS, FLOORS, WIPES, MOVES, PICTURES, still: STILL, hash, clamp, lerp, wipe: (f) => Wipe.run(f), cluster: (el) => clusters.get(typeof el === "string" ? $(el) : el), get pal() { return pal; }, get lowest() { return paint.lowest; } };
})();
