// Shadows cast on the bench. Only the current projection is mounted.
function project(i, phone) {
  const surface = document.querySelector("#light");
  let seed = 71;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const repeat = (n, draw) =>
    Array.from({ length: n }, (_, n) => draw(n)).join("");
  const gradient = (id, colors, attrs = "", kind = "linear") =>
    `<${kind}Gradient id="${id}" ${attrs}>${colors.map((c, j) => `<stop offset="${j / (colors.length - 1)}" stop-color="${c}"/>`).join("")}</${kind}Gradient>`;
  const rect = (fill) =>
    `<rect width="1440" height="900" fill="url(#${fill})"/>`;
  let defs = repeat(
    3,
    (n) =>
      `<filter id="blur${n}" x="-50%" y="-60%" width="200%" height="220%"><feGaussianBlur stdDeviation="${[2, 7, 21][n]}"/></filter>`,
  );
  let scene = "";
  if (i === 0) {
    defs +=
      gradient(
        "wet",
        ["#cae9ee9c", "#99d6ee77", "#1d7797ae"],
        'x2=".9" y2=".4"',
      ) +
      gradient("lamp", ["#fffef3", "#ffe8a7a0", "#ffe5ac00"], "", "radial") +
      gradient(
        "bead",
        ["#1b6584a1", "#ffffff0a", "#ffffff8f", "#fff"],
        'x2=".15" y2="1"',
      );
    scene =
      rect("wet") +
      `<g stroke="#175776" opacity=".24" filter="url(#blur1)" transform="skewX(-9)"><path d="M-30 104L1600 15M-30 832L1600 684M840 -20V900" stroke-width="40"/><path d="M873 0V900" stroke-width="5"/></g>
 <g class="traffic">${repeat(2, (n) => `<ellipse cx="${220 + n * 240}" cy="704" rx="191" ry="123" fill="url(#lamp)"/><ellipse cx="${220 + n * 240}" cy="704" rx="55" ry="32" fill="white" opacity=".8" filter="url(#blur1)"/>`)}</g>
 <g>${repeat(phone ? 135 : 310, (n) => {
   let x = rnd() * 1440,
     y = rnd() * 930,
     r = 1 + rnd() ** 3 * 9;
   let stream = n % 8 === 0;
   return `<g transform="translate(${x} ${y})"><g ${stream ? 'class="runnel" style="animation-delay:-' + rnd() * 10 + 's"' : ""}>
 ${stream ? `<path d="M0 0q-4 -28 2 -51t4 -47t3 -65" stroke="#3886a73b" stroke-width="4" fill="none"/><path d="M3 0q-4 -28 2 -51t4 -47t3 -65" stroke="#ffffff88" fill="none"/>` : ""}
 <ellipse rx="${r}" ry="${r * (stream ? 2 : 1.18)}" fill="url(#bead)" stroke="#29638141"/><circle cy="${-r * 0.41}" cx="${-r * 0.29}" r="${r * 0.22}" fill="white"/></g></g>`;
 })}</g>`;
  } else if (i === 1) {
    defs +=
      gradient(
        "warm",
        ["#fffbd900", "#ffbb544a", "#ad571775"],
        'cx=".46" cy=".62" r=".76"',
        "radial",
      ) + gradient("halo", ["#fffad5", "#ffe29da8", "#ffd87500"], "", "radial");
    let f =
      "M0 0C-32 -28 -72 14 -40 34C-22 44 -8 24 -18 13C8 30 -36 105 -58 132L-81 133L-65 141C-113 201 -138 261 -99 277C-68 290 -50 249 -75 238C-88 232 -102 246 -96 259C-113 225 -68 170 -50 150L-27 149L-44 140C-10 90 35 24 0 0Z";
    scene =
      rect("warm") +
      `<ellipse class="lamplight" cx="965" cy="445" rx="705" ry="590" fill="url(#halo)"/>
 <g transform="translate(1060 184) rotate(24) scale(${phone ? 1.1 : 1.4})" fill="#794016" opacity=".46" filter="url(#blur0)">
 <path d="${f}" transform="translate(-123 -76)"/><path d="${f}" transform="translate(119 -76) scale(-1 1)"/>
 <g class="vibrate">${repeat(4, (n) => `<path d="M${n * 21 - 32} -600L${n * 29 - 44} 940" stroke="#633415" stroke-width="${2 + n * 0.65}"/>`)}</g></g>`;
  } else if (i === 2) {
    defs +=
      gradient(
        "rose",
        ["#ec8ca775", "#ffe5da88", "#ffa4bc55"],
        'x2=".25" y2="1"',
      ) +
      gradient(
        "cotton",
        [
          "#fffaf2",
          "#efd2d3",
          "#fffcf9",
          "#fffdf4",
          "#ebbdc6",
          "#fff8f1",
          "#f1cacf",
          "#fff8eb",
        ],
        'x2="1" y2=".16"',
      );
    scene =
      rect("rose") +
      `<g transform="rotate(-9 720 200)">
 <path d="M-100 40Q560 212 1650 67" fill="none" stroke="#753e42" stroke-width="5" opacity=".55"/>
 <g class="linen"><path id="sheet" d="M36 71Q360 144 910 126L905 405Q770 369 612 424T260 401T-12 436Z" fill="url(#cotton)"/>
 <path d="M-10 420Q116 337 260 385T612 408T906 389M35 85Q360 158 909 140" fill="none" stroke="#995560" stroke-width="3" opacity=".32"/>
 <path d="M94 87L39 380L133 136M798 133L696 382L822 172" fill="#c5929d" opacity=".16"/></g>
 ${[95, 817, 1301].map((x, n) => `<g transform="translate(${x} ${n ? 121 : 87}) rotate(${n ? -15 : 11})" fill="#8c5960" opacity=".7"><rect x="-9" y="-49" width="18" height="76" rx="4"/><circle r="6" fill="#f4c4a6"/></g>`).join("")}</g>`;
  } else if (i === 3) {
    defs += gradient(
      "lime",
      ["#b6c05277", "#fffcca55", "#9da94799"],
      'x2=".85" y2=".65"',
    );
    scene =
      rect("lime") +
      `<g class="windows" filter="url(#blur1)" transform="matrix(1,-.22,-.32,1,150,90)">
 ${repeat(6, (n) => `<g transform="translate(${n * 335 - 280} 0)" fill="#fffef0" opacity=".8">${repeat(6, (j) => `<rect x="${(j % 2) * 143}" y="${Math.floor(j / 2) * 246}" width="129" height="232"/>`)}</g>`)}</g>
 <g transform="translate(630 835) rotate(-11)" stroke="#465423" fill="none" opacity=".42" filter="url(#blur0)" stroke-linecap="round"><path d="M-120 0H1000" stroke-width="49"/>
 ${repeat(5, (n) => `<g transform="translate(${n * 205} 0)" stroke-width="14"><path d="M0 0Q42 -42 31 -98L20 -134M7 -18Q-57 8 -69 -47"/><circle cx="20" cy="-134" r="10" fill="#465423"/><circle cx="-69" cy="-47" r="7" fill="#465423"/></g>`)}</g>`;
  } else {
    defs +=
      gradient("dusk", ["#39304f", "#251e3e", "#70538d"], 'x2=".7" y2="1"') +
      gradient(
        "beam",
        ["#f7ebffec", "#dbc7f9ed", "#fffedc"],
        'x2="1" y2=".25"',
      );
    scene =
      rect("dusk") +
      `<g class="flicker"><path d="M1480 130L-50 70V995L1480 176Z" fill="url(#beam)" filter="url(#blur2)"/>
 ${repeat(28, () => `<path d="M1460 151L-50 ${rnd() * 780 + 70}" stroke="white" stroke-width="${rnd() * 12}" opacity=".08" filter="url(#blur1)"/>`)}</g>
 <g fill="#fffbd9">${repeat(230, () => {
   let x = rnd() * 1440;
   return `<circle class="dust" style="animation-delay:-${rnd() * 10}s" cx="${x}" cy="${150 + (rnd() * 730 - 65) * (1 - x / 1440)}" r="${rnd() ** 3 * 3 + 0.4}" opacity="${rnd() * 0.68 + 0.15}"/>`;
 })}</g>`;
  }
  surface.innerHTML = `<svg viewBox="0 0 1440 900" preserveAspectRatio="none"><defs>${defs}</defs>${scene}</svg>`;
}
