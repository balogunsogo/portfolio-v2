# Writing: Metrics, Not Just for Metrics’ Sake

**Status:** 30 November 2026. Approved by the author for build. Don't publish or deploy until he has reviewed the branch.

**What this adds:**
- the fifth essay, **Metrics, Not Just for Metrics’ Sake**, at `/writing/metrics-not-just-for-metrics-sake`;
- four figures built from JobTrackr’s founder-only Insights module, with the numbers it showed on **30 November 2026**:
  - **Media 01:** the top of the Insights Overview (six KPI cards), with a toggle that outlines the cards the 30-day range affects;
  - **Interactive 01:** the real Activation card (68 registered, 16 activated, 23.5%), with a short guided reading and a labelled what-if;
  - **Interactive 02:** Job URL extraction from 74 attempts to 53 saves that kept extracted values, one measure at a time;
  - **Media 02:** the Discover section, with three notes on “Not tracked”, zero searches and “100% of one”;
- a footer change on the first essay, so the five essays form a loop.

**It builds on the Writing system that's already merged** (CLAUDE.md "Writing", `docs/handoff/writing-dojang/README.md`): the registry, the index, the essay shell, `_writing.scss`, the section navigation, and the JobTrackr replica's Geist faces. Reuse them. Nothing about the existing essays changes except the first essay's footer.

**The design:** on the design canvas "iudoh.me Layout Variations", page **Writing**, column "Metrics, Not Just for Metrics’ Sake · the essay": `MxOpen`, `MxRate`, `MxUse`, `MxDiscover`, `MxEnd` (desktop and mobile) and "Metrics essay · every state". The canvas isn't available to you; the files in `reference/` are the design.

**References (`reference/`):**
- `article-desktop.html` (1440) and `article-mobile.html` (390): static renders of the whole essay, every figure in its first state, the clock at 11:05, with the real fonts from `src/assets/fonts`. Open them straight from the repo.
  - **`article-desktop.html` is the source of truth for every word on the page**, including figure labels, captions and the static figure copy.
- `article-desktop-1…5.webp` (1440 wide, 8,791px in all) and `article-mobile-1…6.webp` (390 wide, 10,144px in all): screenshots of those pages at 1x, top to bottom, reduced motion.
- `states/*.webp`: every figure state, `-desktop` (1440 page) and `-mobile` (390 page):
  - Media 01: `m01-default`, `m01-range`, `m01-definition`;
  - Interactive 01: `i01-start`, `i01-reading`, `i01-checked`, `i01-branch`, `i01-what-if`;
  - Interactive 02: `i02-1` … `i02-5` (one per measure);
  - Media 02: `m02-not-tracked`, `m02-zero`, `m02-one`, `m02-definition`.
- `figures.reference.html`: the four figures' exact markup in their first state, with the **final class names** (`mx-*`).
- `metrics.reference.css`: the figures' exact values, below 1024 and from 1024, with the final class names.
- `figures.reference.js`: each figure's states, rules and every dynamic string. It runs in Node (`node figures.reference.js`).
- The page shell in the references still uses the canvas's class names (`.page`, `.sec`, `.row`, `.rail`, `.prose`, `.demo`, `.cap`, `.opt`, `.ctrl`…). Build the shell with the site's classes (`writing-*`, as on the DOJANG essay) and match the result. Mapping: `demo` → `writing-demo`; `cap` → `writing-caption`'s paragraph; `row` → `writing-row`; `opt` → `writing-control`; `opt--ink` → `writing-control--ink`; `opt.is-on` → `[aria-pressed='true']` / `[aria-selected='true']`; `ctrl` → `writing-controls`; `ctrl__label` → `writing-controls__label`; `group` → `writing-control-group`; `vh` → `visually-hidden`.
- Screenshots use Neue Montreal Regular for 400 and 500, as the site does.
- **The references win on appearance at 1440 and 390. This README wins on behaviour.**

**Copy:** final and approved.
- The essay text is the author's manuscript, unchanged apart from two approved fixes ("ten registered accounts" and "Opening job details?"). His italic subtitle and his one italic "are" are set upright (no italics on the site).
- The figure copy (labels, captions, steps, notes) was written with him and approved. Take it exactly from `article-desktop.html` and `figures.reference.js`.
- Typographic apostrophes (’) throughout. Don't edit, add, reorder or "improve" any of it.

**Data:** every number is from the author's Insights screenshots, "Data as of 30 Nov 2026", 30D selected (§4). They're a dated snapshot, never live data. Nothing on the page reads from JobTrackr.

