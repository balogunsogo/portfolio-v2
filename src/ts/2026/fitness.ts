// 04 · Fitness & sports: the running PR card (run.ts: the real route, pace, splits), the gallery with its type
// filter, shelf controls and viewer modal, the deadlift plate loader and the Taekwondo note. Gallery
// tiles come from content.fitness.items; a clip downloaded from the item's TikTok post
// (media.fitness.json) or the item's own `src` fills it, otherwise it shows its placeholder.

import { fitness, type FitnessItem, type FitType } from './content.js';
import { initRun, runMarkup } from './run.js';
import { clipFor } from './media.js';
import { ICON, esc, hero, linkAttrs, mount, on, openModal, pressed, reducedMotion, region, render, textBlock, type ModalHandle } from './ui.js';

const kindLabel = (item: FitnessItem): string => fitness.kindLabel[item.kind];

/** The item's video and poster: its own files, or the clip downloaded from its TikTok post. */
function mediaOf(item: FitnessItem): { src?: string; poster?: string } {
  if (item.src) return { src: item.src, poster: item.poster };
  const clip = item.kind === 'video' ? clipFor(item.links) : null;
  return clip ? { src: clip.video, poster: clip.poster } : {};
}

function tileMedia(item: FitnessItem): string {
  const m = mediaOf(item);
  const still = item.kind === 'image' ? m.src : m.poster;
  if (still) return `<img src="${esc(still)}" alt="" loading="lazy" decoding="async">`;
  return `<span class="fi-tile__ph">${esc(fitness.tilePlaceholder[item.kind])}</span>`;
}

function gallery(items: FitnessItem[]): string {
  return items.map((item, i) => `<li class="fi-gal__item"><button class="fi-tile" type="button" data-kind="${item.kind === 'image' ? 'photo' : 'video'}" data-hl="${item.type === 'run'}" aria-haspopup="dialog" aria-label="${esc(fitness.openViewer(item.date, item.title))}" data-act="view" data-arg="${i}">
          <span class="fi-tile__m">${tileMedia(item)}<span class="fi-tile__badge">${esc(kindLabel(item))}</span></span>
          <span class="fi-tile__c"><b>${esc(item.title)}</b><span>${esc(item.date)} · ${esc(fitness.types[item.type])}</span></span>
        </button></li>`).join('');
}

function viewerMedia(item: FitnessItem): string {
  const m = mediaOf(item);
  // Opt-in playback: nothing downloads until the viewer presses play. The clips carry no audio.
  if (m.src && item.kind === 'video') {
    // Phones swap the native controls for a play button and a progress line over the clip,
    // because the viewer's own controls sit along the clip's bottom edge there.
    return `<video src="${esc(m.src)}"${m.poster ? ` poster="${esc(m.poster)}"` : ''} controls playsinline muted preload="none" aria-label="${esc(item.title)}"></video>
          <button class="fi-mm__play" type="button" data-act="view-play" data-playing="false" aria-label="${esc(fitness.playClip)}">${ICON.play}${ICON.pause}</button>
          <span class="fi-mm__bar" aria-hidden="true"><i></i></span>`;
  }
  if (m.src) return `<img src="${esc(m.src)}" alt="${esc(item.alt ?? '')}" decoding="async">`;
  return `<span class="fi-tile__ph fi-mm__ph">${esc(fitness.viewerPlaceholder(item.kind, item.date))}</span>`;
}

/** The viewer's shell: the scrim, the box and Close stay put while Previous / Next swap the inside. */
function viewer(items: FitnessItem[], i: number): string {
  return `<div class="sc-modal" data-scrim>
      <div class="sc-dlg fi-dlg" role="dialog" aria-modal="true" aria-labelledby="fi-dlg-title" tabindex="-1">
        <button class="ibtn sc-dlg__close fi-dlg__close" type="button" aria-label="Close" data-act="view-close">${ICON.close}</button>
        <div class="sc-dlg__in" data-fi-in>${viewerInner(items, i)}</div>
      </div>
    </div>`;
}

