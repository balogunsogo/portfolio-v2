// 01 · Music: listening time (Minutes / Hours / Days) beside the 100-square Asake grid, the
// turntable panel (platform, list, an unnumbered list that swaps the record's art, drag-to-scrub,
// platform-matched links and a 30-second preview player), the genre ladder and share bar,
// the comparison table and the album sleeves.
//
// Artwork (Apple covers, Wikimedia Commons artist photos) is downloaded into
// src/assets/2026/music by scripts/fetch-2026-media.mjs and read through media.ts, so the
// static page carries it too. Previews stream from Apple. Anything unknown keeps its
// placeholder gradient and has no play control.

import { derived, music, type MusicList, type MusicPlatform, type Track } from './content.js';
import { media as allMedia, type Credit, type MusicTrackMedia } from './media.js';
import { ICON, esc, hero, mount, on, pressed, reducedMotion, region, render, textBlock } from './ui.js';

const m = () => allMedia().music;

type Unit = 'min' | 'h' | 'd';
interface State { unit: Unit; platform: MusicPlatform; list: MusicList; idx: number; genre: number; album: number; hoverAlbum: number; tuck: number }

const initial = (): State => ({ unit: 'min', platform: 'spotify', list: 'artists', idx: 0, genre: 0, album: -1, hoverAlbum: -1, tuck: -1 });

const color = (name: string): string => music.colors[name] ?? '#FF6A2A';
function gradient(name: string, i: number): string {
  const c2 = music.artShades[(i + name.length) % music.artShades.length];
  return `radial-gradient(circle at 28% 30%, ${color(name)} 0, transparent 58%), radial-gradient(circle at 76% 72%, ${c2} 0, transparent 62%), linear-gradient(135deg, ${c2}, #120B09)`;
}
const cover = (url: string): string => `url('${url}') center / cover no-repeat`;

/** The real artwork for a row, if it is known: songs by title, albums by name, artists by
 * their photo. */
function artworkFor(list: MusicList, name: string): string | null {
  if (list === 'songs') return m()?.tracks[name]?.artwork ?? null;
  if (list === 'albums') return m()?.albums[name]?.artwork ?? null;
  return m()?.artists[name]?.photo ?? null;
}
const creditFor = (list: MusicList, name: string): Credit | null => (list === 'artists' ? m()?.artists[name]?.credit ?? null : null);
const art = (list: MusicList, name: string, i: number): string => {
  const url = artworkFor(list, name);
  return url ? cover(url) : gradient(name, i);
};
const previewFor = (list: MusicList, name: string): MusicTrackMedia | null => {
  const track = list === 'songs' ? m()?.tracks[name] : null;
  return track?.previewUrl ? track : null;
};

const query = (t: Track): string => `${t.name} ${t.by}`.replace(/ and | ft /g, ' ').trim();
function links(t: Track, platform: MusicPlatform): { label: string; href: string }[] {
  const sp = { label: 'Open in Spotify', href: `https://open.spotify.com/search/${encodeURIComponent(query(t))}` };
  const yt = { label: 'Open in YouTube Music', href: `https://music.youtube.com/search?q=${encodeURIComponent(query(t))}` };
  return platform === 'ytm' ? [yt, sp] : [sp, yt];
}
const listsFor = (p: MusicPlatform): MusicList[] => (p === 'spotify' ? ['artists', 'songs', 'albums'] : ['artists', 'songs']);
const rows = (s: State): Track[] => (s.platform === 'spotify' ? music.data.spotify[s.list] : music.data.ytm[s.list as 'artists' | 'songs']);

function big(unit: Unit, minutes: string): { v: string; u: string } {
  const label = music.units.find((u) => u.key === unit)?.unit ?? '';
  return { v: unit === 'min' ? minutes : unit === 'h' ? derived.hours : derived.days, u: label };
}

/** A grid square: Asake squares show a different Asake cover each (hover swaps it); the
 * other squares show covers from my Liked Songs, dimmed so Asake's stand out. Without art a
 * square keeps its placeholder record. */
