import { formats } from '../site-styles/scripts/formats.mjs';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { browser, pageURL } from '../site-styles/scripts/look.mjs';
import { root, pins } from '../site-styles/scripts/pins.mjs';
const temp = mkdtempSync(join(tmpdir(), 'installed-board-'));
const installed = join(temp, 'site-styles');
for (const file of ['kit/routes.js', 'board/index.html', 'board/wall.css', 'board/wall.js', 'board/covers'])
  cpSync(join(root, file), join(installed, file), { recursive: true });
mkdirSync(join(installed, 'board/sites/12-folio'), { recursive: true });
writeFileSync(join(installed, 'board/sites/12-folio/index.html'), '<title>Preview fixture</title>');
const c = await browser(),
  url = pageURL(join(installed, 'board'));
try {
  for (const [w, h, mode] of [
    [1440, 900, 'normal'],
    [1920, 1080, 'normal'],
    [390, 844, 'reduce'],
    [390, 844, 'fallback'],
  ]) {
    await c.size(w, h);
    await c.send('Emulation.setEmulatedMedia', {
      features: [{ name: 'prefers-reduced-motion', value: mode === 'reduce' ? 'reduce' : 'no-preference' }],
    });
    await c.navigate(url);
    if (mode === 'fallback') await c.evaluate('document.startViewTransition=undefined');
    assert.equal(await c.evaluate('document.images.length'), pins.length);
    assert(
      await c.evaluate(
        '[...document.images].every(img=>img.naturalWidth>0)&&document.documentElement.scrollWidth===innerWidth',
      ),
    );
    assert.deepEqual(
      await c.evaluate(
        `toys.map(t=>[t.dataset.format,t.querySelector('small').textContent]).sort((a,b)=>a[0].localeCompare(b[0]))`,
      ),
      [...formats].sort((a, b) => a.name.localeCompare(b.name)).map(({ name, line }) => [name, line]),
    );
    assert(
      await c.evaluate(`toys.every((t,i)=>{
      const a=t.getBoundingClientRect();
      return t.querySelector('svg [data-motion],svg [data-coasts]') && t.querySelector('b').innerText===t.dataset.format &&
        a.left>=0 && a.right<=innerWidth && toys.slice(i+1).every(b=>{
          const r=b.getBoundingClientRect();
          return Math.min(a.bottom,r.bottom)-Math.max(a.top,r.top)<2 ||
            Math.min(a.right,r.right)-Math.max(a.left,r.left)<2;
        });
    })`),
      'distinct targets within the wall at ' + w,
    );
    await c.evaluate("document.querySelector('aside').scrollIntoView();toys[1].focus()");
    // Focus schedules play on the next frame. Wall-clock sleep can
    // expire before Chrome finishes laying out the newly visible wall.
    await c.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))');
    assert(await c.evaluate("getComputedStyle(toys[1].querySelector('small')).visibility==='visible'"));
    const before = await c.evaluate("toys[1].querySelector('svg').innerHTML");
    await wait(160);
    assert.equal((await c.evaluate("toys[1].querySelector('svg').innerHTML")) === before, mode === 'reduce');
    if (mode === 'normal') {
      const { x, y } = await c.evaluate(
        '(()=>{const b=toys[1].getBoundingClientRect();return {x:b.left+b.width/2,y:b.top+100}})()',
      );
      const mouse = (type, dx = 0) =>
        c.send('Input.dispatchMouseEvent', {
          type,
          x: x + dx,
          y,
          button: 'left',
          buttons: type === 'mouseReleased' ? 0 : 1,
          clickCount: 1,
        });
      await mouse('mousePressed');
      await mouse('mouseMoved', 80);
      assert(await c.evaluate('drag.moved && drag.phase>0'));
      await mouse('mouseReleased', 80);
      await c.evaluate('toys.slice(0,4).forEach(play)');
      assert.equal(await c.evaluate('playing.size'), 3);
      await c.evaluate('scrollTo(0,0)');
      await wait(150);
      assert.equal(await c.evaluate('playing.size'), 0);
    }
    await c.evaluate("input.value='cutaway';input.dispatchEvent(new Event('input'))");
    assert(
      await c.evaluate(
        "toys.filter(t=>!t.hidden).length===1 && !toys[1].hidden && !document.querySelector('aside').hidden",
      ),
    );
    await c.evaluate(
      "Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>window.__copy=s}});document.querySelector('[data-format=Cutaway]').click()",
    );
    assert.equal(await c.evaluate('window.__copy'), '$site-styles use the cutaway format for ');
    await c.evaluate("window.__copy='';toys[1].focus()");
    await c.send('Input.dispatchKeyEvent', { type: 'keyDown', text: '\r', key: 'Enter', windowsVirtualKeyCode: 13 });
    await c.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', windowsVirtualKeyCode: 13 });
    assert.equal(await c.evaluate('window.__copy'), '$site-styles use the cutaway format for ');
    if (w === 390) {
      await c.send('Emulation.setTouchEmulationEnabled', { enabled: true });
      const point = await c.evaluate(
        "(()=>{toys[1].scrollIntoView({block:'center'});window.__copy='';const b=toys[1].getBoundingClientRect();return {x:b.left+50,y:b.top+55}})()",
      );
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await wait(250);
      assert.equal(await c.evaluate('window.__copy'), '$site-styles use the cutaway format for ');
      await c.send('Emulation.setTouchEmulationEnabled', { enabled: false });
    }
    for (const term of ['cosy', 'wet', 'loud', '#12']) {
      const matches = await c.evaluate(
        `(()=>{const q=document.querySelector('input');q.value='${term}';q.dispatchEvent(new Event('input'));return document.querySelectorAll('[data-pin]:not([hidden])').length})()`,
      );
      assert(term === '#12' ? matches === 1 : matches > 0);
    }
    await c.evaluate(
      "Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.__copy=s}});document.querySelector('[data-pin]:not([hidden])').click()",
    );
    assert(
      await c.evaluate(
        "!document.querySelector('#visit').hidden && document.querySelector('iframe').src.endsWith('/12-folio/index.html')",
      ),
    );
    await wait(250);
    const frames = await c.send('Page.getFrameTree');
    const child = frames.frameTree.childFrames[0].frame;
    assert.equal(child.url, pageURL(join(installed, 'board/sites/12-folio')));
    assert(!child.unreachableUrl);
    await c.evaluate("document.querySelector('#copy').click()");
    assert.equal(await c.evaluate('window.__copy'), '$site-styles use style 12 for ');
    await c.evaluate(mode === 'normal' ? 'history.back()' : "document.querySelector('[data-back]').click()");
    await wait(1100);
    assert(
      await c.evaluate("document.querySelector('#visit').hidden&&document.activeElement.dataset.pin==='12-folio'"),
      mode,
    );
    assert.deepEqual([...c.errors], []);
  }
  console.log(
    'PASS toys, motion cap, drag, file board, search, live preview, prompt, reduced motion, immediate swap, Back and focus',
  );
} finally {
  await c.close();
  rmSync(temp, { recursive: true, force: true });
}
