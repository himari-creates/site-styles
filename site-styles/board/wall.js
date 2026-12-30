const $ = (s) => document.querySelector(s),
  wall = $('main'),
  visit = $('#visit'),
  frame = $('iframe'),
  input = $('input');
const prints = [...document.querySelectorAll('[data-pin]')];
let promptText, timer;
input.addEventListener('input', () => {
  const query = input.value
    .toLowerCase()
    .trim()
    .replace(/^(?:use )?style |^#/, '');
  for (const p of prints)
    p.hidden = /^\d+$/.test(query)
      ? Number(p.dataset.pin.split('-')[0]) !== Number(query)
      : !query.split(/\s+/).every((q) => p.dataset.search.includes(q));
  for (const toy of toys) {
    const terms = (toy.dataset.format + ' ' + toy.querySelector('small').textContent).toLowerCase();
    toy.hidden = /^\d+$/.test(query) || !query.split(/\s+/).every((q) => terms.includes(q));
  }
  $('#toys').classList.toggle('filtered', !!query);
  $('aside').hidden = !toys.some((t) => !t.hidden);
  $('section').hidden = !prints.some((p) => !p.hidden);
  $('#empty').hidden = !$('aside').hidden || !$('section').hidden;
});
const enter = routes(id => {
  const p=prints.find(item=>item.dataset.pin===id)
  wall.inert=!!p
  document.body.style.overflow=p?'hidden':''
  visit.hidden=!p
  if (!p) {
    frame.removeAttribute('src')
    return {title:'Site styles - The print room'}
  }
  promptText='$site-styles use style '+parseInt(id)+' for '
  $('strong').textContent=frame.title=p.innerText
  const parts=$('#parts')
  const show=(kit)=>{
    parts.setAttribute('aria-pressed',kit)
    parts.textContent=kit?'See a site':'See its parts'
    frame.src=kit?'kits/'+id+'.html':'sites/'+id+'/index.html'
  }
  parts.onclick=()=>show(parts.getAttribute('aria-pressed')!=='true')
  show(false)
  return {title:p.innerText+' - Site styles',focus:$('[data-back]')}
})
for(const p of prints)p.onclick=()=>enter(p.dataset.pin,p)
addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!visit.hidden)$('[data-back]').click()
})
$('#copy').onclick = () => copy(promptText, $('#copy'));
async function copy(promptText, source) {
  const out = $('output');
  try {
    await navigator.clipboard.writeText(promptText);
    out.textContent = 'Prompt copied';
  } catch {
    const el = document.createElement('input');
    el.value = promptText;
    source.parentElement.append(el);
    el.select();
    out.textContent = document.execCommand('copy') ? 'Prompt copied' : promptText;
    el.remove();
    source.focus();
  }
  clearTimeout(timer);
  out.hidden = false;
  timer = setTimeout(() => (out.hidden = true), 2300);
}

