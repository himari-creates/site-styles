import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, copyFileSync, rmSync } from 'node:fs';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';
import { setTimeout as wait } from 'node:timers/promises';
import { root } from '../site-styles/scripts/pins.mjs';
const dir = mkdtempSync(join(tmpdir(), 'routes-'));
process.env.XDG_STATE_HOME = dir;
const { browser, pageURL, look } = await import('../site-styles/scripts/look.mjs');
const { workspace } = await import('../site-styles/scripts/start.mjs');
let c = await browser();
const html = (name, body) =>
  writeFileSync(
    join(dir, name + '.html'),
    `<!doctype html><meta name="viewport" content="width=device-width"><title>${name}</title>
<style>body{margin:0;font:20px Arial}a{text-decoration:none}h1{margin:0}section{height:76vh}i{display:block;width:33vw;height:35vh;background:coral}</style>${body}`,
  );
const shots = () => JSON.parse(readFileSync(join(workspace(dir), 'shots/files.json')));
try {
  copyFileSync(join(root, 'kit/routes.js'), join(dir, 'routes.js'));
  html(
    'index',
    `<main style="height:400vh;padding-top:160vh"><a href="#thread"><i></i>Thread</a></main>
 <article hidden style="height:500vh"><i></i><button data-back>Return</button></article>
 <script src="routes.js"></script><script>
 const link=document.querySelector('a'), home=document.querySelector('main'), detail=document.querySelector('article');
 routes(id=>{home.hidden=!!id;detail.hidden=!id;return {title:id?'Thread':'Home',focus:id?detail:home}})
 </script>`,
  );
  await c.size(390, 844);
  const url = pageURL(dir);
  await c.navigate(url);
  assert(await c.evaluate('document.activeElement===document.body'));
  await c.evaluate('scrollTo(0,1250);link.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true}));link.click()');
  assert(await c.evaluate('document.activeElement===detail&&getComputedStyle(detail).outlineStyle==="none"'));
  await wait(1000);
  assert(await c.evaluate('scrollY===0&&location.hash==="#thread"&&document.title==="Thread"&&!detail.hidden'));
  await c.evaluate('scrollTo(0,2267);history.back()');
  await wait(1100);
  assert(await c.evaluate('scrollY===1250&&!home.hidden&&document.activeElement===link'));
  await c.evaluate('history.forward()');
  await wait(1100);
  assert(await c.evaluate('scrollY===2267&&!detail.hidden'));
  await c.send('Page.reload');
  await wait(550);
  assert(await c.evaluate('scrollY===2267&&document.title==="Thread"&&!detail.hidden'));
  await c.evaluate('history.back()');
  await wait(1100);
  assert(await c.evaluate('scrollY===1250&&!home.hidden'));
  assert(await c.evaluate('document.activeElement===link'));
  await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});
  assert(await c.evaluate('document.activeElement===detail&&detail.matches(":focus-visible")'));
  await c.evaluate('history.back()');
  await wait(350);
  await c.navigate('about:blank');
  await c.navigate(url + '#thread');
  assert(await c.evaluate('!detail.hidden'));
  await c.evaluate('document.querySelector("button").click()');
  await wait(1100);
  assert(await c.evaluate('!location.hash&&!home.hidden'));
  html(
    'index',
    '<nav><button aria-expanded="false" onclick="this.nextElementSibling.hidden=false">Browse</button><a hidden href="volume.html">Volume</a></nav><main style="width:80%;margin:8vh auto;height:60vh">Contents</main>',
  );
  html(
    'volume',
    `<h1>Volume</h1>${[1, 2, 3, 4, 5, 6].map((i) => '<section><h2>Part ' + i + '</h2><p>' + 'A long stretch of reading. '.repeat(14) + '</p></section>').join('')}
 <ul>${Array.from({ length: 14 }, (_, i) => '<li><a href="#entry-' + i + '">Entry ' + i + '</a></li>').join('')}</ul>
 <script>history.scrollRestoration='manual';document.onclick=e=>{e.preventDefault();history.pushState({},'',e.target.hash);document.body.innerHTML='<h1>Reading</h1><div style="width:110vw">Text</div>'};onpopstate=()=>location.reload()</script>`,
  );
  // The origin is a point between stops, even if the detail scrolls or reloads.
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await c.size(width, height);
    for (const [pin, control, top] of [
      ['23-contraption', 'Inspect The remote butterer', 27],
      ['23-contraption', 'Inspect The tea cooler', 2500],
      ['24-contour', 'Enter The Quarry', 5000],
    ]) {
      await c.navigate(pageURL(join(root, 'board/sites', pin)));
      for (const reload of [false, true]) {
        await c.evaluate(`scrollTo(0,${top});document.querySelector('[aria-label="${control}"]').click()`);
        await wait(1200);
        if (reload) {
          await c.reload();
          await wait(1000);
        }
        assert(await c.evaluate('location.hash && !!document.querySelector(".exit")'), control);
        await c.evaluate('scrollTo(0,document.body.scrollHeight);history.back()');
        await wait(1300);
        assert.equal(await c.evaluate('!location.hash && scrollY'), top, [width, control, reload].join(' '));
      }
    }
  }
  await c.close();
  c = null;
  const bad = (await look(dir)).join('\n');
  for (const fact of [
    'Back lost the place',
    'dead address on reload',
    'horizontal overflow',
  ])
    assert(bad.includes(fact), bad);
  assert(shots().some((f) => f.endsWith('middle-1.jpg')));
  assert(!bad.includes('page inside a margin'));
  assert.equal(shots().filter((f) => f.endsWith('views-1.jpg')).length, 4);
  assert(shots().some((f) => f.endsWith('place-2-views-2.jpg')));
  html('index', '<ul>' + Array.from({ length: 15 }, (_, i) => '<li>Reading ' + i + '</li>').join('') + '</ul>');
  assert((await look(dir)).some((f) => f.includes('15 entries, all sampled pages fit in one window')));
  assert(!shots().some((f) => basename(f).startsWith('middle-')));
  html('later', '<h1>Later</h1>');
  html(
    'index',
    '<a href="later.html" hidden>Later</a><script>setTimeout(()=>document.querySelector("a").hidden=false,1000)</script>' +
      '<main style="background:linear-gradient(white,tan)">' +
      [1, 2, 3]
        .map(
          (n) =>
            '<section><h2>Group</h2><div style="display:grid;grid-template-columns:repeat(' +
            n +
            ',1fr)">' +
            '<article>Grounded reading</article>'.repeat(18) +
            '</div></section>',
        )
        .join('') +
      '</main>',
  );
  const varied = (await look(dir)).join('\n');
  assert(shots().some((f) => f.endsWith('place-1-views-1.jpg')));
  assert(!/same arrangement|same skeleton|flat ground/.test(varied), varied);
  // Short interiors belong in the blind review too. Different headings
  // and illustrations cannot make identical paragraphs two destinations.
  html('index','<h1>Atlas</h1><a href="alpha.html">Alpha</a><a href="beta.html">Beta</a><a href="gamma.html">Gamma</a>');
  const copy = 'Every leaf is measured from its stem to the tip. The underside has a silver cast that shows up best in the early hours after sunrise.';
  writeFileSync(join(dir,'ink.svg'),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="M5 50Q20 35 90 50M70 30L90 50L70 70" stroke="black" fill="none"/></svg>');
  html('alpha','<main><h1>Alpha</h1><img width="90" src="ink.svg"><p>'+copy+'</p></main>');
  html('beta','<main><h1>Beta</h1><div style="mask:url(ink.svg);background:green;width:120px;height:120px"></div><p>'+copy+'</p></main>');
  html('gamma','<main><h1>Gamma</h1><p>'+copy+' A different specimen.</p></main>');
  const twins = await look(dir);
  assert(twins.some(f=>f.includes('Alpha') && f.includes('Beta') && f.includes('repeat the same text')),twins);
  assert(!twins.some(f=>f.includes('Gamma') && f.includes('repeat the same text')),twins);
  assert(twins.some(f=>f.includes('drawn arrow') && f.includes('IMG')),twins);
  assert(twins.some(f=>f.includes('drawn arrow') && f.includes('DIV')),twins);
  assert(shots().some(f=>f.endsWith('middle-1.jpg')));
  // Both routes work on click. Only one installs its view on a cold start.
  html('index', `<h1>Home</h1><a href="#slow">Slow</a><a href="#lost">Lost</a>
    <script>
    function show(){document.querySelector('h1').textContent=location.hash || 'Home'}
    onhashchange=()=>location.hash ? show() : setTimeout(show,800);
    if(location.hash==='#slow')setTimeout(show,900);
    </script>`);
  const delayed = await look(dir);
  assert(!delayed.some((issue) => issue.includes('Back lost')), delayed.join('\n'));
  const cold = delayed.filter((issue) => issue.includes('dead address on reload'));
  assert.equal(cold.length, 1, cold.join('\n'));
  assert.match(cold[0], /#lost/);
  console.log('PASS hash routing, direct load, scroll history, nested files, repeated entries and broken routes');
} finally {
  await c?.close();
  rmSync(dir, { recursive: true, force: true });
}
