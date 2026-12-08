// Small helpers shared by the 2026 chapter controllers: HTML escaping, delegated events,
// region re-rendering that keeps focus, the copy-link button, the Lagos clock and modals.
// Templates are plain strings built from content.ts, so the same functions write the no-JS
// copy in src/2026/index.html and re-render regions at runtime.

import { site, type Link, type MetaRow, type TextBlock } from './content.js';

const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value: string | number): string => String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]);

/** Joins template pieces; falsy pieces drop out. */
export const join = (parts: (string | false | null | undefined)[]): string => parts.filter(Boolean).join('');

// ---------- shared markup ----------

export const ICON = {
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"></path><path d="M8 7h9v9"></path></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"></path></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg>',
  left: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"></path></svg>',
  right: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"></path></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6L6 18"></path><path d="M6 6l12 12"></path></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 3h5v5"></path><path d="M4 20L21 3"></path><path d="M21 16v5h-5"></path><path d="M15 15l6 6"></path><path d="M4 4l5 5"></path></svg>',
  replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7"></path><path d="M3 4v5h5"></path></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"></path></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"></path></svg>',
};

/** target/rel for a content link. */
export const linkAttrs = (link: Link): string => (link.external ? ' target="_blank" rel="noopener"' : '');
export const pressed = (on: boolean): string => ` aria-pressed="${on}"`;

/** The chapter head: copy-link button, title, subtitle and the optional meta row. */
export function hero(id: string, title: string, sub: string, meta: MetaRow[] = [], titleId = `${id}-title`): string {
  return `<div class="cs-hero">
    <div class="cs-hero__head">
      <div class="cs-kicker"><button class="copy-btn" type="button" data-copy="${esc(id)}"><span aria-live="polite">${esc(site.copyLink)}</span></button></div>
      <h2 class="t-display" id="${esc(titleId)}">${esc(title)}</h2>
      <p class="t-sub">${esc(sub)}</p>
    </div>${meta.length ? `
    <dl class="cs-meta">${meta.map((m) => `<div><dt>${esc(m.k)}</dt><dd>${esc(m.v).replace(/\//g, '/<wbr>')}</dd></div>`).join('')}</dl>` : ''}
  </div>`;
}

/** A label / heading / body block. TL;DR drops the body, or the whole block. */
export function textBlock(block: TextBlock, body?: string): string {
  const all = block.tldrHides === 'block';
  const bodyHtml = body ?? block.body.map((p) => `<p class="t-body">${esc(p)}</p>`).join('');
  return `<div class="cs-text${all ? ' tl-x' : ''}">
      <p class="t-label cs-text__label">${esc(block.label)}</p>
      <h3 class="t-h cs-text__h">${esc(block.heading)}</h3>${bodyHtml ? `
      <div class="cs-text__b${all ? '' : ' tl-x'}">${bodyHtml}</div>` : ''}
    </div>`;
}

/** The "Next" block at the foot of a chapter. */
export function foot(label: string, href: string, text: string, color: string, aside = ''): string {
  return `<div class="cs-foot">
    <div class="cs-foot__next">
      <p class="t-label">${esc(label)}</p>
      <a class="cs-foot__link" href="${esc(href)}" style="--c: ${esc(color)}"><span class="cs-foot__dot" aria-hidden="true"></span>${esc(text)}</a>
    </div>${aside}
  </div>`;
}

// ---------- runtime ----------

export const MONTH_LETTERS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isDesktop = (): boolean => window.matchMedia('(min-width: 1024px)').matches;

/** Calls `handler` for events whose target sits inside an element matching `selector`. */
export function on<K extends keyof HTMLElementEventMap>(
  root: HTMLElement, type: K, selector: string,
  handler: (target: HTMLElement, event: HTMLElementEventMap[K]) => void,
): void {
  root.addEventListener(type, (event) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>(selector);
    if (target && root.contains(target)) handler(target, event);
  });
}

const focusKey = (el: Element | null): string | null => {
  if (!(el instanceof HTMLElement)) return null;
  const { act, arg } = el.dataset;
  return act ? `${act}|${arg ?? ''}` : null;
};

/**
 * Replaces a region's markup. If focus was on a control inside it, the control with the
 * same data-act / data-arg in the new markup takes focus back.
 */
export function render(region: HTMLElement | null, html: string): void {
  if (!region) return;
  const active = document.activeElement;
  const key = region.contains(active) ? focusKey(active) : null;
  region.innerHTML = html;
  if (key) {
    const [act, arg] = key.split('|');
    const next = region.querySelector<HTMLElement>(`[data-act="${CSS.escape(act)}"][data-arg="${CSS.escape(arg)}"]`)
      ?? region.querySelector<HTMLElement>(`[data-act="${CSS.escape(act)}"]`);
    next?.focus({ preventScroll: true });
  }
}

