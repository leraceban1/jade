# jade-smith

Multi-page portfolio template for a wedding and editorial photographer, built with [Astro](https://astro.build) from the Figma file "Jade SC 2026" (section 95:12759: Homepage, Meet Jade, Information, Portfolio, Contact, Journal, Journal Open Post, burger menu and styleguide).

## Run locally

Needs Node.js 18.20.8 or newer.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
```

## Deploy (Vercel)

Live: https://jade-one-chi.vercel.app/ (redeploys on every push to `main`)

Source: https://github.com/leraceban1/jade (branch `main`).

Import this repo in Vercel and choose the **Astro** framework preset. The defaults are correct: build command `astro build`, output directory `dist`.

## Preview (claude.ai artifact)

A private review copy of all pages lives at https://claude.ai/artifact/7Hqcb4wY1fdMpKU8KuSoEY (for annotating). To refresh it, run `npm run build`, then `node scripts/make-preview.mjs <outDir>` and publish that folder. The script rewrites asset and page links to be relative (`/meet-jade/` → `meet-jade/index.html`), renames `_astro/` to `assets/` (the artifact service reserves `_` names) and keeps one image size per photo (up to 1600px) to stay under the 256-file limit.

## Structure

- `src/pages/` – one folder per route: `/`, `/meet-jade/`, `/information/`, `/portfolio/`, `/contact/`, `/journal/`, `/journal/mary-ben/`
- `src/components/<page>/` – one file per Figma section of that page
- `src/components/` – shared pieces: `Nav.astro` (header + menu overlay), `Footer.astro`, `Marquee.astro`, `Strip.astro` (pinned horizontal gallery), `ContactCta.astro`, `Roll.astro` (button hover)
- `src/layouts/Base.astro` – page shell: nav, main, footer
- `src/data/site.ts` – name, email, menu pages, social links; `src/data/journal.ts` – journal posts and categories
- `docs/BUILD-NOTES.md` – conventions and transcribed Figma notes for building new pages; `docs/figma-dump.js` – read-only layer dump
- `scripts/fetch-image.sh` – download a Figma image into `src/assets/images/<page>/` (deduplicated via `scripts/image-hashes.txt`)
- `src/components/Media.astro` – photo frame (optimised responsive image, slide-in)
- `src/components/Lines.astro` – text with fixed line breaks, one mask per line
- `src/styles/global.css` – scaling, tokens, type, placement system, motion
- `src/scripts/motion.js` – smooth scrolling, slide-in reveals, word-by-word scroll reveal, marquee pause
- `src/assets/images/` – photos exported from Figma (optimised at build time)
- `public/fonts/` – self-hosted fonts

## Design system

- **Scaling:** 1rem = 10 Figma px on both artboards. The root font-size is `100vw / 39` below 1024px (390px mobile artboard) and `100vw / 144` from 1024px (1440px desktop artboard), so every Figma value is `px / 10` rem.
- **Placement:** art-directed sections are `.stage` with `.place` children, positioned by custom properties copied from Figma: `--x --y --w --h` (desktop) and `--mx --my --mw --mh` (mobile).
- **Type** scales with the layout but is capped at its Figma size (e.g. `--fs-display: min(6rem, 60px)`).
- **Colours:** background `#fffffd`, text `#000`, lines `rgba(0,0,0,.2)`, about panel `#000`.
- **Fonts:** Sinistre (display) and Ronzino (text), both by Collletttivo under the SIL Open Font License; Fragment Mono (via `@fontsource/fragment-mono`, OFL); Thesignature (handwriting, **licence to confirm before selling the template**).
- **Mobile:** there is no mobile design in Figma yet. The 390px layout here was put together in code and should be reviewed.

## Figma notes → what was built

| Note in Figma | Where | Built as |
|---|---|---|
| Add mask in effect to the text elements and to the imagery across all sections | Whole page | Since the second round, styled after the reference site glina-studio.tryforma.com. Type: every line rises from behind its own mask with a 3° tilt that straightens as it lands (1.8s, 0.14s between lines). Images and blocks (photos, name bar, category columns, about card): rise 110px while fading in, photos settling from a 1.15× zoom (1.4s, neighbours 0.1s apart). Soft expo ease-out throughout; each plays once as it enters the screen. |
| This is a moving in loop bar – add its animation | Hero, name bar | Endless right-to-left marquee: JADE · photo · SMITH · photo, with the three photos in rotation. 48s per cycle; pauses while off screen. Slides in like the other blocks. |
| Text element masking effect | Intro headline and closing text | The type slide-in above. |
| Images mask in effect | Intro photos | The image slide-in above. |
| Add text reveal effect by words | Portfolio statement | Words go from 20% to full black one by one, tied to scroll position (matches the half-lit state in the design). |
| Add zoom in on hover (see OTHER frame) | Portfolio categories | On hover the column widens, the photo grows from 189×276 to 287×419, the label moves to the top and "Discover" fades in (values from the hover frame). The first column grows right, the last grows left. Desktop with a mouse only. |
| Add text reveal for the handwritten font | About card | Each handwritten line is written in left to right, one after another (1.6s per line, 1.1s apart). |
| Keep the ratio of the image that the font overlays | About card, mobile | The small photo behind the handwriting is sized in em of the script, so it keeps the desktop proportion (111×153 behind 60px) at every size. |
| A list of names on a turning wheel… turn it with the scroll | Featured stories | The section pins while you scroll through it; each scroll step turns the wheel to the next couple (middle name 60px black, neighbours 30px at 20%, the rest fade out above and below, with a slight 3D tilt). It pauses briefly on each name. The counter updates and the big photo crossfades (black and white, as in Figma). The four other couples use photos from elsewhere on the page as placeholders. |
| Horizontal trigger scroll for images till the end of frame – from right to left | Photo strip | The section pins and vertical scrolling slides the 4232px photo row to the left until the end of the frame. The whole frame is scaled to fit the screen height (at 1440×900 the photos are about 70% of Figma size). The two lines of text stay put while the photos pass beneath them. Photos slide in as they enter. |
| Scroll trigger – by first scroll the background colour changes as a slide in | Get in touch | When the section reaches the middle of the screen, a black panel slides up behind it and the type turns white (the second frame). Scrolling back up reverses it. The statement lights up word by word. |
| Hover – spin 3 times the words slowly… landing on the 3rd – apply to all buttons | Every button and link | The label rolls up through three copies of itself over 1.6s and lands on the last one. Used on the nav, "/ view story", "/ connect", "/ read about", "/ connect with Jade", "/ send" and the footer links. Built as a vertical roll, like a slot machine. |

### Pages added in round 4

| Note in Figma | Where | Built as |
|---|---|---|
| Burger menu | Every page | MENU opens a full-screen black panel that slides down; the page list rises in one line at a time (current page dimmed), two photos, and the based / email / Instagram row. Esc or × closes it. |
| Flipping card effect | Meet Jade hero | A 3D card: black side first, beige side on the back. Flips on hover, on tap, with Enter/Space, and once by itself shortly after it scrolls into view. |
| Script text reveal by word – smooth speed | Meet Jade | Each handwritten word wipes in from the left while fading up, 0.14s apart. |
| This is a video for now, convert it to animation | Meet Jade (photo field, "with love" frame), Information (hero card, photo band, black section) | Photo field and photo band: small photos drift slowly upward in an endless loop. "With love" frame and hero card: the photos take turns (a slideshow uncovering from the bottom / a deck where each new photo rises to the front). Black section: scroll parallax, each photo at its own speed. All pause off screen. |
| Horizontal trigger scroll | Meet Jade testimonials, Journal post gallery | Same pinned sideways scroll as the homepage strip. |
| Moving in loop bar, sticky to the top when scrolling down | Portfolio ("JADE SMITH BY"), Information (name bar over the dark photo) | The bar runs continuously and sticks to the top of the screen while its section scrolls underneath (on Portfolio it also shrinks to half height); it lets go when the section ends. |
| Moving in loop bar | Contact ("GET [photo] IN TOUCH") | Endless marquee with photos between the words. |
| Hero stays sticky so the categories are always visible; listing scrolls under the hero | Journal | The hero pins (on phones only the category row) and the cards slide up underneath it. Categories filter the cards, which fade out and rise back in. |
| Auto slide moving in loop | Journal post photo row | Endless slow drift of the photos; pauses on hover and off screen. |
| FAQ | Information | Accessible accordion, one answer open at a time, smooth height and turning chevron. |

Smooth scrolling uses [Lenis](https://github.com/darkroomengineering/lenis), as on the reference site. Timings live in one place: the `--t-*` variables at the top of section 6 in `global.css`.

All motion is turned off for visitors who ask for reduced motion, and all content stays visible without JavaScript.

## To do

- Confirm the licence for Thesignature, or swap it for a free script font
- Hook the contact form and the newsletter up to a form/mail service (they show a thank-you but send nothing yet)
- FAQ answers 01–04 and 06 are placeholders (Figma only has answer 05)
- Journal post text names "Olivia and James" and "Château de la Valette" while the title says Mary + Ben, Château de Villette
- "Terms & conditions" link in the footer, real pagination on the journal, links/lightbox on the portfolio grid
- Some photos cropped from video poster frames are low resolution (Meet Jade photo field, Information doorway)
- A cover photo for each featured story (four are placeholders)
- Higher-resolution file for the large intro photo (Figma holds 756×1138 for a 660×933 frame, so it is soft on retina screens)
- Mobile design review
