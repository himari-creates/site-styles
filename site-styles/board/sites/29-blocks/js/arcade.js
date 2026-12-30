/* Blockhead: the arcade. Put <div data-arcade="stack,munch,wobble"></div> anywhere.
   Each game plays itself until someone presses Play. */
(() => {
  const { clamp, lerp, still: STILL } = Blockhead, rand = (n) => Math.floor(Math.random() * n), INK = [0.012, 0.009, 0.02], WHITE = [0.95, 0.95, 0.97];
  const pieceColour = (i) => { const p = Blockhead.pal; return p.pieces[p.onScreen[i % p.onScreen.length]]; };
  const tone = (c, k) => c.map((v) => Math.min(1, v * k));

  // bits that fly off
  class Bits {
    list = [];
    add(x, y, z, s, c, f = 1) { if (this.list.length < 260) this.list.push({ x, y, z, s, c, vx: (Math.random() - 0.5) * 320 * f, vy: (Math.random() - 0.5) * 320 * f, vz: (120 + Math.random() * 340) * f, r: [0, 0, 0], w: [0, 0, 0].map(() => (Math.random() - 0.5) * 16), life: 1.1 + Math.random() * 0.5 }); }
    step(dt) { for (const b of this.list) { b.vz -= dt * 1000; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.z < b.s && b.vz < 0) { b.z = b.s; b.vz *= -0.45; b.vx *= 0.7; b.vy *= 0.7; } b.r = b.r.map((v, i) => v + b.w[i] * dt); b.life -= dt; } this.list = this.list.filter((b) => b.life > 0); }
    draw(S) { for (const b of this.list) { const s = b.s * clamp(b.life * 3); S.box(b.x, b.y, b.z, s, s, s, b.c, { q: Stage.turn(...b.r), face: 1 }); } }
  }

  /* ---------- Stack: falling pieces ---------- */
  const SHAPES = [[4, 0, 1, 1, 1, 2, 1, 3, 1], [2, 0, 0, 1, 0, 0, 1, 1, 1], [3, 1, 0, 0, 1, 1, 1, 2, 1], [3, 1, 0, 2, 0, 0, 1, 1, 1], [3, 0, 0, 1, 0, 1, 1, 2, 1], [3, 0, 0, 0, 1, 1, 1, 2, 1], [3, 2, 0, 0, 1, 1, 1, 2, 1]].map(([n, ...c]) => { const turns = [[]]; for (let i = 0; i < 8; i += 2) turns[0].push([c[i], c[i + 1]]); for (let k = 1; k < 4; k++) turns.push(turns[k - 1].map(([x, y]) => [n - 1 - y, x])); return turns; });
  class Stack {
    static title = "Stack"; static how = "Fill a row and it's gone. Reach the top and so are you."; static keys = "Arrows move and turn. Space drops.";
    W = 560; H = 680; C = 30; ox = 80; oy = 44;
    constructor(demo) { this.demo = demo; this.grid = Array.from({ length: 20 }, () => Array(10).fill(-1)); this.fall = Array(20).fill(0); this.bits = new Bits(); this.bag = []; this.next = [this.draw7(), this.draw7(), this.draw7()]; this.score = 0; this.lines = 0; this.t = 0; this.lock = 0; this.spawn(); }
    get info() { return `Level ${this.level + 1}`; }
    get level() { return Math.floor(this.lines / 8); }
    draw7() { if (!this.bag.length) { this.bag = [0, 1, 2, 3, 4, 5, 6]; for (let i = 6; i > 0; i--) { const j = rand(i + 1); [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]]; } } return this.bag.pop(); }
    free(k, r, x, y) { return SHAPES[k][r].every(([a, b]) => x + a >= 0 && x + a < 10 && y + b < 20 && (y + b < 0 || this.grid[y + b][x + a] < 0)); }
    spawn() {
      this.k = this.next.shift(); this.next.push(this.draw7()); this.r = 0; this.x = this.k === 1 ? 4 : 3; this.y = -1; this.vx = this.x; this.vy = this.y - 1; this.vr = 0; this.lock = 0; this.used = false;
      if (!this.free(this.k, 0, this.x, this.y)) { this.over = true; this.grid.forEach((row, j) => row.forEach((c, i) => { if (c >= 0 && Math.random() < 0.6) { this.bits.add(this.ox + (i + 0.5) * this.C, this.oy + (j + 0.5) * this.C, 30, 13, pieceColour(c)); row[i] = -1; } })); }
      if (this.demo) this.plan();
    }
    plan() { // try every landing place and keep the tidiest
      let best = 1e9;
      for (let r = 0; r < 4; r++) for (let x = -2; x < 10; x++) {
        if (!this.free(this.k, r, x, this.y)) continue;
        let y = this.y; while (this.free(this.k, r, x, y + 1)) y++;
        const g = this.grid.map((row) => [...row]); SHAPES[this.k][r].forEach(([a, b]) => { if (y + b >= 0) g[y + b][x + a] = 1; });
        let holes = 0, sum = 0, rough = 0, prev = null, full = g.filter((row) => row.every((c) => c >= 0)).length;
        for (let i = 0; i < 10; i++) { let h = 0; for (let j = 0; j < 20; j++) { if (g[j][i] >= 0) h = Math.max(h, 20 - j); else if (h) holes++; } sum += h; if (prev !== null) rough += Math.abs(h - prev); prev = h; }
        const v = holes * 7 + sum * 0.5 + rough * 0.35 - full * 8; if (v < best) { best = v; this.goal = [r, x]; }
      }
      this.think = 0.2;
    }
    move(d) { if (this.free(this.k, this.r, this.x + d, this.y)) { this.x += d; this.lock = 0; return true; } return false; }
    turn() { const r = (this.r + 1) % 4; for (const [a, b] of [[0, 0], [-1, 0], [1, 0], [0, -1], [-2, 0], [2, 0]]) if (this.free(this.k, r, this.x + a, this.y + b)) { this.r = r; this.x += a; this.y += b; this.vr = 1; this.lock = 0; return; } }
    down() { if (this.free(this.k, this.r, this.x, this.y + 1)) { this.y++; return true; } return false; }
    drop() { let n = 0; while (this.down()) n++; this.score += n * 2; this.shake = 6; this.land(); }
    land() {
      SHAPES[this.k][this.r].forEach(([a, b]) => { if (this.y + b >= 0) this.grid[this.y + b][this.x + a] = this.k; });
      const rows = this.grid.flatMap((row, j) => (row.every((c) => c >= 0) ? [j] : []));
      for (const j of rows) { this.grid[j].forEach((c, i) => { for (let n = 0; n < 2; n++) this.bits.add(this.ox + (i + 0.5) * this.C, this.oy + (j + 0.5) * this.C, 20, 8, pieceColour(c)); }); this.grid.splice(j, 1); this.grid.unshift(Array(10).fill(-1)); this.fall.splice(j, 1); this.fall.unshift(0); for (let k = 0; k <= j; k++) this.fall[k] += 1; }
      if (rows.length) { this.lines += rows.length; this.score += [0, 100, 300, 500, 800][rows.length] * (this.level + 1); this.shake = 5 + rows.length * 5; }
      this.spawn();
    }
    press(k) { if (k === "left") this.move(-1); if (k === "right") this.move(1); if (k === "up") this.turn(); if (k === "down" && this.down()) this.score++; if (k === "fire") this.drop(); }
    step(dt, held) {
      this.bits.step(dt); this.shake = (this.shake || 0) * Math.exp(-dt * 12);
      this.fall = this.fall.map((v) => Math.max(0, v - dt * 9)); const e = 1 - Math.exp(-dt * 26); this.vx += (this.x - this.vx) * e; this.vy += (this.y - this.vy) * e; this.vr *= Math.exp(-dt * 20);
      if (this.over) return;
      if (this.demo && (this.think -= dt) < 0) { this.think = 0.09; if (this.r !== this.goal[0]) this.turn(); else if (this.x !== this.goal[1]) { if (!this.move(Math.sign(this.goal[1] - this.x))) this.goal[1] = this.x; } else if (this.y < 1) this.down(); else { this.drop(); return; } }
      for (const [k, f] of [["left", -1], ["right", 1]]) { if (held[k] > 0.17) { held[k] -= 0.045; this.move(f); } }
      this.t += dt * (held.down > 0.12 ? 14 : 1);
      const gap = Math.max(0.06, 0.78 * 0.8 ** this.level);
      if (this.t > gap) { this.t = 0; if (!this.down()) this.lock += 0.001; }
      if (!this.free(this.k, this.r, this.x, this.y + 1)) { this.lock += dt; if (this.lock > 0.45) this.land(); } else this.lock = 0;
    }
    render(S) {
      const { C, ox, oy } = this, h = C / 2 - 0.5, pal = Blockhead.pal, y0 = oy + (this.shake || 0), cube = (i, j, c, z = h, o) => S.box(ox + (i + 0.5) * C, y0 + (j + 0.5) * C, z, h, h, h, c, { r: 4, face: 1, ...o });
      S.box(ox + 5 * C, y0 + 10 * C, -8, 5 * C + 2, 10 * C + 2, 8, tone(pal.screen, 1.5), { r: 2 });
      for (let i = 0; i < 10; i++) for (let j = i % 2; j < 20; j += 2) S.box(ox + (i + 0.5) * C, y0 + (j + 0.5) * C, 0, h, h, 1.2, tone(pal.screen, 1.9), { r: 1 });
      const wall = pal.slab;
      for (const x of [-1, 10]) for (let j = -1; j < 21; j += 1) cube(x, j, wall, 6);
      for (let i = 0; i < 10; i++) cube(i, 20, wall, 6);
      this.grid.forEach((row, j) => row.forEach((c, i) => { if (c >= 0) cube(i, j - this.fall[j], pieceColour(c)); }));
      if (!this.over) {
        let g = this.y; while (this.free(this.k, this.r, this.x, g + 1)) g++;
        const c = pieceColour(this.k);
        SHAPES[this.k][this.r].forEach(([a, b]) => { if (g + b >= 0 && g > this.y) S.box(ox + (this.x + a + 0.5) * C, y0 + (g + b + 0.5) * C, 1.5, h * 0.82, h * 0.82, 1.5, tone(c, 0.6), { r: 1 }); if (this.vy + b > -1.2) cube(this.vx + a, this.vy + b, c, h + 5 + this.vr * 16, { flash: this.lock > 0.2 ? 0.25 : 0 }); });
      }
      this.next.forEach((k, n) => { const w = k === 0 ? 4 : k === 1 ? 2 : 3; SHAPES[k][0].forEach(([a, b]) => { const s = n ? 7.5 : 10.5; S.box(480 + (a - w / 2 + 0.5) * s * 2.05, 96 + n * 78 + (b - 0.5) * s * 2.05, 14, s, s, s, pieceColour(k), { r: 3, face: 1 }); }); });
      this.bits.draw(S);
    }
  }

  /* ---------- Munch: eat the dots, mind the grumps ---------- */
  const HALF = ["###########", "#.........#", "#.###.###.#", "#o#........", "#.#.###.###", "#...#......", "###.#.#.##-", "......#.#__", "###.#.#.###", "#...#......", "#.#.###.###", "#o#........", "#.###.###.#", "#.........#", "###########"];
  const MAZE = HALF.map((r) => r + [...r.slice(0, 10)].reverse().join("")), MW = 21, MH = 15, DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  class Munch {
    static title = "Munch"; static how = "Eat every dot. A big one turns the grumps soft for a while."; static keys = "Arrows to steer.";
    C = 34; W = 21 * 34 + 20; H = 15 * 34 + 40;
    constructor(demo) { this.demo = demo; this.score = 0; this.lives = 3; this.level = 0; this.bits = new Bits(); this.fill(); }
    get info() { return `${this.lives} ${this.lives === 1 ? "life" : "lives"}`; }
    fill() { this.dots = new Map(); MAZE.forEach((r, y) => [...r].forEach((c, x) => { if (c === "." || c === "o") this.dots.set(y * MW + x, c); })); this.dots.delete(11 * MW + 10); this.place(); }
    place() {
      this.me = { x: 10, y: 11, d: 2, p: 0, want: 2, go: false }; this.fear = 0; this.clock = 0; this.ready = this.demo ? 0.2 : 1.1; this.dead = 0;
      this.grumps = [0, 1, 2, 3].map((i) => ({ i, x: 10, y: 5, d: i % 2 ? 0 : 2, p: 0, wait: i * 2.4, sx: [10, 10, 9, 11][i], out: i === 0 ? 1 : 0, eaten: false }));
    }
    open(x, y, door) { const c = MAZE[y]?.[(x + MW) % MW]; return c !== undefined && c !== "#" && (door || (c !== "-" && c !== "_")); }
    can(e, d) { return this.open(e.x + DIRS[d][0], e.y + DIRS[d][1]); }
    at(e) { const [a, b] = DIRS[e.d]; return [e.x + a * e.p, e.y + b * e.p]; }
    press(k) { const d = { right: 0, down: 1, left: 2, up: 3 }[k]; if (d !== undefined) this.steer(d); }
    steer(d) { const m = this.me; m.want = d; if ((d + 2) % 4 === m.d && m.p > 0) { const [a, b] = DIRS[m.d]; m.x = (m.x + a + MW) % MW; m.y += b; m.p = 1 - m.p; m.d = d; } }
    auto() { // walk to the nearest dot that isn't past a grump
      const m = this.me, bad = new Set(), q = [[m.x, m.y, -1]], seen = new Set([m.y * MW + m.x]);
      if (this.fear < 1) for (const g of this.grumps) if (g.out >= 1 && !g.eaten) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (Math.abs(a) + Math.abs(b) < 4) bad.add((g.y + b) * MW + ((g.x + a + MW) % MW));
      for (let n = 0; n < q.length; n++) { const [x, y, f] = q[n]; if (f >= 0 && this.dots.has(y * MW + x)) return f; for (let d = 0; d < 4; d++) { const a = (x + DIRS[d][0] + MW) % MW, b = y + DIRS[d][1], id = b * MW + a; if (!this.open(a, b) || seen.has(id) || bad.has(id)) continue; seen.add(id); q.push([a, b, f < 0 ? d : f]); } }
      return [0, 1, 2, 3].filter((d) => this.can(m, d)).sort((a, b) => this.risk(a) - this.risk(b))[0];
    }
    risk(d) { const x = this.me.x + DIRS[d][0], y = this.me.y + DIRS[d][1]; return -Math.min(...this.grumps.map((g) => Math.abs(g.x - x) + Math.abs(g.y - y))); }
    walk(e, speed, dt, choose) {
      let left = speed * dt;
      while (left > 0) {
        if (e.p === 0) { const d = choose(e); if (d === undefined || d < 0) return; e.d = d; }
        const s = Math.min(left, 1 - e.p); e.p += s; left -= s;
        if (e.p > 0.9999) { e.x = (e.x + DIRS[e.d][0] + MW) % MW; e.y += DIRS[e.d][1]; e.p = 0; if (e === this.me) this.eat(); }
      }
    }
    eat() {
      const id = this.me.y * MW + this.me.x, c = this.dots.get(id); if (!c) return;
      this.dots.delete(id); this.score += c === "o" ? 50 : 10; if (c === "o") { this.fear = Math.max(3, 6.5 - this.level * 0.6); this.combo = 0; }
      if (!this.dots.size) { this.level++; this.win = 1.3; for (let i = 0; i < 60; i++) this.bits.add(Math.random() * this.W, Math.random() * this.H, 30, 6, pieceColour(rand(6))); }
    }
    aim(g) {
      const m = this.me, [a, b] = DIRS[m.d];
      if (g.eaten) return [10, 5];
      if (this.clock % 24 < 6) return [[19, 1], [1, 1], [19, 13], [1, 13]][g.i];
      return g.i === 0 ? [m.x, m.y] : g.i === 1 ? [m.x + a * 4, m.y + b * 4] : g.i === 2 ? [2 * m.x - this.grumps[0].x, 2 * m.y - this.grumps[0].y] : Math.hypot(m.x - g.x, m.y - g.y) > 6 ? [m.x, m.y] : [1, 13];
    }
    step(dt) {
      this.bits.step(dt); this.time = (this.time || 0) + dt;
      if (this.win) { this.win -= dt; if (this.win <= 0) { this.win = 0; this.fill(); } return; }
      if (this.dead) { this.dead -= dt; if (this.dead <= 0) { this.dead = 0; if (this.lives <= 0) this.over = true; else this.place(); } return; }
      if (this.over) return;
      if ((this.ready -= dt) > 0) return;
      this.clock += dt; this.fear = Math.max(0, this.fear - dt);
      const m = this.me;
      this.walk(m, 6.6, dt, (e) => { if (this.demo) e.want = this.auto() ?? e.want; return this.can(e, e.want) ? e.want : this.can(e, e.d) ? e.d : -1; });
      m.moving = m.p > 0 || this.can(m, m.d);
      const [mx, my] = this.at(m);
      for (const g of this.grumps) {
        if (g.out < 1) { if (this.clock > g.wait) g.out = Math.min(1, g.out + dt * 1.1); continue; }
        this.walk(g, g.eaten ? 13 : this.fear ? 3.3 : Math.min(6.4, 5.1 + this.level * 0.35), dt, (e) => {
          if (e.eaten && e.x === 10 && e.y === 5) e.eaten = false;
          const all = [0, 1, 2, 3].filter((d) => this.can(e, d)), on = all.filter((d) => d !== (e.d + 2) % 4), list = on.length ? on : all;
          if (this.fear && !e.eaten) return list[rand(list.length)];
          const [tx, ty] = this.aim(e); return list.sort((p, q) => Math.hypot(e.x + DIRS[p][0] - tx, e.y + DIRS[p][1] - ty) - Math.hypot(e.x + DIRS[q][0] - tx, e.y + DIRS[q][1] - ty))[0];
        });
        const [gx, gy] = this.at(g);
        if (!g.eaten && Math.hypot(gx - mx, gy - my) < 0.62) {
          const [px, py] = this.px(gx, gy);
          if (this.fear) { g.eaten = true; this.combo = (this.combo || 0) + 1; this.score += 100 * 2 ** this.combo; for (let i = 0; i < 10; i++) this.bits.add(px, py, 20, 5, WHITE); }
          else { this.lives--; this.dead = 1.3; const [ax, ay] = this.px(mx, my); for (let i = 0; i < 22; i++) this.bits.add(ax, ay, 20, 5, pieceColour(0)); return; }
        }
      }
    }
    px(x, y) { return [10 + (x + 0.5) * this.C, 26 + (y + 0.5) * this.C]; }
    render(S) {
      const { C } = this, pal = Blockhead.pal, h = C / 2 - 0.5, wall = pieceColour(1), T = this.time || 0;
      S.box(this.W / 2, 26 + (MH * C) / 2, -10, (MW * C) / 2 + 4, (MH * C) / 2 + 4, 10, tone(pal.screen, 1.4), { r: 4 });
      MAZE.forEach((r, y) => [...r].forEach((c, x) => { const [a, b] = this.px(x, y); if (c === "#") S.box(a, b, this.win ? 6 + 8 * Math.abs(Math.sin(this.win * 9 + x * 0.5)) : 6, h, h, 8, wall, { r: 4, face: 1, flash: this.win ? 0.2 : 0 }); if (c === "-") S.box(a, b, 3, h, 3, 3, WHITE, { r: 1 }); }));
      for (const [id, c] of this.dots) { const [a, b] = this.px(id % MW, Math.floor(id / MW)), big = c === "o"; const s = big ? 7.5 + Math.sin(T * 6) : 3; S.box(a, b, big ? 12 : 6, s, s, s, big ? pieceColour(3) : WHITE, { r: s * 0.35, q: Stage.turn(0, 0, big ? T * 2 : 0.78) }); }
      const fear = this.fear > 0;
      for (const g of this.grumps) {
        let [gx, gy] = this.at(g); if (g.out < 1) { const o = g.out; [gx, gy] = o < 0.4 ? [lerp(g.sx, 10, o / 0.4), 7 - Math.abs(Math.sin(T * 4 + g.i)) * 0.12] : [10, lerp(7, 5, (o - 0.4) / 0.6)]; }
        const [a, b] = this.px(gx, gy), s = C * 0.4, soft = fear && !g.eaten, blink = soft && this.fear < 1.8 && Math.sin(T * 18) > 0, col = soft ? (blink ? WHITE : tone(pal.slab, 0.45)) : pieceColour(g.i + 2), hop = Math.abs(Math.sin(T * 9 + g.i * 2)) * 3, [lx, ly] = DIRS[g.d];
        if (!g.eaten) { S.box(a, b, s + 4 + hop, s, s, s, col, { r: 5, q: soft ? Stage.turn(0, 0, Math.sin(T * 22 + g.i) * 0.12) : undefined }); for (const f of [-1, 0, 1]) S.box(a + f * s * 0.66, b + s * 0.5, 4 + (f ? hop : 3 - hop) * 0.5, s * 0.24, s * 0.5, 4, tone(col, 0.8), { r: 2 }); }
        for (const e of [-1, 1]) { const z = g.eaten ? 14 : 2 * s + 4 + hop; S.box(a + e * 6 + lx * 1.5, b - 3 + ly * 1.5, z, 4, 5, 2, WHITE, { r: 1.2 }); S.box(a + e * 6 + lx * 3.4, b - 2 + ly * 3.6, z + 1.8, 2.1, 2.6, 1.2, INK, { r: 0.6 }); }
      }
      if (!this.dead && !this.over) {
        const m = this.me, [mx, my] = this.at(m), [a, b] = this.px(mx, my), k = C * 0.42, ang = [0, Math.PI / 2, Math.PI, -Math.PI / 2][m.d], open = m.moving && this.ready <= 0 ? Math.abs(Math.sin(T * 13)) * 0.62 : 0.12, eye = m.d === 2 ? 1 : -1, c = pieceColour(0);
        for (const s of [-1, 1]) {
          const q = ang + s * open, lx = k, ly = (s * k) / 2, hx = a - Math.cos(ang) * k, hy = b - Math.sin(ang) * k, wx = (u, v) => hx + u * Math.cos(q) - v * Math.sin(q), wy = (u, v) => hy + u * Math.sin(q) + v * Math.cos(q), t = Stage.turn(0, 0, q);
          S.box(wx(lx, ly), wy(lx, ly), k + 3, k, k / 2, k, c, { r: 3.5, q: t });
          if (s === eye) { S.box(wx(k * 0.95, s * k * 0.55), wy(k * 0.95, s * k * 0.55), 2 * k + 3, 4, 4, 1.6, WHITE, { r: 1, q: t }); S.box(wx(k * 1.12, s * k * 0.55), wy(k * 1.12, s * k * 0.55), 2 * k + 4.6, 2, 2.4, 1, INK, { r: 0.5, q: t }); }
        }
      }
      this.bits.draw(S);
    }
  }

  /* ---------- Wobble: one button ---------- */
  class Wobble {
    static title = "Wobble"; static how = "Drop each block on the one below. Whatever hangs over falls off."; static keys = "Space, or tap.";
    W = 560; H = 620; corner = true; T = 40;
    constructor(demo) { this.demo = demo; this.score = 0; this.stack = [{ x: 0, y: 0, w: 170, d: 170, c: 0 }]; this.bits = new Bits(); this.cut = []; this.up = 0; this.run = 0; this.nextBlock(); }
    get info() { return this.run > 1 ? `${this.run} perfect` : "Steady"; }
    nextBlock() { const b = this.stack.at(-1), n = this.stack.length; this.live = { x: b.x, y: b.y, w: b.w, d: b.d, c: n % 6, side: n % 2, t: -Math.PI / 2, v: Math.min(1.35 + n * 0.045, 3) }; this.aim = (Math.random() - 0.5) * 26; this.move(0); }
    move(dt) { const l = this.live, b = this.stack.at(-1); l.t += dt * l.v; const o = Math.sin(l.t) * 210; if (l.side) l.x = b.x + o; else l.y = b.y + o; l.off = o; }
    press(k) {
      if ((k !== "fire" && k !== "down") || this.over) return;
      const l = this.live, b = this.stack.at(-1), key = l.side ? "x" : "y", size = l.side ? "w" : "d", z = this.stack.length * this.T; let off = l[key] - b[key]; const near = Math.abs(off) < 7;
      if (near) { off = 0; l[key] = b[key]; this.run++; if (this.run > 2) l[size] = Math.min(170, l[size] + 8); this.ring = 1; } else this.run = 0;
      const keep = near ? l[size] : l[size] - Math.abs(off);
      if (keep <= 0) { this.cut.push({ ...l, z, vz: 0, r: 0, key }); this.over = true; this.live = null; return; }
      if (!near) { const gone = l[size] - keep, side = Math.sign(off), mid = b[key] + off / 2; this.cut.push({ ...l, [size]: gone, [key]: mid + side * (keep / 2 + gone / 2), z, vz: 60, r: 0, key, side2: side }); l[key] = mid; l[size] = keep; }
      this.stack.push({ x: l.x, y: l.y, w: l.w, d: l.d, c: l.c, flash: near ? 0.8 : 0.25 }); this.score = this.stack.length - 1; this.nextBlock();
    }
    step(dt) {
      this.up += (Math.max(0, this.stack.length - 5) * this.T - this.up) * (1 - Math.exp(-dt * 5)); this.bits.step(dt); this.ring = Math.max(0, (this.ring || 0) - dt * 2);
      for (const c of this.cut) { c.vz -= dt * 1100; c.z += c.vz * dt; c.r += dt * 3; } this.cut = this.cut.filter((c) => c.z > this.up - 500);
      for (const b of this.stack) b.flash = Math.max(0, (b.flash || 0) - dt * 3);
      if (this.over) return;
      this.move(dt); if (this.demo && this.live.t > 0.4 && Math.abs(this.live.off - this.aim) < 6) this.press("fire");
      if (this.demo && this.stack.length > 16) this.over = true;
    }
    render(S) {
      const { T } = this, pal = Blockhead.pal, box = (b, z, o) => S.box(b.x, b.y, z, b.w / 2, b.d / 2, T / 2 - 0.4, pieceColour(b.c), { r: 5, ...o });
      S.box(0, 0, -30 - T / 2, 330, 330, 30, tone(pal.screen, 1.7), { r: 8 });
      this.stack.forEach((b, i) => { if (i * T > this.up - 420) box(b, i * T, { flash: b.flash }); });
      if (this.live) box(this.live, this.stack.length * T);
      for (const c of this.cut) box(c, c.z, { q: c.key === "x" ? Stage.turn(0, c.r * (c.side2 || 1), 0) : Stage.turn(-c.r * (c.side2 || 1), 0, 0) });
      if (this.ring) { const b = this.stack.at(-1), k = 1 + (1 - this.ring) * 0.5, z = (this.stack.length - 1.45) * T; for (const [x, y, w, d] of [[0, 1, 1, 0], [0, -1, 1, 0], [1, 0, 0, 1], [-1, 0, 0, 1]]) S.box(b.x + x * b.w * 0.5 * k, b.y + y * b.d * 0.5 * k, z, w ? b.w * 0.5 * k : 3 * this.ring, d ? b.d * 0.5 * k : 3 * this.ring, 3 * this.ring, WHITE, { r: 1 }); }
    }
  }

  const GAMES = { stack: Stack, munch: Munch, wobble: Wobble };
  const KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", " ": "fire", a: "left", d: "right", w: "up", s: "down" };
  const best = { get(k) { try { return +localStorage.getItem(`blockhead-${k}`) || 0; } catch { return 0; } }, set(k, v) { try { localStorage.setItem(`blockhead-${k}`, v); } catch { /* private window */ } } };

  function arcade(el) {
    const names = (el.dataset.arcade || "stack,munch,wobble").split(",").map((s) => s.trim()).filter((s) => GAMES[s]);
    el.classList.add("arcade");
    el.innerHTML = `<div class="picker" role="group" aria-label="Game">${names.map((n, i) => `<button type="button" class="btn" data-game="${n}" data-piece="${[1, 2, 4][i] || 3}" aria-pressed="false">${GAMES[n].title}</button>`).join("")}</div>
<div class="screen"><canvas tabindex="0" role="application"></canvas><div class="card"><h3></h3><p class="how"></p><button type="button" class="btn" data-flat data-piece="1" data-start>Play</button><p class="keys"></p></div></div>
<dl class="scores"><div><dt>Score</dt><dd data-score>0</dd></div><div><dt>Best</dt><dd data-best>0</dd></div><div><dt>Now</dt><dd data-info></dd></div><div><button type="button" class="btn" data-pause disabled>Pause</button></div></dl>
<div class="pad" aria-label="Controls">${[["left", "Left", "M15 5 7 12l8 7z"], ["up", "Up", "M5 15l7-8 7 8z"], ["down", "Down", "M5 9l7 8 7-8z"], ["right", "Right", "M9 5l8 7-8 7z"], ["fire", "Drop", "M5 5h14v14H5z"]].map(([k, n, d]) => `<button type="button" class="btn" data-key="${k}" aria-label="${n}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`).join("")}</div>`;
    const q = (s) => el.querySelector(s), canvas = q("canvas"), card = q(".card"), S = new Stage(canvas), held = {};
    if (!S.ok) { card.innerHTML = "<p>The games need WebGL 2, which this browser doesn't have.</p>"; return; }
    let name = names[0], game, playing = false, paused = false, on = false, last = 0, wait = 0, w = 0, h = 0;
    const show = () => { q("[data-score]").textContent = game.score; q("[data-best]").textContent = best.get(name); q("[data-info]").textContent = playing ? (paused ? "Paused" : game.info) : "Demo"; };
    const pick = (n) => { name = n; playing = paused = false; game = new GAMES[n](true); el.dataset.now = n; el.querySelectorAll("[data-game]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.game === n)); const G = GAMES[n]; q("h3").textContent = G.title; q(".how").textContent = G.how; q(".keys").textContent = G.keys; q("[data-start]").textContent = "Play"; canvas.setAttribute("aria-label", `${G.title}. ${G.keys}`); card.hidden = false; q("[data-pause]").disabled = true; q("[data-pause]").textContent = "Pause"; show(); };
    const start = () => { game = new GAMES[name](false); playing = true; paused = false; card.hidden = true; for (const k in held) delete held[k]; q("[data-pause]").disabled = false; q("[data-pause]").textContent = "Pause"; canvas.focus({ preventScroll: true }); show(); };
    const pause = (v = !paused) => { if (!playing) return; paused = v; q("[data-pause]").textContent = v ? "Carry on" : "Pause"; if (!v) canvas.focus({ preventScroll: true }); show(); };
    const end = () => { playing = false; const top = game.score > best.get(name); if (top) best.set(name, game.score); q("h3").textContent = top ? "New best!" : "Game over"; q(".how").textContent = `You scored ${game.score}.${top ? "" : ` Your best is ${best.get(name)}.`}`; q("[data-start]").textContent = "Again"; card.hidden = false; q("[data-pause]").disabled = true; wait = 6; show(); };
    q(".picker").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) pick(b.dataset.game); });
    q("[data-start]").addEventListener("click", start);
    q("[data-pause]").addEventListener("click", () => pause());
    const press = (k) => { if (playing && !paused && !game.over) { held[k] = 0.0001; game.press(k); } };
    canvas.addEventListener("keydown", (e) => { const k = KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (e.key === "p" || e.key === "Escape") return pause(); if (!k || !playing) return; e.preventDefault(); if (!e.repeat) press(k); });
    canvas.addEventListener("keyup", (e) => { delete held[KEYS[e.key.length === 1 ? e.key.toLowerCase() : e.key]]; });
    canvas.addEventListener("blur", () => { for (const k in held) delete held[k]; });
    el.querySelectorAll("[data-key]").forEach((b) => { b.addEventListener("pointerdown", (e) => { e.preventDefault(); press(b.dataset.key); }); for (const n of ["pointerup", "pointerleave", "pointercancel"]) b.addEventListener(n, () => { delete held[b.dataset.key]; }); b.addEventListener("click", (e) => { if (!e.detail) { press(b.dataset.key); delete held[b.dataset.key]; } }); });
    let from = null; // swipe on the screen itself, or tap for Wobble
    canvas.addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; if (name === "wobble") press("fire"); });
    canvas.addEventListener("pointermove", (e) => { if (!from || name === "wobble") return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) < 26) return; from = [e.clientX, e.clientY]; const k = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up"; if (name === "stack" && k === "up") return; press(k); delete held[k]; });
    canvas.addEventListener("pointerup", (e) => { if (from && name === "stack" && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) { press("up"); delete held.up; } from = null; });
    new IntersectionObserver(([e]) => { on = e.isIntersecting; if (!on) pause(true); }, { threshold: 0.15 }).observe(canvas);
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(true); });
    const loop = (ts) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.04, (ts - last) / 1000); last = ts;
      if (!on || !game) return;
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (cw !== w || ch !== h) { w = cw; h = ch; S.resize(w, h, 1, 2.4e6); }
      if (!w) return;
      for (const k in held) held[k] += dt;
      if (!paused && !(STILL && !playing)) game.step(dt, held);
      if (playing && game.over && (game.endWait = (game.endWait || 0) + dt) > 0.9) end();
      if (!playing && game.over && (wait -= dt) < 0) { game = new GAMES[name](true); wait = 1.5; }
      if (playing) show();
      const s = Math.min(w / game.W, h / game.H), pal = Blockhead.pal; S.clear(); game.render(S);
      const matrix = game.corner ? Stage.corner({ W: w, H: h, s, my: h * 0.56, up: game.up }) : Stage.view({ W: w, H: h, D: 1700, s, tx: (w - game.W * s) / 2, ty: (h - game.H * s) / 2, oy: -0.3 });
      S.render({ matrix, bounds: game.corner ? [-480, -480, 960, 960] : [-80, -80, game.W + 160, game.H + 160], unit: game.corner ? 60 : 30, face: Blockhead.FACES.indexOf(Blockhead.theme.face), bounce: pal.screen, back: pal.screen, low: -60, view: game.corner ? [0.45, 0.45, 0.77] : undefined });
    };
    pick(name);
    requestAnimationFrame(loop);
    Blockhead.start(el);
  }
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("[data-arcade]").forEach(arcade));
})();
