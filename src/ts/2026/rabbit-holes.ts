// 08 · Rabbit holes: a matching game. Topics on the left, where each went on the right (in
// another order), and the visitor joins them: drag from one side to the other with a mouse, or
// press one on each side (touch, pen and keyboard). Each topic joins one outcome and each outcome
// one topic; a new join replaces the old. A join's wire and dots say whether it matches. One pair,
// `rabbit.cue`, starts joined as a cue and can't be changed. A match fills the detail strip,
// whose link opens the outcome. Escape drops a half-made join; Start again clears the rest.
// Below 1024px the map is a single list: pressing a topic opens its note in place.

import { rabbit } from './content.js';
import { ICON, esc, hero, isDesktop, mount, on, region, render } from './ui.js';

const ROW = 10;
const CUE = rabbit.cue;
const total = rabbit.holes.length;
type Side = 'in' | 'out';
/** joins[topic] = the outcome (by topic index) it's joined to, or null. */
type Joins = (number | null)[];

const y = (row: number): number => row * ROW + ROW / 2;
const curve = (y1: number, x2: number, y2: number, x1 = 0): string => `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`;
const wire = (i: number, j: number): string => curve(y(i), 100, y(rabbit.outOrder.indexOf(j)));

function wires(joins: Joins): string {
  return joins.map((j, i) => {
    if (j === null) return '';
    const state = j === i ? 'ok' : 'miss';
    return `<path class="ra-wire__base" vector-effect="non-scaling-stroke" d="${wire(i, j)}" data-state="${state}"></path>${state === 'ok'
      ? `<path class="ra-wire__flow" vector-effect="non-scaling-stroke" d="${wire(i, j)}"></path>` : ''}`;
  }).join('');
}

function note(i: number): string {
  const h = rabbit.holes[i];
  return `<div class="ra-row__note"><p>${esc(h.text)}</p><a href="${esc(h.href)}">${esc(h.became)} <span aria-hidden="true">→</span></a></div>`;
}

function detail(i: number): string {
  const h = rabbit.holes[i];
  return `<div class="ra-detail w-swap">
          <div class="ra-detail__head"><span class="ra-tag">${esc(h.kind)}</span><h3>${esc(h.title)}</h3></div>
          <div class="ra-detail__body">
            <p>${esc(h.text)}</p>
            <a class="ra-detail__link" href="${esc(h.href)}"><span>${esc(rabbit.open + h.became)}</span>${ICON.arrow}</a>
          </div>
        </div>`;
}

const start = (): Joins => rabbit.holes.map((_, i) => (i === CUE ? CUE : null));
const count = (joins: Joins): number => joins.filter((j, i) => j === i).length;

