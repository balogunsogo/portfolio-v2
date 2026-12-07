# Follow-up prompt 03: posters, trailers and where to watch (Film & TV)

Run this only after the base build from `../PROMPT.md` is merged.

**Project:** Portfolio V2.1, the 2026 experience at `src/2026/`. Plain HTML, SCSS and strict TS, with no framework. This applies to chapter 03 · Film & TV: the "Now showing" marquee with the film-strip edges, the poster shelf with its filters and "Pick one for me", and the modal (poster on the left; synopsis and where to watch on the right; prev/next).

**Decision: stream, don't download.** Trailers are studio-owned. Embedding official YouTube trailers is licensed and costs nothing to host, while re-hosting them is neither.

**Required:**

1. **Data script:** `node scripts/fetch-2026-media.mjs screen` (run by hand), using the TMDB API. The key comes from the env var `TMDB_API_KEY`, is never committed and never reaches the browser.
   - Resolve every title in the chapter's data (39 titles) with `/search/movie` or `/search/tv`, and save the ids to `src/2026/data/screen.ids.json` so they can be fixed by hand.
   - Pin the ambiguous titles by year or type: *Dune* vs *Dune: Part Two*, *Obsession*, *Swapped*, *GOAT*, *Troll 2*, *War Machine*, *Crime 101*, *His & Hers*.
   - For each title, fetch:
     - the poster (`w500`);
     - the backdrop (`w1280`);
     - the overview, for the modal synopsis (keep the canvas's own one-line description if he wrote one);
     - the official YouTube trailer (`type Trailer`, `official true`, falling back to Teaser, otherwise `null`);
     - watch providers for region `NG`, falling back to `US`.
   - Write `src/2026/data/media.screen.json` and commit it. Images load from TMDB's CDN and aren't re-hosted.
2. **Marquee:** the backdrop, the title and a play `<button>`. A click loads `youtube-nocookie` with `autoplay=1&playsinline=1`, with no iframe before that. Changing the selection unloads it. During the roll animation, cycle backdrops only.
3. **Modal:** use the real poster on the left. "Where to watch" lists the official providers, linking to TMDB's JustWatch-backed page. Keep prev/next, focus trap, Escape and focus return exactly as built.
4. **Attribution:** add "Film data from TMDB" in the caption. TMDB requires it.
5. **Accessibility and motion:** the play button reads "Play the {title} trailer", and the iframe `title` is "{title} trailer". With reduced motion, stop the film-strip marquee and the roll's fast cycling.
6. **No layout shift:** reserve 16:9 for the marquee and 2:3 for the posters, lazy-load the posters, and preload only the selected backdrop.

**Verify:** typecheck, build, and checks at 1440 and 390 in Chrome, Safari (desktop and iOS) and Firefox, including a run with no key (which falls back to the current text-only state). Report the files changed, any titles with `null` trailers, and your decisions.
