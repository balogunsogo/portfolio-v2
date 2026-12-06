// 03 · Film & TV: the "Now showing" marquee with its trailer slot, the poster shelf with
// genre and source filters and "Pick one for me", and the detail modal (prev / next, focus
// trap, Escape, scrim and focus return). Posters are downloaded from Wikipedia into
// src/assets/2026/screen (see media.ts); a title without one keeps its placeholder. Trailers
// and providers stay placeholders until media-prompts/03 lands.

import { screen, type Genre, type ScreenSource, type Title } from './content.js';
import { posterFor, watchFor } from './media.js';
import { ICON, esc, hero, mount, on, openModal, pressed, reducedMotion, region, render, textBlock, type ModalHandle } from './ui.js';

interface State { tag: Genre | 'all'; src: ScreenSource; sel: string; rolling: boolean; md: string | null }

const all = screen.titles;
const TAGS: (Genre | 'all')[] = ['all', 'anime', 'scifi', 'heroes', 'crime', 'other'];
const bySource = (src: ScreenSource): Title[] => all.filter((t) => src === 'all' || (src === 'netflix' ? t.nf : t.lib));
const shown = (s: State): Title[] => bySource(s.src).filter((t) => s.tag === 'all' || t.tag === s.tag);
const find = (title: string): Title => all.find((t) => t.title === title) ?? all[0];

/** The poster image for a title, decorative (the title is always in the text), or ''. */
function posterImg(title: string, lazy: boolean): string {
  const p = posterFor(title);
  return p ? `<img class="sc-img" src="${esc(p.poster)}" width="${p.width}" height="${p.height}" alt=""${lazy ? ' loading="lazy"' : ''} decoding="async">` : '';
}

function marquee(title: string, rolling: boolean): string {
  const t = find(title);
  return `<p class="sc-now">${esc(screen.nowShowing + screen.genreNames[t.tag])}</p>
          <div class="sc-trailer-slot" data-art="${!!posterFor(t.title)}"${posterFor(t.title) ? ` style="--poster: url('${esc(posterFor(t.title)?.poster ?? '')}')"` : ''}>${posterImg(t.title, false) || `<p>${esc(screen.trailerSlot(t.title))}</p>`}</div>
          <p class="sc-title" data-rolling="${rolling}">${esc(t.title)}</p>
          <div class="sc-src">${t.sources.map((src) => `<span>${esc(src)}</span>`).join('')}<button class="sc-pick" type="button" aria-label="${esc(screen.pick)}" title="${esc(screen.pick)}" data-act="shuffle"${rolling ? ' aria-disabled="true"' : ''}>${ICON.shuffle}</button></div>
          <a class="sc-trailer" href="https://www.youtube.com/results?search_query=${encodeURIComponent(`${t.title} official trailer`)}" target="_blank" rel="noopener">${esc(screen.findTrailer)}</a>`;
}

function tagChips(s: State): string {
  const pool = bySource(s.src);
  return TAGS.map((k) => `<button class="tab" type="button"${pressed(k === s.tag)} data-act="tag" data-arg="${k}">${esc(screen.genreNames[k])} <small>${pool.filter((t) => k === 'all' || t.tag === k).length}</small></button>`).join('');
}
const srcChips = (s: State): string => screen.sources.map(([k, label]) => `<button class="tab" type="button"${pressed(k === s.src)} data-act="src" data-arg="${k}">${esc(label)}</button>`).join('');

function shelf(s: State): string {
  return shown(s).map((t) => `<li class="sc-shelf__item"><button class="sc-poster" type="button" data-tag="${t.tag}" data-art="${!!posterFor(t.title)}"${pressed(t.title === s.sel)} aria-haspopup="dialog" data-act="poster" data-arg="${esc(t.title)}">${posterImg(t.title, true)}<b>${esc(t.title)}</b><span class="sc-g">${esc(screen.genreShort[t.tag])}</span></button></li>`).join('');
}

