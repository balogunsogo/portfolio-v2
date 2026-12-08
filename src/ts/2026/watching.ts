// 02 · YouTube (id "watching"): the TV panel (five channels, up / down and list buttons, ↑ / ↓ while the
// panel has focus, a static flash on change), the interests ticker, the
// daily rhythm and the two quiz questions. Each channel shows its photo and its three latest
// uploads (thumbnails opening on YouTube, from media.youtube.json).

import { watching } from './content.js';
import { channelFor } from './media.js';
import { ICON, esc, hero, mount, on, pressed, region, render, textBlock } from './ui.js';

interface State { ch: number; guesses: (number | null)[] }

/** The channel's three latest uploads as thumbnails, each opening on YouTube; the
 * placeholder stays until media.youtube.json has them. */
function videos(name: string): string {
  const m = channelFor(name);
  if (!m?.videos.length) return `<div class="wa-slot-video"><p class="t-label wa-slot-video__text">${esc(watching.videoSlot(name))}</p></div>`;
  return `<div class="wa-vids">
              <p class="t-label wa-vids__label">${esc(watching.latest)}</p>
              <div class="wa-vids__grid">${m.videos.map((v) => `<a class="wa-vid" href="${esc(v.url)}" target="_blank" rel="noopener" aria-label="${esc(watching.watchVideo(v.title))}"><img src="${esc(v.thumb)}" alt="" width="640" height="360" loading="lazy" decoding="async"></a>`).join('')}</div>
            </div>`;
}

function screenView(ch: number): string {
  const c = watching.channels[ch];
  const m = channelFor(c.name);
  return `<div class="w-swap wa-show">
            ${videos(c.name)}
            <p class="wa-name">${m ? `<img class="wa-avatar" src="${esc(m.avatar)}" alt="" width="240" height="240" loading="lazy" decoding="async">` : ''}<span>${esc(c.name)}</span></p>${c.top ? `
            <span class="wa-badge">${esc(watching.badge)}</span>` : ''}
            <p class="wa-open"><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(watching.openChannel)}</a></p>
          </div>`;
}

function slots(now: number): string {
  return watching.slots.map(([name, text], i) => `<div class="wa-slot"${i === now ? ' data-now="true"' : ''}>
          <p class="t-label wa-slot__head"><span>${esc(name)}</span><span>${i === now ? esc(watching.now) : ''}</span></p>
          <p class="t-mid wa-slot__text">${esc(text)}</p>
        </div>`).join('');
}

function quiz(qi: number, guess: number | null): string {
  const q = watching.quiz[qi];
  const answered = guess !== null;
  const result = !answered ? watching.quizIdle : (guess === q.a ? watching.quizRight : watching.quizWrong) + watching.quizAnswer(q.opts[q.a]);
  return `<p class="t-mid">${esc(q.q)}</p>
          <div class="tabs" role="group" aria-label="${esc(q.q)}">${q.opts.map((label, oi) => {
    const state = !answered ? 'idle' : oi === q.a ? 'right' : oi === guess ? 'wrong' : 'other';
    return `<button class="btn wa-quiz__opt" type="button"${pressed(answered && oi === guess)} data-state="${state}" data-act="guess" data-arg="${qi}:${oi}">${esc(label)}</button>`;
  }).join('')}</div>
          <p class="t-label" aria-live="polite">${esc(result)}</p>`;
}

const lagosHour = (): number => {
  try {
    return parseInt(new Date().toLocaleString('en-GB', { timeZone: 'Africa/Lagos', hour: '2-digit', hour12: false }), 10);
  } catch {
    return 12;
  }
};
const slotFor = (hour: number): number => (hour >= 5 && hour < 12 ? 0 : hour >= 12 && hour < 18 ? 1 : 2);
const rhythmBody = (slot: number | null): string => `<p class="t-body">${esc(watching.rhythm.body[0].replace('{slot}', slot === null ? '…' : watching.slots[slot][0].toLowerCase()))}</p>`;

