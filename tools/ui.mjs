// Write board/ui.html: every layout in ui/ui.json, live, in any style.  node tools/ui.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pins, root } from '../site-styles/scripts/pins.mjs';
const { examples } = JSON.parse(readFileSync(join(root, 'ui/ui.json'), 'utf8'));
const safe = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const styles = pins.map((p) => {
  const dir = join(root, 'styles', p.id), extra = join(dir, 'extras.json');
  const attrs = existsSync(extra) ? JSON.parse(readFileSync(extra, 'utf8')).root || '' : '';
  return { id: p.id, n: String(p.number).padStart(2, '0'), name: p.name, script: existsSync(join(dir, 'style.js')), root: Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]])) };
});
const slug = (s) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const kinds = [...new Set(examples.map((e) => e.kind))];
const one = (e) => `<section class="ui-one" id="${slug(e.name)}"><div class="ui-say k-card"><h3 class="k-title">${safe(e.name)}</h3><p>${safe(e.use)}</p><button type="button" class="k-button k-second" data-copy="${safe(e.html).replace(/"/g, '&quot;')}">Copy</button></div><div class="ui-stage">${e.html}</div></section>`;
writeFileSync(join(root, 'board/ui.html'), `<!doctype html>
<html lang="en">
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Layouts</title>
<script>
const STYLES = ${JSON.stringify(styles)};
const now = STYLES.find((s) => s.id === new URLSearchParams(location.search).get('style')) || STYLES[2];
for (const k in now.root) document.documentElement.setAttribute(k, now.root[k]);
for (const f of ['../kit/kit.css', '../kit/parts.css', '../styles/' + now.id + '/style.css', '../kit/ui.css', 'ui.css']) document.write('<link rel="stylesheet" href="' + f + '">');
</script>
<body>
<main>
<header class="ui-top"><h1 class="k-title" data-plain>Layouts</h1><p class="k-lead">Ways round, openings, stretches and endings. Every one works in every style.</p><label class="k-field ui-pick">Style<select id="pick"></select></label></header>
${kinds.map((k) => `<h2 class="k-title ui-kind" id="${slug(k)}" data-plain>${k}</h2>\n${examples.filter((e) => e.kind === k).map(one).join('\n')}`).join('\n')}
</main>
<script src="../kit/controls.js"></script><script src="../kit/parts.js"></script>
<script>
document.querySelectorAll('.u-art').forEach((e, i) => { // stand-in pictures in the style's own colours
  const a = 'var(--accent)', b = 'var(--second)', c = 'color-mix(in oklab, var(--accent), var(--second) 50%)', d = 'color-mix(in oklab, var(--accent), var(--ink) 45%)';
  e.innerHTML = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="' + b + '" d="M0 0h400v300H0z"/>' + [
    '<circle cx="290" cy="92" r="44" fill="' + c + '"/><path fill="' + c + '" d="M0 190q110-90 220-20t180-30v160H0z"/><path fill="' + a + '" d="M0 240q130-60 240-14t160-20v94H0z"/><path fill="' + d + '" d="M92 232l34-74 34 74z"/>',
    '<path fill="' + c + '" d="M0 180h400v120H0z"/><path fill="' + d + '" d="M96 190h210l-34 46H132z"/><path fill="' + a + '" d="M196 60v122H106z"/><path fill="' + a + '" opacity=".7" d="M208 84v98h70z"/>',
    '<path fill="' + c + '" d="M0 246h400v54H0z"/><path fill="' + d + '" d="M194 130h12v126h-12z"/><circle cx="200" cy="112" r="62" fill="' + a + '"/><circle cx="200" cy="112" r="24" fill="' + d + '"/>'][i % 3] + '</svg>';
});
const pick = document.querySelector('#pick');
for (const s of STYLES) pick.add(new Option(s.n + ' ' + s.name, s.id, false, s === now));
pick.onchange = () => { location.href = 'ui.html?style=' + pick.value + location.hash; };
document.title = 'Layouts in ' + now.name;
document.addEventListener('click', async (e) => {
  const c = e.target.closest('[data-copy]'); if (c) { await navigator.clipboard.writeText(c.dataset.copy); return news('Copied'); }
  const a = e.target.closest('.ui-stage a'); if (a) { e.preventDefault(); const m = a.closest('nav'); if (m) { m.querySelector('[aria-current]')?.removeAttribute('aria-current'); a.setAttribute('aria-current', 'page'); } }
  const b = e.target.closest('.u-list > button, .u-swatch'); if (b) { const k = b.matches('.u-swatch') ? 'aria-pressed' : 'aria-current'; for (const o of b.parentElement.children) k === 'aria-pressed' ? o.setAttribute(k, o === b) : o.removeAttribute(k); b.setAttribute(k, 'true'); }
});
document.addEventListener('submit', (e) => e.preventDefault());
if (now.script) document.write('<script src="../styles/' + now.id + '/style.js"><\\/script>');
</script>
</body></html>
`);
console.log(examples.length, 'layouts');
