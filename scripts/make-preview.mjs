// Turns dist/ into a self-contained preview copy of every page (relative
// links, one image size per photo) for publishing as a private claude.ai
// artifact. The artifact service takes at most 256 files, so each photo keeps
// a single width (the largest up to MAX_W) instead of a full srcset.
// Usage: npm run build && node scripts/make-preview.mjs <outDir>
import fs from 'fs';
import path from 'path';

const SRC = 'dist';
const OUT = process.argv[2];
if (!OUT) { console.error('usage: node scripts/make-preview.mjs <outDir>'); process.exit(1); }
const MAX_W = 1600;

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const used = new Set();
// The artifact service reserves names starting with "_".
const outPath = (f) => f.replace(/^_astro\//, 'assets/');

function pages(dir = SRC) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return d.name.startsWith('_') ? [] : pages(p);
    return d.name.endsWith('.html') ? [path.relative(SRC, p)] : [];
  });
}

function pickOne(list) {
  const items = list.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
    const [url, w] = s.split(/\s+/);
    return { url, w: parseInt(w) || 0 };
  });
  const fit = items.filter((i) => i.w <= MAX_W);
  const best = (fit.length ? fit : items).sort((a, b) => b.w - a.w)[0];
  return best;
}

function rewrite(text, prefix, isCss = false) {
  // one image size per photo: srcset collapses to its best entry, src follows
  text = text.replace(/<img\b[^>]*>/g, (tag) => {
    const m = tag.match(/srcset="([^"]*)"/);
    if (!m) return tag;
    const best = pickOne(m[1]);
    return tag.replace(/\s(srcset|sizes)="[^"]*"/g, '').replace(/src="[^"]*"/, `src="${best.url}"`);
  });
  text = text.replace(/(["'(\s,])\/(_astro|fonts)\/([^"')\s,]+)/g, (_, pre, dir, file) => {
    used.add(`${dir}/${file}`);
    return `${pre}${isCss ? '../' : prefix}${outPath(`${dir}/${file}`)}`;
  });
  if (!isCss) {
    // site links → relative index.html files
    text = text.replace(/href="\/([a-z0-9\-\/]*?)\/?(#[^"]*)?"/g, (_, route, hash = '') =>
      `href="${prefix}${route ? route + '/' : ''}index.html${hash}"`);
  }
  return text;
}

for (const page of pages()) {
  const depth = page.split(path.sep).length - 1;
  const prefix = '../'.repeat(depth);
  let html = rewrite(fs.readFileSync(path.join(SRC, page), 'utf8'), prefix);
  html = html.replace(/<link rel="icon"[^>]*>/, '');
  if (page === 'index.html') {
    html = html.replace('</title>', '</title><meta name="claude:search" content="Preview of a multi-page portfolio template for a wedding and editorial photographer: homepage, Meet Jade, Information, Portfolio, Contact, Journal and a journal post. Black and white editorial look with large serif display type, slide-in reveals and scroll animations.">');
  }
  const dest = path.join(OUT, page);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}

// Copy assets; CSS files can reference fonts, so rewrite them and copy again.
for (let pass = 0; pass < 2; pass++) {
  for (const f of [...used]) {
    const dest = path.join(OUT, outPath(f));
    if (fs.existsSync(dest)) continue;
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    if (f.endsWith('.css')) fs.writeFileSync(dest, rewrite(fs.readFileSync(path.join(SRC, f), 'utf8'), '', true));
    else fs.copyFileSync(path.join(SRC, f), dest);
  }
}
console.log('pages', pages().length, 'assets', used.size);
