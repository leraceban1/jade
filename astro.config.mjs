// @ts-check
import { defineConfig } from 'astro/config';

// Static output: Vercel's "Astro" preset serves dist/ as-is.
// scopedStyleStrategy 'class': a parent's scoped class passed to a child
// component (e.g. <Media class="poster__media">) keeps the parent's styles.
export default defineConfig({
  output: 'static',
  scopedStyleStrategy: 'class',
});
