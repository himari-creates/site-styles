// Shared behaviour for every kit. style.js registers what each part is made of:
//   Kit.part('.k-button', (element) => { ...draw it... })
// Parts added later by your own script are picked up too.
(() => {
  const jobs = [], done = new WeakMap(), later = [], waiting = [];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let live = false, queued = false;
  const sweep = () => {
    queued = false;
    for (const [i, [selector, make]] of jobs.entries())
      for (const e of document.querySelectorAll(selector)) {
        const seen = done.get(e) || new Set();
        if (seen.has(i)) continue;
        done.set(e, seen.add(i));
        try { make(e); } catch (error) { console.error('Kit: ' + selector, error); }
      }
    later.forEach((f) => f());
  };
  const queue = () => { if (live && !queued) { queued = true; requestAnimationFrame(sweep); } };
  const level = (e) => e.style.setProperty('--at', ((e.value - (e.min || 0)) / ((e.max || 100) - (e.min || 0))) * 100 + '%');
  window.Kit = {
    still,
    part(selector, make) { jobs.push([selector, make]); queue(); },
    // A font a canvas draws with, such as '80px "Kalam"'. Nothing starts before it has loaded.
    needs(...fonts) { fonts.forEach((f) => waiting.push(document.fonts.load(f).catch(() => {}))); },
    // Run after new parts have been dressed.
    after(f) { later.push(f); },
    refresh: queue,
    // Call this after setting a slider's value from a script.
    level,
    start() { if (!live) { live = true; sweep(); new MutationObserver((all) => all.some((m) => m.addedNodes.length) && queue()).observe(document.body, { childList: true, subtree: true }); } },
  };
  // One marker that slides along a row of choices to the one picked. The style dresses .k-mark.
  Kit.mark = (band) => {
    const mark = document.createElement('span'); mark.className = 'k-mark'; mark.setAttribute('aria-hidden', 'true'); band.prepend(mark);
    const place = () => {
      const on = band.querySelector('label:has(:checked)'); mark.hidden = !on; if (!on) return;
      for (const [k, v] of [['left', on.offsetLeft], ['top', on.offsetTop], ['width', on.offsetWidth], ['height', on.offsetHeight]]) mark.style[k] = v + 'px';
    };
    band.addEventListener('change', () => { place(); if (!still) mark.animate([{ scale: '1 1' }, { scale: '1.1 .84', offset: .4 }, { scale: '.98 1.05', offset: .75 }, { scale: '1 1' }], { duration: 440, easing: 'ease-out' }); });
    new ResizeObserver(place).observe(band); place();
  };
  // A closed <details> hides everything but its summary, so a drawn edge needs a box around it.
  Kit.part('.k-fold', (e) => {
    const box = document.createElement('div');
    box.className = 'k-folded'; e.replaceWith(box); box.append(e);
  });
  Kit.part('.k-home', (e) => e.setAttribute('data-home', ''));
  Kit.part('.k-slider input', (e) => { level(e); e.addEventListener('input', () => level(e)); });
  // Fonts first: several kits draw their lettering from the font's own outlines.
  const go = () => Promise.all(waiting).then(() => document.fonts?.ready).then(() => Kit.start());
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', go, { once: true }); else go();
})();
