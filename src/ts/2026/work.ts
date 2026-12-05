// 06 · Work & learning: one combined control, the year timeline of milestones, with the
// selected milestone's detail below it. There is no research section, by design.

import { chapters, work } from './content.js';
import { esc, foot, hero, mount, on, region, render } from './ui.js';

const fill = (month: number): string => (((month - 1) / 12) * 100).toFixed(2);

function pins(current: number): string {
  return work.milestones.map((m) => `<button class="wo-ms__b" type="button" aria-pressed="${m.month === current}" aria-label="${esc(`${m.when}: ${m.title}`)}" data-act="milestone" data-arg="${m.month}" style="grid-column: ${m.col}">
          <span class="wo-ms__dot" aria-hidden="true"></span>
          <span class="wo-ms__when">${esc(m.when)}</span>
          <span class="wo-ms__short">${esc(m.short)}</span>
        </button>`).join('');
}

function detail(month: number): string {
  const m = work.milestones.find((x) => x.month === month) ?? work.milestones[0];
  return `<div class="wo-detail w-swap">
        <div class="wo-detail__h">
          <p class="t-label">${esc(m.when)}</p>
          <p class="t-h wo-detail__title">${esc(m.title)}</p>
          <p class="t-label wo-detail__sub">${esc(m.sub)}</p>
        </div>
        <div class="wo-detail__b">
          <p class="t-body">${esc(m.body)}</p>
          <div class="wo-tags">${m.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        </div>
      </div>`;
}

export function markup(): string {
  const next = chapters[7];
  const d = work.dayJob;
  return `${hero('work', work.title, work.sub, work.meta)}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="g12 wo-ms" role="group" aria-label="${esc(work.timelineAria)}">
        <span class="wo-ms__fill" aria-hidden="true" style="width: ${fill(work.first)}%" data-wo-fill></span>
        <span class="t-label wo-ms__end wo-ms__end--start" aria-hidden="true">${esc(work.start)}</span>
        <span class="t-label wo-ms__end wo-ms__end--end" aria-hidden="true">${esc(work.end)}</span>
        ${pins(work.first)}
      </div>
      <div aria-live="polite" data-region="detail">${detail(work.first)}</div>
      <p class="t-cap cs-fig__cap">${esc(work.caption)}</p>
    </figure>

    <div class="cs-text">
      <p class="t-label cs-text__label">${esc(d.label)}</p>
      <h3 class="t-h cs-text__h">${esc(d.heading)}</h3>
      <div class="cs-text__b tl-x">
        <p class="t-body">${esc(d.body)}</p>
        <p class="t-body">${esc(d.before)}<a class="link-u" href="${esc(d.link.href)}" target="_blank" rel="noopener">${esc(d.link.label)}</a>${esc(d.after)}</p>
      </div>
    </div>
  </div>
  ${foot('Next', `#${next.id}`, next.label, next.next)}`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  let current = work.first;
  on(root, 'click', '[data-act="milestone"]', (el) => {
    const month = Number(el.dataset.arg);
    if (month === current) return;
    current = month;
    root.querySelectorAll<HTMLElement>('[data-act="milestone"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.arg) === month)));
    const bar = root.querySelector<HTMLElement>('[data-wo-fill]');
    if (bar) bar.style.width = `${fill(month)}%`;
    render(region(root, 'detail'), detail(month));
  });
}
