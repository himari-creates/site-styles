const $ = (s) => document.querySelector(s),
  main = $("main"),
  audio = new Audio();
let current = -1,
  seek,
  volume = 0.75;
audio.volume = volume;
const icon = (type) =>
  '<svg data-icon="true" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">' +
  {
    radio:
      '<circle cx="12" cy="12" r="2.5"/><path d="M7 7Q2 12 7 17M17 7Q22 12 17 17M4 4Q-4 12 4 20M20 4Q28 12 20 20" fill="none" stroke="currentColor" stroke-width="2"/>',
    phone:
      '<path d="M2 3h6v2h1v3h1v2H8v2h1v2h2v1h2v1h1v-2h3v1h3v1h2v5h-2v1h-5v-1h-3v-2H9v-2H7v-2H5v-3H3V9H2z"/>',
    play: '<path d="M5 3v18l15-9z"/>',
    pause: '<path d="M5 3h5v18H5zm9 0h5v18h-5z"/>',
    sound:
      '<path d="M2 9h4l6-5v16l-6-5H2z"/><path d="M15 8q4 4 0 8m3-11q7 7 0 14" stroke="currentColor" stroke-width="2" fill="none"/>',
    mute: '<path d="M2 9h4l6-5v16l-6-5H2zM15 9l2-2 2 3 2-3 2 2-3 3 3 3-2 2-2-3-2 3-2-2 3-3z"/>',
  }[type] +
  "</svg>";
const date = (i) =>
  new Date(2026, 11, 29 - i).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const night = (i) => Math.max(0, Math.floor((i - 1) / 3));
const time = (i) =>
  [
    "3:17",
    "2:52",
    "2:24",
    "1:48",
    "3:46",
    "3:12",
    "1:55",
    "3:28",
    "2:37",
    "1:13",
    "3:54",
    "3:15",
    "2:29",
    "3:31",
    "2:14",
    "1:42",
    "3:47",
    "3:21",
    "2:36",
    "3:18",
    "2:52",
    "1:19",
  ][i] + " am";
