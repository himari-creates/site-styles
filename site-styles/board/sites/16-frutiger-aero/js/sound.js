/* Four outdoor sounds, made on the spot. No audio files. */
const Sound = (() => {
  let ctx, master, analyser, noise, stop = null, level = 0.6;

  const wake = () => {
    if (ctx) return ctx.resume();
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = level;
    analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.82;
    master.connect(analyser).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    const d = noise.getChannelData(0);
    let low = 0;
    for (let i = 0; i < d.length; i++) { low = low * 0.96 + (Math.random() * 2 - 1) * 0.2; d[i] = low; }
  };
  const gain = (v, to) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  const hiss = (type, freq, q, v, to) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = gain(v, to);
    s.buffer = noise; s.loop = true;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    s.connect(f).connect(g);
    s.start(0, Math.random() * 3);
    return { g, f };
  };
  const slide = (param, freq, depth) => { const o = ctx.createOscillator(), g = gain(depth, param); o.frequency.value = freq; o.connect(g); o.start(); };
  const tone = (to, f0, f1, at, len, v, type = "sine") => {
    const o = ctx.createOscillator(), g = gain(0, to);
    o.type = type;
    o.frequency.setValueAtTime(f0, at);
    o.frequency.exponentialRampToValueAtTime(f1, at + len);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(v, at + Math.min(0.02, len / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g);
    o.start(at);
    o.stop(at + len + 0.02);
  };
  const every = (min, max, fn) => { let id; const go = () => { fn(ctx.currentTime + 0.05); id = setTimeout(go, min + Math.random() * (max - min)); }; go(); return () => clearTimeout(id); };

  const TRACKS = [
    { name: "Top of the hill", note: "Wind and birds", play(out) {
      const w = hiss("bandpass", 480, 0.6, 0.5, out);
      slide(w.g.gain, 0.09, 0.25);
      slide(w.f.frequency, 0.06, 200);
      return every(500, 2600, (t) => {
        const f = 2200 + Math.random() * 2000, n = 2 + Math.floor(Math.random() * 5), up = Math.random() > 0.5 ? 1.35 : 0.72;
        for (let i = 0; i < n; i++) tone(out, f * (1 + i * 0.03), f * up, t + i * 0.13, 0.09, 0.07);
      });
    } },
    { name: "Edge of the lake", note: "Water over stones", play(out) {
      hiss("lowpass", 700, 0.4, 0.5, out);
      const h = hiss("bandpass", 1900, 0.8, 0.35, out);
      slide(h.g.gain, 0.23, 0.12);
      return every(30, 190, (t) => { const f = 380 + Math.random() * 900; tone(out, f, f * (1.4 + Math.random()), t, 0.05 + Math.random() * 0.07, 0.05); });
    } },
    { name: "After dark", note: "Crickets, a long way off", play(out) {
      hiss("lowpass", 260, 0.3, 0.45, out);
      const a = every(620, 700, (t) => { for (let i = 0; i < 4; i++) tone(out, 4300, 4250, t + i * 0.055, 0.045, 0.035, "triangle"); });
      const b = every(900, 1500, (t) => { for (let i = 0; i < 3; i++) tone(out, 3650, 3600, t + i * 0.07, 0.055, 0.02, "triangle"); });
      return () => { a(); b(); };
    } },
    { name: "Please hold for the weather", note: "Phone line, 2007", play(out) {
      const CHORDS = [[53, 60, 64, 69], [52, 59, 62, 67], [50, 57, 60, 65], [48, 55, 59, 64]], LEAD = [76, 79, 81, 84, 81, 79, 76, 72], hz = (n) => 440 * 2 ** ((n - 69) / 12);
      let bar = 0;
      const id = setInterval(chord, 2400);
      function chord() {
        const t = ctx.currentTime + 0.06, c = CHORDS[bar % 4];
        c.forEach((n, i) => { tone(out, hz(n), hz(n), t + i * 0.025, 2.6, 0.12); tone(out, hz(n) * 2, hz(n) * 2, t + i * 0.025, 0.9, 0.03); });
        for (let i = 0; i < 4; i++) if (Math.random() < 0.7) { const n = LEAD[(bar * 3 + i) % 8]; tone(out, hz(n), hz(n), t + i * 0.6, 0.9, 0.06); tone(out, hz(n) * 4, hz(n) * 4, t + i * 0.6, 0.12, 0.012); }
        bar++;
      }
      chord();
      return () => clearInterval(id);
    } },
  ];

  return {
    TRACKS,
    get analyser() { return analyser; },
    volume(v) { level = v; master?.gain.setTargetAtTime(v, ctx.currentTime, 0.03); },
    play(i) {
      wake();
      this.stop();
      const out = gain(0, master);
      out.gain.setTargetAtTime(1, ctx.currentTime, 0.25);
      const end = TRACKS[i].play(out);
      stop = () => { end(); out.gain.cancelScheduledValues(ctx.currentTime); out.gain.setTargetAtTime(0, ctx.currentTime, 0.12); setTimeout(() => out.disconnect(), 900); };
    },
    stop() { stop?.(); stop = null; },
    pop(r) { if (!ctx || !stop) return; const f = 900 - r * 9; tone(master, f, f * 2.2, ctx.currentTime, 0.07, 0.25); },
  };
})();
