// Motion for the Figma notes:
//  - "mask in effect" on text ([data-mask]) and imagery ([data-mask-img])
//  - handwritten text reveal ([data-write])
//  - text reveal by words on scroll ([data-words])
//  - marquee pauses while off screen ([data-marquee])
// CSS for each effect lives in global.css, section 6.

import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- Line splitting -------------------------------------------------------
// Elements whose lines are fixed in the design are authored with
// <span class="line"><span class="line__inner">…</span></span>.
// Anything else with data-split is broken into its rendered lines here,
// and again when the width changes.
function splitLines(el) {
  if (!el.dataset.text) el.dataset.text = el.textContent.trim().replace(/\s+/g, ' ');
  const words = el.dataset.text.split(' ');
  el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(' ');
  const lines = [];
  let top = null;
  el.querySelectorAll('.w').forEach((w) => {
    if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; }
    lines[lines.length - 1].push(w.textContent);
  });
  el.innerHTML = lines
    .map((l) => `<span class="line"><span class="line__inner">${l.join(' ')}</span></span>`)
    .join('');
  indexLines(el);
}
function indexLines(el) {
  el.querySelectorAll('.line__inner').forEach((l, i) => l.style.setProperty('--i', i));
}

const splitEls = [...document.querySelectorAll('[data-split]')];
splitEls.forEach(splitLines);
// Line breaks depend on the web fonts: split again once they have loaded.
document.fonts?.ready.then(() => splitEls.forEach(splitLines));
document.querySelectorAll('[data-mask]:not([data-split]), [data-write]').forEach(indexLines);

let lastWidth = window.innerWidth;
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (window.innerWidth === lastWidth) return;
    lastWidth = window.innerWidth;
    splitEls.forEach(splitLines);
  }, 150);
});

// ---- Smooth scrolling (Lenis, as on the reference site) -------------------
if (!reduced) {
  const lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: true });
  const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
}

// ---- Neighbours slide in one after another -------------------------------
// Elements with data-rise that share a parent get --i = 0, 1, 2… so they
// arrive in sequence. An explicit --delay in the markup wins.
const riseEls = [...document.querySelectorAll('[data-rise]')];
riseEls.forEach((el) => {
  const sibs = riseEls.filter((s) => s.parentElement === el.parentElement);
  el.style.setProperty('--i', sibs.indexOf(el));
});

// ---- Reveal on entering the screen ---------------------------------------
const revealEls = document.querySelectorAll('[data-mask], [data-rise], [data-write]');
if (reduced || !('IntersectionObserver' in window)) {
  revealEls.forEach((el) => el.classList.add('is-in'));
} else {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -12% 0px' },
  );
  revealEls.forEach((el) => io.observe(el));
}

// ---- Words light up with scroll ------------------------------------------
const wordBlocks = [...document.querySelectorAll('[data-words]')].map((el) => {
  el.innerHTML = el.textContent.trim().split(/\s+/)
    .map((w) => `<span class="word">${w}</span>`).join(' ');
  return { el, words: [...el.querySelectorAll('.word')] };
});
function updateWords() {
  const vh = window.innerHeight;
  for (const { el, words } of wordBlocks) {
    const r = el.getBoundingClientRect();
    // 0 when the block's top reaches 85% of the screen, 1 when its bottom
    // passes 45%: the whole statement is lit before it leaves the screen.
    const start = vh * 0.85;
    const end = vh * 0.45;
    const p = Math.min(1, Math.max(0, (start - r.top) / (start - end + r.height)));
    const lit = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle('is-lit', i < lit));
  }
}
if (wordBlocks.length && !reduced) {
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { updateWords(); ticking = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  updateWords();
}

// ---- Marquee runs only while visible -------------------------------------
document.querySelectorAll('[data-marquee]').forEach((el) => {
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting)).observe(el);
});
