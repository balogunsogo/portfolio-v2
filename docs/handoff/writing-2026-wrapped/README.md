# Writing: What If My Entire Year Had a Wrapped?

**Status:** built 8 December 2026 on `writing/2026-wrapped`, from the design the author approved on the canvas. Published date: 8 December 2026 (the author's call, made when he asked for it to be built). Not merged or deployed by this change.

**What this adds:**
- the sixth essay, **What If My Entire Year Had a Wrapped?**, at `/writing/what-if-my-entire-year-had-a-wrapped`, about building [2026, in retrospect](https://2026.balogunoluwasogo.com/);
- **Media 01:** a silent recording of the Wrapped's opening and chapter list;
- **Figure:** one run, two distances (Strava's 14.31 km and the watch's 11.80 km), with the watch's route;
- **Interactive 01:** the opening on the Claude Design canvas and as it shipped;
- **Interactive 02:** the Wrapped's music player, working, at article width;
- **Interactive 03:** October and November from the Wrapped's recap calendar;
- a footer change on the first essay, so the six essays form a loop (newest to oldest: Wrapped → Metrics → Explaining What I Do → DOJANG → JobTrackr → Space Between → Wrapped).

**The design:** on the design canvas "iudoh.me Layout Variations", page **Writing**, column "What If My Entire Year Had a Wrapped? · the essay" (`WxOpen`, `WxYear`, `WxDesign`, `WxMusic`, `WxCode`, `WxEnd`, desktop and mobile) and "Wrapped essay · every state" (`WxStates`). Renders of those boards are in `reference/board-*.webp`; `reference/built-*.webp` are the built page at 1440 and 390 with reduced motion. On the canvas the music player uses the chapter's placeholder art and has no sound; the page uses the real artwork and Apple's previews, as the Wrapped does.

## Copy

- The essay text is the author's approved manuscript, unchanged, with typographic apostrophes. The subtitle is his: “Bringing the fragments of my year together, and having some fun building the experience.”
- His one italic phrase (“yeah, quite a lot happened that year.”) is an `<em>` set upright in the medium weight, as the site sets emphasis (no italics). The site's medium uses the Regular outlines, so it reads as plain text.
- Figure copy (labels, captions, controls) was written with him and approved on the canvas. Two changes for the build: Media 01's caption now says when and from what it was recorded (the Writing rule for recordings), and the music player's caption and controls replace the recording's.
- Reading time: 6 minutes (1,267 words of body copy at about 200 a minute, the registry's rule). The canvas showed 5.

## Media and data, and where each came from

- **Media 01** (`assets/video/writing/wrapped-opening.mp4`, 1440 × 900, 30 fps, H.264, no audio, 18.6 s; poster `wrapped-opening-poster.webp`, its frame at 10.1 s, Fitness & sports): recorded on 8 December 2026 from a production build of `main` at `93bc0e9` (the merge of `feat/2026-music-previews`), in headless Chromium at 1440 × 900 with motion on: about three seconds on the opening, then each chapter heading brought to the middle of the page in turn, ending on Recap. Neither the author's computer nor the cloud session could reach the live site, so the author approved recording the build; the caption says so.
- **Interactive 01** pictures: `wrapped-canvas-opening(.webp|-phone.webp)` is the 2026 canvas's Opening board ("2026, in retrospect", `Opening.dc.html`; its mobile board imports the same component at 390) rendered in Neue Montreal at 1440 × 900 and at 390 × 844 (2x, top 620 px). On the canvas the zero is a small record whose vinyl gradient doesn't paint in Chromium, so only its orange label shows; the canvas's own handoff screenshot shows the same. `wrapped-shipped-opening(...)` is the same build as Media 01 at the same sizes, with reduced motion, so the zero holds its first picture. The first draft and the colourful experiment aren't included: they weren't retrieved from the canvas history, and nothing stands in for them.
- **Two distances:** from `content.ts` and CLAUDE.md's run card: Strava 14.31 km at 4:34 per km (not used), the watch 11.80 km at 6:23 per km. The route is `src/ts/2026/run-route.ts` (the watch's recording of 6 December), drawn from sample `trim / step` to `last − trim / step`, so the first and last 200 m stay off the line, as on the Wrapped. No coordinates ship.
- **Interactive 02:** the five Spotify top songs from `content.ts` (`music.data.spotify.songs`), their colours from `music.colors`, and their artwork, preview URLs and the grid's covers from `src/2026/data/media.music.json`, written into the markup (`data-*` on each song, a `<script type="application/json" data-wx-covers>` for the 27 Asake and 47 Liked Songs covers). Images are the Wrapped's own files under `/assets/2026/music/`; previews stream from Apple at play time, never re-hosted.
- **Interactive 03:** the recap's October and November moments from `content.ts`, verbatim, in the recap's order (a whole-month moment first in its month). Chapter links (`#work`, `#built`, `#writing`) point at the Wrapped on its subdomain.
- **22 November:** the calendar says “Running PR: 5.03 km in 33:16”, and the run card compares the 6 December 5K with 22 November's 33:14. Both are Strava's and both are right: the author's Strava activity for that run (recorded with the Strava app) shows 5.03 km in 33:16 moving time (33:32 elapsed), and its 5K best effort, the PR, is 33:14. The watch's own recording of that run isn't available; Strava's GPX export (1-second points, 33:32 elapsed) agrees with the activity. Nothing changed.
- **Share image:** `wrapped-og.jpg`, 1200 × 630, the other essays' layout (name and Writing at the top, the title at 88px on two lines at the bottom), matched to `metrics-og.jpg`.

## Behaviour

Every figure works with mouse, touch and keyboard, starts nothing on its own, and reads without JS.

- **Media 01** uses the shared writing playback (`data-annotated-media`, `media-switch.ts`): `muted playsinline preload="none" poster`, Play / Pause / Replay, no MP4 request before a press. Without JS the video keeps native controls. Its frame is the page colour, not black, because the recording is of the light page.
- **Interactive 01** (`compare.ts`): without JS both pictures and both captions show, one under the other. The script adds “On the canvas” and “As it shipped” (`aria-pressed`), lays the two pictures in one frame and cross-fades them in 0.35 s (at once with reduced motion); the inactive one is `inert` and `aria-hidden`. The caption follows the picture and is a polite live region from the first press. Each picture switches to a phone capture below 1024px (`<picture>`).
- **Interactive 02** (`music.ts`, ported from `src/ts/2026/music.ts`):
  - the record, its label art, the song list, the two listen links (platform search, new tab), the hint and the status line; the panel's background is the current art, blurred, cross-fading between two layers;
  - one shared `Audio`, created on the first press of Play (inside the click, for iOS); volume fades in over 300 ms and out over 400 ms; the disc and label spin only between the audio's own `playing` and `pause` / `ended` events, and the ring follows `timeupdate`; the status reads Playing, Paused or Preview unavailable;
  - a new pick, a hidden tab, the player leaving the viewport or `pagehide` stops playback; picking turns the record so its mark points at the song (72° per song), and dragging the record scrubs through the songs;
  - the 100-cover grid: Asake's 12 lit, the other 88 greyed; hovering (or tapping) a cover swaps it for the next one and cross-fades the panel to its 600px version; covers paint once the grid is within a screen of view (`data-near`), and a `<noscript>` style paints them without JS;
  - without JS the songs are disabled and Play is hidden; reduced motion keeps the audio and removes the spin, the flip and the fades, as on the Wrapped;
  - desktop: covers (columns 1–3), record (4–8), song and list (9–12); phones: record, then song and list, then covers; songs are 48 px rows.
- **Interactive 03** (`calendar.ts`, ported from `src/ts/2026/closing.ts`): days and month rings are buttons labelled with the full date and what happened; previous / next step through all eleven moments and wrap. Desktop: the two months beside the details. Below 1024px the months stack and the details move under the month of the picked date (focus stays on the button pressed). Without JS the buttons are disabled and 22 November shows.
- **No requests** except the essay's own files, the Wrapped's music artwork, Apple's preview audio after Play, and the site-wide Google tag. Nothing is stored.

## Files

- `src/writing/what-if-my-entire-year-had-a-wrapped.html` (intro with the meta rail, five `data-toc` sections, the case footer with Next → Metrics)
- `src/ts/posts.ts` (registry entry), `src/writing/space-between-design-and-engineering.html` (its Next link)
- `src/ts/posts/wrapped/` (`main.ts`, `compare.ts`, `music.ts`, `calendar.ts`), loaded only by this essay
- `src/scss/posts/_wrapped.scss` (everything under `.wx-essay`), added to `main.scss`; it reads `src/scss/2026/_tokens.scss` at compile time only, so the excerpts keep the Wrapped's values without loading `2026.css`
- `src/assets/video/writing/wrapped-opening.mp4`, `src/assets/images/writing/wrapped-*.webp`, `wrapped-og.jpg`

## Checks run

- `npm run typecheck`, `npm run build` (the 2026 prerender reports its chapters already current).
- 1440 × 900 and 390 × 844, reduced motion and not: no horizontal overflow; screenshots in `reference/built-*.webp`.
- Interactions with a stand-in audio file for Apple's preview: pick → play (spin and ring start on `playing`) → pause (status Paused, ring kept) → new pick (stopped, record turned); cover hover and tap; calendar picks, month ring, previous / next and wrap, desktop panel and phone placement; comparison switch, caption and live region; keyboard order through the player (Play, the two links, then the songs).
- No MP4 or preview request before a press; video Range responses (206).
- Without JS: both comparison pictures and captions, native video controls, the grid painted, disabled songs and calendar, 22 November shown.
- `main.css` is the previous output plus the `.wx-essay` rules and two keyframes: nothing else on the site changes.
- The Writing index lists the essay first (8 December 2026 · 6 min read), and the sitemap includes it.
