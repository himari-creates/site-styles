#!/usr/bin/env node
import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  realpathSync,
} from 'node:fs';
import { createHash, randomInt } from 'node:crypto';
import { join, resolve } from 'node:path';
import { isMain, localPath, removeTree, stateRoot } from './platform.mjs';
import { pins, findPin, normalize, root } from './pins.mjs';

import { formats, formatNamed, feelings } from './formats.mjs';
const state = resolve(stateRoot(), 'site-styles');
const pick = (a) => {
  if (!a.length) throw Error('No matching choices. Try --list or the board.');
  return a[randomInt(a.length)];
};
export const cover = (id) => join(root, 'board/covers', id + '.jpg');
export const workspace = (dir) =>
  join(state, createHash('sha256').update(realpathSync.native(localPath(dir))).digest('hex').slice(0, 24));
const read = (file) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, '')) : null);
// Group close relatives by material. Newly imported numbers still get their own family.
const family = (n) =>
  [[1, 27], [3, 28, 17], [2, 5, 13, 14, 19, 29], [6, 7, 8, 9, 10, 12, 15, 20], [4, 16, 22], [11, 21], [18]].find((g) =>
    g.includes(n),
  )?.[0] || n;
const ui = read(join(root, 'ui/ui.json'));
// A running order for this site. The menu and the opening are the first things anyone sees, so
// those skip the last six sites. The stretches skip the last two.
export function layout() {
  const file = join(state, 'layouts.json'), used = read(file) || [];
  const take = (list, n, back) => {
    for (; ; back--) {
      const recent = new Set(used.slice(0, back).flat()), pool = list.filter((e) => !recent.has(e.name || e[0])), out = [];
      if (pool.length < n) continue;
      while (out.length < n) out.push(...pool.splice(randomInt(pool.length), 1));
      return out;
    }
  };
  const of = (kind) => ui.examples.filter((e) => e.kind === kind);
  const [shape] = take(ui.shapes, 1, 2);
  const order = [...take(of('Ways round'), 1, 6), ...take(of('Openings'), 1, 6), ...take(of('Stretches'), 5, 2), ...take(of('Endings'), 1, 1)];
  mkdirSync(state, { recursive: true });
  writeFileSync(file, JSON.stringify([[shape[0], ...order.map((e) => e.name)], ...used].slice(0, 6)), 'utf8');
  const rest = ui.examples.filter((e) => !order.includes(e));
  return `# A running order to start from

Shape: ${shape[0]}. ${shape[1]}

Try this navigation and opening first. Keep only the sections that fit. Swap, mix, reorder and resize freely. \`ui.css\` holds the positions and sizes. \`u-art\` is where your own drawing goes.

${order.map((e) => `## ${e.name}\n${e.kind}. ${e.use}\n\n\`\`\`html\n${e.html.replace(/<div class="u-art"[^>]*><\/div>/g, '<div class="u-art"></div>')}\n\`\`\``).join('\n\n')}

## The others

Their HTML is in ${join(root, 'ui/ui.json')}, under the same names.

${rest.map((e) => `- ${e.name}: ${e.use}`).join('\n')}
`;
}
export function deal(dir, pin, reset = false, requested) {
  const base = workspace(dir),
    file = join(base, 'deal.json'),
    last = join(state, 'last.json');
  if (!reset && existsSync(file)) return read(file);
  const previous = read(last);
  const choices = requested ? [requested] : [];
  while (!requested && choices.length < 3) {
    choices.push(
      pick(
        formats.filter((f) => !previous?.formats?.includes(f.name) && !choices.some((c) => c.family === f.family)),
      ),
    );
  }
  const pool = pins.filter(
    (p) => p.id !== pin?.id && family(p.number) !== family(pin?.number) && !previous?.covers.includes(p.id),
  );
  const first = pick(pool);
  const second = pick(pool.filter((p) => family(p.number) !== family(first.number)));
  const middle = pick(
    ['02-phosphor', '09-broadsheet', '17-crayon'].filter((id) => id !== pin?.id && id !== previous?.middle),
  );
  const result = { style: pin?.id, covers: [first.id, second.id], middle, formats: choices.map((f) => f.name) };
  if (reset)
    for (const f of ['review-1.md', 'review-2.md', 'shots'])
      removeTree(join(base, f));
  mkdirSync(base, { recursive: true });
  for (const path of [file, last]) writeFileSync(path, JSON.stringify(result), 'utf8');
  return result;
}
// The kit's instructions: the shared parts, then what only this style has.
export function kitGuide(pin) {
  const src = join(root, 'styles', pin.id), extra = join(src, 'extras.json');
  const own = existsSync(extra) ? read(extra) : {};
  const part = ({ name, note, html }) => `### ${name}\n${note ? note + '\n' : ''}\n\`\`\`html\n${html}\n\`\`\`\n`;
  const shared = read(join(root, 'kit/parts.json')).filter((p) => !(own.skip || []).includes(p.name));
  const colours = readFileSync(join(src, 'style.css'), 'utf8').match(/:root \{([^}]*)\}/)?.[1].trim();
  return `# ${pin.name} kit

Load kit.css, parts.css, style.css, ui.css, then your own site.css. Load controls.js, parts.js${existsSync(join(src, 'style.js')) ? ', style.js' : ''}, then your own site.js. index.html already does.

These parts carry the material: use them for every heading, button, field, card and choice. How many there are, how big and where they go is up to the layout. Change their words, size, place and colour variables. Parts added later by a script are dressed too.

Layout is yours: \`k-page\` pads a screen, \`k-row\` and \`k-stack\` space things, \`k-title\` goes on h1 to h3, \`k-lead\` and \`k-text\` hold reading, \`k-badge\` a short label, \`k-menu\` a set of places with aria-current on the open one.
${own.how ? '\n' + own.how + '\n' : ''}${colours ? '\nColour variables, set on :root or on one element:\n\n```css\n' + colours.replace(/; /g, ';\n') + '\n```\n' : ''}
## This style only

${(own.parts || []).length ? own.parts.map(part).join('\n') : 'Classes in material.css are the raw surfaces. Build custom objects from them.\n'}
## Shared parts

${shared.map(part).join('\n')}`;
}
function start() {
  const args = process.argv.slice(2);
  if (args[0] === '--formats') {
    const q = normalize(args.slice(1).join(' '));
    for (const f of formats)
      if (normalize([f.family, feelings[f.family], f.text.split('](')[0]].join(' ')).includes(q))
        console.log(f.name + ' \u2014 ' + f.line);
    return;
  }
  const at = args.indexOf('--as');
  const requested = at < 0 ? null : formatNamed(args.splice(at, 2)[1]);
  if (requested && !args.length) {
    console.log(requested.text);
    args.push('--free');
  }
  const list = args[0] === '--list',
    free = args[0] === '--free',
    history = join(state, 'free.json');
  if (free) args.shift();
  if (free && !args.length) {
    const recent = read(history) || [];
    const pool = pins.filter((p) => !recent.includes(p.id));
    for (let i = 0; i < 6 && pool.length; i++) {
      const [p] = pool.splice(randomInt(pool.length), 1);
      console.log(p.id, p.name, '\u2014', p.summary);
    }
    return;
  }
  const matches = (q) =>
    pins.filter((p) => normalize([p.id, p.name, ...p.keywords, p.summary].join(' ')).includes(normalize(q)));
  if (!args.length || (list && args.length <= 2)) {
    for (const p of matches(args[1] || '')) console.log(p.id, p.name, '\u2014', p.summary);
  } else {
    if (args.length < 2) throw Error('Pass a style and an empty destination.');
    const dir = localPath(args.pop()),
      pin = list ? pick(matches(args.slice(1).join(' '))) : findPin(args.join(' '));
    if (existsSync(dir) && readdirSync(dir).length) throw Error('Use an empty destination.');
    mkdirSync(dir, { recursive: true });
    const src = join(root, 'styles', pin.id);
    const aside = ['pin.md', 'design.md', 'extras.json', 'kit.jpg'];
    const own = readdirSync(src).filter((f) => !f.startsWith('.') && !aside.includes(f));
    for (const f of own) cpSync(join(src, f), join(dir, f), { recursive: true });
    for (const f of readdirSync(join(root, 'kit')))
      if (f !== 'parts.json') cpSync(join(root, 'kit', f), join(dir, f), { recursive: true });
    cpSync(join(src, 'design.md'), join(dir, 'DESIGN.md'));
    const scripts = ['controls.js', 'parts.js', ...(own.includes('style.js') ? ['style.js'] : []), 'site.js'];
    const guide = kitGuide(pin);
    writeFileSync(join(dir, 'KIT.md'), guide, 'utf8');
    const order = layout();
    writeFileSync(join(dir, 'UI.md'), order, 'utf8');
    writeFileSync(join(dir, 'index.html'), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title></title>
<link rel="stylesheet" href="kit.css">
<link rel="stylesheet" href="parts.css">
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="ui.css">
<link rel="stylesheet" href="site.css">
<script defer src="routes.js"></script>
${scripts.map((f) => `<script defer src="${f}"></script>`).join('\n')}
<main></main>
</html>
`, 'utf8');
    writeFileSync(join(dir, 'site.css'), '', 'utf8');
    writeFileSync(join(dir, 'site.js'), '', 'utf8');
    const { formats: names } = deal(dir, pin, true, requested);
    if (free) writeFileSync(history, JSON.stringify([...new Set([pin.id, ...(read(history) || [])])].slice(0, 6)), 'utf8');
    const picture = join(src, 'kit.jpg');
    console.log(
      `The ${pin.number} ${pin.name} kit is in ${dir}. Write in index.html, site.css and site.js. Leave the kit files as they are.\n` +
      (existsSync(picture) ? 'Look at this picture of its parts before you design:\n' + picture + '\n' : '') +
      '\n' + guide.trim() + '\n\n' +
      readFileSync(join(src, 'pin.md'), 'utf8').trim() +
      '\n\nDESIGN.md holds this style\u2019s sizes and states. Replace its Structure with this site\u2019s pages.' +
      '\n\n' + order.trim() +
      (requested
        ? '\n\nUse this format for the whole site and let it overrule the running order.\n' + formatNamed(names[0]).text
        : '\n\nOr build the whole site round one stranger idea. `start.mjs --formats` describes them.\n' + names.map((n) => '- ' + n + ': ' + formatNamed(n).line).join('\n')),
    );
  }
}

if (isMain(import.meta.url)) start();
