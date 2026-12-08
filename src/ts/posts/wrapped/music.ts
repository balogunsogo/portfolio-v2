// Interactive 02: the music player from 2026, in retrospect, at article width. Its behaviour is
// ported from src/ts/2026/music.ts (the preview player, the record, the list and the cover grid),
// and its songs, covers and preview addresses come from src/2026/data/media.music.json, written
// into this page's markup. The essay never loads the 2026 page's scripts.
//
// One shared audio element, created on the first press. Nothing plays until Play is pressed. The
// record and its label spin only between the audio's own 'playing' and 'pause'/'ended' events,
// and never with reduced motion (that's in the CSS). A new pick, a hidden tab, the player leaving
// the viewport or the page being hidden stops playback.

const STATUS = { playing: 'Playing', paused: 'Paused', unavailable: 'Preview unavailable' } as const;
type StatusKey = keyof typeof STATUS | '';
type Cover = [small: string, large: string];
interface Covers { asake: Cover[]; liked: Cover[]; asakeSquares: number }

interface Song { button: HTMLButtonElement; name: string; by: string; preview: string; art: string; color: string }

const query = (song: Song): string => encodeURIComponent(`${song.name} ${song.by}`.replace(/ and | ft /g, ' ').trim());
const url = (path: string): string => `url('${path}')`;

