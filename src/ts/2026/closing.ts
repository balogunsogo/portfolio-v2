// 09 · Recap: the headline figures, the 2026 calendar (weeks start on Monday, built from
// Date) with its detail panel, and the footer. Moments are picked by click, not hover, so
// touch and keyboard work the same; prev / next steps through every moment in order.

import { config } from './config.js';
import { MONTHS, isoParts, longDate, recap, recapRows, site, type Moment } from './content.js';
import { ICON, esc, foot, linkAttrs, mount, on, reducedMotion, region, render } from './ui.js';

const YEAR = Number(site.year);

/** All moments in date order, with "This recap" added from config when it falls in the year. */
function moments(): Moment[] {
  const list = recap.moments.slice();
  if (config.recapDate) {
    const p = isoParts(config.recapDate);
    if (p.year === YEAR) list.push({ month: p.month, day: p.day, ...recap.thisRecap });
  }
  return list
    .map((m, i) => ({ m, i }))
    .sort((a, b) => (a.m.month - b.m.month) || ((a.m.day ?? 0) - (b.m.day ?? 0)) || (a.i - b.i))
    .map(({ m }) => m);
}
const EV = moments();

function cells(month: number, selected: number): string {
  const first = (new Date(YEAR, month, 1).getDay() + 6) % 7;
  const days = new Date(YEAR, month + 1, 0).getDate();
  const out: string[] = [];
  for (let i = 0; i < first; i++) out.push('<span class="cl-day"></span>');
  for (let d = 1; d <= days; d++) {
    const k = EV.findIndex((e) => e.month === month && e.day === d);
    out.push(k < 0
      ? `<span class="cl-day">${d}</span>`
      : `<button class="cl-ev" type="button" data-k="${EV[k].kind}" aria-pressed="${k === selected}" aria-label="${esc(`${d} ${MONTHS[month]}: ${EV[k].text}`)}" data-act="moment" data-arg="${k}">${d}</button>`);
  }
  return out.join('');
}

function months(selected: number): string {
  return MONTHS.map((name, m) => {
    const mk = EV.findIndex((e) => e.month === m && e.day === null);
    const head = mk >= 0
      ? `<button class="cl-month__h" type="button" data-ev="true" aria-pressed="${mk === selected}" aria-label="${esc(`${name}: ${EV[mk].text}`)}" data-act="moment" data-arg="${mk}">${esc(name.slice(0, 3))}</button>`
      : `<p class="cl-month__h">${esc(name.slice(0, 3))}</p>`;
    return `<div class="cl-month" data-cl-month="${mk}" data-on="${mk >= 0 && mk === selected}">
            ${head}
            <div class="cl-days">${recap.weekdays.map((w) => `<span class="cl-wd" aria-hidden="true">${w}</span>`).join('')}${cells(m, selected)}</div>
          </div>`;
  }).join('');
}

function detail(i: number): string {
  const e = EV[i];
  const external = e.href.charAt(0) !== '#';
  return `<div class="cl-detail__in w-swap" aria-live="polite">
            <p class="cl-detail__date">${esc(e.day ? `${e.day} ${MONTHS[e.month]}` : MONTHS[e.month])}</p>
            <p class="cl-detail__t">${esc(e.text)}</p>
            <a class="cl-detail__link" href="${esc(e.href)}"${linkAttrs({ label: e.go, href: e.href, external })}><span>${esc(e.go)}</span>${ICON.arrow}</a>
          </div>`;
}

