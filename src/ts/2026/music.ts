// 01 · Music: listening time (Minutes / Hours / Days) beside the 100-square Asake grid, the
// turntable panel (platform, list, a ranked list that swaps the record, scrub bar and
// platform-matched links), the genre ladder and share bar, the comparison table and the
// album sleeves. Album art is a placeholder gradient until media-prompts/01 lands.

import { derived, music, type MusicList, type MusicPlatform, type Track } from './content.js';
import { ICON, esc, hero, foot, mount, on, pressed, reducedMotion, region, render, textBlock } from './ui.js';
import { chapters } from './content.js';

type Unit = 'min' | 'h' | 'd';
interface State { unit: Unit; platform: MusicPlatform; list: MusicList; idx: number; genre: number; album: number; hoverAlbum: number; tuck: number }

const initial = (): State => ({ unit: 'min', platform: 'spotify', list: 'artists', idx: 0, genre: 0, album: -1, hoverAlbum: -1, tuck: -1 });

const color = (name: string): string => music.colors[name] ?? '#FF6A2A';
function art(name: string, i: number): string {
  const c2 = music.artShades[(i + name.length) % music.artShades.length];
  return `radial-gradient(circle at 28% 30%, ${color(name)} 0, transparent 58%), radial-gradient(circle at 76% 72%, ${c2} 0, transparent 62%), linear-gradient(135deg, ${c2}, #120B09)`;
}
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

