const $ = (s) => document.querySelector(s),
  stage = $("#stage"),
  bench = $("#bench"),
  receiver = $("#receiver"),
  strip = $("#recipe"),
  back = $("#back"),
  notes = $("#notes"),
  formula = $("#formula"),
  printout = $("#print");
const places = [
  [
    "Bus after<br>rain",
    "#43bce6",
    "Wet wool, vinyl, cold air",
    "The windows have fogged over. Someone has cleared a small circle with a sleeve. Under the damp coats, a trace of the orange the driver peeled at the terminus.",
    "M6 23V10Q6 6 12 6H51Q56 6 56 11V26H50M40 26H21M11 26H6V21H56M6 17H56M15 7V17M24 7V17M33 7V17M42 7V17M47 7V21M0 31H61M2 14H0M2 18H0M11 26a5 5 0 1 0 10 0a5 5 0 1 0-10 0M40 26a5 5 0 1 0 10 0a5 5 0 1 0-10 0M15 26h2M44 26h2M11 3l2-3M26 3l2-3M41 3l2-3",
  ],
  [
    "Violin<br>case",
    "#ed9421",
    "Rosin, cedar, burgundy velvet",
    "The lid sticks a little. A cloud of rosin catches the light, then the warm, dry smell of wood. The velvet still bears the imprint of a bridge.",
    "M27 11Q20 8 17 13Q5 9 3 19T17 29Q20 24 27 29Q38 30 37 22L54 21L59 18L55 16L37 17Q36 9 27 11ZM14 19L56 18M14 21L55 20M4 20L13 17V23L4 20M22 15q5-4 4 1M22 25q5 4 4-1M51 14V23M54 14V23M4 6L57 1L55 4L4 8Z",
  ],
  [
    "Sunday<br>laundry",
    "#f8528d",
    "Bar soap, cotton, pear skin",
    "A warm sheet snaps open in the yard. There is a little grit of soap in the hem and a bruised pear in the grass under the line.",
    "M1 5Q30 13 61 4M6 7L4 28L26 31L28 9M9 5V11M25 6V12M35 9L33 17L38 18L39 15L38 29L53 27L51 14L54 17L59 13L53 6L48 7Q46 14 41 8ZM38 6V11M51 4V10M8 25L22 27M11 12L10 20M17 11L16 22",
  ],
  [
    "School<br>corridor",
    "#bfd62c",
    "Floor wax, pencil, green apple",
    "September. They have waxed the floor right up to the skirting boards. From behind a blue door comes the smell of a freshly sharpened pencil.",
    "M1 31H61M7 31V14L31 4L55 14V31M3 15L31 2L59 15M25 31V21H37V31M31 21V31M11 18H16V25H11ZM46 18H51V25H46ZM19 18H22V25H19ZM40 18H43V25H40ZM27 13a4 4 0 1 0 8 0a4 4 0 1 0-8 0M31 10V13H33M21 31V28H25M37 28H41V31",
  ],
  [
    "Cinema<br>at dusk",
    "#aa83ef",
    "Dust, salt, violet pastilles",
    "The red seats fold up with a thump. There is salt on the armrest. Two rows back, someone opens a tin of violet sweets as the lamps go down.",
    "M1 31H61M7 31V15H55V31M3 15L1 9L60 9L57 15ZM11 9V5H50V9M17 5V2H45V5M22 31V18H40V31M31 18V31M11 18H18V28H11ZM44 18H51V28H44ZM6 12H8M12 12H14M18 12H20M24 12H26M30 12H32M36 12H38M42 12H44M48 12H50M54 12H56",
  ],
];
const plain = (i) => places[i][0].replace("<br>", " "),
  icon = (i) =>
    '<svg class="mark" aria-hidden="true" viewBox="0 -1 62 34"><path d="' +
    places[i][4] +
    '"/></svg>';
let mode = "home",
  chosen = 0,
  counts = [0, 0, 0, 0, 0],
  title = "",
  mobile,
  W,
  H,
  u,
  busy = false,
  level = 0;
