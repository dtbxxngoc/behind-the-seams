// BEHIND THE SEAMS — static site build. No dependencies: `node build.mjs` writes ./dist
// Content lives in ./content/*.json, artwork in ./assets, page templates in ./src/templates.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { pages } from './src/templates/pages.mjs';

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT = join(ROOT, 'dist');
const read = (f) => JSON.parse(readFileSync(join(ROOT, 'content', f), 'utf8'));

// Image sizes are read from the files, so layouts never jump while images load.
function webpSize(file) {
  const b = readFileSync(file);
  const t = b.toString('ascii', 12, 16);
  if (t === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
  if (t === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (t === 'VP8L') { const n = b.readUInt32LE(21); return [1 + (n & 0x3fff), 1 + ((n >> 14) & 0x3fff)]; }
  return [0, 0];
}
const sizes = {};
(function walk(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.webp')) sizes[p.slice(join(ROOT, 'assets').length + 1).replace(/\.webp$/, '')] = webpSize(p);
  }
})(join(ROOT, 'assets'));

const data = {
  site: read('site.json'),
  posters: read('posters.json'),
  inv: read('investigation.json'),
  sources: read('sources.json'),
  spreads: read('book-spreads.json'),
  evidence: read('evidence.json'),
  sizes,
  // Missing artwork is listed here and on the About page, so nothing is mistaken for final.
  missing: [],
};

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(ROOT, 'assets'), join(OUT, 'assets'), { recursive: true });
cpSync(join(ROOT, 'src', 'css'), join(OUT, 'css'), { recursive: true });
cpSync(join(ROOT, 'src', 'js'), join(OUT, 'js'), { recursive: true });
const EN = (file, html) => html.replaceAll('%%ALT%%', `vi/${file}`).replaceAll('%%ALTLANG%%', 'vi').replaceAll('%%ALTLABEL%%', 'Tiếng Việt').replaceAll('%%CUR%%', 'EN').replaceAll('%%ALTCODE%%', 'VI')
  .replace('<head>', `<head>\n<link rel="alternate" hreflang="vi" href="vi/${file}">`);
for (const [file, html] of Object.entries(pages(data))) writeFileSync(join(OUT, file), EN(file, html));
// Vietnamese pages are written to dist/vi by i18n/vi.py from these English pages and i18n/vi.json.
writeFileSync(join(OUT, 'content.json'), JSON.stringify({ posters: data.posters, trace: data.inv.trace, loop: data.inv.loop, fortyeight: data.inv.fortyeight }));
console.log(`built ${Object.keys(pages(data)).length} pages, ${Object.keys(sizes).length} images → dist/`);
