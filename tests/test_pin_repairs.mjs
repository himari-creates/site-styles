import assert from 'node:assert/strict';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { root } from '../site-styles/scripts/pins.mjs';
import { browser, inspect, pageURL } from '../site-styles/scripts/look.mjs';
import { habits } from '../site-styles/scripts/habits.mjs';
import { exits } from '../site-styles/scripts/exits.mjs';

const c = await browser();
const open = async (id, file = 'index.html') => {
  await c.navigate(pageURL(join(root, 'board/sites', id, file)));
};
const click = async (selector) => {
  await c.evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);
  await wait(200);
};
const clean = async () => {
  const { issues } = await c.evaluate(`(${inspect})(innerWidth)`);
  assert.deepEqual([...issues,...await c.evaluate(`(${habits})()`),...c.errors], []);
};
try {
  await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const [w,h] of [[390,844],[1440,900],[1920,1080]]) {
    await c.size(w,h);
    await open('11-raster');
    const choose = index => c.evaluate(`(() => {
      const field = document.querySelector('select');
      field.selectedIndex = ${index};
      field.dispatchEvent(new Event('change'));
    })()`);
    for (let i=0; i<7; i++) {
      await choose(i);
      assert.equal(await c.evaluate("document.querySelector('.stampNum').textContent"),String(i+1));
      assert(await c.evaluate("document.querySelector('.stageStamp strong').getBoundingClientRect().right <= innerWidth"));
      await clean();
    }
    await click('.stageStamp');
    assert.equal(await c.evaluate('location.hash'),'#stages/7');
    await click('.stats button');
    assert.equal(await c.evaluate('location.hash'),'#results/7');
    await clean();
    await click('#mode');
    await click('table [data-rider="3"]');
    const heading = "document.querySelector('h1').innerText";
    const rider = await c.evaluate(heading);
    assert.match(rider,/COSTA/i);
    await c.reload();
    assert.equal(await c.evaluate(heading),rider);
    await choose(5);
    const other = await c.evaluate(heading);
    assert.notEqual(other,rider);
    await c.reload();
    assert.equal(await c.evaluate(heading),other);
    await c.evaluate('history.back()');
    await wait(250);
    assert.equal(await c.evaluate('location.hash'),'#results/7');
    await clean();
    await click('#menu');
    await click('nav [data-go=climbs]');
    await choose(3);
    await click('.climbCopy button');
    assert.equal(await c.evaluate('location.hash'),'#stages/1');
    for (const [id,key] of [['14-helpdesk','#bell']]) {
      await open(id);
      await c.evaluate(`document.querySelector('${key}').scrollIntoView({block:'center'})`);
      await click(key);
      await wait(650);
      assert.equal(await c.evaluate('document.querySelector("main").scrollTop'),0);
      await clean();
    }
    await open('20-corkboard');
    const stops = await c.evaluate("document.querySelectorAll('.stop>button').length");
    assert(stops>0);
    for (let i=0;i<stops;i++) {
      await c.evaluate(`document.querySelectorAll('.stop>button')[${i}].click()`);
      await wait(100);
      assert(await c.evaluate(`(() => {
        const b=document.querySelector('.index button:last-child').getBoundingClientRect();
        const v=document.querySelector('#viewport').getBoundingClientRect();
        return b.bottom<=v.bottom && b.top>=v.top;
      })()`), w+' stop '+i);
    }
    await open('21-airshow');
    await click('[data-go=tour]');
    await wait(900);
    assert.deepEqual(await c.evaluate(`(${exits})()`),[]);
    // The page takes focus. The way home is the first stop from there.
    assert(await c.evaluate("document.activeElement.matches('#tour')"));
    for (const type of ['keyDown','keyUp'])
      await c.send('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    assert(await c.evaluate("document.activeElement.matches('#tour [data-home]')"));
    await c.send('Input.dispatchKeyEvent',{type:'keyDown',text:'\r',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
    await wait(1050);
    assert(await c.evaluate("document.querySelector('#tour').hidden"));
  }
  await c.size(390,844);
  await open('08-statute');
  await click('.row[data-go=article]');
  await wait(900);
  await clean();
  await open('02-phosphor','grown.html');
  assert(await c.evaluate(`document.querySelector('.level1 a').offsetLeft !== document.querySelector('.level0 a').offsetLeft`));
  await open('13-console');
  assert(await c.evaluate(`['.wave','.swing'].map(s=>document.querySelector(s+' .diagram').offsetTop <
    document.querySelector(s+' .scrap').offsetTop).join() === 'true,false'`));
  await open('17-crayon','grown.html');
  assert(await c.evaluate(`[...document.querySelectorAll('.mob a')].every(e=>e.clientWidth>=innerWidth/3)`));
  await open('10-dossier');
  await click('[data-go=people]');
  await wait(900);
  await clean();
  await click('[data-person="1"]');
  assert(await c.evaluate("document.querySelector('.reel').getBoundingClientRect().bottom <= document.querySelector('.statement').getBoundingClientRect().top"));
  assert.equal(await c.evaluate("document.querySelector('.statement h2').textContent"),'Mabel Finch');
  await clean();
  console.log('PASS pin layouts, scene scrolling, keyboard return, selections and cold rider routes');
} finally {
  await c.close();
}
