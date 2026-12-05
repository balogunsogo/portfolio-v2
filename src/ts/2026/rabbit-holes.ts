// 08 · Rabbit holes: the map. Topics on the left, where each went on the right (in another
// order, so the curves cross), joined by SVG curves. Hovering or focusing either side lights
// that pair; pressing a topic selects it for the detail strip; an outcome is a link.
// Below 1024px the map is a single list: pressing a topic opens its note in place.

import { chapters, rabbit } from './content.js';
import { ICON, esc, foot, hero, mount, on, pressed, region, render } from './ui.js';

const ROW = 10;
const wire = (i: number): string => {
  const y1 = i * ROW + ROW / 2;
  const y2 = rabbit.outOrder.indexOf(i) * ROW + ROW / 2;
  return `M0 ${y1} C50 ${y1} 50 ${y2} 100 ${y2}`;
};

function note(i: number): string {
  const h = rabbit.holes[i];
  return `<div class="ra-row__note"><p>${esc(h.text)}</p><a href="${esc(h.href)}">${esc(h.became)} <span aria-hidden="true">→</span></a></div>`;
}

function detail(i: number): string {
  const h = rabbit.holes[i];
  return `<div class="ra-detail w-swap" aria-live="polite">
          <div class="ra-detail__head"><span class="ra-tag">${esc(h.kind)}</span><h3>${esc(h.title)}</h3></div>
          <div class="ra-detail__body">
            <p>${esc(h.text)}</p>
            <a class="ra-detail__link" href="${esc(h.href)}"><span>${esc(rabbit.open + h.became)}</span>${ICON.arrow}</a>
          </div>
        </div>`;
}

export function markup(): string {
  const next = chapters[9];
  const lit = (i: number): string => ` data-on="${i === 0}" data-dim="${i !== 0}"`;
  return `${hero('rabbit-holes', rabbit.title, rabbit.sub, [], 'rabbit-title')}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="cs-panel">
        <div class="ra-map" data-ra-map>
          <p class="t-label ra-map__head">${esc(rabbit.inHead)}</p>
          <p class="t-label ra-map__head ra-map__head--out">${esc(rabbit.outHead)}</p>
          <ul class="ra-col ra-col--in" role="list">${rabbit.holes.map((h, i) => `
            <li class="ra-row" data-ra-hole="${i}"${lit(i)}>
              <button class="ra-row__btn" type="button"${pressed(i === 0)} data-act="hole" data-arg="${i}" data-ra-hover="${i}">
                <span class="ra-row__name">${esc(h.name)}</span><span class="ra-row__meta">${esc(h.tools)}</span>
              </button>
              <div data-ra-note="${i}">${i === 0 ? note(i) : ''}</div>
            </li>`).join('')}
          </ul>
          <svg class="ra-wire" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true">
            ${rabbit.holes.map((_, i) => `<path class="ra-wire__base" vector-effect="non-scaling-stroke" d="${wire(i)}" data-ra-wire="${i}" data-on="${i === 0}"></path>`).join('')}
            ${rabbit.holes.map((_, i) => `<path class="ra-wire__flow" vector-effect="non-scaling-stroke" d="${wire(i)}" data-ra-wire="${i}" data-on="${i === 0}"></path>`).join('')}
          </svg>
          <ul class="ra-col ra-col--out" role="list">${rabbit.outOrder.map((i) => {
    const h = rabbit.holes[i];
    return `
            <li class="ra-row ra-row--out" data-ra-hole="${i}"${lit(i)}>
              <a class="ra-row__btn" href="${esc(h.href)}" data-ra-hover="${i}"><span class="ra-row__name">${esc(h.became)}</span><span class="ra-row__meta">${esc(h.what)}</span></a>
            </li>`;
  }).join('')}
          </ul>
        </div>
        <div data-region="detail">${detail(0)}</div>
      </div>
      <p class="t-cap cs-fig__cap">${esc(rabbit.caption)}</p>
    </figure>
  </div>
  ${foot('Next', `#${next.id}`, next.label, next.next)}`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  let sel = 0;
  let hover: number | null = null;
  const map = root.querySelector<HTMLElement>('[data-ra-map]');

  const light = (): void => {
    const focus = hover ?? sel;
    root.querySelectorAll<HTMLElement>('[data-ra-hole]').forEach((row) => {
      const on2 = Number(row.dataset.raHole) === focus;
      row.dataset.on = String(on2);
      row.dataset.dim = String(!on2);
    });
    root.querySelectorAll<SVGElement>('[data-ra-wire]').forEach((path) => { path.dataset.on = String(Number(path.dataset.raWire) === focus); });
  };
  const select = (i: number): void => {
    if (i === sel) return;
    sel = i;
    root.querySelectorAll<HTMLElement>('[data-act="hole"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.arg) === i)));
    root.querySelectorAll<HTMLElement>('[data-ra-note]').forEach((slot) => { slot.innerHTML = Number(slot.dataset.raNote) === i ? note(i) : ''; });
    render(region(root, 'detail'), detail(i));
    light();
  };
  const hoverTo = (i: number | null): void => { if (hover !== i) { hover = i; light(); } };

  on(root, 'click', '[data-act="hole"]', (el) => select(Number(el.dataset.arg)));
  on(root, 'mouseover', '[data-ra-hover]', (el) => hoverTo(Number(el.dataset.raHover)));
  on(root, 'focusin', '[data-ra-hover]', (el) => hoverTo(Number(el.dataset.raHover)));
  map?.addEventListener('mouseleave', () => { if (!map.contains(document.activeElement)) hoverTo(null); });
  map?.addEventListener('focusout', (e) => { if (!map.contains(e.relatedTarget as Node | null)) hoverTo(null); });
}