// A single clock for the few toys actually being played with.
const toys = [...document.querySelectorAll('[data-format]')];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const playing = new Map();
let tick, selected, drag;
const parts = new Map(
  toys.map((toy) => [
    toy,
    [...toy.querySelectorAll('[data-motion]')].map((el) => {
      const [x, y] = el.dataset.pivot.split(' ').map(Number);
      const keys = JSON.parse(el.dataset.motion).map(([dx = 0, dy = 0, a = 0, w = 1, h = w, shear = 0]) => [
        dx,
        dy,
        a,
        w,
        h,
        shear,
      ]);
      return (t) => {
        const f = t * (keys.length - 1),
          i = Math.min(Math.floor(f), keys.length - 2);
        const [dx, dy, a, w, h, shear] = keys[i].map((v, k) => v + (keys[i + 1][k] - v) * (f - i));
        el.setAttribute(
          'transform',
          `translate(${x + dx} ${y + dy}) rotate(${a}) matrix(${w} ${shear} 0 ${h} 0 0) translate(${-x} ${-y})`,
        );
      };
    }),
  ]),
);
// Project the visible hemisphere onto the disc, keeping the brass pin fixed.
const continents = $('[data-coasts]');
const coasts = JSON.parse(continents.dataset.coasts);
const meridians = $('[data-meridians]');
const radians = Math.PI / 180;
parts.get(continents.closest('button')).push((t) => {
  const centre = -32 + 145 * t;
  continents.setAttribute(
    'd',
    coasts
      .map((points) => {
        const longitudes = points.map(([lon]) => lon - centre);
        const shift = longitudes[0] < -180 ? 360 : 0;
        if (longitudes.every((l) => l + shift < -90) || longitudes.every((l) => l + shift > 90)) return '';
        const xy = points.map(([lon, lat]) => {
          const angle = Math.min(90, Math.max(-90, lon + shift - centre)) * radians;
          return [75 * Math.cos(lat * radians) * Math.sin(angle), -75 * Math.sin(lat * radians)]
            .map(Math.round)
            .join(' ');
        });
        return 'M' + xy.join('L') + 'Z';
      })
      .join(''),
  );
  let lines = '';
  for (let lon = -150; lon <= 210; lon += 30) {
    const angle = lon - centre;
    if (Math.abs(angle) < 90) lines += 'M0 -75Q' + Math.round(150 * Math.sin(angle * radians)) + ' 0 0 75';
  }
  meridians.setAttribute('d', lines);
});
const poses = new WeakMap();
function pose(toy, t) {
  if (poses.get(toy) === t) return;
  poses.set(toy, t);
  for (const draw of parts.get(toy)) draw(t);
}
function stop(toy) {
  if (drag?.toy === toy) drag = null;
  playing.delete(toy);
  toy.classList.remove('moving');
  pose(toy, reduce.matches ? 1 : 0);
}
function advance(now) {
  tick = 0;
  for (const [toy, start] of playing) {
    if (drag?.toy === toy && drag.moved) continue;
    const t = (now - start) / 1100;
    if (t >= 2.1) {
      stop(toy);
      continue;
    }
    const p = Math.max(0, Math.min(t, 1, (2.1 - t) / 0.75));
    pose(toy, p * p * (3 - 2 * p));
  }
  if (playing.size > (drag?.moved ? 1 : 0)) tick = requestAnimationFrame(advance);
}
function dismiss() {
  selected?.classList.remove('playing');
  selected = null;
}
function play(toy) {
  dismiss();
  selected = toy;
  toy.classList.add('playing');
  const hint = toy.querySelector('small');
  hint.style.marginLeft = '';
  toy.classList.toggle('below', toy.getBoundingClientRect().top < hint.offsetHeight + 55);
  const box = hint.getBoundingClientRect();
  hint.style.marginLeft = Math.max(12 - box.left, Math.min(0, innerWidth - 12 - box.right)) + 'px';
  if (reduce.matches || playing.has(toy) || document.hidden) return;
  const bounds = toy.getBoundingClientRect();
  if (bounds.bottom <= 0 || bounds.top >= innerHeight) return;
  if (playing.size >= 3) stop(playing.keys().next().value);
  toy.classList.add('moving');
  playing.set(toy, performance.now());
  if (!tick) tick = requestAnimationFrame(advance);
}
const sleeper = new IntersectionObserver((entries) => {
  for (const { target, isIntersecting } of entries)
    if (!isIntersecting) {
      if (playing.has(target)) stop(target);
      if (target === selected) dismiss();
    }
});
for (const toy of toys) {
  stop(toy);
  sleeper.observe(toy);
  toy.onpointerenter = (e) => {
    if (e.pointerType !== 'touch') play(toy);
  };
  toy.onpointerleave = (e) => {
    if (e.pointerType !== 'touch' && selected === toy && !toy.matches(':focus-visible')) dismiss();
  };
  toy.onfocus = () =>
    requestAnimationFrame(() => {
      if (document.activeElement === toy) play(toy);
    });
  toy.onblur = () => {
    if (selected === toy) dismiss();
  };
  // A horizontal pull scrubs the mechanism. Leave vertical gestures to the page.
  let dragged = false;
  toy.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    dragged = false;
    play(toy);
    if (reduce.matches) return;
    toy.setPointerCapture(e.pointerId);
    drag = { toy, x: e.clientX, width: toy.offsetWidth };
  };
  toy.onpointermove = (e) => {
    if (drag?.toy !== toy || !e.isPrimary) return;
    const dx = Math.abs(e.clientX - drag.x);
    if (dx < 7 && !drag.moved) return;
    dragged = drag.moved = true;
    drag.phase = Math.min(1, dx / (drag.width * 0.55));
    pose(toy, drag.phase);
  };
  toy.onlostpointercapture = () => {
    if (drag?.toy !== toy) return;
    if (drag.moved) {
      // Resume the return stroke at the hand's last position.
      let low = 0,
        high = 1;
      for (let i = 0; i < 10; i++) {
        const p = (low + high) / 2;
        if (p * p * (3 - 2 * p) < drag.phase) low = p;
        else high = p;
      }
      playing.set(toy, performance.now() - 1100 * (2.1 - 0.75 * high));
      if (!tick) tick = requestAnimationFrame(advance);
    }
    drag = null;
  };
  toy.onclick = (e) => {
    if (dragged && e.detail) return;
    play(toy);
    copy('$site-styles use the ' + toy.dataset.format.toLowerCase() + ' format for ', toy);
  };
}
reduce.onchange = () => toys.forEach(stop);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') dismiss();
});
document.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('[data-format]')) dismiss();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) for (const toy of playing.keys()) stop(toy);
});
