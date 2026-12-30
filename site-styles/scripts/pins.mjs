import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
export const root = fileURLToPath(new URL('../', import.meta.url));
const clean = (s) => s.trim().replace(/^["']|["']$/g, '');
export function metadata(text, id) {
  const header = text.replace(/^\uFEFF/, '').replaceAll('\r', '').match(/^---\n([\s\S]*?)\n---/);
  if (!header) throw Error(id + ' needs front matter');
  const fields = {};
  for (const line of header[1].split('\n')) {
    if (/^\s*- /.test(line)) {
      fields.keywords.push(clean(line.replace(/^\s*- /, '')));
      continue;
    }
    const [, key, val] = line.match(/^([\w-]+):\s*(.*)$/) || [];
    if (key === 'keywords')
      fields.keywords = val
        .replace(/^\[|\]$/g, '')
        .split(',')
        .filter(Boolean)
        .map(clean);
    else if (key) fields[key] = clean(val);
  }
  const { name, keywords, summary } = fields,
    number = Number(fields.number);
  if (!name || !summary || !keywords?.length || number !== parseInt(id))
    throw Error('Check number, name, keywords and summary in ' + id);
  return { id, name, keywords, summary, number };
}
export const pins = readdirSync(join(root, 'styles'))
  .filter((id) => /^\d+-/.test(id))
  .sort()
  .map((id) => metadata(readFileSync(join(root, 'styles', id, 'pin.md'), 'utf8'), id));
if (new Set(pins.map((p) => p.number)).size !== pins.length) throw Error('Duplicate pin number');
export const normalize = (s) =>
  String(s)
    .toLowerCase()
    .replace(/^(?:use\s+)?style\s+/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
export function findPin(query) {
  const q = normalize(query),
    n = { retro: 19, gothic: 18 }[q] || Number(q);
  const pin =
    pins.find((p) => p.number === n) ||
    pins.find((p) => [p.name, p.id, p.id.slice(3)].some((s) => normalize(s) === q)) ||
    pins.find((p) => p.keywords.some((k) => normalize(k) === q));
  if (!pin) throw Error('Unknown pin ' + query + '. Try --list or the board.');
  return pin;
}