/** Each service the title streams on; IMDb when it's on none of them. */
function watchLinks(t: Title): string {
  const w = watchFor(t.title);
  const netflix = w?.netflix ?? (t.nf ? `https://www.netflix.com/search?q=${encodeURIComponent(t.title)}` : null);
  const links: [string, string][] = [];
  if (netflix) links.push([screen.watchNetflix, netflix]);
  if (w?.prime) links.push([screen.watchPrime, w.prime]);
  if (w?.appletv) links.push([screen.watchAppleTv, w.appletv]);
  if (w?.disney) links.push([screen.watchDisney, w.disney]);
  if (w?.crunchyroll) links.push([screen.watchCrunchyroll, w.crunchyroll]);
  const streaming = links.length > 0;
  if (!streaming && w?.imdb) links.push([screen.watchImdb, `https://www.imdb.com/title/${w.imdb}/`]);
  const a = links.map(([label, href]) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(label)}${ICON.out}</a>`).join('');
  return `${a ? `<div class="sc-watch">${a}</div>` : ''}
              <p class="t-label sc-dlg__note">${esc(streaming ? screen.watchStreaming : screen.watchElsewhere)}</p>`;
}

/** The modal's neighbours in the list it was opened from. */
function neighbours(s: State, md: string): { nav: Title[]; i: number; prev: Title; next: Title } {
  const nav = shown(s).some((t) => t.title === md) ? shown(s) : all;
  const i = nav.findIndex((t) => t.title === md);
  return { nav, i, prev: nav[(i - 1 + nav.length) % nav.length], next: nav[(i + 1) % nav.length] };
}

function dialog(s: State): string {
  if (!s.md) return '';
  return `<div class="sc-modal" data-scrim>
      <div class="sc-dlg" role="dialog" aria-modal="true" aria-labelledby="sc-dlg-title" tabindex="-1">
        <button class="ibtn sc-dlg__close" type="button" aria-label="Close" data-act="md-close">${ICON.close}</button>
        <div class="sc-dlg__in" data-md-in>${dialogInner(s)}</div>
      </div>
    </div>`;
}

/** Everything in the modal that changes with Previous / Next; the scrim, the box and Close stay. */
function dialogInner(s: State): string {
  if (!s.md) return '';
  const md = s.md;
  const { nav, i, prev, next } = neighbours(s, md);
  const t = find(md);
  return `<div class="sc-poster sc-big w-swap" data-tag="${t.tag}" data-art="${!!posterFor(t.title)}" aria-hidden="true">${posterImg(t.title, false)}<b>${esc(t.title)}</b><span class="sc-g">${esc(screen.genreNames[t.tag])}</span></div>
        <div class="sc-dlg__body">
          <div class="w-swap sc-dlg__main">
            <div class="sc-dlg__kick">${t.sources.map((src) => `<span>${esc(src)}</span>`).join('')}</div>
            <h3 class="sc-dlg__t" id="sc-dlg-title">${esc(t.title)}</h3>
            <p class="sc-dlg__p">${esc(screen.blurbs[t.title] ?? screen.blurbFallback)}</p>
            <div>
              <p class="sc-dlg__h">${esc(screen.watchHeading)}</p>
              ${watchLinks(t)}
            </div>
          </div>
          <div class="sc-dlg__nav">
            <button type="button" data-act="md-step" data-arg="-1"><small>Previous</small><b>${esc(prev.title)}</b></button>
            <span class="sc-dlg__count">${i + 1} of ${nav.length}</span>
            <button type="button" data-act="md-step" data-arg="1"><small>Next</small><b>${esc(next.title)}</b></button>
          </div>
        </div>`;
}

export function markup(): string {
  const s: State = { tag: 'all', src: 'all', sel: screen.first, rolling: false, md: null };
  return `${hero('screen', screen.title, screen.sub, screen.meta(all.length))}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="cs-panel">
        <div class="sc-marquee" aria-live="polite" data-region="marquee">${marquee(s.sel, false)}</div>
        <div class="sc-bar">
          <div class="tabs" role="group" aria-label="Filter by genre" data-region="tags">${tagChips(s)}</div>
          <div class="tabs" role="group" aria-label="Filter by source" data-region="srcs">${srcChips(s)}</div>
        </div>
        <ul class="sc-shelf" aria-label="${esc(screen.shelfAria)}" data-region="shelf">${shelf(s)}</ul>
        <div class="sc-foot">
          <div class="sc-foot__l">
            <span class="t-label" aria-live="polite" data-region="count">${esc(screen.shownOf(shown(s).length, all.length))}</span>
          </div>
          <div class="sc-foot__r">
            <button class="ibtn" type="button" aria-label="${esc(screen.scrollLeft)}" data-act="scroll" data-arg="-1">${ICON.left}</button>
            <button class="ibtn" type="button" aria-label="${esc(screen.scrollRight)}" data-act="scroll" data-arg="1">${ICON.right}</button>
          </div>
        </div>
      </div>
      <p class="t-cap cs-fig__cap">${esc(screen.caption)}</p>
    </figure>
    ${textBlock(screen.reading)}
  </div>
  <div data-modal-host></div>`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const s: State = { tag: 'all', src: 'all', sel: screen.first, rolling: false, md: null };
  const shelfEl = region(root, 'shelf');
  const host = root.querySelector<HTMLElement>('[data-modal-host]');
  // The shuffle button lives in the marquee, which re-renders, so it is looked up each time.
  const shuffleBtn = (): HTMLElement | null => root.querySelector<HTMLElement>('[data-act="shuffle"]');
  let modal: ModalHandle | null = null;
  let roll = 0;

  const drawFilters = (): void => {
    render(region(root, 'tags'), tagChips(s));
    render(region(root, 'srcs'), srcChips(s));
    render(shelfEl, shelf(s));
    render(region(root, 'count'), esc(screen.shownOf(shown(s).length, all.length)));
    if (shelfEl) shelfEl.scrollLeft = 0;
  };
  const select = (title: string): void => {
    s.sel = title;
    render(region(root, 'marquee'), marquee(title, false));
    shelfEl?.querySelectorAll<HTMLElement>('[data-act="poster"]').forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.arg === title)));
  };
  const reveal = (title: string): void => {
    const node = shelfEl?.querySelector<HTMLElement>(`[data-act="poster"][data-arg="${CSS.escape(title)}"]`);
    if (shelfEl && node) shelfEl.scrollTo({ left: node.offsetLeft - shelfEl.offsetLeft - 8, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };

  const openDetail = (title: string): void => {
    select(title);
    s.md = title;
    if (!host) return;
    host.innerHTML = dialog(s);
    warm(title);
    modal = openModal(host, {
      onClose: () => { s.md = null; modal = null; },
      onKey: (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      },
    });
  };
  // Posters are fetched and decoded before they are shown, so a step never flashes an empty
  // frame; the neighbours are warmed up after each step so the next one is instant.
  const decoded = new Map<string, Promise<void>>();
  const decodePoster = (title: string): Promise<void> => {
    const url = posterFor(title)?.poster;
    if (!url) return Promise.resolve();
    let ready = decoded.get(url);
    if (!ready) {
      const img = new Image();
      img.src = url;
      ready = img.decode().catch(() => undefined);
      decoded.set(url, ready);
    }
    return ready;
  };
  const warm = (title: string): void => {
    const { prev, next } = neighbours(s, title);
    void decodePoster(prev.title);
    void decodePoster(next.title);
  };
  let stepToken = 0;
  // Only the contents change: the scrim and the box stay put, so nothing fades or rises again.
  const step = (d: number): void => {
    if (!s.md || !host) return;
    const nx = d > 0 ? neighbours(s, s.md).next : neighbours(s, s.md).prev;
    s.md = nx.title;
    const token = ++stepToken;
    const show = (): void => {
      if (token !== stepToken || s.md !== nx.title) return;
      select(nx.title);
      const box = host.querySelector<HTMLElement>('[role="dialog"]');
      const hadFocus = host.contains(document.activeElement);
      render(host.querySelector<HTMLElement>('[data-md-in]'), dialogInner(s));
      if (box) box.scrollTop = 0;
      if (hadFocus && !host.contains(document.activeElement)) box?.focus({ preventScroll: true });
      warm(nx.title);
    };
    // A slow network never holds the step back for long.
    void Promise.race([decodePoster(nx.title), new Promise((r) => window.setTimeout(r, 250))]).then(show);
  };

  const shuffle = (): void => {
    if (s.rolling) return;
    const pool = shown(s).length ? shown(s) : all;
    const any = (): string => pool[Math.floor(Math.random() * pool.length)].title;
    const final = any();
    if (reducedMotion()) { select(final); reveal(final); return; }
    s.rolling = true;
    // aria-disabled, not disabled, so a keyboard user's focus stays on the button.
    shuffleBtn()?.setAttribute('aria-disabled', 'true');
    let k = 0;
    roll = window.setInterval(() => {
      k++;
      if (k > 12) {
        window.clearInterval(roll);
        s.rolling = false;
        shuffleBtn()?.removeAttribute('aria-disabled');
        select(final);
        reveal(final);
        return;
      }
      render(region(root, 'marquee'), marquee(any(), true));
    }, 70);
  };

  on(root, 'click', '[data-act]', (el) => {
    const arg = el.dataset.arg ?? '';
    switch (el.dataset.act) {
      case 'tag': s.tag = arg as State['tag']; drawFilters(); break;
      case 'src': s.src = arg as ScreenSource; drawFilters(); break;
      case 'poster': openDetail(arg); break;
      case 'shuffle': shuffle(); break;
      case 'scroll':
        shelfEl?.scrollBy({ left: Number(arg) * shelfEl.clientWidth * 0.8, behavior: reducedMotion() ? 'auto' : 'smooth' });
        break;
      case 'md-close': modal?.close(); break;
      case 'md-step': step(Number(arg)); break;
    }
  });
}