export const region = (root: HTMLElement, name: string): HTMLElement | null => root.querySelector<HTMLElement>(`[data-region="${name}"]`);

/** Djb2 hash, so a section can tell whether its no-JS copy is current. */
export function hash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/**
 * Brings a section's markup up to date with content.ts. The build's no-JS copy carries a
 * data-gen hash of the markup it was written from; if content changed since, re-render.
 */
export function mount(root: HTMLElement, markup: string): void {
  if (root.dataset.gen === hash(markup)) return;
  root.innerHTML = markup;
  root.dataset.gen = hash(markup);
}

export function lagosTime(): string {
  try {
    return new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

/** Keeps every [data-lagos-time] element on the current Lagos time, and turns the footer
 * clock's hands (as the main site's clock.ts does, around the viewBox's centre). */
export function startClock(): void {
  const tick = (): void => {
    const time = lagosTime();
    document.querySelectorAll<Element>('[data-lagos-time]').forEach((el) => {
      if (el.textContent !== time) el.textContent = time;
    });
    const [h, m] = time.split(':').map(Number);
    if (Number.isNaN(h) || Number.isNaN(m)) return;
    const turn = (deg: number): string => `rotate(${deg} 48 48)`;
    document.querySelectorAll('[data-clock-hour]').forEach((el) => el.setAttribute('transform', turn(((h % 12) + m / 60) * 30)));
    document.querySelectorAll('[data-clock-minute]').forEach((el) => el.setAttribute('transform', turn(m * 6)));
  };
  tick();
  window.setInterval(tick, 15000);
  // Controllers that re-render a clock ask for it to be filled straight away.
  document.addEventListener('w26:clock', tick);
}

/** Copy-link buttons: copy …#<id> and say "Link copied" for 2.2s. */
export function initCopyLinks(root: HTMLElement): void {
  const timers = new WeakMap<HTMLElement, number>();
  on(root, 'click', '[data-copy]', (button) => {
    const label = button.querySelector('span') ?? button;
    const url = `${location.href.split('#')[0]}#${button.dataset.copy ?? ''}`;
    const done = (): void => {
      label.textContent = site.linkCopied;
      window.clearTimeout(timers.get(button));
      timers.set(button, window.setTimeout(() => { label.textContent = site.copyLink; }, 2200));
    };
    try {
      navigator.clipboard.writeText(url).then(done, done);
    } catch {
      done();
    }
  });
}

// ---------- modal ----------

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

export interface ModalHandle { close: () => void }

/**
 * Opens a dialog already rendered into `host`: locks page scroll, focuses the dialog, traps
 * Tab, closes on Escape or a scrim click, and returns focus to the opener on close.
 * `onKey` gets the other keys (arrows for prev / next).
 */
export function openModal(host: HTMLElement, opts: { onClose: () => void; onKey?: (event: KeyboardEvent) => void }): ModalHandle {
  const opener = document.activeElement as HTMLElement | null;
  const openerKey = focusKey(opener);
  const root = document.documentElement;
  const scrollbar = window.innerWidth - root.clientWidth;
  root.style.overflow = 'hidden';
  if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
  const dialog = (): HTMLElement | null => host.querySelector<HTMLElement>('[role="dialog"]');
  dialog()?.focus({ preventScroll: true });

  const keydown = (event: KeyboardEvent): void => {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key === 'Tab') {
      const box = dialog();
      if (!box) return;
      const items = Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
      if (!items.length) { event.preventDefault(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || active === box)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && active === last) { event.preventDefault(); first.focus(); }
      return;
    }
    opts.onKey?.(event);
  };
  const scrim = (event: MouseEvent): void => {
    if ((event.target as Element).matches('[data-scrim]')) close();
  };
  host.addEventListener('keydown', keydown);
  host.addEventListener('click', scrim);

  let open = true;
  function close(): void {
    if (!open) return;
    open = false;
    host.removeEventListener('keydown', keydown);
    host.removeEventListener('click', scrim);
    host.querySelectorAll('video').forEach((video) => video.pause());
    root.style.overflow = '';
    root.style.paddingRight = '';
    opts.onClose();
    host.innerHTML = '';
    // The opener may have been re-rendered while the dialog was open: find its successor.
    let target: HTMLElement | null = opener?.isConnected ? opener : null;
    if (!target && openerKey) {
      const [act, arg] = openerKey.split('|');
      target = document.querySelector<HTMLElement>(`[data-act="${CSS.escape(act)}"][data-arg="${CSS.escape(arg)}"]`);
    }
    target?.focus({ preventScroll: true });
  }
  return { close };
}
