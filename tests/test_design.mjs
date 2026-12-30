import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseDesign, designSample, designNotes, stateNotes } from '../site-styles/scripts/design.mjs';
import { homeView, homeIssues } from '../site-styles/scripts/home.mjs';
import { root } from '../site-styles/scripts/pins.mjs';

const dir = mkdtempSync(join(tmpdir(), 'home-'));
process.env.XDG_STATE_HOME = dir;
const { browser, look, pageURL } = await import('../site-styles/scripts/look.mjs');
const plan = parseDesign(readFileSync(join(root, 'styles/09-broadsheet/design.md'), 'utf8'));
const url = 'https://example.test/index.html';
const print = {
  colors: ['#201e19'],
  fonts: ['Source Serif 4'],
  sizes: [20],
  states: ['disabled', 'empty'],
  url,
};
assert.deepEqual(designNotes(plan, [print, { ...print, url: url + '#report' }], url, new Set()), []);
const notes = designNotes(
  plan,
  [
    {
      ...print,
      url: url + '#other',
      states: [],
      fonts: ['Alien'],
      colors: ['#010203'],
      sizes: [16, 18, 20, 22, 32, 64, 96],
    },
  ],
  url,
  new Set(),
).join('\n');
for (const expected of [
  'Alien',
  '#010203',
  '7 type sizes',
  'no route found',
  'missing from Structure',
  'disabled',
  'empty',
])
  assert(notes.includes(expected), notes);
assert.throws(() => parseDesign('---\n  bad\n---'));
let c;
try {
  copyFileSync(join(root, 'kit/routes.js'), join(dir, 'routes.js'));
  const file = join(dir, 'index.html');
  const style =
    '<style>body{margin:0;font:20px Arial}a,button{display:inline-block;box-sizing:border-box;padding:14px;text-decoration:none;min-height:54px;background:#201e19;color:white;font:700 19px Arial;border:none}a:hover{color:gold}a:focus-visible{outline:3px solid blue}a:active{background:red}</style>';
  const header =
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">' + style;
  writeFileSync(file, header + '<body></body>');
  c = await browser();
  await c.size(1440, 900);
  const address = pageURL(dir);
  await c.navigate(address);
  const view = () => c.evaluate('(' + homeView + ')(' + JSON.stringify(address) + ',"My studio")');
  const scene = async (html) => {
    await c.evaluate('document.body.innerHTML=' + JSON.stringify(html));
    return view();
  };
  assert.equal((await scene('<dialog open style="width:200px;height:120px"><button>Close</button></dialog>')).popup, true);
  assert.equal((await scene('<section role="dialog" style="height:100vh">Page</section>')).popup, false);
  const good = '<a href="#" data-home>All rooms</a>';
  const first = await scene(good);
  assert.deepEqual(first.errors, []);
  assert.deepEqual(await stateNotes(c), []);
  await c.evaluate('document.querySelector("a").focus()');
  assert.deepEqual(await stateNotes(c), []);
  assert.equal(await c.evaluate('document.activeElement.tagName'), 'A');
  await c.evaluate('document.activeElement.style.outline="none"');
  assert.deepEqual(await stateNotes(c), ['no visible CSS change for focus on "All rooms"']);
  assert.equal(await c.evaluate('document.activeElement.tagName'), 'A');
  assert((await c.evaluate('(' + designSample + ')()')).fonts.includes('Arial'));
  // The site's own name leads home, and nobody minds where it sits or what it looks like.
  assert.deepEqual((await scene('<h1>' + good + '</h1>')).errors, []);
  assert.deepEqual((await scene(good.replace('All rooms', 'My studio'))).errors, []);
  for (const label of ['Back', '&#215;', 'Rewind'])
    assert.match((await scene(good.replace('All rooms', label))).errors.join(), /destination/);
  assert.deepEqual((await scene('<button data-home style="min-height:0;padding:0;font-size:16px;background:none">All rooms</button>')).errors, []);
  assert.match((await stateNotes(c)).join(), /hover.*pressed/);
  assert.match((await scene(good.replace('<a ', '<a style="color:#222" '))).errors.join(), /contrast/);
  assert.equal((await scene('<button data-back>Our teas</button><button id="start">Start steep</button>')).text, 'Our teas');
  const shifted = await scene(good.replace('<a ', '<a style="float:right;background:black;color:white" '));
  assert.deepEqual(homeIssues(shifted), []);
  assert.deepEqual(homeIssues(await scene('<p>Nothing leads anywhere</p>')), ['no visible route home']);
  const markup =
    header +
    '<main></main><script src="routes.js"></script><script>' +
    'const main=document.querySelector("main");routes(id=>{main.innerHTML=id?\'<button data-home>All rooms</button><h1>Room</h1>\':\'<a href="#one">One</a><h1>My studio</h1>\';return {title:id||"My studio",focus:main}})</script>';
  writeFileSync(join(dir,'DESIGN.md'),readFileSync(join(root, 'styles/09-broadsheet/design.md'), 'utf8').replace('#report','#one'));
  writeFileSync(file, markup);
  await c.reload();
  await c.evaluate('document.querySelector("a").click();document.querySelector("button").click()');
  assert.equal(await c.evaluate('location.hash+document.title'), 'My studio');
  await c.navigate('about:blank');
  await c.navigate(address + '#one');
  await c.evaluate('document.querySelector("button").click()');
  assert.equal(await c.evaluate('location.hash+document.title'), 'My studio');
  await c.close();
  c = null;
  assert(!(await look(dir)).some((x) => x.includes('way home')));
  writeFileSync(file, markup.replace('data-home', 'data-home onclick="event.preventDefault()"'));
  const bad = await look(dir);
  assert(
    bad.some((x) => x.includes('did not reach home')),
    bad,
  );
  console.log(
    'PASS design drift, CSS states, Home visibility, size, contrast, consistency, end, direct entry and real click',
  );
} finally {
  if (c) await c.close();
  rmSync(dir, { recursive: true, force: true });
}
