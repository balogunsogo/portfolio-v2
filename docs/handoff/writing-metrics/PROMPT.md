Add the fifth essay to this repo: "Metrics, Not Just for Metrics’ Sake", at `/writing/metrics-not-just-for-metrics-sake`.

The essay has four figures built from JobTrackr's founder-only Insights module, with the numbers it showed on 30 November 2026:
- **Media 01:** the top of the Insights Overview, with a toggle that outlines the cards the 30-day range affects;
- **Interactive 01:** the real Activation card (68 / 16 / 23.5%), with a short guided reading and a labelled what-if;
- **Interactive 02:** Job URL extraction from 74 attempts to 53 saves, one measure at a time;
- **Media 02:** the Discover section, with tabbed notes on "Not tracked", zero searches and "100% of one".

The essays' footers then form a loop. The repo is Portfolio V2.1: plain HTML, SCSS and TypeScript, no framework. The Writing system and four essays are already merged. Build on them.

Read these first:
1. `docs/handoff/writing-metrics/README.md`, the spec: §1 files; §2 the registry entry and index; §3 the page, its sections, metadata, CTA and the footer loop; §4 the data and its scopes; §5 every figure, its data hooks, states, focus and no-JS fallback; §6 design rules; §7 provenance; §8 assets; §9 CLAUDE.md; §10 acceptance checks.
2. `docs/handoff/writing-metrics/reference/`, the visual targets:
   - `article-desktop.html` / `article-mobile.html`: static renders of the whole essay. **`article-desktop.html` is the source of truth for every word on the page.**
   - `article-*-N.webp`: screenshots at 1440 and 390. `states/`: every figure state at both sizes.
   - `figures.reference.html`: the figures' exact markup, with the final `mx-*` class names. `metrics.reference.css`: their exact values. `figures.reference.js`: their states, rules and every dynamic string (runs in Node).
   - The canvas isn't available to you. These files are the design. The references win on appearance; the README wins on behaviour.
3. CLAUDE.md (especially "Writing"), then the code this builds on:
   - `src/writing/making-a-fighting-game-feel-right-in-the-browser.html`: the shell to copy (meta in the header, CTA link);
   - `src/scss/_writing.scss`, `src/scss/posts/_dojang.scss` (`.dj-essay`, `.dj-cta`), `src/scss/posts/_job-url-extraction.scss` (`$jt-colors`, the existing JobTrackr replica);
   - `src/ts/writing/annotated-media.ts` (the tab keyboard model to follow), `src/ts/posts.ts`, `src/scss/_fonts.scss`, `src/scss/_tokens.scss` (`$font-jobtrackr`, `$font-jobtrackr-mono`).

How it works now:
- Four essays. The loop runs Explaining What I Do → DOJANG → JobTrackr → Space Between → Explaining What I Do.
- Geist and Geist Mono already ship for the JobTrackr drawer replica, without preloads.

What's required:
1. **Registry and index (§2):** the `posts.ts` entry and the index's Blog JSON-LD.
2. **The essay page (§3):** header with the meta under the subtitle, the six sections in order with each figure where §3 puts it, the "Explore JobTrackr" CTA row, and the Next footer pointing to "The Challenge of Explaining What I Do".
3. **The first essay's footer (§3):** it now points to this essay. That's the only change on that page.
4. **The figures (§5):** `definitions.ts`, `overview.ts`, `activation.ts`, `ladder.ts`, `discover.ts` and `main.ts` under `src/ts/posts/metrics/`, on the static markup from `figures.reference.html`, plus the data hooks §5 lists.
5. **Styles:** `src/scss/posts/_metrics.scss`, ported from `metrics.reference.css` under `.mx-essay` (mobile first, `@include desktop`), and `@use 'posts/metrics';` in `main.scss`. Add the 1024–1279 rule for Interactive 01 from §5.2.
6. **CLAUDE.md (§9).**

How to do it:
- **Branch first.** Run `git status`.
  - Already in the working tree, untracked: `docs/handoff/writing-metrics/` and `src/assets/images/writing/metrics-og.jpg`. Leave them as they are.
  - If `git status` shows anything else uncommitted, stop and ask me.
  - Then run `git switch -c writing/metrics` and do all the work there.
- **A suggested order:**
  1. registry, page shell and prose (check against the article references before any figure);
  2. footers and the CTA;
  3. the Insights replica primitives (cards, tooltip, chart card) and `definitions.ts`;
  4. Media 01;
  5. Interactive 01;
  6. Interactive 02;
  7. Media 02;
  8. metadata;
  9. CLAUDE.md.
