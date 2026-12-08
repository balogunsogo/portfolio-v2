// "2026, in retrospect": boots the page shell (top bar, chapter rail, TL;DR, copy links,
// the Lagos clock) and each chapter's controller. Every chapter works without the others,
// and without JavaScript the page shows each chapter's first state.

import { config } from './config.js';
import { initCopyLinks, startClock } from './ui.js';
import * as opening from './opening.js';
import * as music from './music.js';
import * as watching from './watching.js';
import * as screen from './screen.js';
import * as fitness from './fitness.js';
import * as built from './built.js';
import * as work from './work.js';
import * as writing from './writing.js';
import * as rabbitHoles from './rabbit-holes.js';
import * as closing from './closing.js';

const CHAPTERS: [string, { init: (root: HTMLElement) => void }][] = [
  ['opening', opening], ['music', music], ['watching', watching], ['screen', screen], ['fitness', fitness],
  ['built', built], ['work', work], ['writing', writing], ['rabbit-holes', rabbitHoles], ['closing', closing],
];

function initDraft(): void {
  if (config.status === 'live') document.querySelector('meta[name="robots"][data-draft]')?.remove();
}

/** The top bar hides while scrolling down past 240px and comes back on the way up. */
function initTopBar(bar: HTMLElement): void {
  let lastY = window.scrollY;
  let hidden = false;
  let frame = 0;
  const update = (): void => {
    frame = 0;
    const y = window.scrollY;
    const next = y > 240 && y > lastY + 4 ? true : (y < lastY - 4 || y <= 240 ? false : hidden);
    lastY = y;
    if (next !== hidden) {
      hidden = next;
      bar.dataset.hidden = String(hidden);
    }
  };
  window.addEventListener('scroll', () => { if (!frame) frame = requestAnimationFrame(update); }, { passive: true });
  // Keyboard users tabbing into a hidden bar get it back.
  bar.addEventListener('focusin', () => { hidden = false; bar.dataset.hidden = 'false'; });
}

/** The rail marks the chapter that crosses a line 40% down the viewport. */
function initRail(rail: HTMLElement): void {
  const marks = Array.from(rail.querySelectorAll<HTMLElement>('[data-rail-mark]'));
  const links = Array.from(rail.querySelectorAll<HTMLAnchorElement>('[data-rail-link]'));
  const set = (id: string): void => {
    marks.forEach((m) => { m.dataset.on = String(m.dataset.railMark === id); });
    links.forEach((a) => {
      if (a.dataset.railLink === id) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) set(e.target.id); });
  }, { rootMargin: '-40% 0px -60% 0px' });
  CHAPTERS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
}

/** Starts a chapter once; a failure leaves its no-JS copy in place and the others working. */
function start(id: string, chapter: { init: (root: HTMLElement) => void }, section: HTMLElement): void {
  if (section.dataset.started) return;
  section.dataset.started = 'true';
  try {
    chapter.init(section);
  } catch (error) {
    console.error(`2026: the ${id} chapter failed to start`, error);
  }
  // A controller that re-rendered a clock gets it filled straight away.
  document.dispatchEvent(new Event('w26:clock'));
}

/** The opening starts at once. Every other chapter's first state is already in the HTML, so its
 * controller starts when the chapter comes within a screen of the viewport (or something in it
 * takes focus), which keeps the work at load to what's on screen. */
function startChapters(): void {
  const later: [HTMLElement, string, { init: (root: HTMLElement) => void }][] = [];
  CHAPTERS.forEach(([id, chapter], i) => {
    const section = document.getElementById(id);
    if (!section) return;
    if (i === 0 || !('IntersectionObserver' in window)) start(id, chapter, section);
    else later.push([section, id, chapter]);
  });
  if (!later.length) return;
  const byEl = new Map(later.map(([section, id, chapter]) => [section as Element, () => start(id, chapter, section)]));
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      byEl.get(e.target)?.();
    });
  }, { rootMargin: '100% 0px' });
  later.forEach(([section]) => {
    io.observe(section);
    section.addEventListener('focusin', () => { io.unobserve(section); byEl.get(section)?.(); }, { once: true });
  });
}

function boot(): void {
  initDraft();
  startChapters();
  const shell = document.querySelector<HTMLElement>('[data-w26]');
  if (shell) initCopyLinks(shell);
  const bar = document.querySelector<HTMLElement>('[data-top-bar]');
  if (bar) initTopBar(bar);
  const rail = document.querySelector<HTMLElement>('[data-rail]');
  if (rail) initRail(rail);
  startClock();
}

boot();
