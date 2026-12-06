// 00 · Opening: the hero year with its record, the Lagos clock and the chapter index.
// Hovering or focusing a row previews that chapter (a card, then a moving collage). On a
// touch screen wide enough to show the preview, the first tap previews and the second
// follows the link. Below 1024px the preview is hidden and a tap just follows the link.

import { opening, site, type Preview, type Tile } from './content.js';
import { media, posterFor } from './media.js';
import { esc, isDesktop, mount, on, region, render } from './ui.js';

interface State { hover: number; phase: number }

/** A tile's picture: its own `img`, or for music and Film & TV the downloaded cover, song
 * art or poster with the tile's title. Without one the tile keeps its colour block. */
function tileArt(preview: Preview, tile: Tile): string | null {
  if (tile.img) return tile.img;
  const music = media().music;
  if (preview.id === 'music') return music?.albums[tile.t]?.artwork ?? music?.tracks[tile.t]?.artwork ?? null;
  if (preview.id === 'screen') return posterFor(tile.t)?.poster ?? null;
  return null;
}

function tiles(preview: Preview, phase: number): string {
  const scene = preview.scenes[phase - 1];
  if (!scene) return '';
  return `<div class="op-col">${scene.tiles.map((t, i) => {
    const fx = ((i * 7) % 9) - 4;
    const fy = ((i * 5) % 11) - 5;
    const fr = (((i % 3) - 1) * 0.6).toFixed(1);
    const fd = (-(i * 0.9)).toFixed(1);
    const pd = (i * 0.06).toFixed(2);
    const src = tileArt(preview, t);
    return `<div class="op-tile" data-kind="${t.kind}" data-big="${t.big}" style="grid-column: ${t.c}; grid-row: ${t.r}; --fx: ${fx}px; --fy: ${fy}px; --fr: ${fr}deg; --fd: ${fd}s; --pd: ${pd}s">
        <div class="op-tile__in" data-art="${!!src}" style="--tb: ${t.bg}; --tf: ${t.fg}">${src ? `<img class="op-tile__img" src="${esc(src)}" alt="" decoding="async">` : ''}<small${t.kind === 'clip' ? ' class="op-clipdot"' : ''}>${esc(t.k)}</small><b>${esc(t.t)}</b></div>
      </div>`;
  }).join('')}</div>`;
}

function aside(state: State): string {
  if (state.hover < 0) {
    return `<div class="op-clock">
        <p class="t-label">${esc(opening.clockLabel)}</p>
        <p class="op-time" data-lagos-time></p>
        <p class="t-cap">${esc(opening.hint)}</p>
      </div>`;
  }
  const p = opening.previews[state.hover];
  const steps = [0, ...p.scenes.map((_, i) => i + 1)];
  const cap = state.phase === 0 ? opening.more : p.scenes[state.phase - 1]?.cap ?? '';
  return `<div class="op-stage">${state.phase === 0 ? `
        <div class="op-prev w-swap" style="--pbg: ${p.bg}; --pfg: ${p.fg}">
          <span class="op-prev__title">${esc(p.title)}</span>
          <div><p class="op-prev__v">${esc(p.v)}</p><p class="op-prev__l">${esc(p.l)}</p></div>
        </div>` : tiles(p, state.phase)}
      </div>
      <div class="op-steps">${steps.map((i) => `<i data-on="${i === state.phase}"></i>`).join('')}</div>
      <p class="t-cap op-cap">${esc(cap)}</p>`;
}

export function markup(): string {
  return `<div class="cs-hero">
    <div class="cs-hero__head">
      <p class="t-label">${esc(opening.label)}</p>
      <h1 class="op-year" id="op-title">
        <span class="sr-only">${esc(opening.title)}</span>
        <span class="op-digit" style="--i: 0" aria-hidden="true">${site.year[0]}</span>
        <button class="op-disc" type="button" data-paused="false" data-disc aria-label="${esc(opening.discStop)}"><i aria-hidden="true"></i></button>
        <span class="op-digit" style="--i: 2" aria-hidden="true">${site.year[2]}</span>
        <span class="op-digit" style="--i: 3" aria-hidden="true">${site.year[3]}</span>
      </h1>
      <p class="t-sub op-sub">${esc(site.tagline)}</p>
    </div>
  </div>
  <div class="op-index">
    <ol class="op-list" aria-label="${esc(opening.listAria)}" data-op-list>${opening.previews.map((p, i) => `
      <li><a class="op-row" href="#${p.id}" style="--c: ${p.dot}" data-op-row="${i}"><span>${esc(p.title)}</span><span class="d" aria-hidden="true"></span></a></li>`).join('')}
    </ol>
    <aside class="op-aside" aria-hidden="true" data-region="aside">${aside({ hover: -1, phase: 0 })}</aside>
  </div>`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const state: State = { hover: -1, phase: 0 };
  const list = root.querySelector<HTMLElement>('[data-op-list]');
  let delay = 0;
  let cycle = 0;
  let lastPointer = '';

  const draw = (): void => {
    render(region(root, 'aside'), aside(state));
    root.querySelectorAll<HTMLElement>('[data-op-row]').forEach((row) => {
      row.dataset.on = String(Number(row.dataset.opRow) === state.hover);
    });
    document.dispatchEvent(new CustomEvent('w26:clock'));
  };
  const stop = (): void => { window.clearTimeout(delay); window.clearInterval(cycle); };
  const preview = (i: number): void => {
    if (state.hover === i) return;
    stop();
    state.hover = i;
    state.phase = 0;
    draw();
    const count = opening.previews[i].scenes.length;
    delay = window.setTimeout(() => {
      state.phase = 1;
      draw();
      if (count > 1) cycle = window.setInterval(() => { state.phase = state.phase >= count ? 1 : state.phase + 1; draw(); }, 3000);
    }, 1400);
  };
  const clear = (): void => {
    stop();
    if (state.hover === -1) return;
    state.hover = -1;
    state.phase = 0;
    draw();
  };

  // A tap also fires mouseover and (on Android) focus: leave those to the click handler.
  const byTouch = (): boolean => lastPointer === 'touch' || lastPointer === 'pen';
  on(root, 'mouseover', '[data-op-row]', (row) => { if (!byTouch()) preview(Number(row.dataset.opRow)); });
  on(root, 'focusin', '[data-op-row]', (row) => { if (!byTouch()) preview(Number(row.dataset.opRow)); });
  list?.addEventListener('mouseleave', () => { if (!list.contains(document.activeElement)) clear(); });
  list?.addEventListener('focusout', (event) => { if (!list.contains(event.relatedTarget as Node | null)) clear(); });
  list?.addEventListener('pointerdown', (event) => { lastPointer = event.pointerType; });
  on(root, 'click', '[data-op-row]', (row, event) => {
    const i = Number(row.dataset.opRow);
    if (byTouch() && isDesktop() && state.hover !== i) {
      event.preventDefault();
      preview(i);
    }
    lastPointer = '';
  });

  on(root, 'click', '[data-disc]', (disc) => {
    const paused = disc.dataset.paused !== 'true';
    disc.dataset.paused = String(paused);
    disc.setAttribute('aria-label', paused ? opening.discSpin : opening.discStop);
  });
}