export function markup(): string {
  const aside = `
    <div class="cs-foot__aside">
      <div class="cs-foot__meta">
        <svg class="w-clock" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
          <circle class="w-clock__face" cx="48" cy="48" r="47.5"></circle>
          <text class="w-clock__readout" x="25" y="48" data-lagos-time>--:--</text>
          <text class="w-clock__readout" x="71" y="48">GMT+1</text>
          <line class="w-clock__hand w-clock__hand--hour" x1="48" y1="48" x2="48" y2="24" data-clock-hour></line>
          <line class="w-clock__hand" x1="48" y1="48" x2="48" y2="8" data-clock-minute></line>
          <circle class="w-clock__pivot" cx="48" cy="48" r="2.5"></circle>
        </svg>
        <p class="sr-only">${esc(site.place)} · <span data-lagos-time></span> GMT+1</p>
      </div>
      <nav aria-label="${esc(site.elsewhere)}"><ul class="cs-foot__links" role="list">${site.footLinks.map((l) => `<li><a href="${esc(l.href)}"${linkAttrs(l)}>${esc(l.label)}</a></li>`).join('')}</ul></nav>
    </div>`;
  return `<div class="cs-hero">
    <div class="cs-hero__head">
      <h2 class="t-display" id="close-title">${esc(recap.title)}</h2>${config.asOf ? `
      <p class="t-label">${esc(`${site.asOfLabel} ${longDate(config.asOf)}.`)}</p>` : ''}
    </div>
  </div>
  <div class="cs-body">
    <nav class="cl-index" aria-label="${esc(recap.indexAria)}">${recapRows.map((r) => `
      <a class="cl-row" href="${esc(r.href)}" style="--c: ${r.c}"><span class="v">${esc(r.v)}</span><span class="l">${esc(r.l)}</span></a>`).join('')}
    </nav>
    <div class="cs-section">
      <div class="cs-text cs-text--baseline">
        <p class="t-label cs-text__label">${esc(recap.calendar.label)}</p>
        <h3 class="t-h cs-text__h">${esc(recap.calendar.heading)}</h3>
        <p class="t-body cs-text__b">${esc(recap.calendar.body[0])}</p>
      </div>
      <div class="cl-cal">
        <div class="cl-months" data-region="months">${months(0)}</div>
        <div class="cl-detail">
          <div class="cl-legend" aria-hidden="true">${recap.legend.map(([k, label]) => `<span class="cl-key"${k === 'date' ? '' : ` data-k="${k}"`}>${esc(label)}</span>`).join('')}</div>
          <div data-region="detail">${detail(0)}</div>
          <div class="cl-detail__nav">
            <button class="ibtn" type="button" aria-label="${esc(recap.prev)}" data-act="step" data-arg="-1">${ICON.left}</button>
            <button class="ibtn" type="button" aria-label="${esc(recap.next)}" data-act="step" data-arg="1">${ICON.right}</button>
          </div>
        </div>
      </div>
    </div>
  </div>
  ${foot(recap.startAgain, '#top', recap.backToTop, '#FF6A2A', aside)}`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  let current = 0;
  const pick = (k: number): void => {
    const j = (k + EV.length) % EV.length;
    if (j === current) return;
    current = j;
    root.querySelectorAll<HTMLElement>('[data-act="moment"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.arg) === j)));
    root.querySelectorAll<HTMLElement>('[data-cl-month]').forEach((m) => { m.dataset.on = String(Number(m.dataset.clMonth) === j); });
    render(region(root, 'detail'), detail(j));
    showMonth(j);
  };
  // Below desktop the months scroll sideways: when the arrows reach a date in a month that isn't
  // fully in view, the row (never the page) slides that month to the left edge, where it snaps.
  const showMonth = (k: number): void => {
    const row = region(root, 'months');
    const month = row?.querySelector(`[data-act="moment"][data-arg="${k}"]`)?.closest<HTMLElement>('.cl-month');
    if (!row || !month || row.scrollWidth <= row.clientWidth) return;
    const r = row.getBoundingClientRect();
    const m = month.getBoundingClientRect();
    if (m.left >= r.left && m.right <= r.right) return;
    const pad = parseFloat(getComputedStyle(row).scrollPaddingLeft) || 0;
    row.scrollTo({ left: row.scrollLeft + m.left - r.left - pad, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };
  on(root, 'click', '[data-act]', (el) => {
    if (el.dataset.act === 'moment') pick(Number(el.dataset.arg));
    else if (el.dataset.act === 'step') pick(current + Number(el.dataset.arg));
  });
}
