// 04 · Fitness & sports: the running PR card (replay and scrub), the gallery with its type
// filter and viewer modal, the deadlift plate loader and the Taekwondo note. Gallery tiles
// come from content.fitness.items; an item without `src` shows its placeholder.

import { chapters, fitness, type FitnessItem, type FitType } from './content.js';
import { ICON, esc, foot, hero, linkAttrs, mount, on, openModal, pressed, reducedMotion, region, render, textBlock, type ModalHandle } from './ui.js';

const RUN_STEPS = Math.round(fitness.run.km * 100);

/** A point along the oval track (the SVG's 400 × 260 viewBox), f from 0 to 1. */
function point(f: number): [number, number] {
  const r = 106, sx = 140, arc = Math.PI * r, P = 2 * sx + 2 * arc;
  let d = (((f % 1) + 1) % 1) * P;
  if (d < sx) return [130 + d, 24];
  d -= sx;
  if (d < arc) { const a = -Math.PI / 2 + d / r; return [270 + r * Math.cos(a), 130 + r * Math.sin(a)]; }
  d -= arc;
  if (d < sx) return [270 - d, 236];
  d -= sx;
  const a = Math.PI / 2 + d / r;
  return [130 + r * Math.cos(a), 130 + r * Math.sin(a)];
}

function runAt(step: number): { clock: string; km: string; dash: number; x: string; y: string } {
  const secs = Math.round((step / RUN_STEPS) * fitness.run.seconds);
  const f = step / RUN_STEPS;
  const [x, y] = point(f * 0.999);
  return { clock: `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`, km: (step / 100).toFixed(2), dash: Math.round(f * 1000), x: x.toFixed(1), y: y.toFixed(1) };
}

const kindLabel = (item: FitnessItem): string => fitness.kindLabel[item.kind];

function tileMedia(item: FitnessItem): string {
  const still = item.kind === 'image' ? item.src : item.poster;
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
  if (item.src && item.kind === 'video') {
    return `<video src="${esc(item.src)}"${item.poster ? ` poster="${esc(item.poster)}"` : ''} controls playsinline preload="metadata"></video>`;
  }
  if (item.src) return `<img src="${esc(item.src)}" alt="${esc(item.alt ?? '')}" decoding="async">`;
  return `<span class="fi-tile__ph fi-mm__ph">${esc(fitness.viewerPlaceholder(item.kind, item.date))}</span>`;
}

