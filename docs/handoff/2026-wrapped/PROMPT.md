# Codex activation prompt: 2026, in retrospect (base build)

Build the "2026, in retrospect" experience in this repo (portfolio-v2), to be served at 2026.balogunoluwasogo.com.

**Read first, in this order:**
1. `CLAUDE.md`: the stack, conventions and the "Before handing work back" checklist. The stack is fixed: plain HTML, SCSS and strict TypeScript; no framework, bundler or runtime dependencies; no Tailwind.
2. `docs/handoff/2026-wrapped/README.md`: the full spec (routes, hosting rewrite, the design-rule exceptions, behaviour per chapter, accessibility, and the "nothing locked" content rules).
3. `docs/handoff/2026-wrapped/reference/`:
   - `canvas/*.dc.html` is the source of truth for every word, data value and interaction (the README explains how to read the format);
   - `wrapped.reference.css` holds the exact styles;
   - `screens/*.webp` are 1440 and 390 renders of every chapter.

**Current behaviour:** the experience exists only as a design-canvas prototype. Nothing for it exists in the repo yet.

**Required:**
- A single page at `src/2026/index.html` with the top bar (Full story / TL;DR), the chapter rail and all ten chapters, matching the references at 1440×900 and 390×844 and behaving as the README describes.
- Styles in `src/scss/2026.scss` plus `src/scss/2026/` partials, with chapter palettes as tokens. Add one `sassArgs` entry for `dist/assets/css/2026.css`.
- TS in `src/ts/2026/`: `main.ts`, `config.ts`, `content.ts` (all copy, data and dates, typed) and one small controller per chapter. Use `data-*` hooks only, never styling classes.
- The host rewrite in `vercel.json` exactly as in README §2. Then `noindex`, keeping the page out of the sitemap/llms files and off the home page, and the canonical set to the subdomain.
- A short "2026 experience" section in CLAUDE.md recording the scoped design-rule exceptions and the rewrite.

**Edge cases:**
- **Mobile:** every chapter stacks. The Music sleeves, the Fitness gallery and the Recap months scroll sideways with snap. The Rabbit holes map becomes the tap-to-open list. Tap targets are 44px or more.
- **Touch versus hover:** anything revealed on hover must also work by tap and by keyboard focus (Opening index, sleeves, Rabbit holes, calendar).
- **Modals** (Film, Fitness): focus trap, Escape, scrim click and focus return. Body scroll is locked while open.
- **`prefers-reduced-motion`:** remove all motion listed in README §5. The content stays.
- **No JS:** all text content is still readable in the HTML. Interactions degrade to their first state.
- **Media placeholders:** keep the canvas placeholders for album art, video slots, trailers, posters and Fitness media. Real media comes later through `media-prompts/`, so don't fetch anything from third parties in this build.
- **Dates:** nothing is locked. Use `config.ts` (`status`, `asOf`, `recapDate`), and hardcode no snapshot or publish date anywhere else.

**Don't:**
- touch existing pages or their SCSS/TS beyond the one `sassArgs` line;
- add dependencies;
- refactor unrelated code;
- reintroduce list numbers, "CH 0x" labels or the removed research section;
- invent content: if the canvas doesn't have it, ask.

**Verify:**
1. `npm run typecheck` and `npm run build` pass.
2. `npm run dev`: check `/2026` at 1440×900 and 390×844, in Chrome, Safari and Firefox. Check every interaction, keyboard-only use and reduced motion.
3. Compare each chapter side by side with `reference/screens/` and fix any alignment drift, in particular flush-left text and the footer blocks.

**Report back:** the files changed, how you mapped the canvas classes to the site's conventions, any deviations from the references and why, and the remaining open items: DNS and Vercel domain, YouTube handles, Fitness media, share image, launch flags.

Commit on a new branch `feat/2026-experience` as the author: no co-author or AI attribution lines. Open a PR and don't merge it.