---

## 1. Routes and files

| URL | Source file |
|---|---|
| `/writing/metrics-not-just-for-metrics-sake` | `src/writing/metrics-not-just-for-metrics-sake.html` |

**New files:**
- `src/writing/metrics-not-just-for-metrics-sake.html`: the essay page.
- `src/scss/posts/_metrics.scss`: everything only this essay needs, under `.mx-essay`: the four figures, the Insights replica and the CTA link. Port it from `reference/metrics.reference.css`.
- `src/ts/posts/metrics/`, loaded only by this page's own `<script type="module" src="/assets/js/posts/metrics/main.js">`:
  - `definitions.ts`: the KPI definition tooltips, shared by Media 01 and Media 02 (§5.5);
  - `overview.ts`: Media 01;
  - `activation.ts`: Interactive 01;
  - `ladder.ts`: Interactive 02;
  - `discover.ts`: Media 02;
  - `main.ts`: initialises each module only when its `data-*` hook is on the page. Imports use the `.js` extension.
- `src/assets/images/writing/metrics-og.jpg`: already in the working tree (§8).

**Changed files:**
- `src/ts/posts.ts`: the new entry (§2).
- `src/writing/index.html`: the post goes first in the Blog JSON-LD `blogPosting` array.
- `src/writing/space-between-design-and-engineering.html`: its footer now points to this essay (§3). Nothing else on that page changes.
- `src/scss/main.scss`: `@use 'posts/metrics';`.
- `CLAUDE.md`: §9.