function viewer(items: FitnessItem[], i: number): string {
  const item = items[i];
  const n = items.length;
  return `<div class="sc-modal" data-scrim>
      <div class="sc-dlg fi-dlg" role="dialog" aria-modal="true" aria-labelledby="fi-dlg-title" tabindex="-1">
        <button class="ibtn sc-dlg__close fi-dlg__close" type="button" aria-label="Close" data-act="view-close">${ICON.close}</button>
        <div class="fi-mm w-swap" data-kind="${item.kind === 'image' ? 'photo' : 'video'}">${viewerMedia(item)}</div>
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
            <button type="button" data-act="view-step" data-arg="-1"><small>Previous</small><b>← ${esc(items[(i - 1 + n) % n].title)}</b></button>
            <span class="sc-dlg__count">${i + 1} of ${n}</span>
            <button type="button" data-act="view-step" data-arg="1"><small>Next</small><b>${esc(items[(i + 1) % n].title)} →</b></button>
          </div>
        </div>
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
  const run = runAt(RUN_STEPS);
  const next = chapters[5];
  const items = fitness.items;
  const counts = (k: FitType | 'all'): number => (k === 'all' ? items.length : items.filter((e) => e.type === k).length);
  const empty = loader([]);
  return `${hero('fitness', fitness.title, fitness.sub, fitness.meta, 'fit-title')}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="cs-panel">
        <div class="panel-head">
          <p class="t-label">${esc(fitness.run.label)}</p>
          <button class="btn" type="button" data-act="replay">${ICON.replay}${esc(fitness.replay)}</button>
        </div>
        <div class="fi-pr">
          <div class="fi-pr__l">
            <p class="fi-clock" aria-live="off" data-fi-clock>${run.clock}</p>
            <div class="fi-split">
              <div><span class="t-label">${esc(fitness.distance)}</span><b data-fi-km>${run.km} km</b></div>
              <div><span class="t-label">${esc(fitness.pace)}</span><b>${esc(fitness.run.pace)}</b></div>
              <div><span class="t-label">${esc(fitness.finish)}</span><b>${esc(fitness.run.finish)}</b></div>
            </div>
            <label class="t-label fi-scrub" for="fi-km">${esc(fitness.scrub)}</label>
            <input class="range fi-range" id="fi-km" type="range" min="0" max="${RUN_STEPS}" step="1" value="${RUN_STEPS}" aria-valuetext="${run.km} kilometres, ${run.clock}" data-fi-range>
          </div>
          <div class="fi-pr__r">
            <svg class="fi-track" viewBox="0 0 400 260" aria-hidden="true">
              <rect class="lane" x="24" y="24" width="352" height="212" rx="106"></rect>
              <rect class="done" x="24" y="24" width="352" height="212" rx="106" pathLength="1000" style="stroke-dasharray: ${run.dash} 1000" data-fi-done></rect>
              <circle class="fi-runner" cx="${run.x}" cy="${run.y}" r="11" data-fi-runner></circle>
              <text class="fi-track__text" x="200" y="136" text-anchor="middle">${esc(fitness.run.place)}</text>
            </svg>
          </div>
        </div>
      </div>
      <div class="cs-fig__cap fi-runlinks">${fitness.runLinks.map((l) => `<a class="t-label link-u" href="${esc(l.href)}"${linkAttrs(l)}>${esc(l.label)}</a>`).join('')}</div>
    </figure>

    ${textBlock(fitness.gallery)}
    <figure class="cs-fig">
      <div class="tabs" role="group" aria-label="${esc(fitness.filterAria)}" data-region="filters">${fitness.filters.map((k) =>
    `<button class="tab" type="button"${pressed(k === 'all')} data-act="filter" data-arg="${k}">${esc(k === 'all' ? 'All' : fitness.types[k])} <small>${counts(k)}</small></button>`).join('')}</div>
      <ul class="fi-gal" aria-label="${esc(fitness.galleryAria)}" data-region="gallery">${gallery(items)}</ul>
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
  <div data-modal-host></div>
  ${foot('Next', `#${next.id}`, next.label, next.next)}`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const range = root.querySelector<HTMLInputElement>('[data-fi-range]');
  const host = root.querySelector<HTMLElement>('[data-modal-host]');
  let raf = 0;
  let filter: FitType | 'all' = 'all';
  let items = fitness.items;
  let view = -1;
  let modal: ModalHandle | null = null;
  let plates: number[] = [];

  // Run card.
  const showRun = (step: number): void => {
    const r = runAt(step);
    const set = (sel: string, fn: (el: Element) => void): void => { const el = root.querySelector(sel); if (el) fn(el); };
    set('[data-fi-clock]', (el) => { el.textContent = r.clock; });
    set('[data-fi-km]', (el) => { el.textContent = `${r.km} km`; });
    set('[data-fi-done]', (el) => { (el as SVGElement).style.strokeDasharray = `${r.dash} 1000`; });
    set('[data-fi-runner]', (el) => { el.setAttribute('cx', r.x); el.setAttribute('cy', r.y); });
    if (range) {
      range.value = String(step);
      range.setAttribute('aria-valuetext', `${r.km} kilometres, ${r.clock}`);
    }
  };
  range?.addEventListener('input', () => { cancelAnimationFrame(raf); showRun(Number(range.value)); });
  const replay = (): void => {
    cancelAnimationFrame(raf);
    if (reducedMotion()) { showRun(RUN_STEPS); return; }
    const t0 = performance.now();
    const tick = (t: number): void => {
      const p = Math.min(1, (t - t0) / 3300);
      showRun(Math.round(RUN_STEPS * p));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  // Gallery and viewer.
  const openView = (i: number): void => {
    if (!host) return;
    view = i;
    host.innerHTML = viewer(items, view);
    modal = openModal(host, {
      onClose: () => { view = -1; modal = null; },
      onKey: (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); stepView(1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); stepView(-1); }
      },
    });
  };
  const stepView = (d: number): void => {
    if (view < 0 || !host) return;
    host.querySelectorAll('video').forEach((v) => v.pause());
    view = (view + d + items.length) % items.length;
    const hadFocus = host.contains(document.activeElement);
    render(host, viewer(items, view));
    if (hadFocus && !host.contains(document.activeElement)) host.querySelector<HTMLElement>('[role="dialog"]')?.focus({ preventScroll: true });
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
        break;
      case 'view': openView(Number(arg)); break;
      case 'view-close': modal?.close(); break;
      case 'view-step': stepView(Number(arg)); break;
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