const calm = matchMedia("(prefers-reduced-motion: reduce)"),
  total = () => counts.reduce((a, b) => a + b, 0);
const color = () =>
  [1, 3, 5].map(
    (k) =>
      counts.reduce(
        (v, n, i) => v + n * parseInt(places[i][1].slice(k, k + 2), 16),
        0,
      ) / (total() || 1),
  );
function pool(canvas, hex, i) {
  canvas.width = 450;
  canvas.height = 360;
  let c = canvas.getContext("2d"),
    seed = 19 + i,
    random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.translate(226, 178);
  c.scale(1, 0.72);
  c.rotate(0.32);
  let g = c.createRadialGradient(0, 0, 12, 0, 0, 204);
  g.addColorStop(0, hex + "fa");
  g.addColorStop(0.62, hex + "ae");
  g.addColorStop(0.86, hex + "32");
  g.addColorStop(1, hex + "00");
  c.fillStyle = g;
  c.fillRect(-225, -250, 450, 500);
  c.globalCompositeOperation = "destination-out";
  for (let j = 0; j < 165; j++) {
    c.rotate(random() * 6);
    c.beginPath();
    let a = random() * 155;
    c.moveTo(a, 5);
    c.quadraticCurveTo(180, random() * 40, 155 + random() * 55, random() * 80);
    c.lineWidth = 1 + random() ** 3 * 16;
    c.strokeStyle = "rgba(0,0,0," + random() * 0.85 + ")";
    c.stroke();
  }
}
function bottle(el, i) {
  const [w, h, s, src, cap] = glass[i];
  el.innerHTML =
    '<canvas class="pool"></canvas><span class="body crystal" style="height:' +
    ((h - s) / h) * 100 +
    '%"><img alt="" src="' +
    src +
    '"><canvas></canvas></span>' +
    (cap
      ? '<span class="stopper crystal" style="height:' +
        (s / h) * 100 +
        '%"><img alt="" src="' +
        cap +
        '"></span><span class="label paper"><span class="engraved">' +
        icon(i) +
        "<strong>" +
        places[i][0] +
        '</strong></span></span><span class="spark"></span>'
      : '<span class="ticks"></span><span id="placeholder"></span>');
  el.style.setProperty("--delay", -i * 1.53 + "s");
  pool(el.firstChild, places[i]?.[1] || "#a7b4ba", i);
  el.i = i;
  const img = el.querySelector(".body img");
  img.decode().then(() => lens(el, img));
  return el;
}
let hold;
function release() {
  hold = null;
}
const measure = () =>
  [
    "empty",
    "one drop",
    "two drops",
    "three drops",
    "four drops",
    "five drops",
    "six drops",
    "seven drops",
    "eight drops",
    "nine drops",
    "ten drops",
    "eleven drops",
    "twelve drops",
  ][total()];