export function initMusic(root: HTMLElement): void {
  const panel = root.querySelector<HTMLElement>('[data-wx-panel]');
  const tt = root.querySelector<HTMLElement>('[data-wx-tt]');
  const disc = root.querySelector<HTMLElement>('[data-wx-disc]');
  const label = root.querySelector<HTMLElement>('[data-wx-label]');
  const ring = root.querySelector<SVGElement>('[data-wx-ring]');
  const ringFill = root.querySelector<SVGElement>('[data-wx-ring-fill]');
  const playBtn = root.querySelector<HTMLButtonElement>('[data-wx-play]');
  const status = root.querySelector<HTMLElement>('[data-wx-status]');
  const nameEl = root.querySelector<HTMLElement>('[data-wx-name]');
  const byEl = root.querySelector<HTMLElement>('[data-wx-by]');
  const now = root.querySelector<HTMLElement>('[data-wx-now]');
  const spotify = root.querySelector<HTMLAnchorElement>('[data-wx-spotify]');
  const ytm = root.querySelector<HTMLAnchorElement>('[data-wx-ytm]');
  const grid = root.querySelector<HTMLElement>('[data-wx-grid]');
  const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-wx-bg]'));
  const coversEl = root.querySelector<HTMLScriptElement>('[data-wx-covers]');
  if (!panel || !tt || !disc || !label || !playBtn || !status || !nameEl || !byEl || !spotify || !ytm) return;

  const songs: Song[] = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-wx-song]')).map((button) => ({
    button,
    name: button.querySelector('span')?.textContent ?? '',
    by: button.dataset.by ?? '',
    preview: button.dataset.preview ?? '',
    art: button.dataset.art ?? '',
    color: button.dataset.color ?? '',
  }));
  if (songs.length === 0) return;

  let idx = 0;
  let rotation = 0;
  let dragging = false;

  // ---------- the background: the current art, faded, cross-fading between two layers ----------
  let front = 0;
  let shown = songs[0].art;
  const showBg = (path: string): void => {
    if (!path || path === shown || layers.length < 2) return;
    shown = path;
    const back = layers[1 - front];
    back.style.backgroundImage = url(path);
    back.dataset.on = 'true';
    layers[front].dataset.on = 'false';
    front = 1 - front;
  };

  // ---------- preview player ----------
  let audio: HTMLAudioElement | null = null;
  let fadeFrame = 0;
  let fadeTimer = 0;
  let statusKey: StatusKey = '';
  const setStatus = (key: StatusKey): void => {
    statusKey = key;
    status.textContent = key ? STATUS[key] : '';
  };
  const setPlaying = (playing: boolean): void => {
    tt.dataset.playing = String(playing);
    playBtn.setAttribute('aria-pressed', String(playing));
  };
  const setProgress = (fraction: number): void => {
    ringFill?.style.setProperty('stroke-dashoffset', String(100 - Math.max(0, Math.min(1, fraction)) * 100));
    ring?.setAttribute('data-on', String(fraction > 0));
  };
  // Volume follows animation frames; the end runs on a timer, so a pause still lands when frames
  // are throttled.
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
    const song = songs[idx];
    if (!song.preview) return;
    const el = ensureAudio();
    cancelFade();
    if (el.getAttribute('src') !== song.preview) { el.src = song.preview; setProgress(0); }
    try { el.volume = 0; } catch { /* iOS */ }
    const started = el.play();
    playBtn.setAttribute('aria-pressed', 'true');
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
    playBtn.setAttribute('aria-pressed', 'false');
    fade(0, 400, () => el.pause());
  };
  /** Stops at once and forgets the track: on a new pick, a hidden tab or leaving the player. */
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
  playBtn.addEventListener('click', () => {
    if (audio && !audio.paused && playBtn.getAttribute('aria-pressed') === 'true') pause();
    else play();
  });
  playBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => { if (entries.some((e) => !e.isIntersecting)) stop(); }).observe(root);
  }

  // ---------- the title stays on one line: a name wider than its column is set smaller ----------
  const fitName = (): void => {
    nameEl.style.fontSize = '';
    if (nameEl.scrollWidth <= nameEl.clientWidth) return;
    nameEl.style.fontSize = `${Math.floor(parseFloat(getComputedStyle(nameEl).fontSize) * nameEl.clientWidth / nameEl.scrollWidth)}px`;
  };
  if (now && 'ResizeObserver' in window) {
    let lastWidth = 0;
    new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width !== lastWidth) { lastWidth = width; fitName(); }
    }).observe(now);
  }

  // ---------- the deck: the record is updated in place, so the disc keeps its rotation transition ----------
  const turn = (deg: number): void => { disc.style.transform = `rotate(${deg}deg)`; };
  const pick = (i: number): void => {
    if (i === idx) return;
    idx = i;
    const song = songs[i];
    rotation = i * 72;
    stop();
    turn(rotation);
    label.style.backgroundImage = url(song.art);
    panel.style.setProperty('--ic', song.color);
    nameEl.textContent = song.name;
    byEl.textContent = song.by;
    fitName();
    spotify.href = `https://open.spotify.com/search/${query(song)}`;
    ytm.href = `https://music.youtube.com/search?q=${query(song)}`;
    songs.forEach((s, k) => s.button.setAttribute('aria-pressed', String(k === i)));
    playBtn.hidden = !song.preview;
    playBtn.setAttribute('aria-label', `Play preview of ${song.name} by ${song.by}`);
    showBg(song.art);
  };
  songs.forEach((song, i) => {
    song.button.disabled = false;
    song.button.addEventListener('click', () => pick(i));
  });
  playBtn.hidden = !songs[0].preview;

  // Drag the record round: the nearest of the five marks becomes the pick.
  const angle = (e: PointerEvent): number => {
    const r = tt.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
    return (a + 360) % 360;
  };
  tt.addEventListener('pointerdown', (e) => {
    try { tt.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    dragging = true;
    tt.dataset.drag = 'true';
    turn(angle(e));
  });
  tt.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const a = angle(e);
    const i = Math.round(a / 72) % 5;
    if (i !== idx && i < songs.length) { pick(i); tt.dataset.drag = 'true'; }
    turn(a);
  });
  const release = (): void => {
    if (!dragging) return;
    dragging = false;
    tt.dataset.drag = 'false';
    turn(rotation);
  };
  tt.addEventListener('pointerup', release);
  tt.addEventListener('pointercancel', release);

  // ---------- the covers: hovering (or tapping) one swaps it for another ----------
  if (!grid || !coversEl) return;
  let covers: Covers;
  try { covers = JSON.parse(coversEl.textContent ?? '') as Covers; } catch { return; }
  const cellArt = (i: number, flips: number): Cover | undefined => (i < covers.asakeSquares
    ? covers.asake[(i + flips * covers.asakeSquares) % (covers.asake.length || 1)]
    : covers.liked[(i - covers.asakeSquares + flips * 23) % (covers.liked.length || 1)]);
  // The hundred covers download once the grid is within a screen of view, not with the page.
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      grid.dataset.near = 'true';
    }, { rootMargin: '100% 0px' });
    near.observe(grid);
  } else grid.dataset.near = 'true';
  const flips = new Map<number, number>();
  grid.addEventListener('mouseover', (event) => {
    const cell = (event.target as Element).closest<HTMLElement>('[data-wx-cell]');
    if (!cell || !grid.contains(cell)) return;
    const i = Number(cell.dataset.wxCell);
    const f = (flips.get(i) ?? 0) + 1;
    const art = cellArt(i, f);
    if (!art) return;
    flips.set(i, f);
    grid.dataset.near = 'true';
    cell.style.setProperty('--bg', url(art[0]));
    showBg(art[1]);
    cell.classList.remove('is-flip');
    void cell.offsetWidth;
    cell.classList.add('is-flip');
  });
}
