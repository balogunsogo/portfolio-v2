# 2026, in retrospect

**Status:** a draft for iteration. The design is approved as a starting point, not final.
- Expect several rounds of changes in code.
- Don't publish, add it to the sitemap or announce it until the author says so.
- **No dates are locked** (see §6).

**What it is:** a one-page, interactive personal year-in-review in ten chapters, served at **`2026.balogunoluwasogo.com`**:

| # | Chapter |
|---|---|
| 00 | Opening |
| 01 | Music |
| 02 | Watching |
| 03 | Film & TV |
| 04 | Fitness & sports |
| 05 | Things I built |
| 06 | Work & learning |
| 07 | Writing |
| 08 | Rabbit holes |
| 09 | Recap |

It's a public retrospective, not a portfolio page or an annual report. The voice is first person and understated.

**The design** lives on the Claude design canvas "2026, in retrospect", which isn't available to you. The files in `reference/` are the design.

---

## 1. References

| Path | What it is |
|---|---|
| `reference/canvas/*.dc.html` | **Source of truth for every word, every data value and every interaction.** One file per chapter (`Opening`, `Music`, `Watching`, `Screen`, `Fitness`, `Built`, `Work`, `Writing`, `RabbitHoles`, `Closing`), plus the page shell `Main.dc.html` (top bar, chapter rail, TL;DR mode). `M*.dc.html` and `Mobile.dc.html` only wrap a chapter at 390px. Ignore them. |
| `reference/wrapped.reference.css` | The canvas stylesheet: exact values, breakpoints and keyframes for every chapter. Class prefixes per chapter: `op-` `mu-` `wa-` `sc-` `fi-` `bu-` `wo-` `wr-` `ra-` `cl-`. Shared: `cs-*` (case-study layout), `t-*` (type), `tb`, `rail`, `btn`, `ibtn`, `tab(s)`. |
| `reference/screens/NN-<chapter>-desktop*.webp` (1440) and `…-mobile*.webp` (390) | Static renders of each chapter in its first state, reduced motion. Tall chapters are split into 4000px parts. |
| `reference/data/music-previews.json` | Apple track IDs and preview URLs, for follow-up prompt 01. |
| `reference/brief.md` | The author's original brief: sources, what's verified, what must not be claimed. Read the "do not claim" notes. |
| `media-prompts/01…03` | Follow-up prompts for real media (music, YouTube, film). **Not part of the base build.** |

**How to read a `.dc.html` file:**
- The markup is inside `<x-dc>`.
- `{{ a.b }}` are values from the `renderVals()` return object in the `<script type="text/x-dc">` class at the bottom.
- `<sc-for list="{{ items }}" as="x">` is a loop. `<sc-if value="{{ flag }}">` is a conditional.
- `onClick="{{ fn }}"` is a handler, and `this.setState` is component state.
- Port the **data and logic** from `renderVals()` into typed TS modules. Port the **markup** into static HTML plus small TS controllers.
- Don't ship the dc runtime or `support.js`.
- Ignore the canvas-only `animation-name: w-in-a / w-in-b` alternation. Replay the swap animation however is simplest (for example by toggling a class after a reflow).

**The references win on appearance at 1440 and 390. This README wins on behaviour and architecture.**

---

## 2. Routes, files and hosting

**Pages:**

| URL | Source |
|---|---|
| `https://2026.balogunoluwasogo.com/` | `src/2026/index.html` (also reachable at `www.balogunoluwasogo.com/2026` until launch; see below) |

**New files:**
- `src/2026/index.html`: one page, all ten chapters as `<section id="opening|music|watching|screen|fitness|built|work|writing|rabbit-holes|closing">`, with the top bar and rail.
- `src/scss/2026.scss`: entry, plus partials in `src/scss/2026/` (`_tokens.scss`, `_shell.scss`, one partial per chapter). Compiled to `dist/assets/css/2026.css`: add the entry to `sassArgs` in `scripts/shared.mjs`.
- `src/ts/2026/`: `main.ts` (boot, top bar, rail, TL;DR, copy-link), `content.ts` (**all** copy, data and dates, typed), `config.ts` (§6), and one controller per chapter (`music.ts`, `watching.ts` …). Emitted to `dist/assets/js/2026/` by the existing `tsconfig.json`.
- `src/assets/2026/`: chapter media. `fitness/` starts empty with a `.gitkeep` (§4.04).

**Hosting:** use the same Vercel project and the same build. In `vercel.json`, add a host-based rewrite before any other rewrite:

```json
"rewrites": [
  { "source": "/((?!assets/|2026).*)", "has": [{ "type": "host", "value": "2026.balogunoluwasogo.com" }], "destination": "/2026/$1" }
]
```

