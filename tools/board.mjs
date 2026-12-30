// Rebuild from the pins. Optionally unpack one local bundle first.
import { join, basename, resolve } from 'node:path';
import { existsSync, readdirSync, cpSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { browser } from '../site-styles/scripts/look.mjs';
import { collection } from './wall.mjs';
import { formats } from '../site-styles/scripts/formats.mjs';
const wallOnly = process.argv[2] === '--wall';
const root = fileURLToPath(new URL('../site-styles/', import.meta.url)),
  board = join(root, 'board'),
  sites = join(board, 'sites');
const src = !wallOnly && process.argv[2] !== '--refresh-covers' && process.argv[2] && resolve(process.argv[2]),
  id = src && basename(src);
if (src) {
  if (!/^\d\d-[a-z0-9-]+$/.test(id)) throw Error('Expected NN-name');
  const site = existsSync(join(src, 'site/index.html')) ? join(src, 'site') : src;
  for (const f of ['pin.md', 'material.css', 'cover.png'])
    if (!existsSync(join(src, f))) throw Error('Missing ' + f);
  if (!existsSync(join(site, 'index.html'))) throw Error('Missing index.html');
  const dir = join(root, 'styles', id),
    dest = join(sites, id);
  const { metadata, pins } = await import('../site-styles/scripts/pins.mjs');
  const number = parseInt(id),
    previous = pins.find((p) => p.number === number);
  if (!number || (previous && previous.id !== id)) throw Error('Reserved number ' + number);
  let text = readFileSync(join(src, 'pin.md'), 'utf8').trim();
  if (!text.startsWith('---')) {
    const words = id.slice(3).split('-');
    const name = previous?.name || words.map((x) => x[0].toUpperCase() + x.slice(1)).join(' ');
    const summary = text.match(/## World\s+([^\n]+)/i)?.[1]?.split(/(?<=\.) /)[0];
    if (!summary) throw Error('Missing World');
    const vocabulary = (
      text.match(
        /\b(?:wet|damp|rain|green|quiet|soft|cosy|loud|inky|paper|bright|warm|cool|dark|playful|mist|water|sun|glossy|sweet|earthy|wood|gentle)\b/gi,
      ) || []
    ).map((x) => x.toLowerCase());
    const keywords = [...new Set([...(previous?.keywords || []), ...words, ...vocabulary])];
    text = [
      '---',
      'number: ' + number,
      'name: ' + JSON.stringify(name),
      'keywords: ' + JSON.stringify(keywords),
      'summary: ' + JSON.stringify(summary),
      '---',
      '',
      text,
    ].join('\n');
  }
  metadata(text, id);
  if (site === dest || src === dir || site.startsWith(dest + '/') || src.startsWith(dir + '/'))
    throw Error('Use a separate bundle directory');
  // Keep a separately authored guide when importing an artwork-only repair.
  const guide = [join(src,'design.md'),join(dir,'design.md')].find(f=>existsSync(f));
  const design = guide && readFileSync(guide);
  // A new example doesn't throw away the kit.
  const kept = ['style.css', 'style.js', 'extras.json', 'kit.jpg'].filter((f) => !existsSync(join(src, f)) && existsSync(join(dir, f))).map((f) => [f, readFileSync(join(dir, f))]);
  for (const folder of [dir, dest]) {
    rmSync(folder, { recursive: true, force: true });
    mkdirSync(folder, { recursive: true });
  }
  if (design) writeFileSync(join(dir,'design.md'),design);
  for (const [f, data] of kept) writeFileSync(join(dir, f), data);
  writeFileSync(join(dir, 'pin.md'), text + '\n');
  for (const f of ['material.css', 'material.js', 'style.css', 'style.js', 'extras.json', 'kit.jpg', 'textures', 'components'])
    if (existsSync(join(src, f))) cpSync(join(src, f), join(dir, f), { recursive: true });
  // A material must work without access to the demonstration. Keep licensed
  // type with its recipe and replace local scene textures with CSS pigments.
  const css = readFileSync(join(src, 'material.css'), 'utf8').replace(
    /url\(\s*["']?([^"'()]+?)["']?\s*\)/gi,
    (token, path) => {
      if (/^(?:https?:|data:|%23|#)/i.test(path)) return token;
      if (/\.(?:ttf|otf|woff2?)$/i.test(path)) {
        const file = resolve(src, path);
        if (!file.startsWith(src + '/')) throw Error('Font outside bundle');
        mkdirSync(join(dir, 'fonts'), { recursive: true });
        cpSync(file, join(dir, 'fonts', basename(path)));
        for (const ext of ['.txt', '-OFL.txt']) {
          const license = file.replace(/\.[^.]+$/, ext);
          if (existsSync(license)) cpSync(license, join(dir, 'fonts', basename(license)));
        }
        return 'url(fonts/' + basename(path) + ')';
      }
      if (/wood|cedar/i.test(path))
        return 'repeating-linear-gradient(93deg,#613927 0 2px,#7d4d32 3px 6px,#6b402c 8px 11px)';
      if (/grain|paper|noise/i.test(path))
        return 'repeating-linear-gradient(111deg,#23351206 0 1px,transparent 1px 4px)';
      return 'var(--scene-texture,linear-gradient(transparent,transparent))';
    },
  );
  writeFileSync(join(dir, 'material.css'), css);
  // Flat bundles may also contain audit output. Only ship runtime assets.
  const allowed = (path) => {
    const f = basename(path);
    if (
      /^(?:\.|cover\.|components$|checks?\b|notes\b|scratch|tests?\b|shots?\b|reviews?|filmstrips?|screenshots?|evidence|audit|look\b|tmp\b|debug\b|preview\b|interactions\.|pitch\.|opening\.|hero\.jpg|return\.jpg|node_modules|\d+(?:x\d+)?-(?:slice|top|scrolled|second))/i.test(
        f,
      )
    )
      return false;
    return (
      !f.includes('.') ||
      /\.(?:html|css|js|mjs|woff2?|ttf|otf|png|webp|jpe?g|avif|gif|ico|svg|mp[34]|ogg|wav|webm|glb|gltf|wasm|frag|vert|json)$/i.test(
        f,
      ) ||
      /(?:ofl|license)\.txt$/i.test(f) ||
      (/\.txt$/i.test(f) && ['ttf', 'woff', 'woff2', 'otf'].some((ext) => existsSync(path.slice(0, -3) + ext)))
    );
  };
  for (const f of readdirSync(site)) cpSync(join(site, f), join(dest, f), { recursive: true, filter: allowed });
}
const { pins } = await import('../site-styles/scripts/pins.mjs?refresh');
if (!wallOnly) {
  mkdirSync(join(board, 'covers'), { recursive: true });
  const c = await browser();
  try {
    for (const pin of pins) {
      const file = join(sites, pin.id, 'index.html'),
        cover = join(board, 'covers', pin.id + '.jpg');
      if (pin.id !== id && (!existsSync(cover) || process.argv.includes('--refresh-covers'))) {
        const w = 1440,
          h = 900;
        await c.size(w, h);
        await c.navigate(pathToFileURL(file).href);
        const { data } = await c.send('Page.captureScreenshot', {
          format: 'jpeg',
          quality: 91,
          clip: { x: 0, y: 0, width: w, height: h, scale: 0.7 },
        });
        writeFileSync(cover, Buffer.from(data, 'base64'));
      }
      if (pin.id === id) {
        await c.navigate('about:blank');
        const png = readFileSync(join(src, 'cover.png'), 'base64');
        const data = await c.evaluate(
          `(async()=>{const img=new Image(),c=document.createElement('canvas');img.src='data:image/png;base64,'+"${png}";await img.decode();c.width=1000;c.height=1000*img.naturalHeight/img.naturalWidth;c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.92).split(',')[1]})()`,
        );
        writeFileSync(cover, Buffer.from(data, 'base64'));
      }
    }
  } finally {
    await c.close();
  }
}

const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Site styles - The print room</title>
<link rel="stylesheet" href="wall.css">
<script defer src="../kit/routes.js"></script>
<script defer src="wall.js"></script>
<main>
<header><h1>Site <i>styles</i></h1>
<label>Find a print or format <input type="text" placeholder="Cosy, wet, loud\u2026" autocomplete="off"></label></header>
<section aria-label="Styles">
<!-- pins --><!-- end -->
</section>
<p id="empty" hidden>No matches. Try a colour, number or format.</p>
<a id="layouts" href="ui.html"><b>Layouts</b><span>42 ways to arrange a page, live in any style</span></a>
<aside aria-labelledby="formats"><h2 id="formats">Formats</h2>
<p>Style is what it\u2019s made of. Format is how you get around. Drag a toy to try it. Press it to copy a prompt.</p>
<div id="toys">${collection(formats)}</div></aside>
</main>
<div id="visit" hidden>
<div id="rail"><button data-back>Back to the wall</button><strong></strong><button id="parts" aria-pressed="false">See its parts</button><button id="copy">Copy prompt</button></div>
<iframe title="Live site"></iframe>
</div>
<output role="status" hidden></output>
</html>
`;
writeFileSync(
  join(board, 'index.html'),
  html.replace(
    /<!-- pins -->[\s\S]*?<!-- end -->/,
    () =>
      '<!-- pins -->\n' +
      pins
        .map(({ id, name, number, keywords, summary }) => {
          const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
          return `<button data-object data-pin="${id}" data-search="${esc([id, name, ...keywords, summary].join(' ').toLowerCase())}"><img src="covers/${id}.jpg" alt=""><span><b>${number}</b> ${esc(name)}</span></button>`;
        })
        .join('\n') +
      '\n<!-- end -->',
  ),
);