const bottles = places.map((p, i) => {
  let b = document.createElement("button");
  b.className = "bottle";
  b.setAttribute("aria-label", "Lift " + plain(i));
  $("#collection").append(b);
  b.onclick = (e) => {
    if (mode === "home") go("inspect", i);
    else if (mode === "inspect" && i === chosen && !e.detail) pour();
  };
  b.onpointerdown = (e) => {
    if (mode !== "inspect" || i !== chosen || e.button !== 0 || busy) return;
    b.setPointerCapture(e.pointerId);
    const press = (hold = {});
    async function dispense() {
      await pour();
      if (hold === press && total() < 12 && mode === "inspect") {
        setTimeout(
          () => {
            if (hold === press) dispense();
          },
          calm.matches ? 500 : 85,
        );
      }
    }
    dispense();
  };
  b.onlostpointercapture = b.onpointerup = b.onpointercancel = release;
  b.oncontextmenu = (e) => {
    if (mode === "inspect") e.preventDefault();
  };
  b.onpointermove = (e) => {
    if (mode === "home" && !busy && !calm.matches) {
      let r = b.getBoundingClientRect();
      b.style.translate =
        ((e.clientX - r.left) / r.width - 0.5) * 10 + "px -7px";
      b.draw?.();
    }
  };
  b.onpointerleave = () => (b.style.translate = "");
  return bottle(b, i);
});
bottle(receiver, 5);
// The tabletop and its ruler are generated locally, including on file URLs.
function paint() {
  bench.width = W;
  bench.height = H;
  let c = bench.getContext("2d"),
    g = c.createLinearGradient(0, 0, W, H);
  for (const [p, col] of [
    [0, "#ebe8dd"],
    [0.24, "#fffcf2"],
    [0.46, "#fcfbf5"],
    [0.51, "#e0e1de"],
    [0.59, "#f7f6f1"],
    [0.83, "#fffdf5"],
    [1, "#dfdfd9"],
  ])
    g.addColorStop(p, col);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.filter = "blur(" + u * 1.9 + "px)";
  c.fillStyle = "#6d81952d";
  c.rotate(-0.66);
  c.fillRect(-H, 0.55 * H, 2 * W, H * 0.1);
  c.fillRect(-H, 1.34 * H, 2 * W, H * 0.22);
  c.resetTransform();
  c.filter = "none";
  if (mode === "inspect" || mode === "mix") {
    let y =
      H * (mode === "mix" ? (mobile ? 0.294 : 0.69) : mobile ? 0.456 : 0.805);
    c.save();
    c.translate(0, y);
    c.rotate(-0.065);
    c.lineWidth = 0.8;
    c.strokeStyle = "#776e5e88";
    let end = W * (mobile ? 0.93 : 0.51);
    for (let x = 0; x < end; x += u * 0.62) {
      c.beginPath();
      c.moveTo(x, 0);
      c.lineTo(x, -u * (Math.round(x / (u * 0.62)) % 10 === 0 ? 1.8 : 0.68));
      c.stroke();
    }
    c.restore();
  }
  let frame = c.getImageData(0, 0, W, H),
    d = frame.data;
  for (let j = 0; j < d.length; j += 4) {
    let n = (Math.random() - 0.5) * 10;
    d[j] += n;
    d[j + 1] += n;
    d[j + 2] += n;
  }
  c.putImageData(frame, 0, 0);
}
// Use the same bench pixels for the page and the displaced texture inside the glass.
function lens(el, img) {
  const canvas = img.nextElementSibling,
    gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true,
    });
  if (!gl) {
    el.draw = () => {
      if (el !== receiver) return;
      canvas.style.cssText =
        "inset:auto 9% 12%;width:82%;border-radius:12% 12% 8% 8%;mix-blend-mode:multiply;background:rgb(" +
        color() +
        ");height:" +
        level * 53 +
        "%;opacity:.7";
    };
    el.draw();
    return;
  }
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  gl.viewport(0, 0, canvas.width, canvas.height);
  let program = gl.createProgram();
  function shader(kind, source) {
    let s = gl.createShader(kind);
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program, s);
  }
  shader(
    gl.VERTEX_SHADER,
    "attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x, -p.y)*.5+.5;gl_Position=vec4(p,0.,1.);}",
  );
  shader(
    gl.FRAGMENT_SHADER,
    `precision highp float;
varying vec2 uv;
uniform sampler2D bottle,tabletop;
uniform vec4 box;
uniform vec3 dye;
uniform float angle,fill,clearGlass;
void main(){
vec4 t=texture2D(bottle,uv);
vec2 q=uv-.5;
float x=q.x*2.;
float rim=pow(abs(x),4.);
vec2 lens=vec2(-x*(.21+rim*.42)+.019*sin(x*55.)*rim,-.26*q.y+.045*sin(uv.y*18.));
mat2 rot=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
vec2 coord=box.xy+rot*((q+lens)*box.zw);
vec3 bg=texture2D(tabletop,coord).rgb;
vec3 rgb=t.rgb*(.55+.49*bg);
if(clearGlass>.5){
float mask=smoothstep(.01,.07,uv.x)*smoothstep(.01,.07,1.-uv.x)*smoothstep(.21,.34,uv.y)*smoothstep(.08,.12,1.-uv.y);
rgb=mix(rgb,bg*(.64+.43*t.rgb),mask*.76);
float curve=.845-fill*.52-.043*pow(abs(x)*1.12,12.);
float diff=uv.y-curve;
if(fill>0.){
rgb=mix(rgb,rgb*dye*1.08,mask*smoothstep(-.004,.005,diff)*.92);
rgb+=mask*(.24*exp(-abs(diff+.004)*350.)-.31*exp(-abs(diff-.005)*220.));
}}
gl_FragColor=vec4(rgb,t.a);
}`,
  );
  gl.linkProgram(program);
  gl.useProgram(program);
  let buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  let p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const loc = (n) => gl.getUniformLocation(program, n);
  function tex(n, unit, source) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (let axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.uniform1i(loc(n), unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }
  tex("bottle", 0, img);
  tex("tabletop", 1, bench);
  el.draw = (resize = false) => {
    if (resize)
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        bench,
      );
    let r = canvas.getBoundingClientRect();
    if (!r.width) return;
    gl.uniform4f(
      loc("box"),
      (r.x + r.width / 2) / W,
      (r.y + r.height / 2) / H,
      canvas.clientWidth / W,
      canvas.clientHeight / H,
    );
    gl.uniform1f(loc("angle"), el.rad);
    gl.uniform1f(loc("fill"), level);
    gl.uniform1f(loc("clearGlass"), el === receiver ? 1 : 0);
    gl.uniform3fv(
      loc("dye"),
      color().map((n) => n / 255),
    );
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    img.style.visibility = "hidden";
  };
  el.draw();
}
function position(el, [x, y, h, a]) {
  const [w, hh] = glass[el.i];
  el.rad = (a * Math.PI) / 180;
  Object.assign(el.style, {
    left: x * W + "px",
    top: y * H + "px",
    width: (h * u * w) / hh + "px",
    height: h * u + "px",
    "--angle": a + "deg",
  });
  el.style.setProperty("--angle", a + "deg");
  let label = el.querySelector(".label");
  if (label && el !== receiver)
    label.style.fontSize = (mobile ? 1.51 : 2.05) * u + "px";
}
function layout(resize = false) {
  W = stage.clientWidth;
  H = stage.clientHeight;
  mobile = W / H < 0.8;
  u = mobile ? Math.min(W / 39, H / 84.4) : Math.min(W / 144, H / 90);
  stage.style.fontSize = u + "px";
  if (resize || bench.dataset.place !== mode) {
    paint();
    resize = true;
    bench.dataset.place = mode;
  }
  const coords = mobile
    ? [
        [0.721, 0.285, 20, -12],
        [0.256, 0.346, 20, 13],
        [0.255, 0.601, 20, -12],
        [0.267, 0.858, 19, 10],
        [0.731, 0.559, 22, 13],
      ]
    : [
        [0.81, 0.287, 41, -13],
        [0.555, 0.248, 39, 13],
        [0.174, 0.703, 43, -14],
        [0.461, 0.742, 38, 10],
        [0.723, 0.715, 39, -9],
      ];
  // Bottle centre, height, tilt, receiving glass centreline and stopper rest.
  const [x, y, h, tilt, gy, gh, cx, cy] = (
    mobile
      ? [
          [0.72, 0.18, 24, -116, 0.407, 19, 0.161, 0.38],
          [0.33, 0.188, 25, 122, 0.428, 18, 0.837, 0.39],
          [0.73, 0.221, 23, -128, 0.443, 18, 0.175, 0.397],
          [0.296, 0.165, 23, 109, 0.378, 21, 0.828, 0.336],
          [0.731, 0.165, 24, -131, 0.395, 19, 0.19, 0.35],
        ]
      : [
          [0.77, 0.247, 54, -119, 0.703, 44, 0.904, 0.818],
          [0.184, 0.219, 56, 112, 0.704, 46, 0.084, 0.782],
          [0.833, 0.289, 50, -128, 0.744, 39, 0.53, 0.757],
          [0.199, 0.19, 46, 129, 0.691, 49, 0.082, 0.65],
          [0.81, 0.227, 57, -110, 0.694, 48, 0.907, 0.785],
        ]
  )[chosen];
  let inspect = mode === "inspect";
  if (inspect && resize) project(chosen, mobile);
  stage.dataset.scent = inspect ? chosen : "";
  bottles.forEach((b, i) => {
    let active = inspect && i === chosen;
    b.hidden = mode !== "home" && !inspect;
    b.disabled = inspect && !active;
    b.classList.toggle("lifted", active);
    b.setAttribute(
      "aria-label",
      active ? "Pour " + plain(i) : "Lift " + plain(i),
    );
    b.style.translate = "";
    let [bx, by, bh, ba] = coords[i];
    let parked = mobile
      ? [
          [1.24, 0.27],
          [-0.176, 0.305],
          [-0.263, 0.73],
          [0.17, 1.15],
          [1.198, 0.484],
        ]
      : [
          [1.13, 0.13],
          [0.529, -0.18],
          [-0.09, 0.958],
          [0.36, 1.183],
          [1.097, 0.9],
        ];
    let [px, py] = parked[i];
    if (inspect && i === 2 && x < 0.5) py = 1.13;
    if (inspect && i === 4 && x > 0.5) py = 1.1;
    position(
      b,
      active
        ? [x, y, h, tilt]
        : inspect
          ? [px, py, bh, ba + (bx > 0.5 ? 32 : -32)]
          : coords[i],
    );
    let cap = b.querySelector(".stopper");
    let dx = cx * W - b.offsetLeft,
      dy = cy * H - b.offsetTop;
    let tx = dx * Math.cos(b.rad) + dy * Math.sin(b.rad),
      ty =
        -dx * Math.sin(b.rad) +
        dy * Math.cos(b.rad) +
        (b.offsetHeight - cap.offsetHeight) / 2;
    cap.style.transform = active
      ? "translate(" +
        tx +
        "px," +
        ty +
        "px) rotate(" +
        (tilt < 0 ? 144 : -157) +
        "deg)"
      : "";
    b.querySelector(".label").style.transform =
      "translate(-50%,-50%) rotate(" +
      (active ? (tilt < 0 ? 90 : -90) : 0) +
      "deg)";
    b.firstChild.style.opacity = active ? 0 : 1;
    if (!b.hidden && (!inspect || active)) b.draw?.(resize);
  });
  let sel = bottles[chosen],
    tip =
      sel.offsetLeft +
      sel.offsetHeight *
        (0.5 - glass[chosen][2] / glass[chosen][1]) *
        Math.sin(sel.rad);
  position(
    receiver,
    mode === "inspect"
      ? [tip / W, gy, gh, 0]
      : mode === "mix"
        ? mobile
          ? [0.5, 0.218, 27, 0]
          : [0.277, 0.506, 69, -6]
        : mobile
          ? [0.49, 0.238, 31, -7]
          : [0.278, 0.514, 66, -10],
  );
  if (mode !== "home") receiver.draw?.(resize);
}
function show(el, yes) {
  el.style.display = yes ? "block" : "none";
}
function updateStrip() {
  strip.innerHTML =
    '<span class="spot" style="' +
    (total() ? "border:0;background:rgb(" + color() + ")" : "") +
    '"></span><span><b>My blend</b><small>' +
    (total() ? measure() : "No drops yet") +
    "</small></span>";
  strip.style.display = mode === "home" ? "flex" : "none";
}
function render() {
  stage.dataset.place = mode;
  show($("header"), mode === "home");
  updateStrip();
  show(receiver, mode !== "home");
  show(back, mode !== "home");
  show(notes, mode === "inspect");
  show(formula, mode === "mix");
  show(printout, mode === "finish");

  receiver.querySelector(".ticks").hidden = mode === "finish";
  receiver.querySelector(".label")?.remove();
  $("#placeholder").textContent = "";
  $("#placeholder").style.top = "55%";
  if (mode === "inspect") {
    let p = places[chosen];
    notes.innerHTML =
      "<h2>" +
      plain(chosen) +
      "</h2><p>" +
      p[3] +
      '</p><div class="pen">' +
      p[2] +
      '</div><button id="pour">Pour a drop</button>';
    $("#pour").onclick = pour;
    updatePour();
  }
  if (mode === "mix") mix();
  if (mode === "finish") finish();
  layout();
}
function updatePour() {
  $("#pour").textContent =
    total() === 12 ? "Review blend" : "Tap the bottle to pour, or hold it.";
  $("#placeholder").setAttribute("aria-live", "polite");
  $("#placeholder").textContent = measure();
  $("#placeholder").style.top = total() >= 4 && total() <= 8 ? "35%" : "55%";
}
function animate(el, frames, time, delay = 0) {
  if (calm.matches || !el) return Promise.resolve();
  return el
    .animate(frames, {
      duration: time,
      easing: "cubic-bezier(.21,.75,.25,1)",
      delay,
      fill: "backwards",
    })
    .finished.catch(() => {});
}
function go(next, i = chosen) {
  if (busy) return;
  busy = true;
  recordView(next,next==='home',i)
  let prev = mode;
  if (prev === "finish" && next === "mix" && title === suggestionSafe())
    title = "";
  chosen = i;
  let hero = next === "inspect" || prev === "inspect" ? bottles[i] : receiver;
  release();
  mode = next;
  render();
  window.scrollTo(0, 0);
  if(mode==="inspect")hero.style.zIndex="4";
  if (mode !== "inspect") {
    bottles.forEach((b) => (b.style.zIndex = ""));
    $("#light").replaceChildren();
  }
  busy = false;
  (next === "home"
    ? prev === "inspect"
      ? hero
      : strip
    : next === "inspect"
      ? bottles[chosen]
      : back
  ).focus({ preventScroll: true });
}
async function pour() {
  if (busy) return;
  if (total() === 12) return go("mix");
  busy = true;
  let b = bottles[chosen],
    drop = $("#drop"),
    mouth =
      b.offsetTop -
      b.offsetHeight *
        (0.5 - glass[chosen][2] / glass[chosen][1]) *
        Math.cos(b.rad);
  let end = receiver.offsetTop - receiver.offsetHeight * 0.39;
  Object.assign(drop.style, {
    left: receiver.offsetLeft - u * 0.71 + "px",
    top: mouth + "px",
  });
  drop.style.setProperty("--dye", places[chosen][1]);
  show(drop, true);
  animate(
    b.querySelector(".body"),
    { rotate: ["0deg", b.rad > 0 ? "3deg" : "-3deg", "0deg"] },
    460,
  );
  await animate(
    drop,
    [
      { transform: "scale(.4) rotate(-45deg)" },
      { transform: "translateY(" + (end - mouth) + "px) rotate(-45deg)" },
    ],
    350,
  );
  show(drop, false);
  counts[chosen]++;
  rememberFormula();
  updatePour();
  let start = performance.now(),
    from = level;
  await new Promise((resolve) => {
    function rise(t) {
      let progress = calm.matches
        ? 1
        : Math.min(1, Math.max(0, (t - start) / 195));
      level = from + (total() / 12 - from) * (1 - (1 - progress) ** 3);
      receiver.draw?.();
      if (progress < 1) requestAnimationFrame(rise);
      else resolve();
    }
    rise(start);
  });
  animate(receiver, { rotate: ["0deg", "1deg", "-.6deg", "0deg"] }, 360);
  busy = false;
}
function suggestionSafe() {
  return total() ? suggestion()[0] : "";
}
function suggestion() {
  let order = counts
    .map((n, i) => i)
    .filter((i) => counts[i])
    .sort((a, b) => counts[b] - counts[a]);
  let [a, b] = order;
  let pairs = {
    "01": [
      "Last bus from rehearsal",
      "Warm cedar comes through the damp wool.",
    ],
    "02": [
      "The washing came in late",
      "Rain takes the sharp edge off the soap.",
    ],
    "03": ["The long way home", "A wet coat on a freshly waxed floor."],
    "04": [
      "Two tickets in the rain",
      "Orange peel and violets linger on the seats.",
    ],
    12: ["Clean cuffs at the recital", "White cotton softens the dusty rosin."],
    13: [
      "Music on the landing",
      "Cedar and pencil shavings share a dry finish.",
    ],
    14: [
      "The orchestra pit",
      "Velvet holds the violets long after the salt fades.",
    ],
    23: ["A new uniform", "Green apple cuts through the warm cotton."],
    24: ["Sunday matinée", "Soap and violets leave a powdery trail."],
    34: ["After the bell", "The bright apple fades into dusty sweetness."],
  };
  return b === undefined
    ? [plain(a), places[a][2]]
    : pairs[[a, b].sort().join("")];
}
function mix() {
  formula.innerHTML = "<h2>My blend</h2>";
  if (!total()) {
    formula.innerHTML +=
      '<p>The glass is empty. Lift a bottle and pour a drop. You can mix up to twelve, in any combination.</p>';

    return;
  }
  $("#placeholder").textContent = measure();
  $("#placeholder").style.top = total() >= 4 && total() <= 8 ? "35%" : "55%";
  counts.forEach((n, i) => {
    if (!n) return;
    formula.innerHTML +=
      '<div class="line"><span class="spot" style="background:' +
      places[i][1] +
      '"></span><span>' +
      plain(i) +
      '</span><button data-i="' +
      i +
      '" aria-label="Remove one drop of ' +
      plain(i) +
      '">−</button>' +
      n +
      '<button data-add="1" data-i="' +
      i +
      '" aria-label="Add one drop of ' +
      plain(i) +
      '" ' +
      (total() === 12 ? "disabled" : "") +
      ">+</button></div>";
  });
  formula.innerHTML +=
    '<p class="reading">' +
    suggestion()[1] +
    '</p><label>Name your perfume<input maxlength="26" placeholder="' +
    suggestion()[0] +
    '"></label><button class="action">Make a label</button>';
  $("input").value = title;
  $("input").oninput = (e) => {title = e.target.value; rememberFormula()};
  $("#formula .action").onclick = () => {
    title = title.trim() || suggestion()[0];
    go("finish");
  };
  formula.querySelectorAll("[data-i]").forEach(
    (btn) =>
      (btn.onclick = () => {
        counts[btn.dataset.i] += btn.dataset.add ? 1 : -1;
        rememberFormula();
        level = total() / 12;
        receiver.draw?.();
        mix();
        (
          formula.querySelector(
            '[data-i="' +
              btn.dataset.i +
              '"]' +
              (btn.dataset.add ? "[data-add]:enabled" : ""),
          ) || $("#formula .action")
        ).focus({ preventScroll: true });
      }),
  );
}
function finish() {
  let i = counts.indexOf(Math.max(...counts)),
    label = document.createElement("span");
  label.className = "paper label";
  label.innerHTML =
    '<span class="engraved">' + icon(i) + "<strong></strong></span>";
  label.querySelector("strong").textContent = title;
  receiver.append(label);
  printout.className = "paper";
  printout.innerHTML =
    '<article class="engraved">' +
    icon(i) +
    "<h2></h2>" +
    counts
      .map((n, j) =>
        n
          ? "<p>" +
            plain(j) +
            " · " +
            n +
            (n === 1 ? " drop" : " drops") +
            "</p>"
          : "",
      )
      .join("") +
    '<div class="pen">Meniscus</div><button class="action" id="save">Save label</button><button id="edit">Edit blend</button><button id="restart">Start another blend</button></article>';
  $("#print h2").textContent = title;
  $("#save").onclick = save;
  $("#edit").onclick = () => go("mix");
  $("#restart").onclick = () => {
    if (busy) return;
    counts.fill(0);
    level = 0;
    title = "";
    go("home");
  };
}
function save() {
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 1000;
  const g = c.getContext("2d");
  g.fillStyle = "#fffaf0";
  g.fillRect(0, 0, 1200, 1000);
  g.fillStyle = g.strokeStyle = "#182433";
  g.lineWidth = 3;
  g.strokeRect(40, 40, 1120, 920);
  g.strokeRect(51, 51, 1098, 898);
  g.textAlign = "center";
  g.fillStyle = "rgb(" + color() + ")";
  g.beginPath();
  g.arc(600, 159, 52, 0, 7);
  g.fill();
  g.fillStyle = "#182433";
  g.font = 'italic 500 102px "Bodoni Moda"';
  g.fillText(title, 600, 355, 1000);
  g.font = '52px "EB Garamond"';
  let y = 600 - counts.filter(Boolean).length * 34;
  counts.forEach((n, i) => {
    if (n) {
      g.fillText(plain(i) + " · " + n + (n === 1 ? " drop" : " drops"), 600, y);
      y += 68;
    }
  });
  g.font = "500 82px Caveat";
  g.fillStyle = "#224b88";
  g.fillText("Meniscus", 600, 880);
  let a = document.createElement("a");
  a.href = c.toDataURL();
  a.download = title + ".png";
  a.click();
}
strip.onclick = () => go("mix");
back.onclick = () => go("home");
onkeydown = (e) => {
  if (e.key === "Escape" && mode !== "home") back.click();
  if (e.key === "Enter" && e.target.tagName === "INPUT") {
    e.preventDefault();
    $("#formula .action").click();
  }
};
$("h1").ondblclick = () =>
  bottles.forEach((b, i) =>
    animate(
      b.querySelector(".stopper"),
      { translate: ["0 0", "0 -25%", "0 0"] },
      420,
      i * 110,
    ),
  );