const topics = [
  "Waiting up",
  "Sounds by the water",
  "Family traditions",
  "Unexpected company",
  "Homecomings",
  "The last shift",
  "Things left behind",
];
const notes = [
  "Across town, a delayed train, a missing cat and a slow dryer kept people up. Mara found someone awake on the opposite bank.",
  "Nina heard the wind in the bridge cables. Down by the ferry, Iris found a ring with a date engraved inside.",
  "A father practiced his steps for the wedding. A new mother tried to get a second laugh out of her daughter.",
  "A seal escorted Max to the bait shop. Above the theater, Rose heard the first notes in months.",
  "Mae waited for her sister at the station. Tom finished a puzzle he used to share with his wife.",
  "Neighbors stayed outside after the lights came back. Ben took the long way home in his cab one last time.",
  "The clock stopped in the square. Liv uncovered a family history in a door frame, and Sid brought an old radio back to life.",
];
function nav(page) {
  return (
    '<header><nav class="k-menu wrap"><span class="station burn">' +
    icon("radio") +
    "88.3 FM</span>" +
    [
      ["", "Home"],
      ["calls", "Call archive"],
      ["log", "Night log"],
      ["message", "Leave a message"],
    ]
      .map(
        ([id, name]) =>
          '<a href="#' +
          id +
          '" ' +
          (page === id ? 'aria-current="page"' : "") +
          ' class="' +
          (id === "message" ? "k-button k-second" : "") +
          '">' +
          name +
          "</a>",
      )
      .join("") +
    "</nav></header>"
  );
}
function player(i) {
  const [name, place, q] = calls[i];
  return `<article class="k-card player">
 <div class="caller"><div class="status">${icon(i ? "radio" : "phone")}${i ? date(night(i)) + " at " + time(i) : "On the line now"}</div>
 <h2 class="k-title">${name} <span>from ${place}</span></h2><p>“${q}”</p></div>
 <div class="deck"><canvas class="wave" width="840" height="120" aria-hidden="true"></canvas>
 <div class="transport"><button class="k-button" id="play"></button>
 <button class="k-link" id="mute" aria-label="Mute"></button><div class="k-slider"><canvas id="level" width="320" height="88" aria-hidden="true"></canvas></div></div></div></article>`;
}
function bindPlayer(i) {
  if (current !== i) {
    audio.pause();
    audio.src = "calls/" + i + ".mp3";
    current = i;
  }
  const play = $("#play"),
    mute = $("#mute"),
    level = $("#level"),
    wave = $(".wave"),
    ctx = wave.getContext("2d");
  function update() {
    play.innerHTML = audio.paused
      ? icon("play") + (i ? "Play call" : "Listen live")
      : icon("pause") + "Pause";
  }
  let active = false;
  const slider = adjust(
    level,
    "Volume",
    (v) => {
      if (active) {
        audio.muted = false;
        audio.volume = volume = v / 100;
        sound();
      }
    },
    { value: volume * 100 },
  );
  active = true;
  function sound() {
    let off = audio.muted || !volume;
    mute.innerHTML = icon(off ? "mute" : "sound");
    mute.ariaLabel = off ? "Unmute" : "Mute";
    slider.value = off ? 0 : volume * 100;
    const pen = level.getContext("2d"),
      x = slider.value * 3.12;
    pen.clearRect(0, 0, 320, 88);
    for (let n = 0; n < 20; n++) {
      pen.fillStyle = n * 16 < x ? "#89ffae" : "#235239";
      pen.fillRect(n * 16, 28, 11, 32);
    }
    pen.fillStyle = "#ddffdf";
    pen.fillRect(x, 18, 8, 52);
  }
  sound();
  update();
  play.onclick = () =>
    audio.paused ? audio.play().catch(() => notice("The audio file could not be played.")) : audio.pause();
  audio.onpause = audio.onplay = update;

  mute.onclick = () => {
    if (!volume) {
      audio.volume = volume = 0.75;
      audio.muted = false;
    } else audio.muted = !audio.muted;
    sound();
  };
  function draw() {
    const f = audio.currentTime / audio.duration || 0;
    ctx.clearRect(0, 0, 840, 120);
    for (let j = 0; j < 140; j++) {
      let h = 3 + peaks[i][j];
      ctx.fillStyle = j / 140 < f ? "#dcffe0" : "#66f89b";
      ctx.fillRect(j * 6, 60 - h, 3, h * 2);
    }
    if (f) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(840 * f, 0, 3, 120);
    }
  }
  let ready = false;
  seek = adjust(
    wave,
    "Position in call",
    (v) => {
      if (ready && audio.duration) audio.currentTime = (audio.duration * v) / 100;
      draw();
    },
    { step: 0.1 },
  );
  ready = true;
  audio.ontimeupdate = () => {
    seek.value = (100 * audio.currentTime) / audio.duration || 0;
    draw();
  };
}
function tile(i) {
  const [name, place, q] = calls[i];
  return `<a class="k-card call" href="#call-${i}"><div class="k-row"><span>${name} · ${place}</span>${icon("play")}</div><h3 class="k-title">${q}</h3><div class="k-soft">${date(night(i))} at ${time(i)}</div></a>`;
}
function home() {
  return `<section class="hero"><canvas id="city" aria-label="Radio tower transmitting across a moonlit river" role="img"></canvas><div class="wrap intro"><h1 class="k-title">Night Line</h1><p>A phone-in show for people awake at 3 am.</p></div></section>
 <div class="wrap front">${player(0)}<section class="earlier"><div class="heading"><h2 class="k-title">Earlier tonight</h2><a class="k-link" href="#calls">All calls</a></div><div class="tiles">${[1, 2, 3].map(tile).join("")}</div></section></div>`;
}
function archive() {
  return `<div class="heading"><h1 class="k-title">Call archive</h1><label class="k-field"><input type="search" placeholder="Search calls" aria-label="Search calls"></label></div><section class="tiles" id="results"></section>`;
}
function log(day) {
  return `<h1 class="k-title">Night log</h1><fieldset class="k-choice"><legend>Pick a night</legend><div>${topics.map((t, i) => `<label><input type="radio" name="night" value="${i}" ${i === day ? "checked" : ""}>${date(i)}</label>`).join("")}</div></fieldset>
 <div class="diary"><div><h2 class="k-title">${topics[day]}</h2><p class="summary">${notes[day]}</p></div><section>${calls.map(([name, place, q], i) => (night(i) === day ? `<a href="${i ? "#call-" + i : "#"}"><time>${time(i)}</time><div><strong>${name} from ${place}</strong><p>${q}</p></div>${icon("play")}</a>` : "")).join("")}</section></div>`;
}
let release = () => {};
function message() {
  return `<h1 class="k-title">Leave a message</h1><div class="write"><form class="k-stack"><label class="k-field">Your name<input name="caller" maxlength="36" placeholder="Anonymous"></label><label class="k-field">What’s keeping you awake?<textarea name="note" maxlength="1200"></textarea></label><div class="k-row"><button class="k-button k-second" id="record" type="button">Record voice</button><button class="k-link" type="button" id="clear" hidden>Discard</button><span id="duration">Up to 1 minute</span></div><audio hidden controls id="preview"></audio><p>Messages stay in this browser. They won’t go on air.</p><button class="k-button">Save message</button></form><section><h2 class="k-title">Your messages</h2><div id="messages"></div></section></div>`;
}
function bindMessage() {
  const form = $("form"),
    list = $("#messages");
  let items = JSON.parse(localStorage.getItem("night-notes") || "[]");
  const record = $("#record"),
    preview = $("#preview"),
    discard = $("#clear"),
    duration = $("#duration"),
    submit = form.querySelector("button:not([type])");
  let recorder,
    timer,
    dead = false,
    clip = "",
    stream;
  const stop = () => {
    clearInterval(timer);
    if (recorder?.state === "recording") recorder.stop();
    stream?.getTracks().forEach((t) => t.stop());
  };
  release = () => {
    dead = true;
    stop();
    release = () => {};
  };
  discard.onclick = () => {
    clip = "";
    preview.pause();
    preview.removeAttribute("src");
    preview.hidden = discard.hidden = true;
    duration.textContent = "Up to 1 minute";
    record.textContent = "Record voice";
  };
  record.onclick = async () => {
    if (recorder?.state === "recording") {
      stop();
      return;
    }
    record.disabled = true;
    try {
      if (!window.MediaRecorder || !navigator.mediaDevices) throw Error();
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (dead) {
        stop();
        return;
      }
      preview.pause();
      recorder = new MediaRecorder(stream, { audioBitsPerSecond: 48000 });
      const chunks = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      recorder.onstop = () => {
        stop();
        if (dead) return;
        const reader = new FileReader();
        reader.onload = () => {
          clip = reader.result;
          preview.src = clip;
          preview.hidden = discard.hidden = false;
          record.textContent = "Record again";
          submit.disabled = false;
          record.disabled = false;
          duration.textContent = "";
        };
        reader.readAsDataURL(new Blob(chunks, { type: recorder.mimeType }));
      };
      recorder.start();
      submit.disabled = true;
      record.disabled = false;
      record.textContent = "Stop recording";
      discard.hidden = true;
      preview.hidden = true;
      let elapsed = 0;
      duration.textContent = "Recording";
      timer = setInterval(() => {
        duration.textContent = "Recording " + ++elapsed + "s";
        if (elapsed >= 60) stop();
      }, 1000);
    } catch {
      stop();
      record.disabled = false;
      notice("Could not open the microphone. Check microphone access or type your message.");
    }
  };
  function show() {
    list.textContent = items.length ? "" : "No messages yet.";
    items.forEach(({ name, note }, i) => {
      let a = document.createElement("article");
      a.className = "k-card";
      a.innerHTML = '<strong></strong><p></p><button class="k-link">Delete</button>';
      a.firstChild.textContent = name;
      a.children[1].textContent = note;
      if (items[i].clip) {
        const voice = document.createElement("audio");
        voice.controls = true;
        voice.src = items[i].clip;
        a.lastChild.before(voice);
      }
      a.lastChild.onclick = () => {
        let old = items.splice(i, 1)[0];
        save();
        news("Message deleted.");
        let undo = document.createElement("button");
        undo.className = "k-link";
        undo.textContent = "Undo";
        undo.onclick = () => {
          items.splice(i, 0, old);
          save();
          news("Message restored.");
        };
        $(".news").append(undo);
      };
      list.append(a);
    });
  }
  function save() {
    try {
      localStorage.setItem("night-notes", JSON.stringify(items));
      show();
      return true;
    } catch {
      items = JSON.parse(localStorage.getItem("night-notes") || "[]");
      notice("Browser storage is full. Delete an older message to free up space.");
      return false;
    }
  }
  show();
  form.onsubmit = (e) => {
    e.preventDefault();
    let note = form.note.value.trim();
    if (!note && !clip) return notice("Write or record a message first.");
    items.unshift({ name: form.caller.value.trim() || "Anonymous", note, clip });
    if (!save()) return;
    discard.click();
    form.reset();
    news("Message saved in this browser.");
  };
}
const go = routes((hash) => {
  let [page, index] = hash.split("-"),
    i = Number(index);
  if ((page === "call" && !calls[i]) || !["calls", "log", "message", "call"].includes(page)) page = "";
  if (!topics[i] && page === "log") i = 0;
  release();
  audio.pause();
  audio.ontimeupdate = null;
  let body =
    page === "calls"
      ? archive()
      : page === "log"
        ? log(i)
        : page === "message"
          ? message()
          : page === "call"
            ? `<a class="k-home" href="#calls">Call archive</a><h1 class="k-title">${calls[i][0]}’s call</h1>${player(i)}<div class="k-text transcript"><h2 class="k-title">Transcript</h2><p>${calls[i].slice(2, 4).join(" ")}</p></div>`
            : home();
  main.innerHTML =
    nav(page === "call" ? "calls" : page) + (page ? '<div class="wrap sub">' + body + "</div>" : body);
  if (!page) skyline($("#city"));
  if ($("#play")) bindPlayer(page ? i : 0);
  if (page === "message") bindMessage();
  if (page === "log")
    $(".k-choice").onchange = (e) => {
      go("log-" + e.target.value);
      $(".k-choice input:checked").focus({ preventScroll: true });
    };
  if (page === "calls") {
    const input = $("input");
    input.value = history.state.search || "";
    input.oninput = () => {
      history.replaceState({ ...history.state, search: input.value }, "");
      $("#results").innerHTML =
        calls
          .map((c, j) =>
            j &&
            c
              .concat(date(night(j)))
              .join(" ")
              .toLowerCase()
              .includes(input.value.trim().toLowerCase())
              ? tile(j)
              : "",
          )
          .join("") || "<p>No calls match that search.</p>";
    };
    input.oninput();
  }
  return { title: $("h1").textContent + (page ? " | Night Line" : ""), focus: $("h1") };
});
addEventListener("resize", () => {
  if ($("#city")) skyline($("#city"));
});