export function markup(): string {
  return `${hero('watching', watching.title, watching.sub, watching.meta, 'watch-title')}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="cs-panel">
        <div class="wa-tv" data-wa-tv>
          <div class="wa-screen">
            <span class="wa-static" aria-hidden="true" data-wa-static></span>
            <div aria-live="polite" class="wa-screen__in" data-region="screen">${screenView(0)}</div>
          </div>
          <div class="wa-remote">
            <div class="wa-remote__btns">
              <button class="ibtn" type="button" aria-label="Previous channel" data-act="step" data-arg="-1">${ICON.up}</button>
              <button class="ibtn" type="button" aria-label="Next channel" data-act="step" data-arg="1">${ICON.down}</button>
            </div>
            <ol class="wa-chlist" aria-label="Top channels">${watching.channels.map((c, i) =>
    `<li><button type="button"${pressed(i === 0)} data-act="channel" data-arg="${i}"><span>${esc(c.name)}</span></button></li>`).join('')}</ol>
          </div>
        </div>
      </div>
      <p class="t-cap cs-fig__cap">${esc(watching.tvCaption)}</p>
    </figure>

    <div class="wa-ticker" aria-label="${esc(watching.interestsLabel)}">
      <div class="wa-ticker__in">${watching.interests.map((t) => `<span>${esc(t)}</span>`).join('')}${watching.interests.map((t) => `<span class="wa-dup" aria-hidden="true">${esc(t)}</span>`).join('')}</div>
    </div>

    ${textBlock(watching.rhythm, `<div data-region="rhythm">${rhythmBody(null)}</div>`)}
    <div class="wa-day w-rv" data-region="slots">${slots(-1)}</div>

    ${textBlock(watching.quizText)}
    <div class="g12 wa-quiz">${watching.quiz.map((_, qi) => `
      <div class="wa-quiz__q w-rv" data-region="quiz-${qi}">${quiz(qi, null)}</div>`).join('')}
    </div>
  </div>`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const s: State = { ch: 0, guesses: watching.quiz.map(() => null) };
  const flash = root.querySelector<HTMLElement>('[data-wa-static]');
  let flashes = 0;

  // Every channel name shares one size: the largest at which each name's longest word fits the
  // screen (Mrwhosetheboss sets it on a phone). Names with spaces still wrap. Each name is
  // measured in the current one's place; the photo is sized in em, so it scales with the name.
  const fitName = (): void => {
    const name = root.querySelector<HTMLElement>('[data-region="screen"] .wa-name');
    const text = name?.querySelector('span');
    if (!name || !text) return;
    name.style.fontSize = '';
    const shown = text.textContent;
    let scale = 1;
    for (const c of watching.channels) {
      text.textContent = c.name;
      if (name.scrollWidth > name.clientWidth) scale = Math.min(scale, name.clientWidth / name.scrollWidth);
    }
    text.textContent = shown;
    if (scale < 1) name.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(name).fontSize) * scale)}px`;
  };
  const screen = region(root, 'screen');
  if (screen && 'ResizeObserver' in window) {
    let lastWidth = 0;
    new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width !== lastWidth) { lastWidth = width; fitName(); }
    }).observe(screen);
  }
  void document.fonts?.ready.then(fitName);

  const go = (i: number): void => {
    const n = watching.channels.length;
    s.ch = (i + n) % n;
    render(region(root, 'screen'), screenView(s.ch));
    fitName();
    root.querySelectorAll<HTMLElement>('[data-act="channel"]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.arg) === s.ch)));
    if (flash) {
      flashes++;
      flash.dataset.flash = flashes % 2 ? 'a' : 'b';
    }
  };

  on(root, 'click', '[data-act]', (el) => {
    const arg = el.dataset.arg ?? '';
    if (el.dataset.act === 'step') go(s.ch + Number(arg));
    else if (el.dataset.act === 'channel') go(Number(arg));
    else if (el.dataset.act === 'guess') {
      const [qi, oi] = arg.split(':').map(Number);
      s.guesses[qi] = oi;
      render(region(root, `quiz-${qi}`), quiz(qi, oi));
    }
  });
  root.querySelector<HTMLElement>('[data-wa-tv]')?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); go(s.ch + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); go(s.ch - 1); }
  });

  // Daily rhythm: which part of the day it is in Lagos.
  const slot = slotFor(lagosHour());
  render(region(root, 'rhythm'), rhythmBody(slot));
  render(region(root, 'slots'), slots(slot));
}