- **Check each piece** against its reference and states at 1440 and 390 before moving on.
- **Line endings:** keep each file's own. `src/scss/_tokens.scss` and `src/ts/main.ts` are CRLF (you shouldn't need to touch them). Use LF for new files.
- **Paths:** the project folder name contains a space. Quote paths in commands.

Rules:
- **Scope:** only the new and changed files in README §1. Don't touch `posts.mjs`, `shared.mjs`, `main.ts`, `media-switch.ts`, `annotated-media.ts`, `_writing.scss`, `_case.scss`, `_layout.scss`, `_index.scss`, `_fonts.scss`, `_tokens.scss`, the other `posts/*` files, the case studies, home, About, the index layout, or the first essay beyond its footer.
- **Nothing new beyond what the README lists:** no dependencies, no fonts, no images apart from the OG image, no client rendering of the post list, no feed or sitemap. Keep the existing architecture, names and data hooks. Don't refactor unrelated code.
- **TS:** select elements with `data-mx-*` attributes only, never styling classes. Strict TypeScript; `.js` import extensions. Update the static markup with `textContent`, `hidden`, `aria-*` and `classList`; never build figure markup from HTML strings.
- **Class names:** use the `mx-*` names from `figures.reference.html` and `metrics.reference.css`. Everything for this essay stays under `.mx-essay`. Don't reuse the JobTrackr drawer's global classes (`.jt`, `.jc`, `.jrow`…); `$jt-colors` lives in `_job-url-extraction.scss`, so copy the values you need into `_metrics.scss` rather than editing that partial.
- **Copy:** the essay text, figure labels, captions, step copy, notes and definitions come exactly from `article-desktop.html` and `figures.reference.js`, with typographic apostrophes. Don't edit, add, reorder or "improve" any of it.
  - "1 accounts saved these jobs." is JobTrackr's own footnote text. Keep it exactly.
- **Data:** the numbers in README §4 only, as a dated snapshot. Don't call them current or live, don't add metrics, and don't fetch anything from JobTrackr. The what-if (17 of 68, 25.0%) is the only invented value and must stay labelled while it shows.
- **The figures send nothing:** no `fetch` or XHR, no storage, no analytics events, no timers.
- **Design rules (outside `.mx-jt`):** no rules or borders, no numbering, no italics, no shadows, no rounded corners; keep the heading edges; never size anything with `100vw`; tap targets 44px or more below 1024; focus-visible outlines stay on.
- **Inside the replica (`.mx-jt`)**, JobTrackr's styling applies (§5, §6): Geist, its colours, borders, radii, the tooltip shadow and the 2px ink annotation rings. This is the existing JobTrackr replica exception, extended. Don't let it leak outside.

Edge cases:
- **Tooltips:** click opens (it doesn't toggle); Escape closes and keeps focus on the button; one open at a time per figure; below 1024 the tooltip sits at the bottom of the replica panel, and info buttons have 44px tap areas.
- **Media 01:** the range control and Refresh are pictures (`aria-hidden`, never focusable). The toggle rings three elements without moving layout and closes any open definition.
- **Interactive 01:** Reset is disabled at the start. Picking another reading after the check only changes the reply. Check removes its button and moves focus to the first branch. The what-if swaps the bar label to its not-real-data line and reverts every value when turned off. Reset returns to real numbers and focuses the first reading.
- **Interactive 02:** one measure selected; switching never changes the figure's height more than the reference states do. "Time saved" uses the hatched track.
- **Media 02:** tabs follow `annotated-media.ts`'s keyboard model (roving tabindex, arrows, Home/End). The panel keeps its min-height. Rings follow the selected note. The KPI grid is JobTrackr's `repeat(auto-fit, minmax(168px, 1fr))`, so at 1024 it may wrap to three columns.
- **Widths:** check 1024, 1280 and 1920 as well as 1440 and 390. No horizontal overflow from 320 to 2560 with classic scrollbars.
- **Without JS:** each figure's fallback in §5 (cards and captions readable; Interactive 01 shows the card, the lead and both lists; Interactive 02 stacks all five details; Media 02 stacks its three notes).
- **If the spec and the current code disagree,** tell me before choosing.

Before handing back:
1. Run `npm run typecheck` and `npm run build`.
2. Run every acceptance check in README §10: the pixel comparisons for the essay and every figure state, mouse/touch/keyboard passes with zero network requests, the no-JS pass, the width checks and overflow sweep, the index, footers and metadata, and the home, case-study and essay regressions (including the JobTrackr essay's drawer, which shares the Geist faces).
3. Update CLAUDE.md as README §9 says.
4. Summarise the files you added and changed, the checks you ran with their results, and any difference from the README or references, and why.
5. Don't commit, push, merge or deploy. I'll review on `writing/metrics` and commit myself.