/** A square's cover: the 200px file, or with `large` the 600px one (the panel background). */
function cellArt(i: number, flips: number, large = false): string | null {
  const covers = m()?.asake ?? [];
  const liked = m()?.liked ?? [];
  const item = i < derived.asakeSquares
    ? covers[(i + flips * derived.asakeSquares) % (covers.length || 1)]
    : liked[(i - derived.asakeSquares + flips * 23) % (liked.length || 1)];
  return (large ? item?.large ?? item?.artwork : item?.artwork) ?? null;
}
function cellBg(i: number, flips: number): string {
  const url = cellArt(i, flips);
  if (url) return cover(url);
  const ring = (bg: string, r: string): string => `radial-gradient(circle at 68% 32%, rgba(0,0,0,.38) 0 16%, ${r} 17% 22%, transparent 23%), ${bg}`;
  if (i < derived.asakeSquares) return ring(music.gridAsake[(i + flips) % music.gridAsake.length][1], 'rgba(34,9,12,.55)');
  return ring(music.gridOthers[((i * 7) + flips) % music.gridOthers.length][2], 'rgba(247,230,218,.28)');
}

// ---------- regions ----------

function unitTabs(s: State): string {
  return music.units.map((u) => `<button class="tab" type="button"${pressed(u.key === s.unit)} data-act="unit" data-arg="${u.key}">${esc(u.label)}</button>`).join('');
}

function deckTabs(s: State): string {
  return `<div class="tabs" role="group" aria-label="Platform">${(['spotify', 'ytm'] as MusicPlatform[]).map((p) =>
    `<button class="tab" type="button"${pressed(p === s.platform)} data-act="platform" data-arg="${p}">${esc(music.platforms[p])}</button>`).join('')}</div>
        <div class="tabs" role="group" aria-label="List">${listsFor(s.platform).map((l) =>
    `<button class="tab" type="button"${pressed(l === s.list)} data-act="list" data-arg="${l}">${esc(music.lists[l])}</button>`).join('')}</div>`;
}

function record(s: State, rotation: number): string {
  const cur = rows(s)[s.idx];
  return `<div class="mu-tt-in" data-mu-in>
            <span class="mu-glow"></span>
            <div class="mu-disc" data-mu-disc style="transform: rotate(${rotation}deg)"><span class="mu-sheen"></span><span class="mu-mark"></span></div>
            <div class="mu-ticks">${[0, 1, 2, 3, 4].map((i) => `<span class="mu-tick" data-mu-tick="${i}" data-on="${i === s.idx}"><span style="--a: ${i * 72}deg"></span></span>`).join('')}</div>
            <div class="mu-label" data-mu-label data-art="${!!artworkFor(s.list, cur.name)}" style="background: ${art(s.list, cur.name, s.idx)}"><b>${esc(cur.name)}</b></div>
          </div>
          <svg class="mu-ring" viewBox="0 0 100 100" data-mu-ring data-on="false"><circle cx="50" cy="50" r="48" pathLength="100" data-mu-ring-fill style="stroke-dashoffset: 100"></circle></svg>`;
}

/** The play button over the disc. Hidden on rows without a known preview. */
function playButton(s: State): string {
  const cur = rows(s)[s.idx];
  const p = previewFor(s.list, cur.name);
  return `<button class="mu-play" type="button" aria-pressed="false" data-mu-play aria-label="${esc(music.player.label(cur.name, cur.by))}"${p ? '' : ' hidden'}><span class="mu-play__icon" aria-hidden="true"></span></button>`;
}

/** The photographer credit for an artist photo, which its Commons licence asks for. */
function credit(s: State): string {
  const c = creditFor(s.list, rows(s)[s.idx].name);
  return c ? `${esc(music.player.photo)} <a class="link-u" href="${esc(c.href)}" target="_blank" rel="noopener">${esc(c.author)}</a>, ${esc(c.license)}` : '';
}

function now(s: State): string {
  const cur = rows(s)[s.idx];
  return `<div class="w-swap">
            <p class="mu-name">${esc(cur.name)}</p>${cur.by ? `
            <p class="mu-by">${esc(cur.by)}</p>` : ''}
            <div class="mu-listen">${links(cur, s.platform).map((l) => `<a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}${ICON.out}</a>`).join('')}</div>
          </div>`;
}

function list(s: State): string {
  const name = music.platforms[s.platform];
  return `<ul class="mu-list" aria-label="${esc(`${name} top ${music.lists[s.list].toLowerCase()}`)}">${rows(s).map((r, i) =>
    `<li><button type="button"${pressed(i === s.idx)} data-act="pick" data-arg="${i}"><span>${esc(r.name)}</span><span class="b">${esc(r.by)}</span></button></li>`).join('')}</ul>`;
}

