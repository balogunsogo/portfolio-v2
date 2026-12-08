// 00 · Opening: the hero year with its record, the Lagos clock and the chapter index.
// From 1024px the chapter list scrolls past a fixed panel: empty until a heading reaches the
// middle of the screen, then that chapter's collage (a chapter with two scenes swaps halfway
// through its stretch), and empty again once the last one has passed.
// Keyboard focus scrolls a row to the middle, so it shows the same way; hover only darkens
// the row. Below 1024px the panel is hidden and the rows are plain links.

import { built, essays, opening, site, type Preview, type Tile } from './content.js';
import { channelFor, media, posterFor } from './media.js';
import { esc, isDesktop, mount, on, reducedMotion, region, render } from './ui.js';

// The 0 of the year is a window onto media from across the page, with no border. Its outline
// is the font's own zero (Neue Montreal, measured in thousandths of an em): a <text> "0" in
// a clipPath, with an ellipse filling its counter. The line box is .8em tall, so the baseline
// sits at 758 (half-leading -200 plus the 958 ascent). Pictures whose edges are as pale as
// the page are skipped, so the zero never loses its outline.
const ZERO = { advance: 622, baseline: 758, cx: 312, cy: 399, rx: 220, ry: 334 };
const CYCLE_MS = 1000;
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

interface State { active: number; scene: number }

/** A tile's picture: its own `img`, or for music and Film & TV the downloaded cover, song
 * art or poster with the tile's title. Without one the tile keeps its colour block (YouTube's
 * channels keep theirs, with the channel's photo: their thumbnails carry their own text). */
function tileArt(preview: Preview, tile: Tile): string | null {
  if (tile.img) return tile.img;
  const music = media().music;
  if (preview.id === 'music') return music?.albums[tile.t]?.artwork ?? music?.tracks[tile.t]?.artwork ?? null;
  if (preview.id === 'screen') return posterFor(tile.t)?.poster ?? null;
  return null;
}

/** Every picture a chapter's collage shows, to load before it appears. */
const sceneArt = (preview: Preview): string[] => preview.scenes.flatMap((sc) => sc.tiles.flatMap((t) => [tileArt(preview, t), preview.id === 'watching' ? channelFor(t.t)?.avatar ?? null : null]).filter((src): src is string => !!src));

function tiles(preview: Preview, scene: number): string {
  const sc = preview.scenes[scene];
  if (!sc) return '';
  return `<div class="op-col">${sc.tiles.map((t) => {
    const src = tileArt(preview, t);
    // A picture-only tile keeps its text for nobody: the whole panel is aria-hidden.
    // A YouTube channel's photo leads its label.
    const avatar = preview.id === 'watching' ? channelFor(t.t)?.avatar : undefined;
    const label = avatar ? `<small class="op-tile__k"><img class="op-tile__av" src="${esc(avatar)}" alt="" decoding="async">${esc(t.k)}</small>` : `<small>${esc(t.k)}</small>`;
    const text = t.kind === 'media' && src ? '' : `${label}<b>${esc(t.t)}</b>`;
    return `<div class="op-tile" data-kind="${t.kind}" data-big="${t.big}" style="grid-column: ${t.c}; grid-row: ${t.r}">
        <div class="op-tile__in" data-art="${!!src}" style="--tb: ${t.bg}; --tf: ${t.fg}">${src ? `<img class="op-tile__img" src="${esc(src)}" alt="" decoding="async">` : ''}${text}</div>
      </div>`;
  }).join('')}</div>`;
}

function aside(state: State): string {
  if (state.active < 0) return '';
  const p = opening.previews[state.active];
  return `<div class="op-fade">
        <div class="op-stage">${tiles(p, state.scene)}</div>
        <p class="t-cap op-cap">${esc(p.scenes[state.scene]?.cap ?? '')}</p>
      </div>`;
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
      <li><a class="op-row" href="#${p.id}" data-op-row="${i}">${esc(p.title)}</a></li>`).join('')}
    </ol>
    <aside class="op-aside" aria-hidden="true"><div class="op-aside__in" data-region="aside">${aside({ active: -1, scene: 0 })}</div></aside>
  </div>`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const state: State = { active: -1, scene: 0 };
  const rows = [...root.querySelectorAll<HTMLElement>('[data-op-row]')];
  const loaded = new Set<number>();

  const draw = (): void => {
    render(region(root, 'aside'), aside(state));
    rows.forEach((row) => { row.dataset.on = String(Number(row.dataset.opRow) === state.active); });
  };
  const preload = (i: number): void => {
    const p = opening.previews[i];
    if (!p || loaded.has(i)) return;
    loaded.add(i);
    sceneArt(p).forEach((src) => { new Image().src = src; });
  };

  // The row whose stretch (its heading down to the next heading) holds the middle of the
  // screen is the active one; in a chapter with several scenes, the stretch is split evenly.
  let frame = 0;
  const update = (): void => {
    frame = 0;
    let active = -1;
    let scene = 0;
    if (isDesktop()) {
      const mid = window.innerHeight / 2;
      rows.forEach((row, i) => {
        const band = (row.parentElement ?? row).getBoundingClientRect();
        if (band.top <= mid && band.bottom > mid) {
          active = i;
          const n = opening.previews[i].scenes.length;
          scene = Math.min(n - 1, Math.floor(((mid - band.top) / band.height) * n));
        }
      });
    }
    if (active >= 0) { preload(active); preload(active + 1); }
    if (active === state.active && scene === state.scene) return;
    state.active = active;
    state.scene = scene;
    draw();
  };
  const queue = (): void => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  // The first reading waits for a frame, so starting up never forces a layout of its own.
  queue();

  // Keyboard focus brings the row to the middle, where scrolling shows its preview.
  // A mouse click is left alone: it follows the link.
  on(root, 'focusin', '[data-op-row]', (row) => {
    if (!isDesktop() || !row.matches(':focus-visible')) return;
    row.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });
  });

  // The zero's pictures: a new one every second while the hero is on screen and the tab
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
