import { readFileSync } from 'node:fs';
import { normalize } from './pins.mjs';

export const formats = parseFormats(readFileSync(new URL('../formats.md', import.meta.url), 'utf8'));

export function parseFormats(text) {
  return text
    .replace(/\r\n?/g, '\n')
    .split(/^## /m)
    .slice(1)
    .map((block) => {
      const [heading, line, ...body] = block.trim().split('\n');
      const [name, family] = heading.split(' | ');
      return { name, family, line, text: [name, line, ...body].join('\n') };
    });
}

export function formatNamed(input) {
  const key = normalize(input).replace(/^(?:a|an|the) /, '');
  const item = formats.find((f) => normalize(f.name) === key);
  if (!item) throw Error('Unknown format ' + input + '. Try --formats.');
  return item;
}

// Words people use to describe how they want to move or feel.
export const feelings = {
  space: 'spacious playful immersive wandering open vast curious',
  sequence: 'slow quiet dramatic cinematic flowing deep',
  network: 'curious organic tangled growing intimate branching',
  collection: 'tactile cosy busy ordered dense playful',
  evidence: 'precise technical clear bold curious',
  time: 'rhythmic changing daily historical slow',
  instrument: 'playful responsive loud musical experimental',
};
