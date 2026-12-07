# Follow-up prompt 01: music artwork and 30-second previews

Run this only after the base build from `../PROMPT.md` is merged.

**Project:** Portfolio V2.1 (`portfolio-v2`), the 2026 experience at `src/2026/`. Plain HTML, SCSS and strict TypeScript, with no framework or runtime dependencies (CLAUDE.md "Stack"). This applies to chapter 01 · Music: the record player, the Spotify / YouTube Music toggle, the Artists / Songs / Albums tabs, the Asake grid and the album sleeves.

**Current:** the art is gradient placeholders and nothing plays. The listen links match the platform shown: Spotify for Spotify lists, YouTube Music for YouTube Music lists. There is no Apple Music button anywhere, and that stays true.

**Required:**

1. **Data script:** `scripts/fetch-2026-media.mjs` (Node built-ins and global `fetch` only). Run it by hand with `node scripts/fetch-2026-media.mjs music`. It isn't part of `npm run build`.
   - Read `docs/handoff/2026-wrapped/reference/data/music-previews.json` (Apple track IDs and preview URLs). `null` means unknown: hide that row's play control and never guess.
   - For artwork, call the iTunes Lookup API (`https://itunes.apple.com/lookup?id=<id>`) and store `artworkUrl100` rewritten to `600x600bb`.
   - Write `src/2026/data/media.music.json` and commit it. Never re-host audio or artwork: the page loads both from Apple's URLs.
2. **Player:**
   - Clicking the record (a real `<button aria-pressed>` over the disc) plays the selected row's preview through one shared `HTMLAudioElement`. Clicking again pauses, and changing rows stops the current preview.
   - Fade volume in over 300 ms and out over 400 ms.
   - Spin the disc only on real `playing`/`pause`/`ended` events, and drive a thin progress ring from `timeupdate`.
   - Show the artwork as the record label.
3. **Art everywhere the canvas has gradients:**
   - the Now Playing blurred background;
   - the Asake 4,350-minute grid, where each cell is different Asake art and hovering swaps it;
   - the album sleeves, where the record pulled from a sleeve carries the same art.
4. **Attribution:** show a small "Previews and artwork from Apple Music" line in the figure caption.
5. **Behaviour rules:**
   - No autoplay.
   - Stop on `visibilitychange` (hidden) and when the chapter leaves the viewport.
   - On iOS, call `play()` inside the gesture handler.
   - If `play()` rejects or the preview fails, show "Preview unavailable".
6. **Accessibility:**
   - Label the button "Play preview of {title} by {artist}", with live-region text "Playing" / "Paused".
   - With `prefers-reduced-motion`, the audio stays but the spin, needle and sleeve pull are removed.
7. **Don't:**
   - build on Spotify's `preview_url` (it's gone for new apps);
   - add libraries;
   - change other chapters.

**Verify:** `npm run typecheck`, `npm run build`, and checks at 1440×900 and 390×844 in Chrome, Safari (desktop and iOS) and Firefox. Report the files changed, any rows left without previews, and your decisions.
