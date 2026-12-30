import { parseDesign } from '../site-styles/scripts/design.mjs';
import { formats, formatNamed, parseFormats } from '../site-styles/scripts/formats.mjs';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, existsSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { pins, findPin, metadata, root } from '../site-styles/scripts/pins.mjs';

const base = mkdtempSync(join(tmpdir(), 'start-'));
const start = (...args) =>
  execFileSync(process.execPath, [join(root, 'scripts/start.mjs'), ...args], {
    stdio: 'pipe',
    encoding: 'utf8',
    env: { ...process.env, XDG_STATE_HOME: base },
  });
try {
  const template = readFileSync(join(root,'design-template.md'),'utf8');
  const sample = parseDesign(template);
  assert(sample.rows.length >= 2 && sample.rows.every(row => row.length === 5 && row.every(Boolean)));
  assert(sample.type.title && sample.type.body && sample.type.action);
  const crlf = (file) => readFileSync(join(root, file), 'utf8').replace(/\r?\n/g, '\r\n');
  assert.deepEqual(parseFormats(crlf('formats.md')), formats);
  assert.deepEqual(metadata('\uFEFF' + crlf('styles/' + pins[0].id + '/pin.md'), pins[0].id), pins[0]);
  const folder = join(base, '李 & garden #1');
  assert.match(start('12', pathToFileURL(folder).href), /The 12 Folio kit is in/);
  assert(existsSync(join(folder, 'kit.css')));
  for (const alias of ['12', 'style 12', 'use style 12', '#12', 'folio']) assert.equal(findPin(alias).number, 12);
  assert.equal(findPin('retro').number, 19);
  assert.equal(findPin('gothic').number, 18);
  assert.match(start('--list', 'wet'), /\d\d-/);
  assert.equal(start('--formats').trim().split('\n').length, 26);
  assert.match(start('--formats', 'playful'), /Instrument/);
  assert.match(start('--formats', 'nested'), /Zoom plane/);
  assert.match(start('--as', 'a cutaway'), /Cutaway/);
  assert.match(start('12', '--as', 'long descent', join(base, 'explicit')), /Use this format for the whole site[^\n]*\nLong descent/);
  assert.throws(() => start('12', '--as', 'invalid', join(base, 'invalid')), /Unknown format/);
  const recent = [];
  for (let i = 0; i < 8; i++) {
    const offered = start('--free')
      .trim()
      .split('\n')
      .map((line) => line.split(' ')[0]);
    assert.equal(new Set(offered).size, 6);
    assert(offered.every((id) => !recent.slice(-6).includes(id)));
    recent.push(offered[0]);
    start('--free', offered[0].split('-')[0], join(base, 'choice' + i));
  }
  let previous = [], layouts = [];
  for (const p of pins) {
    const dest = join(base, p.id),
      src = join(root, 'styles', p.id),
      text = start(String(p.number), dest);
    assert(text.includes(readFileSync(join(src, 'pin.md'), 'utf8').trim()));
    const growth = text.match(/^## When it grows\s+([\s\S]*?)(?=^## |^DESIGN\.md holds)/m)?.[1].trim();
    assert(growth, p.id + ' needs a “When it grows” section in pin.md');
    assert(growth.split(/\s+/).length >= 60 && growth.split(/\s+/).length <= 90);
    const picture = join(src, 'kit.jpg');
    assert(existsSync(picture) && text.includes(picture), p.id + ' needs kit.jpg');
    const guideText = readFileSync(join(dest, 'KIT.md'), 'utf8');
    assert(text.includes(guideText.trim()));
    for (const part of ['k-button', 'k-home', 'k-card', 'k-field', 'k-choice', 'k-slider', 'k-switch', 'k-check', 'k-fold'])
      assert(guideText.includes(part), p.id + ' ' + part);
    const page = readFileSync(join(dest, 'index.html'), 'utf8');
    for (const [, file] of page.matchAll(/(?:src|href)="([^"]+)"/g)) assert(existsSync(join(dest, file)), p.id + ' ' + file);
    assert(page.indexOf('parts.js') < page.indexOf('site.js'));
    const style = readFileSync(join(src, 'style.css'), 'utf8');
    for (const [, file] of style.matchAll(/url\((?!data:|#)["']?([^)"']+)/g)) assert(existsSync(join(src, file)), p.id + ' ' + file);
    assert(existsSync(join(root, 'board/kits', p.id + '.html')), p.id + ' needs its sheet: node tools/sheets.mjs');
    assert(existsSync(join(root, 'board/sites', p.id, 'index.html')));
    const order = readFileSync(join(dest, 'UI.md'), 'utf8');
    assert(text.includes(order.trim()));
    const dealt = [...order.split('## The others')[0].matchAll(/^## (.+)$/gm)].map((m) => m[1]);
    assert.equal(new Set(dealt).size, 8);
    assert(!dealt.some((n) => layouts.includes(n)), 'the last site got ' + dealt.filter((n) => layouts.includes(n)));
    layouts = dealt;
    const cards = formats.filter((f) => text.split('one stranger idea.')[1].includes('- ' + f.name + ': ')).map((f) => f.name);
    assert.equal(new Set(cards.map((n) => formatNamed(n).family)).size, 3);
    assert(cards.every((s) => !previous.includes(s)));
    previous = cards;
    const guide = join(src,'design.md');
    const required = process.env.REQUIRE_DESIGNS==='1' || [9,23].includes(p.number);
    if(required) assert(existsSync(guide),p.id+' needs design.md');
    const design = readFileSync(join(dest,'DESIGN.md'),'utf8');
    assert.equal(design,existsSync(guide)?readFileSync(guide,'utf8'):template);
    if(existsSync(guide)) {
      const css = (readFileSync(join(src,'material.css'),'utf8') + readFileSync(join(src,'style.css'),'utf8')).replace(/\/\*[\s\S]*?\*\//g,'');
      const {colors,type,spacing,corners,rows}=parseDesign(design);
      assert(Object.keys(colors).length>=3,p.id);
      for (const color of Object.values(colors)) {
        assert.match(color,/^#[\da-f]{6}$/i);
        assert(new RegExp(color+'(?![a-f0-9])','i').test(css),p.id+' missing '+color);
      }
      const families = [...css.matchAll(/font-family\s*:\s*["']?([^;"',}]+)/gi)].map(m=>m[1].trim());
      assert(type.title && type.body && type.action);
      for (const [role,[family,size,weight,leading]] of Object.entries(type)) {
        assert(families.includes(family),p.id+' missing '+family);
        assert(size>=(role==='body'?19:role==='action'?18:16) && weight>=400 && leading>0);
      }
      assert(spacing.length>=3 && spacing.every(Number.isFinite) && Object.values(corners).length && Object.values(corners).every(Number.isFinite));
      assert(rows.length && rows.every(row=>row.length===5 && row.every(Boolean)));
      const components = design.split('## Components')[1]?.split('\n## ')[0] || '';
      const count=components.match(/^### /gm)?.length||0;
      assert(count>=5 && count<=7,p.id);
      for(const part of ['action','field','entry','home','news','notice','solid','menu','rest','hover','focus','pressed','disabled','loading','empty','error','keyboard','touch','long'])
        assert(components.toLowerCase().includes(part),p.id+' missing '+part);
      for(const part of ['## Structure','## Voice','Good:','Bad:','## Proof','## Checklist'])
        assert(design.includes(part),p.id+' missing '+part);
      assert.equal(design.match(/^- Do .+ Don['’]t .+/gm)?.length,3);
    }
    const expected = [
      'DESIGN.md', 'KIT.md', 'UI.md', 'index.html', 'site.css', 'site.js',
      ...readdirSync(join(root, 'kit')).filter((f) => f !== 'parts.json'),
      ...readdirSync(src).filter((f) => !f.startsWith('.') && !['pin.md', 'design.md', 'extras.json', 'kit.jpg'].includes(f)),
    ];
    assert.deepEqual(readdirSync(dest).sort(), expected.sort());
    assert(readFileSync(join(dest, 'material.css')).equals(readFileSync(join(src, 'material.css'))));
  }
  assert.throws(() => start('folio', join(base, findPin(12).id)), /empty destination/);
  console.log('PASS board lookups, distinct consecutive deals and complete kits for', pins.length, 'pins');
} finally {
  rmSync(base, { recursive: true, force: true });
}
