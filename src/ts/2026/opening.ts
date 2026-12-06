// 00 · Opening: the hero year with its record, the Lagos clock and the chapter index.
// Hovering or focusing a row previews that chapter (a card, then a moving collage). On a
// touch screen wide enough to show the preview, the first tap previews and the second
// follows the link. Below 1024px the preview is hidden and a tap just follows the link.

import { built, essays, opening, site, type Preview, type Tile } from './content.js';
import { media, posterFor } from './media.js';
import { esc, isDesktop, mount, on, reducedMotion, region, render } from './ui.js';

// The 0 of the year is a window onto media from across the page, with no border. Its outline
// is the font's own zero (Neue Montreal, measured in thousandths of an em): a <text> "0" in
// a clipPath, with an ellipse filling its counter. The line box is .8em tall, so the baseline
// sits at 758 (half-leading -200 plus the 958 ascent). Pictures whose edges are as pale as
// the page are skipped, so the zero never loses its outline.
const ZERO = { advance: 622, baseline: 758, cx: 312, cy: 399, rx: 220, ry: 334 };
const CYCLE_MS = 2000;
/** The picture the markup starts on: dark, so the zero reads at once. */
const FIRST = 'M$NEY Live in London';

/** Pictures for the window, one group per chapter: album and song covers, posters, project
 * stills and essay stills. Artist photos are left out: their licences need a credit. */
function windowGroups(): string[][] {
  const music = media().music;
  const albums = Object.entries(music?.albums ?? {}).sort(([a], [b]) => Number(b === FIRST) - Number(a === FIRST)).map(([, m]) => m);
  const covers = [...albums, ...Object.values(music?.tracks ?? {})]
    .map((m) => m?.artwork).filter((src): src is string => !!src);
  const posters = Object.values(media().screen?.titles ?? {}).map((p) => p?.poster).filter((src): src is string => !!src);
  const projects = built.projects.map((p) => p.video?.poster ?? p.image).filter((src): src is string => !!src);
  const stills = essays.map((e) => e.image).filter((src): src is string => !!src);
  return [covers, posters, projects, stills].filter((g) => g.length);
}

/** Shuffles each group, then takes one from each in turn, so two pictures from the same
 * chapter rarely follow each other. The first picture stays where the markup put it. */
function windowOrder(first: string): string[] {
  const seen = new Set([first]);
  const groups = windowGroups().map((g) => g.filter((src) => !seen.has(src) && !!seen.add(src)).sort(() => Math.random() - 0.5));
  const out = [first];
  for (let i = 0; groups.some((g) => i < g.length); i++) groups.forEach((g) => { if (i < g.length) out.push(g[i]); });
  return out;
}

/** True when a picture's edge, where it meets the page inside the zero, is mostly pale:
 * sampled on an oval near the edge of the zero's crop, on a small canvas. */
function paleEdge(img: HTMLImageElement): boolean {
  const size = 48;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx || !img.naturalWidth) return false;
  // The slice crop the <image> uses: the zero's 622:800 box, centred.
  const box = ZERO.advance / 800;
  const ratio = img.naturalWidth / img.naturalHeight;
  const [sw, sh] = ratio > box ? [img.naturalHeight * box, img.naturalHeight] : [img.naturalWidth, img.naturalWidth / box];
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, size, size);
  let data: Uint8ClampedArray;
  try { data = ctx.getImageData(0, 0, size, size).data; } catch { return false; }
  let pale = 0;
  const n = 64;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const x = Math.round(size / 2 + Math.cos(a) * size * 0.42);
    const y = Math.round(size / 2 + Math.sin(a) * size * 0.46);
    const o = (y * size + x) * 4;
    if (0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2] > 190) pale++;
  }
  return pale / n > 0.3;
}

function zeroWindow(): string {
  const first = windowGroups()[0]?.[0] ?? '';
  const img = (on: boolean): string => `<image class="op-win__img" href="${esc(on ? first : '')}" width="${ZERO.advance}" height="800" preserveAspectRatio="xMidYMid slice" data-on="${on && !!first}"></image>`;
  return `<svg class="op-win" viewBox="0 0 ${ZERO.advance} 800" aria-hidden="true" focusable="false">
          <defs><clipPath id="op-zero"><text x="0" y="${ZERO.baseline}" font-size="1000">0</text><ellipse cx="${ZERO.cx}" cy="${ZERO.cy}" rx="${ZERO.rx}" ry="${ZERO.ry}"></ellipse></clipPath></defs>
          <g clip-path="url(#op-zero)">${img(true)}${img(false)}</g>
        </svg>`;
}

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
        <button class="op-disc" type="button" data-paused="false" data-disc aria-label="${esc(opening.discStop)}">${zeroWindow()}</button>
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

  // The zero's pictures: a new one every 2 seconds while the hero is on screen and the tab
  // is visible. Reduced motion starts paused; the button pauses and plays either way.
  const disc = root.querySelector<HTMLElement>('[data-disc]');
  const imgs = disc ? [...disc.querySelectorAll<SVGImageElement>('.op-win__img')] : [];
  if (disc && imgs.length === 2) {
    const order = windowOrder(imgs[0].getAttribute('href') ?? '');
    let k = 0;
    let front = 0;
    let timer = 0;
    let inView = true;
    let playing = !reducedMotion();
    const running = (): boolean => playing && inView && !document.hidden && order.length > 1;
    const schedule = (): void => {
      window.clearTimeout(timer);
      if (running()) timer = window.setTimeout(step, CYCLE_MS);
    };
    const step = (): void => {
      if (order.length < 2) return;
      k = (k + 1) % order.length;
      const src = order[k];
      const pre = new Image();
      pre.onerror = () => { order.splice(k, 1); k -= 1; step(); };
      pre.onload = () => {
        // A pale-edged picture would leave the zero without an outline: drop it, try the next.
        if (paleEdge(pre)) { order.splice(k, 1); k -= 1; step(); return; }
        const back = imgs[1 - front];
        back.setAttribute('href', src);
        back.dataset.on = 'true';
        imgs[front].dataset.on = 'false';
        front = 1 - front;
        schedule();
      };
      pre.src = src;
    };
    const label = (): void => {
      disc.dataset.paused = String(!playing);
      disc.setAttribute('aria-label', playing ? opening.discStop : opening.discSpin);
    };
    label();
    new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; schedule(); }).observe(disc);
    document.addEventListener('visibilitychange', schedule);
    on(root, 'click', '[data-disc]', () => {
      playing = !playing;
      label();
      schedule();
    });
  }
}
