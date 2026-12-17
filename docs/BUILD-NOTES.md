# Build notes for page builders

How this Astro site turns Lera's Figma pages into code. Read this before
building a page. The homepage (`src/pages/index.astro`, `src/components/home/`)
is the reference implementation: copy its patterns.

## Figma

- File key `ASUxaELcIZxtruDxAeK1Zz`. Pages to build live in the section
  "FOR CLAUDE <3" (95:12759) on the page "🪄For dev Push" (95:3235).
- Figma MCP session id: `e07e4b61-2de3-4e84-bfa2-f057cce745fe` (pass it as
  `sessionId` on every Figma tool call).
- Frames: Homepage 95:9725 (done), Burger menu 95:12796 (done, `Nav.astro`),
  Meet Jade 95:9224, Flip Card 1 95:10243 + Flip Card 2 95:10247 (used in the
  Meet Jade hero), Information 95:11960, Portfolio 95:10516, Contact 95:12313,
  Journal 95:12456, Journal Open Post 95:12536, Styleguide 95:3873.
- Notes are Annotation widgets (their text is only readable in a screenshot).
  Already transcribed, by page (y is measured from the top of the page frame):
  - Meet Jade: flip card hero (note: "FLIPPING CARD EFFECT"); y≈1306 "SCRIPT
    TEXT REVEAL BY WORD – SMOOTH SPEED"; y≈2870 and y≈4508 "THIS IS A VIDEO FOR
    NOW, CONVERT IT TO ANIMATION"; the wide gallery row (frame is wider than
    1440) "HORIZONTAL TRIGGER SCROLL FOR IMAGES TILL THE END OF FRAME – FROM
    RIGHT TO LEFT".
  - Information: top black card "BLACK CONTAINER – THIS IS A VIDEO FOR NOW,
    CONVERT IT TO ANIMATION"; y≈1478 and y≈2235 "THIS IS A VIDEO FOR NOW,
    CONVERT IT TO ANIMATION"; y≈5500 name bar "THIS IS A MOVING IN LOOP BAR –
    ADD ITS ANIMATION, MAKE IT STICKY TO THE TOP WHEN SCROLLING DOWN".
  - Portfolio: y≈651 big running line "THIS IS A MOVING IN LOOP BAR – ADD ITS
    ANIMATION, MAKE IT STICKY TO THE TOP WHEN SCROLLING DOWN".
  - Contact: y≈186 "GET IN TOUCH" line "THIS IS A MOVING IN LOOP BAR – ADD ITS
    ANIMATION".
  - Journal: hero "STAYS STICKY WHEN SCROLL TRIGGERED SO THE CATEGORIES ARE
    ALWAYS VISIBLE"; "listing scrolls under hero section".
  - Journal Open Post: y≈537 photo row "auto slide moving in loop".
  - Everywhere (from the homepage notes, applies to all pages): mask-in effect
    on text and imagery; statements in big Sinistre type that go from 20% to
    full black use the word-by-word reveal; buttons "/ …" use the rolling
    hover (`Roll.astro`).
- "Video for now, convert it to animation": the Figma layer has a VIDEO fill
  we cannot play. Use the poster frame (download_assets `export` of the node,
  or the image fills around it) and build a tasteful motion in its place
  (slow crossfade between 2–4 related photos, slow zoom, or a slide-in
  sequence) and say in your report what you chose so Lera can confirm.
- Dump a frame's layers (positions relative to the frame, fonts, colours,
  image hashes, VIDEO fills) with `use_figma` (read-only) — script in
  `docs/figma-dump.js`. Read big frames section by section (pass a child id).
- Images: `download_assets` on a node gives `rawImages` (use the entry whose
  imageHash matches the layer; ignore the others). Save each with
  `scripts/fetch-image.sh <hash> <url> <page>/<name>` — it converts to JPEG,
  caps at 2560px and skips hashes already downloaded (`scripts/image-hashes.txt`;
  reuse the existing file it prints). Images live in `src/assets/images/<page>/`.

## Layout conventions

- 1rem = 10 Figma px at both artboards (`html` font-size is 100vw/144 from
  1024px up, 100vw/39 below). Write Figma px / 10 as rem.