function cellColor(i: number, flips: number): { name: string; bg: string; ring: string } {
  if (i < derived.asakeSquares) {
    const a = music.gridAsake[(i + flips) % music.gridAsake.length];
    return { name: a[0], bg: a[1], ring: 'rgba(34,9,12,.55)' };
  }
  const o = music.gridOthers[((i * 7) + flips) % music.gridOthers.length];
  return { name: o[0], bg: o[2], ring: 'rgba(247,230,218,.28)' };
}
const cellBg = (bg: string, ring: string): string => `radial-gradient(circle at 68% 32%, rgba(0,0,0,.38) 0 16%, ${ring} 17% 22%, transparent 23%), ${bg}`;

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
            <div class="mu-ticks">${[0, 1, 2, 3, 4].map((i) => `<span class="mu-tick" data-mu-tick="${i}" data-on="${i === s.idx}"><span style="--a: ${i * 72}deg">${i + 1}</span></span>`).join('')}</div>
            <div class="mu-label" data-mu-label style="background: ${art(cur.name, s.idx)}"><b>${esc(cur.name)}</b></div>
          </div>`;
}

function now(s: State): string {
  const cur = rows(s)[s.idx];
  return `<div class="w-swap">
            <p class="mu-rank" aria-hidden="true">0${s.idx + 1}</p>
            <p class="mu-name">${esc(cur.name)}</p>${cur.by ? `
            <p class="mu-by">${esc(cur.by)}</p>` : ''}
            <p class="mu-meta">${esc(cur.meta)}</p>
            <div class="mu-listen">${links(cur, s.platform).map((l) => `<a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}${ICON.out}</a>`).join('')}</div>
          </div>`;
}

function list(s: State): string {
  const name = music.platforms[s.platform];
  return `<ol class="mu-list" aria-label="${esc(`${name} top ${music.lists[s.list].toLowerCase()}`)}">${rows(s).map((r, i) =>
    `<li><button type="button"${pressed(i === s.idx)} data-act="pick" data-arg="${i}"><span>${esc(r.name)}</span><span class="b">${esc(r.by)}</span></button></li>`).join('')}</ol>`;
}

const facts = (s: State): string => music.facts[s.platform].map((f) => `<div><b>${esc(f.v)}</b><span>${esc(f.l)}</span></div>`).join('');
const hint = (s: State): string => `<span>${esc(music.deckHint)}</span><span>${esc(music.platforms[s.platform])} · ${esc(music.lists[s.list])}</span>`;

function share(s: State): string {
  const [name, pct] = music.shares[s.genre];
  return `<p class="mu-share__v">${pct}%</p><p class="t-mid mu-share__name">${esc(name)}</p>`;
}

function sleeves(): string {
  return music.data.spotify.albums.map((a, i) => `<li><button class="mu-sleeve" type="button" aria-pressed="false" data-out="false" data-act="album" data-arg="${i}" aria-label="${esc(`Number ${i + 1}: ${a.name}`)}" style="--sb: ${music.albumColors[i][0]}; --sf: ${music.albumColors[i][1]}; --art: ${art(a.name, i + 2)}">
          <span class="mu-sleeve__v" aria-hidden="true" data-vinyl></span>
          <span class="mu-sleeve__f"><small>No. ${i + 1}</small><b>${esc(a.name)}</b></span>
        </button></li>`).join('');
}

export function markup(): string {
  const s = initial();
  const b = big(s.unit, derived.spotifyMinutes);
  const cells = Array.from({ length: 100 }, (_, i) => {
    const c = cellColor(i, 0);
    return `<span class="mu-cell" data-cell="${i}" style="--i: ${i}; background: ${cellBg(c.bg, c.ring)}"></span>`;
  }).join('');
  const cur = rows(s)[s.idx];
  const next = chapters[2];
  return `${hero('music', music.title, music.sub, music.meta)}
  <div class="cs-body">
    <figure class="cs-fig">
      <div class="cs-panel" data-mu-hero>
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
        <div class="np-bg" aria-hidden="true" data-mu-bg style="--art: ${art(cur.name, 0)}"></div>
        <div class="mu-deck-panel__in">
          <div class="panel-head" data-region="deck-tabs">${deckTabs(s)}</div>
          <div class="mu-deck">
            <div>
              <div class="mu-tt" aria-hidden="true" data-mu-tt data-drag="false" style="--ic: ${color(cur.name)}">${record(s, 0)}</div>
              <label class="t-label mu-hint" for="mu-range" data-region="hint">${hint(s)}</label>
              <input class="range" id="mu-range" type="range" min="1" max="5" step="1" value="1" aria-valuetext="${esc(`Number 1: ${cur.name}`)}" data-mu-range>
            </div>
            <div>
              <div aria-live="polite" data-region="now">${now(s)}</div>
              <div data-region="list">${list(s)}</div>
            </div>
          </div>
          <div class="mu-facts" data-region="facts">${facts(s)}</div>
        </div>
      </div>
      <p class="t-cap cs-fig__cap mu-deck-cap">${esc(music.deckCaption)}</p>
    </figure>

    ${textBlock(music.genres)}
    <div class="g12 mu-genres">
      <div class="mu-genres__rank w-rv">
        <p class="t-label mu-genres__label">${esc(music.ladderLabel)}</p>
        <ol class="mu-ladder">${music.ladder.map((g) => `<li><b>${esc(g)}</b></li>`).join('')}</ol>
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

    <figure class="cs-fig">
      <p class="t-label">${esc(music.albumsLabel)}</p>
      <ol class="mu-sleeves">${sleeves()}</ol>
      <p class="t-cap cs-fig__cap">${esc(music.albumsCaption)}</p>
    </figure>

    <div class="cs-text tl-x">
      <p class="t-label cs-text__label">${esc(music.rightNow.label)}</p>
      <h3 class="t-h cs-text__h">${esc(music.rightNow.heading)}</h3>
      <p class="t-body cs-text__b"><a class="link-u" href="${esc(music.rightNow.link.href)}" target="_blank" rel="noopener">${esc(music.rightNow.link.label)}</a>${esc(music.rightNow.after)}<a class="link-u" href="#built">${esc(music.rightNow.chapterLink)}</a>.</p>
    </div>
  </div>
  ${foot('Next', `#${next.id}`, next.label, next.next)}`;
}

export function init(root: HTMLElement): void {
  mount(root, markup());
  const s = initial();
  const bigEl = root.querySelector<HTMLElement>('[data-mu-big]');
  const unitEl = root.querySelector<HTMLElement>('[data-mu-unit]');
  const grid = root.querySelector<HTMLElement>('[data-mu-grid]');
  const tt = root.querySelector<HTMLElement>('[data-mu-tt]');
  const range = root.querySelector<HTMLInputElement>('[data-mu-range]');
  const bg = root.querySelector<HTMLElement>('[data-mu-bg]');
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

  // Grid: hovering a square flips it to another record.
  const flips = new Map<number, number>();
  on(root, 'mouseover', '[data-cell]', (cell) => {
    const i = Number(cell.dataset.cell);
    const f = (flips.get(i) ?? 0) + 1;
    flips.set(i, f);
    const c = cellColor(i, f);
    cell.style.background = cellBg(c.bg, c.ring);
    cell.classList.remove('is-flip');
    void cell.offsetWidth;
    cell.classList.add('is-flip');
  });

  // Deck.
  const drawDeck = (lists = false): void => {
    const cur = rows(s)[s.idx];
    rotation = s.idx * 72;
    if (lists) render(region(root, 'deck-tabs'), deckTabs(s));
    updateRecord(cur);
    render(region(root, 'now'), now(s));
    render(region(root, 'list'), list(s));
    render(region(root, 'facts'), facts(s));
    render(region(root, 'hint'), hint(s));
    tt?.style.setProperty('--ic', color(cur.name));
    bg?.style.setProperty('--art', art(cur.name, s.idx));
    if (range) {
      range.value = String(s.idx + 1);
      range.setAttribute('aria-valuetext', `Number ${s.idx + 1}: ${cur.name}`);
    }
  };
  // The record is updated in place so the disc keeps its rotation transition.
  function updateRecord(cur: Track): void {
    const inner = tt?.querySelector<HTMLElement>('[data-mu-in]');
    if (inner) {
      inner.classList.remove('is-drop');
      void inner.offsetWidth;
      inner.classList.add('is-drop');
    }
    turn(rotation);
    tt?.querySelectorAll<HTMLElement>('[data-mu-tick]').forEach((tick) => { tick.dataset.on = String(Number(tick.dataset.muTick) === s.idx); });
    const label = tt?.querySelector<HTMLElement>('[data-mu-label]');
    if (label) {
      label.style.background = art(cur.name, s.idx);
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
  range?.addEventListener('input', () => pick(Number(range.value) - 1));

  // Drag the record round: the nearest of the five marks becomes the pick.
  const angle = (e: PointerEvent): number => {
    const r = tt!.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI;
    return (a + 360) % 360;
  };
  const turn = (deg: number): void => {
    const disc = tt?.querySelector<HTMLElement>('[data-mu-disc]');
    if (disc) disc.style.transform = `rotate(${deg}deg)`;
  };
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