const facts = (s: State): string => music.facts[s.platform].map((f) => `<div><b>${esc(f.v)}</b><span>${esc(f.l)}</span></div>`).join('');
const hint = (s: State): string => `<span>${esc(music.deckHint)}</span><span>${esc(music.platforms[s.platform])} · ${esc(music.lists[s.list])}</span>`;

function share(s: State): string {
  const [name, pct] = music.shares[s.genre];
  return `<p class="mu-share__v">${pct}%</p><p class="t-mid mu-share__name">${esc(name)}</p>`;
}

/** "Top albums on Spotify", the record sleeves, is off the page: it repeated the deck's
 * Albums list. Its markup, styles (.mu-sleeve*) and pull-out interaction are kept for a
 * possible Artifacts entry; set this to true to bring it back. */
const SHOW_SLEEVES = false;

function sleeves(): string {
  return music.data.spotify.albums.map((a, i) => {
    const url = artworkFor('albums', a.name);
    const front = url ? `linear-gradient(to top, rgba(0,0,0,.55), transparent 55%), ${cover(url)}` : gradient(a.name, i + 2);
    const label = url ? cover(url) : gradient(a.name, i + 2);
    return `<li><button class="mu-sleeve" type="button" aria-pressed="false" data-out="false" data-act="album" data-arg="${i}" aria-label="${esc(a.name)}" style="--sb: ${music.albumColors[i][0]}; --sf: ${music.albumColors[i][1]}; --art: ${front}; --vart: ${label}">
          <span class="mu-sleeve__v" aria-hidden="true" data-vinyl></span>
          <span class="mu-sleeve__f"><b>${esc(a.name)}</b></span>
        </button></li>`;
  }).join('');
}