**Not changed:** `posts.mjs`, `shared.mjs`, `main.ts`, `media-switch.ts`, `annotated-media.ts`, `_writing.scss`, `_case.scss`, `_layout.scss`, `_index.scss`, `_fonts.scss`, `_tokens.scss`, the other `posts/*` partials and modules, the other essays (apart from the first essay's footer), the case studies, home, About and the index layout.

---

## 2. Registry entry

```ts
{
  slug: 'metrics-not-just-for-metrics-sake',
  title: 'Metrics, Not Just for Metrics’ Sake',
  description: 'Why I built JobTrackr’s founder-only Insights module, and what I actually want to learn from the numbers.',
  published: '2026-11-30',
  readingMinutes: 5, // 970 words of body copy, at about 200 words a minute.
},
```

- **Index:** five posts, newest first. The existing rule applies (the list grows upward from its bottom-aligned position, then extends the page). Check 1440 × 900, 1320 × 700 and 390 × 844.
- **Blog JSON-LD in `src/writing/index.html`:** a `BlogPosting` for this post, first in `blogPosting`, with the same fields as the others (`image`: the OG image in §3).
- The date is the author's planned publish date. If he changes it, change it in the registry, the page meta, `article:published_time` and both JSON-LD blocks together.

---

## 3. The essay page

### Shell, header and metadata

- **Same shell as the DOJANG essay:** `<div class="case writing mx-essay">`, the `case-top` bar, `writing-head`, `writing-body`, the case footer (`data-toc-end`), `main.css`, `main.js` and this page's module script.
  - Mirror `.dj-essay`'s page-level rules for `.mx-essay`, including its `[hidden] { display: none !important; }` guard and its below-desktop `.writing-body` margin.
- **Title:** "Metrics, Not Just for Metrics’ Sake", `.writing-title.writing-title--stem` (it starts on an M). Two lines on desktop.
- **Subtitle:** the registry description.
- **Meta in the header, under the subtitle** (the essay opens with a titled section): `<dl class="writing-meta writing-meta--head">` with Published "30 November 2026" (`<time datetime="2026-11-30">`) and Reading time "5 minutes".
- **Head:** copy the DOJANG essay's head and change the values:
  - title `Metrics, Not Just for Metrics’ Sake — Balogun Oluwasogo`; description: the subtitle;
  - canonical and `og:url` `https://www.balogunoluwasogo.com/writing/metrics-not-just-for-metrics-sake`;
  - `og:image` / `twitter:image` `https://www.balogunoluwasogo.com/assets/images/writing/metrics-og.jpg` (1200 × 630), alt `Metrics, Not Just for Metrics’ Sake, by Balogun Oluwasogo`;
  - `article:published_time` `2026-11-30`; `BlogPosting` JSON-LD with `datePublished` and `dateModified` `2026-11-30`.
  - Keep the Neue Montreal preload. **Don't preload Geist.** No IBM Plex.

### Body order

Each heading is `h2.writing-heading` with `data-toc`. Edges follow the first glyph; all exist already.

| `id` | Heading (edge) | Inside the section, in order |
|---|---|---|
| `numbers-heading` | I got tired of asking for numbers (stem) | prose (seven paragraphs) · **Media 01** |
| `rate-heading` | What does 20% actually tell me? (w) | prose (six paragraphs) · **Interactive 01** · `writing-after` prose (one paragraph) |
| `use-heading` | Did anyone actually use it? (stem) | prose (seven paragraphs) · **Interactive 02** |
| `okay-heading` | Sometimes I just want to know things are okay (s) | prose (four paragraphs) |
| `cant-heading` | The things I still can’t see (t) | prose (five paragraphs) · **Media 02** · `writing-after` prose (one paragraph) |
| `alone-heading` | Knowing when to leave things alone (stem) | prose (six paragraphs) |

- **The CTA:** after the last section, inside `.writing-body`: `<div class="writing-row mx-cta-row"><div class="writing-prose"><p><a class="mx-cta" href="https://jobtrackr.site" target="_blank" rel="noopener">Explore JobTrackr<span class="visually-hidden"> (opens in a new tab)</span></a></p></div></div>`. No heading (the manuscript has none), so it isn't in the section navigation.
  - It sits 72px below the last paragraph on desktop and 40px below desktop, as in the reference (pull the row up from the body gap).
  - `.mx-cta` copies `.dj-cta` exactly: 28px, 48px from 1024 with `margin-top: 8px`, `min-height: 44px` below desktop, `margin-left: -$lsb-stem-medium` (E starts on a stem).
- **Figures** span the full content width with the shared `writing-demo` spacing (72px above on desktop, 48px below desktop). The boards drew 32px on mobile; the shared values win, as on the other essays.

### Footers: the five essays form a loop

| Essay | "Next" link | Edge |
|---|---|---|
| This essay | The Challenge of Explaining What I Do → `/writing/the-challenge-of-explaining-what-i-do` | `case-display--t` |
| The Space Between Design and Engineering | **changes to** Metrics, Not Just for Metrics’ Sake → `/writing/metrics-not-just-for-metrics-sake` | `case-display--stem` |
| The others | unchanged | unchanged |

Newest to oldest: Metrics → Explaining What I Do → DOJANG → JobTrackr → Space Between → Metrics.

---

## 4. The data (snapshot of 30 November 2026)

Source: the author's screenshots of Insights, "Data as of 30 Nov 2026", 30D selected. Scopes and definitions were checked against JobTrackr at `81be301`. **Only these aggregates appear.** No account rows, identifiers, emails or search text.

| Figure | Measure | Value as shown | Scope (verified) |
|---|---|---|---|
| Media 01 | Registered accounts | 68 · "All time" | All time. Excludes deleted, anonymous and verified test accounts; includes accounts that never confirmed an email (`apps/api/src/insights/insights.sql.ts`). |
| Media 01 | New accounts | 7 · "Last 30 days" | Follows the range. |
| Media 01 | Applications tracked | 202 · "All time" | All time, surviving records. |
| Media 01 | Applications added | 55 · "Last 30 days" | Follows the range. |
| Media 01, Interactive 01 | Activation rate | 23.5% · "16 of 68 · current" | All time ("current"). Activated ÷ registered. |
| Media 01, Interactive 01 | Activated accounts | 16 · "52 without records" | All time. |
| Interactive 01 | Median time to first record | 44 min (card footnote) | As shown on the Overview's Activation card. |
| Interactive 02 | Total extraction attempts | 74 | Attempts **started in the 30 days before the snapshot** (rolling, capped at 90 days; `extraction-insights.sql.ts`). |
| Interactive 02 | Successful / partial extractions | 66 (31 success, 35 partial) | Same cohort. |
| Interactive 02 | Applications created after extraction | 59 | Same cohort; converted attempts, including manual-only saves. |
| Interactive 02 | Saved with extracted values | 53 | Same cohort; at least one extracted job-detail value kept (client-reported flag). |
| Media 02 | Accounts searching | 0 · "0 of 16 activated · small sample · 0 on 2+ days" | Searches since tracking began with the release (90-day retention; `discovery-insights.sql.ts`). |
| Media 02 | Discover searches | 0 · "0 reloads and revisits excluded" | Same. |
| Media 02 | Search-to-save rate | Not tracked · "0 of 0 searches" | No searches to divide by (JobTrackr formats a null rate as "Not tracked"). |
| Media 02 | Saved-to-applied rate | 100.0% · "1 of 1 saved jobs · small sample" | Applications **created in the range** with a Discover provider, no 90-day cap, so they can predate search tracking. |
| Media 02 | Saved jobs to interviews | Saved from Discover 1 · Applied or later 1 · Interview or later 0 | Same as above. |

- Never call these numbers current or live. The page dates them.
- The what-if in Interactive 01 (17 of 68, 25.0%) is the only invented value, and the figure labels it as not real data while it shows.

---

## 5. The figures

All four are built from the static markup in `figures.reference.html` and styled from `metrics.reference.css`. The modules only upgrade that markup: `textContent`, `hidden`, `aria-*` and `classList`. They send, store and record nothing. Select elements with the `data-mx-*` hooks below, never styling classes.

**The Insights replica** (`.mx-jt` and everything inside it) reproduces JobTrackr's own components at `81be301` (`apps/web/src/features/insights/components/*`, `styles/_tokens.scss`): Geist and Geist Mono, JobTrackr's colours, 1px borders, 8px card radius, tooltip shadow and the `—` / "Not tracked" hatch. That's the existing JobTrackr replica exception (§6). The editorial parts around it (plates, steps, the ladder) follow the site's design rules.

### 5.1 Media 01: the Overview (`data-mx-overview` on the figure)

- **Static:** the header ("Overview", its question, "Data as of 30 Nov 2026", the 7D / 30D / 90D / All / Custom control with 30D on, and Refresh) and six KPI cards, in JobTrackr's order. The range control and Refresh are pictures of controls: `aria-hidden` spans with a visually hidden "Date range: last 30 days", never focusable.
- **Definitions:** each card's info button opens its definition (§5.5).
- **Range toggle:** `button[data-mx-range-toggle]` in the controls row, right-aligned; its label, "The Insights Overview on 30 November 2026", is on the left (hidden below 1024, as `writing-controls__label` is).
  - Off: "Show what the 30-day range changes", `aria-pressed="false"`. On: "Hide that", `aria-pressed="true"`.
  - On adds `is-ring` to the range control and the New accounts and Applications added cards (`[data-mx-range-target]`). The ring is a 2px `#111110` outline, 4px out, following the element's radius; it doesn't move layout.
  - Opening the toggle closes any open definition.
- **Without JS:** the info buttons and the toggle are `hidden`; the cards and caption read normally.

### 5.2 Interactive 01: the Activation card (`data-mx-activation`)

Layout: the bar (label left, Reset right), then the Activation card and the steps side by side (card 440px, 64px gap, from 1280; card 360px, 40px gap from 1024 to 1279; stacked below 1024, card first), then the two lists.

- **The card** is JobTrackr's Activation chart card: "Activation", its question, `23.5%` + `16 of 68 accounts`, 68 unit squares (10 per row, 16 filled), the legend (Activated 16, No application records 52) and the footnote with **44 min**. Hooks: `[data-mx-rate]`, `[data-mx-of]`, `[data-mx-act]`, `[data-mx-none]`, `[data-mx-units]` (68 `span.mx-unit`, ship 16 with `is-on`), `[data-mx-none-row]`, and the units' `role="img"` label `[data-mx-units-label]`.
- **Steps** (all copy in `figures.reference.js`, `I1`):
  1. Always: the lead ("That was a made-up example…") and the question "What would you take from 23.5%?" with three readings, `button[data-mx-choice]`, `aria-pressed`.
  2. A reading pressed → `[data-mx-reply-step]` shows that reading's reply, "Are all 68 genuine, confirmed accounts?" and `button[data-mx-check]` "Check which are confirmed". Picking another reading only changes the reply.
  3. Check → the check button goes, `[data-mx-checked-step]` shows the explanation and two branches (`button[data-mx-branch]`, `aria-pressed`, one at a time; the chosen one's line appears below), the legend's "No application records" row gets `is-ring`, and `[data-mx-whatif-step]` and `[data-mx-lists]` appear. Focus moves to the first branch button.
  4. What-if: `button[data-mx-whatif]` "What if one more person added an application?" ↔ "Back to the real numbers", `aria-pressed`. On: the card shows `25.0%`, `17 of 68 accounts`, 17 filled squares, Activated 17, No application records 51, the units label updates, the legend ring goes, the bar label becomes "What if one more account added an application? This part isn't real data.", and the what-if line appears. Off restores everything.
- **Reset:** `button[data-mx-reset]`, `disabled` at the start. It returns to step 1 and real numbers, then focuses the first reading.
- **Lists** ("What I know" / "What I don't know yet") are static.
- **`aria-live="polite"`** on each revealed step.
- **Without JS:** the card, the lead and both lists show; the question, readings, Reset and later steps are `hidden`.

### 5.3 Interactive 02: from attempts to saved values (`data-mx-ladder`)

- **Rows:** five `button[data-mx-row]` with `aria-pressed`, one selected (the first by default): label, number and a bar whose width is the share of 74 (100%, 89.189%, 79.730%, 71.622%). "Time saved" has "Not measured" and the hatched track, `mx-ladder__row--none`. Hover and the selected row turn the label, number and bar ink.
- **Detail:** the selected measure's name, "What it tells me", "What it doesn't" and "How Insights defines it". Ship five `[data-mx-detail]` blocks in the HTML (copy in `figures.reference.js`, `LAD`); JS shows the selected one and hides the rest. The detail column has `aria-live="polite"`.
- Below the rows: "These count attempts, not people."
- The caption's essay link goes to `/writing/building-job-url-extraction-into-jobtrackr` (`.mx-cap-link`, ink).
- **Without JS:** all five details stack, each with its name; the rows don't respond.

### 5.4 Media 02: Discover (`data-mx-discover`)

- **Static:** the section intro and notice, the status line, "Adoption and outcomes", four KPI cards, then two chart cards side by side (stacked below 1024): "Discover funnel" (its empty state "No data in this range." and footnote) and "Saved jobs to interviews" (three rows with tracks, and its footnote).
  - The footnote "Includes saves from before tracking began. 1 accounts saved these jobs. Deleted applications are not included." is JobTrackr's own text, including "1 accounts". Keep it exactly.
- **Definitions** on the four cards (§5.5).
- **Notes:** three notes, "Not tracked", "Zero searches", "100% of one", under the label "What these mean". Ship them as stacked sections (`[data-mx-note="nt|zero|one"]`, each a heading + paragraph). JS turns them into an ARIA tablist in the controls row: roving `tabindex`, Left/Right, Home/End, `aria-selected`, `aria-controls`, a `tabpanel` showing the selected note. The first is selected on load. Keep the panel's reference min-height so the figure doesn't jump.
- **Rings** follow the selected note (`[data-mx-ring~="…"]`): Not tracked → Search-to-save card; Zero searches → Accounts searching, Discover searches, the status line and the funnel card; 100% of one → Saved-to-applied and Saved jobs to interviews.
- Changing tabs closes any open definition.
- **Without JS:** the notes stack as readable sections; no rings, no info buttons.

### 5.5 Definition tooltips (`definitions.ts`)

Port JobTrackr's `MetricDefinition` (`metric-definition.tsx` at `81be301`):
- `button[data-mx-def]` with `aria-label="Definition: {label}"`, `aria-expanded`, and `aria-describedby` pointing at the tooltip while it's open.
- Opens on hover, focus and click (click opens, it doesn't toggle). Closes on mouse leave unless focus is inside, when focus leaves the wrapper, and on Escape (`preventDefault` + `stopPropagation`; focus stays on the button). One open at a time per figure.
- The tooltip (`role="tooltip"`, `DEFINITION` label in Geist Mono) sits 46px below the card top, 10px in from each side. Below 1024 it sits at the bottom of the `.mx-jt` panel, 16px in, standing in for JobTrackr's fixed bottom tooltip on phones. The button's tap area is 44px there.
- Definitions are JobTrackr's exact strings (in the reference markup).

---

## 6. Design rules and accessibility

- **Replica exception:** the existing "JobTrackr drawer replica" exception now covers both JobTrackr replicas. Inside `.mx-jt` only: Geist, JobTrackr's colours, borders, radii and the tooltip shadow, plus the 2px ink annotation rings. Nothing leaks outside it.
- **Outside the replica:** no rules or borders, no numbering, no italics, no shadows, no rounded corners. The ladder's bars and hatch are fills, not rules.
- Never size anything with `100vw`. Tap targets 44px or more below 1024 (readings, branches, rows, tabs, Reset, the toggle and the info buttons).
- Focus-visible outlines stay on: the site's outline outside the replica, JobTrackr's `#0B63E5` outline inside it.
- `prefers-reduced-motion` removes the ring, unit and colour transitions.
- No page-level key handlers. No timers.

---

## 7. Provenance

- **Numbers:** the author's Insights screenshots, 30 November 2026 (§4).
- **Replica:** JobTrackr `81be301` (the deployed Discover analytics release): `kpi-card.tsx`, `metric-definition.tsx`, `availability.tsx`, `chart-card.tsx`, `insights-charts.tsx` (`UnitGrid`, `ProportionBars`), `insights-header.tsx`, `date-range.tsx`, `job-discovery-insights.tsx`, `job-extraction-insights.tsx`, `definitions.ts`, `page-copy.ts`, `format.ts`, and their `.module.scss` files; `styles/_tokens.scss` for colours, type and spacing.
- **Scopes:** `apps/api/src/insights/insights.sql.ts`, `extraction-insights.sql.ts`, `discovery-insights.sql.ts`, `insights-range.ts` at the same commit.
- Media 01 and Media 02 are rebuilt replicas, and their captions say so. Interactive 01's card is the same component with the same numbers.

---

## 8. Assets (already in the working tree)

| File | What it is |
|---|---|
| `src/assets/images/writing/metrics-og.jpg` | 1200 × 630, the other essays' share-image layout with this title |

- Geist and Geist Mono are already in `_fonts.scss` (the JobTrackr replica's faces). No new fonts, images, video or dependencies.

---

## 9. CLAUDE.md

Under "Writing", add:
- **Fifth essay:** "Metrics, Not Just for Metrics’ Sake", 30 November 2026, at `/writing/metrics-not-just-for-metrics-sake`. Spec and references: `docs/handoff/writing-metrics/`. Prose comes from `reference/article-desktop.html`. Meta in the header (`.writing-meta--head`).
- **Its code:** `src/ts/posts/metrics/` and `src/scss/posts/_metrics.scss`, loaded only by that essay. Four figures built on JobTrackr's Insights components at `81be301`, with the 30 November 2026 snapshot: the Overview (range toggle), the Activation card (guided reading, labelled what-if), the extraction ladder (74 / 66 / 59 / 53, Time saved not measured) and Discover (tabbed notes with rings). Definition tooltips port JobTrackr's `MetricDefinition`. They send, store and record nothing.
- **Data rule:** the essay's numbers are a dated snapshot. Never present them as current, and never add metrics beyond spec §4 without the author's approval.
- **Design rules:** extend the JobTrackr replica exception to "the JobTrackr replicas in the second and fifth essays" (the count of exceptions stays seven).
- **Footers:** replace the loop line with: newest to oldest, Metrics → Explaining What I Do → DOJANG → JobTrackr → Space Between → Metrics.

---

## 10. Acceptance checks

1. `npm run typecheck` and `npm run build` pass.
2. **Essay:** compare with `article-desktop-*.webp` at 1440 and `article-mobile-*.webp` at 390, reduced motion, clock at 11:05. The text matches `article-desktop.html` exactly. Allowed differences: anti-aliasing, the shared 48px mobile figure spacing, and the case footer's own markup.
3. **Figure states:** walk every state in `states/` with a mouse at 1440, touch at 390 × 844 and the keyboard, and compare. Run `node reference/figures.reference.js` and check the same strings appear.
4. **Interactive 01:** Reset is disabled at the start; Check moves focus to the first branch; the what-if label and values revert; Reset focuses the first reading.
5. **Tooltips:** hover, focus, click and Escape behave as §5.5; one open at a time.
6. **Discover tabs:** arrows, Home/End and the rings; the panel keeps its height.
7. **Widths:** 1024, 1280 and 1920: the KPI grids wrap as JobTrackr's `auto-fit` does, Interactive 01's steps column doesn't get cramped, nothing overlaps. No horizontal overflow from 320 to 2560 with classic scrollbars.
8. **No JS:** each figure's fallback in §5 reads cleanly.
9. **Network:** zero requests from the figures.
10. **Index:** five posts, newest first, reading time 5; the Blog JSON-LD lists all five.
11. **Footers:** this essay → Explaining What I Do; Space Between → this essay; the others unchanged (pixel-compare the first essay apart from its footer).
12. **Metadata:** canonical, OG and Twitter tags, `BlogPosting` JSON-LD, and the OG image resolves.
13. **Regressions:** home (closed and About open), the six case studies and the four existing essays, including the JobTrackr essay's drawer replica (shared Geist faces).
