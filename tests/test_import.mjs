import assert from 'node:assert/strict';
import { mkdtempSync, cpSync, existsSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { root } from '../site-styles/scripts/pins.mjs';
const dir = mkdtempSync(join(tmpdir(), 'pin-bundle-'));
try {
  const skill = join(dir, 'site-styles'),
    id = '32-quiet-grove',
    bundle = join(dir, id),
    tool = join(dir, 'tools/board.mjs');
  const style = join(skill, 'styles', id),
    site = join(skill, 'board/sites', id);
  mkdirSync(join(skill, 'styles'), { recursive: true });
  cpSync(join(root, 'scripts'), join(skill, 'scripts'), { recursive: true });
  cpSync(join(root,'formats.md'),join(skill,'formats.md'));
  mkdirSync(join(dir, 'tools'));
  cpSync(join(root, '../tools/board.mjs'), tool);
  cpSync(join(root, '../tools/wall.mjs'), join(dir, 'tools/wall.mjs'));
  mkdirSync(bundle);
  const put = (name, value) => writeFileSync(join(bundle, name), value);
  put('index.html', '<!doctype html><h1>Quiet grove</h1><script src="material.js"></script>');
  put('pin.md', '## World\nWet trees in a quiet grove.');
  put('design.md','A guide');
  put('material.css', '.bark{background:url(art/wood.webp)}');
  put('material.js', 'function shake(){}');
  put('NOTES.md', 'do not ship');
  put('check.js', 'do not ship');
  put('hero.jpg', 'do not ship');
  mkdirSync(join(bundle, 'reviews'));
  put('reviews/result.png', 'do not ship');
  put(
    'cover.png',
    Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64',
    ),
  );
  const build = () => execFileSync(process.execPath, [tool, bundle]);
  build();
  assert(existsSync(join(site, 'index.html')) && existsSync(join(style, 'material.js')));
  assert(!/wood.webp/.test(readFileSync(join(style, 'material.css'), 'utf8')));
  for (const name of ['NOTES.md', 'check.js', 'reviews', 'hero.jpg', 'cover.png', 'pin.md'])
    assert(!existsSync(join(site, name)), name);
  assert.match(readFileSync(join(skill, 'board/index.html'), 'utf8'), /Quiet Grove/);
  assert(!existsSync(join(site,'design.md')));
  rmSync(join(bundle,'design.md'));
  mkdirSync(join(style, 'components'));
  writeFileSync(join(site, 'stale.js'), '');
  build();
  assert.equal(readFileSync(join(style,'design.md'),'utf8'),'A guide');
  assert(!existsSync(join(style, 'components')) && !existsSync(join(site, 'stale.js')));
  console.log('PASS out-of-order, flat bundle, inferred metadata, filtering and replacement');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