function viewerInner(items: FitnessItem[], i: number): string {
  const item = items[i];
  const n = items.length;
  return `<div class="fi-mm w-swap" data-kind="${item.kind === 'image' ? 'photo' : 'video'}">${viewerMedia(item)}</div>
        <div class="sc-dlg__body">
          <div class="w-swap sc-dlg__main">
            <div class="sc-dlg__kick"><span>${esc(item.date)}</span><span>${esc(fitness.types[item.type])}</span><span>${esc(kindLabel(item))}</span></div>
            <h3 class="sc-dlg__t" id="fi-dlg-title">${esc(item.title)}</h3>${item.caption ? `
            <p class="sc-dlg__p">${esc(item.caption)}</p>` : ''}
            <div>
              <p class="sc-dlg__h fi-dlg__h">${esc(fitness.original)}</p>
              <div class="fi-dlg__links">${item.links.map((l) => `<a class="link-u" href="${esc(l.href)}"${linkAttrs(l)}>${esc(l.label)} ↗</a>`).join('')}</div>
            </div>
          </div>
          <div class="sc-dlg__nav fi-dlg__nav">
            <button type="button" data-act="view-step" data-arg="-1"><small>Previous</small><b>${esc(items[(i - 1 + n) % n].title)}</b></button>
            <span class="sc-dlg__count">${i + 1} of ${n}</span>
            <button type="button" data-act="view-step" data-arg="1"><small>Next</small><b>${esc(items[(i + 1) % n].title)}</b></button>
          </div>
        </div>`;
}

function loader(plates: number[]): { total: number; msg: string } {
  const total = fitness.bar + 2 * plates.reduce((a, b) => a + b, 0);
  const msg = total === fitness.target ? fitness.msgGoal : total === fitness.bar ? fitness.msgEmpty : fitness.msgLeft(fitness.target - total);
  return { total, msg };
}
const plateSpans = (plates: number[]): string => plates.map((kg) => `<span class="fi-plate" data-kg="${kg}"><span>${kg}</span></span>`).join('');
function adds(plates: number[]): string {
  const { total } = loader(plates);
  return `${fitness.plates.map((kg) => {
    const off = total + 2 * kg > fitness.target;
    return `<button class="btn" type="button" aria-label="Add a pair of ${kg} kg plates" data-act="plate" data-arg="${kg}"${off ? ' disabled' : ''}>+${kg}</button>`;
  }).join('')}
              <button class="btn" type="button" data-act="undo"${plates.length ? '' : ' disabled'}>${esc(fitness.undo)}</button>
              <button class="btn" type="button" data-act="goal">${esc(fitness.loadGoal)}</button>`;
}

