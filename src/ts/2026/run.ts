// 04 · Fitness: the run card (the latest run in content.fitness.run). The real route
// (run-route.ts, from the run's GPX) is drawn north up and coloured by pace as the run reaches
// it; a pace chart, the Strava splits and best efforts sit beside it. The scales follow the run. One slider scrubs the whole card by distance; Replay plays
// the run back in proportion to its own time, so the slow stretches take longer. Reduced
// motion shows the finished run. Without JS the card shows the finished run.

import { fitness } from './content.js';
import { RUN_ROUTE as R } from './run-route.js';
import { ICON, esc, reducedMotion } from './ui.js';

const LAST = R.t.length - 1;
const CHUNK = 5;                       // samples per coloured stretch of route
const FIRST = Math.round(R.trim / R.step);
const END = LAST - FIRST;
// Pace scales from the run itself: the route's colour runs fast → slow between the 10th and 90th
// percentile; the chart spans whole minutes around the 2nd to 98th, faster higher.
const SORTED = [...R.pace].sort((a, b) => a - b);
const pct = (f: number): number => SORTED[Math.round(f * (SORTED.length - 1))];
const COLOUR: [number, number] = [pct(0.1), Math.max(pct(0.9), pct(0.1) + 1)];
const CHART: [number, number] = [Math.floor(pct(0.02) / 60) * 60, Math.ceil((pct(0.98) + 1) / 60) * 60];
const TICKS = Array.from({ length: (CHART[1] - CHART[0]) / 60 + 1 }, (_, k) => CHART[0] + k * 60);
// Phones label every other minute and distance mark (data-minor hides the rest below desktop).
const CHART_W = 1000, CHART_H = 240;
const KMS = Math.floor(fitness.run.km);
const KM_LABEL = KMS > 8 ? 2 : 1;      // a distance label every km, or every 2 km on long runs