export function markup(): string {
  const s = initial();
  const b = big(s.unit, derived.spotifyMinutes);
  const cells = Array.from({ length: 100 }, (_, i) => `<span class="mu-cell" data-cell="${i}"${i >= derived.asakeSquares ? ' data-other="true"' : ''} style="--i: ${i}; background: ${cellBg(i, 0)}"></span>`).join('');
  const cur = rows(s)[s.idx];
  return `${hero('music', music.title, music.sub, music.meta)}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="cs-panel" data-mu-hero>
        <div class="mu-hero-bg" aria-hidden="true">${[true, false].map((on) => `<span data-mu-hero-bg data-on="${on && !!cellArt(0, 0, true)}"${on && cellArt(0, 0, true) ? ` style="background-image: url('${esc(cellArt(0, 0, true) ?? '')}')"` : ''}></span>`).join('')}</div>
        <div class="panel-head">
          <p class="t-label">${esc(music.timeLabel)}</p>
          <div class="tabs mu-units" role="group" aria-label="Show as" data-region="units">${unitTabs(s)}</div>
        </div>
        <div class="mu-split">
          <div class="mu-big">
            <p class="mu-big__v" aria-live="polite" data-mu-big>${esc(b.v)}</p>
            <p class="mu-big__u" data-mu-unit>${esc(b.u)}</p>
          </div>
          <div>
            <p class="t-mid mu-lead">${esc(music.gridLead)}</p>
            <div class="mu-grid" data-lit="true" role="img" aria-label="${esc(music.gridAria)}" data-mu-grid>${cells}</div>
            <p class="t-label mu-note">${esc(music.gridNote)}</p>
          </div>
        </div>
      </div>
    </figure>

    ${textBlock(music.twoApps)}

    <figure class="cs-fig">
      <div class="cs-panel mu-deck-panel">
        <div class="mu-bg" aria-hidden="true"><span data-mu-bg data-on="true" style="background: ${art(s.list, cur.name, 0)}"></span><span data-mu-bg data-on="false"></span></div>
        <div class="mu-deck-panel__in">
          <div class="panel-head" data-region="deck-tabs">${deckTabs(s)}</div>
          <div class="mu-deck">
            <div>
              <div class="mu-tt-wrap">
                <div class="mu-tt" aria-hidden="true" data-mu-tt data-drag="false" data-playing="false" style="--ic: ${color(cur.name)}">${record(s, 0)}</div>
                ${playButton(s)}
              </div>
              <p class="t-label mu-hint" data-region="hint">${hint(s)}</p>
              <p class="t-label mu-status" aria-live="polite" data-mu-status></p>
              <p class="t-label mu-credit" data-mu-credit>${credit(s)}</p>
            </div>
            <div>
              <div aria-live="polite" data-region="now">${now(s)}</div>
              <div data-region="list">${list(s)}</div>
            </div>
          </div>
          <div class="mu-facts" data-region="facts">${facts(s)}</div>
        </div>
      </div>
      <p class="t-cap cs-fig__cap mu-deck-cap">${esc(music.deckCaption)}${m() ? `<span class="mu-attr">${esc(music.player.attribution)}</span>` : ''}</p>
    </figure>

    ${textBlock(music.genres)}
    <div class="g12 mu-genres">
      <div class="mu-genres__rank w-rv">
        <p class="t-label mu-genres__label">${esc(music.ladderLabel)}</p>
        <ul class="mu-ladder">${music.ladder.map((g) => `<li><b>${esc(g)}</b></li>`).join('')}</ul>
      </div>
      <div class="mu-genres__share w-rv">
        <p class="t-label">${esc(music.shareLabel)}</p>
        <div aria-live="polite" data-region="share">${share(s)}</div>
        <div class="mu-bar" role="group" aria-label="${esc(music.shareAria)}">${music.shares.map(([name, pct], i) =>
    `<button class="mu-seg" type="button"${pressed(i === 0)} aria-label="${esc(`${name}, ${pct}%`)}" data-act="genre" data-arg="${i}" style="flex: ${pct} 1 0px; background: ${music.shareColors[i]}"></button>`).join('')}</div>
        <p class="t-label mu-share__note">${esc(music.shareNote)}</p>
      </div>
    </div>

    ${textBlock(music.compareText)}
    <div class="g12">
      <table class="mu-cmp w-rv">
        <caption class="sr-only">${esc(music.compareCaption)}</caption>
        <thead><tr>${music.compareHead.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
        <tbody>${music.compare.map(([name, sp, yt]) => `
          <tr><th scope="row">${esc(name)}</th><td><span class="mu-rk" data-top="${sp > 0 && sp <= 2}" data-none="${!sp}">${sp || '—'}</span></td><td><span class="mu-rk" data-top="${yt > 0 && yt <= 2}" data-none="${!yt}">${yt || '—'}</span></td></tr>`).join('')}
        </tbody>
      </table>
    </div>

    ${SHOW_SLEEVES ? `<figure class="cs-fig">
      <p class="t-label">${esc(music.albumsLabel)}</p>
      <ul class="mu-sleeves">${sleeves()}</ul>
      <p class="t-cap cs-fig__cap">${esc(music.albumsCaption)}</p>
    </figure>` : ''}

    <div class="cs-text tl-x">
      <p class="t-label cs-text__label">${esc(music.rightNow.label)}</p>
      <h3 class="t-h cs-text__h">${esc(music.rightNow.heading)}</h3>
      <p class="t-body cs-text__b"><a class="link-u" href="${esc(music.rightNow.link.href)}" target="_blank" rel="noopener">${esc(music.rightNow.link.label)}</a>${esc(music.rightNow.after)}<a class="link-u" href="#built">${esc(music.rightNow.chapterLink)}</a>.</p>
    </div>
  </div>`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const s = initial();
  const bigEl = root.querySelector<HTMLElement>('[data-mu-big]');
  const unitEl = root.querySelector<HTMLElement>('[data-mu-unit]');
  const grid = root.querySelector<HTMLElement>('[data-mu-grid]');
  const tt = root.querySelector<HTMLElement>('[data-mu-tt]');
  // The deck's background: the current row's art, faded, cross-fading between two layers.
  const deckLayers = [...root.querySelectorAll<HTMLElement>('[data-mu-bg]')];
  let deckBgFront = 0;
  const showDeckBg = (value: string): void => {
    if (deckLayers.length < 2) return;
    const back = deckLayers[1 - deckBgFront];
    back.style.background = value;
    back.dataset.on = 'true';
    deckLayers[deckBgFront].dataset.on = 'false';
    deckBgFront = 1 - deckBgFront;
  };
  const playBtn = root.querySelector<HTMLButtonElement>('[data-mu-play]');
  const status = root.querySelector<HTMLElement>('[data-mu-status]');
  const ring = root.querySelector<SVGElement>('[data-mu-ring]');
  const ringFill = root.querySelector<SVGElement>('[data-mu-ring-fill]');
  let count = derived.spotifyMinutes;
  let rotation = 0;
  let dragging = false;

  // Listening time: count up once the panel is in view (static with reduced motion).
  const showBig = (): void => {
    const b = big(s.unit, count);
    if (bigEl) bigEl.textContent = b.v;
    if (unitEl) unitEl.textContent = b.u;
  };
  const heroPanel = root.querySelector<HTMLElement>('[data-mu-hero]');
  if (!reducedMotion() && heroPanel && 'IntersectionObserver' in window) {
    count = '0';
    grid?.setAttribute('data-lit', 'false');
    showBig();
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      grid?.setAttribute('data-lit', 'true');
      const t0 = performance.now();
      const step = (t: number): void => {
        const p = Math.min(1, (t - t0) / 1500);
        count = Math.round(music.spotifyMinutes * (1 - Math.pow(1 - p, 3))).toLocaleString('en-US');
        showBig();
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.35 });
    io.observe(heroPanel);
  }

  // Grid: hovering a square swaps it for another cover (another record without art), and
  // the panel's background cross-fades to that cover, blurred and faded.
  const flips = new Map<number, number>();
  const bgLayers = [...root.querySelectorAll<HTMLElement>('[data-mu-hero-bg]')];
  let bgFront = 0;
  let bgUrl = cellArt(0, 0, true);
  const showBg = (url: string | null): void => {
    if (!url || url === bgUrl || bgLayers.length < 2) return;
    bgUrl = url;
    const back = bgLayers[1 - bgFront];
    back.style.backgroundImage = `url('${url}')`;
    back.dataset.on = 'true';
    bgLayers[bgFront].dataset.on = 'false';
    bgFront = 1 - bgFront;
  };
  on(root, 'mouseover', '[data-cell]', (cell) => {
    const i = Number(cell.dataset.cell);
    const f = (flips.get(i) ?? 0) + 1;
    flips.set(i, f);
    cell.style.background = cellBg(i, f);
    showBg(cellArt(i, f, true));
    cell.classList.remove('is-flip');
    void cell.offsetWidth;
    cell.classList.add('is-flip');
  });

  // ---------- preview player: one shared audio element, created on first play ----------
  let audio: HTMLAudioElement | null = null;
  let fadeFrame = 0;
  let statusKey: 'playing' | 'paused' | 'unavailable' | '' = '';
  const setStatus = (key: typeof statusKey): void => {
    statusKey = key;
    if (status) status.textContent = key ? music.player[key] : '';
  };
  const setPlaying = (playing: boolean): void => {
    if (tt) tt.dataset.playing = String(playing);
    playBtn?.setAttribute('aria-pressed', String(playing));
  };
  const setProgress = (fraction: number): void => {
    ringFill?.style.setProperty('stroke-dashoffset', String(100 - Math.max(0, Math.min(1, fraction)) * 100));
    ring?.setAttribute('data-on', String(fraction > 0));
  };
  // Volume follows animation frames; the end runs on a timer, so a pause still lands when
  // frames are throttled.
  let fadeTimer = 0;
  const cancelFade = (): void => { cancelAnimationFrame(fadeFrame); clearTimeout(fadeTimer); };
  const fade = (to: number, ms: number, done?: () => void): void => {
    cancelFade();
    if (!audio) return;
    const el = audio;
    const from = el.volume;
    const t0 = performance.now();
    const setVolume = (v: number): void => { try { el.volume = v; } catch { /* iOS: volume is read-only */ } };
    const step = (t: number): void => {
      setVolume(from + (to - from) * Math.min(1, (t - t0) / ms));
      if (t - t0 < ms) fadeFrame = requestAnimationFrame(step);
    };
    fadeFrame = requestAnimationFrame(step);
    fadeTimer = window.setTimeout(() => { cancelAnimationFrame(fadeFrame); setVolume(to); done?.(); }, ms);
  };
  const ensureAudio = (): HTMLAudioElement => {
    if (audio) return audio;
    const el = new Audio();
    el.preload = 'none';
    el.addEventListener('playing', () => { setPlaying(true); setStatus('playing'); });
    el.addEventListener('pause', () => { setPlaying(false); if (statusKey === 'playing') setStatus('paused'); });
    el.addEventListener('ended', () => { setPlaying(false); setProgress(0); setStatus(''); });
    el.addEventListener('timeupdate', () => { if (el.duration > 0) setProgress(el.currentTime / el.duration); });
    el.addEventListener('error', () => { if (el.getAttribute('src')) { setPlaying(false); setStatus('unavailable'); } });
    audio = el;
    return el;
  };
  // Called inside the click handler, so iOS treats play() as part of the gesture.
  const play = (): void => {
    const cur = rows(s)[s.idx];
    const p = previewFor(s.list, cur.name);
    if (!p?.previewUrl) return;
    const url = p.previewUrl;
    const el = ensureAudio();
    cancelFade();
    if (el.getAttribute('src') !== url) { el.src = url; setProgress(0); }
    try { el.volume = 0; } catch { /* iOS */ }
    const started = el.play();
    playBtn?.setAttribute('aria-pressed', 'true');
    Promise.resolve(started).then(() => fade(1, 300)).catch((error: unknown) => {
      // A stop or pause before playback starts rejects with AbortError: not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setPlaying(false);
      setStatus('unavailable');
    });
  };
  const pause = (): void => {
    if (!audio || audio.paused) return;
    const el = audio;
    playBtn?.setAttribute('aria-pressed', 'false');
    fade(0, 400, () => el.pause());
  };
  /** Stops at once and forgets the track: on a new row, a hidden tab or leaving the chapter. */
  const stop = (): void => {
    cancelFade();
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    setPlaying(false);
    setProgress(0);
    setStatus('');
  };
  playBtn?.addEventListener('click', () => {
    if (audio && !audio.paused && playBtn.getAttribute('aria-pressed') === 'true') pause();
    else play();
  });
  // The button sits over the disc; pressing it must not start a drag.
  playBtn?.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { if (entries.some((e) => !e.isIntersecting)) stop(); }).observe(root);
  }
  const updatePlayButton = (): void => {
    if (!playBtn) return;
    const cur = rows(s)[s.idx];
    playBtn.hidden = !previewFor(s.list, cur.name);
    playBtn.setAttribute('aria-label', music.player.label(cur.name, cur.by));
  };

  // The title stays on one line: a name wider than its column is set smaller until it fits.
  const fitName = (): void => {
    const name = root.querySelector<HTMLElement>('[data-region="now"] .mu-name');
    if (!name) return;
    name.style.fontSize = '';
    if (name.scrollWidth <= name.clientWidth) return;
    name.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(name).fontSize) * name.clientWidth / name.scrollWidth)}px`;
  };
  const nowRegion = region(root, 'now');
  if (nowRegion && 'ResizeObserver' in window) {
    let lastWidth = 0;
    new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width !== lastWidth) { lastWidth = width; fitName(); }
    }).observe(nowRegion);
  }

  // Deck.
  const drawDeck = (lists = false): void => {
    const cur = rows(s)[s.idx];
    rotation = s.idx * 72;
    stop();
    if (lists) render(region(root, 'deck-tabs'), deckTabs(s));
    updateRecord(cur);
    updatePlayButton();
    render(region(root, 'now'), now(s));
    fitName();
    render(region(root, 'list'), list(s));
    render(region(root, 'facts'), facts(s));
    render(region(root, 'hint'), hint(s));
    render(root.querySelector<HTMLElement>('[data-mu-credit]'), credit(s));
    tt?.style.setProperty('--ic', color(cur.name));
    showDeckBg(art(s.list, cur.name, s.idx));
  };
  // The record is updated in place so the disc keeps its rotation transition.
  function updateRecord(cur: Track): void {
    turn(rotation);
    tt?.querySelectorAll<HTMLElement>('[data-mu-tick]').forEach((tick) => { tick.dataset.on = String(Number(tick.dataset.muTick) === s.idx); });
    const label = tt?.querySelector<HTMLElement>('[data-mu-label]');
    if (label) {
      label.style.background = art(s.list, cur.name, s.idx);
      label.dataset.art = String(!!artworkFor(s.list, cur.name));
      const name = label.querySelector('b');
      if (name) name.textContent = cur.name;
    }
  }
  const pick = (i: number): void => { if (i === s.idx) return; s.idx = i; drawDeck(); };

  on(root, 'click', '[data-act]', (el) => {
    const arg = el.dataset.arg ?? '';
    switch (el.dataset.act) {
      case 'unit':
        s.unit = arg as Unit;
        count = derived.spotifyMinutes;
        render(region(root, 'units'), unitTabs(s));
        showBig();
        break;
      case 'platform':
        if (s.platform === arg) return;
        s.platform = arg as MusicPlatform;
        if (s.platform === 'ytm' && s.list === 'albums') s.list = 'artists';
        s.idx = 0;
        drawDeck(true);
        break;
      case 'list':
        if (s.list === arg) return;
        s.list = arg as MusicList; s.idx = 0;
        drawDeck(true);
        break;
      case 'pick': pick(Number(arg)); break;
      case 'genre': setGenre(Number(arg)); break;
      case 'album': toggleAlbum(Number(arg)); break;
    }
  });

  // Drag the record round: the nearest of the five marks becomes the pick.
  const angle = (e: PointerEvent): number => {
    const r = tt!.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
    return (a + 360) % 360;
  };
  function turn(deg: number): void {
    const disc = tt?.querySelector<HTMLElement>('[data-mu-disc]');
    if (disc) disc.style.transform = `rotate(${deg}deg)`;
  }
  tt?.addEventListener('pointerdown', (e) => {
    try { tt.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    dragging = true;
    tt.dataset.drag = 'true';
    turn(angle(e));
  });
  tt?.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const a = angle(e);
    const i = Math.round(a / 72) % 5;
    if (i !== s.idx) { pick(i); tt.dataset.drag = 'true'; }
    turn(a);
  });
  const release = (): void => {
    if (!dragging) return;
    dragging = false;
    if (tt) tt.dataset.drag = 'false';
    turn(rotation);
  };
  tt?.addEventListener('pointerup', release);
  tt?.addEventListener('pointercancel', release);

  // Genre bar: hover or press a segment.
  function setGenre(i: number): void {
    if (i === s.genre) return;
    s.genre = i;
    render(region(root, 'share'), share(s));
    root.querySelectorAll<HTMLElement>('[data-act="genre"]').forEach((seg) => seg.setAttribute('aria-pressed', String(Number(seg.dataset.arg) === i)));
  }
  on(root, 'mouseover', '[data-act="genre"]', (seg) => setGenre(Number(seg.dataset.arg)));

  // Sleeves: hover or focus pulls the record out; a press keeps it out.
  const drawSleeves = (): void => {
    root.querySelectorAll<HTMLElement>('[data-act="album"]').forEach((btn) => {
      const i = Number(btn.dataset.arg);
      const out = s.hoverAlbum === i || s.album === i;
      btn.setAttribute('aria-pressed', String(s.album === i));
      btn.dataset.out = String(out);
      const vinyl = btn.querySelector<HTMLElement>('[data-vinyl]');
      const anim = out ? 'mu-pull' : s.tuck === i ? 'mu-tuck' : 'none';
      if (vinyl && vinyl.style.animationName !== anim) vinyl.style.animationName = anim;
      const li = btn.parentElement;
      if (li) li.style.zIndex = out || s.tuck === i ? '3' : '1';
    });
  };
  const enter = (i: number): void => { if (s.hoverAlbum === i) return; if (s.tuck === i) s.tuck = -1; s.hoverAlbum = i; drawSleeves(); };
  const leave = (i: number): void => { if (s.hoverAlbum === i && s.album !== i) { s.hoverAlbum = -1; s.tuck = i; drawSleeves(); } };
  function toggleAlbum(i: number): void {
    const was = s.album === i;
    s.album = was ? -1 : i;
    s.hoverAlbum = was ? -1 : i;
    if (was) s.tuck = i;
    drawSleeves();
  }
  root.querySelectorAll<HTMLElement>('[data-act="album"]').forEach((btn) => {
    const i = Number(btn.dataset.arg);
    btn.addEventListener('mouseenter', () => enter(i));
    btn.addEventListener('mouseleave', () => leave(i));
    btn.addEventListener('focus', () => enter(i));
    btn.addEventListener('blur', () => leave(i));
  });
}
