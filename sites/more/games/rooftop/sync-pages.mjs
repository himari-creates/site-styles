// Keep the seven direct entry pages in sync with the game's shared markup.
import {readFileSync, writeFileSync, readdirSync} from 'node:fs';
const base = new URL('.', import.meta.url);
const page = readFileSync(new URL('index.html',base),'utf8');
for(const dir of readdirSync(base).filter(d=>/^\d\d-/.test(d))){
  const html=page.replace('<head>', '<head>\n<base href="../">')
    .replace('<script src="themes.js"', '<script data-edition="'+dir+'" src="themes.js"')
    .replace('href="#content"', 'href="'+dir+'/index.html#content"');
  writeFileSync(new URL(dir+'/index.html',base), html);
}