onresize = () => layout(true);
layout(true);
render();
bottles.forEach((b, i) =>
  animate(
    b,
    { translate: ["0 18px", "0 0"], rotate: ["-4deg", "0deg"] },
    820,
    i * 70,
  ),
);

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const [view,number]=location.hash.slice(1).split('/')
  if(!['mix', 'inspect', 'finish'].includes(view))return {}
  const count=view==='inspect' ? places.length : 0
  const id=Number(number)-1
  if(count && !(Number.isInteger(id)&&id>=0&&id<count))return {}
  if(count)return {view,id}
  const drops=(number||'').split('-').map(Number)
  if(view==='finish' && !drops.some(Boolean))return {view:'mix'}
  if(drops.length===places.length && drops.every(x=>Number.isInteger(x)&&x>=0) && drops.reduce((a,b)=>a+b)<=12)
    return {view,counts:drops}
  return {view:'mix'}
}
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing, id){
  document.title=view==='home' ? siteTitle : (view==='inspect'?plain(id):view==='mix'?'Formula':'Label')+' — '+siteTitle
  if(restoring)return
  const path=view+'/'+(view==='inspect'?id+1:counts.join('-'))
  history.pushState(closing ? {counts,title} : {view,id,counts,title},'',closing ? location.href.split('#')[0] : '#'+path)
  window.scrollTo(0,0)
}
addEventListener('popstate',()=>{
  if(!history.state?.view)document.title=siteTitle
  function sync(){
    if(busy){setTimeout(sync,40);return}
    const {view,id}=history.state||readAddress()
    if(mode===(view||'home') && (view!=='inspect'||chosen===id))return
    if(history.state?.counts){counts=history.state.counts;title=history.state.title||'';level=total()/12}
    if(view==='finish'&&!title)title=suggestion()[0]
    restoring=true
    try{
      go(view||'home',id??chosen)
    }finally{restoring=false}
  }
  sync()
})

function rememberFormula(){history.replaceState({...history.state,counts,title},'',mode==='mix'?'#mix/'+counts.join('-'):location.href)}
if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
else if(history.state?.counts){
 counts=history.state.counts
 title=history.state.title||''
 level=total()/12
 render()
}