- The page links its CSS and JS as `/assets/css/2026.css` and `/assets/js/2026/main.js`, and shares `/assets/fonts/…`, so the same URLs work on both hosts.
- Verify the root `/` on the subdomain serves the page with `cleanUrls` on.
- Adding the domain in Vercel and DNS (a CNAME for `2026` to `cname.vercel-dns.com`) is the author's job. Note it in your report and don't attempt it.
- **Until launch** (§6):
  - put `<meta name="robots" content="noindex">` on the page;
  - leave it out of `writeDiscoveryFiles()` (sitemap / llms) and out of the home page's lists;
  - set `<link rel="canonical">` to the subdomain.
- The Google tag is added by `copyPages()` automatically. That's fine.

---

## 3. Design system and the repo's rules

The experience **reuses** the portfolio's typeface (PP Neue Montreal 400/500, the same `@font-face` and font file), ground `#FAFAF8`, ink `#111110`, muted `#65635D`, the 12-column grid and the case-study rhythm (`cs-*` in the reference ≈ the site's `_case.scss` patterns).

**It's a documented exception to three CLAUDE.md design rules, inside `src/2026/` only:**
1. **Colour:** each chapter has its own dark or tinted panel palette (for example music `#22090C`/`#FF6A2A`, watching `#1531F5`, rabbit holes `#0B0F20`/`#A9B8FF`, the recap highlight `#FF6A2A`). Take them from `wrapped.reference.css` into `src/scss/2026/_tokens.scss`.
2. **Rules and borders:** hairlines, list rules and the calendar's selection ring are part of this design.
3. **Decoration:** film-strip edges, the vinyl, the TV static and the wires in Rabbit holes.

**Numbering stays out:** the author removed every list number and "CH 0x" label in review, so don't reintroduce them. Italics stay out.

Add a short "2026 experience" section to CLAUDE.md that records these exceptions and the hosting rewrite. Nothing outside `src/2026`, `src/scss/2026*`, `src/ts/2026/`, `src/assets/2026/`, `scripts/shared.mjs` (one `sassArgs` line), `vercel.json` (one rewrite) and CLAUDE.md changes.

**Alignment:** the author is strict about it. Text sits flush left with the page's left edge. Check this in particular:
- the chapter foot links ("Next …", "Back to the top"): no indent from the hidden hover dot;
- the right-hand footer block (place and time, then the links), which is right-aligned as a unit on desktop and left-aligned on mobile;
- labels against values in every meta row.

---

## 4. Behaviour by chapter

Copy, data and states come from the matching `reference/canvas/<Chapter>.dc.html`. Behaviour is summarised here. Where this list and the file disagree, ask.

**Page shell (`Main.dc.html`):**
- **Top bar:** the name (links to the top), "Full story / TL;DR" (`aria-pressed`) and "2026". It hides on scroll down and shows on scroll up. TL;DR adds `.is-tldr` on the root and collapses each chapter to its headline figures, like the site's case-study TL;DR (reuse that pattern and its `localStorage` key style).
- **Chapter rail:** on the right edge, desktop only. Short marks; hovering or focusing it reveals the chapter names, with the current chapter set from an `IntersectionObserver`.
- **"Copy link":** each chapter's copy button copies `…#<id>` and shows "Link copied" for 2.2s.

**00 · Opening:** the hero year, the Lagos clock and the chapter index.
- Hovering or focusing an index row shows that chapter's preview (figure plus one line) and an interactive collage of tiles. The collage reacts to hover; on touch, tapping a row previews it and a second tap navigates.
- There are no numbers in the list.

**01 · Music:**
- the listening-time figure with a Minutes / Hours / Days toggle;
- the Asake grid of 4,350 minutes (art placeholders for now);
- the turntable panel:
  - a Spotify / YouTube Music toggle and Artists / Songs / Albums tabs;
  - a ranked list that swaps the record;
  - a scrub bar;
  - platform-matched "Open in Spotify / Open in YouTube Music" links, with no Apple Music;
  - a blurred-art background;
- the genre ladder and YouTube Music share bar;
- the "both apps agree" comparison table;
- the album sleeves: hovering or tapping pulls the record out, and it lands centred above its card;
- the Spotify Now Playing link, styled as a link.

Real art and previews come from follow-up prompt 01.

**02 · Watching:**
- **The TV panel:** five channels with up/down buttons and list buttons; ↑/↓ keys work while the panel has focus. A static flash plays on change, and the Marques Brownlee badge shows only for him. The video slot is a placeholder until follow-up prompt 02.
- **The YouTube Music era months and ticker:** with reduced motion the ticker becomes a wrapped list.

**03 · Film & TV:**
- the "Now showing" marquee with minimal film-strip edges, and the trailer slot (placeholder);
- the poster shelf with genre and source filters and "Pick one for me";
- **The modal:**
  - poster on the left; title, synopsis and "where to watch (officially)" on the right;
  - prev/next, a focus trap, Escape and focus return.

Real posters, trailers and providers come from follow-up prompt 03.

