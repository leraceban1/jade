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
  window.lenis = lenis; // so overlays (menu) can pause smooth scrolling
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
  // Things in the last strip of the page can never reach the trigger line:
  // reveal whatever is left once the bottom of the page is on screen.
  window.addEventListener('scroll', function atEnd() {
    if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 2) return;
    revealEls.forEach((el) => { el.classList.add('is-in'); io.unobserve(el); });
    window.removeEventListener('scroll', atEnd);
  }, { passive: true });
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

// ---- Scroll-driven sections ---------------------------------------------
// One rAF-throttled scroll handler drives the story wheel, the horizontal
// photo strip and the contact section's black slide-in.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Holds on each couple, then turns quickly to the next one.
const settle = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

const wheels = [...document.querySelectorAll('[data-wheel]')].map((el) => ({
  el,
  pin: el.firstElementChild,
  count: el.querySelector('[data-wheel-count]'),
  steps: el.querySelectorAll('.wheel__name').length - 1,
}));
const strips = [...document.querySelectorAll('[data-strip]')].map((el) => ({
  el,
  track: el.querySelector('[data-strip-track]'),
  view: el.querySelector('[data-strip-track]').parentElement,
  dist: 0,
}));
const darks = [...document.querySelectorAll('[data-dark]')];

function layoutStrips() {
  for (const s of strips) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    // 1em = one Figma px × 10, shrunk so the photo area fits the view
    const fit = Math.min(rem, s.view.clientHeight / parseFloat(s.track.dataset.units || 91));
    s.track.style.setProperty('--fit', `${fit}px`);
    s.dist = Math.max(0, s.track.offsetWidth - window.innerWidth);
    s.el.style.height = `${window.innerHeight + s.dist}px`;
  }
}

function updateScroll() {
  const vh = window.innerHeight;
  for (const w of wheels) {
    const r = w.el.getBoundingClientRect();
    const travel = r.height - w.pin.offsetHeight;
    const pinTop = Math.min(0, vh - w.pin.offsetHeight);
    const p = travel > 0 ? clamp((pinTop - r.top) / travel, 0, 1) : 0;
    const raw = p * w.steps;
    const n = Math.min(Math.floor(raw), w.steps - 1);
    const pos = n + settle(raw - n);
    w.el.style.setProperty('--pos', pos.toFixed(4));
    if (w.count) w.count.textContent = String(Math.round(pos) + 1).padStart(2, '0');
  }
  for (const s of strips) {
    const top = s.el.getBoundingClientRect().top;
    const p = s.dist ? clamp(-top / s.dist, 0, 1) : 0;
    s.track.style.setProperty('--x', `${(-p * s.dist).toFixed(1)}px`);
  }
  for (const el of darks) {
    el.classList.toggle('is-dark', el.getBoundingClientRect().top < vh * 0.55);
  }
}

if (wheels.length || strips.length || darks.length) {
  layoutStrips();
  updateScroll();
  document.fonts?.ready.then(() => { layoutStrips(); updateScroll(); });
  let pending = false;
  const onScroll = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { updateScroll(); pending = false; });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { layoutStrips(); updateScroll(); });
}
