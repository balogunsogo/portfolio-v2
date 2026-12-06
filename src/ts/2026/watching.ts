// 02 · YouTube (id "watching"): the TV panel (five channels, up / down and list buttons, ↑ / ↓ while the
// panel has focus, a static flash on change), the interests ticker, the eras slider, the
// daily rhythm and the two quiz questions. Each channel shows its photo and its three latest
// uploads (thumbnails opening on YouTube, from media.youtube.json).

import { watching } from './content.js';
import { channelFor } from './media.js';
import { ICON, MONTH_LETTERS, esc, hero, mount, on, pressed, region, render, textBlock } from './ui.js';
import { MONTHS } from './content.js';

interface State { ch: number; month: number; guesses: (number | null)[] }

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
            <p class="wa-name">${m ? `<img class="wa-avatar" src="${esc(m.avatar)}" alt="" width="240" height="240" decoding="async">` : ''}<span>${esc(c.name)}</span></p>${c.top ? `
            <span class="wa-badge">${esc(watching.badge)}</span>` : ''}
            <p class="wa-open"><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(watching.openChannel)}</a></p>
          </div>`;
}

const nearestEra = (month: number): number => watching.eraList.reduce((best, e) =>
  (Math.abs(e.month - month) < Math.abs(watching.eraList[best].month - month) ? watching.eraList.indexOf(e) : best), 0);

function era(i: number): string {
  const e = watching.eraList[i];
  return `<div class="wa-era w-swap">
          <div class="wa-era__t">
            <p class="t-label">${esc(MONTHS[e.month - 1])} 2026</p>
            <p class="wa-era__title">${esc(e.title)}</p>
          </div>
          <ul class="wa-era__l">${e.items.map((it) => `<li>${esc(it)}</li>`).join('')}</ul>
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
  const first = watching.eraList[0];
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

    ${textBlock(watching.eras)}
    <figure class="cs-fig">
      <div class="cs-panel">
        <div aria-live="polite" data-region="era">${era(0)}</div>
      </div>
      <div class="wa-range">
        <input class="range wa-range__input" type="range" min="1" max="12" step="1" value="${first.month}" aria-label="Month" aria-valuetext="${esc(`${MONTHS[first.month - 1]}: ${first.title}`)}" data-wa-month>
        <div class="wa-months" aria-hidden="true">${MONTH_LETTERS.map((l, i) =>
    `<span class="wa-m" data-wa-m="${i + 1}" data-era="${watching.eraList.some((e) => e.month === i + 1)}" data-on="${i + 1 === first.month}">${l}</span>`).join('')}</div>
      </div>
    </figure>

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
  const s: State = { ch: 0, month: watching.eraList[0].month, guesses: watching.quiz.map(() => null) };
  const flash = root.querySelector<HTMLElement>('[data-wa-static]');
  const range = root.querySelector<HTMLInputElement>('[data-wa-month]');
  let flashes = 0;

  const go = (i: number): void => {
    const n = watching.channels.length;
    s.ch = (i + n) % n;
    render(region(root, 'screen'), screenView(s.ch));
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

  // Eras: the slider moves by month and snaps the card to the nearest era.
  range?.addEventListener('input', () => {
    const before = nearestEra(s.month);
    s.month = Number(range.value);
    const now = nearestEra(s.month);
    const e = watching.eraList[now];
    range.setAttribute('aria-valuetext', `${MONTHS[e.month - 1]}: ${e.title}`);
    root.querySelectorAll<HTMLElement>('[data-wa-m]').forEach((m) => { m.dataset.on = String(Number(m.dataset.waM) === e.month); });
    if (now !== before) render(region(root, 'era'), era(now));
  });

  // Daily rhythm: which part of the day it is in Lagos.
  const slot = slotFor(lagosHour());
  render(region(root, 'rhythm'), rhythmBody(slot));
  render(region(root, 'slots'), slots(slot));
}
