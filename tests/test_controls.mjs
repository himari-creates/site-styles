import assert from 'node:assert/strict';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { mkdtempSync, rmSync, writeFileSync, copyFileSync } from 'node:fs';
import { browser, pageURL } from '../site-styles/scripts/look.mjs';
import { root } from '../site-styles/scripts/pins.mjs';
import { printFacts, responses } from '../site-styles/scripts/print.mjs';

const dir = mkdtempSync(join(tmpdir(), 'controls-'));
const c = await browser();
try {
  for (const f of ['kit.css', 'controls.js']) copyFileSync(join(root, 'kit', f), join(dir, f));
  writeFileSync(
    join(dir, 'index.html'),
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="kit.css"><body><script src="controls.js"></script>`,
  );
  await c.size(1440, 900);
  await c.navigate(pageURL(dir));
  await c.size(390, 844);
  assert.equal(await c.evaluate('innerWidth'), 390);
  assert.equal(await c.evaluate('getComputedStyle(document.body).fontSize'), '19px');
  await c.size(1440, 900);
  const scene = async (html, check = printFacts) => {
    await c.evaluate('document.body.innerHTML=' + JSON.stringify(html));
    return (await c.evaluate('(' + check + ')()')).join('\n');
  };
  const weave = angle => '<div style="background:repeating-linear-gradient(' + angle +
    'deg,#ae763144 0 1px,transparent 1px 3px)">Plain weave</div>';
  assert.doesNotMatch(await scene(weave(55)), /horizontal rule/);
  assert.match(await scene(weave(180)), /horizontal rule/);
  assert.doesNotMatch(
    await scene('<div style="background:linear-gradient(90deg,gray 1px,transparent 1px),linear-gradient(gray 1px,transparent 1px);background-size:48px 48px">Mesh</div>'),
    /horizontal rule/,
  );
  const tile = 'gray 0 1px, transparent 1px 30px';
  assert.doesNotMatch(await scene('<div style="background:repeating-linear-gradient(90deg,'+tile+'),repeating-linear-gradient('+tile+')">Tile</div>'), /horizontal rule/);
  assert.match(await scene('<div style="background:repeating-linear-gradient('+tile+')">Divider</div>'), /horizontal rule/);
  const grid = 'linear-gradient(gray 1px,transparent 1px),linear-gradient(90deg,gray 1px,transparent 1px)';
  assert.doesNotMatch(await scene('<div style="background-image:'+grid+','+grid+';background-size:20px 20px,20px 20px,80px 80px,80px 80px">Drafting paper</div>'), /horizontal rule/);
  assert.match(await scene('<div style="background-image:'+grid+',linear-gradient(red,red);background-size:20px 20px,20px 20px,100% 2px">Actual divider</div>'), /horizontal rule/);
  const paper = colour => '<style>.leaf{position:relative;background:wheat}.leaf:after{content:"";position:absolute;inset:auto 0 -2px;height:5px;background:' +
    colour + ';clip-path:polygon(0 0,100% 0,100% 55%,86% 80%,63% 39%,38% 70%,0 51%)}</style><div class="leaf">Paper edge</div>';
  assert.doesNotMatch(await scene(paper('wheat')), /horizontal rule/);
  assert.match(await scene(paper('black')), /horizontal rule/);
  const text = '<div>Substantial words</div>';
  for (const line of [
    '<hr>',
    '<div style="background:black;height:2px"></div>',
    '<svg width="400" height="6"><line stroke="red" x2="400"/></svg>',
  ])
    assert.match(await scene(text + line), /horizontal rule/, line);
  for (const style of [
    'border-block:1px solid',
    'box-shadow:0 1px black',
    'background:linear-gradient(red,red) bottom/100% 1px no-repeat',
  ])
    assert.match(await scene('<p style="' + style + '">Bound</p>'), /horizontal rule/, style);
  assert.match(
    await scene('<style>p:after{content:"";display:block;height:1px;background:red}</style><p>Below</p>'),
    /horizontal rule/,
  );
  assert.equal(
    await scene(
      '<article style="border:2px solid">Real paper</article><table><tr><td style="border-bottom:1px solid">Name</td><td>Count</td></tr></table><div class="staff">' +
        text +
        '<hr></div>',
    ),
    '',
  );
  assert.equal(
    await scene('<article style="background:wheat;box-shadow:0 2px brown,0 4px tan">Cut paper</article>'),
    '',
  );
  assert.match(
    await scene('<label>Power <output>Low</output><input type="range"></label>'),
    /native slider Power/,
  );
  assert.match(await scene('<input type="range" style="accent-color:red">'), /native slider/);
  assert.match(
    await scene(
      '<div style="width:300px;height:3px;background:black"><div style="position:relative;top:-5px;width:14px;height:14px;border-radius:50%;background:red"></div></div>',
    ),
    /thin slider/,
  );
  for (const [name, path, weight] of [
    ['FauxBold', 'board/sites/08-statute/1.ttf', '800'],
    ['Hair', 'board/sites/11-raster/archivo.ttf', '100 900'],
    ['Script', '../tests/fonts/script.ttf', '400'],
    ['Hand', 'board/sites/15-ledger/Caveat.ttf', '400 700'],
    ['Pixel', 'board/sites/02-phosphor/pixel.ttf', '400'],
    ['Book', '../sites/more/tide-v2/assets/eb-garamond-latin-wght-normal.woff2', '400 800'],
    ['Poster', 'board/sites/14-helpdesk/anton.ttf', '400'],
    ['Type', 'board/sites/10-dossier/elite.ttf', '400'],
  ]) {
    copyFileSync(join(root, path), join(dir, name));
    await c.evaluate(`(async()=>{const f=new FontFace("${name}", "url(${name})", {weight:"${weight}"});
      document.fonts.add(await f.load()); return true})()`);
  }
  for (const font of ['700 19px Hand', '400 16px Pixel', '400 18.4px Poster', '400 18px Type', '700 19px Book'])
    assert.equal(await scene('<label style="font:' + font + '">Label</label>'), '', font);
  for (const font of ['400 19px Book', '100 20px Hair', '800 19px FauxBold'])
    assert.match(await scene('<p style="font:' + font + '">This is a sentence.</p>'), /light text/, font);
  assert.match(await scene(`<p style="font:800 19px Hair;font-variation-settings:'wght' 100">Thin</p>`), /light text/);
  assert.equal(await scene(`<label style="font:400 16px Hand;font-variation-settings:'wght' 700">Bold</label>`), '');
  assert.match(await scene('<p style="font:400 18.4px Poster">Read <em>this</em> sentence.</p>'), /need 19px/);
  assert.match(await scene('<figcaption style="font:400 15px Pixel">First day</figcaption>'), /need 16px/);
  assert.equal(await scene('<p style="font:400 19px Book;-webkit-text-stroke:1px">Ink</p>'), '');
  assert.match(await scene('<p style="background:#fff;color:#eee">Mist</p>'), /pale text/);
  assert.equal(await scene('<time style="font:22px Pixel">03:00</time><time style="font:22px Pixel">03:07</time>'), '');
  assert.match(await scene('<time style="font:100 22px Hair">03:07</time>'), /light text/);
  const sign = shadow => '<div style="font:80px Script;text-shadow:' + shadow + '">Open</div>';
  assert.match(await scene(sign('none')), /light text/);
  assert.match(await scene(sign('20px 20px 1px black')), /light text/);
  assert.equal(await scene(sign('0 0 2px #fff9ca,0 0 5px #ffcd60,0 0 12px #ff9e19,0 0 29px #ff9016aa,0 0 65px #ff891885')), '');
  const damaged = new TextDecoder('gbk').decode(Buffer.from('·', 'utf8'));
  assert.equal(damaged, '路');
  await c.evaluate('document.title=' + JSON.stringify('Garden ' + damaged + ' June'));
  assert.match(await scene('<p>Garden</p>'), /broken encoding in title.*hyphen.*UTF-8/);
  await c.evaluate('document.title=""');
  for (const bad of ['&#x8def;', '&#xc2;&#xb7;', '&#xe2;&#x20ac;&#x2122;', '&#xfffd;'])
    assert.match(await scene('<p>' + bad + '</p>'), /broken encoding.*UTF-8/);
  assert.match(
    await scene(
      '<section><button onclick="msg.textContent=123">Check</button><p id="msg"></p></section>',
      responses,
    ),
    /message grew/,
  );
  assert.match(
    await scene('<form onsubmit="msg.textContent=123"><input><p id="msg"></p></form>', responses),
    /empty form/,
  );
  assert.equal(
    await scene(
      '<button onclick="msg.textContent=123">Check</button><p style="height:50px" role="status" id="msg"></p>',
      responses,
    ),
    '',
  );
  assert.equal(
    await scene(
      '<form onsubmit="list.appendChild(document.createElement(\'article\')).textContent=123"><textarea></textarea></form><section id="list"></section>',
      responses,
    ),
    '',
  );
  assert.equal(
    await scene(
      '<button onclick="news(123)">Save</button><button onclick="notice(123)">Inspect</button>',
      responses,
    ),
    '',
  );
  await c.evaluate('document.querySelector("dialog").close()');
  await scene(
    '<button id="opener">Open</button><div id="wheel" style="width:200px;height:100px;background:blue"></div>',
  );
  await c.evaluate('document.querySelector("button").focus();notice("Look");true');
  assert(await c.evaluate('document.activeElement.matches("dialog [data-close]")'));
  const key = (key) =>
    c.send('Input.dispatchKeyEvent', {
      type: 'keyDown',
      key,
      windowsVirtualKeyCode: key === 'Escape' ? 27 : 39,
    });
  await key('Escape');
  assert(await c.evaluate('document.activeElement.id==="opener"'));
  await c.evaluate('window.dial=adjust(wheel,"Turn",n=>wheel.textContent=n);dial.focus();true');
  await key('ArrowRight');
  assert(await c.evaluate('wheel.textContent==="1"'));
  assert.doesNotMatch((await c.evaluate('(' + printFacts + ')()')).join(' '), /slider/);
  for (const type of ['mousePressed', 'mouseReleased'])
    await c.send('Input.dispatchMouseEvent', {
      type,
      x: 120,
      y: 84,
      button: 'left',
      buttons: type === 'mousePressed' ? 1 : 0,
      clickCount: 1,
    });
  assert(await c.evaluate('wheel.textContent==="60"'));
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 40, y: 84 }] });
  await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert(await c.evaluate('wheel.textContent==="20"'));
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: false });
  assert.deepEqual([...c.errors], []);
  console.log('PASS typography, rules, menus, encoding, physical controls, feedback and content');
} finally {
  await c.close();
  rmSync(dir, { recursive: true, force: true });
}
