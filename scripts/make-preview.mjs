// Turns dist/ into a self-contained preview copy (relative links, no extra-
// large image sizes) for publishing as a private claude.ai artifact.
// Usage: npm run build && node scripts/make-preview.mjs <outDir>
import fs from 'fs';
import path from 'path';

const SRC = 'dist';
const OUT = process.argv[2];
if (!OUT) { console.error('usage: node scripts/make-preview.mjs <outDir>'); process.exit(1); }
const MAX_W = 1600; // drop srcset entries wider than this

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const used = new Set();
// The artifact service reserves names starting with "_".
const outPath = (f) => f.replace(/^_astro\//, 'assets/');

function rewrite(text, isCss = false) {
  text = text.replace(/srcset="([^"]*)"/g, (_, list) => {
    const keep = list.split(',').map((s) => s.trim()).filter((s) => {
      const m = s.match(/\s(\d+)w$/);
      return !m || +m[1] <= MAX_W;
    });
    return `srcset="${keep.join(', ')}"`;
  });
  text = text.replace(/(["'(\s,])\/(_astro|fonts)\/([^"')\s,]+)/g, (_, pre, dir, file) => {
    used.add(`${dir}/${file}`);
    return `${pre}${isCss ? '../' : ''}${outPath(`${dir}/${file}`)}`;
  });
  return text;
}

let html = rewrite(fs.readFileSync(path.join(SRC, 'index.html'), 'utf8'));
html = html
  .replace(/<link rel="icon"[^>]*>/, '')
  .replace('</title>', '</title><meta name="claude:search" content="Preview of a one-page portfolio template for a wedding and editorial photographer. Scroll through a hero with floating photos, a looping name bar, an intro, a portfolio row with hover zoom and a handwritten about card. Black and white editorial look with large serif display type.">');
fs.writeFileSync(path.join(OUT, 'index.html'), html);

// Copy assets; CSS files can reference fonts, so rewrite them and copy again.
for (let pass = 0; pass < 2; pass++) {
  for (const f of [...used]) {
    const dest = path.join(OUT, outPath(f));
    if (fs.existsSync(dest)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (f.endsWith('.css')) fs.writeFileSync(dest, rewrite(fs.readFileSync(path.join(SRC, f), 'utf8'), true));
    else fs.copyFileSync(path.join(SRC, f), dest);
  }
}
console.log('files', used.size + 1);
