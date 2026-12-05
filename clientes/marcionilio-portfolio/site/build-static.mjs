import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('.', import.meta.url));
const output = join(source, 'dist');
const requiredPages = ['index.html', 'chapter1-lab.html', 'chapter3-lab.html', 'vortex-lab.html'];
const assetDirectories = ['assets', 'fonts', 'styles'];
const pages = readdirSync(source, { withFileTypes: true })
  .filter(entry => entry.isFile() && entry.name.endsWith('.html'))
  .map(entry => entry.name);

for (const page of requiredPages) {
  if (!pages.includes(page)) throw new Error('Missing portfolio page: ' + page);
}

for (const page of pages) {
  const markup = readFileSync(join(source, page), 'utf8');
  if (!/^\s*<!doctype html\b/i.test(markup)) throw new Error('Invalid portfolio HTML: ' + page);
}

for (const name of assetDirectories) {
  const directory = join(source, name);
  if (!statSync(directory, { throwIfNoEntry: false })?.isDirectory() || readdirSync(directory).length === 0) {
    throw new Error('Missing portfolio assets: ' + name);
  }
}

rmSync(output, { recursive: true, force: true });
mkdirSync(output);
for (const name of [...pages, ...assetDirectories]) {
  cpSync(join(source, name), join(output, name), { recursive: true });
}

console.log('Built portfolio pages: ' + pages.sort().join(', '));