- Type is capped at its Figma size: use the tokens in `global.css`
  (`--fs-display` 60, `--fs-lead` 16, `--fs-body` 14, `--fs-label` 13,
  `--fs-mono` 12, `--fs-card` 12, `--fs-card-body` 11, `--fs-marquee` 200) or
  `min(Xrem, Xpx)`. Classes: `.display` (Sinistre, uppercase), `.lead`
  (Ronzino Medium 16 uppercase), `.mono` (Fragment Mono 12 uppercase),
  `.label` (Ronzino Medium 13 uppercase). Script font: `var(--font-script)`.
  Sinistre statements use `font-feature-settings: "ordn" 1, "salt" 1, "case" 1`
  and letter-spacing -0.03em.
- Art-directed sections: `.stage` with `--h-stage` (desktop) / `--mh-stage`
  (mobile) and children `.place` with `--x --y --w --h` / `--mx --my --mw --mh`.
  Flow layout (grid/flex) is fine where it is simpler, especially on mobile.
- No mobile design exists: make a sensible 390-wide layout (stack, keep
  rhythm, no horizontal overflow at 375px).
- Colours: background `--color-bg` #fdfcf8, text black, dim = 20% opacity,
  lines `--color-line`.

## Shared components (do not edit; ask the lead if one needs a change)

- `layouts/Base.astro` — every page: `<Base title="Meet Jade">…</Base>`. It
  already renders the nav (`Nav.astro`, with the menu) and the footer
  (`Footer.astro`, includes the JADE·SMITH name bar). Pass `navBorder` for the
  thin line under the nav (contact page). Page content starts under the nav:
  the nav is absolutely positioned over the top 94px (desktop) of the page,
  so place content using the Figma y values as they are.
- `Media.astro` — every photo: `<Media src={img} alt="…" class="place" style="--x…" sizes="…" />`.
  It slides in on scroll (`data-rise`); pass `rise={false}` inside something
  that already animates. `position` sets object-position.
- `Lines.astro` — text with fixed line breaks, each line masked in
  (`write` for the handwriting effect, `delay` in seconds).
- `Roll.astro` — rolling hover label for every "/ …" button and link.
- `Marquee.astro` — the JADE·SMITH loop (prop `photos`). For other words
  (e.g. "GET IN TOUCH", "JADE SMITH BY JADE") build your own in the same style.
- `Strip.astro` — pinned horizontal scroll gallery (props `photos` as
  `[img, alt, x, y, w, h]` in Figma px relative to the strip frame, `width`,
  optional `lead`/`mono`). Use it for every "horizontal trigger scroll" note.
- `ContactCta.astro` — the homepage "I'd love to get to know you" section
  with the black slide-in (reuse it where the same section appears).
- Data: `src/data/site.ts` (`site`, `pages`, `social`).

## Motion attributes (global, from `scripts/motion.js` + `global.css` §6)

- `data-mask` on an element whose text is in `.line > .line__inner` spans:
  lines rise from a mask with a tilt. Add `data-split` to let JS split a
  paragraph into its lines.
- `data-rise`: block slides up 110px and fades in (siblings stagger).
- `data-write`: handwriting wipe, per line.
- `data-words`: words go from 20% to full as it scrolls through the screen.
- `data-marquee`: pauses the loop off screen. `data-strip`, `data-wheel`,
  `data-dark` drive the strip, the stories wheel and the black slide-in.
- New page-specific behaviour (flip card, accordion, sticky bars, auto-slide):
  write it inside your own component (`<script>` + scoped `<style>`), not in
  the shared files. Respect `prefers-reduced-motion`.

## Working rules

- Put your page in `src/pages/<route>/index.astro` (routes: `/meet-jade/`,
  `/information/`, `/portfolio/`, `/contact/`, `/journal/`,
  `/journal/mary-ben/`) and its sections in `src/components/<page>/`.
- The dev server is already running at http://localhost:4323 (do not start or
  stop servers, do not run `astro build` — the lead builds at the end). Open
  your own browser tab with `tabs_create` and use its tabId for everything;
  set its size with `resize_window` on that tab only (1440×900 desktop,
  375×812 mobile) and reset it to `desktop` when done.
- Node is at `$HOME/.local/node/bin` (prefix PATH if you need `npx`).
- Do not commit. Do not edit files outside your page's folders except adding
  lines to `scripts/image-hashes.txt` (the fetch script does this).
- Write the alt text for every photo. Link "/ …" buttons to the right pages
  (see `site.ts`); "/ inquire" and similar go to `/contact/`.
