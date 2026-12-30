/* Ruler navigation, grades, flip book, noughts and crosses, postcard. */
(() => {
  const { Sketch, STILL } = Pencil;
  const { $, clamp, visible, redraws, redrawAll } = Page;

  let toastTimer;
  const toast = (text) => {
    const t = $("#toast");
    t.textContent = text;
    t.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("on"), 5200);
  };

  /* ---------- ruler ---------- */
  (() => {
    const nav = $(".ruler"), strip = $("#tabs"), edge = $("#edge"), marker = $("#marker");
    const tabs = [...strip.querySelectorAll("a, button")], links = tabs.filter((t) => t.matches("a"));
    const targets = links.map((a) => document.querySelector(a.getAttribute("href")));
    let current = -1;

    const drawTab = (tab, i) => {
      const canvas = tab.querySelector("canvas"), w = tab.offsetWidth, h = tab.offsetHeight + 14;
      const on = tab.hasAttribute("aria-current") || tab.getAttribute("aria-pressed") === "true";
      const s = new Sketch(canvas, w, h, 200 + i), shape = [[3, h], [10, 5], [w - 10, 5], [w - 3, h]];
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      s.ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--paper");
      s.ctx.beginPath();
      shape.forEach((p) => s.ctx.lineTo(...p));
      s.ctx.fill();
      if (on) s.hatch(shape, -0.75, 4.5, { ink: "blue", w: 2.1 });
      s.poly(shape, { w: 1.4 }).to(1);
    };
    tabs.forEach((t) => t.append(document.createElement("canvas")));

    const draw = () => {
      edge.style.width = 0;
      const w = strip.offsetWidth, s = new Sketch(edge, w, 28, 9);
      edge.style.width = `${w}px`;
      edge.style.height = "28px";
      s.line(0, 3, w, 3, { w: 1.7, over: 0 }).line(0, 4, w, 3, { over: 0 });
      for (let x = 8, i = 0; x < w; x += 9, i++) s.line(x, 4, x, i % 10 ? (i % 5 ? 9 : 13) : 18, { w: i % 10 ? 0.9 : 1.5, over: 0 });
      s.to(1);
      const m = new Sketch(marker, 18, 20, 4);
      marker.style.width = "18px";
      marker.style.height = "20px";
      m.hatch([[9, 2], [16, 18], [2, 18]], 0.4, 2, { ink: "paint", w: 2.2 }).poly([[9, 2], [16, 18], [2, 18]]).to(1);
      tabs.forEach(drawTab);
    };

    const follow = () => {
      const y = scrollY + innerHeight * 0.4, tops = targets.map((t) => t.getBoundingClientRect().top + scrollY);
      let i = 0;
      while (i < tops.length - 1 && tops[i + 1] <= y) i++;
      const end = i < tops.length - 1 ? tops[i + 1] : document.documentElement.scrollHeight;
      const mid = (a) => a.offsetLeft + a.offsetWidth / 2, a = mid(links[i]), b = links[i + 1] ? mid(links[i + 1]) : a + 30;
      const x = a + (b - a) * clamp((y - tops[i]) / (end - tops[i]));
      marker.style.transform = `translateX(${x}px)`;
      if (nav.scrollWidth > nav.clientWidth) nav.scrollLeft = x - nav.clientWidth / 2;
      if (i === current) return;
      const old = current;
      current = i;
      links[old]?.removeAttribute("aria-current");
      links[i].setAttribute("aria-current", "true");
      if (links[old]) drawTab(links[old], old);
      drawTab(links[i], i);
    };

    draw();
    follow();
    document.fonts.ready.then(() => { draw(); follow(); });
    redraws.push(draw);
    addEventListener("scroll", follow, { passive: true });

    const paper = $("#paper");
    const setPaper = (black) => {
      Pencil.paper = black ? "black" : "white";
      document.documentElement.dataset.paper = Pencil.paper;
      paper.setAttribute("aria-pressed", black);
      redrawAll();
    };
    paper.addEventListener("click", () => setPaper(Pencil.paper !== "black"));
  })();

  /* ---------- grades ---------- */
  (() => {
    const GRADES = [
      ["4H", "The architect", "Never smudges, never raises her voice. Press hard and she'll cut the paper before she'll go dark.", "Plans, thin straight lines", "Anything after dark"],
      ["2H", "The planner", "Draws the lines you're supposed to rub out later. Quietly pleased when you forget.", "First outlines", "Signatures"],
      ["HB", "Me", "Neither hard nor soft. Shopping lists, exams, this website.", "Everything, a bit", "Being anyone's favourite"],
      ["2B", "The sketcher", "Soft enough to shade with, firm enough to write with. The one art teachers hand out.", "Faces, folds, pears", "White sleeves"],
      ["4B", "The moody one", "Goes from grey to nearly black depending on how she's held.", "Shadows, hair, weather", "Small handwriting"],
      ["6B", "The dramatic one", "One stroke and the whole drawing is about her. Needs sharpening twice a page.", "Night, cats, big gestures", "Maths"],
      ["8B", "The smudge", "Hardly any clay left in her. She'll be on your hands, your face and the door handle.", "The blackest black", "Borrowing"],
    ];
    const list = $("#grade-tabs"), pear = $("#pear");
    let at = 2, sketch, seen = false;
    const tabs = GRADES.map(([name], i) => {
      const b = document.createElement("button"), c = document.createElement("canvas"), l = document.createElement("span");
      b.type = "button";
      b.id = `grade-${i}`;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "grade-panel");
      l.textContent = name;
      b.append(c, l);
      list.append(b);
      b.addEventListener("click", () => choose(i));
      b.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        choose((i + step + GRADES.length) % GRADES.length);
        tabs[at].focus();
      });
      return b;
    });
    const swatches = () => tabs.forEach((b, i) => {
      const c = b.querySelector("canvas"), w = c.clientWidth, h = c.clientHeight, s = new Sketch(c, w, h, 300 + i);
      const shape = [[1, 14], [w - 1, 14], [w - 1, h - 6], [1, h - 6]], o = { ink: `grade${i}`, w: 1.2 + i * 0.45, jitter: 3 };
      s.hatch(shape, -0.9, 4.6, o).hatch([[1, h * 0.5], [w - 1, h * 0.5], [w - 1, h - 6], [1, h - 6]], -0.3, 4.6, o).to(1);
    });
    const draw = (animate) => {
      cancelAnimationFrame(sketch?.raf);
      sketch = new Sketch(pear, pear.clientWidth, pear.clientHeight, 70);
      Drawings.pear(sketch, at);
      if (animate) sketch.play(1600);
      else if (seen) sketch.to(1);
    };
    const choose = (i) => {
      at = i;
      tabs.forEach((b, k) => { b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      const [name, who, text, good, bad] = GRADES[i];
      $("#grade-panel").setAttribute("aria-labelledby", `grade-${i}`);
      $("#grade-name").textContent = `${name}. ${who}`;
      $("#grade-text").textContent = text;
      $("#grade-good").textContent = good;
      $("#grade-bad").textContent = bad;
      draw(seen);
    };
    choose(2);
    swatches();
    redraws.push(() => { swatches(); draw(false); });
    visible(pear, (on) => { if (on && !seen) { seen = true; draw(true); } }, "0px 0px -20% 0px");
  })();

  /* ---------- flip book ---------- */
  (() => {
    const N = 30, canvas = $("#book"), slider = $("#page"), button = $("#play");
    let pages = [], ctx, page = 0, playing = false, on = false, last = 0;
    const setup = () => {
      pages = [];
      ctx = Pencil.fit(canvas, canvas.clientWidth, canvas.clientHeight);
      show(page);
    };
    const make = (i) => {
      const c = document.createElement("canvas"), s = new Sketch(c, canvas.clientWidth, canvas.clientHeight, 500 + i);
      s.ctx._paper = "white";
      for (let y = 34; y < s.h; y += 30) s.line(0, y, s.w, y, { ink: "blue", w: 0.7, over: 0 });
      Drawings.runner(s, i / (N - 1));
      return s.to(1).canvas;
    };
    const show = (i) => {
      page = i;
      pages[i] ||= make(i);
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(pages[i], 0, 0);
      ctx.restore();
      slider.value = i;
      $("#page-no").textContent = i + 1;
    };
    const tick = (now) => {
      if (!playing || !on) return;
      if (now - last > 1000 / $("#speed").value) { last = now; show((page + 1) % N); }
      requestAnimationFrame(tick);
    };
    const setPlaying = (v) => {
      playing = v;
      button.firstChild.data = v ? "Stop" : "Play";
      if (v) requestAnimationFrame(tick);
    };
    setup();
    redraws.push(setup);
    button.addEventListener("click", () => setPlaying(!playing));
    slider.addEventListener("input", () => { setPlaying(false); show(+slider.value); });
    canvas.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" && !e.buttons) return;
      setPlaying(false);
      const b = canvas.getBoundingClientRect();
      show(Math.round(clamp((e.clientX - b.left) / b.width) * (N - 1)));
    });
    let started = STILL;
    visible(canvas, (v) => {
      on = v;
      if (v && !started) { started = true; setPlaying(true); } else if (v && playing) requestAnimationFrame(tick);
    });
  })();

  /* ---------- noughts and crosses ---------- */
  (() => {
    const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    const board = $("#board"), says = $("#game-says"), score = { you: 0, me: 0 };
    let cells = Array(9).fill(""), over = false, busy = false;
    const won = (c) => LINES.find(([a, b, d]) => c[a] && c[a] === c[b] && c[a] === c[d]);
    const free = (c) => c.flatMap((v, i) => (v ? [] : [i]));

    const squares = cells.map((_, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.append(document.createElement("canvas"));
      b.addEventListener("click", () => move(i));
      board.append(b);
      return b;
    });
    const label = () => squares.forEach((b, i) => {
      b.setAttribute("aria-label", `Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${{ X: "cross", O: "nought" }[cells[i]] || "empty"}`);
    });
    const mark = (i, animate) => {
      const c = squares[i].firstChild, w = c.clientWidth, h = c.clientHeight, s = new Sketch(c, w, h, 600 + i + score.you * 9 + score.me * 31);
      const a = w * 0.24, b = w * 0.76;
      if (cells[i] === "X") s.line(a, a, b, b, { w: 4, ink: "dark" }).line(b + 2, a, a, b, { w: 4, ink: "dark" }).line(a + 3, a, b, b - 2, { w: 3 }).line(b, a + 3, a, b, { w: 3 });
      if (cells[i] === "O") s.ellipse(w / 2, h / 2, w * 0.28, h * 0.28, { ink: "paint", w: 3.8 });
      animate ? s.play(320) : s.to(1);
    };
    const drawGrid = (animate) => {
      const c = $("#grid"), w = c.clientWidth, s = new Sketch(c, w, w, 44);
      for (const k of [w / 3, (w * 2) / 3]) for (let p = 0; p < 2; p++) s.line(k + p, 8, k - p, w - 8, { w: 2.2 }).line(8, k + p, w - 8, k - p, { w: 2.2 });
      animate ? s.play(900) : s.to(1);
    };
    const strike = (line, animate) => {
      const c = $("#strike"), w = c.clientWidth, s = new Sketch(c, w, w, 8);
      if (!line) return;
      const p = (i) => [((i % 3) + 0.5) * (w / 3), (Math.floor(i / 3) + 0.5) * (w / 3)], [a, b] = [p(line[0]), p(line[2])];
      const e = (u, v) => u + (u - v) * 0.16;
      for (let k = 0; k < 3; k++) s.line(e(a[0], b[0]) + k, e(a[1], b[1]) - k, e(b[0], a[0]), e(b[1], a[1]), { w: 5, ink: "dark" });
      animate ? s.play(450) : s.to(1);
    };
    const tally = () => ["you", "me"].forEach((who) => {
      const s = new Sketch($(`#${who}`), 240, 40, 12);
      for (let i = 0; i < Math.min(score[who], 30); i++) {
        const g = Math.floor(i / 5) * 40, k = i % 5;
        k < 4 ? s.line(8 + g + k * 7, 6, 7 + g + k * 7, 34, { w: 2 }) : s.line(2 + g, 29, 34 + g, 11, { w: 2 });
      }
      s.to(1);
      $(`#${who}-n`).textContent = score[who];
    });

    const value = (c, turn) => {
      if (won(c)) return turn === "O" ? -1 : 1;
      const f = free(c);
      if (!f.length) return 0;
      const all = f.map((i) => { const n = [...c]; n[i] = turn; return value(n, turn === "O" ? "X" : "O"); });
      return turn === "O" ? Math.max(...all) : Math.min(...all);
    };
    const finish = () => {
      const line = won(cells);
      if (!line && free(cells).length) return false;
      over = true;
      if (line) {
        const you = cells[line[0]] === "X";
        score[you ? "you" : "me"]++;
        says.textContent = you ? "Fine. You win." : "Mine! Again?";
        strike(line, true);
        tally();
      } else says.textContent = "Nobody wins. As usual.";
      return true;
    };
    const move = (i) => {
      if (over || busy || cells[i]) return;
      cells[i] = "X";
      mark(i, true);
      label();
      if (finish()) return;
      busy = true;
      says.textContent = "Hmm.";
      setTimeout(() => {
        busy = false;
        const f = free(cells), rated = f.map((k) => { const n = [...cells]; n[k] = "O"; return [value(n, "X"), k]; });
        const best = Math.max(...rated.map((r) => r[0])), pool = Math.random() < 0.28 ? rated : rated.filter((r) => r[0] === best);
        const k = pool[Math.floor(Math.random() * pool.length)][1];
        cells[k] = "O";
        mark(k, true);
        label();
        if (!finish()) says.textContent = "Your go.";
      }, 650);
    };
    $("#rematch").addEventListener("click", () => {
      if (busy) return;
      cells = Array(9).fill("");
      over = false;
      squares.forEach((_, i) => mark(i));
      strike();
      label();
      drawGrid(true);
      says.textContent = "Your go.";
    });
    const redraw = () => { drawGrid(); squares.forEach((_, i) => mark(i)); strike(won(cells)); tally(); };
    label();
    redraw();
    redraws.push(redraw);
  })();

  /* ---------- postcard ---------- */
  (() => {
    const to = $("#to"), message = $("#message"), kiss = $("#kiss"), card = $("#card"), plane = $("#plane"), form = $("#card-form");
    const write = () => {
      $("#card-msg").textContent = (message.value || message.placeholder) + (kiss.checked ? " x" : "");
      $("#card-to").textContent = to.value || to.placeholder;
      $("#left").textContent = 120 - message.value.length;
    };
    const stamp = () => {
      const c = $("#stamp"), s = new Sketch(c, c.clientWidth, c.clientHeight, 21), kind = form.elements.stamp.value;
      s.ctx._paper = "white";
      if (kind === "cat") Drawings.cat(s, s.w / 420);
      if (kind === "house") Drawings.house(s, "cottage");
      if (kind === "pear") Drawings.pear(s, 3);
      s.to(1);
    };
    const drawPlane = () => { const s = new Sketch(plane, 200, 130, 3); Drawings.plane(s); s.to(1); };
    form.addEventListener("input", (e) => { write(); if (e.target.name === "stamp") stamp(); });
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (card.classList.contains("folding")) return;
      const name = to.value;
      card.classList.remove("arriving");
      card.classList.add("folding");
      plane.classList.add("flying");
      setTimeout(() => {
        plane.classList.remove("flying");
        card.classList.remove("folding");
        card.classList.add("arriving");
        form.reset();
        write();
        stamp();
        toast(`Thrown in the direction of ${name}. I have no idea where it lands: nothing you wrote left this page.`);
      }, STILL ? 50 : 2800);
    });
    const redraw = () => { stamp(); drawPlane(); };
    write();
    redraw();
    redraws.push(redraw);
  })();
})();
