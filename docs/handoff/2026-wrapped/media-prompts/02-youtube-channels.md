# Follow-up prompt 02: top videos in the Watching channel switcher

Run this only after the base build from `../PROMPT.md` is merged.

**Project:** Portfolio V2.1, the 2026 experience at `src/2026/`. Plain HTML, SCSS and strict TS, with no framework. This applies to chapter 02 · Watching: the blue "TV" panel with up/down buttons and five channel names.

**Current:** a 16:9 placeholder, the channel name, the "Top 0.2% of viewers" badge (Marques Brownlee only) and an "Open the channel on YouTube ↗" link. There are no "CH 0x" numbers and no helper text, and that stays true.

**Required:**

1. **Data script:** `node scripts/fetch-2026-media.mjs youtube` (run by hand), using YouTube Data API v3. The key comes from the env var `YOUTUBE_API_KEY`, is never committed and never reaches the browser.
   - Resolve the channels with `channels.list?part=id,snippet&forHandle=<handle>`: `@mkbhd`, `@CorridorCrew`, `@Mrwhosetheboss`.
   - The handles for **Cruise** and **Orion Taraban** aren't confirmed. Leave them as `TODO` in `src/2026/data/watching.handles.json` and ask; don't guess from search.
   - For each channel, take the three most-viewed videos (`search.list … order=viewCount&maxResults=3`, then `videos.list` for title, duration and thumbnails).
   - Write `src/2026/data/media.youtube.json` and commit it.
2. **Lite embed:**
   - The slot shows the thumbnail (`maxresdefault`, falling back to `hqdefault`), the title and a play `<button>`.
   - On click, load `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&modestbranding=1&playsinline=1`. Load no iframe before the click.
   - A row of three thumbnail buttons (`aria-pressed`) switches the video.
   - Changing channel unloads the iframe and keeps the static flash.
   - Label the videos "Most-viewed on the channel". YouTube doesn't say which videos he watched most, so never imply that.
3. **Mobile:** the slot goes full width and the thumbnail row scrolls sideways. Tap targets are 44px or more.
4. **Failure:** with no data, show the name, badge and link with no slot. Never show a broken embed.
5. **Reduced motion:** remove the static flash.

**Verify:** typecheck, build, and checks at 1440 and 390 in Chrome, Safari and Firefox, including a run with no key. Report the files changed and your decisions.
