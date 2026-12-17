# DevSummit 2026 — cinematic redesign

A scroll-driven, single-story website for DevSummit 2026 (Jagannath University, Jaipur).
Scrolling moves one continuous 3D camera through eleven chapters, from a fractured planet in
orbit, through a data city, past six theme monoliths, down a light tunnel that holds the
timeline, around the prize core, and out to a new dawn. An AI narrator, SENTINEL, subtitles each
chapter. The world visibly heals as you scroll.

`docs/scroll-through.mp4` is a recording of the whole page.

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # production build → dist/
npm run preview   # serve dist/ on :4173
```

`dist/` is plain static files. Deploy it anywhere the current site is served from
(Replit static deployment, Netlify, Vercel, Nginx, …). No server code is needed.

## Where things live

| What | File |
| --- | --- |
| All event content (dates, themes, timeline, prizes, sponsors, people, FAQ, contacts, links) | `src/data.js` |
| Storyline: chapters, narrator lines, nav links | `src/story.js` |
| Camera shot for each chapter | `src/scene/shots.js` |
| 3D world (planet, city, SENTINEL, monoliths, tunnel, core, dawn) | `src/scene/world.js` |
| Scroll engine (Lenis + one rAF loop driving world, CSS vars, HUD, audio) | `src/engine.js` |
| Generative sound (Web Audio, no audio files) | `src/audio.js` |
| Page sections / HUD components | `src/components/` |
| Visual system (tokens, type, layout) | `src/styles.css` |

To change an event fact, edit `src/data.js` only. To add a chapter, add a section with an `id`,
add an entry in `CHAPTERS` (`src/story.js`) with that id, and give it a shot in `shots.js`.

## Registration, forms and backend

The previous site had no login, database or admin of its own: registration runs on Hack2skill,
and sponsor and merch feedback run on Google Forms. All of those links are kept unchanged:

- Register: `vision.hack2skill.com/event/devsummit?...` (same URL and UTM parameters)
- Join as a sponsor: `forms.gle/8De2H2LQSftnpvL5A`
- Merch feedback: `forms.gle/sp2SEr4K6RTVZG4t9`
- Brochure and poster PDFs, venue map, socials, phone numbers

## Accessibility and performance

- Every piece of content is real HTML. The 3D canvas is decorative (`aria-hidden`).
- `prefers-reduced-motion`: native scrolling, no parallax, no typing or grain animation.
- No WebGL: the canvas is hidden, a static gradient stands in, and everything still works.
- Phones: lower pixel ratio, fewer particles and towers, no bloom pass.
- Sound is off until the visitor chooses it. It can be toggled any time from the nav, and the
  choice is remembered.
- Narrator subtitles can be hidden with the CC button.

## Stack

Vite, React 18, three.js, Lenis. Fonts: Anybody (variable width, used for the scroll-stretched
headlines), IBM Plex Sans and IBM Plex Mono, all from Google Fonts.