export function markup(): string {
  const items = fitness.items;
  const counts = (k: FitType | 'all'): number => (k === 'all' ? items.length : items.filter((e) => e.type === k).length);
  const empty = loader([]);
  return `${hero('fitness', fitness.title, fitness.sub, fitness.meta, 'fit-title')}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="cs-panel">
        ${runMarkup()}
      </div>
    </figure>

    ${textBlock(fitness.gallery)}
    <figure class="cs-fig">
      <div class="tabs" role="group" aria-label="${esc(fitness.filterAria)}" data-region="filters">${fitness.filters.map((k) =>
    `<button class="tab" type="button"${pressed(k === 'all')} data-act="filter" data-arg="${k}">${esc(k === 'all' ? 'All' : fitness.types[k])} <small>${counts(k)}</small></button>`).join('')}</div>
      <ul class="fi-gal" aria-label="${esc(fitness.galleryAria)}" data-region="gallery">${gallery(items)}</ul>
      <div class="sc-foot fi-foot">
        <div class="sc-foot__l">
          <span class="t-label" aria-live="polite" data-region="count">${esc(fitness.shownOf(items.length, items.length))}</span>
        </div>
        <div class="sc-foot__r">
          <button class="ibtn" type="button" aria-label="${esc(fitness.scrollLeft)}" data-act="scroll" data-arg="-1">${ICON.left}</button>
          <button class="ibtn" type="button" aria-label="${esc(fitness.scrollRight)}" data-act="scroll" data-arg="1">${ICON.right}</button>
        </div>
      </div>
      <div class="fi-social">
        <p class="t-label">${esc(fitness.socialNote)}</p>
        <div class="fi-social__links">${fitness.social.map((l) => `<a class="btn" href="${esc(l.href)}"${linkAttrs(l)}>${esc(l.label)}</a>`).join('')}</div>
      </div>
    </figure>

    ${textBlock(fitness.goal)}
    <figure class="cs-fig">
      <div class="cs-panel">
        <div class="fi-load">
          <div class="fi-load__l">
            <p class="t-label">${esc(fitness.onBar)}</p>
            <p class="fi-total" aria-live="polite" data-region="total">${empty.total}<small>kg</small></p>
            <p class="fi-msg" data-region="msg">${esc(empty.msg)}</p>
          </div>
          <div class="fi-load__r">
            <div class="fi-bar" role="img" aria-label="Bar loaded to ${empty.total} kilograms" data-fi-bar>
              <div class="fi-side fi-side--l" data-region="plates-l"></div>
              <span class="fi-sleeve"></span>
              <span class="fi-gap"></span>
              <span class="fi-sleeve"></span>
              <div class="fi-side" data-region="plates-r"></div>
            </div>
            <div class="fi-adds" role="group" aria-label="${esc(fitness.addAria)}" data-region="adds">${adds([])}</div>
          </div>
        </div>
      </div>
    </figure>

    <div class="cs-text">
      <p class="t-label cs-text__label">${esc(fitness.taekwondo.label)}</p>
      <h3 class="t-h cs-text__h">${esc(fitness.taekwondo.heading)}</h3>
      <div class="cs-text__b">
        <div class="fi-belt" aria-hidden="true"><span class="t-label">${esc(fitness.taekwondo.since)}</span><span class="fi-belt__line"></span></div>
        <p class="t-body tl-x fi-belt__text">${esc(fitness.taekwondo.before)}<a class="link-u" href="#built">${esc(fitness.taekwondo.link)}</a>${esc(fitness.taekwondo.after)}</p>
      </div>
    </div>
  </div>
  <div data-modal-host></div>`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const host = root.querySelector<HTMLElement>('[data-modal-host]');
  let filter: FitType | 'all' = 'all';
  let items = fitness.items;
  let view = -1;
  let modal: ModalHandle | null = null;
  let plates: number[] = [];

  // Run card.
  const replay = initRun(root);

  // Gallery and viewer.
  const openView = (i: number): void => {
    if (!host) return;
    view = i;
    host.innerHTML = viewer(items, view);
    warm(view);
    modal = openModal(host, {
      onClose: () => { view = -1; modal = null; },
      onKey: (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); stepView(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); stepView(-1); }
      },
    });
    syncClip();
  };

  // Phones: the clip fills the viewer with its controls over it, so the native video controls
  // give way to a play / pause button, a tap on the clip and a progress line along its top.
  const phone = window.matchMedia('(max-width: 760px)');
  const clip = (): HTMLVideoElement | null => host?.querySelector<HTMLVideoElement>('.fi-mm video') ?? null;
  const showState = (): void => {
    const v = clip();
    const btn = host?.querySelector<HTMLElement>('[data-act="view-play"]');
    if (!v || !btn) return;
    const playing = !v.paused && !v.ended;
    btn.dataset.playing = String(playing);
    btn.setAttribute('aria-label', playing ? fitness.pauseClip : fitness.playClip);
  };
  const syncClip = (): void => {
    const v = clip();
    if (!v) return;
    v.controls = !phone.matches;
    showState();
  };
  const toggleClip = (): void => {
    const v = clip();
    if (!v) return;
    if (v.paused || v.ended) void v.play().catch(showState);
    else v.pause();
  };
  phone.addEventListener('change', syncClip);
  if (host) {
    // Media events don't bubble, so they're caught on the way down.
    for (const type of ['play', 'pause', 'ended']) host.addEventListener(type, showState, true);
    host.addEventListener('timeupdate', (e) => {
      const v = e.target as HTMLVideoElement;
      const bar = host.querySelector<HTMLElement>('.fi-mm__bar i');
      if (bar && v.duration) bar.style.transform = `scaleX(${v.currentTime / v.duration})`;
    }, true);
    host.addEventListener('click', (e) => {
      if (e.target instanceof HTMLVideoElement && !e.target.controls) toggleClip();
    });
  }
  // As in Film & TV: the next picture is decoded before it is shown, only the inside of the box
  // changes, and the neighbours are warmed up after each step so the next one is instant.
  const decoded = new Map<string, Promise<void>>();
  const decodeStill = (item: FitnessItem): Promise<void> => {
    const m = mediaOf(item);
    const url = item.kind === 'image' ? m.src : m.poster;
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
  const warm = (i: number): void => {
    void decodeStill(items[(i + 1) % items.length]);
    void decodeStill(items[(i - 1 + items.length) % items.length]);
  };
  let stepToken = 0;
  const stepView = (d: number): void => {
    if (view < 0 || !host) return;
    host.querySelectorAll('video').forEach((v) => v.pause());
    const next = (view + d + items.length) % items.length;
    view = next;
    const token = ++stepToken;
    const show = (): void => {
      if (token !== stepToken || view !== next) return;
      const box = host.querySelector<HTMLElement>('[role="dialog"]');
      const hadFocus = host.contains(document.activeElement);
      render(host.querySelector<HTMLElement>('[data-fi-in]'), viewerInner(items, next));
      if (box) box.scrollTop = 0;
      syncClip();
      if (hadFocus && !host.contains(document.activeElement)) box?.focus({ preventScroll: true });
      warm(next);
    };
    // A slow network never holds the step back for long.
    void Promise.race([decodeStill(items[next]), new Promise((r) => window.setTimeout(r, 250))]).then(show);
  };

  // Plate loader.
  const drawBar = (): void => {
    const { total, msg } = loader(plates);
    render(region(root, 'total'), `${total}<small>kg</small>`);
    render(region(root, 'msg'), esc(msg));
    render(region(root, 'plates-l'), plateSpans(plates.slice().reverse()));
    render(region(root, 'plates-r'), plateSpans(plates));
    render(region(root, 'adds'), adds(plates));
    root.querySelector('[data-fi-bar]')?.setAttribute('aria-label', `Bar loaded to ${total} kilograms`);
    // A control that just became disabled (a plate that no longer fits, Undo on an empty
    // bar) can't hold focus: hand it to "Load the goal".
    const adds2 = region(root, 'adds');
    if (adds2 && document.activeElement === document.body) adds2.querySelector<HTMLElement>('[data-act="goal"]')?.focus({ preventScroll: true });
  };

  on(root, 'click', '[data-act]', (el) => {
    const arg = el.dataset.arg ?? '';
    switch (el.dataset.act) {
      case 'replay': replay(); break;
      case 'filter':
        filter = arg as FitType | 'all';
        items = fitness.items.filter((e) => filter === 'all' || e.type === filter);
        root.querySelectorAll<HTMLElement>('[data-act="filter"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.arg === filter)));
        render(region(root, 'gallery'), gallery(items));
        render(region(root, 'count'), esc(fitness.shownOf(items.length, fitness.items.length)));
        { const g = region(root, 'gallery'); if (g) g.scrollLeft = 0; }
        break;
      case 'scroll': {
        const g = region(root, 'gallery');
        g?.scrollBy({ left: Number(arg) * g.clientWidth * 0.8, behavior: reducedMotion() ? 'auto' : 'smooth' });
        break;
      }
      case 'view': openView(Number(arg)); break;
      case 'view-close': modal?.close(); break;
      case 'view-step': stepView(Number(arg)); break;
      case 'view-play': toggleClip(); break;
      case 'plate': {
        const kg = Number(arg);
        if (loader(plates).total + 2 * kg <= fitness.target) { plates = plates.concat(kg); drawBar(); }
        break;
      }
      case 'undo': plates = plates.slice(0, -1); drawBar(); break;
      case 'goal': plates = fitness.goalPlates.slice(); drawBar(); break;
    }
  });
}