export function markup(): string {
  const joins = start();
  const st = (i: number): string => (i === CUE ? ' data-state="ok"' : '');
  const lock = (i: number): string => (i === CUE ? ' data-cue' : '');
  return `${hero('rabbit-holes', rabbit.title, rabbit.sub, [], 'rabbit-title')}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="cs-panel">
        <div class="ra-map" data-ra-map>
          <p class="t-label ra-map__head">${esc(rabbit.inHead)}</p>
          <p class="t-label ra-map__head ra-map__head--out">${esc(rabbit.outHead)}</p>
          <ul class="ra-col ra-col--in" role="list">${rabbit.holes.map((h, i) => `
            <li class="ra-row" data-ra-row="in" data-arg="${i}"${st(i)}${i === CUE ? ' data-open' : ''}>
              <button class="ra-row__btn" type="button" aria-pressed="false" data-ra-join="in" data-arg="${i}"${lock(i)}>
                <span class="ra-row__name">${esc(h.name)}</span><span class="ra-row__meta">${esc(h.tools)}</span>
              </button>
              <div data-ra-note="${i}">${i === CUE ? note(i) : ''}</div>
            </li>`).join('')}
          </ul>
          <svg class="ra-wire" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
            <g data-ra-wires>${wires(joins)}</g>
            <path class="ra-wire__temp" vector-effect="non-scaling-stroke" d="" data-ra-temp></path>
          </svg>
          <ul class="ra-col ra-col--out" role="list">${rabbit.outOrder.map((i) => {
    const h = rabbit.holes[i];
    return `
            <li class="ra-row ra-row--out" data-ra-row="out" data-arg="${i}"${st(i)}>
              <button class="ra-row__btn" type="button" aria-pressed="false" data-ra-join="out" data-arg="${i}"${lock(i)}><span class="ra-row__name">${esc(h.became)}</span><span class="ra-row__meta">${esc(h.what)}</span></button>
            </li>`;
  }).join('')}
          </ul>
        </div>
        <div class="ra-bar">
          <p class="ra-bar__count" data-ra-count>${esc(rabbit.matched(count(joins), total))}</p>
          <button class="btn ra-bar__reset" type="button" data-ra-reset hidden>${esc(rabbit.reset)}</button>
        </div>
        <p class="sr-only" aria-live="polite" data-ra-say></p>
        <div data-region="detail">${detail(CUE)}</div>
      </div>
      <p class="t-cap cs-fig__cap">${esc(rabbit.caption)}<span class="ra-cap-game"> ${esc(rabbit.captionGame)}</span></p>
    </figure>
  </div>`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const map = root.querySelector<HTMLElement>('[data-ra-map]');
  const svg = root.querySelector<SVGSVGElement>('.ra-wire');
  const temp = root.querySelector<SVGPathElement>('[data-ra-temp]');
  const say = root.querySelector<HTMLElement>('[data-ra-say]');
  const reset = root.querySelector<HTMLButtonElement>('[data-ra-reset]');
  if (!map || !svg || !temp) return;

  let joins = start();
  let armed: { side: Side; i: number } | null = null;
  let shown = CUE;

  const draw = (): void => {
    const into = new Map<number, number>();
    joins.forEach((j, i) => { if (j !== null) into.set(j, i); });
    root.querySelectorAll<HTMLElement>('[data-ra-row]').forEach((row) => {
      const side = row.dataset.raRow as Side;
      const i = Number(row.dataset.arg);
      const other = side === 'in' ? joins[i] : into.get(i);
      const isArmed = armed?.side === side && armed.i === i;
      row.dataset.state = isArmed ? 'armed' : other === undefined || other === null ? '' : other === i ? 'ok' : 'miss';
      row.querySelector('button')?.setAttribute('aria-pressed', String(isArmed));
    });
    map.dataset.armed = armed ? armed.side : '';
    const g = svg.querySelector('[data-ra-wires]');
    if (g) g.innerHTML = wires(joins);
    const n = count(joins);
    const c = root.querySelector('[data-ra-count]');
    if (c) c.textContent = rabbit.matched(n, total);
    if (reset) reset.hidden = joins.every((j, i) => i === CUE || j === null);
  };
  const tell = (text: string): void => { if (say) say.textContent = text; };

  const join = (i: number, j: number): void => {
    if (i === CUE || j === CUE) return;
    joins = joins.map((v, k) => (k === i ? j : v === j ? null : v));
    armed = null;
    draw();
    tell(rabbit.joined(rabbit.holes[i].name, rabbit.holes[j].became, i === j));
    if (i === j) render(region(root, 'detail'), detail(i));
  };
  const arm = (side: Side, i: number): void => {
    if (armed && armed.side !== side) { join(side === 'in' ? i : armed.i, side === 'in' ? armed.i : i); return; }
    armed = armed?.side === side && armed.i === i ? null : { side, i };
    draw();
    tell(armed ? rabbit.picked(side === 'in' ? rabbit.holes[i].name : rabbit.holes[i].became) : rabbit.cancelled);
  };
  const disarm = (): void => { if (armed) { armed = null; draw(); tell(rabbit.cancelled); } };

  // Below desktop the map is a list: a topic opens its note in place.
  const openNote = (i: number): void => {
    if (i === shown) return;
    shown = i;
    root.querySelectorAll<HTMLElement>('[data-ra-note]').forEach((slot) => {
      slot.innerHTML = Number(slot.dataset.raNote) === i ? note(i) : '';
      slot.parentElement?.toggleAttribute('data-open', Number(slot.dataset.raNote) === i);
    });
  };

  let dragged = false;
  on(root, 'click', '[data-ra-join]', (el) => {
    if (dragged) { dragged = false; return; }
    const side = el.dataset.raJoin as Side;
    const i = Number(el.dataset.arg);
    if (!isDesktop()) { if (side === 'in') openNote(i); return; }
    if (i !== CUE) arm(side, i);
  });
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && armed) { e.stopPropagation(); disarm(); } });
  reset?.addEventListener('click', () => {
    joins = start();
    armed = null;
    draw();
    render(region(root, 'detail'), detail(CUE));
    tell(rabbit.matched(count(joins), total));
  });

  // Mouse and pen: drag from a row on one side to a row on the other. A wire follows the
  // pointer from the row's dot. Touch scrolls the page instead, and joins by pressing.
  const point = (x: number, yy: number): [number, number] => {
    const r = svg.getBoundingClientRect();
    return [((x - r.left) / r.width) * 100, ((yy - r.top) / r.height) * 60];
  };
  let drag: { side: Side; i: number; x: number; y: number; moved: boolean } | null = null;
  map.addEventListener('pointerdown', (e) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('[data-ra-join]');
    if (!btn || btn.hasAttribute('data-cue') || e.pointerType === 'touch' || e.button !== 0 || !isDesktop()) return;
    drag = { side: btn.dataset.raJoin as Side, i: Number(btn.dataset.arg), x: e.clientX, y: e.clientY, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.moved) { drag.moved = true; map.dataset.dragging = 'true'; armed = { side: drag.side, i: drag.i }; draw(); }
    const [px, py] = point(e.clientX, e.clientY);
    const row = drag.side === 'in' ? drag.i : rabbit.outOrder.indexOf(drag.i);
    temp.setAttribute('d', drag.side === 'in' ? curve(y(row), px, py) : curve(y(row), px, py, 100));
  });
  window.addEventListener('pointerup', (e) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    if (!d.moved) return;
    dragged = true;
    setTimeout(() => { dragged = false; }, 0);
    temp.setAttribute('d', '');
    delete map.dataset.dragging;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLButtonElement>('[data-ra-join]');
    const side = target?.dataset.raJoin as Side | undefined;
    if (target && !target.hasAttribute('data-cue') && side && side !== d.side) {
      const j = Number(target.dataset.arg);
      join(d.side === 'in' ? d.i : j, d.side === 'in' ? j : d.i);
    } else disarm();
  });
}
