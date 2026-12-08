# jade-smith

One-page portfolio template for a wedding and editorial photographer, built with [Astro](https://astro.build) from the Figma file page "FOR CLAUDE" (frame "Homepage concept", plus the hover frame "Portfolio Section – HOVER ZOOM IN EFFECT").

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

A private review copy lives at https://claude.ai/artifact/7Hqcb4wY1fdMpKU8KuSoEY. To refresh it, run `npm run build`, then `node scripts/make-preview.mjs <outDir>` and publish that folder. The script rewrites links to be relative, renames `_astro/` to `assets/` (the artifact service reserves `_` names) and drops image sizes wider than 1600px.

## Structure

- `src/pages/index.astro` – the page: Hero, Intro, Portfolio, About
- `src/components/home/` – one file per Figma section, plus `Marquee.astro`
- `src/components/Media.astro` – photo frame (optimised responsive image, slide-in)
- `src/components/Lines.astro` – text with fixed line breaks, one mask per line
- `src/data/site.ts` – name and tagline (rename the studio here)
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

Smooth scrolling uses [Lenis](https://github.com/darkroomengineering/lenis), as on the reference site. Timings live in one place: the `--t-*` variables at the top of section 6 in `global.css`.

All motion is turned off for visitors who ask for reduced motion, and all content stays visible without JavaScript.

## To do

- Confirm the licence for Thesignature, or swap it for a free script font
- Menu overlay (the MENU button has no design yet)
- Real links for the categories, stories, Connect and Read about; the email address for "/ connect with Jade"
- Hook the newsletter form up to a mail service (it doesn't send anything yet)
- A cover photo for each featured story (four are placeholders)
- Higher-resolution file for the large intro photo (Figma holds 756×1138 for a 660×933 frame, so it is soft on retina screens)
- Mobile design review