**04 · Fitness & sports:**
- **The gallery:** a horizontally scrolling row of tiles (photo/video) with a type badge. Clicking opens the viewer modal, which has prev/next and keyboard support; video plays inline with `playsinline` and pauses when the modal closes.
  - **The author will add his own media in the repo later.** Build the tiles from a typed list in `content.ts` that points at `src/assets/2026/fitness/<file>` and supports `kind: 'image' | 'video'`, `poster`, `alt` and `caption`.
  - Until files exist, render the canvas placeholders.
  - Images ship as WebP and video as `.mp4` (CLAUDE.md "Assets").
- the running PR card, the deadlift goal (plate loader) and the other figures as in the reference;
- links to his TikTok and Instagram under the gallery (URLs in the canvas file). These aren't a feed.

**05 · Things I built:**
- the grouped project index on the left (no numbers) and the selected project on the right;
- each project shows only its top-level description and its links out; the author removed the extra detail and metrics;
- prev/next.

**06 · Work & learning:**
- one combined control: the year timeline of milestones (promotion, master's, certificates) with the detail below;
- the Google Cybersecurity and Google AI Professional certificates appear here;
- there's no research section anywhere, and it stays removed.

**07 · Writing:**
- five essays (newest first) with date, reading time, one-line summary, topics and links to `/writing/<slug>` on the main site (absolute URLs);
- the list uses no numbers.

**08 · Rabbit holes:**
- **The map:** "Rabbit hole" on the left (six topics with their tools) and "Where it went" on the right (six outcomes, in a different order so the curves cross). Curves link each pair in an SVG between the columns.
  - Hovering or focusing either side brightens that curve with a moving dash and dims the rest.
  - Clicking a topic selects it; clicking an outcome follows its link.
- **The detail strip below:** tag, title, note and "Open …".
- **Mobile:** a single list where tapping a topic opens its note and link in place, with no curves.
- Reduced motion: no dash animation.

**09 · Recap:**
- the headline figures list (no numbers, no dots);
- **The calendar:**
  - twelve month grids for 2026, weeks starting Monday, built from `Date`;
  - day markers in four kinds:
    - *date* (filled ink);
    - *highlight* (orange);
    - *posted* (warm grey; links to the actual TikTok/Instagram post in a new tab);
    - *whole month* (a ring beside the month name; click the name);
  - **The detail panel:**
    - legend, large date, text and link; prev/next steps through every moment in order;
    - sticky on desktop; on mobile it sits above the months, which swipe sideways with scroll-snap;
    - **click, not hover**: chosen so touch and keyboard work the same.
- the footer: "Start again / Back to the top ↑" on the left, and Lagos time plus Portfolio / LinkedIn / GitHub / Contra on the right.

---

## 5. Accessibility and motion

- Every control is a real `<button>` or `<a>` with `aria-pressed` / `aria-current` / `aria-expanded` kept in step.
- Modals trap focus and return it on close.
- Focus-visible outlines stay on.
- Tap targets are 44px or more on mobile.
- `aria-live="polite"` is set on the swapping detail panels.
- `prefers-reduced-motion` removes the spin, marquees, tickers, static flashes, the wire dash, the sleeve pull and the scroll-linked motion. The content stays.
- Audio and video never autoplay.

---

## 6. Content, dates and iteration: nothing locked

The author will keep iterating, so **keep every date and figure editable in one place.**

- **All copy and data live in `src/ts/2026/content.ts`,** typed per chapter: the recap calendar's `EV` list, the Fitness gallery list, essays, projects, channels and titles. HTML holds structure and accessible fallback text only. If a figure appears in more than one place (for example, the essay count in Opening, Writing and Recap), compute it from the data rather than repeating it.
- **`src/ts/2026/config.ts`:**
  - `status: 'draft' | 'live'` (drives `noindex`);
  - `asOf: string | null`: the snapshot date shown anywhere the page says when the numbers are from. `null` means don't show one;
  - `recapDate: string | null`: the recap calendar's "This recap" day. `null` means leave it off the calendar.

  Don't hardcode "3 December", a publish date, an `og:updated_time` or a copyright year range anywhere else.
- Some figures are dated snapshots (for example JobTrackr "63 accounts at the Nov 11 snapshot", the Spotify totals). Keep their wording exactly; it says they're snapshots.
- **Social and OG:** use a placeholder share image path (`/assets/2026/og.png`, to be supplied), title "2026, in retrospect · Balogun Oluwasogo", and a one-line description drawn from the opening. Don't publish it anywhere.

---

## 7. Out of scope for the base build

- Real album art, audio previews, YouTube embeds, TMDB posters and trailers (`media-prompts/`).
- The author's own Fitness media files.
- DNS and the Vercel domain.
- Any change to the existing portfolio pages.

## 8. Open items for the author

- The YouTube handles for Cruise and Orion Taraban.
- The Fitness gallery files and captions.
- The share image.
- When to flip `status` to `live` and set `asOf` / `recapDate`.
