// 07 · Writing: the essays, newest first, with the selected one's date, reading time,
// summary, topics and a link to it on the main site. On desktop it works like the chapter list
// under the hero: the title on the middle line of the screen is the one shown, in a card held there;
// pressing or tabbing to a title scrolls it to the middle. Below desktop a press picks one.

import { essays, longDate, writing, writingHead } from './content.js';
import { esc, hero, isDesktop, mount, on, pressed, reducedMotion, region, render } from './ui.js';

const about = (minutes: number): string => `${minutes} min read`;

function read(i: number): string {
  const e = essays[i];
  return `<article class="wr-read w-swap" aria-live="polite">
        <p class="t-label">${esc(longDate(e.date))} · ${esc(about(e.minutes))}</p>
        <h3 class="wr-read__h">${esc(e.title)}</h3>
        <p class="t-body">${esc(e.body)}</p>
        <div class="wr-tags">${e.topics.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        <a class="link-u wr-read__link" href="${esc(writing.essayUrl(e.slug))}" target="_blank" rel="noopener">${esc(writing.read)}</a>
      </article>`;
}

export function markup(): string {
  return `${hero('writing', writing.title, writingHead.sub, writingHead.meta, 'write-title')}
  <div class="cs-body">
    <div class="wr-index">
      <ol class="wr-list" aria-label="${esc(writing.listAria)}">${essays.map((e, i) =>
    `<li><button type="button"${pressed(i === 0)} data-act="essay" data-arg="${i}"><span class="t">${esc(e.title)}</span><span class="d">${esc(longDate(e.date))} · ${esc(about(e.minutes))}</span></button></li>`).join('')}</ol>
      <div class="wr-read-slot"><div class="wr-read-slot__in" data-region="read">${read(0)}</div></div>
    </div>
  </div>`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  let idx = 0;
  const buttons = [...root.querySelectorAll<HTMLElement>('[data-act="essay"]')];
  const pick = (i: number): void => {
    if (i === idx) return;
    idx = i;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.arg) === i)));
    render(region(root, 'read'), read(i));
  };
  const centre = (el: HTMLElement): void => el.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' });

  // The essay whose stretch (its title down to the next title) holds the middle of the screen is
  // the one shown. Outside the list the card fades out, as the chapter list's panel empties, so it
  // never sits over the intro above or the chapter below.
  const slot = root.querySelector<HTMLElement>('.wr-read-slot');
  const items = buttons.map((b) => b.parentElement ?? b);
  let frame = 0;
  const update = (): void => {
    frame = 0;
    if (!isDesktop()) { slot?.removeAttribute('data-on'); return; }
    const mid = window.innerHeight / 2;
    const i = items.findIndex((li) => { const r = li.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    // The card's height changes with the essay, so it also leaves before it would cross into the
    // next chapter.
    const card = root.querySelector<HTMLElement>('.wr-read');
    const fits = !card || card.getBoundingClientRect().bottom <= root.getBoundingClientRect().bottom;
    slot?.setAttribute('data-on', String(i >= 0 && fits));
    if (i >= 0) pick(i);
  };
  const queue = (): void => { if (!frame) frame = requestAnimationFrame(update); };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();

  on(root, 'click', '[data-act="essay"]', (el) => (isDesktop() ? centre(el) : pick(Number(el.dataset.arg))));
  on(root, 'focusin', '[data-act="essay"]', (el) => {
    if (!isDesktop()) pick(Number(el.dataset.arg));
    else if (el.matches(':focus-visible')) centre(el);
  });
}
