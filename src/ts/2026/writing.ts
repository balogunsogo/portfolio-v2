// 07 · Writing: the essays, newest first, with the selected one's date, reading time,
// summary, topics and a link to it on the main site. Hover, focus or press picks one.

import { chapters, essays, longDate, writing, writingHead } from './content.js';
import { esc, foot, hero, mount, on, pressed, region, render } from './ui.js';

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
  const next = chapters[8];
  return `${hero('writing', writing.title, writingHead.sub, writingHead.meta, 'write-title')}
  <div class="cs-body">
    <div class="wr-index">
      <ol class="wr-list" aria-label="${esc(writing.listAria)}">${essays.map((e, i) =>
    `<li><button type="button"${pressed(i === 0)} data-act="essay" data-arg="${i}"><span class="t">${esc(e.title)}</span><span class="d">${esc(longDate(e.date))} · ${esc(about(e.minutes))}</span></button></li>`).join('')}</ol>
      <div class="wr-read-slot" data-region="read">${read(0)}</div>
    </div>
  </div>
  ${foot('Next', `#${next.id}`, next.label, next.next)}`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  let idx = 0;
  const pick = (i: number): void => {
    if (i === idx) return;
    idx = i;
    root.querySelectorAll<HTMLElement>('[data-act="essay"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.arg) === i)));
    render(region(root, 'read'), read(i));
  };
  on(root, 'click', '[data-act="essay"]', (el) => pick(Number(el.dataset.arg)));
  on(root, 'mouseover', '[data-act="essay"]', (el) => pick(Number(el.dataset.arg)));
  on(root, 'focusin', '[data-act="essay"]', (el) => pick(Number(el.dataset.arg)));
}
