// 05 · Things I built: the grouped project index (no numbers) and the selected project,
// with its top-level description, links out, and prev / next. ← → step through projects
// while focus is inside the chapter's layout. A project's recording plays muted and looped
// while the viewer is on screen, never on its own with reduced motion, and has a
// Pause / Play button; one the person paused stays paused until the project changes.

import { built, chapters, type Project } from './content.js';
import { ICON, esc, foot, hero, linkAttrs, mount, on, pressed, reducedMotion, region, render } from './ui.js';

const total = built.projects.length;

/** The media slot: a recording or picture already on the site, or the placeholder. The
 * toggle stays hidden until the script can drive it. */
function slot(p: Project): string {
  if (p.video) {
    return `<div class="bu-media" data-art="true"><video class="bu-media__v" muted loop playsinline preload="none" poster="${esc(p.video.poster)}" aria-label="${esc(p.media)}" data-bu-video><source src="${esc(p.video.src)}" type="video/mp4"></video>
          <button class="bu-media__toggle" type="button" data-bu-toggle hidden>${esc(built.playVideo)}</button></div>`;
  }
  if (p.image) return `<div class="bu-media" data-art="true"><img class="bu-media__v" src="${esc(p.image)}" alt="${esc(p.media)}" loading="lazy" decoding="async"></div>`;
  return `<div class="bu-media"><p><b>${esc(p.media)}</b>${esc(built.mediaNote)}</p></div>`;
}

function detail(i: number): string {
  const p = built.projects[i];
  const prev = built.projects[(i - 1 + total) % total];
  const next = built.projects[(i + 1) % total];
  return `<div class="bu-ex__head">
          <p class="t-label">${esc(p.group)}</p>
          <h3 class="bu-ex__t" id="bu-ex-title">${esc(p.name)}</h3>
          <p class="t-sub bu-ex__why">${esc(p.why)}</p>
        </div>
        <dl class="bu-ex__meta">${p.meta.map((m) => `<div><dt class="k">${esc(m.k)}</dt><dd>${esc(m.v)}</dd></div>`).join('')}</dl>
        ${slot(p)}${p.links.length ? `
        <div class="bu-links">${p.links.map((l) => `<a href="${esc(l.href)}"${linkAttrs(l)}>${esc(l.label)}${ICON.out}</a>`).join('')}</div>` : ''}
        <div class="bu-nav">
          <button type="button" data-act="step" data-arg="-1"><small>${esc(built.previous)}</small><b>← ${esc(prev.name)}</b></button>
          <button type="button" data-act="step" data-arg="1"><small>${esc(built.next)}</small><b>${esc(next.name)} →</b></button>
        </div>`;
}

export function markup(): string {
  const next = chapters[6];
  return `${hero('built', built.title, built.sub, built.meta)}
  <div class="cs-body">
    <div class="bu-layout" data-bu-layout>
      <nav class="bu-index" aria-label="Projects">${built.groups.map((g) => `
        <div class="bu-group">
          <h3>${esc(g.label)}</h3>
          <ul>${built.projects.map((p, i) => ({ p, i })).filter(({ p }) => p.group === g.name).map(({ p, i }) =>
    `<li><button type="button"${pressed(i === 0)} data-act="project" data-arg="${i}"><span>${esc(p.name)}</span></button></li>`).join('')}</ul>
        </div>`).join('')}
      </nav>
      <article class="bu-ex" aria-labelledby="bu-ex-title">
        <div class="bu-ex__in w-swap" aria-live="polite" data-region="detail">${detail(0)}</div>
      </article>
    </div>
  </div>
  ${foot('Next', `#${next.id}`, next.label, next.next)}`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  let idx = 0;
  const article = region(root, 'detail');
  // Recording playback.
  let visible = false;
  let userPaused = false;
  const video = (): HTMLVideoElement | null => article?.querySelector<HTMLVideoElement>('[data-bu-video]') ?? null;
  const syncToggle = (): void => {
    const v = video();
    const toggle = article?.querySelector<HTMLElement>('[data-bu-toggle]');
    if (!v || !toggle) return;
    toggle.hidden = false;
    toggle.textContent = v.paused ? built.playVideo : built.pauseVideo;
  };
  const autoplay = (): void => {
    const v = video();
    if (!v) return;
    if (visible && !userPaused && !reducedMotion()) v.play().catch(() => syncToggle());
    else if (!visible) v.pause();
    syncToggle();
  };
  const toggleVideo = (): void => {
    const v = video();
    if (!v) return;
    if (v.paused) { userPaused = false; v.play().catch(() => syncToggle()); } else { userPaused = true; v.pause(); }
  };
  article?.addEventListener('play', syncToggle, true);
  article?.addEventListener('pause', syncToggle, true);
  if (article) new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; autoplay(); }, { threshold: 0.25 }).observe(article);
  syncToggle();
  on(root, 'click', '[data-bu-toggle]', toggleVideo);
  on(root, 'click', '[data-bu-video]', toggleVideo);

  const go = (i: number): void => {
    idx = (i + total) % total;
    video()?.pause();
    userPaused = false;
    render(article, detail(idx));
    autoplay();
    // Replay the swap: the region itself carries the animation.
    if (article) { article.classList.remove('w-swap'); void article.offsetWidth; article.classList.add('w-swap'); }
    root.querySelectorAll<HTMLElement>('[data-act="project"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.arg) === idx)));
  };
  on(root, 'click', '[data-act]', (el) => {
    if (el.dataset.act === 'project') go(Number(el.dataset.arg));
    else if (el.dataset.act === 'step') go(idx + Number(el.dataset.arg));
  });
  root.querySelector<HTMLElement>('[data-bu-layout]')?.addEventListener('keydown', (e) => {
    if ((e.target as Element).tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
  });
}
