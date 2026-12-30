import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync, copyFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { chromePath, stateRoot } from '../site-styles/scripts/platform.mjs';
import { root, pins } from '../site-styles/scripts/pins.mjs';
const dir = mkdtempSync(join(tmpdir(), 'contact # % 李-'));
process.env.XDG_STATE_HOME = dir;
const { look, browser, pageURL, summaries, handoff, inspect } = await import('../site-styles/scripts/look.mjs');
const { workspace } = await import('../site-styles/scripts/start.mjs');
const win = { LOCALAPPDATA: 'D:\\李 Wei\\Local', Path: '"D:\\Apps Here";E:\\bin' };
for (const file of [
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  win.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'D:\\Apps Here\\chrome.exe',
]) assert.equal(chromePath(win, 'win32', (p) => p === file), file);
assert.equal(chromePath(win, 'win32', () => true).endsWith('chrome.exe'), true);
assert.equal(stateRoot(win, 'win32'), win.LOCALAPPDATA);
assert.equal(chromePath({ PATH: '/opt/a b:/bin' }, 'linux', p => p.endsWith('/google-chrome-stable')),
  '/opt/a b/google-chrome-stable');
assert.equal(chromePath({}, 'linux', () => false), undefined);
assert.equal(pageURL(pathToFileURL(dir).href), pageURL(dir));
assert.equal(workspace(pathToFileURL(dir).href), workspace(dir));
assert.match(pageURL(dir), /%20.*%23.*%25/);
const fail = spawnSync(process.execPath, [join(root, 'scripts/look.mjs'), dir], {
  env: { ...process.env, CHROME_PATH: process.execPath }, encoding: 'utf8', timeout: 40000, killSignal: 'SIGKILL',
});
assert.equal(fail.status, 2, fail.stderr);
assert.match(fail.stderr, /^The look checks did not run.*(Browser|pipe|EPIPE|ECONNRESET)/i);
let c = await browser(true);
try {
  assert.equal(handoff(0), 'Ready to hand over. End your message with: Still weak: …');
  assert.equal(handoff(2), 'Not ready: 2 faults above must be gone.');
  assert.deepEqual(
    summaries(['1440 door underline on First', '390 door underline on Second', '390 door icon beside Home']),
    ['2 × 1440 door underline on First', '390 door icon beside Home'],
  );
  const file = join(dir, 'index.html');
  copyFileSync(join(root, 'kit/routes.js'), join(dir, 'routes.js'));
  writeFileSync(
    file,
    `<!doctype html><meta name="viewport" content="width=device-width">
 <style>body{margin:0}button{height:45px;background:yellow}img{width:48vw}
 #door{height:225vh}#room{padding-left:50vw}#room img{width:28vw}
 button:focus-visible{outline:4px solid blue!important}
 #burst:before{content:'';position:absolute;inset:0;clip-path:polygon(0% 50%,50% 0%,100% 50%,50% 100%);background:orange}
 #burst{position:relative}</style>
 <main id="door"><i style="position:absolute;left:100%;width:114px;height:10px"></i><button id="openIt"><img alt="Fish" src="fish.svg"></button><button id="burst">Open</button>
 <h1>On shore</h1><u>Underlined</u><p style="font-size:12px">This little paragraph is much too small for reading.</p>
 <div style="margin-top:110vh"><h2>Last words</h2><span style="position:absolute">Overlapping text</span><span style="position:absolute">Another phrase</span></div></main>
 <section id="room" hidden><h2>In the water</h2>
 <img src="fish.svg"><input><button data-back>Done</button></section>
 <script src="routes.js"></script><script>const go=routes(id=>{door.hidden=!!id;room.hidden=!id;return {title:id?'Room':'Door',focus:id?room:null}});openIt.onclick=()=>go('room',openIt)</script>`,
  );
  writeFileSync(
    join(dir, 'fish.svg'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><ellipse cx="50" cy="40" rx="45" ry="36" fill="teal"/></svg>',
  );
  await c.size(1440, 900);
  const scene = async (html) => c.evaluate(`(() => {
    document.body.innerHTML = ${JSON.stringify(html)};
    return (${inspect})(1440).issues.join(" ");
  })()`);
  const consolePage = (tabs) => '<header>Maker</header><main style="margin:60px;background:gold;border:4px solid;height:960px"><div style="display:flex">'+
    ['One','Two','Three','Four'].map(t=>tabs?'<a aria-current="page" href="#'+t+'">'+t+'</a>':'<button>'+t+'</button>').join('')+
    '</div><section><h2>The press</h2><p>Copy</p></section></main>';
  assert.match(await scene(consolePage(true)), /framed device.*4 page tabs/);
  assert.doesNotMatch(await scene(consolePage(false)), /framed device/);
  const clip = (css) => '<div style="overflow:clip;height:50px"><div style="' + css +
    '"><p style="margin:0;padding-top:44px">Clipped line</p></div></div>';
  assert.match(await scene(clip('')), /cut-off text/);
  assert.doesNotMatch(await scene(clip('position:fixed;top:40px')), /cut-off text/);
  assert.doesNotMatch(await scene(clip('height:50px;overflow:auto')), /cut-off text/);
  const overlap = (paint) => '<div style="position:absolute">Text below</div>' +
    '<div style="position:absolute;background:' + paint + '"><span>Text above</span></div>';
  assert.match(await scene(overlap('transparent')), /text collision/);
  assert.doesNotMatch(await scene(overlap('white')), /text collision/);
  const rail = (overflow,offset) => '<div style="overflow:clip;width:120px">' +
    '<div style="width:120px;overflow:'+overflow+';white-space:nowrap">' +
    '<span style="display:block;margin-left:'+offset+'px;width:300px">The rest of the long heading</span></div></div>';
  assert.match(await scene(rail('visible',0)), /cut-off text/);
  assert.doesNotMatch(await scene(rail('auto',0)), /cut-off text/);
  const reel = overflow => '<div style="height:30px;overflow:'+overflow+'">' +
    '<div style="padding-top:30px">Caption behind</div></div><div>New testimony</div>';
  assert.match(await scene(reel('visible')), /text collision/);
  assert.doesNotMatch(await scene(reel('auto')), /text collision/);
  await c.navigate(pageURL(dir));
  await c.evaluate('openIt.focus()');
  assert(
    await c.evaluate(
      'getComputedStyle(openIt).outlineStyle==="none"&&getComputedStyle(openIt).filter.includes("drop-shadow")',
    ),
  );
  await c.evaluate('burst.focus()');
  assert(await c.evaluate('burst.querySelector("[data-ring] rect").style.clipPath.startsWith("polygon")'));
  await c.evaluate("openIt.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));openIt.focus()");
  assert(
    await c.evaluate('getComputedStyle(openIt).outlineStyle==="none"&&!document.querySelector("[data-ring]")'),
  );
  assert(await c.evaluate('openIt.click();door.hidden&&!room.hidden&&document.activeElement===room'))
  await c.evaluate('history.back()')
  await wait(150)
  assert(await c.evaluate('!door.hidden&&document.activeElement===openIt'))
  await c.close();
  c = null;
  const issues = await look(pathToFileURL(dir).href);
  c = await browser();
  assert(!issues.some((x) => x.includes('blank card')), issues.join('\n'));
  for (const key of ['underline', 'small text', 'text collision'])
    assert(
      issues.some((x) => x.includes(key)),
      key,
    );
  for (const [width, total] of [
    [390, 504],
    [1440, 1554],
  ]) {
    assert(
      issues.some(
        (x) => x.startsWith(width + ' door horizontal overflow') && x.includes('scrollWidth ' + total + 'px'),
      ),
      issues.join('\n'),
    );
    await c.size(width, 844);
    await c.navigate(pageURL(dir));
    await c.evaluate(
      `const sheet=document.createElement('style');sheet.textContent=${JSON.stringify(readFileSync(join(root, 'kit/kit.css'), 'utf8'))};document.head.append(sheet);true`,
    );
    assert.equal(await c.evaluate('document.documentElement.scrollWidth'), width);
    assert(await c.evaluate('scrollTo(0,100);scrollY===100'));
  }
  await c.close();
  c = null;
  const shots = join(workspace(dir), 'shots'),
    files = JSON.parse(readFileSync(join(shots, 'files.json')));
  assert(files.every(existsSync));
  for (const key of ['door-views-1', 'opening', 'place-1-views-1'])
    assert(files.includes(join(shots, key + '.jpg')));
  copyFileSync(join(root, 'board/covers', pins[0].id + '.jpg'), join(dir, 'art.jpg'));
  writeFileSync(
    file,
    `<!doctype html><meta name="viewport" content="width=device-width"><style>
    body{margin:0}main{width:90vw;height:90vh;margin:5vh auto;background:url(art.jpg) center/cover}
    @media(max-width:500px){main{height:40vh}}
    @media(min-width:1600px){main{background-image:url(wide.jpg);mask-image:linear-gradient(black,transparent)}.sail{width:30vw;height:30vh;background:red;animation:sail 4s linear infinite}}
    @keyframes sail{to{transform:translateX(50vw)}}
    article{width:300px;background:white;}
    article span{animation:late 1.4s}
    @keyframes late{0%,70%{color:transparent}100%{color:black}}
    </style><main><div class="sail"></div><article><span>Delayed printing</span></article></main>`,
  );
  copyFileSync(join(dir, 'art.jpg'), join(dir, 'wide.jpg'));
  const backdrop = await look(dir);
  assert(
    backdrop.some((x) => x.includes('blank card half-way') && x.includes('Delayed printing')),
    backdrop.join('\n'),
  );
  assert(backdrop.some((x) => x.includes('page inside a margin')));
  assert.deepEqual(
    backdrop
      .filter((x) => x.includes('one flat picture'))
      .map((x) => x.split(' ')[0])
      .sort(),
    ['1440', '1920'],
  );
  writeFileSync(
    file,
    `<!doctype html><meta name="viewport" content="width=device-width"><style>
    body{margin:0;font:20px Arial}button,a{background:none;font:inherit;position:relative;display:inline-block;border:0;padding:0;margin:6px}
    .stroke:after{content:"";position:absolute;bottom:-1px;left:0;width:100%;border-top:2px solid;transform:rotate(-2deg)}
    .bg{background:linear-gradient(red,red) bottom/100% 2px no-repeat}
    .rule,input{border:0;border-bottom:2px solid}
    .disc{width:44px;height:44px;border-radius:50%;background:teal}
    .shape svg{position:absolute;left:0;bottom:-2px;width:100%;height:5px}
    header svg{width:22px;height:22px;vertical-align:middle}
    .cut img,.photo img{width:95px;height:95px;display:block}.cut img{clip-path:circle(45%)}
    .cut:focus-visible{outline:2px solid}.photo{mix-blend-mode:multiply}
    .photo:focus-visible{filter:drop-shadow(0 0 3px black);outline:0}
    dialog{width:65vw;height:48vh}dialog::backdrop{background:#1239}
    #scene{position:absolute;inset:0;width:100%;height:56vh;mask-image:linear-gradient(black,transparent);z-index:-1}
    </style><img src="art.jpg" id="scene"><header><h1><svg><circle cx="10" cy="10" r="9"/></svg> Orchard</h1></header>
    <button aria-pressed="false" class="stroke">About</button>
    <button aria-pressed="false" class="bg">Contact</button>
    <button aria-pressed="false" class="rule">Visit</button>
    <button aria-pressed="false" class="shape">Menu<svg><path d="M0 3H90" stroke="red"/></svg></button>
    <button aria-pressed="false" class="disc">→</button>
    <button aria-pressed="false" class="disc">×</button>
    <button aria-pressed="false" class="disc" aria-label="Play">▶</button>
    <button aria-pressed="false" class="disc" aria-label="Coin">50</button>
    <input aria-label="Writing line">
    <button aria-pressed="false" class="cut" aria-label="Cutout"><img src="art.jpg"></button>
    <button aria-pressed="false" class="photo" aria-label="Flower"><img src="art.jpg"></button>
    <button data-place onclick="document.querySelector('dialog').showModal()">Request</button>
    <section style="font-size:24px;rotate:8deg;width:135px"><strong>Midnight!</strong><svg style="display:block;width:120px;height:8px"><path d="M0 4Q60 0 120 4" stroke="red"/></svg></section>
    <div><span class="stroke" style="position:relative">Sunrise</span></div>
    <div><h2>Today</h2><button>Air</button><button>Sea</button></div>
    <div role="tablist"><button role="tab">Day</button><button role="tab">Night</button></div>
    <div><button>← Previous</button>Artwork<button>Next →</button></div>
    <div style="display:flex;justify-content:space-between"><button>← Shelf</button><button>↑ Return</button></div>
    <div><button>Hill</button><button style="top:24px">Valley</button></div>
    <div><button aria-pressed="true">Cold</button><button aria-pressed="false">Hot</button></div>
    <div style="display:flex">${'MTWTFSS'
      .split('')
      .map((d) => '<button>' + d + '</button>')
      .join('')}</div>
    <div><span>Flour</span><svg width="55" height="4"><path d="M0 0H50"/></svg></div>
    <ul><li style="border-bottom:1px solid">Rolls</li><li>Buns</li></ul>
    <footer style="display:flex;position:fixed;bottom:0">${['Wind', 'Tide', 'Humidity'].map((n) => '<button style="display:grid"><svg width="32" height="32"></svg>' + n + '<b>Reading</b></button>').join('')}</footer>
    <dialog>Samples<button onclick="this.parentNode.close()">Close</button></dialog>`,
  );
  const facts = (await look(dir)).join('\n');
  for (const fact of [
    'underline on Midnight!',
    'underline on Sunrise',
    'underline on About',
    'underline on Contact',
    'underline on Visit',
    'underline on Menu',
    'ring or disc around →',
    'ring or disc around ×',
    'icon beside Orchard',
    'box over dimmed page',
    'one flat picture',
    'rectangular keyboard focus on Cutout',
    'rectangular keyboard focus on Flower',
  ])
    assert(facts.includes(fact), fact + '\n' + facts);
  assert.doesNotMatch(facts, /button row|capsule|stock top bar|underline on (Rolls|Flour)/);
  assert.doesNotMatch(facts, /ring or disc around (Play|Coin)|underline on Writing line/);
  const reading = (fill) => `<!doctype html><meta name="viewport" content="width=device-width">
    <style>body{margin:0}canvas.back{position:fixed;inset:0;width:100%;height:100%;background:teal;z-index:-1}
    h1 canvas{width:1.5em;height:1em}section{width:72%;margin:auto;height:320vh;background:${fill}}
    button{background:none;border:0;position:relative;font:17px Arial;padding:10px 0}
    button:after{content:'';position:absolute;inset:auto -4px 0;height:7px;background:red;clip-path:polygon(0 50%,90% 0,100% 80%,20% 90%)}</style>
    <canvas class="back"></canvas><header><h1><canvas></canvas> Almanac</h1></header>
    <main><button aria-pressed="true">Yesterday</button><section>Words on a long sheet</section></main>`;
  writeFileSync(file, reading('ivory'));
  const sheet = await look(dir);
  assert(
    sheet.some((x) => x.includes('fixed scenery behind scrolling panel')),
    sheet,
  );
  assert(
    sheet.some((x) => x.includes('icon beside Almanac')),
    sheet,
  );
  assert(
    sheet.some((x) => x.includes('underline on Yesterday')),
    sheet,
  );
  writeFileSync(file, reading('transparent'));
  assert(!(await look(dir)).some((x) => x.includes('page inside a margin')));
  console.log('PASS artwork, focus, contact sheets, lower scroll and instant routes');
} finally {
  await c?.close();
  rmSync(dir, { recursive: true, force: true });
}
