// Read-only layer dump for the Figma MCP `use_figma` tool. Paste as `code`,
// replacing ROOT_ID. Prints one line per layer, positions relative to the
// root frame: type, id, name, x,y wxh, fills (IMG:<hash>, VIDEO:<hash>, #r,g,b@a)
// and for text: font, size, letter spacing, line height, colour, align, text.
const ROOT_ID = '95:12796';
const root = await figma.getNodeByIdAsync(ROOT_ID);
const R = root.absoluteBoundingBox;
const out = [];
const col = (f) => (f && f.color
  ? `${Math.round(f.color.r * 255)},${Math.round(f.color.g * 255)},${Math.round(f.color.b * 255)}@${(f.opacity ?? 1).toFixed(2)}`
  : '');
const walk = (n, d) => {
  if (n.visible === false) return;
  const b = n.absoluteBoundingBox;
  if (!b) return;
  const pos = `${Math.round(b.x - R.x)},${Math.round(b.y - R.y)} ${Math.round(b.width)}x${Math.round(b.height)}`;
  if (n.type === 'TEXT') {
    const fn = n.fontName;
    out.push(`${' '.repeat(d)}T ${n.id} ${pos} ${typeof fn === 'symbol' ? 'mixed' : fn.family + '/' + fn.style} ${String(n.fontSize)} ls${JSON.stringify(n.letterSpacing)} lh${JSON.stringify(n.lineHeight)} ${col(n.fills[0])} ${String(n.textAlignHorizontal)} ${String(n.textCase)} | ${n.characters.replace(/\n/g, '⏎')}`);
  } else {
    let fills = '';
    if ('fills' in n && Array.isArray(n.fills)) {
      fills = n.fills.filter((f) => f.visible !== false).map((f) => {
        if (f.type === 'IMAGE') {
          const fl = Object.entries(f.filters || {}).filter(([, v]) => v);
          return 'IMG:' + f.imageHash + (fl.length ? JSON.stringify(Object.fromEntries(fl)) : '');
        }
        if (f.type === 'VIDEO') return 'VIDEO:' + f.videoHash;
        if (f.type === 'SOLID') return '#' + col(f);
        return f.type;
      }).join(';');
    }
    out.push(`${' '.repeat(d)}${n.type} ${n.id} "${n.name}" ${pos} ${fills} ${n.rotation ? 'rot' + Math.round(n.rotation) : ''} ${'opacity' in n && n.opacity < 1 ? 'op' + n.opacity.toFixed(2) : ''}`);
  }
  if ('children' in n) n.children.forEach((c) => walk(c, d + 1));
};
walk(root, 0);
return out.join('\n');
