// Write board/kits/NN-name.html: every part of a kit, live, with its markup to copy.
// node tools/sheets.mjs [number]       pages only
// node tools/sheets.mjs --shots [n]    pages, then styles/NN-name/kit.jpg from Chrome
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { pins, root } from '../site-styles/scripts/pins.mjs';
const args = process.argv.slice(2), shots = args.includes('--shots'), only = args.filter((a) => /^\d+$/.test(a)).map(Number);
const out = join(root, 'board/kits');
mkdirSync(out, { recursive: true });
const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const parts = JSON.parse(readFileSync(join(root, 'kit/parts.json'), 'utf8'));
for (const pin of pins) {
  if (only.length && !only.includes(pin.number)) continue;
  const dir = join(root, 'styles', pin.id), extra = join(dir, 'extras.json');
  if (!existsSync(join(dir, 'style.css'))) continue;
  const own = existsSync(extra) ? JSON.parse(readFileSync(extra, 'utf8')) : { parts: [] };
  const base = '../../styles/' + pin.id + '/';
  const block = ({ name, note, html, wide, bare }) => {
    const live = html.replaceAll('src="kit/', 'src="' + base);
    return `<section class="sheet-part${wide ? ' sheet-wide' : ''}"><div class="sheet-name"><b>${safe(name)}</b><button type="button" class="sheet-copy" data-code="${safe(html).replace(/"/g, '&quot;')}">Copy</button></div>${note ? `<p class="sheet-note">${safe(note)}</p>` : ''}${bare ? live : `<div class="sheet-live">${live}</div>`}</section>`;
  };
  const all = [...parts, ...own.parts];
  // A kit can arrange its own sheet: "groups" in extras.json, each part on its own card.
  const slab = ([name, span, loose]) => {
    const p = all.find((x) => x.name === name);
    const live = (p.show || p.html).replace('class="k-card k-stack"', 'class="k-stack"').replace('class="k-card"', '').replaceAll('src="kit/', 'src="' + base);
    return `<section class="${loose ? '' : 'k-card '}sheet-slab" style="--span:${span}"><div class="sheet-name"><h3 class="k-title">${safe(name)}</h3><button type="button" class="sheet-copy" data-code="${safe(p.html).replace(/"/g, '&quot;')}">Copy</button></div>${p.note ? `<p class="sheet-note">${safe(p.note)}</p>` : ''}<div class="sheet-live">${live}</div></section>`;
  };
  // Without its own arrangement a kit gets two groups: what only it has, then the shared parts.
  const half = (list) => list.map((p, i) => [p.name, p.wide ? 12 : list.length % 2 && i === list.length - 1 ? 12 : 6, p.bare]);
  const shown = (list) => list.filter((p) => !(own.skip || []).includes(p.name));
  const plan = own.groups || [{ title: 'Only here', id: 'own', parts: half(shown(own.parts)) }, { title: 'Parts', id: 'parts', parts: half(shown(parts)) }].filter((g) => g.parts.length);
  const groups = plan.map((g) => `<section class="sheet-group" id="${g.id}"><h2 class="k-title" data-move="${g.move || ''}">${safe(g.title)}</h2><div class="sheet-bento">${g.parts.map(slab).join('\n')}</div></section>`).join('\n');
  const html = `<!doctype html>
<html lang="en"${own.root ? ' ' + own.root : ''}>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${safe(pin.name)} kit</title>
<link rel="stylesheet" href="../../kit/kit.css"><link rel="stylesheet" href="../../kit/parts.css"><link rel="stylesheet" href="${base}style.css"><link rel="stylesheet" href="sheet.css">
<body>
${own.nav || ''}<main class="kit-page">
<header class="sheet-top${own.top ? ' sheet-hero' : ''}">${own.top ? own.top + '<div class="k-words">' : ''}<h1 class="k-title"${own.title || ''}>${safe(own.words || pin.name)}</h1><p class="k-lead">${safe(pin.summary)}</p>${own.top ? '</div>' : ''}</header>
${groups || `<div class="sheet-parts">
${all.filter((p) => !(own.skip || []).includes(p.name)).map(block).join('\n')}
</div>`}
</main>
<script src="../../kit/controls.js"></script><script src="../../kit/parts.js"></script>${existsSync(join(dir, 'style.js')) ? `<script src="${base}style.js"></script>` : ''}${own.script ? `\n<script>${own.script}</script>` : ''}
<script src="sheet.js"></script>
</body></html>
`;
  writeFileSync(join(out, pin.id + '.html'), html);
}
if (shots) {
  const { browser } = await import('../site-styles/scripts/look.mjs');
  const c = await browser();
  try {
    for (const pin of pins) {
      if (only.length && !only.includes(pin.number)) continue;
      const file = join(out, pin.id + '.html');
      if (!existsSync(file)) continue;
      await c.size(1500, 1000);
      await c.navigate(pathToFileURL(file).href + '#shot');
      await new Promise((r) => setTimeout(r, 2600));
      const height = Math.min(4300, await c.evaluate('document.documentElement.scrollHeight'));
      await c.size(1500, height);
      await new Promise((r) => setTimeout(r, 2200));
      const { data } = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1500, height, scale: 0.8 } });
      writeFileSync(join(root, 'styles', pin.id, 'kit.jpg'), Buffer.from(data, 'base64'));
      console.log(pin.id, height);
    }
  } finally { await c.close(); }
}
