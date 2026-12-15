# Steven Cleveland – Digital Application

> **Scroll Edition:** a standalone copy of the digital application with scroll-linked animations, new scene images and a desk scene made of several image layers.

A bilingual (German/English) digital job application and portfolio. On desktop the site starts with a workplace scene whose monitor runs the application; on tablets and phones the application appears directly.

**Website:** [steven-cleveland.vercel.app](https://steven-cleveland.vercel.app)

## Stack

- Next.js (App Router), React, TypeScript (strict)
- Tailwind CSS 4 (tokens and component styles in `src/styles/`)
- Fonts DM Sans and Cascadia Code, self-hosted via `next/font/local` (OFL, licenses in `src/fonts/`); `font-display: swap` with measured fallback fonts (`src/styles/fonts.css`) so that the font swap barely shifts the page (large headings with their own fallback, `--font-display`)
- Vitest (unit tests), Playwright (end-to-end tests), ESLint, Prettier
- Hosting on Vercel

## Routes

| Route                                | Content                                                         |
| ------------------------------------ | --------------------------------------------------------------- |
| `/`                                  | Redirect to `/de`                                               |
| `/de`, `/en`                         | Application, always dark (desktop: monitor scene as start)      |
| `/de/monitor`, `/en/monitor`         | Application inside the scene's monitor (always dark, `noindex`) |
| `/de/datenschutz`, `/en/datenschutz` | Privacy policy                                                  |
| `/de/impressum`, `/en/impressum`     | Legal notice                                                    |

Texts live in `src/content/de.ts` and `src/content/en.ts`, projects and certificates in `src/content/projects.ts` and `src/content/documents.ts`.

## Projects

Seven case studies in this order (the component sets the number): Live Ticker, Tour Automation, Agent Systems, CaseCobra, Bernd’s Blockhaus, Vital Movement Center, this application. Filters: all, praxis, full-stack, ki-systeme, websites, lernprojekte, experimente.

| Project          | Image                                                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Live Ticker      | Screenshot of the public demo with made-up data (`src/assets/projects/live-ticker.png`); the client workflow itself stays confidential |
| Tour Automation  | Planning of a test vehicle with map (`src/assets/projects/touren.webp`, see image sources)                                             |
| Agent Systems    | Illustration (`src/assets/projects/agenten.webp`); the details show the abstract flow graphic (`src/components/AgentFlow.tsx`)         |
| This application | Real capture of the first world from the production build (1440 × 900, reduced motion)                                                 |
| Others           | Real screenshots of the projects in `src/assets/projects/` (1440 × 900)                                                                |

The Live Ticker links the public, animated view of the workflow (GitHub Pages, made-up data) and its source code. Tour Automation only links the source code of the public, cleaned-up version; the web app runs locally and there is no live demo. Agent Systems and this application have no public links.

On wide, tall desktop windows (from 1200 × 720, with JavaScript, without reduced motion; `GALLERY_QUERY` in `src/motion/gallery.ts`) the case studies sit side by side in a horizontal gallery (`src/components/CaseGallery.tsx`): the track is pinned, scrolling moves the cards sideways, the card in the middle is large and framed, the neighbors are tilted and dimmed (layer 0.4, neighbor text ≥ 5.3:1). At the bottom it says "Project n of N" (N = cases shown by the filter); at the top there is the hint and, once the track is pinned, a compact copy of the heading "What I built." (visual only, the heading itself stays in the section header); screen readers get a short help text only while the gallery is active. The compact card shows number, title, short line (`teaser`), stack and media; role, task, flow and so on (for the Live Ticker also the step texts of the flow log) open in a dialog via the "details" button. Keyboard focus on a case moves it to the middle. The learning projects stay in the grid below. On lower or narrower desktop windows, there with reduced motion and everywhere without JavaScript, the case studies stay vertical with all details.

On phones and small tablets (up to 899 px, with JavaScript; `STACK_QUERY`) the case studies form a card stack: each card stays below the header while scrolling and the next one slides over it. All cards have the same structure (media in one size, title in two lines, as many full text lines as fit, "more …", actions). Tapping the card or "details" opens the whole project in a dialog. With reduced motion and in landscape the cards do not stack. While scrolling only the card's depth changes (`--past`, not inherited); with `data-sc-media` an element gets its scroll progress only in the layouts that use it, otherwise the browser recalculates all content on every frame. Fully covered cards (`data-covered`) are only painted at their top edge.

On phones, in browsers with `animation-timeline: view()`, the skills section (marquee, layers, chips, cards) follows the finger directly and runs on the compositor (`data-sc-native`). On desktop and in other browsers, `scroll-scenes.ts` writes the smoothed progress. `data-sc-var` picks a non-inherited property for it (`--here`, `--gone`) so that only the moving parts are recalculated.

The stage "From the plant to code" uses brightened versions of the factory hall photos (`stage-plant.jpg` warm, `stage-code.jpg` cool with neon green). On phones the glow lines of the worlds (`neon-*.webp`) also sit above the darkening so their green shines; desktops do not load these files. Accent font and lines (timeline, layers, bars) get the same light there: a brighter yellow-green (`--d-accent` in `tokens.css`) and a glow (`--neon-*` in `worlds.css`).

Clicking the portrait in the header flies the photo to the center of the screen (`src/components/Portrait.tsx`, native `<dialog>`); click, Esc or × sends it back. With reduced motion it appears without the flight.

### Image sources

| Image                                 | Source                                                                                                                                                                                                                                                                                                     |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/assets/projects/touren.webp`     | the applicant's own public repository (`Taris87/dispo-assistent`, `docs/images/planung-fahrzeug.webp`), unchanged; the card shows a crop, the details the whole image; test data only (test vehicles `XX-TS 001–003`). Map data © OpenStreetMap contributors (ODbL), the notice is on the image (`credit`) |
| `src/assets/projects/live-ticker.png` | the applicant's own public demo (`taris87.github.io/n8n-live-ticker-dataflow`), scenario "Successful entry"                                                                                                                                                                                                |
| `src/assets/projects/agenten.webp`    | illustration made for this application, cropped and brightened                                                                                                                                                                                                                                             |
| `src/assets/projects/bewerbung.png`   | capture of this application (first world, production build)                                                                                                                                                                                                                                                |
| other files in `src/assets/projects/` | screenshots of my own projects                                                                                                                                                                                                                                                                             |

## Development

Requirement: Node.js 20.9 or newer.

```bash
npm ci
npm run dev
```

| Command                | Purpose                                                  |
| ---------------------- | -------------------------------------------------------- |
| `npm run typecheck`    | TypeScript check                                         |
| `npm run lint`         | ESLint                                                   |
| `npm run format:check` | Prettier                                                 |
| `npm test`             | Unit tests (Vitest)                                      |
| `npm run build`        | Production build                                         |
| `npm run test:e2e`     | Playwright against the build (run `npm run build` first) |

## Scroll animations

`src/motion/scroll-scenes.ts` writes the scroll progress (0–1, smoothed) of every element with `data-sc` into the CSS variable `--p`; the motion itself is defined in `src/styles/scroll.css` and only applies under `html.sc-on`.

| `data-sc` | Progress                                                 | Used for                                                                 |
| --------- | -------------------------------------------------------- | ------------------------------------------------------------------------ |
| `view`    | element moves from the bottom to the top of the viewport | case studies, career, certificate and skill cards, layers, contact       |
| `exit`    | element is pushed out at the top of the viewport         | hero                                                                     |
| `pin`     | path through a tall track with `position: sticky`        | statement, career stage, gates of worlds 2–5, horizontal project gallery |
| `page`    | the whole page                                           | reading progress (header, back-to-top ring)                              |

With `data-sc-steps` an element also gets `data-sc-step` (for example the three stations of the career stage). With reduced motion or without JavaScript everything stays in the resting end state. The scene images are in `src/assets/scenes/`.

The height of the pinned tracks is fixed in the first layout (media query) so that anchors like `/de#nachweise` or `/de#kenntnisse` land without offset. Without JavaScript it is removed for the statement, career stage and gates through a `<noscript>` stylesheet; the gallery only applies under `(scripting: enabled)`. The gallery track is one viewport plus 58 vh per shown card tall and follows the filter.

| Motion                  | Where                                 | What happens                                                                                                                                                                                                                                                                |
| ----------------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Portal ride (gates 2–5) | `src/motion/portals.ts`, `worlds.css` | the old world darkens and moves closer, the next one opens brightly in a window in the middle (light frame, floor faster) until it fills the screen                                                                                                                         |
| Horizontal gallery      | `src/motion/gallery.ts`, `scroll.css` | cards move sideways; keyboard focus moves the case to the middle; images of all cards load as the gallery approaches                                                                                                                                                        |
| Assembly                | `scroll.css` ("Assembly")             | certificate and skill cards arrive from scattered positions, the three layers come together in height and depth; their chips gather on a long, soft path to the center of the screen; on desktop without overlapping, on phones they fly in per card from both screen edges |
| Agent graphic           | `motion.css`                          | builds up when its case is reached (reveal or the card moving in), not on load                                                                                                                                                                                              |

Phone: portals with a shorter track (150 vh), without image motion and without glow; brighter world photos (`--world-dim` 0.38 to 0.54 instead of 0.82) with a soft shadow behind free-standing text. Monitor (1000 × 549): shorter track (170 vh), calmer ride, no gallery.

## Five worlds

The application leads through five worlds. `SECTIONS` and `WORLD_SECTIONS` in `src/lib/sections.ts` define order, numbers and mapping; the click areas in the monitor follow the same order.

| World             | Sections                                         | Photo                                 |
| ----------------- | ------------------------------------------------ | ------------------------------------- |
| 1 Learn           | hero (`#start`), statement, `#weg`, `#nachweise` | `src/assets/scenes/hero-backdrop.jpg` |
| 2 Apply           | `#praxis` with the reference quotes              | `src/assets/scenes/welt-anwenden.jpg` |
| 3 Build           | `#projekte`, `#kenntnisse`                       | `src/assets/scenes/welt-bauen.jpg`    |
| 4 Apply for a job | `#profil` with key facts and CV                  | `src/assets/scenes/welt-bewerben.jpg` |
| 5 Job             | `#kontakt`                                       | `src/assets/scenes/welt-job.jpg`      |

| Building block              | Where                                     | Task                                                                                                     |
| --------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `main > [data-world="1…5"]` | `src/components/Application.tsx`          | container per world                                                                                      |
| `<html data-world>`         | `src/motion/worlds.ts`                    | current world (center of the viewport); `data-world-near` lists worlds within reach                      |
| World stage                 | `WorldStage.tsx`, `src/styles/worlds.css` | fixed layer behind the content: photo, masked copy (floor), haze, light frame; `--world-dim` dims it     |
| Gate (worlds 2–5)           | `WorldGate.tsx`                           | pinned track (210 vh) with "World n of 5 · Name", large name, introduction (`data-world-gate`)           |
| Portal ride                 | `src/motion/portals.ts`                   | writes `data-portal`, `--a` (approach) and `--q` (track) on the stage, marks the worlds `from`/`to`      |
| Indicator, world bar        | `WorldIndicator.tsx`, `WorldBar.tsx`      | "World n of 5" or, during the ride, "World 2 → 3 · Apply → Build" (visual only), bar with `aria-current` |

The skills also show the stack in three layers (`data-layer="ui|logic|data"`: interface, logic, data). The workflow card in the hero shows the path Learn → Job; the current step has `data-state="current"`, the open one `data-state="open"`, and the signal ends at the current step.

Only the photo of the first world loads with priority; the others are only rendered and loaded once their container comes within one viewport. `--world-dim` (0.82, world 3: 0.84) keeps dimmed text over the brightest parts of each photo at 4.5:1 or more. During a portal ride the window shows the next world with lighter haze (`--haze-open` 0.38, back to the resting dim once the window fills the screen); a soft shadow behind the gate text (`.world-gate-copy`) keeps label, name and introduction readable (measured over the whole ride of gates 2–5: ≥ 5.4:1 at 375, ≥ 8.8:1 at 1440, ≥ 8.9:1 in the monitor). Without JavaScript the first world rests behind the page.

## Desk scene

The desktop start view (`src/components/MonitorScene.tsx`, `src/styles/scene.css`) consists of three layers of the same photo. All three share the photo's coordinate system (1672 × 941), so the monitor projection in `src/lib/monitor.ts` applies unchanged.

| Layer      | File (`public/scene/`)            | Content                                                             |
| ---------- | --------------------------------- | ------------------------------------------------------------------- |
| Background | `desk-plate.{avif,webp,jpg}`      | room, desk and monitor without the objects at the front left        |
| Foreground | `desk-foreground.{avif,webp,png}` | lamp, diffuser, glass and cup, cut out with transparency            |
| Night      | `desk-night.{avif,webp,jpg}`      | the same scene with the lights off (until someone switches them on) |

| Effect       | What happens                                                                                                                                                                                                                                                                                                |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Framing      | the photo fills the window edge to edge (`coverScene` in `src/lib/scene-frame.ts`); the monitor with header and click areas always stays in view, projection and click areas share scale and origin                                                                                                         |
| Light switch | the room is dark until someone clicks (the whole scene is the switch), presses Enter or scrolls; then the lamp turns on immediately (no flicker), the monitor starts, shows its loading screen until the application has loaded in the frame and fades it in; once per page load                            |
| Depth        | background and foreground follow the mouse pointer by different amounts (`src/motion/scene-parallax.ts`)                                                                                                                                                                                                    |
| Scroll entry | in the dark the first gesture only switches on the light, the next one enters; mouse wheel down (also over the monitor), arrow down, page down, space or swipe up move into the monitor once (`src/motion/scene-entry.ts`, `enterApplication`); not with modifier keys and not when a control needs the key |
| Camera ride  | in on scroll entry, out via "Monitor start page"; the rest of the wheel gesture is swallowed until the ride ends so that the application starts at the top                                                                                                                                                  |

Around the photo there is only "SC.", the language text link, a hint (first "Click and switch on the light", then "Scroll and enter") and a button: "Go to the application" switches without the camera ride (space on the button activates the button). Browser back/forward and reduced motion also switch without the camera ride; with reduced motion the scene is lit right away and the depth effect is off. The uncompressed source images of the layers live in `assets-src/scene/`; they are neither shipped nor versioned (`.gitignore`). `public/scene/desktop-workspace.*` is the former single photo and is no longer used.

## Environment variables

| Variable                    | Purpose                                             |
| --------------------------- | --------------------------------------------------- |
| `NEXT_PUBLIC_DOCS_BASE_URL` | Base URL of the PDF certificates (e.g. Vercel Blob) |
| `NEXT_PUBLIC_CV_FILE`       | File name of the CV in the same storage             |
| `NEXT_PUBLIC_SITE_URL`      | Public address for canonical URLs and `sitemap.xml` |

The PDF certificates and the CV are not part of the repository (`nachweise/*.pdf` is excluded). Without `NEXT_PUBLIC_CV_FILE` the CV button in the profile and the tile in the contact section stay disabled. Open points before going live are listed in `PLACEHOLDERS.md`.

## Privacy

No cookies, no tracking, no external fonts or third-party scripts. The application is always dark; legal notice and privacy policy follow the system setting, and a manual choice there lasts until reload and is not saved.