const two = (v: number): string => String(v).padStart(2, '0');
const clock = (secs: number): string => {
  const s = Math.round(secs);
  return s >= 3600 ? `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : `${Math.floor(s / 60)}:${two(s % 60)}`;
};
const km = (i: number): number => Math.min(i * R.step, fitness.run.km * 1000) / 1000;
const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const chartX = (i: number): number => (i / LAST) * CHART_W;
const chartY = (p: number): number => clamp01((p - CHART[0]) / (CHART[1] - CHART[0])) * CHART_H;
const splitOf = (i: number): number => Math.min(fitness.splits.length - 1, Math.max(0, Math.ceil(km(i)) - 1));

/** The drawn route's stretches: [first sample, last sample, pace 0 (fast) – 1 (slow)]. */
const chunks: [number, number, number][] = [];
for (let a = FIRST; a < END; a += CHUNK) {
  const b = Math.min(END, a + CHUNK);
  const pace = R.pace.slice(a, b + 1).reduce((s, v) => s + v, 0) / (b - a + 1);
  chunks.push([a, b, clamp01((pace - COLOUR[0]) / (COLOUR[1] - COLOUR[0]))]);
}
const pts = (a: number, b: number): string => {
  const out: string[] = [];
  for (let i = a; i <= b; i++) out.push(`${R.x[i]},${R.y[i]}`);
  return out.join(' ');
};
const linePath = (): string => R.pace.map((p, i) => `${i ? 'L' : 'M'}${chartX(i).toFixed(1)},${chartY(p).toFixed(1)}`).join('');

function state(i: number): { clock: string; km: string; pace: string; split: number } {
  return { clock: clock(R.t[i]), km: km(i).toFixed(2), pace: `${clock(R.pace[i])} ${fitness.perKm}`, split: splitOf(i) };
}

export function runMarkup(): string {
  const s = state(LAST);
  const [w, h] = R.view;
  const [sx, sy] = [R.x[FIRST], R.y[FIRST]];
  const [ex, ey] = [R.x[END], R.y[END]];
  const line = linePath();
  const secsOf = (v: string): number => Number(v.split(':')[0]) * 60 + Number(v.split(':')[1]);
  const fastest = Math.min(...fitness.splits.map((v) => secsOf(v.pace)));
  return `<div class="panel-head">
          <p class="t-label">${esc(fitness.run.label)}</p>
          <button class="btn" type="button" data-act="replay">${ICON.replay}${esc(fitness.replay)}</button>
        </div>
        <div class="fi-run">
          <div class="fi-run__now">
            <p class="fi-clock" aria-live="off" data-fi-clock>${s.clock}</p>
            <div class="fi-split">
              <div><span class="t-label">${esc(fitness.distance)}</span><b data-fi-km>${s.km} km</b></div>
              <div><span class="t-label">${esc(fitness.paceHere)}</span><b data-fi-pace>${esc(s.pace)}</b></div>
              <div><span class="t-label">${esc(fitness.average)}</span><b>${esc(fitness.run.pace)}</b></div>
            </div>
            <label class="t-label fi-scrub" for="fi-km">${esc(fitness.scrub)}</label>
            <input class="range fi-range" id="fi-km" type="range" min="0" max="${LAST}" step="1" value="${LAST}" aria-valuetext="${esc(`${s.km} kilometres, ${s.clock}, pace ${s.pace}`)}" data-fi-range>
          </div>

          <div class="fi-run__chart">
            <p class="t-label">${esc(fitness.paceChart)}</p>
            <div class="fi-chart" role="img" aria-label="${esc(fitness.paceChartAria)}">
              <div class="fi-chart__plot" aria-hidden="true">
                <svg viewBox="0 0 ${CHART_W} ${CHART_H}" preserveAspectRatio="none">
                  <defs><clipPath id="fi-chart-done"><rect x="0" y="0" width="${CHART_W}" height="${CHART_H}" data-fi-clip></rect></clipPath></defs>
                  ${TICKS.map((p) => `<line class="fi-chart__grid" x1="0" x2="${CHART_W}" y1="${chartY(p)}" y2="${chartY(p)}"></line>`).join('')}
                  ${Array.from({ length: KMS }, (_, k) => chartX(((k + 1) * 1000) / R.step)).map((x) => `<line class="fi-chart__grid" x1="${x}" x2="${x}" y1="0" y2="${CHART_H}"></line>`).join('')}
                  <path class="fi-chart__area" d="${line}L${CHART_W},${CHART_H}L0,${CHART_H}Z"></path>
                  <path class="fi-chart__line" d="${line}"></path>
                  <g clip-path="url(#fi-chart-done)">
                    <path class="fi-chart__area fi-chart__area--done" d="${line}L${CHART_W},${CHART_H}L0,${CHART_H}Z"></path>
                    <path class="fi-chart__line fi-chart__line--done" d="${line}"></path>
                  </g>
                </svg>
                <span class="fi-chart__cursor" style="left: 100%" data-fi-cursor><span style="top: ${(chartY(R.pace[LAST]) / CHART_H * 100).toFixed(2)}%" data-fi-dot></span></span>
                ${TICKS.map((p, k) => `<span class="fi-chart__y" style="top: ${(chartY(p) / CHART_H * 100).toFixed(2)}%"${k % 2 ? ' data-minor' : ''}>${clock(p)}</span>`).join('')}
              </div>
              <div class="fi-chart__x" aria-hidden="true">${Array.from({ length: Math.floor(KMS / KM_LABEL) + 1 }, (_, k) => k * KM_LABEL).map((k) => {
    const left = (chartX((k * 1000) / R.step) / CHART_W) * 100;
    // A label at the right edge is right-aligned; the rest centre on their mark.
    return `<span style="left: ${left.toFixed(2)}%"${left > 95 ? ' data-end' : ''}${(k / KM_LABEL) % 2 ? ' data-minor' : ''}>${k} km</span>`;
  }).join('')}</div>
            </div>
          </div>

          <div class="fi-run__map">
            <svg class="fi-route" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(fitness.routeAria)}">
              <polyline class="fi-route__lane" points="${pts(FIRST, END)}"></polyline>
              <g data-fi-chunks>${chunks.map(([a, b, p]) => `<polyline class="fi-route__done" points="${pts(a, b)}" pathLength="1" style="--p: ${p.toFixed(2)}" data-a="${a}" data-b="${b}"></polyline>`).join('')}</g>
              <circle class="fi-route__start" cx="${sx}" cy="${sy}" r="6"></circle>
              <text class="fi-route__text" x="${sx + 12}" y="${sy + 5}">${esc(fitness.start)}</text>
              <rect class="fi-route__end" x="${ex - 6}" y="${ey - 6}" width="12" height="12"></rect>
              <text class="fi-route__text" x="${ex - 12}" y="${ey + 5}" text-anchor="end">${esc(fitness.finish)}</text>
              <circle class="fi-runner" cx="${R.x[LAST]}" cy="${R.y[LAST]}" r="9" data-fi-runner></circle>
            </svg>
            <div class="fi-route__key">
              <span class="t-label">${esc(fitness.run.place)}</span>
              <span class="fi-legend" aria-hidden="true"><span>${esc(fitness.faster)}</span><i></i><span>${esc(fitness.slower)}</span></span>
              <span class="t-label">${esc(fitness.routeNote)}</span>
            </div>
          </div>

          <div class="fi-run__splits">
            <p class="t-label">${esc(fitness.splitsLabel)}</p>
            <ul class="fi-splits">${fitness.splits.map((v, k) =>
    `<li data-on="${k === s.split}" data-fi-split="${k}"><span class="t-label">${esc(v.km)}</span><b>${esc(v.pace)}</b><i style="--w: ${(fastest / secsOf(v.pace) * 100).toFixed(1)}%"></i></li>`).join('')}</ul>
          </div>

          <div class="fi-run__efforts">
            <p class="t-label">${esc(fitness.effortsLabel)}</p>
            <ul class="fi-efforts">${fitness.efforts.map((e) => `<li><span>${esc(e.name)}</span><b>${esc(e.time)}</b>${e.note ? `<span class="fi-efforts__note" data-pr="${e.note.startsWith('PR')}">${esc(e.note)}</span>` : ''}</li>`).join('')}</ul>
          </div>
        </div>`;
}

/** Wires the scrubber; returns Replay for the chapter's click handler. */
export function initRun(root: HTMLElement): () => void {
  const range = root.querySelector<HTMLInputElement>('[data-fi-range]');
  const q = <T extends Element>(sel: string): T | null => root.querySelector<T>(sel);
  const clockEl = q('[data-fi-clock]'), kmEl = q('[data-fi-km]'), paceEl = q('[data-fi-pace]');
  const clip = q<SVGRectElement>('[data-fi-clip]'), cursor = q<HTMLElement>('[data-fi-cursor]'), dot = q<HTMLElement>('[data-fi-dot]');
  const runner = q<SVGCircleElement>('[data-fi-runner]');
  const parts = Array.from(root.querySelectorAll<SVGPolylineElement>('[data-fi-chunks] polyline'));
  const splits = Array.from(root.querySelectorAll<HTMLElement>('[data-fi-split]'));
  let raf = 0;
  let shown = -1;

  const show = (i: number): void => {
    if (i === shown) return;
    shown = i;
    const s = state(i);
    if (clockEl) clockEl.textContent = s.clock;
    if (kmEl) kmEl.textContent = `${s.km} km`;
    if (paceEl) paceEl.textContent = s.pace;
    clip?.setAttribute('width', chartX(i).toFixed(1));
    if (cursor) cursor.style.left = `${(i / LAST) * 100}%`;
    if (dot) dot.style.top = `${(chartY(R.pace[i]) / CHART_H) * 100}%`;
    runner?.setAttribute('cx', String(R.x[i]));
    runner?.setAttribute('cy', String(R.y[i]));
    parts.forEach((el) => {
      const a = Number(el.dataset.a), b = Number(el.dataset.b);
      const f = clamp01((i - a) / (b - a));
      el.style.strokeDasharray = `${f.toFixed(3)} 1`;
      // A zero-length dash still draws its round cap, so a stretch not yet reached is hidden.
      el.dataset.off = String(f === 0);
    });
    splits.forEach((el) => { el.dataset.on = String(Number(el.dataset.fiSplit) === s.split); });
    if (range) {
      range.value = String(i);
      range.setAttribute('aria-valuetext', `${s.km} kilometres, ${s.clock}, pace ${s.pace}`);
    }
  };

  range?.addEventListener('input', () => { cancelAnimationFrame(raf); show(Number(range.value)); });

  /** The sample the run had reached after `secs` of moving time. */
  const sampleAt = (secs: number): number => {
    let lo = 0, hi = LAST;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (R.t[mid] < secs) lo = mid + 1; else hi = mid; }
    return lo;
  };
  const replay = (): void => {
    cancelAnimationFrame(raf);
    if (reducedMotion()) { show(LAST); return; }
    const t0 = performance.now();
    const total = R.t[LAST];
    const tick = (t: number): void => {
      const p = Math.min(1, (t - t0) / 7000);
      show(sampleAt(p * total));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  window.addEventListener('pagehide', () => cancelAnimationFrame(raf));
  return replay;
}
